// Getting out of TikTok's or Facebook's browser, and putting the app on the home screen.
const DEVICE = deviceOf(navigator.userAgent, navigator.maxTouchPoints),
  HERE = location.origin + location.pathname,
  installed = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
// these phones can also send a list to Reminders; the green buttons say so
if (DEVICE.os === 'ios' && !DEVICE.inApp) document.documentElement.dataset.reminders = '';
const ICON = {
  share: '<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>',
  dots: '<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="4"/>',
  row: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="4"/>',
  plus: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',
  done: '<path d="M5 13l4 4L19 7"/>',
};
const how = list =>
  list
    .map(([i, t]) => `<li><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[i]}</svg><span>${t}</span></li>`)
    .join('');
const HOW = {
  android: how([
    ['dots', 'افتحي الصفحة في كروم، ودوسي على النقط التلاتة فوق.'],
    [
      'plus',
      'اختاري «إضافة إلى الشاشة الرئيسية»، أو «تثبيت التطبيق».<small dir="ltr">Add to Home screen / Install app</small>',
    ],
    ['done', 'دوسي «تثبيت» أو «إضافة»، وهتلاقي الأيقونة وسط تطبيقاتك.'],
  ]),
  ios: how([
    ['share', 'افتحي الصفحة في سفاري، ودوسي على زرار المشاركة. لو مش باين، دوسي على النقط التلاتة الأول.'],
    ['plus', 'انزلي في القايمة واختاري «إضافة إلى الشاشة الرئيسية».<small dir="ltr">Add to Home Screen</small>'],
    ['done', 'دوسي «إضافة» فوق، وهتلاقي الأيقونة وسط تطبيقاتك.'],
  ]),
};
let askInstall = null; // Android's own install question, when the browser offers it
function showHow(os) {
  $$('#insOs .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.os === os));
  $('#insSteps').innerHTML = HOW[os];
  $('#insNow').hidden = !(askInstall && os === 'android');
  $('#insNote').hidden = os !== 'ios';
}
function openInstall() {
  showHow(DEVICE.os || 'android');
  $('#ins').hidden = false;
}
// One quiet offer. An iPhone keeps the installed app's data apart from Safari's, so there it comes first thing.
function offerInstall() {
  $('#insCard').hidden =
    !DEVICE.os ||
    !!DEVICE.inApp ||
    installed() ||
    prefs.noInstall === true ||
    !(DEVICE.os === 'ios' || stats.ok || stats.days.length > 1);
}
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  askInstall = e;
  if (!$('#ins').hidden) showHow('android');
});
addEventListener('appinstalled', () => {
  askInstall = null;
  $('#ins').hidden = true;
  $('#insCard').hidden = true;
  toast('اتثبت، وهتلاقيه وسط تطبيقاتك');
});
$('#insOs').addEventListener('click', e => {
  const b = e.target.closest('[data-os]');
  if (!b) return;
  e.stopPropagation();
  showHow(b.dataset.os);
});
$('#insNow').addEventListener('click', () => {
  const ask = askInstall;
  askInstall = null; // the browser lets it be used once
  $('#insNow').hidden = true;
  if (ask) ask.prompt();
});
$('#insClose').addEventListener('click', () => ($('#ins').hidden = true));
$('#insOpen').addEventListener('click', openInstall);
$('#insShow').addEventListener('click', openInstall);
$('#insNo').addEventListener('click', () => {
  setPrefs({ noInstall: true });
  $('#insCard').hidden = true;
});
if (installed()) $('#insOpen').hidden = true;

// ---- inside another app's browser
if (DEVICE.inApp) {
  $('#iaApp').textContent = DEVICE.inApp;
  $('#iaLink').value = HERE;
  $('#iaGo').hidden = DEVICE.os !== 'android';
  if (DEVICE.os === 'android') $('#iaGo').href = intentLink(HERE);
  $('#iaWhere').textContent = DEVICE.os === 'ios' ? 'سفاري' : 'كروم';
}
$('#iaCopy').addEventListener('click', async () => {
  const i = $('#iaLink');
  let ok = false;
  try {
    await navigator.clipboard.writeText(HERE);
    ok = true;
  } catch {
    i.focus();
    i.setSelectionRange(0, i.value.length);
    ok = document.execCommand('copy');
  }
  toast(ok ? 'اتنسخ اللينك' : 'دوسي على اللينك دوسة طويلة وانسخيه');
});
$('#iaStay').addEventListener('click', () => {
  $('#inApp').hidden = true;
  if (!$('#hi').hidden) hiStep(1);
});
offerInstall();
