import { NextResponse } from 'next/server';
import { isSameOriginMutation, revokeRequestSession, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'private, no-store' };
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ error: 'Use a same-origin request.' }, { status: 403, headers });
  }
  try {
    await revokeRequestSession(request);
  } catch {
    return NextResponse.json({ error: 'Could not finish signing out. Try again.' }, { status: 503, headers });
  }

  const response = NextResponse.json({ success: true }, { headers });
  for (const name of [SESSION_COOKIE_NAME, 'zcatchers_claim_token', 'zcatchers_oauth_state']) {
    response.cookies.set({
      name, value: '', httpOnly: true, secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax', path: '/', maxAge: 0, expires: new Date(0),
    });
  }
  return response;
}
