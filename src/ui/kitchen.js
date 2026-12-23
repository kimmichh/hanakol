const KHINT = {
  m: 'اللي في التلاجة أو الفريزر من لحمة وفراخ وسمك.',
  v: 'الخضار والورقيات اللي موجودة دلوقتي.',
  f: 'الفاكهة والليمون اللي موجودين دلوقتي.',
  d: 'لبن وجبن وزبادي وبيض.',
  g: 'رز ومكرونة وبقول وعلب ومعلبات.',
  s: 'البهارات والتوابل اللي عندك.',
  b: 'عيش وتوست وأي مخبوزات.',
  z: 'خضار مجمد وأي حاجة في الفريزر.',
};
let kd = null;
function kitOpen() {
  const L = kitList();
  if (kit.draft && daysAgo(kit.draft.d) < 2) kd = kit.draft;
  else {
    const sel = [];
    KST.forEach(c =>
      L[c].forEach(it => {
        if (it.keys.some(K => inv.have.includes(K) || kitOk(K))) sel.push(it.key);
      }),
    );
    kd = { step: 0, sel, d: today(), more: [] };
  }
  $('#kit').hidden = false;
  kitDraw();
}
function kitSave() {
  kd.d = today();
  kit.draft = kd;
  store('kit', kit);
}
function kitDraw() {
  const L = kitList(),
    n = KST.length;
  if (kd.step < n) {
    const c = KST[kd.step],
      a = L[c],
      more = kd.more.includes(c),
      show = more ? a : a.slice(0, 18),
      on = a.filter(it => kd.sel.includes(it.key)).length;
    $('#kStep').textContent = AD(kd.step + 1) + ' من ' + AD(n) + (on ? '، علّمتي على ' + AD(on) : '');
    $('#kT').textContent = SCAT[c];
    $('#kBar').style.width = Math.round((100 * kd.step) / n) + '%';
    $('#kBody').innerHTML =
      `<p class="hint" style="margin-top:0">${KHINT[c]} دوسي على اللي عندك.</p><div class="chips">${show.map(it => `<button class="chip" data-kk="${esc(it.key)}" aria-pressed="${kd.sel.includes(it.key)}">${esc(it.n)}</button>`).join('')}</div>${a.length > 18 && !more ? `<button class="klater" data-kmore="${c}">اعرضي الباقي (${AD(a.length - 18)})</button>` : ''}`;
    $('#kNav').innerHTML =
      (kd.step ? '<button class="btn ghost" data-kgo="-1">رجوع</button>' : '') +
      `<button class="btn" data-kgo="1">${kd.ret ? 'رجوع للملخص' : on ? 'التالي' : 'مفيش حاجة هنا، التالي'}</button>`;
    $('#kLater').hidden = false;
  } else {
    const rows = KST.map(c => [c, L[c].filter(it => kd.sel.includes(it.key)).length]);
    const tot = rows.reduce((x, r) => x + r[1], 0);
    $('#kStep').textContent = 'خلصنا الأقسام';
    $('#kT').textContent = 'ده اللي في مطبخك';
    $('#kBar').style.width = '100%';
    $('#kBody').innerHTML =
      `<ul class="ksum">${rows.map(r => `<li><button class="lnk" data-kjump="${KST.indexOf(r[0])}" style="min-height:36px;padding:0">${SCAT[r[0]]}</button><b>${AD(r[1])}</b></li>`).join('')}</ul><p class="hint">${tot ? 'هحفظه على موبايلك، وهشيل الحاجات دي من قايمة المشتريات، وهعلّم عليها في «في البيت ايه؟». الحاجات الطازة بتتنسي لوحدها بعد كام يوم عشان القايمة تفضل صح.' : 'معلّمتيش على حاجة. لو كده، احفظي وخلاص.'}</p>`;
    $('#kNav').innerHTML =
      '<button class="btn ghost" data-kgo="-1">رجوع</button><button class="btn sage" id="kDone">احفظي الجرد ✓</button>';
    $('#kLater').hidden = true;
  }
  $('#kBody').scrollTop = 0;
}
function kitApply() {
  applyInventory(kd.sel);
  syncWeekChips();
  kitPrefill(true);
  renderPantry();
  kitAtLine();
  if (curTab === 'week') renderWeek();
}
function kitPrefill(force) {
  if (!prefillHave(force)) return;
  $$('#haveChips .chip').forEach(b => b.setAttribute('aria-pressed', ans.have.includes(b.dataset.v)));
}
function kitAtLine() {
  const e = $('#kitAt');
  if (!kit.at) {
    e.hidden = true;
    $('#kitOpen').textContent = '📋 جرد المطبخ كله (اختياري)';
    return;
  }
  const n = daysAgo(kit.at);
  e.hidden = false;
  e.textContent =
    'آخر جرد: ' +
    (n === 0 ? 'النهاردة' : n === 1 ? 'امبارح' : 'من ' + AD(n) + ' أيام') +
    '. الطازة بتتنسي بعد كام يوم.';
  $('#kitOpen').textContent = '📋 حدّثي جرد المطبخ';
}
$('#kitOpen').addEventListener('click', kitOpen);
$('#kLater').addEventListener('click', () => {
  if (kd) kitSave();
  $('#kit').hidden = true;
  toast('اتحفظ لحد هنا، كمّلي وقت ما تحبي');
});
$('#kit').addEventListener('click', e => {
  if (e.target.id === 'kit') {
    if (kd) kitSave();
    $('#kit').hidden = true;
    return;
  }
  const k = e.target.closest('[data-kk]');
  if (k) {
    const v = k.dataset.kk,
      i = kd.sel.indexOf(v);
    i < 0 ? kd.sel.push(v) : kd.sel.splice(i, 1);
    k.setAttribute('aria-pressed', i < 0);
    kitSave();
    const c = KST[kd.step],
      on = kitList()[c].filter(it => kd.sel.includes(it.key)).length;
    $('#kStep').textContent = AD(kd.step + 1) + ' من ' + AD(KST.length) + (on ? '، علّمتي على ' + AD(on) : '');
    const nb = $('#kNav [data-kgo="1"]');
    if (nb && !kd.ret) nb.textContent = on ? 'التالي' : 'مفيش حاجة هنا، التالي';
    return;
  }
  const m = e.target.closest('[data-kmore]');
  if (m) {
    kd.more.push(m.dataset.kmore);
    kitDraw();
    return;
  }
  const g = e.target.closest('[data-kgo]');
  if (g) {
    if (kd.ret && +g.dataset.kgo === 1) {
      kd.step = KST.length;
      kd.ret = 0;
    } else kd.step = Math.max(0, kd.step + +g.dataset.kgo);
    kitSave();
    kitDraw();
    return;
  }
  const j = e.target.closest('[data-kjump]');
  if (j) {
    kd.step = +j.dataset.kjump;
    kd.ret = 1;
    kitDraw();
    return;
  }
  if (e.target.id === 'kDone') {
    kitApply();
    kd = null;
    $('#kBody').innerHTML =
      '<div class="done"><span class="big">🧺</span>الجرد اتحفظ يا ' +
      esc(CHEF()) +
      '. من هنا ورايح هقترح من اللي عندك.</div>';
    $('#kStep').textContent = '';
    $('#kT').textContent = 'تمام كده';
    $('#kNav').innerHTML =
      '<button class="btn ghost" id="kClose">تمام</button><button class="btn" id="kSuggest">اقترحيلي من اللي عندي</button>';
    if (!RM) burstAt($('#kBody .big'), 40, true);
    return;
  }
  if (e.target.id === 'kClose') {
    $('#kit').hidden = true;
    return;
  }
  if (e.target.id === 'kSuggest') {
    $('#kit').hidden = true;
    show('ask');
    if (ans.meal === 'sw' || ans.meal === 'dr') {
      ans.meal = new Date().getHours() < 12 ? 'f' : 'g';
      $$('#mealChips .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === ans.meal));
      adaptAsk();
    }
    kitPrefill(true);
    $('#go').click();
  }
});
