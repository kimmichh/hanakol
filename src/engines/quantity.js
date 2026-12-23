const QTY = {};
table('qty').forEach(l => {
  const [n, r] = l.split('|');
  QTY[n] = r.split('؛ ').map(x => {
    const m = x.match(/^(\d+(?:\.\d+)?) (.*)$/);
    return m ? { q: +m[1], r: m[2] } : { q: null, r: x.replace(/^- /, '') };
  });
});
const NP = n => (n === 1 ? 'فرد واحد' : n === 2 ? 'فردين' : AD(n) + ' ' + (n >= 3 && n <= 10 ? 'أفراد' : 'فرد'));
const SSU = {
  كوباية: 'كوباية',
  كوبايات: 'كوباية',
  معلقة: 'معلقة',
  معالق: 'معلقة',
  جم: 'جم',
  كيلو: 'كيلو',
  لتر: 'لتر',
  بيضة: 'بيضة',
  بيضات: 'بيضة',
  حبة: 'حبة',
  حبات: 'حبة',
};
function SS(t, n) {
  if (!n || n === 4) return t;
  const f = n / 4,
    num = x => +String(x).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
  const XT = { ' ونص': 0.5, ' وربع': 0.25, ' وتلت': 1 / 3 },
    FR = { نص: 0.5, ربع: 0.25, تلت: 1 / 3 };
  const pl = (v, U) => {
    const r = Math.round(v * 4) / 4;
    if (U === 'كوباية' || U === 'معلقة') {
      const w = U === 'كوباية' ? ['كوباية', 'كوبايتين', 'كوبايات'] : ['معلقة', 'معلقتين', 'معالق'];
      if (r === 1) return w[0];
      if (r === 2) return w[1];
      if (r === Math.floor(r) && r >= 3 && r <= 10) return AD(r) + ' ' + w[2];
    }
    return fq(v, U);
  };
  const cnt = (v, s1, s2, pl3) => {
    const r = Math.max(1, Math.round(v));
    return r === 1 ? s1 : r === 2 ? s2 : AD(r) + ' ' + (r <= 10 ? pl3 : s1);
  };
  const RE =
    /(^|[\s(]و?)(?:([٠-٩\d]+(?:\.\d+)?)\s+(كوبايات|كوباية|معالق|معلقة|جم|كيلو|لتر|بيضات|بيضة|حبات|حبة|فصوص|فص)( ونص| وربع| وتلت)?|(نص|ربع|تلت) (كوباية|معلقة|كيلو|لتر)|(كوبايتين|معلقتين|فصين)|(كوباية|معلقة)( ونص| وربع)?)(?![؀-ۿ])/g;
  return t
    .split(/(?=[،؛])/)
    .map(seg =>
      /لكل|حشو|للواحدة|كل واحدة|كل حتة|كل ورقة|كل قطعة/.test(seg)
        ? seg
        : seg.replace(RE, (m, a, q, u, x, fr, fu, du, bu, bx) => {
            if (q) {
              let v = (num(q) + (XT[x] || 0)) * f;
              const U = SSU[u] || u;
              if (U === 'بيضة') return a + cnt(v, 'بيضة', 'بيضتين', 'بيضات');
              if (U === 'حبة') return a + cnt(v, 'حبة', 'حبتين', 'حبات');
              if (U === 'فص' || U === 'فصوص') return a + cnt(v, 'فص', 'فصين', 'فصوص');
              return a + pl(v, U);
            }
            if (fr) return a + pl(FR[fr] * f, fu);
            if (du) {
              if (du === 'فصين') return a + cnt(2 * f, 'فص', 'فصين', 'فصوص');
              return a + pl(2 * f, du === 'كوبايتين' ? 'كوباية' : 'معلقة');
            }
            return a + pl((1 + (XT[bx] || 0)) * f, bu);
          }),
    )
    .join('');
}
function fq(v, r) {
  let u = r.split(' ')[0];
  if (u === 'كيلو' && v < 1) {
    v = v * 1000;
    r = 'جم' + r.slice(4);
    u = 'جم';
  }
  if (u === 'جم') {
    if (v >= 1000) {
      const k = Math.round(v / 250) / 4;
      return fw(k) + ' كيلو' + r.slice(2);
    }
    return AD(Math.round(v / (v < 100 ? 10 : 50)) * (v < 100 ? 10 : 50)) + ' ' + r;
  }
  const cnt = /^(حبة|فص|رغيف|شريحة|قطعة|ورقة|عود|علبة|حزمة|باكو)/.test(u);
  if (u === 'فص' || /^حبة (بيض|حبهان|قرنفل)/.test(r)) {
    const n = Math.max(1, Math.round(v));
    return UN(n, r) || (n === 1 ? r : AD(n) + ' ' + r);
  }
  const n = cnt ? Math.max(0.5, Math.round(v * 2) / 2) : Math.max(0.25, Math.round(v * 4) / 4);
  return UN(n, r) || fw(n) + ' ' + r;
}
const DU = {
    حبة: 'حبتين',
    فص: 'فصين',
    رغيف: 'رغيفين',
    شريحة: 'شريحتين',
    قطعة: 'قطعتين',
    ورقة: 'ورقتين',
    عود: 'عودين',
    علبة: 'علبتين',
    حزمة: 'حزمتين',
    كوباية: 'كوبايتين',
    معلقة: 'معلقتين',
    باكو: '٢ باكو',
  },
  PLU = {
    حبة: 'حبات',
    فص: 'فصوص',
    رغيف: 'أرغفة',
    شريحة: 'شرايح',
    قطعة: 'قطع',
    ورقة: 'ورقات',
    عود: 'عيدان',
    علبة: 'علب',
    حزمة: 'حزم',
    كوباية: 'كوبايات',
    معلقة: 'معالق',
    باكو: 'باكو',
  };
function UN(n, r) {
  const sp = r.indexOf(' '),
    u = sp < 0 ? r : r.slice(0, sp);
  let rest = sp < 0 ? '' : r.slice(sp);
  if (!DU[u]) return null;
  if (n === 1) return r;
  if (n === 1.5 && !/^(باكو)$/.test(u)) {
    const m = u === 'معلقة' ? rest.match(/^ (كبيرة|صغيرة)/) : null;
    return m ? u + ' ' + m[1] + ' ونص' + rest.slice(m[0].length) : u + ' ونص' + rest;
  }
  if (n !== Math.floor(n)) return null;
  if (n === 2) {
    if (u === 'معلقة') rest = rest.replace(/^ كبيرة/, ' كبار').replace(/^ صغيرة/, ' صغيرين');
    return DU[u] + rest;
  }
  if (n >= 3 && n <= 10) return AD(n) + ' ' + PLU[u] + rest;
  return null;
}
function fw(n) {
  const w = Math.floor(n),
    f = +(n - w).toFixed(2),
    fr = { 0.25: 'ربع', 0.5: 'نص', 0.75: 'تلت ارباع' }[f] || '';
  if (!w) return fr;
  return AD(w) + (fr ? ' و' + fr : '');
}
function ingOf(d, n) {
  const Q = d.id && d.id[0] === 'u' ? null : QTY[d.n];
  if (!Q) {
    if (d.id && d.id[0] === 'u') {
      const b = d.pp || 4,
        m = n || prefs.ppl || 4;
      return b === m ? d.ing : d.ing.map(x => SS(x, (4 * m) / b));
    }
    return d.ing;
  }
  n = n || prefs.ppl || 4;
  return Q.map(x => (x.q == null ? x.r + ' (على حسب الدوق)' : fq((x.q * n) / 4, x.r)));
}
const PER = {
  فراخ: [250, 'جم فراخ'],
  لحمة: [200, 'جم لحمة'],
  مفروم: [150, 'جم لحمة مفرومة'],
  سمك: [250, 'جم سمك'],
  رز: [0.5, 'كوباية رز'],
  مكرونة: [100, 'جم مكرونة'],
  بيض: [2, 'بيضة'],
  بقول: [0.5, 'كوباية فول أو عدس أو حمص'],
  خضار: [250, 'جم خضار'],
};
const fmt = n => {
  n = Math.round(n * 2) / 2;
  const w = Math.floor(n),
    f = n - w;
  return (w ? w.toLocaleString('ar-EG') : '') + (f ? (w ? ' ونص' : 'نص') : '');
};
const kilo = g =>
  g >= 1000 ? fw(Math.ceil(g / 250) / 4) + ' كيلو' : (Math.round(g / 50) * 50).toLocaleString('ar-EG') + ' جم';
function amounts(d, n) {
  return d.tg
    .filter(t => PER[t])
    .map(t => {
      const [q, u] = PER[t],
        tot = q * n;
      if (u.startsWith('جم')) return kilo(tot) + u.slice(2);
      return fmt(tot) + ' ' + u;
    });
}
