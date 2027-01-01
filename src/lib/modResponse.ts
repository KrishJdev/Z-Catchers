import { NextResponse } from 'next/server';
import { modIssue } from './modFeedback';
import { errorFeedback } from './errorMessages';

// Keep successful RPC shapes intact. Never forward database or webhook diagnostics.
export function modRoute(handler: (request: Request) => Promise<Response>) {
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
    const issue = modIssue(status, body, headers.get('Retry-After'));
    return NextResponse.json({ ...issue, success: false, error: errorFeedback(issue).message }, { status, headers });
  };
}
