// The Ramadan tab: a table for each of the next fasting days, as many as the user asks for (suhoor, soup, main, side, drink, sweet), what to
// buy for it, and what to prepare before the month. Each day's suhoor is the one eaten before its own dawn.
const RAM_MAX = 30;
// key, label, and how much of it a person eats next to the rest of the table
const RAM_ROWS = [
  ['h', 'السحور', 1],
  ['s', 'الشوربة', 0.8],
  ['m', 'الطبق الرئيسي', 1],
  ['p', 'جنبها', 0.6],
  ['d', 'المشروب', 1],
  ['w', 'الحلو', 1],
];
const names = s => s.split('،');
const RAM_LIST = {
  h: SUHOOR,
  s: names(
    'شوربة عدس،شوربة لسان عصفور بالفراخ،شوربة خضار سادة،شوربة خضار بالفراخ،شوربة فريك بالفراخ،شوربة طماطم،شوربة كريمة مشروم،شوربة بطاطس وكراث',
  ),
  m: names(
    'ملوخية بالفراخ،فراخ محمرة ورز بالشعرية،صينية فراخ بالبطاطس،فراخ مشوية بالفرن،فراخ بانيه،طاجن فراخ بالبصل،طاجن بامية بالفراخ،شيش طاووق،مندي فراخ،برياني فراخ،فتة باللحمة،بامية باللحمة،بسلة بالجزر واللحمة،فاصوليا خضرا باللحمة،صينية بطاطس باللحمة،كباب حلة،لحمة روستو،طاجن لحمة بالبصل،كفتة داوود باشا،كفتة مشوية،مكرونة بالبشاميل،مسقعة باللحمة المفرومة،حواوشي،سمك مشوي وصيادية،سمك سنجاري،طاجن سمك بالخضار،سمك مقلي،لوبيا بالصلصة،سبانخ بالحمص،كشري،بصارة،قلقاس بالسلق،تورلي خضار',
  ),
  d: names('قمر الدين،تمر هندي،سوبيا،كركديه،خروب،ليمون بالنعناع،عصير برتقال فريش،عصير فراولة باللبن'),
};
const RAM_PASTRY = names('سمبوسك باللحمة المفرومة،سمبوسك بالجبنة،رقاق باللحمة،جلاش باللحمة المفرومة');
const RAM_SALAD = names('سلطة خضرا بلدي،سلطة كرنب،طحينة،بابا غنوج،زبادي بالخيار والنعناع،فتوش');
const RAM_SYRUP = names('قطايف بالمكسرات،قطايف بالقشطة،كنافة بالقشطة،بسبوسة،بلح الشام،لقمة القاضي،بقلاوة');
const RAM_MILK = names('خشاف،أم علي،رز بلبن،مهلبية');
const RAM_CHEAP_SWEET = names('بسبوسة،بلح الشام،لقمة القاضي،رز بلبن،مهلبية');
const RAM_LIGHT_SWEET = names('خشاف،رز بلبن،مهلبية،سلطة فواكه');
const RAM_MODES = { all: 'عادية', save: 'على القد', light: 'خفيفة' };
const RAM_AWAY = { '': 'هنفطر في البيت', out: 'معزومين بره', left: 'هناكل البواقي' };
const HEAVY = /محمر|بانيه|بشاميل|مقلي|حواوشي|مسقعة|كشري|فتة|رقاق|جلاش|سمبوسك/;

