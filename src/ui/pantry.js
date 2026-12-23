function renderPantry() {
  const tr = STAP.filter(t => pantry.lv[t.k] != null);
  $('#pHint').hidden = tr.length > 0;
  $('#pChips').innerHTML = STAP.map(t => {
    const on = pantry.lv[t.k] != null,
      pc = on ? Math.round((100 * pantry.lv[t.k]) / t.full) : 0;
    return `<button class="chip${on && pantry.lv[t.k] < t.low ? ' low' : ''}" data-pk="${t.k}" aria-pressed="${on}">${t.lb}${on ? `<span class="lv"><i style="width:${Math.max(4, Math.min(100, pc))}%"></i></span>` : ''}</button>`;
  }).join('');
  $('#pShopBox').hidden = !pantry.shop.length;
  $('#pShop').innerHTML = pantry.shop
    .map(k => `<button class="chip" data-pbuy="${k}" aria-pressed="false">${STAP.find(t => t.k === k).lb} ✓</button>`)
    .join('');
  $('#pWa').href =
    'https://wa.me/' +
    PH() +
    '?text=' +
    encodeURIComponent('محتاجين نشتري:\n' + pantry.shop.map(k => '- ' + STAP.find(t => t.k === k).buy).join('\n'));
}
document.addEventListener('click', e => {
  const pk = e.target.closest('[data-pk]');
  if (pk) {
    const k = pk.dataset.pk,
      st = STAP.find(t => t.k === k);
    pantry.asked = pantry.asked.filter(x => x !== k);
    const old = $('#pAsk');
    if (old) old.remove();
    if (pantry.lv[k] == null) {
      pantry.lv[k] = st.full;
      savePantry();
      renderPantry();
      toast('هتابع ' + st.lb + '، وبيتخصم لوحده لما تطبخي');
      return;
    }
    $('#pChips').insertAdjacentHTML(
      'afterend',
      `<div class="low-ask" id="pAsk">${st.lb} عندك قد ايه؟<div class="chips">${[
        ['full', 'مليان'],
        ['low', 'قرب يخلص'],
        ['out', 'خلص، ضيفيه للمشتريات'],
        ['off', 'بطّلي تتابعيه'],
      ]
        .map(([v, l]) => `<button class="chip" data-pset="${k}|${v}">${l}</button>`)
        .join('')}</div></div>`,
    );
    return;
  }
  const pz = e.target.closest('[data-pset]');
  if (pz) {
    const [k, v] = pz.dataset.pset.split('|'),
      st = STAP.find(t => t.k === k);
    if (v === 'off') {
      delete pantry.lv[k];
      pantry.shop = pantry.shop.filter(x => x !== k);
    } else {
      pantry.lv[k] = v === 'full' ? st.full : v === 'low' ? st.low / 2 : 0;
      if (v === 'full') pantry.shop = pantry.shop.filter(x => x !== k);
      else if (!pantry.shop.includes(k)) pantry.shop.push(k);
    }
    savePantry();
    renderPantry();
    const a = $('#pAsk');
    if (a) a.remove();
    if (week && !$('#wkShopCard').hidden) renderShop();
    toast(v === 'off' ? 'بطّلت أتابع ' + st.lb : v === 'full' ? st.lb + ' مليان' : st.lb + ' اتضاف لـ«محتاجين نشتري»');
    return;
  }
  const pb = e.target.closest('[data-pbuy]');
  if (pb) {
    const k = pb.dataset.pbuy,
      st = STAP.find(t => t.k === k);
    pantry.shop = pantry.shop.filter(x => x !== k);
    pantry.asked = pantry.asked.filter(x => x !== k);
    if (pantry.lv[k] != null) pantry.lv[k] = st.full;
    savePantry();
    renderPantry();
    if (week && !$('#wkShopCard').hidden) renderShop();
    toast(st.lb + ' رجع مليان');
    return;
  }
  const ps = e.target.closest('[data-pshop]');
  if (ps) {
    ps.dataset.pshop.split(',').forEach(k => {
      if (!pantry.shop.includes(k)) pantry.shop.push(k);
    });
    savePantry();
    renderPantry();
    ps.closest('.low-ask').innerHTML = 'تمام، بقى في قايمة «محتاجين نشتري» في صفحة الأسبوع.';
    return;
  }
});
