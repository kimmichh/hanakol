const fs = require('fs');
const { test, expect, openTab, stored, signIn } = require('./fixtures');

test('first visit: the welcome, the tour, the name and the favourites, once', async ({ app }) => {
  await expect(app.locator('#hi .hero')).toBeVisible();
  await app.click('#hiGo');
  for (let i = 0; i < 4; i++) await app.click('#trNext');
  await app.fill('#naIn', 'منى');
  await app.click('#naOk');
  await app.click('#hiFav [data-love="b:كشري"]');
  await app.click('#hiPpl [data-n="6"]');
  await app.click('#hiDone');
  await expect(app.locator('#hi')).toBeHidden();
  await expect(app.locator('#hello')).toContainText('منى');
  expect(await stored(app, 'fav')).toEqual(['b:كشري']);
  expect((await stored(app, 'prefs')).ppl).toBe(6);
  await app.reload();
  await expect(app.locator('#hi')).toBeHidden();
});

test('the welcome can be skipped with one tap, and the tour replayed later', async ({ app }) => {
  await app.click('#hiSkip');
  await expect(app.locator('#q')).toBeVisible();
  await openTab(app, 'mine');
  await app.click('#tourAgain');
  for (let i = 0; i < 4; i++) await app.click('#trNext');
  await expect(app.locator('#hi')).toBeHidden();
});

test('male form is used after choosing it', async ({ app }) => {
  await signIn(app, 'علي', 'm');
  await expect(app.locator('label[for=q]')).toContainText('اكتب اسمها');
});

test('all tabs open', async ({ home }) => {
  for (const t of ['week', 'wheel', 'feast', 'mine', 'ask']) {
    await openTab(home, t);
    await expect(home.locator('#v-' + t)).toBeVisible();
    await expect(home.locator('section:visible')).toHaveCount(1);
  }
});

for (const [meal, label] of [
  ['f', 'فطار'],
  ['g', 'غدا'],
  ['a', 'عشا'],
  ['sw', 'حلو'],
  ['dr', 'مشروب'],
]) {
  test(`suggests a recipe for ${meal}`, async ({ home }) => {
    const chip = home.locator(`#mealChips [data-v=${meal}]`);
    if ((await chip.getAttribute('aria-pressed')) !== 'true') await chip.click();
    await home.click('#go');
    const r = home.locator('#result');
    await expect(r.locator('h2')).not.toBeEmpty();
    await expect(r.locator('.meta')).toContainText(label);
    expect(await r.locator('.ing .chip').count()).toBeGreaterThan(0);
    expect(await r.locator('ol li').count()).toBeGreaterThan(0);
  });
}

test('"another one" gives a different dish', async ({ home }) => {
  await home.click('#go');
  const name = home.locator('#result h2');
  const first = await name.textContent();
  await home.click('#again');
  await expect(name).not.toHaveText(first);
});

test('search opens a dish and quantities follow the number of people', async ({ home }) => {
  await home.fill('#q', 'كشري');
  await home.locator('#sug button', { hasText: 'كشري' }).first().click();
  const r = home.locator('#result');
  await expect(r.locator('h2')).toHaveText('كشري');
  await r.locator('[data-ppl="4"]').click();
  const four = await r.locator('.ing .chip').allTextContents();
  await r.locator('[data-ppl="8"]').click();
  expect(await r.locator('.ing .chip').allTextContents()).not.toEqual(four);
  expect((await stored(home, 'prefs')).ppl).toBe(8);
});

test('cooking survives a reload, then lands in the log', async ({ home }) => {
  await home.click('#go');
  const id = await home.locator('#result').getAttribute('data-id');
  await home.click('#result [data-cook]');
  await home.locator('#cookCard .cstep').first().click();
  await home.reload();
  await expect(home.locator('#cookCard .cstep').first()).toHaveAttribute('aria-pressed', 'true');
  const steps = home.locator('#cookCard .cstep');
  for (let i = 1; i < (await steps.count()); i++) await steps.nth(i).click();
  await home.click('#cDone');
  await expect.poll(async () => (await stored(home, 'hist')).map(h => h.id)).toEqual([id]);
  expect(await stored(home, 'cooking')).toBeNull();
});

test('week plan has 7 different dishes and a shopping list', async ({ home }) => {
  await openTab(home, 'week');
  await home.click('#wkNew');
  await expect(home.locator('#wk li')).toHaveCount(7);
  const { ids } = await stored(home, 'week');
  expect(ids.filter(Boolean)).toHaveLength(7);
  expect(new Set(ids).size).toBe(7);
  const items = home.locator('#wkShop [data-got]');
  const before = await items.count();
  expect(before).toBeGreaterThan(5);
  await items.first().click();
  await expect(items).toHaveCount(before - 1);
});

