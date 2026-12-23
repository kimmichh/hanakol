// The drawings and the motion. Unlike the other files, most of these run with motion switched on.
const { test, expect, openTab, stored } = require('./fixtures');

test.describe('motion on', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' }, hasTouch: true });

  test('the lid lifts off the dish, then gets out of the way', async ({ home }) => {
    await home.click('#go');
    await home.waitForTimeout(350);
    await expect(home.locator('#result .choosing .cover')).toHaveCount(1);
    await expect(home.locator('#result h2:not(.shufT)')).toBeVisible();
    await expect(home.locator('#result .art.in')).toHaveCount(1);
    await expect(home.locator('#result .cover')).toHaveCount(0);
    await expect(home.locator('#result .art.in')).toHaveCount(0);
  });

  test('taps inside the card do not serve the dish again', async ({ home }) => {
    await home.click('#go');
    await expect(home.locator('#result [data-ppl]').first()).toBeVisible();
    await expect(home.locator('#result .art.in')).toHaveCount(0);
    await home.click('#result [data-ppl="6"]');
    await expect(home.locator('#result .art')).toBeVisible();
    await expect(home.locator('#result .art.in')).toHaveCount(0);
  });

  const swipe = (page, dx, dy = 0) =>
    page.evaluate(
      ([dx, dy]) => {
        const el = document.querySelector('#result h2'),
          fire = (type, x, y) =>
            el.dispatchEvent(
              new PointerEvent(type, { bubbles: true, isPrimary: true, pointerType: 'touch', clientX: x, clientY: y }),
            );
        fire('pointerdown', 180, 300);
        for (let i = 1; i <= 5; i++) fire('pointermove', 180 + (dx * i) / 5, 300 + (dy * i) / 5);
        fire('pointerup', 180 + dx, 300 + dy);
      },
      [dx, dy],
    );
  const picked = async page => {
    await page.click('#go');
    await expect(page.locator('#result h2:not(.shufT)')).toBeVisible();
    return page.locator('#result h2').innerText();
  };

  for (const dx of [-130, 130])
    test(`swiping the card ${dx < 0 ? 'left' : 'right'} asks for another dish`, async ({ home }) => {
      const first = await picked(home);
      await swipe(home, dx);
      await expect(home.locator('#result h2')).not.toHaveText(first);
      await expect(home.locator('.ghost-card')).toHaveCount(0);
      expect((await stored(home, 'stats')).chg).toBe(1);
      expect(await home.locator('#result').evaluate(e => e.style.transform)).toBe('');
    });

  test('a small swipe or a scroll changes nothing', async ({ home }) => {
    const first = await picked(home);
    await swipe(home, 40);
    await swipe(home, 60, 200);
    await expect(home.locator('#result h2')).toHaveText(first);
    expect((await stored(home, 'stats')).chg).toBe(0);
  });

  test('the switch in the settings stops all motion, now and after a reload', async ({ home }) => {
    await openTab(home, 'mine');
    await home.selectOption('#sMotion', 'off');
    const running = () => home.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
    await expect.poll(running).toBe(0);
    await home.reload();
    await openTab(home, 'ask');
    await home.click('#go');
    await expect(home.locator('#result h2:not(.shufT)')).toBeVisible();
    expect(await running()).toBe(0);
  });

  test('nothing is cut off sideways while cards move', async ({ home }) => {
    await home.setViewportSize({ width: 320, height: 640 });
    await picked(home);
    await home.click('#result [data-swap]');
    expect(await home.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});

const cookLentils = async page => {
  await page.fill('#q', 'شوربة عدس');
  await page.click('#sug [data-open]');
  await page.click('#result [data-cook]');
};

test('a step timer survives a reload, rings once and can be closed', async ({ home }) => {
  await cookLentils(home);
  await home.locator('#cookCard .tm').first().click();
  const [t] = (await stored(home, 'cooking')).timers;
  await expect(home.locator('#cookCard .tmr b')).not.toHaveText('الوقت خلص');
  await home.reload();
  await expect(home.locator('#cookCard .tmr')).toHaveCount(1);
  await home.clock.setFixedTime(t.end + 1000);
  await expect(home.locator('#cookCard .tmr.rang b')).toHaveText('الوقت خلص');
  await expect(home.locator('#toast')).toContainText('خلصت');
  await home.click('#cookCard [data-tstop]');
  await expect(home.locator('#cookCard .tmr')).toHaveCount(0);
  expect((await stored(home, 'cooking')).timers).toEqual([]);
});

test('the plate fills up as the steps are done', async ({ home }) => {
  await cookLentils(home);
  const waiting = home.locator('#cookCard .pc.wait'),
    steps = await home.locator('#cookCard .cstep').count();
  expect(await waiting.count()).toBeGreaterThan(0);
  for (let i = 0; i < steps; i++) await home.click(`#cookCard [data-cstep="${i}"]`);
  await expect(waiting).toHaveCount(0);
  await home.click('#cDone');
  await expect(home.locator('#cookCard .done .art')).toBeVisible();
});

test('the shared picture includes the drawing', async ({ home }) => {
  await home.fill('#q', 'كشري');
  await home.click('#sug [data-open]');
  const share = async () => {
    const [file] = await Promise.all([
      home.waitForEvent('download'),
      home.locator('#result [data-share]').evaluate(a => {
        a.removeAttribute('target');
        a.addEventListener('click', e => e.preventDefault());
        a.click();
      }),
    ]);
    const png = require('fs').readFileSync(await file.path());
    return png.readUInt32BE(20); // height
  };
  const plain = await share();
  await home.locator('#result [data-share]').dispatchEvent('pointerdown');
  await expect.poll(share).toBe(plain + 380);
});

test('a wide search in the dictionary still lists every match', async ({ home }) => {
  await openTab(home, 'mine');
  await home.fill('#find', 'ا');
  await expect.poll(() => home.locator('#mine li').count()).toBeGreaterThan(60);
  await home.fill('#find', 'كشري');
  await home.waitForTimeout(300);
  await expect(home.locator('#mine li')).toHaveCount(1);
});
