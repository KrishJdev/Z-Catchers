// Shared wire contract. Keep error for cached PWA clients.
export const errorStatus = {
  UNAUTHORIZED: 401,
  REAUTH_REQUIRED: 428,
  INVALID_DEADLINE: 400,
  INVALID_METASTRIKE: 400,
  METASTRIKE_MISSING: 404,
  INVALID_MOD_ACTION: 400,
  MOD_TARGET_MISSING: 404,
  PUNISHMENT_ROLLOUT_CLOSED: 503,
  PUNISHMENT_SERVICE_UNAVAILABLE: 503,
  FORBIDDEN: 403,
  MEMBER_REQUIRED: 400,
  MEMBER_UNAVAILABLE: 404,
  NO_PUSH_DEVICE: 404,
  INVALID_SLEEP: 400,
  INVALID_SETTINGS: 400,
  REMINDER_FAILED: 503,
  PENDING_REVIEW: 409,
  INVALID_REMINDER: 400,
  WAKE_FUTURE: 400,
  WAKE_BEFORE_BED: 400,
  WAKE_CLOCK_CHANGE: 400,
  INVALID_MONTH: 400,
  STATUS_CHANGED: 409,
  RATE_LIMITED: 429,
  STRIKE_HISTORY_UNAVAILABLE: 503,
  HISTORY_UNAVAILABLE: 503,
  SERVICE_UNAVAILABLE: 503,
  SAVE_UNCONFIRMED: 503,
  OFFLINE: 0,
} as const;

export type ErrorCode = keyof typeof errorStatus;
export interface ActionError {
  code: ErrorCode;
  retryAfterSeconds?: number;
}

export interface ErrorPayload extends ActionError {
  success: false;
  error: string;
}

export function retrySeconds(value: unknown): number | undefined {
  const n = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
  return typeof n === 'number' && Number.isSafeInteger(n) && n > 0 && n <= 86400 ? n : undefined;
}

// Only trust known codes matching the HTTP status. Never render arbitrary
// error/message fields from older routes, network exceptions or a proxy.
export function responseError(status: number, payload: unknown, options: {
  fallback?: ErrorCode;
  retryAfter?: string | null;
  write?: boolean;
} = {}): ActionError {
  const data = payload && typeof payload === 'object' ? payload as Record<string, unknown> : {};
  const code = data.code;
  if (status === 429) {
    return { code: 'RATE_LIMITED', retryAfterSeconds: retrySeconds(options.retryAfter)
      ?? retrySeconds(data.retryAfterSeconds) ?? retrySeconds(data.cooldownSeconds) };
  }
  if (options.write && (status === 0 || status >= 500 || status === 408)) {
    return { code: 'SAVE_UNCONFIRMED' };
  }
  if (typeof code === 'string' && Object.hasOwn(errorStatus, code)
      && errorStatus[code as ErrorCode] === status) return { code: code as ErrorCode };
  if (status === 401) return { code: 'UNAUTHORIZED' };
  if (status === 428) return { code: 'REAUTH_REQUIRED' };
  if (status === 403) return { code: 'FORBIDDEN' };
  if (status === 409) return { code: 'STATUS_CHANGED' };
  return { code: options.fallback ?? 'SERVICE_UNAVAILABLE' };
}

// A malformed acknowledgement is just as uncertain as losing the response.
export function memberWriteError(response?: Response, body?: unknown, invalid: ErrorCode = 'INVALID_SLEEP'): ActionError {
  // Only the reminder route can confirm a failed delivery and released claim.
  if (invalid === 'INVALID_REMINDER' && response?.status === 503 &&
      responseError(503, body).code === 'REMINDER_FAILED') return { code: 'REMINDER_FAILED' };
  return responseError(response?.ok ? 0 : response?.status ?? 0, body, {
    write: true, retryAfter: response?.headers.get('Retry-After'),
    fallback: response?.status === 400 ? invalid
      : response?.status === 404 ? 'MEMBER_UNAVAILABLE' : 'STATUS_CHANGED',
  });
}
