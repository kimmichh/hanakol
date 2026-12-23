// Integrity of the recipe tables in src/data. No browser needed.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const table = id =>
  src(`data/${id}.txt`)
    .trim()
    .split('\n')
    .map(l => l.split('|'));

const cat = table('cat'),
  sides = table('sides'),
  data = table('dishes');
const sweets = table('sweets'),
  drinks = table('drinks'),
  tips = table('tips');
// A renamed recipe is `new name=first name`.
const name = f => f[0].split('=')[0];
const recipes = [
  ...data.map(f => ({ n: name(f), t: f[2], ing: f[5], st: f[6], q: f[7] })),
  ...sweets.map(f => ({ n: name(f), t: f[1], ing: f[2], st: f[3], q: f[4] })),
  ...drinks.map(f => ({ n: name(f), t: f[1], ing: f[3], st: f[4], q: f[5] })),
];
const names = new Set(recipes.map(r => r.n));
const bare = s => s.replace(/\s*\([^)]*\)/g, '').trim();
const qty = [...recipes.map(r => [r.n, r.q]), ...sides];
const lines = Object.fromEntries(qty.map(([n, r]) => [n, r.split('؛ ').map(x => x.replace(/^(- |\d+(\.\d+)? )/, ''))]));
const dups = a => a.filter((x, i) => a.indexOf(x) !== i);
// Text of a `const NAME=...;` declaration, for the lists that live in code.
const source = name => src('engines/feast.js').match(new RegExp(`^const ${name} = [\\s\\S]*?;$`, 'm'))[0];
const quoted = s => [...s.matchAll(/'([^']+)'/g)].map(m => m[1]);

test('every row has the right number of fields', () => {
  for (const [rows, n] of [
    [cat, 3],
    [sides, 2],
    [data, 8],
    [sweets, 5],
    [drinks, 6],
  ])
    expect(rows.filter(f => f.length !== n)).toEqual([]);
  expect(tips.filter(f => f.length < 3)).toEqual([]);
});

test('names are unique', () => {
  expect(dups(recipes.map(r => r.n))).toEqual([]);
  expect(dups(qty.map(f => f[0]))).toEqual([]);
  // a new recipe must not take over the id of a renamed one
  expect(dups([...data, ...sweets, ...drinks].map(f => f[0].split('=').pop()))).toEqual([]);
  expect(dups(cat.map(f => f[0]))).toEqual([]);
});

test('time, mood, meal and tag codes are known', () => {
  const tags = new Set(['فراخ', 'لحمة', 'مفروم', 'سمك', 'طيور', 'بيض', 'رز', 'مكرونة', 'خضار', 'بقول', 'جبن']);
  expect(recipes.filter(r => !/^[123]$/.test(r.t)).map(r => r.n)).toEqual([]);
  expect(data.filter(f => !/^[lhs]$/.test(f[3])).map(f => f[0])).toEqual([]);
  expect(data.filter(f => !/^[fgas]+$/.test(f[4])).map(f => f[0])).toEqual([]);
  expect(data.filter(f => f[1].split(' ').some(t => !tags.has(t))).map(f => f[0] + ': ' + f[1])).toEqual([]);
});

test('every recipe has steps, ingredients and quantities', () => {
  expect(recipes.filter(r => !r.ing.trim() || !r.st.trim()).map(r => r.n)).toEqual([]);
  expect(recipes.filter(r => !lines[r.n]).map(r => r.n)).toEqual([]);
});

test('every listed ingredient has a quantity line', () => {
  const missing = recipes.flatMap(r =>
    r.ing
      .split('، ')
      .filter(i => !lines[r.n].some(l => l.includes(bare(i))))
      .map(i => `${r.n}: ${i}`),
  );
  expect(missing).toEqual([]);
});

test('every quantity line names an ingredient with a shopping category', () => {
  const known = new Set(cat.map(f => f[0]));
  const bad = Object.entries(lines).flatMap(([n, ls]) =>
    ls
      .filter(l => {
        const w = bare(l).split(' ');
        return !w.some((_, i) => known.has(w.slice(i).join(' ')));
      })
      .map(l => `${n}: ${l}`),
  );
  expect(bad).toEqual([]);
});

test('feast menus only use dishes that exist', () => {
  const dishes = new Set(data.map(f => f[0]));
  const groups = new Set(['فراخ', 'لحمة', 'سمك', 'جمبري']);
  const main = ['FM', 'FSIDE', 'FSOUP'].flatMap(k => quoted(source(k))).filter(n => !groups.has(n));
  expect(main.length).toBeGreaterThan(20);
  expect(main.filter(n => !dishes.has(n))).toEqual([]);
  const extra = ['FRICE', 'SALADS'].flatMap(k => quoted(source(k))).filter(n => !groups.has(n));
  expect(extra.filter(n => !dishes.has(n) && !lines[n])).toEqual([]);
  // and a quantity row that no recipe or feast list uses is a leftover from a rename
  expect(Object.keys(lines).filter(n => !names.has(n) && !extra.includes(n))).toEqual([]);
});

test('tip patterns are valid and exact tips name a real recipe', () => {
  const keys = tips.map(f => f.slice(0, -2).join('|'));
  keys.filter(k => k[0] !== '=').forEach(k => expect(() => new RegExp(k)).not.toThrow());
  expect(keys.filter(k => k[0] === '=' && !names.has(k.slice(1)))).toEqual([]);
});

test('salt and pepper in the steps are in the quantities too', () => {
  const lacking = (word, line, except = []) =>
    data.filter(f => word.test(f[6]) && !f[7].includes(line) && !except.includes(f[0])).map(f => f[0]);
  expect(lacking(/ملح/, 'ملح', ['جبنة بالطماطم'])).toEqual([]);
  expect(lacking(/[وب]?ملح و?ال?فلفل|بالملح والفلفل|الملح والفلفل/, 'فلفل أسود')).toEqual([]);
});

test('chicken breast is cooked until done, not only by the clock', () => {
  const byClock = data.filter(
    f => /صدور فراخ/.test(f[5]) && /على كل ناحية(?! (لحد|من))/.test(f[6]) && !/صافية|تبيض|تستوي|يبيض/.test(f[6]),
  );
  expect(byClock.map(f => f[0])).toEqual([]);
});
