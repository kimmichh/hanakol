// Anonymous counting: silent until switched on, and never carrying anything personal.
const { test, expect, openTab, signIn } = require('./fixtures');

const TO = 'https://count.test/count';
async function open(page, site, on = true) {
  const sent = [];
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.route(TO + '**', r => {
    sent.push(Object.fromEntries(new URL(r.request().url()).searchParams));
    r.fulfill({ status: 200, body: '' });
  });
  if (on)
    await page.route(site.url, async r => {
      const res = await r.fetch();
      const body = (await res.text()).replace('name="hnakl:count" content=""', `name="hnakl:count" content="${TO}"`);
      expect(body).toContain(TO);
      r.fulfill({ response: res, body });
    });
  await page.goto(site.url);
  return sent;
}

test('nothing is sent while no address is set', async ({ page, site }) => {
  const outside = [];
  page.on('request', r => !r.url().startsWith(site.url) && !/fonts\./.test(r.url()) && outside.push(r.url()));
  await open(page, site, false);
  await signIn(page);
  await page.click('#go');
  await page.click('#result [data-cook]');
  await openTab(page, 'mine');
  await expect(page.locator('#countRow')).toBeHidden();
  expect(outside.filter(u => /^http/.test(u))).toEqual([]);
});

test('counts the visit and the dish, without the name, a search or an own recipe', async ({ page, site }) => {
  const sent = await open(page, site);
  await signIn(page, 'سرّية');
  await page.fill('#q', 'بحث خاص');
  await page.click('#go');
  await page.click('#result [data-cook]');
  await expect.poll(() => sent.map(s => s.p).join()).toMatch(/^browser,welcome-start.*suggest.*cook\/./);
  expect(JSON.stringify(sent)).not.toMatch(/سرّية|بحث خاص/);
  expect(new Set(sent.flatMap(Object.keys))).toEqual(new Set(['p', 't', 'rnd', 'b', 's', 'e']));
});

test('the settings switch stops it', async ({ page, site }) => {
  const sent = await open(page, site);
  await signIn(page);
  await openTab(page, 'mine');
  await page.selectOption('#sCount', 'off');
  const before = sent.length;
  await openTab(page, 'week');
  await page.reload();
  await openTab(page, 'wheel');
  expect(sent.length).toBe(before);
});
