// A newer version was downloaded while this one was open: offer it, never reload by itself.
if ('serviceWorker' in navigator) {
  const EVERY = 6 * 36e5;
  let checked = Date.now();
  navigator.serviceWorker.addEventListener('message', e => {
    if (e.data === 'new-version') $('#upd').hidden = false;
  });
  // The app can stay open for days, so look again when the user comes back to it.
  document.addEventListener('visibilitychange', () => {
    const sw = navigator.serviceWorker.controller;
    if (document.hidden || !sw || Date.now() - checked < EVERY) return;
    checked = Date.now();
    sw.postMessage('check');
  });
  $('#upd').addEventListener('click', () => {
    save();
    location.reload();
  });
}
