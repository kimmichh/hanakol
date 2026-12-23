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
