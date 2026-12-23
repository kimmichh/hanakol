// review WhatsApp lists before sending
let wrBase = '',
  wrOrig = '';
function wrHref(first) {
  const out = [...$('#wrList').children]
      .map(c =>
        c.classList.contains('wrh')
          ? '\n' + c.textContent
          : c.querySelector('input').value.trim()
            ? '- ' + c.querySelector('input').value.trim()
            : null,
      )
      .filter(x => x != null),
    t = out.join('\n').trim();
  $('#wrSend').href = wrBase + encodeURIComponent(t);
  if (!first) {
    try {
      localStorage.setItem('hnakl_wr', JSON.stringify({ k: wrOrig, v: t }));
    } catch (_) {}
  }
}
function wrRow(v) {
  return `<div class="wr"><input type="text" value="${esc(v)}" aria-label="الحاجة والكمية"><button class="x" data-wrx aria-label="امسحي">×</button></div>`;
}
document.addEventListener(
  'click',
  e => {
    const a = e.target.closest('a.wa');
    if (!a || !/الناقص|المشتريات|المنيو/.test(a.textContent) || !a.href.includes('text=')) return;
    const txt = decodeURIComponent(a.href.split('text=')[1] || ''),
      ls = txt.split('\n');
    if (!ls.some(l => l.startsWith('- '))) return;
    e.preventDefault();
    wrBase = a.href.split('text=')[0] + 'text=';
    let src = ls;
    try {
      const D = JSON.parse(localStorage.getItem('hnakl_wr') || 'null');
      if (D && D.k === txt && typeof D.v === 'string') src = D.v.split('\n');
    } catch (_) {}
    wrOrig = txt;
    $('#wrList').innerHTML = src
      .filter(l => l.trim())
      .map(l => (l.startsWith('- ') ? wrRow(l.slice(2)) : `<p class="f wrh">${esc(l)}</p>`))
      .join('');
    $('#waRev').hidden = false;
    wrHref(1);
  },
  true,
);
$('#wrList').addEventListener('input', wrHref);
$('#wrList').addEventListener('click', e => {
  const x = e.target.closest('[data-wrx]');
  if (x) {
    x.closest('.wr').remove();
    wrHref();
  }
});
$('#wrAdd').addEventListener('click', () => {
  $('#wrList').insertAdjacentHTML('beforeend', wrRow(''));
  const ins = $$('#wrList input');
  ins[ins.length - 1].focus();
});
$('#wrBack').addEventListener('click', () => ($('#waRev').hidden = true));
$('#wrSend').addEventListener('click', () => {
  try {
    localStorage.removeItem('hnakl_wr');
  } catch (_) {}
  setTimeout(() => ($('#waRev').hidden = true), 300);
});
