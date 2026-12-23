let sugAll = false;
function suggest() {
  const q = norm($('#q').value || '');
  if (!q) {
    $('#sug').innerHTML = '';
    return;
  }
  const words = q.split(' ').filter(Boolean),
    hit = s => {
      const n = norm(s);
      return words.every(w => n.includes(w));
    };
  const rk = s => {
    const n = ' ' + norm(s) + ' ';
    return n.startsWith(' ' + q + ' ')
      ? 0
      : n.includes(' ' + q + ' ')
        ? 1
        : n.startsWith(' ' + q)
          ? 2
          : n.includes(' ' + q)
            ? 3
            : 4;
  };
  const srt = a =>
    a
      .map((x, i) => [rk(x.n), i, x])
      .sort((x, y) => x[0] - y[0] || x[1] - y[1])
      .map(x => x[2]);
  const all = BASE.concat(custom),
    lim = sugAll ? 999 : 8;
  const ds0 = srt(all.filter(d => hit(d.n))),
    ss0 = srt(SW.filter(s => hit(s.n))),
    dd0 = srt(DR.filter(s => hit(s.n)));
  const ds = ds0.slice(0, lim),
    ss = ss0.slice(0, sugAll ? 999 : 3),
    dd = dd0.slice(0, sugAll ? 999 : 3),
    more = ds0.length + ss0.length + dd0.length - ds.length - ss.length - dd.length;
  const by =
    ds.length + ss.length + dd.length
      ? []
      : all.filter(d => words.every(w => norm(d.ing.join(' ')).includes(w))).slice(0, 5);
  const li = (k, v, n, sm) =>
    `<li><button class="nm lnk" data-${k}="${esc(v)}">${esc(n)}<span class="sm">${sm}</span></button></li>`;
  let html =
    ds
      .map(d =>
        li(
          'open',
          d.id,
          d.n,
          TIME[d.t] +
            (banned(d) ? ' · من الحاجات اللي مش بتحبوها' : hidden.includes(d.id) ? ' · شيلتيها من الاقتراحات' : ''),
        ),
      )
      .join('') +
    ss.map(s => li('opensw', s.n, s.n, 'حلو · ' + TIME[s.t])).join('') +
    dd.map(s => li('opendr', s.n, s.n, 'مشروب · ' + TIME[s.t])).join('');
  if (by.length)
    html =
      '<li><span class="nm sm">مالقيتش أكلة بالاسم ده، بس دي أكلات فيها «' +
      esc($('#q').value.trim()) +
      '»:</span></li>' +
      by.map(d => li('open', d.id, d.n, TIME[d.t])).join('');
  if (more > 0 && !by.length)
    html += `<li><button class="nm lnk" id="sugAll">اعرضي الكل (كمان ${AD(more)})</button></li>`;
  if (!html)
    html =
      '<li><span class="nm">الأكلة دي مش في القاموس لسه. تقدري تضيفيها من تاب القاموس ← «ضيفي أكلة مش موجودة».</span></li>';
  $('#sug').innerHTML = html;
}
$('#q').addEventListener('input', () => {
  sugAll = false;
  suggest();
});
$('#q').addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const b = $('#sug [data-open],#sug [data-opensw],#sug [data-opendr]');
  if (b) {
    $('#q').blur();
    b.click();
  }
});
document.addEventListener('click', e => {
  if (e.target.id === 'sugAll') {
    sugAll = true;
    suggest();
  }
});
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]');
  if (o) {
    const d = BASE.concat(custom).find(x => x.id === o.dataset.open);
    if (d) {
      openDish(d);
      $('#sug').innerHTML = '';
      $('#q').value = '';
    }
    return;
  }
  const s = e.target.closest('[data-opensw]');
  if (s) {
    const x = SW.find(y => y.n === s.dataset.opensw);
    if (x) {
      show('ask');
      showSweet($('#result'), x);
      $('#sug').innerHTML = '';
      $('#q').value = '';
    }
    return;
  }
  const k = e.target.closest('[data-opendr]');
  if (k) {
    const x = DR.find(y => y.n === k.dataset.opendr);
    if (x) {
      show('ask');
      showDrink($('#result'), x);
      $('#sug').innerHTML = '';
      $('#q').value = '';
    }
  }
});
