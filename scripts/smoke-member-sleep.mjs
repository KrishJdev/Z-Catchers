// Optional Edge smoke against a running localhost:3000 build, using simulated API responses.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const origin = 'http://localhost:3000';
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
try {
  const page = await browser.newPage({ serviceWorkers: 'block', viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(8000);
  await page.clock.setFixedTime(new Date('2026-12-31T22:24:00Z'));
  await page.addInitScript(() => localStorage.setItem('zcatchers_guided_tour_completed:alpha', 'true'));
  const member = {
    id: 'alpha', discord_username: 'Test Fox', discord_handle: 'fox', timezone: 'UTC',
    bedtime_local: '22:30', wake_time_local: '06:30', is_active: true, is_in_bed: false,
    is_woke_up: false, in_bed_at: null, updated_at: '2026-12-31T22:24:00Z',
  };
  const wake = Promise.withResolvers();
  let wakeCount = 0;
  let rosterOffline = false;
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (!url.pathname.startsWith('/api/')) return route.continue();
    if (url.pathname === '/api/auth/me') return route.fulfill({ json: { authenticated: true, member } });
    if (url.pathname === '/api/members/wake-up') {
      wakeCount++;
      await wake.promise;
      return route.fulfill({ status: 503, json: { error: 'Retry' } });
    }
    if (url.pathname === '/api/members/in-bed' || (rosterOffline && url.pathname === '/api/members')) {
      return route.fulfill({ status: 503, json: { error: 'Retry' } });
    }
    return route.fulfill({ json: { success: true, viewerId: member.id, members: [member] } });
  });
  await page.goto(origin);
  const details = page.getByRole('button', { name: 'Details for Test Fox' });
  const dialog = page.getByRole('dialog', { name: 'Test Fox' });
  await details.click();
  await dialog.getByRole('button', { name: /I'm in Bed/ }).click();
  await dialog.getByRole('alert').filter({ hasText: /Check-in unconfirmed/ }).waitFor();
  member.is_in_bed = true;
  member.in_bed_at = member.updated_at;
  await page.clock.setFixedTime(new Date('2027-01-01T04:32:00Z'));
  await page.reload();
  await page.getByText('I woke up', { exact: true }).first().waitFor();
  if (!await details.isVisible()) await page.getByRole('button', { name: /Sleeping/ }).first().click();
  await details.click();
  await dialog.getByRole('button', { name: 'Enter Time' }).click();
  await dialog.locator('input[type=time]').fill('04:32');
  await dialog.getByRole('button', { name: 'Save Wake Time' }).click();
  await dialog.getByRole('button', { name: 'Saving...' }).waitFor();
  assert.ok(await dialog.locator('button[type=submit]').isDisabled());
  await dialog.locator('form').evaluate(form => form.requestSubmit());
  wake.resolve();
  await dialog.getByText(/Wake-up unconfirmed/).waitFor();
  assert.equal(wakeCount, 1);
  assert.equal(await dialog.locator('input[type=time]').inputValue(), '04:32');
  await dialog.getByRole('button', { name: 'Close details' }).click();
  // Simulate an open sleep row with no corresponding receipt on session refresh.
  member.is_in_bed = false;
  member.in_bed_at = null;
  rosterOffline = true;
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await page.getByRole('button', { name: 'Retry', exact: true }).first().waitFor();
  assert.ok(await page.getByText('I woke up', { exact: true }).first().isVisible());
  console.log('Details failures, pending submission guard and roster recovery passed.');
} finally {
  await browser.close();
}
