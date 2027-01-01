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

// An item may have moved to another page or left its queue after a lost acknowledgement.
export async function checkModRecord<T extends { id: string; member_id: string }>(
  kind: 'punishments' | 'metastrikes', expected: T, signal?: AbortSignal,
): Promise<{ item: T } | { missing: true } | { failure: Feedback; denied: boolean }> {
  const key = kind === 'punishments' ? 'punishment_id' : 'request_id';
  try {
    const res = await fetch('/api/mod/' + kind + '?' + key + '=' + encodeURIComponent(expected.id),
      { method: 'GET', cache: 'no-store', signal });
    if (res.status === 404) return { missing: true };
    const body = await res.json().catch(() => null);
    if (res.ok && body?.item?.id === expected.id && body.item.member_id === expected.member_id &&
        typeof body.item.status === 'string') return { item: body.item };
    const failure = modFailure(res, body, false);
    return { failure: { ...failure, recovery: failure.recovery ?? 'checkStatus' },
      denied: res.status === 401 || res.status === 403 };
  } catch {
    return { failure: modFailure(undefined, null, false), denied: false };
  }
}