test('"bought it all" empties the list, whatever the plan', async ({ home }) => {
  await openTab(home, 'week');
  const items = home.locator('#wkShop [data-got]');
  // plans are random; most need onions or garlic in bulk, which once got stuck on the list
  for (let i = 0; i < 8; i++) {
    await home.click('#wkNew');
    expect(await items.count()).toBeGreaterThan(0);
    await home.click('#wkBought');
    await expect(items).toHaveCount(0);
  }
  await home.click('#wkShop details.have summary');
  await home.locator('#wkShop [data-ungot]').first().click();
  await expect(items).toHaveCount(1);
});

test('wheel lands on a dish', async ({ home }) => {
  await openTab(home, 'wheel');
  await home.click('#spin');
  await expect(home.locator('#wres h2')).not.toBeEmpty({ timeout: 10000 });
});

test('feast builds a menu', async ({ home }) => {
  await openTab(home, 'feast');
  await home.click('#feastGo');
  await expect(home.locator('#feast')).toBeVisible();
  expect((await stored(home, 'feast')).m1).toBeTruthy();
  // every item on the menu has its drawing, salads and rice included
  const items = home.locator('#feast .feast li');
  expect(await items.count()).toBeGreaterThanOrEqual(7);
  await expect(home.locator('#feast .feast li > svg.art')).toHaveCount(await items.count());
});

test('disliked ingredients never show in the dictionary', async ({ home }) => {
  await openTab(home, 'mine');
  await home.fill('#find', 'ملوخية');
  await expect(home.locator('#mine')).toContainText('ملوخية بالفراخ');
  await home.locator('#dis .chip', { hasText: 'ملوخية' }).click();
  await expect(home.locator('#mine')).not.toContainText('ملوخية بالفراخ');
});

test('text typed by the user is never run as HTML', async ({ home }) => {
  await openTab(home, 'mine');
  await home.click('#addBox summary');
  await home.fill('#nName', '<img src=x id=evil>');
  await home.fill('#nIng', '<img src=x id=evil>');
  await home.locator('#nTags .chip').first().click();
  await home.click('#add');
  expect(await stored(home, 'custom')).toHaveLength(1);
  await openTab(home, 'ask');
  await home.fill('#q', 'evil');
  await home.locator('#sug button').first().click();
  await expect(home.locator('#result h2')).toHaveText('<img src=x id=evil>');
  await expect(home.locator('#evil')).toHaveCount(0);
});

test('backup restores what was wiped', async ({ home }) => {
  await home.click('#go');
  await home.click('#result .heart');
  const fav = await stored(home, 'fav');
  expect(fav).toHaveLength(1);
  await openTab(home, 'mine');
  await home.locator('summary', { hasText: 'نسخة احتياطية' }).click();
  const [dl] = await Promise.all([home.waitForEvent('download'), home.click('#bkSave')]);
  const buffer = fs.readFileSync(await dl.path());
  await home.evaluate(() => localStorage.setItem('hnakl.fav', '[]'));
  await Promise.all([
    home.waitForEvent('load'),
    home.setInputFiles('#bkFile', { name: 'b.json', mimeType: 'application/json', buffer }),
  ]);
  expect(await stored(home, 'fav')).toEqual(fav);
});

test('a broken backup changes nothing', async ({ home }) => {
  const before = await stored(home, 'prefs');
  await home.setInputFiles('#bkFile', {
    name: 'b.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"app":"hanakol","data":{"fav":5}}'),
  });
  await expect(home.locator('#toast')).toContainText('مش نسخة سليمة');
  expect(await stored(home, 'prefs')).toEqual(before);
});

test('corrupt saved data does not stop the app from opening', async ({ home }) => {
  await home.evaluate(() => {
    for (const k of ['custom', 'hist', 'fav', 'week', 'pantry', 'inv', 'kit', 'stats', 'rate'])
      localStorage.setItem('hnakl.' + k, '{broken');
    localStorage.setItem('hnakl.cooking', '{"id":"b:مش موجودة"}');
  });
  await home.reload();
  await home.click('#go');
  await expect(home.locator('#result h2')).not.toBeEmpty();
});

test('chips show what was chosen, and a second tap undoes it', async ({ home }) => {
  const toggles = async sel => {
    await home.click(sel);
    await expect(home.locator(sel)).toHaveAttribute('aria-pressed', 'true');
    await home.click(sel);
    await expect(home.locator(sel)).toHaveAttribute('aria-pressed', 'false');
  };
  await openTab(home, 'mine');
  await toggles('[data-dis="كوارع"]');
  await toggles('#favOnly');
  await openTab(home, 'week');
  await toggles('[data-wh="سمك"]');
  await home.click('#kitOpen');
  await toggles('#kBody [data-kk] >> nth=0');
});
