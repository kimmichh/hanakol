document.addEventListener(
  'click',
  e => {
    const hf = e.target.closest('.heart');
    if (hf && !RM) {
      setTimeout(() => {
        const id = hf.dataset.fav,
          n = id && document.querySelector(`.heart[data-fav="${CSS.escape(id)}"]`);
        if (n) {
          n.classList.add('hpop');
          if (n.getAttribute('aria-pressed') === 'true') burstAt(n, 8);
        }
      }, 0);
    }
  },
  true,
);
document.addEventListener('click', e => {
  if (e.target.id === 'again') {
    bump('chg');
    const r = $('#result');
    toss(r, tossDir(r), () => nextMain(true));
    return;
  }
  const pp = e.target.closest('[data-ppl]');
  if (pp) {
    prefs.ppl = +pp.dataset.ppl;
    store('prefs', prefs);
    if (week && !$('#wkShopCard').hidden) renderShop();
    if (curTab === 'ramadan') renderRamShop();
    const box = pp.closest('.dish'),
      d = byId0(box.dataset.id);
    if (d) {
      box.innerHTML = boxHTML(box, d);
    }
    $('#sPpl').value = prefs.ppl;
    return;
  }
  const ms = e.target.closest('[data-miss]');
  if (ms) {
    const box = ms.closest('.dish'),
      id = box.dataset.id,
      i = +ms.dataset.miss,
      a = (missing[id] = missing[id] || []);
    const k = a.indexOf(i);
    k < 0 ? a.push(i) : a.splice(k, 1);
    const d = byId0(id);
    if (d) box.innerHTML = boxHTML(box, d);
    return;
  }
  const fb = e.target.closest('[data-fav]');
  if (fb) {
    const id = fb.dataset.fav,
      k = fav.indexOf(id);
    k < 0 ? fav.push(id) : fav.splice(k, 1);
    store('fav', fav);
    const box = fb.closest('.dish');
    if (box) {
      const d = byId0(id);
      if (d) box.innerHTML = boxHTML(box, d);
    }
    renderMine();
    toast(k < 0 ? 'اتضافت للمفضلة' : 'اتشالت من المفضلة');
    return;
  }
  const ck = e.target.closest('[data-cook]');
  if (ck) {
    const id = ck.dataset.cook;
    if (cooking && cooking.id === id) {
      show('ask');
      $('#cookCard').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    if (cooking && cooking.id !== id && ck._sure !== 1) {
      const od = byId0(cooking.id);
      ck._sure = 1;
      ck.dataset.t0 = ck.textContent;
      ck.textContent = 'بدّلي الطبخة؟ دوسي تاني';
      toast('إنتي لسه بتطبخي ' + (od ? od.n : 'أكلة تانية') + '. لو دوستي تاني هتتبدل');
      setTimeout(() => {
        if (ck.isConnected && ck._sure === 1) {
          ck._sure = 0;
          ck.textContent = ck.dataset.t0;
        }
      }, 4000);
      return;
    }
    bump('ok');
    const sh = startCooking(id);
    renderCook();
    ['result', 'wres', 'wkDish', 'ramDish'].forEach(x => {
      const b = $('#' + x),
        d = b && b.dataset.id && byId0(b.dataset.id);
      if (!d || b.hidden) return;
      if (b.id === 'wkDish' || b.id === 'ramDish') {
        const k = b.querySelector('[data-cook]');
        if (k) k.outerHTML = '<button class="btn" disabled>بتطبخيها دلوقتي، فوق ↑</button>';
      } else b.innerHTML = boxHTML(b, d);
    });
    if (sh.length) setTimeout(() => toast('علّمت على اللي المخزن مش مكفّيه، شوفيه في المكونات'), 2400);
    show('ask');
    toast(
      pickOne([
        'يلا بينا يا ' + CHEF() + '، الأكلة متثبتة فوق',
        'على بركة الله يا ' + CHEF() + '، أنا معاكي خطوة بخطوة',
        'ريحتها هتملى البيت يا ' + CHEF(),
      ]),
    );
    return;
  }
  const cm = e.target.closest('[data-cmiss]');
  if (cm && cooking) {
    toggleCooking('miss', +cm.dataset.cmiss);
    renderCook();
    return;
  }
  const cs = e.target.closest('[data-cstep]');
  if (cs && cooking) {
    const i = +cs.dataset.cstep;
    if (toggleCooking('steps', i)) $('#cookCard')._tick = i;
    renderCook();
    return;
  }
  const cp = e.target.closest('[data-cppl]');
  if (cp && cooking) {
    setCookingPeople(+cp.dataset.cppl);
    renderCook();
    return;
  }
  if (e.target.id === 'cStopOld' && cooking) {
    cancelCooking();
    renderCook();
    toast('اتلغت، ومخصمتش حاجة');
    return;
  }
  if ((e.target.id === 'cDone' || e.target.id === 'cDoneOld') && cooking) {
    const d = byId0(cooking.id),
      old = e.target.id === 'cDoneOld',
      t = old ? cooking.at : today();
    const nst = d ? (d.st || []).filter(Boolean).length : 0,
      ndn = cooking.steps.filter(i => i < nst).length,
      bt = e.target;
    if (!old && nst && ndn < nst / 2 && bt._sure !== 1) {
      bt._sure = 1;
      bt.textContent = 'خلصتيها فعلًا؟ دوسي تاني';
      setTimeout(() => {
        if (bt.isConnected) {
          bt._sure = 0;
          bt.textContent = 'خلصت';
        }
      }, 4000);
      return;
    }
    countDish('cooked', cooking.id);
    const lowK = finishCooking(t);
    greet();
    renderPantry();
    $('#toast').classList.remove('show');
    setTimeout(() => {
      $('#cookCard').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
      setTimeout(() => burstAt($('#cookCard .done'), 60, true), RM ? 0 : 380);
    }, 0);
    $('#cookCard')._pct = null;
    $('#cookCard').innerHTML =
      `<div class="done">${d ? `<div class="plate">${dishArt(d)}</div>` : ''}${esc(pickOne(['تسلم إيدك يا ' + CHEF() + '، بالهنا والشفا.', 'عاش يا ' + CHEF() + '! أكلة كمان تتسجل باسمك.', 'بالهنا والشفا يا ' + CHEF() + '، تعبك باين في كل لقمة.']))} مش هقترحها تاني الأسبوع ده.</div><div class="low-ask rate-ask">عجبتكم؟${rateBtns(d ? d.id : '')}</div>` +
      (lowK.length
        ? `<div class="low-ask">${joinAr(lowK.map(k => STAP.find(t => t.k === k).lb))} ${lowK.length > 1 ? 'قربوا يخلصوا' : 'قرب يخلص'}. أضيف${lowK.length > 1 ? 'هم' : 'ه'} للمشتريات؟<br><button class="btn sage" data-pshop="${lowK.join(',')}">أيوه، ضيفي</button></div>`
        : '') +
      (d
        ? `<div class="row"><button class="btn sage" data-mem="${esc(d.id)}">📷 صورة أو ملحوظة للذكرى</button></div>`
        : '') +
      '<div class="row"><button class="btn ghost" id="cClose">تمام</button><button class="btn ghost" id="cUndo">تراجعي، لسه مخلصتش</button></div>';
    serve($('#cookCard'));
    signGlad(6000);
    ['result', 'wres'].forEach(x => {
      const b = $('#' + x),
        dd = b.dataset.id && byId0(b.dataset.id);
      if (dd && !b.hidden) b.innerHTML = boxHTML(b, dd);
    });
    return;
  }
  if (e.target.id === 'cClose') {
    $('#cookCard').hidden = true;
    return;
  }
  if (e.target.id === 'cUndo' && lastDone) {
    undoCooking();
    renderPantry();
    $('#cookCard')._pct = null;
    renderCook();
    renderLog();
    greet();
    ['result', 'wres'].forEach(x => {
      const b = $('#' + x),
        dd = b.dataset.id && byId0(b.dataset.id);
      if (dd && !b.hidden) b.innerHTML = boxHTML(b, dd);
    });
    toast('رجّعتها زي ما كانت، كمّلي على راحتك');
    return;
  }
  if (e.target.id === 'cStop' && cooking) {
    const sb = e.target;
    if (sb._sure !== 1) {
      sb._sure = 1;
      sb.textContent = 'متأكدة؟ دوسي تاني';
      setTimeout(() => {
        if (sb.isConnected) {
          sb._sure = 0;
          sb.textContent = 'لغيت';
        }
      }, 4000);
      return;
    }
    cancelCooking();
    renderCook();
    ['result', 'wres'].forEach(x => {
      const b = $('#' + x),
        dd = b.dataset.id && byId0(b.dataset.id);
      if (dd && !b.hidden) b.innerHTML = boxHTML(b, dd);
    });
    toast('اتلغت، ومخصمتش حاجة');
    return;
  }
});
function renderCook() {
  drawScene();
  stayAwake();
  const c = $('#cookCard'),
    d = cooking && byId0(cooking.id);
  if (!d) {
    c.hidden = true;
    return;
  }
  c.hidden = false;
  c.dataset.id = '';
  const L = ingOf(d, cooking.ppl),
    st = (d.st || []).filter(Boolean),
    dn = cooking.steps.filter(i => i < st.length).length,
    ms = cooking.miss.filter(i => i < L.length);
  const pct = st.length ? Math.round((100 * dn) / st.length) : 0,
    p0 = c._pct == null ? pct : c._pct;
  c._pct = pct;
  c.innerHTML = `<div class="chead"><svg class="cpot" viewBox="0 0 120 96" aria-hidden="true"><g class="steam"><path d="M48 30c-6-8 6-12 0-22"/><path d="M60 28c-6-8 6-12 0-22"/><path d="M72 30c-6-8 6-12 0-22"/></g><g class="bub"><circle cx="48" cy="42" r="3"/><circle cx="61" cy="41" r="2.4"/><circle cx="73" cy="42" r="3.2"/></g><g class="fl"><path d="M44 95c-5-5 0-9-1-15 6 4 8 10 1 15z"/><path d="M60 95c-6-6 0-11-1-18 7 5 9 12 1 18z"/><path d="M76 95c-5-5 0-9-1-15 6 4 8 10 1 15z"/></g><path d="M24 44h72v24c0 9-7 15-16 15H40c-9 0-16-6-16-15z" fill="var(--acc)"/><path d="M20 44h80" stroke="var(--rose)" stroke-width="6" stroke-linecap="round"/><rect x="14" y="50" width="10" height="6" rx="3" fill="var(--soft)"/><rect x="96" y="50" width="10" height="6" rx="3" fill="var(--soft)"/><g transform="translate(-5 -8) scale(.5)">${st.length && dn === st.length ? FACES.happy : FACES.cooking}</g></svg><div>${cooking.at !== today() ? `<p class="hint">الطبخة دي بدأت ${ago(cooking.at)}. خلصتيها؟ <button class="lnk" id="cDoneOld">أيوه، خلصتها</button> · <button class="lnk" id="cStopOld">لأ، الغيها</button></p>` : ''}<p class="why">بتطبخي دلوقتي${st.length ? '، خلصتي ' + AD(pct) + '٪' : ''}</p><div class="cprog"><i style="width:${p0}%"></i></div></div></div><div class="ttl"><h2>${esc(d.n)}</h2>${cookArt(d, pct / 100)}</div>
  <div class="chips ppl">${[1, 2, 3, 4, 5, 6, 8, 10].map(n => `<button class="chip" data-cppl="${n}" aria-pressed="${n === cooking.ppl}">${NP(n)}</button>`).join('')}</div>
  ${
    L.length && L[0]
      ? `<h3>المكونات</h3><p class="hint">علّمي على اللي ناقص.</p><div class="chips ing">${L.map((x, i) => `<button class="chip" data-cmiss="${i}" aria-pressed="${ms.includes(i)}">${esc(x)}</button>`).join('')}</div>
  ${ms.length ? `<a class="wa list" href="https://wa.me/${PH()}?text=${encodeURIComponent('ناقصني عشان ' + d.n + ':\n' + ms.map(i => '- ' + L[i]).join('\n'))}" target="_blank" rel="noopener">ابعتي الناقص على واتساب (${ms.length.toLocaleString('ar-EG')})</a>` : ''}`
      : ''
  }
  ${st.length ? `<h3>الخطوات <small class="hint">${dn.toLocaleString('ar-EG')} من ${st.length.toLocaleString('ar-EG')}${dn === st.length ? ' · خلصتي كل الخطوات يا ' + esc(CHEF()) + '، دوسي «خلصت»' : dn && dn === st.length - 1 ? ' · فاضل خطوة واحدة' : ''}</small></h3>${st.map((x, i) => `<button class="cstep" data-cstep="${i}" aria-pressed="${cooking.steps.includes(i)}"><span class="bx">${cooking.steps.includes(i) ? CHECK : ''}</span><span>${esc(SS(x, cooking.ppl || 4))}</span></button>${cooking.steps.includes(i) ? '' : `<div class="tms">${timersHTML(i, x)}</div>`}`).join('')}${timerNote()}` : ''}
  ${tipsHTML(d)}
  <div class="row"><button class="btn sage${st.length && dn === st.length ? ' pulse' : ''}" id="cDone">خلصت</button><button class="btn ghost" id="cStop">لغيت</button></div>`;
  requestAnimationFrame(() => {
    const b = c.querySelector('.cprog i');
    if (b) b.style.width = pct + '%';
  });
  if (c._tick != null) {
    const el = c.querySelector(`[data-cstep="${c._tick}"]`);
    c._tick = null;
    if (el) {
      el.classList.add('tpop');
      burstAt(el.querySelector('.bx'), 10);
    }
    if (st.length && dn === st.length) {
      burstAt(c.querySelector('#cDone'), 40, true);
      toast(pickOne(['كل الخطوات خلصت، عاش يا ' + CHEF() + '!', 'برافو يا ' + CHEF() + '، فاضل تدوسي «خلصت»']));
    }
  }
}
