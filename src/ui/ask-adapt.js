function applyRam() {
  const on = isRam();
  const lab = { f: on ? 'سحور' : 'فطار', g: on ? 'فطار' : 'غدا', a: 'عشا', sw: 'حلو', dr: 'مشاريب' };
  $$('#mealChips .chip').forEach(b => {
    b.textContent = lab[b.dataset.v];
    b.hidden = on && b.dataset.v === 'a';
  });
  if (on && ans.meal === 'a') {
    ans.meal = 'g';
    $$('#mealChips .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === 'g'));
  }
  MEAL.f = lab.f;
  MEAL.g = lab.g;
  greet();
}
let lastSw = null;
const MOOD0 = $('#moodChips').innerHTML;
let askKind = '';
function adaptAsk() {
  const k = ans.meal === 'sw' ? 'sw' : ans.meal === 'dr' ? 'dr' : ans.meal === 'f' ? 'f' : 'main';
  if (k !== askKind) {
    const was = askKind;
    askKind = k;
    if (k === 'f' && ans.mood === 'sw') ans.mood = null;
    if ((k === 'f' || k === 'main') && was && was !== k) {
      ans.have = (ans.have || []).filter(v => v !== 'لحمة' && (k === 'main' || FHAVE[v]));
    }
    if (k === 'dr') {
      $('#haveChips').innerHTML = DRHAVE.map(
        t => `<button class="chip" data-v="${t[0]}" aria-pressed="false">${t[0]}</button>`,
      ).join('');
      $('#moodChips').innerHTML = DRMOOD.map(
        t => `<button class="chip" data-v="${t[0]}" aria-pressed="false">${t[1]}</button>`,
      ).join('');
      $('#moodChips').dataset.g = 'drMood';
    } else if (k === 'sw') {
      $('#haveChips').innerHTML = SWHAVE.map(
        t => `<button class="chip" data-v="${t[0]}" aria-pressed="false">${t[0]}</button>`,
      ).join('');
      $('#moodChips').innerHTML = SWMOOD.map(
        t => `<button class="chip" data-v="${t[0]}" aria-pressed="false">${t[1]}</button>`,
      ).join('');
      $('#moodChips').dataset.g = 'swMood';
    } else {
      const T = k === 'f' ? TAGS.filter(t => FHAVE[t[0]]).map(t => [t[0], FHAVE[t[0]]]) : TAGS;
      $('#haveChips').innerHTML = T.map(
        t => `<button class="chip" data-v="${t[0]}" aria-pressed="false">${t[1]}</button>`,
      ).join('');
      $('#moodChips').innerHTML = MOOD0;
      $('#moodChips').dataset.g = 'mood';
      $$('#moodChips .chip').forEach(b => {
        if (k === 'f' && b.dataset.v === 'sw') b.hidden = true;
      });
    }
    $('#haveQ').firstChild.textContent =
      k === 'sw' ? 'عندك ايه للحلو؟' : k === 'dr' ? 'عندك ايه للمشروب؟' : 'في البيت ايه؟';
  }
  const hv = k === 'sw' ? ans.swHave || [] : k === 'dr' ? ans.drHave || [] : ans.have || [],
    md = k === 'sw' ? ans.swMood : k === 'dr' ? ans.drMood : ans.mood;
  $$('#haveChips .chip').forEach(b => b.setAttribute('aria-pressed', hv.includes(b.dataset.v)));
  $$('#moodChips .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === md));
}
function showSweet(r, s0, ag) {
  let s = s0;
  if (!s) {
    const p = sweetPool(),
      cur = r.dataset.id;
    let f = p.filter(x => !shownSw.includes(x.id) && x.id !== cur);
    if (!f.length) {
      if (ag && outOf('sw', p.length)) return;
      forgetShown('sw');
      f = p.filter(x => x.id !== cur);
      if (!f.length) f = p;
    }
    s = rnd(f);
  }
  shownSw.push(s.id);
  r.hidden = false;
  lastSw = s.n;
  r.dataset.id = s.id;
  r.innerHTML = dishHTML(s, 'ask');
  flip(r, !ag);
}
let lastDr = null;
function showDrink(r, x0, ag) {
  let x = x0;
  if (!x) {
    const p = drinkPool(),
      cur = r.dataset.id;
    let f = p.filter(y => !shownDr.includes(y.id) && y.id !== cur);
    if (!f.length) {
      if (ag && outOf('dr', p.length)) return;
      forgetShown('dr');
      f = p.filter(y => y.id !== cur);
      if (!f.length) f = p;
    }
    const lk = f.filter(y => rate[y.id] === 1);
    x = rnd(lk.length && Math.random() < 0.4 ? lk : f);
  }
  shownDr.push(x.id);
  r.hidden = false;
  lastDr = x.n;
  r.dataset.id = x.id;
  r.innerHTML = dishHTML(x, 'ask');
  flip(r, !ag);
}
document.addEventListener('click', e => {
  const r = $('#result');
  if (e.target.id === 'againSw') toss(r, tossDir(r), () => showSweet(r, null, true));
  if (e.target.id === 'againDr') toss(r, tossDir(r), () => showDrink(r, null, true));
});
