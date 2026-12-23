$('#haveChips').innerHTML = TAGS.map(
  t => `<button class="chip" data-v="${t[0]}" aria-pressed="false">${t[1]}</button>`,
).join('');
$('#nTags').innerHTML = $('#haveChips').innerHTML;
$$('#mealChips .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === ans.meal));
document.addEventListener('click', e => {
  const c = e.target.closest('.chip');
  if (!c) return;
  const g = c.parentElement.dataset.g;
  if (!g) return; // chips outside a data-g group look after themselves
  if (g === 'nmeal') {
    c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true');
    return;
  }
  if (g === 'have' || g === 'ntags') {
    c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true');
    if (g === 'have') {
      const sel = $$('#haveChips .chip[aria-pressed=true]').map(b => b.dataset.v);
      if (ans.meal === 'sw') ans.swHave = sel;
      else if (ans.meal === 'dr') ans.drHave = sel;
      else ans.have = sel;
    }
    return;
  }
  if (!['meal', 'guests', 'fstyle'].includes(g) && c.getAttribute('aria-pressed') === 'true') {
    c.setAttribute('aria-pressed', 'false');
    ans[g] = null;
    return;
  }
  $$(`[data-g=${g}] .chip`).forEach(b => b.setAttribute('aria-pressed', b === c));
  ans[g] = c.dataset.v;
  if (g === 'meal') adaptAsk();
});
$('#go').addEventListener('click', () => {
  const r = $('#result');
  r.hidden = false;
  if (ans.meal === 'dr') {
    shuffle(() => showDrink(r));
    return;
  }
  if (ans.mood === 'sw' || ans.meal === 'sw') {
    shuffle(() => showSweet(r));
    return;
  }
  if (ans.mood === 'd') {
    r.dataset.id = '';
    r.innerHTML = `<p class="why">وده كمان قرار</p><h2>النهاردة أجازة</h2><p>إنتي بتطبخي كتير، ومن حقك يوم راحة. اطلبوا من المكان اللي بتحبوه، واستمتعي.</p><a class="wa" href="https://wa.me/${PH()}?text=${encodeURIComponent('النهاردة أجازة من المطبخ، هنطلب ايه؟')}" target="_blank" rel="noopener">ابعتي على واتساب نطلب</a>`;
    if (!window.__rs) r.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
    return;
  }
  shuffle(() => nextMain(false));
});
let shuffling = false;
function shuffle(fn) {
  $('#result').dataset.ctx = '';
  if (RM) {
    fn();
    return;
  }
  if (shuffling) return;
  shuffling = true;
  const r = $('#result');
  r.hidden = false;
  r.dataset.id = '';
  r.innerHTML = `<p class="why">بدوّرلك على حاجة حلوة…</p><div class="plate">${ans.meal === 'dr' ? emptyGlass() : coveredArt()}</div><h2 class="shufT">…</h2>`;
  flip(r);
  const pot = $('svg.pot');
  if (pot) pot.classList.add('jig');
  potMood('think', 1000);
  const src = ans.meal === 'dr' ? drinkPool() : ans.meal === 'sw' || ans.mood === 'sw' ? sweetPool() : askPool(),
    h = r.querySelector('.shufT');
  let n = 0;
  const t = setInterval(() => {
    h.textContent = src[Math.floor(Math.random() * src.length)].n;
    if (++n > 9) {
      clearInterval(t);
      if (pot) pot.classList.remove('jig');
      shuffling = false;
      fn();
    }
  }, 65);
}
// Shows a new card. `lid`: it was hiding under the lid.
function flip(r, lid) {
  serve(r, lid);
  r.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
  r.classList.remove('flip');
  void r.offsetWidth;
  r.classList.add('flip');
}
function nextMain(ag) {
  const r = $('#result'),
    cur = r.dataset.id;
  r.hidden = false;
  if (ag) {
    if (cur && !shown.includes(cur)) shown.push(cur);
    const p = askPool();
    if (p.every(d => shown.includes(d.id)) && outOf('main', p.length)) return;
  }
  const d = pick(cur);
  shown.push(d.id);
  r.dataset.id = d.id;
  r.innerHTML = dishHTML(d, 'ask');
  flip(r, !ag);
}
function outOf(k, n) {
  const L = LOOSE[k];
  let opt = null;
  for (const g of ['mood', 'have', 'time']) {
    const key = L[g][0],
      v = ans[key];
    if (!v || (Array.isArray(v) && !v.length) || v === 'd') continue;
    ans[key] = Array.isArray(v) ? [] : null;
    const m = poolOf(k).length;
    ans[key] = v;
    if (m > n) {
      opt = [g, L[g][1], m];
      break;
    }
  }
  const N = x => x.toLocaleString('ar-EG'),
    one = { main: 'أكلة واحدة', sw: 'حاجة حلوة واحدة', dr: 'مشروب واحد' }[k],
    many =
      n > 10 ? { main: 'أكلة', sw: 'حاجة حلوة', dr: 'مشروب' }[k] : { main: 'أكلات', sw: 'حاجات حلوة', dr: 'مشاريب' }[k];
  const r = $('#result');
  r.dataset.id = '';
  r.hidden = false;
  r.innerHTML = `<p class="why outmsg">${n === 1 ? 'مفيش غير ' + one + ' على الاختيارات دي يا ' + esc(CHEF()) + '.' : 'كده شفتي الـ' + N(n) + ' ' + many + ' اللي على الاختيارات دي يا ' + esc(CHEF()) + '.'}</p>
  ${
    opt
      ? `<h2>نوسّع ${opt[1]}؟</h2><p class="amt">لو شلنا ${opt[1]} هيبقى قدامك ${N(opt[2])} اختيار.</p>
  <div class="row"><button class="btn" data-loosen="${opt[0]}" data-kind="${k}">وسّعي ${opt[1]}</button><button class="btn ghost" data-loosen="again" data-kind="${k}">لفّي عليهم تاني</button></div>`
      : `<h2>نلف عليهم تاني؟</h2><div class="row"><button class="btn" data-loosen="again" data-kind="${k}">لفّي عليهم تاني</button></div>`
  }`;
  flip(r);
  return true;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-loosen]');
  if (!b) return;
  const k = b.dataset.kind,
    g = b.dataset.loosen,
    r = $('#result');
  if (g === 'again') {
    forgetShown(k);
  } else {
    const key = LOOSE[k][g][0];
    ans[key] = Array.isArray(ans[key]) ? [] : null;
    if (g === 'have') $$('#haveChips .chip').forEach(c => c.setAttribute('aria-pressed', 'false'));
    if (g === 'mood') $$('#moodChips .chip').forEach(c => c.setAttribute('aria-pressed', 'false'));
    if (g === 'time') $$('[data-g=time] .chip').forEach(c => c.setAttribute('aria-pressed', 'false'));
    toast('وسّعنا ' + LOOSE[k][g][1] + '، يلا نشوف');
  }
  if (k === 'sw') showSweet(r);
  else if (k === 'dr') showDrink(r);
  else nextMain(false);
});