// What keeps for the month. Times are for taste at a steady -18, not a safety limit.
const RAM_FREEZE = [
  ['سمبوسك باللحمة المفرومة', 'شهرين', 'لفّيه وجمّديه على صينية، وبعدها في كيس. اقليه من الفريزر على طول.'],
  ['سمبوسك بالجبنة', 'شهرين', 'زي اللحمة بالظبط، واقليه من غير ما يفك.'],
  ['كفتة مشوية', 'شهرين', 'شكّليها نية، وورقة زبدة بين كل طبقة والتانية.'],
  ['فراخ بانيه', 'شهرين', 'تبّليها وغلّفيها بالبقسماط وجمّديها نية. لازم الفراخ تكون طازة مش متجمدة قبل كده.'],
  ['شيش طاووق', 'شهر', 'في الكيس بتتبيلته، وبيفك في التلاجة من بالليل.'],
  ['محشي كرنب', 'شهر', 'لفّيه نيّ من غير مرقة، والمرقة يوم الطبخ.'],
  ['ورق عنب', 'شهر', 'لفّيه نيّ من غير مرقة، والمرقة يوم الطبخ.'],
  ['مكرونة بالبشاميل', 'شهر', 'بعد الفرن وبعد ما تبرد خالص، مقطعة على قد الفطار.'],
  ['شوربة عدس', 'شهرين', 'من غير ليمون، وكل علبة على قد مرة.'],
  ['قطايف بالمكسرات', 'شهر', 'محشية ونية على صينية، وبعدها في كيس.'],
];
const DOUGH = /^(رقاق|عجينة|كنافة|قطايف)/;
// The butcher, the poultry shop and the fishmonger are three errands.
const RAM_SHELVES = [
  ['فراخ', 'فراخ ودواجن', it => it.c === 'm' && /فراخ|طيور/.test(it.t)],
  ['لحمة', 'لحوم', it => it.c === 'm' && /لحمة|مفروم/.test(it.t)],
  ['سمك', 'سمك', it => it.c === 'm' && it.t === 'سمك'],
  ['z', 'مجمدات وعجاين', it => it.c === 'z' || DOUGH.test(it.n)],
  ['g', 'بقالة وياميش', it => it.c === 'g' && !DOUGH.test(it.n)],
  ['s', 'عطارة وبهارات', it => it.c === 's'],
];

let ram = load('ramadan', { start: '', days: [], mode: 'all', shop: 3, n: 7, prep: [], maghrib: '' });
if (!/^\d{4}-\d{1,2}-\d{1,2}$/.test(ram.start)) ram.start = '';
ram.days = ram.days.filter(isObj).map(d => ({ ...d, got: isObj(d.got) ? d.got : {}, off: isObj(d.off) ? d.off : {} }));
ram.shop = ram.shop === 7 ? 7 : 3;
const ramCount = n => Math.min(RAM_MAX, Math.max(1, Math.round(+n) || 7));
ram.n = ramCount(ram.n);
ram.prep = SA(ram.prep);
if (!RAM_MODES[ram.mode]) ram.mode = 'all';
if (!/^\d\d:\d\d$/.test(ram.maghrib)) ram.maghrib = '';
const saveRam = () => store('ramadan', ram);
// Dishes, and the small salads that have quantities but no page of their own.
const ramDish = id =>
  typeof id !== 'string' ? null : byId0(id) || (id.startsWith('x:') && SIDES[id.slice(2)] ? fRice(id.slice(2)) : null);
const ramNamed = n => byName(n) || SW.find(s => s.n === n) || DR.find(x => x.n === n) || (SIDES[n] && fRice(n));

const dayAt = (start, i) => {
  const [y, m, d] = start.split('-').map(Number);
  return new Date(y, m - 1, d + i);
};
// The expected first day, for this Ramadan or the next. Sightings can move it by a day.
function firstFast(from = new Date()) {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  if (inRamadan(d)) return d;
  for (let i = 0; i < 390 && !inRamadan(d); i++) d.setDate(d.getDate() + 1);
  return d;
}
// Day numbers of the plan that are not over yet, up to the number asked for. Asking for fewer hides the rest.
const ramToCome = () =>
  ram.start ? ram.days.map((_, i) => i).filter(i => daysAgo(key(dayAt(ram.start, i))) <= 0) : [];
const ramLeft = () => ramToCome().slice(0, ram.n);

