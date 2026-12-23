// The service worker. The app registers it on https only, so the tests register it themselves.
const { test, expect } = require('@playwright/test');
const { startServer } = require('./server');
const { signIn } = require('./fixtures');

let site;
test.beforeEach(async ({ page }) => {
  site = await startServer();
  await page.goto(site.url);
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('sw.js');
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.reload();
});
test.afterEach(() => site.stop());

test('opens offline', async ({ page }) => {
  await site.stop();
  await page.reload();
  await expect(page.locator('h1')).toContainText('مطبخنا الصغير');
});

test('a server error neither shows nor replaces the saved app', async ({ page }) => {
  site.state.failing = true;
  await page.reload();
  await expect(page.locator('h1')).toContainText('مطبخنا الصغير');
  await site.stop();
  await page.reload();
  await expect(page.locator('h1')).toContainText('مطبخنا الصغير');
});

test('opening another file does not replace the saved app', async ({ page }) => {
  await page.goto(site.url + 'icon.svg');
  await page.goto(site.url + 'nothing-here.html');
  await site.stop();
  await page.goto(site.url);
  await expect(page.locator('h1')).toContainText('مطبخنا الصغير');
});

test('a slow network opens the saved app, then offers the new version', async ({ page }) => {
  site.state.delay = 5000;
  site.state.extra = '<p id="new"></p>';
  await page.goto(site.url, { waitUntil: 'commit' });
  await expect(page.locator('h1')).toContainText('مطبخنا الصغير');
  await expect(page.locator('#new')).toHaveCount(0);
  await expect(page.locator('#upd')).toBeVisible({ timeout: 10_000 });
  site.state.delay = 0;
  await signIn(page);
  await page.click('#upd');
  await expect(page.locator('#new')).toHaveCount(1);
  await expect(page.locator('#upd')).toBeHidden();
});

test('an app left open finds a new version when the user comes back', async ({ page }) => {
  site.state.extra = '<p id="new"></p>';
  const back = () => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await back();
  await expect(page.locator('#upd')).toBeHidden();
  await page.evaluate(() => {
    const now = Date.now;
    Date.now = () => now() + 7 * 36e5;
  });
  await back();
  await expect(page.locator('#upd')).toBeVisible();
});
