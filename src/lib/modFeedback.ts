import { responseError, type ActionError } from './errors';
import { errorFeedback, type Feedback } from './errorMessages';

export function modIssue(status: number, body?: unknown, retryAfter?: string | null, write = false): ActionError {
  const issue = responseError(status, body, {
    retryAfter,
    fallback: status === 428 ? 'REAUTH_REQUIRED' : status === 404 ? 'MOD_TARGET_MISSING'
      : status === 400 ? 'INVALID_MOD_ACTION' : 'SERVICE_UNAVAILABLE',
  });
  // The closed gate rejects the request before any changes can be made.
  if (write && issue.code !== 'PUNISHMENT_ROLLOUT_CLOSED' &&
      (status === 408 || status >= 500 || status < 400)) {
    return { code: 'SAVE_UNCONFIRMED' };
  }
  return issue;
}

// Called only on failure, including malformed or incomplete acknowledgements.
export function modFailure(response?: Response, body?: unknown, write = true): Feedback {
  return errorFeedback(modIssue(response?.status ?? 0, body, response?.headers.get('Retry-After'), write));
}

type RecordIdentity = { id: string; member_id: string };

export function matchesTaskResult(data: { success?: boolean; item?: RecordIdentity & { status: string }; open_count?: number } | null,
  expected: RecordIdentity, action: 'assign' | 'edit' | 'complete' | 'pardon') {
  const status = action === 'complete' ? 'completed' : action === 'pardon' ? 'pardoned' : 'assigned';
  return data?.success === true && data.item?.id === expected.id && data.item.member_id === expected.member_id &&
    data.item.status === status && typeof data.open_count === 'number' && Number.isSafeInteger(data.open_count) && data.open_count >= 0;
}

// An item may have moved to another page or left its queue after a lost acknowledgement.
export async function checkModRecord<T extends RecordIdentity>(
  kind: 'punishments' | 'metastrikes', expected: T, signal?: AbortSignal,
): Promise<{ item: T } | { missing: true } | { failure: Feedback; denied: boolean }> {
  const key = kind === 'punishments' ? 'punishment_id' : 'request_id';
  try {
    const res = await fetch('/api/mod/' + kind + '?' + key + '=' + encodeURIComponent(expected.id),
      { method: 'GET', cache: 'no-store', signal: signal ?? AbortSignal.timeout(15000) });
    const body = await res.json().catch(() => null);
    // Only the API can confirm absence. A proxy's 404 must not discard a draft.
    if (res.status === 404) {
      if (body?.success === false && body.code === 'MOD_TARGET_MISSING') return { missing: true };
      return { failure: errorFeedback({ code: 'SERVICE_UNAVAILABLE' }), denied: false };
    }
    const item = body?.item;
    const valid = kind === 'punishments'
      ? ['pending', 'awaiting_assignment', 'assigned', 'completed', 'pardoned', 'canceled'].includes(item?.status)
      : ['pending', 'checking', 'approved', 'declined', 'withdrawn', 'closed'].includes(item?.status);
    if (res.ok && body?.success !== false && valid && item.id === expected.id && item.member_id === expected.member_id &&
        (!('cycle_date' in expected) || item.cycle_date === expected.cycle_date)) return { item };
    const failure = modFailure(res, body, false);
    return { failure: { ...failure, recovery: failure.recovery ?? 'checkStatus' },
      denied: res.status === 401 || res.status === 403 };
  } catch {
    return { failure: modFailure(undefined, null, false), denied: false };
  }
}