const prefer = (list, test) => {
  const f = list.filter(test);
  return f.length ? f : list;
};
function ramPool(k, main, sweet = 'any') {
  const mode = ram.mode;
  let n = RAM_LIST[k];
  if (k === 'w')
    n =
      mode === 'light'
        ? RAM_LIGHT_SWEET
        : prefer(
            mode === 'save' ? RAM_CHEAP_SWEET : [...RAM_SYRUP, ...RAM_MILK],
            x => sweet === 'any' || RAM_SYRUP.includes(x) === (sweet === 'syrup'),
          );
  // one rich thing on the table: pastry only beside a main that is not fried, baked in dough or a day's work
  if (k === 'p')
    n =
      main && main.tg.includes('سمك')
        ? ['طحينة', 'سلطة خضرا بلدي']
        : mode === 'light' || (main && (HEAVY.test(main.n) || main.t > 2))
          ? RAM_SALAD
          : mode === 'save'
            ? [...RAM_SALAD, 'سمبوسك بالجبنة']
            : [...RAM_SALAD, ...RAM_PASTRY];
  let list = n.map(ramNamed).filter(d => d && !(d.ing.length && banned(d)));
  if (k === 'm') {
    list = list.concat(custom.filter(d => d.ml.includes('g') && !banned(d)));
    if (mode === 'save') list = prefer(list, d => !['لحمة', 'سمك', 'طيور'].some(t => d.tg.includes(t)));
    if (mode === 'light') list = prefer(list, d => d.m !== 'h');
  }
  return list;
}
// Picks row `k` of day `i`, different from what it holds now. Each wish is dropped if nothing fits it.
function ramPick(i, k, sweet, only) {
  const day = ram.days[i],
    main = ramDish(day.m),
    others = ram.days.filter((_, j) => j !== i),
    week = ram.days.filter((_, j) => j !== i && Math.abs(j - i) < 7),
    around = ram.days.filter((_, j) => j !== i && Math.abs(j - i) < 4),
    near = [ram.days[i - 1], ram.days[i + 1]].map(x => x && ramDish(x.m)).filter(Boolean),
    count = p =>
      (i < 7 && ram.days.length <= 7 ? others : around).filter(x => ramDish(x.m) && protKey(ramDish(x.m)) === p).length,
    most = { فراخ: 3, لحمة: 2, سمك: 1, بقول: 2, خضار: 2 };
  let list = ramPool(k, main, sweet);
  if (only) list = list.filter(d => only.includes(d.id));
  list = prefer(list, d => d.id !== day[k]);
  list = prefer(list, d => !week.some(x => x[k] === d.id));
  list = prefer(list, d => !others.some(x => x[k] === d.id));
  if (k === 'm') {
    list = prefer(list, d => !near.some(x => protKey(x) === protKey(d)));
    list = prefer(list, d => count(protKey(d)) < (ram.mode === 'save' ? 3 : most[protKey(d)]));
  }
  if (k === 's' && main) list = prefer(list, d => !(protKey(d) === 'بقول' && protKey(main) === 'بقول'));
  list = prefer(list, d => !recent().includes(d.id));
  const score = d => Math.random() * 3 + (fav.includes(d.id) ? 2 : 0) + rv(d);
  const best = list.map(d => [score(d), d]).sort((a, b) => b[0] - a[0])[0];
  day[k] = best ? best[1].id : null;
}
function ramFill(i) {
  const day = (ram.days[i] = { st: '', got: {}, off: {} }),
    before = i % 2 ? ram.days[i - 1] : {};
  ['m', 'h', 'p'].forEach(k => ramPick(i, k));
  // one pot and one jug do for two days, and something sweet every other day
  ['s', 'd'].forEach(k => (before[k] ? (day[k] = before[k]) : ramPick(i, k)));
  if (i % 2 === 0) ramPick(i, 'w', i % 4 ? 'milk' : 'syrup');
  else day.w = null;
}
// What ↻ has shown on each row, while the app is open.
const ramSeen = new WeakMap();
function ramSwap(i, k) {
  const day = ram.days[i],
    rows = ramSeen.get(day) || {},
    pool = ramPool(k, ramDish(day.m)).map(d => d.id);
  ramSeen.set(day, rows);
  const next = nextOf((rows[k] = rows[k] || []), pool, day[k], rest => {
    ramPick(i, k, 'any', rest);
    return day[k];
  });
  day[k] = next.id || null;
  // a new main may not go with the old side; a side taken off stays off
  if (k === 'm' && ram.days[i].p && !ramPool('p', ramDish(ram.days[i].m)).some(d => d.id === ram.days[i].p))
    ramPick(i, 'p');
  saveRam();
  return next.round;
}
// Takes a row off a day's table. What was there is kept in `off`, so adding the row back undoes a slip.
function ramDrop(i, k) {
  const day = ram.days[i];
  if (day[k]) day.off[k] = day[k];
  day[k] = null;
  saveRam();
}
function ramAdd(i, k) {
  const day = ram.days[i],
    was = day.off[k];
  delete day.off[k];
  if (was && ramPool(k, ramDish(day.m)).some(d => d.id === was)) day[k] = was;
  else ramPick(i, k);
  saveRam();
}
function newRam(start) {
  ram.start = start;
  ram.days = [];
  for (let i = 0; i < ram.n; i++) ramFill(i);
  saveRam();
}
// Drops the days that are over and adds new ones up to the number asked for.
function moreRam() {
  const left = ramToCome();
  if (!left.length) return newRam(today());
  ram.start = key(dayAt(ram.start, left[0]));
  ram.days = left.map(i => ram.days[i]);
  for (let i = ram.days.length; i < ram.n; i++) ramFill(i);
  saveRam();
}
function setRam(change) {
  Object.assign(ram, change);
  saveRam();
}
function ramAway(i, st) {
  ram.days[i].st = RAM_AWAY[st] ? st : '';
  saveRam();
}
const togglePrep = n => {
  ram.prep = ram.prep.includes(n) ? ram.prep.filter(x => x !== n) : [...ram.prep, n];
  saveRam();
};

