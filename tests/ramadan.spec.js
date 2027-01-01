// The Ramadan tab: an option, a week of tables, its shopping, and what to prepare.
const { test, expect, openTab, stored, signIn } = require('./fixtures');
const { boot } = require('./engines');

const BEFORE = '2027-02-01T12:00:00+02:00';
const table = `() => ram.days.map(d => Object.fromEntries(RAM_ROWS.map(([k]) => [k, (ramDish(d[k]) || {}).n])))`;

test.describe('engine', () => {
  test('every name in the lists is a dish the app has', () => {
    const run = boot();
    expect(
      run(`() => [...Object.values(RAM_LIST), RAM_PASTRY, RAM_SALAD, RAM_SYRUP, RAM_MILK, RAM_CHEAP_SWEET, RAM_LIGHT_SWEET,
        RAM_FREEZE.map(f => f[0]), JUICES].flat().filter(n => !ramNamed(n))`),
    ).toEqual([]);
  });

  test('the first day comes from the calendar, for this year or the next', () => {
    const first = now => boot({ now })('() => key(firstFast())');
    expect(first(BEFORE)).toBe('2027-2-8');
    expect(first('2027-02-20T12:00:00+02:00')).toBe('2027-2-20');
    expect(first('2027-06-01T12:00:00+02:00')).toBe('2028-1-28');
  });

  test('a balanced week: no repeated main, no same protein two days running, one long dish a day', () => {
    const run = boot({ now: BEFORE });
    for (const mode of ['all', 'save', 'light'])
      for (let n = 0; n < 15; n++) {
        run(`m => { setRam({ mode: m }); newRam('2027-2-8') }`, mode);
        const days = run(
          `() => ram.days.map(d => ({ m: ramDish(d.m), p: ramDish(d.p), k: protKey(ramDish(d.m)), d }))`,
        );
        expect(days).toHaveLength(7);
        expect(new Set(days.map(x => x.m.id)).size).toBe(7);
        days.forEach((x, i) => {
          if (i && mode !== 'light') expect(x.k).not.toBe(days[i - 1].k);
          expect(x.m.t > 2 && x.p.t > 2).toBe(false);
          for (const k of ['h', 's', 'd']) expect(x.d[k]).toBeTruthy();
          if (mode === 'save') expect(x.m.tg).not.toContain('لحمة');
          if (mode === 'light') expect(x.m.m).not.toBe('h');
        });
      }
  });

  test('disliked and hidden dishes stay off the table, and the house dishes may join', () => {
    const own = { id: 'u1', n: 'طبق ماما', tg: ['فراخ'], t: 2, m: 'h', ml: 'g', ing: [], st: [] };
    const run = boot({ now: BEFORE, saved: { dislike: ['بامية', 'سمك'], hidden: ['b:كشري'], custom: [own] } });
    for (let n = 0; n < 15; n++) {
      run(`() => newRam('2027-2-8')`);
      expect(JSON.stringify(run(table))).not.toMatch(/بامية|سمك|كشري/);
    }
    expect(run(`() => ramPool('m').some(d => d.id === 'u1')`)).toBe(true);
  });

  test('swapping changes one row, and a new main takes a side that suits it', () => {
    const run = boot({ now: BEFORE });
    run(`() => newRam('2027-2-8')`);
    const before = run(table);
    run(`() => ramSwap(2, 's')`);
    const after = run(table);
    expect(after[2].s).not.toBe(before[2].s);
    expect({ ...after[2], s: 0 }).toEqual({ ...before[2], s: 0 });
    for (let n = 0; n < 20; n++) {
      run(`() => ramSwap(2, 'm')`);
      expect(run(`() => ramPool('p', ramDish(ram.days[2].m)).some(d => d.id === ram.days[2].p)`)).toBe(true);
    }
    expect(run(table).filter((_, i) => i !== 2)).toEqual(before.filter((_, i) => i !== 2));
  });

  test('bought things belong to their days: they survive a longer plan, and a day out needs only suhoor', () => {
    const run = boot({ now: BEFORE });
    run(`() => newRam('2027-2-8')`);
    const need = `() => ramItems().filter(i => !ramHas(i)).map(i => i.key)`;
    run(`() => ramItems().forEach(i => ramGot(i.key, true))`);
    expect(run(need)).toEqual([]);
    const four = run.saved('ramadan');
    expect(four.days.filter(d => Object.keys(d.got).length)).toHaveLength(3);

    // two days later: one bought day is left, and the days after it are still to buy
    const later = boot({ now: '2027-02-10T12:00:00+02:00', saved: { ramadan: four } });
    expect(later('() => ramLeft()')).toEqual([2, 3, 4, 5, 6]);
    later('() => moreRam()');
    expect(later(table)).toHaveLength(7);
    expect(later(table).slice(0, 5)).toEqual(run(table).slice(2));
    expect(later(need).length).toBeGreaterThan(5);
    expect(later(`() => shopItems(ramParts(ram.days[0])).every(i => i.key in ram.days[0].got)`)).toBe(true);

    run(`() => ramAway(3, 'out')`);
    expect(run(`() => ramParts(ram.days[3]).map(d => d.id)`)).toEqual([four.days[3].h]);
  });

  test('taking a bought thing back asks for it again', () => {
    const run = boot({ now: BEFORE });
    run(`() => newRam('2027-2-8')`);
    const k = run(`() => ramItems().find(i => !ramHas(i) && i.c === 'v').key`);
    const has = `k => ramHas(ramItems().find(i => i.key === k))`;
    run(`k => ramGot(k, true)`, k);
    expect(run(has, k)).toBe(true);
    run(`k => ramGot(k, false)`, k);
    expect(run(has, k)).toBe(false);
  });

  test('the kitchen hour counts back from maghrib, and broken saved data is cleaned', () => {
    const run = boot({
      now: BEFORE,
      saved: { ramadan: { start: 'x', days: [null, 3], mode: '?', maghrib: '<b>', prep: [1, 'تمر'], shop: 99 } },
    });
    expect(run('() => ram')).toEqual({ start: '', days: [], mode: 'all', shop: 3, prep: ['تمر'], maghrib: '' });
    run(
      `() => { newRam('2027-2-8'); setRam({ maghrib: '17:35' }); ram.days[0].m = 'b:كفتة مشوية'; ram.days[0].p = 'x:طحينة' }`,
    );
    expect(run('() => ramStart(ram.days[0])')).toMatch(/٣:٤٥/);
  });

  test('in Ramadan the breakfast question suggests suhoor that suits a fast', () => {
    const run = boot({ now: '2027-02-20T12:00:00+02:00' });
    run(`() => { ans.meal = 'f' }`);
    expect(run(`() => askPool().filter(d => !SUHOOR.includes(d.n)).map(d => d.n)`)).toEqual([]);
    const meal = now => boot({ now })('() => ans.meal');
    expect(meal('2027-02-20T09:30:00+02:00')).toBe('g');
    expect(meal('2027-02-20T22:30:00+02:00')).toBe('f');
    expect(meal('2027-06-20T22:30:00+03:00')).toBe('a');
  });
});

