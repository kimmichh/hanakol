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
  // what she typed in herself belongs to no section
  const own = $$('#wrList [data-own] input')
    .map(i => i.value.trim())
    .filter(Boolean);
  const buy = buyLines(
    (own.length ? out.slice(0, -own.length) : out).concat(OTHER + ':', ...own.map(x => '- ' + x)).join('\n'),
  );
  $('#wrRemGo').href = remindLink(buy);
  $('#wrRem').hidden = !(SHORTCUT.link && DEVICE.os === 'ios' && !DEVICE.inApp && buy.length);
  if (!first) {
    try {
      localStorage.setItem('hnakl_wr', JSON.stringify({ k: wrOrig, v: t }));
    } catch (_) {}
  }
}
function wrRow(v, own) {
  return `<div class="wr"${own ? ' data-own' : ''}><input type="text" value="${esc(v)}" aria-label="الحاجة والكمية"><button class="x" data-wrx aria-label="امسحي">×</button></div>`;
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
    remHelp(false);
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
  $('#wrList').insertAdjacentHTML('beforeend', wrRow('', true));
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
// Sending to iPhone Reminders. The page cannot tell whether the shortcut is there, so the first time it asks.
// Kept on this phone only: a backup opened on another phone has no shortcut yet.
const REM = 'hnakl_rem';
function remHelp(on) {
  $('#wrRemBox').hidden = !on;
  $('#wrRemHow').setAttribute('aria-expanded', on);
}
function remReady() {
  try {
    return localStorage.getItem(REM) === '1';
  } catch (_) {
    return false;
  }
}
$('#wrRemAdd').href = SHORTCUT.link;
$('#wrRemHow').addEventListener('click', () => remHelp($('#wrRemBox').hidden));
$('#wrRemOk').addEventListener('click', () => {
  try {
    localStorage.setItem(REM, '1');
  } catch (_) {}
  remHelp(false);
  toast('تمام، دوسي «نزّليها في الريمايندرز»');
});
$('#wrRemGo').addEventListener('click', e => {
  if (remReady()) return;
  e.preventDefault();
  remHelp(true);
});
