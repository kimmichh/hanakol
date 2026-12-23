const base = require('@playwright/test');
const { startServer } = require('./server');

// Saturday: the first day of the app's week, so a new plan covers all 7 days.
const SATURDAY = new Date('2026-12-26T12:00:00+02:00');

const test = base.test.extend({
  site: [
    async ({}, use) => {
      const s = await startServer();
      await use(s);
      await s.stop();
    },
    { scope: 'worker' },
  ],
  // A first-time visitor at a fixed date. The test fails on any uncaught page error.
  app: async ({ page, site }, use) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    await page.clock.setFixedTime(SATURDAY);
    await page.goto(site.url);
    await use(page);
    base.expect(errors).toEqual([]);
  },
  // Same, with the name dialog already answered.
  home: async ({ app }, use) => {
    await signIn(app);
    await use(app);
  },
});

// The shortest way through the first visit.
async function signIn(page, name = 'منى', sex = 'f') {
  await page.click('#hiGo');
  await page.click('#trSkip');
  await page.fill('#naIn', name);
  await page.click(`#naSex [data-sx=${sex}]`);
  await page.click('#naOk');
  await page.click('#hiDone');
}
const openTab = (page, t) => page.click(`.tab[data-t=${t}]`);
const stored = (page, k) => page.evaluate(k => JSON.parse(localStorage.getItem('hnakl.' + k)), k);

module.exports = { test, expect: base.expect, openTab, stored, signIn };
