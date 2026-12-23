const syncWeekChips = () =>
  $$('#wkHave .chip').forEach(b => b.setAttribute('aria-pressed', wkHave.includes(b.dataset.wh)));
function renderWeek() {
  if (!week || week.start !== key(satOf(new Date()))) {
    $('#wk').innerHTML = nothingYet('مافيش خطة للأسبوع ده لسه. دوسي الزرار وأنا أعملهالك.');
    $('#wkShopCard').hidden = true;
    return;
  }
  const days = weekDays(),
    ti = (new Date().getDay() + 1) % 7;
  $('#wk').innerHTML = days
    .map((d, i) =>
      i < ti
        ? ''
        : `<li class="${i === ti ? 'tdy' : ''}"><span class="dn">${WD[i]}</span>${d ? dishArt(d, 'mini') : ''}<button class="nm lnk" data-wkopen="${i}">${d ? esc(d.n) : '—'}<span class="sm">${d ? TIME[d.t] : ''}${i === ti ? ' · النهاردة' : ''}</span></button><button class="x" data-wkre="${i}" aria-label="غيّري أكلة ${WD[i]}">↻</button></li>`,
    )
    .join('');
  renderShop(days.map((d, i) => (i < ti ? null : d)));
}
$('#wkHave').innerHTML = TAGS.map(
  t => `<button class="chip" data-wh="${t[0]}" aria-pressed="${wkHave.includes(t[0])}">${t[1]}</button>`,
).join('');
$('#wkHave').addEventListener('click', e => {
  const b = e.target.closest('[data-wh]');
  if (!b) return;
  const v = b.dataset.wh,
    k = wkHave.indexOf(v);
  k < 0 ? wkHave.push(v) : wkHave.splice(k, 1);
  b.setAttribute('aria-pressed', k < 0);
  store('wkhave', wkHave);
  if (week && !$('#wkShopCard').hidden) {
    renderShop();
    toast('القايمة اتحدثت. لو عايزة الأكلات نفسها تتغير، دوسي «اعمليلي خطة»');
  }
});
$('#wkNew').addEventListener('click', () => {
  newWeek();
  renderWeek();
  $('#wkDish').hidden = true;
  toast('خطة الأسبوع جاهزة');
});
$('#wk').addEventListener('click', e => {
  const re = e.target.closest('[data-wkre]');
  if (re) {
    const i = +re.dataset.wkre,
      days = weekDays(),
      old = days[i];
    days[i] = null;
    const nd = fitDay(i, days, weekPool(), old && old.id);
    if (!nd) {
      days[i] = old;
      toast('مفيش بديل مناسب لليوم ده');
      return;
    }
    days[i] = nd;
    week.ids = days.map(d => (d ? d.id : null));
    store('week', week);
    renderWeek();
    return;
  }
  const op = e.target.closest('[data-wkopen]');
  if (op) {
    const d = weekDays()[+op.dataset.wkopen];
    if (!d) return;
    const b = $('#wkDish');
    b.hidden = false;
    b.dataset.id = d.id;
    b.dataset.lbl = 'أكلة ' + WD[+op.dataset.wkopen];
    b.innerHTML = boxHTML(b, d);
    b.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
  }
});
