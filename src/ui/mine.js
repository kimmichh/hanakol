let onlyFav = false,
  restTimer = 0;
const mineRow = d =>
  `<li>${dishArt(d, 'mini')}<button class="nm lnk" data-open="${esc(d.id)}">${esc(d.n)}<span class="sm">${TIME[d.t]} · ${MOOD[d.m]}${d.id[0] === 'u' ? ' · من إيدك' : ''}</span></button>${d.id[0] === 'u' ? `<button class="x" data-edit="${esc(d.id)}" aria-label="عدّلي ${esc(d.n)}">✎</button>` : ''}<button class="x heart sm3" data-fav="${esc(d.id)}" aria-pressed="${fav.includes(d.id)}" aria-label="مفضلة"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button><button class="x" data-del="${esc(d.id)}" aria-label="شيلي ${esc(d.n)}">×</button></li>`;
function renderMine() {
  const q = ($('#find').value || '').trim();
  const nq = norm(q);
  let list = q ? dishes.filter(d => norm(d.n).includes(nq) || norm(d.ing.join(' ')).includes(nq)) : dishes;
  if (onlyFav) list = list.filter(d => fav.includes(d.id));
  $('#cnt').textContent = AD(dishes.length) + ' أكلة' + (hidden.length ? ' (' + AD(hidden.length) + ' متشالة)' : '');
  $('#reset').hidden = !hidden.length;
  $('#reset').textContent =
    hidden.length === 1 ? 'رجّعي الأكلة اللي اتشالت' : 'رجّعي الـ' + AD(hidden.length) + ' أكلات اللي اتشالت';
  const lim = q ? list.length : 40;
  // The first screens at once; the rest a moment later, so typing stays quick on a slow phone.
  clearTimeout(restTimer);
  $('#mine').innerHTML = list.slice(0, 40).map(mineRow).join('');
  if (lim > 40)
    restTimer = setTimeout(
      () => $('#mine').insertAdjacentHTML('beforeend', list.slice(40, lim).map(mineRow).join('')),
      150,
    );
  if (!list.length)
    $('#mine').innerHTML =
      onlyFav && !q
        ? nothingYet(
            'لسه محطيتيش حاجة في المفضلة. دوسي ❤ جنب أي أكلة.',
            '<button class="btn ghost" id="allDishes">وريني كل الأكلات</button>',
          )
        : nothingYet(`ملقيتش «${esc(q)}».`, '<button class="btn ghost" id="addThis">ضيفيها أكلة من إيدك</button>');
  $('#more').textContent =
    list.length > lim ? 'وكمان ' + AD(list.length - lim) + ' أكلة، دوري بالاسم أو بمكون زي «فراخ».' : '';
}
$('#find').addEventListener('input', renderMine);
$('#favOnly').addEventListener('click', e => {
  onlyFav = !onlyFav;
  e.currentTarget.setAttribute('aria-pressed', onlyFav);
  renderMine();
});
$('#mine').addEventListener('click', e => {
  if (e.target.id === 'allDishes') $('#favOnly').click();
});
let delStack = [];
const purgeRefs = () => {
  const gone = delStack.filter(d => d.id[0] === 'u').map(d => d.id);
  if (!gone.length) return;
  dropFavourites(gone);
  gone.forEach(id => {
    delete rate[id];
    setNote(id, '');
    dropPhoto(id).catch(() => {});
  });
  store('rate', rate);
  setHist(hist.filter(h => !gone.includes(h.id)));
};
$('#mine').addEventListener('click', e => {
  const ed = e.target.closest('[data-edit]');
  if (ed) {
    const d = custom.find(x => x.id === ed.dataset.edit);
    if (d) editCustom(d);
    return;
  }
  const b = e.target.closest('[data-del]');
  if (!b) return;
  const d = dishes.find(x => x.id === b.dataset.del) || custom.find(x => x.id === b.dataset.del);
  if (!d) return;
  delStack.push(d);
  removeDish(d);
  renderMine();
  renderLog();
  drawWheel();
  const t = $('#toast'),
    n = delStack.length;
  t.innerHTML =
    (n > 1 ? 'اتشال ' + AD(n) + ' أكلات. ' : 'اتشالت. ') +
    `<button id="undo" style="pointer-events:auto;font:inherit;font-weight:700;color:inherit;background:rgba(255,255,255,.18);border:0;border-radius:999px;padding:8px 16px;margin-inline-start:8px;min-height:44px;cursor:pointer">${n > 1 ? 'رجّعيهم' : 'رجّعيها'}</button>`;
  t.style.pointerEvents = 'auto';
  t.classList.add('show');
  t._undo = Date.now() + 4000;
  clearTimeout(t._t);
  t._t = setTimeout(() => {
    t.classList.remove('show');
    t.style.pointerEvents = 'none';
    t._undo = 0;
    purgeRefs();
    delStack = [];
  }, 4000);
});
$('#toast').addEventListener('click', e => {
  const t0 = $('#toast');
  if (e.target.id === 'unlogUndo' && t0._hist) {
    setHist(t0._hist);
    t0._hist = null;
    t0._undo = 0;
    renderLog();
    greet();
    toast('رجعت');
    return;
  }
  if (e.target.id === 'undo' && delStack.length) {
    bringBackDishes(delStack);
    delStack = [];
    const t = $('#toast');
    t._undo = 0;
    clearTimeout(t._t);
    renderMine();
    renderLog();
    drawWheel();
    toast('رجعت');
  }
});
let editing = null,
  dupOk = '';
