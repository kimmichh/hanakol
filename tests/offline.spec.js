// The service worker. The app registers it on https only, so the tests register it themselves.
const { test, expect } = require('@playwright/test');
const { startServer } = require('./server');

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
  await expect(page.locator('h1')).toContainText('هناكل ايه');
});

test('a server error neither shows nor replaces the saved app', async ({ page }) => {
  site.state.failing = true;
  await page.reload();
  await expect(page.locator('h1')).toContainText('هناكل ايه');
  await site.stop();
  await page.reload();
  await expect(page.locator('h1')).toContainText('هناكل ايه');
});

test('opening another file does not replace the saved app', async ({ page }) => {
  await page.goto(site.url + 'icon.svg');
  await page.goto(site.url + 'nothing-here.html');
  await site.stop();
  await page.goto(site.url);
  await expect(page.locator('h1')).toContainText('هناكل ايه');
});
