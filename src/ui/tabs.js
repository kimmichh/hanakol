let curTab = 'ask';
const TABS = ['ask', 'week', 'wheel', 'feast', 'ramadan', 'mine'];
function show(to) {
  const t = to === 'ramadan' && !prefs.ramTab ? 'ask' : to;
  const way = Math.sign(TABS.indexOf(t) - TABS.indexOf(curTab));
  curTab = t;
  if (t === 'mine') renderLog();
  if (t === 'week') renderWeek();
  if (t === 'mine') renderStats();
  if (t === 'ramadan') renderRam();
  $$('.tab').forEach(b =>
    b.dataset.t === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'),
  );
  TABS.forEach(v => ($('#v-' + v).hidden = v !== t));
  {
    const v = $('#v-' + t);
    // the bar runs right to left, so a later tab comes in from the left
    v.style.setProperty('--from', way * -28 + 'px');
    v.classList.remove('vin');
    void v.offsetWidth;
    v.classList.add('vin');
  }
  if (t === 'wheel' && !spinning) {
    if (!wList.length || wMeal !== ans.meal || wList.some(d => !d.kind && !dishes.includes(d))) drawWheel();
    setTimeout(() => {
      const b = $('#spin');
      if (b && b.getBoundingClientRect().bottom > innerHeight - 70)
        b.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
    }, 60);
  }
  window.scrollTo(0, 0);
}
$$('.tab').forEach(b => b.addEventListener('click', () => show(b.dataset.t)));
