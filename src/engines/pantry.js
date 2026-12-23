// pantry: staples tracked in base units, deducted automatically when she cooks
const STAP = [
  {
    k: 'رز',
    re: /^رز( بسمتي| مصري)?$|^رز /,
    u: { كوباية: 1, كيلو: 5, جم: 0.005 },
    full: 10,
    low: 2,
    cov: /^رز( مصري)?$/,
    lb: 'رز',
    buy: '٢ كيلو رز مصري',
  },
  {
    k: 'مكرونة',
    re: /مكرونة|إسباجتي|اسباجتي|لسان عصفور|شعرية/,
    u: { جم: 1, كيلو: 1000, كوباية: 100 },
    full: 1000,
    low: 250,
    cov: /^مكرونة (قلم|كوع|مقصوصة|خواتم)/,
    lb: 'مكرونة',
    buy: '٢ كيس مكرونة (نص كيلو)',
  },
  {
    k: 'زيت',
    re: /^زيت(?!ون| زيتون)/,
    u: { 'معلقة كبيرة': 1, 'معلقة صغيرة': 1 / 3, كوباية: 16 },
    full: 66,
    low: 10,
    lb: 'زيت',
    buy: '١ زجاجة زيت عباد الشمس (لتر)',
  },
  {
    k: 'سمنة',
    re: /^سمن/,
    u: { 'معلقة كبيرة': 1, 'معلقة صغيرة': 1 / 3, كوباية: 16 },
    full: 64,
    low: 8,
    lb: 'سمنة',
    buy: '١ علبة سمنة (كيلو)',
  },
  {
    k: 'سكر',
    re: /^سكر$|^سكر (?!بودرة)/,
    u: { كوباية: 1, 'معلقة كبيرة': 1 / 16, 'معلقة صغيرة': 1 / 48, جم: 0.005, كيلو: 5 },
    full: 5,
    low: 1,
    cov: /^سكر( أبيض)?$/,
    lb: 'سكر',
    buy: '٢ كيلو سكر أبيض',
  },
  {
    k: 'دقيق',
    re: /^دقيق/,
    u: { كوباية: 1, 'معلقة كبيرة': 1 / 16, 'معلقة صغيرة': 1 / 48, جم: 1 / 140, كيلو: 7 },
    full: 7,
    low: 1.5,
    cov: /^دقيق( أبيض)?$/,
    lb: 'دقيق',
    buy: '١ كيلو دقيق أبيض متعدد الاستخدامات',
  },
  {
    k: 'بصل',
    re: /^بصل(ة)?( (?!أخضر)|$)/,
    u: { حبة: 1, كيلو: 8, جم: 0.008 },
    full: 10,
    low: 3,
    cov: /^بصل(ة)?( (كبير|كبيرة|صغيرة|صغيرة مبشورة|مبشور|أحمر))?$/,
    lb: 'بصل',
    buy: '٢ كيلو بصل أحمر',
  },
  {
    k: 'طماطم',
    re: /^طماطم|^طماطماية/,
    u: { حبة: 1, كيلو: 8, جم: 0.008 },
    full: 12,
    low: 3,
    lb: 'طماطم',
    buy: '٢ كيلو طماطم',
  },
  { k: 'توم', re: /^توم/, u: { فص: 1, راس: 10, رأس: 10 }, full: 30, low: 6, lb: 'توم', buy: '٣ رؤوس توم بلدي' },
  {
    k: 'صلصة',
    re: /^صلصة/,
    u: { 'معلقة كبيرة': 1, 'معلقة صغيرة': 1 / 3, كوباية: 4, علبة: 20 },
    full: 20,
    low: 4,
    lb: 'صلصة',
    buy: '١ علبة صلصة طماطم (٣٦٠ جم)',
  },
  { k: 'بيض', re: /^بيض(ة)?$/, u: { حبة: 1 }, full: 30, low: 4, lb: 'بيض', buy: '١ طبق بيض (٣٠ بيضة)' },
  {
    k: 'لبن',
    re: /^لبن$|^لبن (?!.* أو )/,
    u: { كوباية: 1, لتر: 4, 'معلقة كبيرة': 1 / 16, 'معلقة صغيرة': 1 / 48 },
    full: 4,
    low: 1,
    lb: 'لبن',
    buy: '١ علبة لبن كامل الدسم (لتر)',
  },
];
let pantry = load('pantry', { lv: {}, shop: [], asked: [] });
if (!isObj(pantry.lv)) pantry.lv = {};
Object.keys(pantry.lv).forEach(k => {
  if (typeof pantry.lv[k] !== 'number' || !STAP.some(t => t.k === k)) delete pantry.lv[k];
});
pantry.shop = SA(pantry.shop).filter(k => STAP.some(t => t.k === k));
pantry.asked = SA(pantry.asked);
const savePantry = () => store('pantry', pantry);
const stOf = it =>
  STAP.find(s => {
    const r = s.cov || s.re;
    return r.test(it.raw) || r.test(it.n);
  });
function lineUse(x, n) {
  if (x.q == null) return null;
  let r = x.r,
    unit = '';
  for (const u of ['معلقة كبيرة', 'معلقة صغيرة', 'كوباية', 'كيلو', 'جم', 'حبة', 'فص', 'علبة', 'لتر', 'راس', 'رأس'])
    if (r.startsWith(u + ' ')) {
      unit = u;
      r = r.slice(u.length + 1);
      break;
    }
  const st = STAP.find(t => t.re.test(r));
  if (!st) return null;
  const f = st.u[unit];
  if (f == null) return null;
  return [st.k, ((x.q * n) / 4) * f];
}
function useOf(d, n) {
  const Q = QTY[d.n];
  if (!Q) return {};
  const out = {};
  Q.forEach(x => {
    const u = lineUse(x, n);
    if (u) out[u[0]] = (out[u[0]] || 0) + u[1];
  });
  return out;
}
function shortOf(d, n) {
  const Q = QTY[d.n];
  if (!Q || (d.id && d.id[0] === 'u')) return [];
  const need = {},
    idx = {};
  Q.forEach((x, i) => {
    const u = lineUse(x, n);
    if (u) {
      need[u[0]] = (need[u[0]] || 0) + u[1];
      (idx[u[0]] = idx[u[0]] || []).push(i);
    }
  });
  return Object.keys(need)
    .filter(k => pantry.lv[k] != null && pantry.lv[k] < need[k] - 1e-9)
    .flatMap(k => idx[k]);
}
function cookPantry(d, n) {
  const used = useOf(d, n || prefs.ppl || 4),
    low = [];
  Object.keys(used).forEach(k => {
    if (pantry.lv[k] == null) return;
    const st = STAP.find(t => t.k === k);
    const was = pantry.lv[k];
    pantry.lv[k] = Math.max(0, was - used[k]);
    if (
      pantry.lv[k] < st.low &&
      !pantry.shop.includes(k) &&
      (!pantry.asked.includes(k) || (pantry.lv[k] === 0 && was > 0))
    ) {
      low.push(k);
      if (!pantry.asked.includes(k)) pantry.asked.push(k);
    }
  });
  savePantry();
  return low;
}
