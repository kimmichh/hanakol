kitAtLine();
renderPantry();
renderCook();
applyRam();
greet();
renderMine();
drawWheel();
restore();
kitPrefill();
adaptAsk();
if (cooking) show('ask');
window.__boot = 1;
if ('serviceWorker' in navigator && location.protocol === 'https:')
  navigator.serviceWorker.register('sw.js').catch(() => {});
