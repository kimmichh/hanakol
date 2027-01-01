// A dish the user wrote: the programme has no say in it.
const own = id => !id || id[0] === 'u';
const rateBtns = (id, cls) =>
  `<div class="chips ${cls || ''}">${RATES.map(([v, l]) => `<button class="chip" data-rate="${v}" data-rid="${esc(id)}" aria-pressed="${rate[id] === v}">${l}</button>`).join('')}</div>`;
function tipsHTML(d) {
  const t = tipsOf(d);
  if (!t.length) return '';
  return `<details class="tips"><summary class="tbtn">💡 نصايح للأكلة دي (${t.length.toLocaleString('ar-EG')})</summary><dl>${t.map(x => `<dt>${esc(x.q)}</dt><dd>${esc(x.a)}</dd>`).join('')}</dl></details>`;
}
function dishHTML(d, ctx) {
  const tags = (
    d.kind
      ? [TIME[d.t] + (d.ch ? ' + تلاجة ' + AD(d.ch) + ' ساعات' : ''), d.kind === 'sw' ? 'حلو' : 'مشروب']
      : [TIME[d.t], MOOD[d.m]].concat(
          (d.ml || '')
            .split('')
            .map(x => MEAL[x])
            .filter(Boolean),
        )
  )
    .map(t => `<span class="tag">${t}</span>`)
    .join('');
  const mis = missing[d.id] || [],
    fv = fav.includes(d.id);
  return `<p class="why">${d.kind ? (d.kind === 'sw' ? 'حاجة حلوة تفرّح' : 'مشروب يروّق') : ctx === 'ask' ? esc(why(d)) : ctx === 'spin' ? 'العجلة اختارت يا ' + esc(CHEF()) : 'العجلة اختارت'}</p><div class="plate">${dishArt(d)}${ctx === 'ask' ? '<button class="x swap" data-swap aria-label="غيّري الاقتراح">↻</button>' : ''}</div><div class="ttl"><h2>${esc(d.n)}</h2><button class="heart" data-fav="${esc(d.id)}" aria-pressed="${fv}" aria-label="${fv ? 'شيليها من المفضلة' : 'ضيفيها للمفضلة'}"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button></div><div class="meta">${tags}</div>
  ${d.kind ? '' : `<p class="amt"><b>يمشي معاها:</b> ${esc(pair(d))}</p>`}${isRam() && ctx === 'ask' && ans.meal === 'g' && !d.kind ? ramTable() : ''}
  <h3>${d.kind === 'dr' ? 'بنعمل لـ' : 'بنطبخ لـ'}</h3><div class="chips ppl">${[1, 2, 3, 4, 5, 6, 8, 10].map(n => `<button class="chip" data-ppl="${n}" aria-pressed="${n === prefs.ppl}">${NP(n)}</button>`).join('')}</div>
  ${!d.q && !(d.ing.length && d.ing[0]) && amounts(d, prefs.ppl).length ? `<p class="amt"><b>تقريبًا:</b> ${amounts(d, prefs.ppl).map(esc).join('، ')}</p>` : ''}
  ${
    d.ing.length && d.ing[0]
      ? `<h3>هتحتاجي${d.q || (d.id && d.id[0] === 'u') ? ' لـ' + NP(prefs.ppl || 4) : ''}</h3><p class="hint">دوسي على اللي مش عندك، وابعتيه على واتساب.</p><div class="chips ing">${ingOf(
          d,
        )
          .map((x, i) => `<button class="chip" data-miss="${i}" aria-pressed="${mis.includes(i)}">${esc(x)}</button>`)
          .join('')}</div>
  ${mis.length ? `<a class="wa list" href="${waMiss(d)}" target="_blank" rel="noopener">ابعتي الناقص على واتساب (${mis.length.toLocaleString('ar-EG')})</a>` : ''}`
      : ''
  }
  ${d.st.length && d.st[0] ? `<h3>الخطوات</h3><ol>${d.st.map(x => `<li>${esc(SS(x, prefs.ppl || 4))}</li>`).join('')}</ol>` : ''}${tipsHTML(d)}${notes[d.id] ? `<p class="amt"><b>ملحوظتك:</b> ${esc(notes[d.id])}</p>` : ''}
  <div class="row">${cooking && cooking.id === d.id ? '<button class="btn" disabled>بتطبخيها دلوقتي، فوق ↑</button>' : `<button class="btn" data-cook="${esc(d.id)}">بطبخها دلوقتي</button>`}${ctx === 'ask' ? (d.kind === 'sw' ? '<button class="btn ghost" id="againSw">لأ، حاجة حلوة تانية</button>' : d.kind === 'dr' ? '<button class="btn ghost" id="againDr">لأ، مشروب تاني</button>' : '<button class="btn ghost" id="again">لأ، غيرها</button>') : ctx === 'spin' ? '<button class="btn ghost" id="spinAgain">لفّي تاني</button>' : ''}</div>
  <a class="wa" data-share="${esc(d.id)}" href="${waLink(d)}" target="_blank" rel="noopener">خدي رأي حد على واتساب</a>${PH() ? '' : '<p class="hint">لو حطيتي رقم من الإعدادات ⚙︎، الرسايل هتروح له على طول.</p>'}${own(d.id) ? '' : `<button class="btn ghost fbbtn" data-fb="${esc(d.id)}">رأيك في الوصفة أو تعديل عليها</button>`}`;
}
// One table a visit: picking again on every tap looked like the app changing its mind.
let ramPicks = null;
function ramTable() {
  ramPicks = ramPicks || [RAM_LIST.s, JUICES, [...RAM_SYRUP, ...RAM_MILK]].map(rnd);
  return `<p class="amt"><b>سفرة الفطار:</b> تمر ولبن، ${esc(ramPicks[0])}، ${esc(ramPicks[1])}، وبعد التراويح ${esc(ramPicks[2])}</p>`;
}
function boxHTML(b, d) {
  const lb = b.dataset.lbl || (b.dataset.ctx === 'open' ? 'زي ما طلبتي' : '');
  const h = dishHTML(d, b.id === 'wres' ? 'spin' : b.id === 'result' && b.dataset.ctx !== 'open' ? 'ask' : 'wheel');
  return lb ? h.replace('العجلة اختارت', esc(lb)) : h;
}
function openDish(d, q) {
  show('ask');
  const r = $('#result');
  r.hidden = false;
  r.dataset.id = d.id;
  r.dataset.ctx = 'open';
  r.innerHTML = dishHTML(d, 'wheel').replace('العجلة اختارت', 'زي ما طلبتي');
  if (!q) serve(r);
  if (!q) r.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
}
