// While cooking: step timers that count down, and a screen that stays on.
const clock = ms => {
  const s = Math.max(0, Math.ceil(ms / 1000)),
    p = n => String(n).padStart(2, '0'),
    h = Math.floor(s / 3600);
  return ((h ? h + ':' : '') + p(Math.floor(s / 60) % 60) + ':' + p(s % 60)).replace(/\d/g, c => '٠١٢٣٤٥٦٧٨٩'[c]);
};
const lasts = m =>
  m === 60
    ? 'ساعة'
    : m === 120
      ? 'ساعتين'
      : m > 60 && m % 60 === 0
        ? AD(m / 60) + ' ساعات'
        : AD(m) + (m <= 10 ? ' دقايق' : ' دقيقة');
const RING = 2 * Math.PI * 15;
// The buttons under step `i`. A step can have more than one time in it.
function timersHTML(i, text) {
  const run = cooking.timers || [];
  return minutesIn(text)
    .map(m => {
      const t = run.find(x => x.i === i && x.m === m);
      if (!t) return `<button class="chip tm" data-tstart="${i}" data-m="${m}">⏱ شغّلي ${lasts(m)}</button>`;
      const left = t.end - Date.now();
      return `<span class="tmr${left <= 0 ? ' rang' : ''}" data-end="${t.end}" data-m="${m}"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle class="go" cx="18" cy="18" r="15" stroke-dasharray="${RING}" stroke-dashoffset="${ringAt(left, m)}"/></svg><b>${left <= 0 ? 'الوقت خلص' : clock(left)}</b><button class="x" data-tstop="${i}" data-m="${m}" aria-label="اقفلي مؤقت ${lasts(m)}">×</button></span>`;
    })
    .join('');
}
const ringAt = (left, m) => (RING * (1 - Math.max(0, Math.min(1, left / (m * 60000))))).toFixed(1);
const timerNote = () =>
  (cooking.timers || []).length
    ? `<div class="tnote"><p class="hint">سيبي التطبيق مفتوح قدامك. لو اتقفل، المؤقت مش هينبّهك.</p><button class="chip" id="bell" aria-pressed="${!!prefs.bell}">🔔 صوت المؤقت</button></div>`
    : '';
let audio = null;
function readySound() {
  if (!prefs.bell) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
  } catch {
    audio = null;
  }
}
function ding() {
  if (!prefs.bell || !audio) return;
  [0, 0.35, 0.7].forEach(at => {
    const o = audio.createOscillator(),
      g = audio.createGain(),
      t = audio.currentTime + at;
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + 0.3);
  });
}
function tickTimers() {
  if (!cooking) return;
  $$('#cookCard .tmr:not(.rang)').forEach(el => {
    const left = el.dataset.end - Date.now();
    el.querySelector('b').textContent = left <= 0 ? 'الوقت خلص' : clock(left);
    el.querySelector('.go').setAttribute('stroke-dashoffset', ringAt(left, +el.dataset.m));
    if (left > 0) return;
    el.classList.add('rang');
    toast('⏱ الـ' + lasts(+el.dataset.m) + ' خلصت، بصّي على الأكل');
    ding();
    if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]);
  });
  stayAwake();
}
document.addEventListener('click', e => {
  touched = Date.now();
  if (!cooking) return;
  const a = e.target.closest('[data-tstart]'),
    b = e.target.closest('[data-tstop]');
  if (a) {
    startTimer(+a.dataset.tstart, +a.dataset.m);
    readySound();
    renderCook();
  } else if (b) {
    stopTimer(+b.dataset.tstop, +b.dataset.m);
    renderCook();
  } else if (e.target.id === 'bell') {
    setPrefs({ bell: !prefs.bell });
    e.target.setAttribute('aria-pressed', prefs.bell);
    readySound();
    ding();
  }
});
// The screen stays on while a dish is being cooked, but not forever if the phone was forgotten.
const AWAKE = 40 * 60000;
let lock = null,
  asking = false,
  touched = Date.now();
async function stayAwake() {
  if (!navigator.wakeLock || asking) return;
  const busy = cooking && cooking.at === today(),
    ticking = busy && (cooking.timers || []).some(t => t.end > Date.now()),
    want = busy && !document.hidden && (ticking || Date.now() - touched < AWAKE);
  if (want === !!lock) return;
  asking = true;
  try {
    if (want) {
      lock = await navigator.wakeLock.request('screen');
      lock.addEventListener('release', () => (lock = null));
    } else await lock.release();
  } catch {
    lock = null; // low battery or not allowed: cooking goes on without it
  }
  asking = false;
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) tickTimers();
});
setInterval(() => (cooking ? tickTimers() : lock && stayAwake()), 1000);
