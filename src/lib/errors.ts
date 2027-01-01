// Shared wire contract. Keep error for cached PWA clients.
export const errorStatus = {
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  MEMBER_REQUIRED: 400,
  MEMBER_UNAVAILABLE: 404,
  INVALID_MONTH: 400,
  STATUS_CHANGED: 409,
  RATE_LIMITED: 429,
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
  if (status === 403) return { code: 'FORBIDDEN' };
  if (status === 409) return { code: 'STATUS_CHANGED' };
  return { code: options.fallback ?? 'SERVICE_UNAVAILABLE' };
}
