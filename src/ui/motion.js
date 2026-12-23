// Motion that explains what happened: the plate being served, a card thrown aside, a chip taking the tap.
// Everything here is skipped when RM is on, and nothing waits for an animation to end before it works.
function serve(box, lid) {
  const a = box.querySelector('.plate .art:not(.choosing)');
  if (RM || !a) return;
  if (lid && !a.classList.contains('glass')) a.insertAdjacentHTML('beforeend', LID);
  a.classList.add('in');
  if (lid) a.style.setProperty('--d', '160ms');
  setTimeout(() => {
    a.classList.remove('in');
    const c = a.querySelector('.cover');
    if (c) c.remove();
  }, 1300);
}
const tossDir = card => (card._dx < 0 ? -1 : 1);
// Throws a copy of the card to the side while `next` fills the real one underneath.
function toss(card, dir, next) {
  const dx = card._dx || 0;
  card.style.transform = '';
  card._dx = 0;
  if (RM || card.hidden) {
    next();
    return;
  }
  const at = card.getBoundingClientRect(),
    ghost = card.cloneNode(true);
  ghost.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
  ghost.removeAttribute('id');
  ghost.inert = true;
  ghost.setAttribute('aria-hidden', 'true');
  ghost.className = 'card dish ghost-card';
  ghost.style.cssText = `top:${at.top}px;left:${at.left - dx}px;width:${at.width}px;height:${Math.min(at.height, innerHeight * 1.5)}px`;
  document.body.appendChild(ghost);
  const gone = () => ghost.remove();
  ghost.animate(
    [
      { transform: `translateX(${dx}px) rotate(${dx / 30}deg)` },
      { transform: `translateX(${dir * innerWidth}px) rotate(${dir * 14}deg)` },
    ],
    { duration: 280, easing: 'cubic-bezier(0.4, 0, 0.9, 0.6)' },
  ).onfinish = gone;
  setTimeout(gone, 600);
  next();
  card.classList.remove('flip'); // it was already lying underneath
}
// The suggestion card can also be swiped away. The buttons do the same thing.
{
  const card = $('#result'),
    againBtn = () => card.querySelector('#again, #againSw, #againDr');
  let from = null;
  card.addEventListener('pointerdown', e => {
    from = null;
    // the screen edges belong to the phone's own back gesture
    if (e.pointerType === 'mouse' || !e.isPrimary || !againBtn() || e.clientX < 24 || e.clientX > innerWidth - 24)
      return;
    from = { x: e.clientX, y: e.clientY, on: false };
  });
  card.addEventListener('pointermove', e => {
    if (!from || !e.isPrimary) return;
    const dx = e.clientX - from.x,
      dy = e.clientY - from.y;
    if (!from.on) {
      if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      from.on = true;
    }
    card._dx = dx;
    if (!RM) card.style.transform = `translateX(${dx}px) rotate(${dx / 30}deg)`;
  });
  const end = e => {
    if (!from) return;
    const { on } = from,
      dx = card._dx || 0,
      b = againBtn();
    from = null;
    if (!on) return;
    if (e.type === 'pointerup' && Math.abs(dx) > 80 && b) {
      b.click();
      return;
    }
    card._dx = 0;
    card.style.transition = 'transform var(--mid) var(--pop)';
    card.style.transform = '';
    setTimeout(() => (card.style.transition = ''), 300);
  };
  card.addEventListener('pointerup', end);
  card.addEventListener('pointercancel', end);
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-swap]')) $('#result').querySelector('#again, #againSw, #againDr')?.click();
  const c = e.target.closest('.chip');
  if (!c || RM) return;
  requestAnimationFrame(() => {
    if (!c.isConnected || c.getAttribute('aria-pressed') !== 'true') return;
    c.classList.add('hop');
    setTimeout(() => c.classList.remove('hop'), 300);
  });
});
