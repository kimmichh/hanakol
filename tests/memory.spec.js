// The album, a dish's photo and note, the recap, the challenge and the family vote.
const fs = require('fs');
const path = require('path');
const { default: AxeBuilder } = require('@axe-core/playwright');
const { test, expect, openTab, stored } = require('./fixtures');

const PIC = path.join(__dirname, '..', 'icon-512.png');
// Four different days of cooking, then a fresh start of the app.
const cookedApp = async page => {
  await page.evaluate(() => {
    const at = ['2026-12-3', '2026-12-10', '2026-12-18', '2026-12-22'];
    const ids = ['b:كشري', 'b:كشري', 'b:شكشوكة', 'b:حواوشي'];
    localStorage.setItem('hnakl.hist', JSON.stringify(at.map((d, i) => ({ d, id: ids[i] }))));
  });
  await page.reload();
  await openTab(page, 'mine');
};

test('the album shows what was cooked, and the rest on request', async ({ home }) => {
  await cookedApp(home);
  await expect(home.locator('#album .tile')).toHaveCount(3);
  await home.click('#albumAll');
  expect(await home.locator('#album .tile.grey').count()).toBeGreaterThan(150);
  await home.locator('#album .tile.grey').first().click();
  await expect(home.locator('#result h2')).toBeVisible();
});

test('a photo and a note are kept, backed up, restored and wiped', async ({ home }) => {
  await cookedApp(home);
  const open = () => home.click('#album [data-mem="b:كشري"]');
  await open();
  await home.setInputFiles('#mmFile', PIC);
  await expect(home.locator('#mmPic img')).toBeVisible();
  await home.fill('#mmNote', 'زودت <b>شطة</b>');
  await home.click('#mmClose');
  await expect(home.locator('#album [data-mem="b:كشري"]')).toContainText('📷');

  await home.evaluate(() => document.querySelectorAll('#v-mine details').forEach(d => (d.open = true)));
  const [file] = await Promise.all([home.waitForEvent('download'), home.click('#bkSave')]);
  const saved = await file.path();
  expect(Object.keys(JSON.parse(fs.readFileSync(saved, 'utf8')).photos)).toEqual(['b:كشري']);

  await home.click('#wipeAll');
  await home.click('#wipeAll');
  await home.waitForURL(u => !u.search);
  await home.click('#naSkip');
  await openTab(home, 'mine');
  await expect(home.locator('#album .tile')).toHaveCount(0);

  await home.setInputFiles('#bkFile', { name: 'b.json', mimeType: 'application/json', buffer: fs.readFileSync(saved) });
  await home.waitForEvent('load');
  await openTab(home, 'mine');
  await open();
  await expect(home.locator('#mmPic img')).toBeVisible();
  await expect(home.locator('#mmNote')).toHaveValue('زودت <b>شطة</b>');
  await home.click('#mmOpen');
  await expect(home.locator('#result')).toContainText('زودت <b>شطة</b>');
});

test('wiping everything removes the photos too', async ({ home }) => {
  await cookedApp(home);
  await home.click('#album [data-mem="b:كشري"]');
  await home.setInputFiles('#mmFile', PIC);
  await expect(home.locator('#mmPic img')).toBeVisible();
  await home.goto(home.url() + '?reset=1');
  await home.waitForURL(u => !u.search);
  await home.click('#naSkip');
  await cookedApp(home);
  await home.click('#album [data-mem="b:كشري"]');
  await home.waitForTimeout(300);
  await expect(home.locator('#mmPic img')).toHaveCount(0);
});

test('a file that is not a picture changes nothing', async ({ home }) => {
  await cookedApp(home);
  await home.click('#album .tile >> nth=0');
  await home.setInputFiles('#mmFile', { name: 'x.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('nope') });
  await expect(home.locator('#toast')).toContainText('مش بتتفتح');
  await expect(home.locator('#mmPic img')).toHaveCount(0);
});

test('the recap is shared as a picture', async ({ home }) => {
  await cookedApp(home);
  await expect(home.locator('#recap')).toContainText('٤ مرات');
  await home.waitForTimeout(300);
  const [file] = await Promise.all([home.waitForEvent('download'), home.click('#recapShare')]);
  expect(fs.readFileSync(await file.path()).readUInt32BE(16)).toBe(1080);
});

test('a challenge starts and stops without a fuss', async ({ home }) => {
  await openTab(home, 'mine');
  await home.click('#v-mine summary:has-text("تحدي")');
  await home.click('[data-chal=beans]');
  expect((await stored(home, 'challenge')).k).toBe('beans');
  await expect(home.locator('#chal .dots i')).toHaveCount(2);
  await home.click('[data-chal=""]');
  expect(await stored(home, 'challenge')).toBe(null);
});

test('the family vote goes to WhatsApp and is still there on the way back', async ({ home }) => {
  await home.click('#vote');
  const names = await home.locator('#result .vote button').evaluateAll(b => b.map(x => x.firstChild.textContent));
  expect(names).toHaveLength(3);
  const text = new URL(await home.locator('#result .wa').getAttribute('href')).searchParams.get('text');
  names.forEach((n, i) => expect(text).toContain('١٢٣'[i] + '. ' + n));
  await home.waitForTimeout(100);
  await home.reload();
  await expect(home.locator('#result .vote li')).toHaveCount(3);
  await home.locator('#result .vote button').nth(1).click();
  await expect(home.locator('#result h2')).toHaveText(names[1]);
});

for (const colorScheme of ['light', 'dark'])
  test.describe(colorScheme, () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } });
    test('the new screens pass the accessibility rules', async ({ home }) => {
      const problems = [];
      const scan = async name => {
        const { violations } = await new AxeBuilder({ page: home }).analyze();
        violations.forEach(v => v.nodes.forEach(n => problems.push(`${name}: ${v.id} ${n.target}`)));
      };
      await home.click('#vote');
      await scan('vote');
      await cookedApp(home);
      await home.evaluate(() => document.querySelectorAll('#v-mine details').forEach(d => (d.open = true)));
      await home.click('#albumAll');
      await home.click('[data-chal=light]');
      await scan('album');
      await home.click('#album [data-mem] >> nth=0');
      await scan('photo and note');
      expect(problems).toEqual([]);
    });
  });
