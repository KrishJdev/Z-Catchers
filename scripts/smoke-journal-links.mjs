// Optional Edge smoke against localhost:3000. No Discord or live API requests.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const origin = 'http://localhost:3000';
const web = 'https://canary.discord.com/channels/123/456/789';
const app = 'discord://-/channels/123/456/789';
const member = {
  id: 'alpha', discord_username: 'Test Fox', discord_handle: 'fox', timezone: 'UTC',
  bedtime_local: '23:30', wake_time_local: '06:30', is_active: true, is_in_bed: false,
  is_woke_up: false, in_bed_at: null, updated_at: '2026-12-31T22:24:00Z',
};
const peer = { ...member, id: 'beta', discord_username: 'Friend', bedtime_local: '22:00', journal_url: web };
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
try {
  for (const width of [1280, 390]) {
    const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width, height: 900 } });
    let assists = 0;
    let navigations = 0;
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.href === web) return route.fulfill({ contentType: 'text/html', body: 'Test journal' });
      if (url.origin !== origin) return route.abort();
      if (route.request().isNavigationRequest()) navigations++;
      if (!url.pathname.startsWith('/api/')) return route.continue();
      if (url.pathname === '/api/auth/me') return route.fulfill({ json: { authenticated: true, member } });
      if (url.pathname === '/api/members/nag-notif') {
        return route.fulfill({ json: { success: true, hasPushDevices: false } });
      }
      if (url.pathname === '/api/members/nag-assist') {
        assert.equal(route.request().postDataJSON().sleeper_id, peer.id);
        assists++;
        return route.fulfill({ json: { local_date: '2026-12-31', totalAssists: 1 } });
      }
      return route.fulfill({ json: { success: true, viewerId: member.id, members: [member, peer] } });
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    await page.clock.setFixedTime(new Date('2026-12-31T22:24:00Z'));
    await page.addInitScript(() => {
      localStorage.setItem('zcatchers_guided_tour_completed:alpha', 'true');
      window.launches = [];
      const click = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        if (this.protocol !== 'discord:') return click.call(this);
        window.launches.push(this.href);
        if (window.rejectLaunch) throw Error('Protocol rejected');
        if (window.simulateSwitch) {
          window.dispatchEvent(new Event('blur'));
          window.dispatchEvent(new Event('focus'));
        }
      };
    });
    await page.goto(origin, { timeout: 60000 });
    const dialog = page.getByRole('dialog', { name: 'Discord journal' });
    const nag = page.getByRole('link', { name: 'Nag in Journal' }).first();
    await nag.waitFor();
    assert.ok(await page.locator('svg:has(#foxLogoGrad):visible').count());
    const columns = await nag.evaluate(el => getComputedStyle(el.closest('.grid-cols-1')).gridTemplateColumns.split(' ').length);
    assert.equal(columns, width >= 1280 ? 3 : 1);
    await page.evaluate(() => { window.simulateSwitch = true; });
    await nag.click();
    await page.waitForTimeout(2600);
    assert.equal(navigations, 1);
    assert.equal(assists, 1);
    assert.equal(context.pages().length, 1);
    assert.equal(await dialog.count(), 0);
    assert.deepEqual(await page.evaluate(() => window.launches), [app]);

    const ack = await page.evaluate(canonical => {
      window.simulateSwitch = false;
      const channel = new MessageChannel();
      navigator.serviceWorker.dispatchEvent(new MessageEvent('message', {
        data: { type: 'OPEN_DISCORD_JOURNAL_NATIVE', canonical }, ports: [channel.port2],
      }));
      return new Promise(resolve => {
        channel.port1.onmessage = event => resolve(event.data.type);
        setTimeout(() => resolve('no acknowledgement'), 1500);
      });
    }, web);
    assert.equal(ack, 'OPEN_DISCORD_JOURNAL_ACK');
    await dialog.waitFor();
    assert.deepEqual(await page.evaluate(() => window.launches), [app, app]);
    assert.equal(context.pages().length, 1);
    assert.equal(await dialog.getByRole('link', { name: 'Open Discord' }).getAttribute('href'), app);
    const popup = context.waitForEvent('page', { timeout: 5000 });
    await dialog.getByText('Open in browser').click();
    const tab = await popup;
    await tab.waitForURL(web);
    assert.equal(await tab.evaluate(() => window.opener), null);
    assert.equal(page.url(), origin + '/');
    assert.equal(navigations, 1);
    await tab.close();

    await page.goto(origin + '/?action=open-journal&journal_url=' + encodeURIComponent(web));
    await dialog.waitFor();
    assert.equal(page.url(), origin + '/');
    assert.deepEqual(await page.evaluate(() => window.launches), [app]);
    assert.equal(assists, 1);
    await page.reload();
    await nag.waitFor();
    assert.deepEqual(await page.evaluate(() => window.launches), []);
    await page.getByRole('button', { name: 'Details for Friend' }).click();
    await page.getByRole('button', { name: 'Nag Notif' }).click();
    const feedback = page.getByRole('link', { name: 'Open Discord journal', exact: true });
    await page.evaluate(() => { window.rejectLaunch = true; });
    const failureTab = context.waitForEvent('page', { timeout: 5000 });
    await feedback.click();
    const fallback = await failureTab;
    await fallback.waitForURL(web);
    assert.equal(await fallback.evaluate(() => window.opener), null);
    assert.deepEqual(await page.evaluate(() => window.launches), [app]);
    assert.equal(assists, 1);
    assert.equal(navigations, 3, 'Only the initial load, cold launch and manual refresh navigated');
    assert.equal(context.pages().length, 2);
    console.log('Passed journal links at width', width);
    await context.close();
  }
} finally {
  await browser.close();
}
