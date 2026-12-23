function renderLog() {
  const G = new Map();
  hist
    .slice()
    .reverse()
    .forEach(x => {
      const d = byId0(x.id);
      if (!d) return;
      const g = G.get(x.id);
      if (g) g.n++;
      else G.set(x.id, { d, x, n: 1 });
    });
  const L = [...G.values()].slice(0, 15);
  $('#log').innerHTML = L.length
    ? L.map(
        o =>
          `<li>${dishArt(o.d, 'mini')}<span class="nm">${esc(o.d.n)}<span class="sm">${ago(o.x.d)}${o.n > 1 ? ' · اتطبخت ' + AD(o.n) + ' مرات' : ''}${!dishes.includes(o.d) && !o.d.kind ? ' · مش بتطلع في الاقتراحات' : ''}</span>${rateBtns(o.d.id, 'rate-sm')}</span><button class="btn ghost redo" data-redo="${esc(o.d.id)}">نعيدها</button><button class="x" data-unlog="${esc(o.d.id)}" aria-label="شيلي ${esc(o.d.n)} من السجل">×</button></li>`,
      ).join('')
    : nothingYet(
        'لسه مافيش. لما تدوسي «بطبخها دلوقتي» وبعدين «خلصت»، الأكلة هتتسجل هنا.',
        '<button class="btn ghost" id="logGo">يلا نختار أكلة</button>',
      );
  if (curTab === 'mine') renderMemory();
}
$('#log').addEventListener('click', e => {
  if (e.target.id === 'logGo') {
    show('ask');
    return;
  }
  const u = e.target.closest('[data-unlog]');
  if (u) {
    const id = u.dataset.unlog,
      old = hist.slice();
    setHist(hist.filter(h => h.id !== id));
    renderLog();
    greet();
    const t = $('#toast');
    t.innerHTML =
      'اتشالت من السجل. <button id="unlogUndo" style="pointer-events:auto;font:inherit;font-weight:700;color:inherit;background:rgba(255,255,255,.18);border:0;border-radius:999px;padding:8px 16px;min-height:44px">رجّعيها</button>';
    t.style.pointerEvents = 'auto';
    t.classList.add('show');
    t._undo = Date.now() + 4000;
    clearTimeout(t._t);
    t._t = setTimeout(() => {
      t.classList.remove('show');
      t.style.pointerEvents = 'none';
      t._undo = 0;
    }, 4000);
    t._hist = old;
    return;
  }
  const b = e.target.closest('[data-redo]');
  if (!b) return;
  const d = byId0(b.dataset.redo);
  if (!d) return;
  show('ask');
  const r = $('#result');
  r.hidden = false;
  r.dataset.id = d.id;
  r.innerHTML = dishHTML(d, 'ask');
  r.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
});
