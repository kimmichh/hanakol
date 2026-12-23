{
  const back = new Map();
  new MutationObserver(ms =>
    ms.forEach(m => {
      const p = m.target;
      if (!p.classList.contains('pop')) return;
      if (!p.hidden) {
        back.set(p, document.activeElement);
        setTimeout(() => {
          if (p.contains(document.activeElement)) return;
          const f = p.querySelector('input,button,select,textarea,a[href]');
          if (f) f.focus({ preventScroll: true });
        }, 60);
      } else {
        const b = back.get(p);
        back.delete(p);
        if (b && b.isConnected && b.focus) b.focus({ preventScroll: true });
      }
    }),
  ).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
}
document.addEventListener('keydown', e => {
  const p = [...document.querySelectorAll('.pop')].find(x => !x.hidden);
  if (!p) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    if (p.id === 'hi') hiReplay ? hiClose() : $('#hiSkip').click();
    else if (p.id === 'kit') $('#kLater').click();
    else if (p.id === 'inApp') $('#iaStay').click();
    else if (p.id === 'mem') $('#mmClose').click();
    else p.hidden = true;
    return;
  }
  if (e.key === 'Tab') {
    const f = [...p.querySelectorAll('button,input,select,textarea,a[href]')].filter(
      x => !x.disabled && x.offsetParent !== null,
    );
    if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) {
      e.preventDefault();
      f[f.length - 1].focus();
    } else if (!e.shiftKey && (i === f.length - 1 || i < 0)) {
      e.preventDefault();
      f[0].focus();
    }
  }
});
