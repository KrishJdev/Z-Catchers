import { NextResponse } from 'next/server';
import type { ActionError } from './errors';
import { errorFeedback } from './errorMessages';

// Keep successful RPC shapes intact. Never forward database or webhook diagnostics.
export function actionRoute(handler: (request: Request) => Promise<Response>,
  classify: (status: number, body: unknown, retryAfter: string | null) => ActionError) {
  return async (request: Request) => {
    let response: Response;
    try {
      response = await handler(request);
    } catch {
      return NextResponse.json({ code: 'SERVICE_UNAVAILABLE', success: false,
        error: errorFeedback({ code: 'SERVICE_UNAVAILABLE' }).message },
      { status: 503, headers: { 'Cache-Control': 'private, no-store' } });
    }
    if (response.ok) return response;
    const { status } = response;
    const body = await response.json().catch(() => null);
    const headers = new Headers(response.headers);
    headers.set('Cache-Control', 'private, no-store');
    headers.delete('Content-Length');
    const issue = classify(status, body, headers.get('Retry-After'));
    return NextResponse.json({ ...issue, success: false, error: errorFeedback(issue).message }, { status, headers });
  };
}
