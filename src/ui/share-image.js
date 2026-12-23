// share the recipe as an image (same content as the card) with the WhatsApp opinion message
// The drawing is prepared when the finger lands on the button, so sharing itself never waits for it.
const drawn = new Map();
document.addEventListener('pointerdown', e => {
  const a = e.target.closest('a[data-share]'),
    d = a && byId0(a.dataset.share);
  if (!d || drawn.has(d.id)) return;
  const img = new Image();
  img.onload = () => drawn.set(d.id, img);
  img.src =
    'data:image/svg+xml,' +
    encodeURIComponent(
      dishArt(d, 'mini').replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"'),
    );
});
function recipeCanvas(d) {
  const W = 1080,
    P = 70,
    F = 'Tajawal, "Segoe UI", Tahoma, sans-serif',
    H1 = '"El Messiri", ' + 'Tajawal, sans-serif';
  const c = document.createElement('canvas'),
    x = c.getContext('2d');
  const wrap = (t, font, max) => {
    x.font = font;
    const out = [];
    let line = '';
    t.split(' ').forEach(w => {
      const tr = line ? line + ' ' + w : w;
      if (x.measureText(tr).width > max && line) {
        out.push(line);
        line = w;
      } else line = tr;
    });
    if (line) out.push(line);
    return out;
  };
  const n = prefs.ppl || 4,
    ing = ingOf(d, n),
    st = (d.st || []).filter(Boolean),
    pic = drawn.get(d.id),
    blocks = [];
  blocks.push({ f: '700 64px ' + H1, lines: wrap(d.n, '700 64px ' + H1, W - 2 * P), lh: 84, col: '#3b2a27' });
  blocks.push({
    f: '500 34px ' + F,
    lines: [(d.kind === 'dr' ? 'لـ ' : 'بنطبخ لـ ') + n.toLocaleString('ar-EG') + ' أفراد'],
    lh: 50,
    col: '#8a6f66',
    gap: 10,
  });
  if (ing.length && ing[0]) {
    blocks.push({ f: '700 42px ' + H1, lines: ['المكونات'], lh: 60, col: '#c8743f', gap: 30 });
    ing.forEach(i =>
      blocks.push({
        f: '400 36px ' + F,
        lines: wrap(i, '400 36px ' + F, W - 2 * P - 34),
        lh: 54,
        col: '#3b2a27',
        dot: 1,
      }),
    );
  }
  if (st.length) {
    blocks.push({ f: '700 42px ' + H1, lines: ['الخطوات'], lh: 60, col: '#c8743f', gap: 30 });
    st.forEach((t, i) =>
      blocks.push({
        f: '400 36px ' + F,
        lines: wrap((i + 1).toLocaleString('ar-EG') + '. ' + t, '400 36px ' + F, W - 2 * P),
        lh: 54,
        col: '#3b2a27',
        gap: 8,
      }),
    );
  }
  const PH0 = pic ? 380 : 0;
  let h = P + PH0;
  blocks.forEach(b => (h += (b.gap || 0) + b.lines.length * b.lh));
  h += 110;
  c.width = W;
  c.height = h;
  x.fillStyle = '#f4e6dc';
  x.fillRect(0, 0, W, h);
  x.fillStyle = '#fffaf6';
  if (x.roundRect) {
    x.beginPath();
    x.roundRect(24, 24, W - 48, h - 48, 40);
    x.fill();
  } else x.fillRect(24, 24, W - 48, h - 48);
  x.direction = 'rtl';
  x.textAlign = 'right';
  x.textBaseline = 'top';
  if (pic) x.drawImage(pic, (W - 480) / 2, P - 10, 480, 360);
  let y = P + PH0;
  blocks.forEach(b => {
    y += b.gap || 0;
    x.font = b.f;
    b.lines.forEach((l, k) => {
      if (b.dot && !k) {
        x.fillStyle = '#c8743f';
        x.beginPath();
        x.arc(W - P - 6, y + 21, 6, 0, 7);
        x.fill();
      }
      x.fillStyle = b.col;
      x.fillText(M(l), b.dot ? W - P - 34 : W - P, y);
      y += b.lh;
    });
  });
  x.font = '500 30px ' + F;
  x.fillStyle = '#8a6f66';
  x.textAlign = 'center';
  x.fillText('هناكل ايه انهاردة؟', W / 2, h - 90);
  return c;
}
function recipeFile(d) {
  const u = recipeCanvas(d).toDataURL('image/png'),
    b = atob(u.split(',')[1]),
    a = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return new File([a], d.n.replace(/\s+/g, '-') + '.png', { type: 'image/png' });
}
document.addEventListener(
  'click',
  e => {
    const a = e.target.closest('a[data-share]');
    if (!a) return;
    const d = byId0(a.dataset.share);
    if (!d) return;
    let f;
    try {
      f = recipeFile(d);
    } catch (x) {
      return;
    }
    const msg = 'إيه رأيك نعمل ' + d.n + ' النهاردة؟';
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      e.preventDefault();
      navigator.share({ files: [f], text: msg }).catch(() => {});
      return;
    }
    // no file sharing here: save the picture, then WhatsApp opens with the text so she can attach it
    const l = document.createElement('a');
    l.href = URL.createObjectURL(f);
    l.download = f.name;
    document.body.appendChild(l);
    l.click();
    l.remove();
    toast('اتحفظت صورة الوصفة، ابعتيها في نفس الشات');
  },
  true,
);
