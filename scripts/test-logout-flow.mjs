import { POST as logout } from '../src/app/api/auth/logout/route.ts';
import fs from 'fs';
import path from 'path';

console.log('🧪 Starting Log Out Option & Auth De-identification Verification...\n');

let failed = false;
function assert(condition, message) {
  if (condition) {
    console.log(`✅ PASSED: ${message}`);
  } else {
    console.error(`❌ FAILED: ${message}`);
    failed = true;
  }
}

async function run() {
  const headerContent = fs.readFileSync(path.resolve('src/components/Header.tsx'), 'utf8');
  const scheduleContent = fs.readFileSync(path.resolve('src/components/MyScheduleModal.tsx'), 'utf8');
  assert(headerContent.includes('onClick={onOpenProfile}'), 'Header opens Account settings');
  assert(!headerContent.includes('onLogout'), 'Sign out lives inside Account settings');
  assert(scheduleContent.includes('onClick={onLogout}') && scheduleContent.includes('Sign out'), 'Account settings provides accessible sign out');
  assert(scheduleContent.includes('>{currentUser.discord_username}</p>'), 'Account settings identifies the signed-in member');

  // 3. Push Modal Quick Logout
  console.log('\n--- 3. PushModal Member Profile Logout ---');
  const pushContent = fs.readFileSync(path.resolve('src/components/PushModal.tsx'), 'utf8');
  assert(pushContent.includes('onLogout?: () => void'), 'PushModalProps defines onLogout callback');
  assert(pushContent.includes('onLogout();'), 'PushModal provides secondary logout trigger');

  // 4. Page Controller & Session Cleanup Orchestration
  console.log('\n--- 4. App Page Logout Orchestration ---');
  const pageContent = fs.readFileSync(path.resolve('src/app/page.tsx'), 'utf8');
  assert(pageContent.includes('clearAuthSession'), 'page.tsx imports clearAuthSession from @/lib/pushClient');
  assert(pageContent.includes('const handleLogout = async () =>'), 'page.tsx defines handleLogout handler');
  assert(pageContent.includes('/api/auth/logout'), 'handleLogout calls /api/auth/logout endpoint');
  assert(pageContent.includes('clearAuthSession()'), 'handleLogout wipes localStorage credentials');
  assert(pageContent.includes("router.replace('/join')"), 'handleLogout redirects user to /join onboarding');
  assert(pageContent.includes('onLogout={handleLogout}'), 'handleLogout passed to Profile and notification settings');

  // 5. Auth API Logout Route Verification
  console.log('\n--- 5. API Auth Logout Route (/api/auth/logout) ---');
  const routeContent = fs.readFileSync(path.resolve('src/app/api/auth/logout/route.ts'), 'utf8');
  assert(routeContent.includes('SESSION_COOKIE_NAME'), 'Route targets zcatchers_session cookie');
  assert(routeContent.includes('maxAge: 0'), 'Cookie maxAge set to 0 to invalidate');
  assert(routeContent.includes('expires: new Date(0)'), 'Cookie expires set to epoch for universal browser deletion');
  assert(routeContent.includes('export async function POST') && !routeContent.includes('export async function GET'), 'Only POST can sign out');

  const res = await logout(new Request('https://session.test/api/auth/logout', { method: 'POST' }));
  assert(res.status === 200, 'POST /api/auth/logout returns HTTP 200 OK');
  for (const name of ['zcatchers_session', 'zcatchers_oauth_state', 'zcatchers_claim_token']) {
    const cookie = res.headers.getSetCookie().find(value => value.startsWith(name + '='));
    assert(cookie?.includes('Max-Age=0'), 'Response clears ' + name);
  }
  assert((await res.json()).success === true, 'Response confirms sign-out');

  if (failed) {
    console.error('\n❌ SOME VERIFICATIONS FAILED.');
    process.exit(1);
  } else {
    console.log('\n✨ ALL LOG OUT TESTS & CHECKS PASSED CLEANLY! 🦊🚪💤');
  }
}

run();
