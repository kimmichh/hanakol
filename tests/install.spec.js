// The way out of another app's browser, and the home screen guide.
const { default: AxeBuilder } = require('@axe-core/playwright');
const { test, expect, openTab, stored } = require('./fixtures');
const { boot } = require('./engines');

const UA = {
  tiktokIos:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 musical_ly_37.1.0 JsSdk/2.0 BytedanceWebview/d8a21c6',
  facebookAndroid:
    'Mozilla/5.0 (Linux; Android 14; SM-A546E; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/490.0.0.0;]',
  safari:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  chrome:
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
};

test('device: tells the phone, and the app whose browser it is', () => {
  const of = (ua, touch) => boot()('(u, t) => deviceOf(u, t)', ua, touch);
  expect(of(UA.tiktokIos, 5)).toEqual({ os: 'ios', inApp: 'تيك توك' });
  expect(of(UA.facebookAndroid, 5)).toEqual({ os: 'android', inApp: 'فيسبوك' });
  expect(of(UA.safari, 5)).toEqual({ os: 'ios', inApp: '' });
  expect(of(UA.chrome, 5)).toEqual({ os: 'android', inApp: '' });
  expect(of(UA.mac, 0)).toEqual({ os: '', inApp: '' });
  expect(of(UA.mac, 5)).toEqual({ os: 'ios', inApp: '' });
});

test.describe('inside Facebook on Android', () => {
  test.use({ userAgent: UA.facebookAndroid });
  test('the way out comes before the name', async ({ app }) => {
    await expect(app.locator('#hi .hero')).toBeVisible();
    await app.click('#hiGo');
    await expect(app.locator('#inApp')).toBeVisible();
    await expect(app.locator('#iaApp')).toHaveText('فيسبوك');
    expect(await app.locator('#iaGo').getAttribute('href')).toMatch(/^intent:\/\/.+scheme=http;.+;end$/);
    expect((await new AxeBuilder({ page: app }).analyze()).violations.map(v => v.id)).toEqual([]);
    await app.click('#iaStay');
    await expect(app.locator('#inApp')).toBeHidden();
    await expect(app.locator('#hi .tour')).toBeVisible();
  });
});

test.describe('inside TikTok on an iPhone', () => {
  test.use({ userAgent: UA.tiktokIos });
  test('there is a link to copy, and no Android button', async ({ app }) => {
    await app.click('#hiGo');
    await expect(app.locator('#inApp')).toBeVisible();
    await expect(app.locator('#iaGo')).toBeHidden();
    await expect(app.locator('#iaLink')).toHaveValue(app.url());
    await expect(app.locator('#iaWhere')).toHaveText('سفاري');
    await app.click('#iaCopy');
    await expect(app.locator('#toast')).toContainText(/اتنسخ|دوسة طويلة/);
  });
});

test.describe('Safari on an iPhone', () => {
  test.use({ userAgent: UA.safari });
  test('the guide is offered once, and stays in the settings', async ({ home }) => {
    await home.click('#insShow');
    await expect(home.locator('#insSteps')).toContainText('سفاري');
    await expect(home.locator('#insNote')).toBeVisible();
    expect((await new AxeBuilder({ page: home }).analyze()).violations.map(v => v.id)).toEqual([]);
    await home.click('#insOs [data-os=android]');
    await expect(home.locator('#insSteps')).toContainText('كروم');
    await expect(home.locator('#insNote')).toBeHidden();
    await home.click('#insClose');
    await home.click('#insNo');
    expect((await stored(home, 'prefs')).noInstall).toBe(true);
    await home.reload();
    await expect(home.locator('#insCard')).toBeHidden();
    await openTab(home, 'mine');
    await home.click('#insOpen');
    await expect(home.locator('#ins')).toBeVisible();
  });
});

test.describe('Chrome on Android', () => {
  test.use({ userAgent: UA.chrome });
  test("waits for the second day, then uses the browser's own question", async ({ home }) => {
    await expect(home.locator('#insCard')).toBeHidden();
    await home.clock.setFixedTime(new Date('2026-12-27T12:00:00+02:00'));
    await home.reload();
    await home.evaluate(() => {
      const e = new Event('beforeinstallprompt', { cancelable: true });
      e.prompt = () => (window.asked = true);
      dispatchEvent(e);
    });
    await home.click('#insShow');
    await home.click('#insNow');
    expect(await home.evaluate(() => window.asked)).toBe(true);
    await home.evaluate(() => dispatchEvent(new Event('appinstalled')));
    await expect(home.locator('#insCard')).toBeHidden();
  });
});

test('the logo answers a tap, and keeps still when motion is reduced', async ({ page, site }) => {
  await page.goto(site.url + 'logo.svg');
  const box = await page.locator('#cup').boundingBox();
  const cup = [box.x + box.width / 2, box.y + box.height / 2];
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.click(...cup);
  await expect(page.locator('.go')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.mouse.click(...cup);
  await expect(page.locator('#cup')).toHaveClass(/go/);
});
