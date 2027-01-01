const $ = s => document.querySelector(s),
  $$ = s => [...document.querySelectorAll(s)];
// Reduced motion: the phone's setting, or the switch in the app's settings.
const calm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
let RM = false;
function applyMotion() {
  RM = calm.matches || prefs.motion === 'off';
  document.documentElement.classList.toggle('still', RM);
}
applyMotion();
if (calm.addEventListener) calm.addEventListener('change', applyMotion);
function burst(x, y, n, big) {
  if (RM) return;
  const b = document.createElement('div');
  b.className = 'burst';
  b.style.left = x + 'px';
  b.style.top = y + 'px';
  const cols = ['var(--acc)', 'var(--rose)', 'var(--sage)', '#f2c14e'];
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i'),
      a = Math.random() * Math.PI * 2,
      d = (big ? 90 : 30) + Math.random() * (big ? 150 : 40);
    e.style.setProperty('--x', Math.cos(a) * d + 'px');
    e.style.setProperty('--y', Math.sin(a) * d - (big ? 90 : 25) + 'px');
    e.style.setProperty('--r', Math.random() * 540 - 270 + 'deg');
    e.style.background = cols[i % 4];
    e.style.animationDelay = Math.random() * 90 + 'ms';
    if (!big) {
      e.style.width = '6px';
      e.style.height = '6px';
      e.style.borderRadius = '50%';
    }
    b.appendChild(e);
  }
  document.body.appendChild(b);
  setTimeout(() => b.remove(), 1500);
}
const burstAt = (el, n, big) => {
  if (!el) return;
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, n, big);
};
// said when ↻ has shown everything and starts over
const ROUND = 'شفتي كل الاختيارات هنا، وبنعيد من الأول';
const toast = t => {
  const e = $('#toast');
  if (e._undo > Date.now()) return;
  e.style.pointerEvents = 'none';
  e.textContent = t;
  e.classList.add('show');
  clearTimeout(e._t);
  e._t = setTimeout(() => e.classList.remove('show'), 2200);
};
function mascify(root) {
  if (prefs.sex !== 'm' || !root) return;
  if (root.nodeType === 3) {
    const v = M(root.nodeValue);
    if (v !== root.nodeValue) root.nodeValue = v;
    return;
  }
  if (root.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(root.tagName)) return;
  const fix = el => {
    ['placeholder', 'aria-label', 'title'].forEach(a => {
      const v = el.getAttribute && el.getAttribute(a);
      if (v) {
        const n = M(v);
        if (n !== v) el.setAttribute(a, n);
      }
    });
  };
  fix(root);
  root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(fix);
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: n => (n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName) ? 2 : 1),
  });
  const ns = [];
  while (tw.nextNode()) ns.push(tw.currentNode);
  ns.forEach(n => {
    const v = M(n.nodeValue);
    if (v !== n.nodeValue) n.nodeValue = v;
  });
}
let genObs = null;
function startMasc() {
  if (prefs.sex !== 'm' || genObs) return;
  mascify(document.body);
  genObs = new MutationObserver(ms =>
    ms.forEach(m => {
      if (m.type === 'characterData') mascify(m.target);
      else m.addedNodes.forEach(mascify);
    }),
  );
  genObs.observe(document.body, { childList: true, subtree: true, characterData: true });
}
document.addEventListener('DOMContentLoaded', startMasc);
setTimeout(startMasc, 0);
