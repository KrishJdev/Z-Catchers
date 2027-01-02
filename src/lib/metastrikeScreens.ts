import { responseError, type ActionError } from './errors';
import { errorFeedback } from './errorMessages';
import { modIssue } from './modFeedback';
import { DateTime } from 'luxon';

export const memberMetastrikesEndpoint = '/api/members/strikes/metastrike/requests';
export const moderatorMetastrikesEndpoint = '/api/mod/metastrikes';

export const metastrikeStatuses = {
  pending: 'Pending',
  checking: 'Approved · Checking this night',
  approved: 'Approved',
  declined: 'Declined',
  withdrawn: 'Withdrawn',
  closed: 'Closed',
};

export type MetastrikeQuota = { month: string; used: number; reserved: number; remaining: number };

export const unavailableNights = {
  submissions_closed: 'Requests are closed',
  pass_exists: 'Already protected',
  checking: 'Approved · Checking this night',
  pending_request: 'Request pending',
  nightly_strike_required: 'No recorded nightly strike',
  no_strike: 'No strike to excuse',
  quota_full: 'Monthly limit reached',
};

type MetastrikeChoice = {
  cycle_date: string;
  quota: MetastrikeQuota;
  unavailable_reason: keyof typeof unavailableNights | null;
};

export type MetastrikeRequest = {
  id: string;
  cycle_date: string;
  reason: string;
  timezone: string;
  submitted_at: string;
  excused_strike?: boolean;
  status: keyof typeof metastrikeStatuses;
  decided_at: string | null;
  decision_reason: string | null;
};

export type MemberMetastrikes = {
  items: MetastrikeRequest[];
  choices: MetastrikeChoice[];
  submissions_open: boolean;
  current_cycle: string;
  timezone: string;
  quota: MetastrikeQuota;
};

export type StaffMetastrikeRequest = MetastrikeRequest & {
  member_id: string;
  member_name: string;
  member_active: boolean;
  cutoff_at: string;
  nightly_type: 'strike' | 'metastrike' | 'pending_vote' | null;
  strike_source_id: string | null;
  no_strike_confirmed: boolean;
  quota: MetastrikeQuota;
};

export type MetastrikePage = {
  items: StaffMetastrikeRequest[];
  pending_count: number;
  next_offset: number | null;
};

export function metastrikeOutcome(item: MetastrikeRequest) {
  if (item.status === 'approved') {
    if (item.excused_strike === undefined) return metastrikeStatuses.approved;
    return item.excused_strike ? 'Approved · Strike excused' : 'Approved · Night protected';
  }
  if (item.status === 'closed' && item.decision_reason === 'This cycle has no strike to excuse.') {
    return 'No strike · Pass returned';
  }
  return metastrikeStatuses[item.status];
}

export function metastrikeAvailability(data: MemberMetastrikes, cycle: string) {
  if (!data.submissions_open) return unavailableNights.submissions_closed;
  const choice = data.choices.find(night => night.cycle_date === cycle);
  if (!choice) return 'Outside the request window';
  return choice.unavailable_reason ? unavailableNights[choice.unavailable_reason] : null;
}

export function metastrikeDate(date: string) {
  return DateTime.fromISO(date, { zone: 'utc' }).toLocaleString(DateTime.DATE_MED_WITH_WEEKDAY);
}

export function metastrikeTime(instant: string, timezone: string) {
  return DateTime.fromISO(instant, { zone: timezone }).toLocaleString(DateTime.DATETIME_MED_WITH_WEEKDAY);
}

export function metastrikeQuotaLabel(quota: MetastrikeQuota) {
  const month = DateTime.fromISO(quota.month, { zone: 'utc' }).toFormat('LLLL yyyy');
  return `${month} · ${quota.used} used · ${quota.reserved} reserved · ${quota.remaining} remaining`;
}

export function metastrikeReasonError(reason: string) {
  const length = Array.from(reason.trim()).length;
  return length >= 1 && length <= 500 ? '' : 'Enter a reason of 1–500 characters.';
}

