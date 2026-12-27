// Optional real-browser smoke test. Run with the local dev server on localhost:3000
// and playwright-core installed (npm install --no-save --package-lock=false playwright-core).
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const origin = 'http://localhost:3000';
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
try {
  for (const scenario of ['accept', 'cancel', 'switch', 'logout', 'already', 'completed', 'schedule']) {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    const member = {
      id: 'alpha', discord_username: 'Test Fox', discord_handle: 'fox', timezone: 'UTC',
      journal_url: 'https://discord.com/channels/1/2', bedtime_local: '23:00', wake_time_local: '07:00',
      is_active: true, is_in_bed: scenario === 'already', is_woke_up: scenario === 'completed',
    };
    const writes = [];
    const prompts = [];
    const errors = [];
    const auth = Promise.withResolvers();
    page.on('pageerror', error => errors.push(error.message));
    page.on('dialog', async dialog => {
      prompts.push(dialog.message());
      if (scenario === 'cancel') await dialog.dismiss();
      else await dialog.accept();
    });
    await page.route('**/api/**', async route => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/api/auth/me') {
        await auth.promise;
        return route.fulfill({ json: scenario === 'logout' ? { authenticated: false } : { authenticated: true, member } });
      }
      if (path === '/api/members/in-bed') {
        writes.push(route.request().postDataJSON());
        member.is_in_bed = true;
      }
      return route.fulfill({ json: { success: true, viewerId: member.id, members: [member] } });
    });

    const action = scenario === 'schedule' ? 'schedule' : 'in-bed';
    await page.goto(origin + '/?src=push&action=' + action + '#section');
    await page.waitForURL(origin + '/?src=push#section');
    assert.equal(writes.length, 0);
    assert.equal(prompts.length, 0);
    if (scenario === 'switch') {
      await page.evaluate(() => {
        const key = 'zcatchers_member_id';
        localStorage.setItem(key, 'other');
        window.dispatchEvent(new StorageEvent('storage', { key, newValue: 'other' }));
      });
    }
    const firstRoster = scenario === 'logout' ? null : page.waitForResponse(origin + '/api/members');
    auth.resolve();
    if (scenario === 'logout') {
      await page.waitForURL('**/join');
    } else {
      await firstRoster;
      // A previous worker can still send a message to a dashboard during navigation.
      await page.evaluate(() => navigator.serviceWorker.dispatchEvent(new MessageEvent('message', {
        data: { type: 'NOTIFICATION_ACTION', action: 'in-bed', url: '/?action=in-bed' },
      })));
      if (scenario === 'schedule') await page.getByRole('dialog', { name: 'Sleep schedule' }).waitFor();
      if (scenario === 'accept') {
        await page.getByText('Test Fox', { exact: true }).first().waitFor({ state: 'attached' });
        const roster = page.waitForResponse(origin + '/api/members');
        await page.reload();
        await roster;
      }
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    }
    assert.deepEqual(errors, [], scenario);
    assert.equal(prompts.length, ['accept', 'cancel'].includes(scenario) ? 1 : 0, scenario);
    assert.deepEqual(writes, scenario === 'accept' ? [{ memberId: 'alpha', action: 'check_in' }] : [], scenario);
    assert.equal(member.is_in_bed, ['accept', 'already'].includes(scenario), scenario);
    console.log('Dashboard launch passed:', scenario);
    await page.close();
  }
} finally {
  await browser.close();
}
