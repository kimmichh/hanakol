function save() {
  store('state', {
    day: today(),
    tab: curTab,
    ans,
    res: $('#result').hidden ? null : $('#result').dataset.id || (ans.mood === 'd' ? 'd' : null),
    wres: $('#wres').hidden ? null : $('#wres').dataset.id,
    wl: wList.map(d => d.id),
    shown,
    missing,
    vote: $('#result').hidden || !$('#result .vote') ? [] : vote,
    rctx: $('#result').dataset.ctx || '',
  });
}
function restore() {
  restoreFeast();
  const S = load('state', null);
  if (!S) return;
  if (S.day === today()) {
    Object.assign(ans, S.ans || {});
    setShown(SA(S.shown || []));
    if (isObj(S.missing))
      for (const k in S.missing) if (Array.isArray(S.missing[k])) missing[k] = S.missing[k].filter(Number.isInteger);
    for (const g of ['meal', 'time', 'mood'])
      $$(`[data-g=${g}] .chip`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === ans[g]));
    $$('#haveChips .chip').forEach(b => b.setAttribute('aria-pressed', (ans.have || []).includes(b.dataset.v)));
    if (S.res === 'd') {
      window.__rs = 1;
      $('#go').click();
      window.__rs = 0;
    } else if (S.res && byId(S.res)) {
      const r = $('#result');
      if (S.rctx === 'open' && !byId(S.res).kind) {
        openDish(byId(S.res), 1);
      } else {
        r.hidden = false;
        r.dataset.id = S.res;
        r.innerHTML = dishHTML(byId(S.res), 'ask');
      }
    }
    const votes = SA(S.vote || [])
      .map(byId)
      .filter(Boolean);
    if (!S.res && votes.length) showVote(votes);
    if (Array.isArray(S.wl)) {
      const wl = S.wl.map(byId).filter(Boolean);
      if (wl.length) drawWheel(wl);
    }
    if (S.wres && byId(S.wres) && wList.some(d => d.id === S.wres)) {
      const r = $('#wres');
      r.hidden = false;
      r.dataset.id = S.wres;
      r.innerHTML = dishHTML(byId(S.wres), 'spin');
    }
  }
  if (S.tab && document.getElementById('v-' + S.tab)) show(S.tab);
}
document.addEventListener('click', () => setTimeout(save, 0));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) save();
});
