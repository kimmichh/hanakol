// Anonymous counting: how many visits, and which parts are used. Off until the page names a GoatCounter address.
// Only the fixed words below and the names of the app's own recipes are ever sent. Never a name, a phone number,
// a search, a recipe the user wrote, or anything that ties two visits together.
const COUNT_TO = $('meta[name="hnakl:count"]').content;
const COUNTED = {
  '#hiGo': 'welcome-start',
  '#hiSkip': 'welcome-skip',
  '#hiDone': 'welcome-done',
  '#iaGo, #iaCopy': 'in-app-leave',
  '#iaStay': 'in-app-stay',
  '#insShow, #insOpen': 'install-guide',
  '#go': 'suggest',
  '#again, #againSw, #againDr': 'suggest-again',
  '#wkNew': 'week-plan',
  '#spin': 'wheel-spin',
  '#feastGo': 'feast-menu',
  'a.wa': 'whatsapp',
};
const mayCount = () =>
  !!COUNT_TO && prefs.count !== false && navigator.globalPrivacyControl !== true && navigator.doNotTrack !== '1';
function count(what, visit) {
  if (!mayCount()) return;
  const q = new URLSearchParams({ p: what, t: what, rnd: Math.random().toString(36).slice(2, 8) });
  if (navigator.webdriver) q.set('b', '153');
  if (visit) {
    const from = document.referrer && new URL(document.referrer).hostname,
      tag = /[?&](utm_source=[\w-]{1,30})(?:&|$)/.exec(location.search);
    if (from && from !== location.hostname) q.set('r', 'https://' + from);
    if (tag) q.set('q', '?' + tag[1]);
    q.set('s', innerWidth);
  } else q.set('e', 'true');
  fetch(COUNT_TO + '?' + q, {
    mode: 'no-cors',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    keepalive: true,
  }).catch(() => {});
}
const countDish = (what, id) => {
  const d = [...BASE, ...ALL_SW, ...DR].find(d => d.id === id);
  count(d ? `${what}/${d.n}` : `${what}/own-recipe`);
};
document.addEventListener(
  'click',
  e => {
    const cook = e.target.closest('[data-cook]'),
      tab = e.target.closest('.tab');
    if (cook) countDish('cook', cook.dataset.cook);
    if (tab) count('tab-' + tab.dataset.t);
    for (const [at, what] of Object.entries(COUNTED)) if (e.target.closest(at)) count(what);
  },
  true,
);
addEventListener('appinstalled', () => count('installed'));
$('#countRow').hidden = !COUNT_TO;
$('#sCount').value = prefs.count === false ? 'off' : 'on';
$('#sCount').addEventListener('change', e => {
  setPrefs({ count: e.target.value === 'on' });
  toast('اتحفظ');
});
count(installed() ? 'app' : DEVICE.inApp ? 'in-app-browser' : 'browser', true);