test('off by default; the welcome page turns it on, the settings turn it off and keep the plan', async ({ app }) => {
  const tab = app.locator('.tab[data-t=ramadan]');
  await expect(tab).toBeHidden();
  await app.click('#hiRam');
  await signIn(app);
  await expect(tab).toBeVisible();
  await openTab(app, 'ramadan');
  await app.click('#ramNew');
  await expect(app.locator('.rday')).toHaveCount(7);
  const { days } = await stored(app, 'ramadan');
  await app.reload();
  await expect(app.locator('.rday')).toHaveCount(7);

  await openTab(app, 'mine');
  await app.selectOption('#sRamTab', 'off');
  await expect(tab).toBeHidden();
  await app.reload();
  await expect(app.locator('section:visible')).toHaveCount(1);
  await expect(tab).toBeHidden();
  expect((await stored(app, 'ramadan')).days).toEqual(days);
});

test('a visitor from before is asked once', async ({ home }) => {
  await expect(home.locator('#ramCard')).toBeHidden();
  await home.evaluate(() =>
    localStorage.setItem('hnakl.stats', JSON.stringify({ days: ['2026-12-20', '2026-12-26'], ok: 0 })),
  );
  await home.reload();
  await home.click('#ramNo');
  await home.reload();
  await expect(home.locator('#ramCard')).toBeHidden();
  await home.evaluate(() => {
    const p = JSON.parse(localStorage.getItem('hnakl.prefs'));
    delete p.noRam;
    localStorage.setItem('hnakl.prefs', JSON.stringify(p));
  });
  await home.reload();
  await home.click('#ramYes');
  await expect(home.locator('#v-ramadan')).toBeVisible();
});

test.describe('the tab', () => {
  test.beforeEach(async ({ app }) => {
    await app.click('#hiRam');
    await signIn(app);
    await openTab(app, 'ramadan');
    await app.click('#ramNew');
  });

  test('opens a recipe, swaps a row, and moves to another day with the same dishes', async ({ app }) => {
    const main = app.locator('.rday[open] [data-ropen="0,m"]'),
      name = await main.innerText();
    await main.click();
    await expect(app.locator('#ramDish h2')).toHaveText(name);
    await app.click('[data-rre="0,m"]');
    await expect(main).not.toHaveText(name);

    const ids = (await stored(app, 'ramadan')).days.map(d => d.m);
    await app.fill('#ramFrom', '2027-02-09');
    await app.locator('#ramFrom').dispatchEvent('change');
    const moved = await stored(app, 'ramadan');
    expect([moved.start, moved.days.map(d => d.m)]).toEqual(['2027-2-9', ids]);
    await expect(app.locator('.rday summary').first()).toContainText('٩ فبراير');
  });

  test('an invitation leaves only suhoor, and the list goes through the review', async ({ app }) => {
    await app.selectOption('[data-rst="0"]', 'out');
    await expect(app.locator('.rday').first().locator('.feast li')).toHaveCount(1);
    const chips = app.locator('#ramShop > .chips .chip'),
      n = await chips.count();
    await chips.first().click();
    await expect(chips).toHaveCount(n - 1);
    await app.click('#ramWa');
    await expect(app.locator('#wrList input')).toHaveCount(n - 1);
  });

  test('the prepare list ticks and remembers', async ({ app }) => {
    await app.click('[data-prep=b] summary');
    await app.click('[data-prep=b] .cstep >> nth=0');
    await expect(app.locator('[data-prep=b] summary')).toContainText('١ من ١٠');
    expect((await stored(app, 'ramadan')).prep).toEqual(['سمبوسك باللحمة المفرومة']);
  });

  test('a new plan is made only on the second tap', async ({ app }) => {
    const before = (await stored(app, 'ramadan')).days;
    await app.click('#ramAll');
    expect((await stored(app, 'ramadan')).days).toEqual(before);
    await app.click('#ramAll');
    expect((await stored(app, 'ramadan')).days).not.toEqual(before);
  });
});
