import { NextResponse } from 'next/server';
import { responseError } from './errors';
import { errorFeedback } from './errorMessages';

// Keep the original status, cooldown and delivery metadata for installed PWAs.
// Only route-authored validation hints may supply legacy detail.
export function memberResponse(invalid: 'INVALID_SLEEP' | 'INVALID_SETTINGS' | 'INVALID_REMINDER') {
  return (body: Record<string, unknown>, init?: ResponseInit) => {
    const status = init?.status ?? 200;
    if (status < 400) return NextResponse.json(body, init);
    const issue = responseError(status, body, {
      fallback: status === 400 ? invalid : status === 404 ? 'MEMBER_UNAVAILABLE' : 'SERVICE_UNAVAILABLE',
    });
    const message = errorFeedback(issue).message;
    const { cooldownSeconds, cooldownMinutes, rateLimited, hasPushDevices, shieldActive } = body;
    return NextResponse.json({
      cooldownSeconds, cooldownMinutes, rateLimited, hasPushDevices, shieldActive,
      ...issue, success: false,
      error: status === 400 && typeof body.error === 'string' ? body.error : message,
      ...('message' in body && { message }),
    }, init);
  };
}
