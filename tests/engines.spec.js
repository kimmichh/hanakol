const { test, expect } = require('@playwright/test');
const { boot } = require('./engines');

test('quantity: scales, keeps "to taste" lines, reads well in Arabic', () => {
  const run = boot();
  expect(run(`() => [1, 2, 3, 11].map(n => fq(n, 'كوباية رز'))`)).toEqual([
    'كوباية رز',
    'كوبايتين رز',
    '٣ كوبايات رز',
    '١١ كوباية رز',
  ]);
  expect(run(`() => fq(0.5, 'كيلو لحمة')`)).toBe('٥٠٠ جم لحمة');
  expect(run(`() => fq(1500, 'جم فراخ')`)).toBe('١ ونص كيلو فراخ');
  // every recipe gives a line per ingredient at every size, with no broken numbers
  const bad = run(
    `() => BASE.concat(EXTRA()).flatMap(d => [1, 2, 3, 5, 8, 10, 15].flatMap(n => ingOf(d, n).map(x => [d.n, n, x]))).filter(x => !x[2].trim() || /NaN|undefined|null|(^|\\s)٠ /.test(x[2]))`,
  );
  expect(bad).toEqual([]);
});

test('suggest: obeys meal, time and what is at home when it can', () => {
  const run = boot();
  for (const meal of ['f', 'g', 'a']) {
    expect(
      run(
        `m => { ans.meal = m; ans.time = '1'; return askPool().filter(d => d.t > 1 || !d.ml.includes(m)).map(d => d.n) }`,
        meal,
      ),
    ).toEqual([]);
  }
  expect(
    run(
      `() => { ans.meal = 'g'; ans.time = null; ans.have = ['فراخ']; return askPool().filter(d => !d.tg.includes('فراخ')).map(d => d.n) }`,
    ),
  ).toEqual([]);
});

test('suggest: always answers, for every combination of choices', () => {
  const run = boot();
  expect(
    run(`() => { const out = [];
    for (const meal of ['f', 'g', 'a']) for (const time of [null, '1', '2', '3']) for (const mood of [null, 'l', 'h', 's']) for (const t of [null, ...TAGS.map(x => x[0])]) {
      Object.assign(ans, { meal, time, mood, have: t ? [t] : [] });
      if (!pick() || typeof why(pick()) !== 'string') out.push([meal, time, mood, t]);
    } return out }`),
  ).toEqual([]);
});

test('suggest: never repeats a dish cooked this week', () => {
  const id = 'b:كشري';
  const run = boot({ saved: { hist: [{ id, d: '2026-12-24' }] } });
  expect(run(`() => { ans.meal = 'g'; return askPool().some(d => d.id === 'b:كشري') }`)).toBe(false);
  expect(
    boot({ saved: { hist: [{ id, d: '2026-12-10' }] } })(
      `() => { ans.meal = 'g'; return askPool().some(d => d.id === 'b:كشري') }`,
    ),
  ).toBe(true);
});

test('catalog: a dislike removes every dish that contains it', () => {
  const run = boot({ saved: { dislike: ['سمك', 'مشروم'] } });
  expect(run(`() => dishes.filter(d => d.tg.includes('سمك') || d.ing.join().includes('مشروم')).map(d => d.n)`)).toEqual(
    [],
  );
});

test('planner: 50 plans, each with 7 different dishes and never the same protein two days running', () => {
  const run = boot();
  const bad = run(`() => { const out = []; for (let i = 0; i < 50; i++) { newWeek(); const d = weekDays();
    if (new Set(week.ids).size !== 7 || d.some(x => !x)) out.push(week.ids);
    d.forEach((x, j) => { if (j && protKey(x) === protKey(d[j - 1])) out.push([d[j - 1].n, x.n]) }) } return out }`);
  expect(bad).toEqual([]);
});

test('planner: only plans from today to Friday', () => {
  const run = boot({ now: '2026-12-30T12:00:00+02:00' }); // Wednesday
  expect(run(`() => { newWeek(); return week.ids.map(Boolean) }`)).toEqual([
    false,
    false,
    false,
    false,
    true,
    true,
    true,
  ]);
});

test('shopping: every item can be marked as bought and brought back', () => {
  const run = boot();
  const stuck = run(`() => { const out = []; for (let i = 0; i < 40; i++) { newWeek(); inv.have = []; inv.out = [];
    shopItems(weekDays()).filter(it => !hasWhy(it)).forEach(it => { markGot(it, true); if (!hasWhy(it)) out.push('bought: ' + it.key);
      markGot(it, false); if (hasWhy(it)) out.push('back: ' + it.key) }) } return [...new Set(out)] }`);
  expect(stuck).toEqual([]);
});

