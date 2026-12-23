// Rows of an embedded recipe table.
const table = id => document.getElementById(id).textContent.trim().split('\n');
try {
  const RN = [
    ['كرنب مسلوق بالصلصة', 'كرنب بالصلصة'],
    ['مكرونة إسباجتي بولونيز', 'مكرونة اسباجتي بولونيز'],
    ['مكرونة سباجتي بالخضار', 'مكرونة اسباجتي بالخضار'],
  ];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!/^hnakl/.test(k)) continue;
    const v = localStorage.getItem(k);
    let w = v;
    RN.forEach(([o, n]) => {
      w = w.split(o).join(n);
    });
    if (w !== v) localStorage.setItem(k, w);
  }
} catch (e) {}
const load = (k, d) => {
  try {
    const s = localStorage.getItem('hnakl.' + k);
    if (!s) return d;
    const v = JSON.parse(s);
    if (!shapeOk(v, d)) return d;
    return isObj(d) ? { ...d, ...v } : v;
  } catch (e) {
    return d;
  }
};
const store = (k, v) => {
  try {
    localStorage.setItem('hnakl.' + k, JSON.stringify(v));
  } catch (e) {}
};
const savedKeys = () =>
  Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
    .filter(k => k.startsWith('hnakl.'))
    .map(k => k.slice(6));
const readRaw = k => localStorage.getItem('hnakl.' + k);
// Swaps the whole store for `all`, keeping the old contents in `hnakl_prev`.
function replaceAll(all) {
  const prev = {};
  savedKeys().forEach(k => (prev['hnakl.' + k] = readRaw(k)));
  try {
    localStorage.setItem('hnakl_prev', JSON.stringify(prev));
  } catch (e) {}
  savedKeys().forEach(k => localStorage.removeItem('hnakl.' + k));
  Object.keys(all).forEach(k => localStorage.setItem('hnakl.' + k, JSON.stringify(all[k])));
}
