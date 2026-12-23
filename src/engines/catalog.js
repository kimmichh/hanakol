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
const RAW = table('dishes');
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
const SW = table('sweets').map(l => {
  const f = l.split('|');
  const m = f[3].match(/التلاجة (?:([٠-٩\d]+) ساعات|(ساعتين)|(ساعة))/),
    ch = !m ? 0 : m[2] ? 2 : m[3] ? 1 : +m[1].replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
  return { id: 's:' + f[0], kind: 'sw', tg: [], n: f[0], t: +f[1], ch, ing: f[2].split('، '), st: f[3].split('؛ ') };
});
const DR = table('drinks').map(l => {
  const f = l.split('|');
  return {
    id: 'k:' + f[0],
    kind: 'dr',
    tg: [],
    k: f[2],
    n: f[0],
    t: +f[1],
    ing: f[3].split('، '),
    st: f[4].split('؛ '),
  };
});
const EXTRA = () => SW.concat(DR);
const BASE = RAW.map(l => {
  const f = l.split('|');
  return {
    id: 'b:' + f[0],
    n: f[0],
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
let dislike = SA(load('dislike', [])),
  fav = SA(load('fav', []));
const banned = d =>
  dislike.some(w => d.n.includes(w) || d.ing.join(' ').includes(w) || (w === 'سمك' && d.tg.includes('سمك')));
let dishes;
const rebuild = () => {
  dishes = custom.concat(BASE.filter(d => !hidden.includes(d.id))).filter(d => !banned(d));
};
rebuild();
const byId0 = id =>
  dishes.find(d => d.id === id) ||
  EXTRA().find(d => d.id === id) ||
  custom.find(d => d.id === id) ||
  BASE.find(d => d.id === id);
const byName = n => dishes.find(d => d.n === n);
const byId = id => dishes.find(d => d.id === id) || EXTRA().find(d => d.id === id);
