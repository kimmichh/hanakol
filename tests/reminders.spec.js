// Sending a reviewed shopping list to iPhone Reminders through the shortcut.
const { default: AxeBuilder } = require('@axe-core/playwright');
const { test, expect, openTab } = require('./fixtures');

const IPHONE =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  LINK = 'https://www.icloud.com/shortcuts/test';

// The same page, with a shortcut link filled in.
async function withShortcut(page) {
  await page.route(
    u => u.pathname === '/' || u.pathname.endsWith('/index.html'),
    async r => {
      const res = await r.fetch(),
        body = (await res.text()).replace(/(name: 'Matbakhna', link: )'[^']*'/, `$1'${LINK}'`);
      expect(body).toContain(LINK);
      await r.fulfill({ response: res, body });
    },
  );
  await page.reload();
}
async function openReview(page) {
  await openTab(page, 'week');
  await page.click('#wkNew');
  await page.click('#wkWa');
  await expect(page.locator('#waRev')).toBeVisible();
}

test.describe('on an iPhone', () => {
  test.use({ userAgent: IPHONE });

  test('explains the shortcut once, then sends the reviewed list', async ({ home }) => {
    await withShortcut(home);
    await openReview(home);
    await home.locator('#wrList input').first().fill('٥ كيلو بصل & توم');
    await home.click('#wrAdd');
    await home.locator('#wrList input').last().fill('مناديل');
    await home.click('#wrRemGo');
    await expect(home.locator('#wrRemBox')).toBeVisible();
    await expect(home.locator('#wrRemAdd')).toHaveAttribute('href', LINK);
    expect((await new AxeBuilder({ page: home }).include('#waRev').analyze()).violations.map(v => v.id)).toEqual([]);
    await home.click('#wrRemOk');
    await expect(home.locator('#wrRemBox')).toBeHidden();

    const sent = new URL(await home.locator('#wrRemGo').getAttribute('href')).searchParams.get('text').split('\n');
    expect(sent[0]).toMatch(/^# /);
    expect(sent[1]).toBe('٥ كيلو بصل & توم');
    expect(sent.slice(-2)).toEqual(['# حاجات تانية', 'مناديل']);
    expect(sent.filter(l => !l.startsWith('# '))).toHaveLength(await home.locator('#wrList input').count());
    // the second time it goes straight through
    const stopped = await home.evaluate(
      () =>
        new Promise(ok => {
          addEventListener('click', e => (ok(e.defaultPrevented), e.preventDefault()), { once: true });
          document.querySelector('#wrRemGo').click();
        }),
    );
    expect(stopped).toBe(false);
  });
});

test('other phones do not see it', async ({ home }) => {
  await withShortcut(home);
  await openReview(home);
  await expect(home.locator('#wrSend')).toBeVisible();
  await expect(home.locator('#wrRem')).toBeHidden();
});
