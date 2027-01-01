// Automatic accessibility rules on every screen, plus what they cannot see.
const { default: AxeBuilder } = require('@axe-core/playwright');
const { test, expect, openTab } = require('./fixtures');

for (const colorScheme of ['light', 'dark'])
  test.describe(colorScheme, () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } });
    // every screen is scanned in both colours; in two parts, so each stays well inside the time limit
    const scanner = page => {
      const problems = [];
      const scan = async screen => {
        await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))));
        const { violations } = await new AxeBuilder({ page }).analyze();
        violations.forEach(v => v.nodes.forEach(n => problems.push(`${screen}: ${v.id} ${n.target}`)));
      };
      return { problems, scan };
    };
    test('the first visit passes the accessibility rules', async ({ app }) => {
      const { problems, scan } = scanner(app);
      await scan('welcome');
      await app.click('#hiGo');
      await scan('tour');
      for (const _ of [1, 2, 3]) {
        await app.click('#trNext');
        await scan('tour');
      }
      await app.click('#trNext');
      await scan('name');
      await app.fill('#naIn', 'منى');
      await app.click('#naOk');
      await app.click('#hiFav .tile >> nth=0');
      await scan('favourites');
      await app.click('#hiDone');
      await app.click('#go');
      await scan('suggestion');
      await app.click('#result [data-cook]');
      await scan('cooking');
      expect(problems).toEqual([]);
    });
    test('every tab passes the accessibility rules', async ({ home: app }) => {
      const { problems, scan } = scanner(app);
      await app.click('#go');
      await app.click('#result [data-cook]');
      await openTab(app, 'week');
      await app.click('#wkNew');
      await scan('week');
      await app.click('#kitOpen');
      await scan('kitchen');
      await app.click('#kLater');
      await openTab(app, 'wheel');
      await app.click('#spin');
      await expect(app.locator('#wres')).toBeVisible();
      await scan('wheel');
      await openTab(app, 'feast');
      await app.click('#feastGo');
      await scan('feast');
      await openTab(app, 'mine');
      await app.evaluate(() => document.querySelectorAll('#v-mine details').forEach(d => (d.open = true)));
      await scan('dictionary');
      await app.selectOption('#sRamTab', 'on');
      await openTab(app, 'ramadan');
      await app.click('#ramNew');
      await app.evaluate(() => document.querySelectorAll('#v-ramadan details').forEach(d => (d.open = true)));
      await scan('ramadan');
      expect(problems).toEqual([]);
    });
  });

test('the picked dish is announced', async ({ home }) => {
  await home.click('#go');
  await expect(home.locator('#say')).toHaveText(await home.locator('#result h2').innerText());
});

test('nothing is cut off sideways on a small phone with large text', async ({ home }) => {
  await home.setViewportSize({ width: 320, height: 640 });
  await home.addStyleTag({ content: '.chip,.btn,p,li,label,small,input,select{font-size:24px!important}' });
  await openTab(home, 'mine');
  await home.selectOption('#sRamTab', 'on');
  for (const t of ['ask', 'week', 'wheel', 'feast', 'mine', 'ramadan']) {
    await openTab(home, t);
    if (t === 'ramadan') await home.click('#ramNew');
    expect([t, await home.evaluate(() => document.documentElement.scrollWidth)]).toEqual([t, 320]);
  }
});
