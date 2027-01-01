function renderFeast() {
  const n = fz.guests,
    mains = [menu.m1, menu.m2].filter(Boolean);
  const item = (lbl, key, d, name, am) =>
    `<li>${dishArt(d, 'mini')}<span class="fx"><b>${lbl}</b>${name}${am ? `<span class="sm">${esc(am)}</span>` : ''}</span><button class="x sm2" data-re="${key}" aria-label="غيّري ${esc(lbl === 'سلطة' ? d.n : lbl)}">↻</button></li>`;
  const dl = d => `<button class="lnk" data-fopen="${esc(d.id)}">${esc(d.n)}</button>`;
  const sw = sweetByName(menu.sweet) || { n: menu.sweet, kind: 'sw', ing: [] };
  const rows = [
    item('الطبق الرئيسي', 'm1', menu.m1, dl(menu.m1), fAmt(menu.m1)),
    menu.m2 ? item('رئيسي تاني', 'm2', menu.m2, dl(menu.m2), fAmt(menu.m2)) : '',
    menu.side ? item('طبق جانبي', 'side', menu.side, dl(menu.side), fAmt(menu.side)) : '',
    menu.rice ? item('الرز', 'rice', fRice(menu.rice), esc(menu.rice), '') : '',
    menu.soup ? item('الشوربة', 'soup', menu.soup, dl(menu.soup), '') : '',
    ...menu.sal.map((x, i) => item('سلطة', 'sal' + i, fRice(x), esc(x), '')),
    item('الحلو', 'sweet', sw, `<button class="lnk" data-opensw="${esc(menu.sweet)}">${esc(menu.sweet)}</button>`, ''),
  ].join('');
  const add =
    !menu.m2 && fz.fstyle !== 'mix' && fPools().m1.length > 1
      ? '<button class="btn ghost" id="feastAdd">ضيفي رئيسي تاني</button>'
      : '';
  $('#feast').innerHTML = `<p class="why">منيو لـ ${NP(n)}</p><h2>منيو العزومة</h2>
  <ul class="list feast">${rows}</ul>${!menu.rice && mains.some(RICEY) ? '<p class="hint">الرز موجود في الرئيسي، فمش محتاجة صنف رز لوحده.</p>' : ''}
  <h3>المشتريات لـ${NP(n)}</h3>${fShop()
    .map(([c, a]) => `<p class="amt"><b>${SCAT[c]}:</b> ${a.map(esc).join('، ')}</p>`)
    .join('')}
  <p class="hint">الكميات محسوبة على الأصناف كلها، ومزوّدة شوية للضيافة.</p>
  <h3>ترتيب الوقت</h3><ol>${fPlan()
    .map(x => `<li>${esc(x)}</li>`)
    .join('')}</ol>
  <div class="row">${add}<button class="btn ghost" id="feastAll">منيو تاني خالص</button><button class="btn ghost" id="feastClr">امسحي المنيو</button></div>
  <a class="wa list" href="${waFeast()}" target="_blank" rel="noopener">ابعتي المنيو والنواقص</a>
  <p class="hint">دوسي على اسم أي أكلة عشان تشوفي طريقتها، و↻ عشان تغيّريها لوحدها.</p>`;
  saveFeast();
}
function fStyleUI() {
  const off = fishOff();
  $$('[data-g=fstyle] .chip').forEach(b => {
    if (b.dataset.v === 'سمك') {
      b.disabled = off;
      b.title = off ? 'معلّمة إنكم مش بتحبوا السمك' : '';
    }
    b.setAttribute('aria-pressed', b.dataset.v === fz.fstyle);
  });
  if (off && fz.fstyle === 'سمك') {
    fz.fstyle = 'mix';
    $$('[data-g=fstyle] .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === 'mix'));
  }
  $('#fishOff').hidden = !off;
}
$('#feastGo').addEventListener('click', () => {
  bump('feast');
  rollAll();
  const f = $('#feast');
  f.hidden = false;
  renderFeast();
  f.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
});
$('#feast').addEventListener('click', e => {
  const b = e.target.closest('[data-re]');
  if (b) {
    if (roll(b.dataset.re)) toast(ROUND);
    renderFeast();
    return;
  }
  const o = e.target.closest('[data-fopen]');
  if (o) {
    const d = byId(o.dataset.fopen);
    if (d) {
      prefs.ppl = Math.min(
        8,
        Math.max(
          2,
          [2, 3, 4, 5, 6, 8].reduce((x, y) => (Math.abs(y - fz.guests) < Math.abs(x - fz.guests) ? y : x)),
        ),
      );
      openDish(d);
    }
    return;
  }
  if (e.target.id === 'feastAdd') {
    const P = fPools();
    const p = P.m1.map(byName).filter(d => d && d !== menu.m1);
    if (p.length) {
      menu.m2 = rnd(p);
      renderFeast();
    }
    return;
  }
  if (e.target.id === 'feastClr') {
    clearFeast();
    $('#feast').hidden = true;
    toast('مسحنا المنيو');
    return;
  }
  if (e.target.id === 'feastAll') {
    rollAll();
    renderFeast();
  }
});
document.addEventListener('click', e => {
  const c = e.target.closest('.chip');
  if (!c) return;
  const g = c.parentElement.dataset.g;
  if (g === 'guests') {
    fz.guests = +c.dataset.v;
    if (menu && menu.m1) {
      if (!fPools().m2) menu.m2 = null;
      else if (!menu.m2) roll('m2');
      renderFeast();
    }
  }
  if (g === 'fstyle') {
    if (c.disabled) return;
    fz.fstyle = c.dataset.v;
    if (menu && menu.m1) {
      rollAll();
      renderFeast();
    }
  }
});
function restoreFeast() {
  const fixed = loadFeast();
  $$('[data-g=guests] .chip').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === fz.guests));
  fStyleUI();
  if (fixed < 0) return;
  $('#feast').hidden = false;
  renderFeast();
  if (fixed) setTimeout(() => toast('بدّلنا صنف في منيو العزومة عشان مبقاش في القاموس'), 400);
}
