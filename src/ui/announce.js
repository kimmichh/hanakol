// Tells screen readers which dish was picked. Waits for the shuffle animation to settle.
{
  let timer;
  const say = new MutationObserver(ms => {
    const box = ms[ms.length - 1].target.closest('.dish');
    clearTimeout(timer);
    timer = setTimeout(() => {
      const h = box && !box.hidden && box.querySelector('h2');
      if (h) $('#say').textContent = h.textContent;
    }, 300);
  });
  ['#result', '#wres', '#wkDish', '#ramDish', '#feast'].forEach(x => say.observe($(x), { childList: true }));
}
