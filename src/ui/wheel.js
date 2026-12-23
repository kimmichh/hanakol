let wList = [],
  rot = 0,
  spinning = false;
const COLS = ['var(--wa)', 'var(--rose)', 'var(--sage)', 'var(--card)'];
function wLabel(n) {
  if (n.length <= 15) return [n];
  const w = n.split(' ');
  let best = null;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(' '),
      b = w.slice(i).join(' '),
      m = Math.max(a.length, b.length);
    if (!best || m < best[2]) best = [a, b, m];
  }
  if (!best) return [n.slice(0, 14) + '…'];
  const cut = x => {
    if (x.length <= 17) return x;
    const ws = x.split(' ');
    let o = '';
    for (const y of ws) {
      if ((o + ' ' + y).trim().length > 16) break;
      o = (o + ' ' + y).trim();
    }
    return (o || x.slice(0, 15)) + '…';
  };
  return [cut(best[0]), cut(best[1])];
}
let wMeal = null;
function drawWheel(keep) {
  wMeal = ans.meal;
  const ml = ans.meal === 'sw' || ans.meal === 'dr' ? 'g' : ans.meal;
  if (keep && keep.length) wList = keep;
  else wList = pickWheel();
  const n = wList.length,
    cx = 150,
    cy = 150,
    r = 146,
    a = 360 / n,
    P = g => [cx + r * Math.sin((g * Math.PI) / 180), cy - r * Math.cos((g * Math.PI) / 180)];
  const own = wList.filter(d => (d.ml || 'g').includes(ml)).length;
  $('#wmeal').textContent = !n
    ? ''
    : own === n
      ? AD(n) + ' ' + (n >= 3 && n <= 10 ? 'أكلات' : 'أكلة') + ' تنفع ' + MEAL[ml]
      : AD(n) + ' أكلات، منهم ' + AD(own) + ' بس للـ' + MEAL[ml];
  if (!n) {
    $('#wheel').innerHTML =
      `<text x="150" y="140" text-anchor="middle" font-size="15" fill="var(--ink)" font-family="Tajawal,sans-serif">مفيش أكلات على العجلة</text><text x="150" y="190" text-anchor="middle" font-size="13" fill="var(--soft)" font-family="Tajawal,sans-serif">رجّعي أكلات من «أكلاتي»</text>`;
    return;
  }
  const TX = ['#2a1810', 'var(--ink)', '#2a1810', 'var(--ink)'];
  $('#wheel').innerHTML = wList
    .map((d, i) => {
      const [x1, y1] = P(i * a),
        [x2, y2] = P((i + 1) * a),
        mid = i * a + a / 2,
        ci = i % (n % 4 === 1 ? 3 : 4),
        fill = COLS[ci],
        L = wLabel(d.n),
        left = mid > 180,
        rt = left ? mid + 90 : mid - 90,
        x = left ? cx - r * 0.6 : cx + r * 0.6,
        fs = L.length > 1 ? 11.5 : 13;
      const shape =
        n === 1
          ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="var(--line)" stroke-width="2"/>`
          : `<path d="M${cx} ${cy}L${x1} ${y1}A${r} ${r} 0 ${a > 180 ? 1 : 0} 1 ${x2} ${y2}Z" fill="${fill}" stroke="var(--line)" stroke-width="2"/>`;
      const txt =
        L.length > 1
          ? `<tspan x="${x}" dy="-1">${esc(L[0])}</tspan><tspan x="${x}" dy="14">${esc(L[1])}</tspan>`
          : esc(L[0]);
      return (
        shape +
        `<text transform="rotate(${n === 1 ? 0 : rt} ${cx} ${cy})" x="${x}" y="${cy + (L.length > 1 ? -2 : 5)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${TX[ci]}" font-family="Tajawal,sans-serif">${txt}</text>`
      );
    })
    .join('');
}
$('#spin').addEventListener('click', () => {
  if (spinning || !wList.length) return;
  spinning = true;
  $('#wres').hidden = true;
  bump('spin');
  rot += 1440 + Math.random() * 360;
  const w = $('#wheel');
  w.style.transform = `rotate(${rot}deg)`;
  const fin = () => {
    spinning = false;
    const n = wList.length,
      at = (360 - (rot % 360)) % 360,
      d = wList[Math.floor(at / (360 / n))];
    const r = $('#wres');
    r.hidden = false;
    r.dataset.id = d.id;
    r.innerHTML = dishHTML(d, 'spin');
    save();
    setTimeout(() => r.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }), RM ? 0 : 700);
  };
  matchMedia('(prefers-reduced-motion: reduce)').matches ? fin() : setTimeout(fin, 4300);
});
$('#shuffle').addEventListener('click', () => {
  if (!spinning) {
    drawWheel();
    $('#wres').hidden = true;
  }
});
document.addEventListener('click', e => {
  if (e.target.id === 'spinAgain' && !spinning) {
    $('.wheelbox').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => $('#spin').click(), RM ? 0 : 450);
  }
});
