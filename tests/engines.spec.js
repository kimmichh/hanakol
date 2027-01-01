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

test('shopping: a note in brackets is never cut into an item of its own', () => {
  const names = boot()(
    '() => [...Object.values(kitList()).flat(), ...dishes.concat(EXTRA()).flatMap(d => shopItems([d]))].map(i => i.n)',
  );
  const halves = names.filter(n => (n.match(/\(/g) || []).length !== (n.match(/\)/g) || []).length);
  expect(halves).toEqual([]);
  expect(names).toContain('جبنة قديمة');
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
    const names = BASE.concat(ALL_SW, DR).map(d => d.n).concat(Object.keys(SIDES));
    const first = names.map(n => PLATES.findIndex(p => p.re.test(n)));
    return [names.filter((n, i) => first[i] < 0), PLATES.filter((p, i) => !first.includes(i)).map(p => p.re.source)] }`);
  expect(missing).toEqual([]);
  expect(unused).toEqual([]);
});

test('plate: a custom dish is drawn from its tags, not its name', () => {
  const run = boot({ saved: { custom: [{ id: 'u1', n: 'كشري ماما', tg: ['سمك', 'رز'] }] } });
  expect(run(`() => plateOf(byId('u1'))`)).toEqual({ vessel: 'plate', base: 'rice', pieces: ['fish', 'herb'] });
});

test('plate: every vessel, filling and piece is drawn, and the drawing matches what the dish is made of', () => {
  const fs = require('fs');
  const src = ['art-pieces', 'art'].map(f => fs.readFileSync(`src/ui/${f}.js`, 'utf8')).join('\n');
  const known = new Function(
    src +
      '; return { pieces: Object.keys(PIECES), vessels: Object.keys(VESSEL), fills: Object.keys({ ...FILL, ...LIQUID }) }',
  )();
  const rows = boot()(`() => BASE.concat(EXTRA()).map(d => ({ n: d.n, tg: d.tg || [], ...plateOf(d) }))`);
  const words = s => s.split(' ');
  const FOOD = {
    سمك: words('fish friedfish sardine butterfly fishfinger fillet shrimp shrimpf ring mussel tuna roe'),
    لحمة: words('meat roast steak chop oxtail trotter mombar basturma sausage liver skewerk ball koftak mince bolo'),
    فراخ: words('liver drum glazed breast hen skewerc koftac strip nugget crispy'),
    بيض: words('fried boiled egg2 eggbread'),
  };
  const family = { مفروم: 'لحمة', طيور: 'فراخ' };
  const wrong = [];
  for (const r of rows) {
    if (![...known.vessels, 'glass', 'mug', 'cup'].includes(r.vessel)) wrong.push([r.n, r.vessel]);
    if (r.base !== '-' && !known.fills.includes(r.base)) wrong.push([r.n, r.base]);
    r.pieces.filter(p => !known.pieces.includes(p)).forEach(p => wrong.push([r.n, p]));
    const tags = r.tg.map(t => family[t] || t);
    if (r.tg.length)
      for (const [tag, list] of Object.entries(FOOD))
        if (r.pieces.some(p => list.includes(p) && !tags.some(t => (FOOD[t] || []).includes(p))))
          wrong.push([r.n, 'shows ' + tag]);
  }
  expect(wrong).toEqual([]);
});

test('season: the kitchen follows the calendar', () => {
  const on = (day, prefs = {}) =>
    boot({ now: day + 'T12:00:00+02:00', saved: { prefs } })('() => seasonOf(new Date())');
  expect(on('2027-02-10')).toBe('ramadan');
  expect(on('2027-02-10', { ram: 'off' })).toBe('winter');
  expect(on('2027-03-11')).toBe('eid');
  expect(on('2027-05-03')).toBe('spring');
  expect(on('2027-05-06')).toBe('');
  expect(on('2027-07-20')).toBe('summer');
  expect(on('2026-12-26')).toBe('winter');
  const sham = y => boot()('y => shamElNessim(y).toDateString()', y);
  expect([2024, 2025, 2026, 2027].map(sham)).toEqual([
    'Mon May 06 2024',
    'Mon Apr 21 2025',
    'Mon Apr 13 2026',
    'Mon May 03 2027',
  ]);
});

test('cooking: times are read out of the steps', () => {
  const run = boot();
  const min = t => run('t => minutesIn(t)', t);
  expect(min('غطيه على نار هادية ٢٠ دقيقة')).toEqual([20]);
  expect(min('غطيها ٢٥ دقيقة، وبعدين اكشفيها ١٥ دقيقة')).toEqual([25, 15]);
  expect(min('شوحي الخضار ٥ لـ ٧ دقايق')).toEqual([5]);
  expect(min('سيبيها نص ساعة')).toEqual([30]);
  expect(min('اسلقي اللحمة ساعة لحد ما تطرى')).toEqual([60]);
  expect(min('على نار هادية ساعة ونص')).toEqual([90]);
  expect(min('ساعتين على نار هادية (أو ٤٥ دقيقة في حلة الضغط)')).toEqual([120, 45]);
  expect(min('في التلاجة ٤ ساعات')).toEqual([240]);
  expect(min('قلبي دقيقة، وبعدين ضيفي الرز')).toEqual([]);
  expect(min('اعملي كفتة بالدقيق')).toEqual([]);
});

test('cooking: damaged timers from a backup are dropped', () => {
  const run = boot({
    saved: {
      cooking: {
        id: 'b:كشري',
        ppl: 4,
        miss: [],
        steps: [],
        at: '2026-12-26',
        timers: [{ i: 0, m: 5, end: 9 }, { i: 'x' }, null],
      },
    },
  });
  expect(run('() => cooking.timers')).toEqual([{ i: 0, m: 5, end: 9 }]);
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

const log = (id, d) => ({ id, d });
const L = n => `BASE.find(d => d.n === '${n}')`;

test('memory: finishing a dish keeps two years of cooking, so the album and "how long since" work', () => {
  const run = boot({
    saved: { hist: [log('b:كشري', '2026-9-1'), log('b:كشري', '2023-1-1')], cooking: { id: 'b:شكشوكة' } },
  });
  run('() => { cooking.ppl = 4; finishCooking(today()) }');
  expect(run.saved('hist').map(h => h.d)).toEqual(['2026-9-1', '2026-12-26']);
  expect(run('() => cooked().map(o => [o.d.n, o.n, o.last])')).toEqual([
    ['شكشوكة', 1, 0],
    ['كشري', 1, 116],
  ]);
});

test('suggest: says how long since a dish was cooked, and what is new', () => {
  const others = ['شكشوكة', 'حواوشي', 'بيتزا البيت', 'كشري'].map(n => log('b:' + n, '2026-10-20'));
  const why = (hist, n) => boot({ saved: { hist } })(`() => { ans.meal = null; return why(${L(n)}) }`);
  expect(why([...others, log('b:مسقعة', '2026-12-10')], 'كشري')).toContain('بقالكم شهرين ماطبختوهاش');
  expect(why([...others, log('b:فتوش', '2026-12-24')], 'لازانيا')).toContain('جديدة عليكم');
  expect(why([...others, log('b:فتوش', '2026-12-24')], 'فتوش')).not.toMatch(/بقالكم|جديدة/);
  expect(why([log('b:فتوش', '2026-11-28')], 'لازانيا')).not.toContain('جديدة'); // an old, shortened log proves nothing
});

test('memory: the 30 day recap counts meals and needs a few of them', () => {
  const hist = [
    log('b:كشري', '2026-12-1'),
    log('b:كشري', '2026-12-9'),
    log('b:شكشوكة', '2026-12-20'),
    log('b:فتوش', '2026-10-1'),
  ];
  expect(boot({ saved: { hist } })('() => recap()')).toBe(null);
  hist.push(log('b:حواوشي', '2026-12-22'));
  expect(boot({ saved: { hist } })('() => recap()')).toEqual({
    meals: 4,
    kinds: 3,
    top: [
      { id: 'b:كشري', n: 2 },
      { id: 'b:حواوشي', n: 1 },
      { id: 'b:شكشوكة', n: 1 },
    ],
  });
});

test('challenge: counts what was cooked since it began, and ends quietly', () => {
  const at = (k, day, hist) => boot({ saved: { challenge: { k, at: day }, hist } })('() => challengeNow()');
  const hist = [
    log('b:كشري', '2026-12-1'),
    log('b:كشري', '2026-12-21'),
    log('b:شكشوكة', '2026-12-22'),
    log('b:حواوشي', '2026-12-23'),
  ];
  expect(at('new', '2026-12-20', hist).done).toEqual(['b:شكشوكة', 'b:حواوشي']);
  expect(at('light', '2026-12-20', hist).done).toEqual(['b:كشري', 'b:شكشوكة']);
  expect(at('new', '2026-12-1', [])).toBe(null);
  expect(at('constructor', '2026-12-20', hist)).toBe(null);
});

test('challenge: suggestions lean towards it', () => {
  const share = saved =>
    boot({ saved })(
      `() => { ans.meal = 'g'; let n = 0; for (let i = 0; i < 200; i++) { shown = []; if (!pick().tg.some(t => MEATS.includes(t))) n++ } return n }`,
    );
  expect(share({ challenge: { k: 'light', at: '2026-12-26' } })).toBeGreaterThan(share({}) + 40);
});

test('suggest: picking stays quick with two years of history and a challenge', () => {
  const run = boot({ saved: { challenge: { k: 'new', at: '2026-12-20' } } });
  const ms = run(
    `() => { hist = BASE.flatMap((d, i) => [1, 2, 3, 4, 5, 6, 7, 8].map(m => ({ id: d.id, d: '2026-' + m + '-' + (1 + (i % 28)) })));
    const t = process(); pick(); return process() - t }`.replaceAll(
      'process()',
      'new (Object.getPrototypeOf(Date))().getTime()',
    ),
  );
  expect(ms).toBeLessThan(150);
});

test('suggest: the family vote offers three different dishes', () => {
  const run = boot();
  for (const meal of ['f', 'g', 'a', 'sw', 'dr'])
    expect([meal, run('m => { ans.meal = m; return new Set(pickThree().map(d => d.id)).size }', meal)]).toEqual([
      meal,
      3,
    ]);
  const [first, second] = run(
    `() => { ans.meal = 'g'; const a = pickThree().map(d => d.id); return [a, pickThree(a).map(d => d.id)] }`,
  );
  expect(second.filter(id => first.includes(id))).toEqual([]);
});

test('backup: photos travel with the file, and anything that is not a picture is ignored', () => {
  const run = boot({ saved: { fav: ['b:كشري'], notes: { 'b:كشري': 'شطة' } } });
  const good = 'data:image/jpeg;base64,/9j/4AAQ';
  const file = run('p => exportBackup(p)', { 'b:كشري': good, 'b:x': 'data:text/html,<script>', 'b:y': 5 });
  expect(run('t => photosIn(t)', file)).toEqual({ 'b:كشري': good });
  expect(run('t => parseBackup(t).notes', file)).toEqual({ 'b:كشري': 'شطة' });
  expect(run('t => photosIn(t)', JSON.stringify({ app: 'hanakol', v: 1, data: { fav: [] } }))).toEqual({});
});

test('catalog: a retired recipe is no longer offered, but whoever saved it keeps it', () => {
  const ids = ['b:كوسة محشية لحمة بالبشاميل', 's:جلاش بالمكسرات'];
  const offered = 'ids => ids.map(id => !!byId(id))';
  expect(boot()(offered, ids)).toEqual([false, false]);
  expect(boot({ saved: { fav: ids } })(offered, ids)).toEqual([true, true]);
  const run = boot({ saved: { hist: ids.map(id => ({ id, d: '2026-12-20' })) } });
  expect(run('() => cooked().map(o => o.d.id)').sort()).toEqual([...ids].sort());
});

test('share: what is to be bought goes to Reminders under its section', () => {
  const run = boot();
  const lines = t => run('t => buyLines(t)', t);
  expect(lines('مشتريات الأسبوع:\n\nخضار:\n- ١ كيلو بصل\n- \n\nعطارة وبهارات:\n- ١ كيس كمون\n- # شطة')).toEqual([
    '#خضار',
    '١ كيلو بصل',
    '#عطارة وبهارات',
    '١ كيس كمون',
    'شطة',
  ]);
  expect(
    lines(
      'منيو العزومة (٨ أفراد):\n- شيش طاووق\nالمشتريات:\nخضار:\n- ١ كيلو بصل\nترتيب الوقت:\n١. اعملي الحلو\n- مناديل',
    ),
  ).toEqual(['#خضار', '١ كيلو بصل', '#حاجات تانية', 'مناديل']);
  expect(lines('هنعمل كفتة، ومحتاجين:\n- دهن')).toEqual(['#عشان كفتة', 'دهن']);
  expect(lines('ناقصني عشان كفتة:\n- دهن')).toEqual(['#عشان كفتة', 'دهن']);
  expect(lines('مشتريات الأسبوع:\n')).toEqual([]);
  // from a recipe, what is bought and not what is measured
  const bought = run(() => {
    const d = dishes.find(x => x.q && x.ing.some(i => /كمون/.test(i)) && x.ing.some(i => /^توم/.test(i)));
    const L = ingOf(d),
      pick = L.filter(x => /كمون|توم/.test(x));
    return { pick, out: buyLines('هنعمل ' + d.n + '، ومحتاجين:\n- ' + pick.join('\n- ')) };
  });
  expect(bought.out).toHaveLength(bought.pick.length + 1);
  expect(bought.out.join()).toMatch(/كيس كمون/);
  expect(bought.out.slice(1).join()).not.toMatch(/معلقة|فصوص/);
  const url = new URL(run(`() => remindLink(['١ كيلو بصل & توم', 'لبن'])`));
  expect(url.protocol).toBe('scriptable:');
  expect(url.searchParams.get('text')).toBe('١ كيلو بصل & توم\nلبن');
});

test('share: the iPhone script writes each item once, in the list that was chosen', async () => {
  const src = JSON.parse(
    require('fs').readFileSync(require('path').join(__dirname, '../Matbakhna.scriptable'), 'utf8'),
  ).script;
  const lists = [
      { title: 'شغل', identifier: 'a', allowsContentModifications: true },
      { title: 'مقفولة', identifier: 'b', allowsContentModifications: false },
      { title: 'طلبات البيت', identifier: 'c', allowsContentModifications: true },
    ],
    kept = {},
    added = [];
  let pick = 1,
    asked = 0;
  class Alert {
    addAction() {}
    addCancelAction() {}
    async present() {}
    async presentSheet() {
      asked++;
      return pick;
    }
  }
  class Reminder {
    save() {
      added.push([this.title, this.notes, this.calendar.title]);
    }
  }
  const Async = (async () => {}).constructor;
  const run = text =>
    new Async('args', 'Alert', 'Calendar', 'Keychain', 'Reminder', 'Script', src)(
      { queryParameters: text ? { text } : {} },
      Alert,
      { forReminders: async () => lists },
      { set: (k, v) => (kept[k] = v), get: k => kept[k], contains: k => k in kept },
      Reminder,
      { complete() {} },
    );
  await run('#خضار\nطماطم\n#عطارة\nكمون');
  await run('لبن');
  expect(added).toEqual([
    ['طماطم', 'خضار', 'طلبات البيت'],
    ['كمون', 'عطارة', 'طلبات البيت'],
    ['لبن', '', 'طلبات البيت'],
  ]);
  expect(asked).toBe(1);
  // opened by itself it changes the list, and a cancelled choice adds nothing
  pick = 0;
  await run('');
  lists.shift();
  pick = -1;
  await run('عيش');
  expect(asked).toBe(3);
  expect(added).toHaveLength(3);
});

test.describe('↻ goes through everything before it repeats', () => {
  // taps through a slot, and checks a full lap without a repeat and a second lap in the same order
  const lap = (run, tap, size) => {
    const ids = run(`n => Array.from({ length: n }, () => (${tap})())`, size * 2);
    expect(size).toBeGreaterThan(2);
    expect(new Set(ids.slice(0, size)).size).toBe(size);
    expect(ids.slice(size)).toEqual(ids.slice(0, size));
  };

  test('on every row of a Ramadan day', () => {
    const run = boot({ now: '2027-02-01T12:00:00+02:00' });
    for (const k of ['h', 's', 'm', 'd', 'w']) {
      run(`() => newRam('2027-2-8')`);
      lap(run, `() => (ramSwap(2, '${k}'), ram.days[2].${k})`, run(`k => ramPool(k).length`, k));
    }
  });

  test('on a day of the week plan, without a dish from another day', () => {
    const run = boot({ now: '2026-07-18T12:00:00+03:00' });
    run('() => newWeek()');
    const others = run('() => week.ids.filter((x, i) => x && i !== 3)');
    const size = run(`o => weekPool().filter(d => !o.includes(d.id)).length`, others);
    lap(run, `() => (swapDay(3), week.ids[3])`, size);
    expect(run('() => week.ids.filter((x, i) => x && i !== 3)')).toEqual(others);
  });

  test('in the feast menu', () => {
    const run = boot();
    run('() => rollAll()');
    lap(run, `() => (roll('sweet'), menu.sweet)`, run('() => SWEETS.length'));
    lap(run, `() => (roll('soup'), menu.soup.id)`, run('() => fPools().soup.filter(n => byName(n)).length'));
    lap(run, `() => (roll('sal1'), menu.sal[1])`, run('() => salads().length - 2'));
  });

  test('and the round is announced once per lap', () => {
    const run = boot({ now: '2027-02-01T12:00:00+02:00' });
    run(`() => newRam('2027-2-8')`);
    const n = run(`() => ramPool('s').length`);
    const said = run(`n => Array.from({ length: n * 2 }, () => ramSwap(0, 's'))`, n);
    expect(said.filter(Boolean)).toHaveLength(2);
  });
});