export class MetastrikeRequestError extends Error {
  constructor(public issue: ActionError, public status: number) {
    super(errorFeedback(issue).message);
  }
}

export function metastrikeFailure(error: unknown, write = false) {
  return errorFeedback(error instanceof MetastrikeRequestError ? error.issue
    : { code: write ? 'SAVE_UNCONFIRMED' : 'SERVICE_UNAVAILABLE' });
}

function validRequest(item: MetastrikeRequest) {
  return typeof item?.id === 'string' && typeof item.cycle_date === 'string' &&
    typeof item.reason === 'string' && typeof item.status === 'string' && Object.hasOwn(metastrikeStatuses, item.status);
}

function validQuota(quota: MetastrikeQuota) {
  return typeof quota?.month === 'string' && [quota.used, quota.reserved, quota.remaining].every(Number.isSafeInteger);
}

function validList(data: MemberMetastrikes | MetastrikePage, staff: boolean, month: string | null) {
  if (!Array.isArray(data?.items) || !data.items.every(validRequest)) return false;
  if (staff) return 'pending_count' in data && Number.isSafeInteger(data.pending_count) &&
    (data.next_offset === null || Number.isSafeInteger(data.next_offset)) &&
    data.items.every((item: StaffMetastrikeRequest) => typeof item.member_id === 'string' && validQuota(item.quota));
  return 'choices' in data && validQuota(data.quota) && (!month || data.quota.month === month) &&
    typeof data.current_cycle === 'string' && typeof data.submissions_open === 'boolean' &&
    typeof data.timezone === 'string' && Array.isArray(data.choices) && data.choices.every(choice =>
      typeof choice?.cycle_date === 'string' && validQuota(choice.quota) &&
      (choice.unavailable_reason === null || Object.hasOwn(unavailableNights, choice.unavailable_reason)));
}

export async function fetchMetastrikes<T>(
  path: string,
  { body, signal }: { body?: { action: string; request_id: string; cycle_date?: string; reason?: string;
    expected_source_id?: string | null }; signal?: AbortSignal } = {},
): Promise<T> {
  const [endpoint, query] = path.split('?');
  const staff = endpoint === moderatorMetastrikesEndpoint;
  let response: Response;
  try {
    response = await fetch(path, {
      cache: 'no-store',
      signal: signal ?? AbortSignal.timeout(15000),
      ...(body && {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    });
  } catch {
    throw new MetastrikeRequestError({ code: body ? 'SAVE_UNCONFIRMED' : 'SERVICE_UNAVAILABLE' }, 0);
  }
  const data = await response.json().catch(() => null);
  const { status } = response;
  if (!response.ok) {
    const retryAfter = response.headers.get('Retry-After');
    const issue = staff ? modIssue(status, data, retryAfter, Boolean(body)) : responseError(status, data, {
      write: Boolean(body), retryAfter, fallback: status === 400 ? 'INVALID_METASTRIKE'
        : status === 404 ? 'METASTRIKE_MISSING' : 'SERVICE_UNAVAILABLE',
    });
    throw new MetastrikeRequestError(issue, status);
  }
  if (body) {
    const item = data?.item;
    const validStatus = body.action === 'approve' ? ['approved', 'checking', 'closed'].includes(item?.status)
      : body.action === 'decline' ? item?.status === 'declined'
      : body.action === 'withdraw' ? item?.status === 'withdrawn'
      : item?.cycle_date === body.cycle_date;
    if (data?.success !== true || !validRequest(item) || item.id !== body.request_id || !validStatus) {
      throw new MetastrikeRequestError({ code: 'SAVE_UNCONFIRMED' }, status);
    }
  } else if (!validList(data, staff, new URLSearchParams(query).get('month'))) {
    throw new MetastrikeRequestError({ code: 'SERVICE_UNAVAILABLE' }, status);
  }
  return data;
}
