const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const shapeOk = (v, d) =>
  d === null
    ? v === null || isObj(v)
    : Array.isArray(d)
      ? Array.isArray(v)
      : isObj(d)
        ? isObj(v)
        : typeof v === typeof d;
const SA = a => (Array.isArray(a) ? a.filter(x => typeof x === 'string') : []);
const AD = x => x.toLocaleString('ar-EG');
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const rnd = a => a[Math.floor(Math.random() * a.length)];
// The next choice for ↻. Everything in `pool` comes up once before anything comes back, and then it all
// comes back in the same order. `seen` is the order so far and is changed here; `best` chooses among new ones.
// `round` says that the list has been gone through.
function nextOf(seen, pool, cur, best) {
  seen.splice(0, seen.length, ...seen.filter(x => pool.includes(x)));
  if (pool.includes(cur) && !seen.includes(cur)) seen.push(cur);
  const at = seen.indexOf(cur),
    rest = pool.filter(x => !seen.includes(x));
  if (at >= 0 && at < seen.length - 1) return { id: seen[at + 1], round: false };
  if (!rest.length) return { id: seen[0], round: true };
  const id = best(rest);
  seen.push(id);
  return { id, round: false };
}
const esc = s =>
  String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const norm = s =>
  s
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[ًٌٍَُِّْـ]/g, '')
    .replace(/^ال| ال/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const joinAr = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join('، ') + ' و' + a[a.length - 1]);
