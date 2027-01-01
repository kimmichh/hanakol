// Sending a reviewed shopping list to iPhone Reminders through the Scriptable app.
const { default: AxeBuilder } = require('@axe-core/playwright');
const { test, expect, openTab } = require('./fixtures');

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';

async function openReview(page) {
  await openTab(page, 'week');
  await page.click('#wkNew');
  await page.click('#wkWa');
  await expect(page.locator('#waRev')).toBeVisible();
}

test.describe('on an iPhone', () => {
  test.use({ userAgent: IPHONE });

  test('explains the setup once, then sends the reviewed list', async ({ home }) => {
    await openReview(home);
    // one button on the page, and both ways to send are in sight before the list
    await expect(home.locator('#wrSend')).toBeInViewport({ ratio: 1 });
    await expect(home.locator('#wrRemGo')).toBeInViewport({ ratio: 1 });
    await home.locator('#wrList input').first().fill('٥ كيلو بصل & توم');
    await home.click('#wrAdd');
    await home.locator('#wrList input').last().fill('مناديل');
    await home.click('#wrRemGo');
    await expect(home.locator('#wrRemBox')).toBeInViewport({ ratio: 0.9 });
    const file = home.waitForEvent('download');
    await home.click('#wrRemBox a[download]');
    expect((await file).suggestedFilename()).toBe('Matbakhna.scriptable');
    expect((await new AxeBuilder({ page: home }).include('#waRev').analyze()).violations.map(v => v.id)).toEqual([]);
    await home.click('#wrRemOk');
    await expect(home.locator('#wrRemBox')).toBeHidden();

    const sent = new URL(await home.locator('#wrRemGo').getAttribute('href')).searchParams.get('text').split('\n');
    expect(sent[0]).toMatch(/^#/);
    expect(sent[1]).toBe('٥ كيلو بصل & توم');
    expect(sent.slice(-2)).toEqual(['#حاجات تانية', 'مناديل']);
    expect(sent.filter(l => !l.startsWith('#'))).toHaveLength(await home.locator('#wrList input').count());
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
  await openReview(home);
  await expect(home.locator('#wrSend')).toBeInViewport({ ratio: 1 });
  await expect(home.locator('#wrRem')).toBeHidden();
});

test('the page itself has one send button, whatever it is sent with', async ({ home }) => {
  await openTab(home, 'week');
  await home.click('#wkNew');
  await expect(home.locator('#wkWa')).toHaveText('ابعتي النواقص');
  for (const el of await home.locator('a.wa.list').all())
    expect(await el.textContent()).not.toMatch(/واتساب|ريمايندرز/);
});
