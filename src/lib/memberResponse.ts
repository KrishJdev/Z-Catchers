import { actionRoute } from './actionResponse';
import { NextResponse } from 'next/server';
import { responseError } from './errors';
import { errorFeedback } from './errorMessages';

// Keep the original status, cooldown and delivery metadata for installed PWAs.
// Only route-authored validation hints may supply legacy detail.
export function memberResponse(invalid: 'INVALID_SLEEP' | 'INVALID_SETTINGS' | 'INVALID_REMINDER') {
  return (body: Record<string, unknown>, init?: ResponseInit) => {
    const status = init?.status ?? 200;
    if (status < 400) return NextResponse.json(body, init);
    const headers = new Headers(init?.headers);
    headers.set('Cache-Control', 'private, no-store');
    const issue = responseError(status, body, {
      retryAfter: headers.get('Retry-After'),
      fallback: status === 400 ? invalid : status === 404 ? 'MEMBER_UNAVAILABLE' : 'SERVICE_UNAVAILABLE',
    });
    const message = errorFeedback(issue).message;
    const { cooldownSeconds, cooldownMinutes, rateLimited, hasPushDevices, shieldActive } = body;
    return NextResponse.json({
      cooldownSeconds, cooldownMinutes, rateLimited, hasPushDevices, shieldActive,
      ...issue, success: false,
      error: status === 400 && typeof body.error === 'string' ? body.error : message,
      ...('message' in body && { message }),
    }, { ...init, headers });
  };
}

// Private account reads and Metastrike requests may return database diagnostics.
export function accountRoute(handler: (request: Request) => Promise<Response>,
  invalid: 'INVALID_MONTH' | 'INVALID_METASTRIKE' | 'MEMBER_REQUIRED') {
  return actionRoute(handler, (status, body, retryAfter) => responseError(status, body, {
    retryAfter, fallback: status === 400 ? invalid : status === 404
      ? invalid === 'INVALID_METASTRIKE' ? 'METASTRIKE_MISSING' : 'MEMBER_UNAVAILABLE'
      : 'SERVICE_UNAVAILABLE',
  }));
}
