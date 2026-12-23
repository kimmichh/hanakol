const TAGS = [
  ['فراخ', 'فراخ'],
  ['لحمة', 'لحمة'],
  ['مفروم', 'لحمة مفرومة'],
  ['سمك', 'سمك / جمبري / تونة'],
  ['طيور', 'بط / حمام / أرانب'],
  ['بيض', 'بيض'],
  ['رز', 'رز'],
  ['مكرونة', 'مكرونة'],
  ['خضار', 'خضار'],
  ['بقول', 'فول / عدس'],
  ['جبن', 'جبن / لبن'],
];
const TIME = { 1: 'سريعة', 2: 'حوالي ساعة', 3: 'يوم مزاج' },
  MOOD = { l: 'خفيفة', h: 'دسمة', s: 'صحي' };
// "- ملح" is to taste, "2 كوباية رز" is 2 of the unit, for 4 people.
const quantities = text =>
  text.split('؛ ').map(x => {
    const m = x.match(/^(\d+(?:\.\d+)?) (.*)$/);
    return m ? { q: +m[1], r: m[2] } : { q: null, r: x.replace(/^- /, '') };
  });
// A renamed recipe is written `new name=first name`. The id keeps the first name for good,
// so favourites, history, ratings, plans and old backups still find it.
const named = (kind, field) => {
  const [n, first] = field.split('=');
  return { id: kind + ':' + (first || n), n };
};
// Small dishes that only come with a feast: name -> quantities.
const SIDES = Object.fromEntries(
  table('sides')
    .map(l => l.split('|'))
    .map(([n, q]) => [n, quantities(q)]),
);
const MEAL = { f: 'فطار', g: 'غدا', a: 'عشا', sw: 'حلو', dr: 'مشاريب' };
const CATL = {};
table('cat').forEach(l => {
  const [n, c, t] = l.split('|');
  CATL[n] = { c, t: t || null };
});
const catOf = p => {
  const q = p.replace(/\s*\([^)]*\)/g, '').trim();
  return CATL[q] ? q : null;
};
// Recipes the owner took out. The row stays, so history, photos and notes keep their dish,
// but only people who had it in their favourites still see it.
const RETIRED = ['b:كوسة محشية لحمة بالبشاميل', 's:جلاش بالمكسرات'];
let fav = SA(load('fav', []));
const offered = d => !RETIRED.includes(d.id) || fav.includes(d.id);
const ALL_SW = table('sweets').map(l => {
  const f = l.split('|');
  const m = f[3].match(/التلاجة (?:([٠-٩\d]+) ساعات|(ساعتين)|(ساعة))/),
    ch = !m ? 0 : m[2] ? 2 : m[3] ? 1 : +m[1].replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
  return {
    ...named('s', f[0]),
    q: quantities(f[4]),
    kind: 'sw',
    tg: [],
    t: +f[1],
    ch,
    ing: f[2].split('، '),
    st: f[3].split('؛ '),
  };
});
const SW = ALL_SW.filter(offered);
const DR = table('drinks').map(l => {
  const f = l.split('|');
  return {
    ...named('k', f[0]),
    q: quantities(f[5]),
    kind: 'dr',
    tg: [],
    k: f[2],
    t: +f[1],
    ing: f[3].split('، '),
    st: f[4].split('؛ '),
  };
});
const EXTRA = () => SW.concat(DR);
const BASE = table('dishes').map(l => {
  const f = l.split('|');
  return {
    ...named('b', f[0]),
    q: quantities(f[7]),
    tg: f[1].split(' '),
    t: +f[2],
    m: f[3],
    ml: f[4],
    ing: f[5].split('، '),
    st: f[6].split('؛ '),
  };
});
let custom = load('custom', [])
    .filter(x => isObj(x) && typeof x.id === 'string' && x.id[0] === 'u' && typeof x.n === 'string' && x.n.trim())
    .map(x => ({
      ...x,
      q: undefined, // only built-in recipes have parsed quantities
      tg: SA(x.tg),
      ing: SA(x.ing),
      st: SA(x.st),
      t: +x.t || 2,
      m: typeof x.m === 'string' ? x.m : 'h',
      ml: typeof x.ml === 'string' ? x.ml : 'ga',
      pp: +x.pp > 0 ? +x.pp : 4,
    })),
  hidden = SA(load('hidden', []));
const DISLIKE = [
  'سمك',
  'جمبري',
  'بتنجان',
  'كبدة',
  'كوارع',
  'أرانب',
  'حمام',
  'بامية',
  'ملوخية',
  'مشروم',
  'قلقاس',
  'سبانخ',
];
let dislike = SA(load('dislike', []));
const banned = d =>
  dislike.some(w => d.n.includes(w) || d.ing.join(' ').includes(w) || (w === 'سمك' && d.tg.includes('سمك')));
let dishes;
const rebuild = () => {
  dishes = custom.concat(BASE.filter(d => !hidden.includes(d.id) && offered(d))).filter(d => !banned(d));
};
rebuild();
const byId0 = id =>
  dishes.find(d => d.id === id) ||
  EXTRA().find(d => d.id === id) ||
  custom.find(d => d.id === id) ||
  BASE.find(d => d.id === id) ||
  ALL_SW.find(d => d.id === id);
// Accepts the first name too, as saved menus hold names.
const byName = n => dishes.find(d => d.n === n) || dishes.find(d => d.id === 'b:' + n);
const sweetByName = n => ALL_SW.find(s => s.n === n) || ALL_SW.find(s => s.id === 's:' + n);
const byId = id => dishes.find(d => d.id === id) || EXTRA().find(d => d.id === id);
// The user's own dish is deleted; a built-in one is only hidden.
function removeDish(d) {
  if (d.id[0] === 'u') {
    custom = custom.filter(x => x.id !== d.id);
    store('custom', custom);
  } else {
    if (!hidden.includes(d.id)) hidden.push(d.id);
    store('hidden', hidden);
  }
  rebuild();
}
function bringBackDishes(list) {
  list.forEach(d => {
    if (d.id[0] !== 'u') hidden = hidden.filter(x => x !== d.id);
    else if (!custom.some(x => x.id === d.id)) custom.unshift(d);
  });
  store('custom', custom);
  store('hidden', hidden);
  rebuild();
}
function unhideAll() {
  hidden = [];
  store('hidden', hidden);
  rebuild();
}
function addFavourites(ids) {
  fav = [...new Set([...fav, ...ids])];
  store('fav', fav);
}
function dropFavourites(ids) {
  fav = fav.filter(x => !ids.includes(x));
  store('fav', fav);
}
