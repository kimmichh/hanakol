let SHOP = [];
function gotIt(it, on) {
  markGot(it, on);
  syncWeekChips();
  renderPantry();
}
function renderShop(days) {
  days = days || weekDays().map((d, i) => (i < (new Date().getDay() + 1) % 7 ? null : d));
  const n = prefs.ppl || 4;
  SHOP = shopItems(days);
  const GQ = week && isObj(week.gotq) ? week.gotq : {};
  SHOP.forEach(it => {
    const g = GQ[it.key];
    if (g != null && it.v != null && (week.got || []).includes(it.key) && it.v > g * 1.02) {
      it.full = it.v;
      it.v = it.v - g;
      it.more = 1;
    }
  });
  const need = SHOP.filter(it => !hasWhy(it)),
    had = SHOP.filter(it => hasWhy(it));
  const groups = SORD.split('')
    .map(c => [c, need.filter(it => it.c === c).sort((a, b) => a.n.localeCompare(b.n, 'ar'))])
    .filter(g => g[1].length);
  $('#wkPpl').textContent = need.length
    ? 'محتاجين ' + AD(need.length) + ' حاجة، محسوبة على ' + NP(n)
    : 'كل اللي محتاجاه عندك';
  const chip = it => {
    const L = sLabel(it),
      nm = it.n,
      ok = L.endsWith(' ' + nm),
      q = ok ? L.slice(0, L.length - nm.length).trim() : '';
    return `<button class="chip sh" data-got="${esc(it.key)}">${ok ? `<small>${esc(q)}</small> ${esc(nm)}` : esc(L)}${maybeHave(it) ? ' <small class="mh">· عندك؟</small>' : ''}</button>`;
  };
  $('#wkShop').innerHTML =
    (groups.length
      ? groups.map(([c, a]) => `<h3>${SCAT[c]}</h3><div class="chips shop">${a.map(chip).join('')}</div>`).join('') +
        '<p class="hint">دوسي على أي حاجة عندك، وهتتشال من القايمة.' +
        (need.some(maybeHave) ? ' اللي جنبها «عندك؟» علّمتي إن عندك منها، شوفي الكمية تكفي ولا لأ.' : '') +
        '</p>'
      : '<p class="amt">مفيش حاجة ناقصة للخطة دي 🎉</p>') +
    (had.length
      ? `<details class="have"><summary>مش محسوبين عشان عندك (${AD(had.length)})</summary><div class="chips shop">${had.map(it => `<button class="chip sh" data-ungot="${esc(it.key)}">${esc(sLabel(it))}</button>`).join('')}</div><p class="hint">لو حاجة منهم خلصت، دوسي عليها وهترجع للقايمة.</p></details>`
      : '');
  const PS = pantry.shop.map(k => STAP.find(t => t.k === k)).filter(Boolean);
  if (PS.length)
    $('#wkShop').insertAdjacentHTML(
      'afterbegin',
      `<h3>أساسيات خلصت</h3><div class="chips shop">${PS.map(t => `<button class="chip sh" data-pbuy="${t.k}">${esc(t.buy)}</button>`).join('')}</div>`,
    );
  const txt =
    'مشتريات الأسبوع:\n' +
    (PS.length ? '\nأساسيات خلصت:\n' + PS.map(t => '- ' + t.buy).join('\n') + '\n' : '') +
    groups.map(([c, a]) => '\n' + SCAT[c] + ':\n' + a.map(it => '- ' + sLabel(it)).join('\n')).join('\n');
  $('#wkWa').href = 'https://wa.me/' + PH() + '?text=' + encodeURIComponent(txt);
  $('#wkWa').hidden = !need.length && !PS.length;
  $('#wkBought').hidden = !need.length;
  $('#wkShopCard').hidden = false;
}
$('#wkShopCard').addEventListener('click', e => {
  const g = e.target.closest('[data-got]'),
    u = e.target.closest('[data-ungot]');
  if (g) {
    const it = SHOP.find(x => x.key === g.dataset.got);
    if (it) {
      const go = () => {
        gotIt(it, true);
        renderShop();
        toast('تمام، ' + it.n + ' عندك');
      };
      if (RM) go();
      else {
        g.insertAdjacentHTML('afterbegin', CHECK);
        g.classList.add('gone');
        setTimeout(go, 280);
      }
    }
    return;
  }
  if (u) {
    const it = SHOP.find(x => x.key === u.dataset.ungot);
    if (it) {
      gotIt(it, false);
      renderShop();
      const d = $('#wkShopCard details.have');
      toast('رجّعنا ' + it.n + ' للقايمة');
    }
    return;
  }
  if (e.target.id === 'wkBought') {
    burstAt(e.target, 40, true);
    SHOP.filter(it => !hasWhy(it)).forEach(it => gotIt(it, true));
    renderShop();
    toast('تسلم إيدك يا ' + CHEF() + '، المطبخ اتملا');
  }
});