// What is cooked on a day. Away or on leftovers, only the suhoor is left.
const ramParts = day =>
  RAM_ROWS.filter(([k]) => k === 'h' || !day.st)
    .map(([k, , share]) => [ramDish(day[k]), share])
    .filter(([d]) => d)
    .map(([d, share]) => ({ ...d, _n: (prefs.ppl || 4) * share }));
// The shopping for the next 3 days, or all of them. What was bought is remembered on the day it was bought for,
// so it goes when the day is over, and a swap asks only for what the new dish adds.
const ramShopDays = () =>
  ramLeft()
    .slice(0, ram.shop)
    .map(i => ram.days[i]);
function ramItems() {
  const all = {};
  ramShopDays().forEach(day =>
    shopItems(ramParts(day)).forEach(it => {
      const g = day.got[it.key],
        done = it.key in day.got && (it.v == null || g == null || it.v <= g * 1.02),
        sum = (all[it.key] = all[it.key] || { ...it, v: null, left: false, whole: null });
      const plus = (a, v) => (v == null ? a : (a || 0) + v);
      sum.whole = plus(sum.whole, it.v);
      if (done) return;
      sum.left = true;
      sum.v = plus(sum.v, g == null || it.v == null ? it.v : it.v - g);
    }),
  );
  return Object.values(all).map(it => (it.left ? it : { ...it, v: it.whole }));
}
// `more` keeps what was bought for the weekly plan out of it: that food has its own days.
const ramHas = it => !it.left || ram.prep.includes(it.key) || !!hasWhy({ ...it, more: 1 });
function ramGot(name, on) {
  ramShopDays().forEach(day =>
    shopItems(ramParts(day))
      .filter(it => it.key === name)
      .forEach(it => (on ? (day.got[name] = it.v) : delete day.got[name])),
  );
  const it = ramItems().find(x => x.key === name);
  if (it && it.bas) inv.out = on ? inv.out.filter(x => x !== it.bas) : [...new Set([...inv.out, it.bas])];
  if (!on) {
    inv.have = inv.have.filter(x => x !== name);
    ram.prep = ram.prep.filter(x => x !== name);
  }
  saveInv();
  saveRam();
}
// Dishes of a day that want a head start the night before: soaking, marinating, hours in the fridge.
const AHEAD = /من بالليل|انقع|انقعي|وانقعيه|ساعات|سيبيه ساعة|ساعتين/;
const ramAhead = day =>
  ramParts(day)
    .filter(d => !(d.id === day.h) && d.st && AHEAD.test(d.st.join(' ')))
    .map(d => d.n);
// When to walk into the kitchen: the slower of main and side, before the maghrib the user typed. Quarter hours.
function ramStart(day) {
  if (!ram.maghrib || day.st || !(ramDish(day.m) || ramDish(day.p))) return '';
  const t = Math.max(1, ...['m', 'p'].map(k => (ramDish(day[k]) || {}).t || 1)),
    [h, m] = ram.maghrib.split(':').map(Number),
    at = Math.floor((h * 60 + m - { 1: 60, 2: 105, 3: 180 }[t]) / 15) * 15;
  return new Date(2000, 0, 1, 0, Math.max(0, at)).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });
}

// Everything in the plan that keeps: one big shop before the month. Vegetables, dairy and bread come week by week.
function ramStock() {
  const days = ramLeft().map(i => ram.days[i]),
    home = days.filter(d => !d.st),
    cooks = k => home.filter(d => d.m && [].concat(k).includes(protKey(ramDish(d.m) || { tg: [] }))).length;
  if (!days.length) return [];
  const items = shopItems(days.flatMap(ramParts));
  // three dates each at maghrib
  if (home.length)
    items.unshift({
      key: 'g|تمر للفطار',
      n: 'تمر للفطار',
      c: 'g',
      k: 'wt',
      o: {},
      v: (prefs.ppl || 4) * 25 * home.length,
    });
  return RAM_SHELVES.map(([id, label, fits]) => ({
    id,
    label,
    cooks: 'فراخ،لحمة،سمك'.split('،').includes(id) ? cooks(id) : 0,
    items: items.filter(fits),
  })).filter(g => g.items.length);
}