test('shopping: labels are readable for every recipe', () => {
  const bad =
    boot()(`() => BASE.concat(EXTRA()).flatMap(d => [1, 4, 12].flatMap(n => shopItems([{ ...d, _n: n }]).map(it => [it, sLabel(it)])))
    .filter(([it, l]) => /NaN|undefined|null/.test(l) || !SORD.includes(it.c)).map(x => x[1])`);
  expect(bad).toEqual([]);
});

test('pantry: cooking takes from tracked staples only and undo gives it back', () => {
  const run = boot({ saved: { pantry: { lv: { رز: 10 }, shop: [], asked: [] } } });
  const [before, during, after] = run(`() => { const d = BASE.find(d => useOf(d, 4)['رز'] && useOf(d, 4)['زيت']);
    const b = { ...pantry.lv }; startCooking(d.id); finishCooking(today()); const m = { ...pantry.lv }; undoCooking(); return [b, m, { ...pantry.lv }] }`);
  expect(during.رز).toBeLessThan(before.رز);
  expect(Object.keys(during)).toEqual(['رز']);
  expect(after).toEqual(before);
  expect(run.saved('hist')).toEqual([]);
  expect(run.saved('cooking')).not.toBeNull();
});

test('kitchen: an inventory feeds the suggestions and clears the shopping list', () => {
  const run = boot();
  const r =
    run(`() => { const L = kitList(), m = L.m.find(it => kitTagOf(it) === 'فراخ'), g = L.g.find(it => kitTagOf(it) === 'رز');
    applyInventory([m.key, g.key]); ans.meal = 'g'; return { filled: prefillHave(true), have: ans.have, g: g.keys.every(k => inv.have.includes(k)) } }`);
  expect(r).toEqual({ filled: true, have: ['فراخ', 'رز'], g: true });
});

test('feast: a full menu, shopping list and timeline for every style and size', () => {
  const bad =
    boot()(`() => { const out = []; for (const fstyle of ['mix', 'فراخ', 'لحمة', 'سمك']) for (const guests of [6, 8, 10, 12, 15]) for (let i = 0; i < 5; i++) {
    Object.assign(fz, { fstyle, guests }); rollAll();
    const text = JSON.stringify([fShop(), fPlan(), decodeURIComponent(waFeast())]);
    if (!menu.m1 || !menu.sweet || menu.sal.length !== 3 || new Set(menu.sal).size !== 3 || /NaN|undefined|null/.test(text)) out.push([fstyle, guests, menu.sal]) }
    return out }`);
  expect(bad).toEqual([]);
});

test('feast: never puts a disliked or hidden salad on the table', () => {
  const run = boot({ saved: { dislike: ['بتنجان'], hidden: ['b:حمص بالطحينة'] } });
  const seen = run(`() => { const out = new Set();
    for (let i = 0; i < 100; i++) { rollAll(); roll('sal1'); menu.sal.forEach(x => out.add(x)) }
    return [...out] }`);
  expect(seen.length).toBeGreaterThan(3);
  expect(seen).not.toContain('بابا غنوج');
  expect(seen).not.toContain('حمص بالطحينة');
});

test('plate: every recipe has its own drawing row and every row is used', () => {
  const [missing, unused] = boot()(`() => {
    const names = BASE.concat(EXTRA()).map(d => d.n).concat(Object.keys(SIDES));
    const first = names.map(n => PLATES.findIndex(p => p.re.test(n)));
    return [names.filter((n, i) => first[i] < 0), PLATES.filter((p, i) => !first.includes(i)).map(p => p.re.source)] }`);
  expect(missing).toEqual([]);
  expect(unused).toEqual([]);
});

test('plate: a custom dish is drawn from its tags, not its name', () => {
  const run = boot({ saved: { custom: [{ id: 'u1', n: 'كشري ماما', tg: ['سمك', 'رز'] }] } });
  expect(run(`() => plateOf(byId('u1'))`)).toEqual({ vessel: 'plate', base: 'rice', pieces: ['fish', 'herb'] });
});