function resetForm() {
  editing = null;
  dupOk = '';
  ['#nName', '#nIng', '#nSteps'].forEach(s => ($(s).value = ''));
  $$('#nTags .chip').forEach(b => b.setAttribute('aria-pressed', 'false'));
  $$('#nMeal .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.v !== 'f'));
  $('#nPpl').value = '4';
  $('#nTime').value = '2';
  $('#nMood').value = 'h';
  $('#add').textContent = 'احفظيها';
  $('#addBox summary').textContent = '+ ضيفي أكلة مش موجودة';
}
function editCustom(d) {
  resetForm();
  editing = d.id;
  $('#nName').value = d.n;
  $('#nIng').value = d.ing.join('\n');
  $('#nSteps').value = d.st.join('\n');
  $('#nTime').value = String(d.t);
  $('#nMood').value = d.m;
  $('#nPpl').value = String(d.pp || 4);
  $$('#nTags .chip').forEach(b => b.setAttribute('aria-pressed', d.tg.includes(b.dataset.v)));
  $$('#nMeal .chip').forEach(b => b.setAttribute('aria-pressed', (d.ml || 'ga').includes(b.dataset.v)));
  $('#add').textContent = 'احفظي التعديل';
  $('#addBox summary').textContent = '✎ بتعدّلي «' + d.n + '»';
  $('#addBox').open = true;
  $('#addBox').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
}
$('#add').addEventListener('click', () => {
  const n = $('#nName').value.trim();
  if (!n) {
    $('#nName').focus();
    toast('اكتبي اسم الأكلة الأول');
    return;
  }
  const dup = BASE.concat(custom).find(d => d.id !== editing && norm(d.n) === norm(n));
  if (dup && dupOk !== n) {
    dupOk = n;
    toast('«' + dup.n + '» موجودة عندنا. لو عايزة نسختك انتي، دوسي «احفظيها» تاني');
    return;
  }
  const tg = $$('#nTags .chip[aria-pressed=true]').map(b => b.dataset.v);
  const ml =
    $$('#nMeal .chip[aria-pressed=true]')
      .map(b => b.dataset.v)
      .join('') || 'ga';
  const lines = s =>
    s
      .split('\n')
      .map(x => x.trim())
      .filter(Boolean);
  const o = {
    id: editing || 'u' + Date.now(),
    n,
    tg,
    t: +$('#nTime').value,
    m: $('#nMood').value,
    ml,
    pp: +$('#nPpl').value || 4,
    ing: lines($('#nIng').value),
    st: lines($('#nSteps').value),
  };
  if (editing) {
    const i = custom.findIndex(x => x.id === editing);
    if (i >= 0) custom[i] = o;
    else custom.unshift(o);
  } else custom.unshift(o);
  const was = editing;
  store('custom', custom);
  rebuild();
  renderMine();
  drawWheel();
  resetForm();
  $('#addBox').open = false;
  toast(was ? 'اتعدّلت' : tg.length ? 'اتضافت، تسلم إيدك' : 'اتضافت. علّمي هي محتاجة ايه عشان تطلع في الاقتراحات');
});
$('#addBox').addEventListener('toggle', () => {
  if (!$('#addBox').open && editing) resetForm();
});
document.addEventListener('click', e => {
  if (e.target.id === 'addThis') {
    resetForm();
    $('#nName').value = $('#find').value.trim();
    $('#addBox').open = true;
    $('#addBox').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
  }
});
document.addEventListener('click', e => {
  const b = e.target;
  if (b.id !== 'wipeAll' && b.id !== 'wipeLog') return;
  if (b._sure !== 1) {
    b._sure = 1;
    b.dataset.t0 = b.textContent;
    b.textContent = 'متأكدة؟ دوسي تاني';
    setTimeout(() => {
      if (b.isConnected) {
        b._sure = 0;
        b.textContent = b.dataset.t0;
      }
    }, 4000);
    return;
  }
  if (b.id === 'wipeLog') {
    setHist([]);
    Object.assign(stats, { days: [], ok: 0, chg: 0, spin: 0, feast: 0 });
    store('stats', stats);
    renderLog();
    renderStats();
    b._sure = 0;
    b.textContent = b.dataset.t0;
    toast('السجل والإحصائيات اتمسحوا');
    return;
  }
  location.search = '?reset=1';
});
let resetArm = 0;
$('#reset').addEventListener('click', e => {
  if (Date.now() - resetArm > 3000) {
    resetArm = Date.now();
    e.target.textContent = 'متأكدة؟ دوسي تاني';
    setTimeout(() => (e.target.textContent = 'رجّعي كل الأكلات اللي اتشالت'), 3000);
    return;
  }
  unhideAll();
  renderMine();
  drawWheel();
  toast('رجعت كل الأكلات');
  e.target.textContent = 'رجّعي كل الأكلات اللي اتشالت';
  resetArm = 0;
});
$('#dis').innerHTML = DISLIKE.map(
  w => `<button class="chip" data-dis="${w}" aria-pressed="${dislike.includes(w)}">${w}</button>`,
).join('');
$('#dis').addEventListener('click', e => {
  const b = e.target.closest('[data-dis]');
  if (!b) return;
  const w = b.dataset.dis,
    k = dislike.indexOf(w);
  k < 0 ? dislike.push(w) : dislike.splice(k, 1);
  b.setAttribute('aria-pressed', k < 0);
  store('dislike', dislike);
  rebuild();
  renderMine();
  drawWheel();
  toast(k < 0 ? 'مش هتظهر تاني' : 'رجعت');
});
