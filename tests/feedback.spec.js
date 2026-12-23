// Telling the programme what you think of a recipe.
const { default: AxeBuilder } = require('@axe-core/playwright');
const { test, expect, stored } = require('./fixtures');
const { boot } = require('./engines');

test('feedback: a long message leaves the ready link, because Messenger would refuse it', () => {
  const link = t => boot()('t => feedbackLink(t)', t);
  expect(decodeURIComponent(link('حلوة').split('?text=')[1])).toBe('حلوة');
  expect(link('ط'.repeat(500))).toBe('https://m.me/mtbkhna.alsghyr');
});

test('a rating, a problem and a change reach the page in one message', async ({ home }) => {
  await home.click('#go');
  await home.click('#result [data-fb]');
  const name = await home.locator('#fbT').innerText();
  expect((await new AxeBuilder({ page: home }).analyze()).violations.map(v => v.id)).toEqual([]);

  await home.evaluate(() => {
    window.sent = [];
    document.querySelector('#fbSend').addEventListener('click', e => {
      if (!e.defaultPrevented) window.sent.push(e.currentTarget.href);
      e.preventDefault();
    });
  });
  await home.click('#fbSend');
  expect(await home.evaluate(() => window.sent)).toEqual([]); // nothing said yet

  await home.click('#fbRate [data-rate="1"]');
  await home.click('#fbWhat [data-issue=amounts]');
  await home.fill('#fbWords', 'كوباية ونص أحسن');
  await home.click('#fbSend');
  const text = decodeURIComponent((await home.evaluate(() => window.sent[0])).split('?text=')[1]);
  for (const part of [name, 'محتاج يتظبط: المقادير', 'كوباية ونص أحسن', 'التقييم']) expect(text).toContain(part);
  expect(text).not.toContain('منى');

  await home.click('#fbKeep');
  expect(Object.values(await stored(home, 'notes'))).toEqual(['كوباية ونص أحسن']);
  expect(Object.values(await stored(home, 'rate'))).toEqual([1]);
});