test('season: Ramadan turns on by itself every year and can be forced', () => {
  const ram = (day, prefs = {}) => boot({ now: day + 'T12:00:00+02:00', saved: { prefs } })('() => isRam()');
  for (const [day, on] of [
    ['2027-02-07', false],
    ['2027-02-08', true],
    ['2027-03-09', true],
    ['2027-03-10', false],
    ['2028-01-27', false],
    ['2028-02-10', true],
    ['2030-01-20', true],
    ['2030-12-28', true],
    ['2030-06-01', false],
  ])
    expect([day, ram(day)]).toEqual([day, on]);
  expect(ram('2027-06-01', { ram: 'on' })).toBe(true);
  expect(ram('2027-02-20', { ram: 'off' })).toBe(false);
});

test('catalog: renaming a recipe keeps favourites, history, ratings and the saved feast', () => {
  const edit = (id, text) =>
    id === 'dishes'
      ? text.replace(/^كشري\|/m, 'كشري مصري=كشري|')
      : id === 'sweets'
        ? text.replace(/^بسبوسة\|/m, 'بسبوسة بيتي=بسبوسة|')
        : text;
  const feast = { at: '2026-12-25', fz: {}, m1: 'b:كشري', m2: null, rice: null, sweet: 'بسبوسة', sal: [] };
  const run = boot({ edit, saved: { fav: ['b:كشري'], rate: { 'b:كشري': 1 }, feast } });
  expect(run(`() => fav.map(id => byId(id).n)`)).toEqual(['كشري مصري']);
  expect(run(`() => rate[byName('كشري مصري').id]`)).toBe(1);
  expect(run(`() => ingOf(byName('كشري مصري'), 4).length`)).toBeGreaterThan(3);
  expect(run(`() => { loadFeast(); return [menu.m1.n, menu.sweet] }`)).toEqual(['كشري مصري', 'بسبوسة بيتي']);
});

test('catalog: a custom dish with unexpected fields does not break anything', () => {
  const run = boot({ saved: { custom: [{ id: 'u1', n: 'أكلتي', ing: ['2 كوباية رز'], st: [], q: 'x' }] } });
  expect(run(`() => ingOf(byId('u1'), 8)`)).toHaveLength(1);
  expect(run(`() => shopItems([byId('u1')]).length`)).toBeGreaterThan(-1);
});

test('language: address follows the chosen gender', () => {
  const run = boot({ saved: { prefs: { sex: 'm' } } });
  expect(run(`() => M('ابدئي، اكتبي')`)).toBe('ابدأ، اكتب');
  expect(boot()(`() => M('ابدئي، اكتبي')`)).toBe('ابدئي، اكتبي');
});

test('share: Egyptian numbers get the country code', () => {
  for (const [phone, out] of [
    ['01012345678', '201012345678'],
    ['٠١٠١٢٣٤٥٦٧٨', '201012345678'],
    ['+966 50 123 4567', '966501234567'],
  ])
    expect(boot({ saved: { prefs: { phone } } })('() => PH()')).toBe(out);
});

test('backup: round trip keeps everything, junk is refused', () => {
  const saved = {
    fav: ['b:كشري'],
    prefs: { name: 'منى', ppl: 6 },
    week: { start: '2026-12-26', ids: [] },
    kit: { at: null, keys: [], tags: [], draft: null },
  };
  const text = boot({ saved })('() => exportBackup()');
  const run = boot({ saved: { fav: ['b:لازانيا'] } });
  run('t => { replaceAll(parseBackup(t)) }', text);
  expect(run.saved('fav')).toEqual(saved.fav);
  expect(run.saved('prefs')).toMatchObject(saved.prefs);
  const error = t => run('t => { try { parseBackup(t); return "accepted" } catch (e) { return e.message } }', t);
  for (const t of [
    '',
    'null',
    '{}',
    '{"app":"hanakol"}',
    '{"app":"hanakol","data":{"fav":5}}',
    '{"app":"hanakol","data":{"toString":{}}}',
  ])
    expect(error(t)).toBe('invalid');
  expect(error('{"app":"hanakol","v":2,"data":{"fav":[]}}')).toBe('newer');
});

test('storage: every key the app saves is known to the backup', () => {
  const fs = require('fs'),
    path = require('path');
  const { modules } = require('../src/modules');
  const code = modules.map(m => fs.readFileSync(path.join(__dirname, '..', 'src', m.file), 'utf8')).join('\n');
  const keys = [...new Set([...code.matchAll(/\bstore\('(\w+)'/g)].map(m => m[1]))].sort();
  expect(keys.length).toBeGreaterThan(10);
  expect(boot()('() => Object.keys(SAVED).sort()')).toEqual(expect.arrayContaining(keys));
});
