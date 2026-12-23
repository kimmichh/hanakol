if (!prefs.name && !prefs.skipName) {
  $('#nameAsk').hidden = false;
  setTimeout(() => $('#naIn').focus(), 300);
}
$('#naSex').addEventListener('click', e => {
  const b = e.target.closest('[data-sx]');
  if (!b) return;
  e.stopPropagation();
  $$('#naSex .chip').forEach(c => c.setAttribute('aria-pressed', c === b));
});
const naDone = n => {
  const sx = ($('#naSex .chip[aria-pressed=true]') || {}).dataset;
  prefs.sex = sx && sx.sx === 'm' ? 'm' : 'f';
  $('#sSex').value = prefs.sex;
  if (n) {
    prefs.name = n;
    $('#sName').value = n;
  } else prefs.skipName = true;
  startMasc();
  store('prefs', prefs);
  greet();
  $('#nameAsk').hidden = true;
  if (n) toast('أهلًا يا شيف ' + n + '، المطبخ مطبخك');
};
$('#naOk').addEventListener('click', () => {
  const n = $('#naIn').value.trim();
  if (!n) {
    $('#naIn').focus();
    return;
  }
  naDone(n);
});
$('#naIn').addEventListener('keydown', e => {
  if (e.key === 'Enter') $('#naOk').click();
});
$('#naSkip').addEventListener('click', () => naDone($('#naIn').value.trim().slice(0, 20)));
$('#naBk').addEventListener('click', () => {
  $('#bkFile').click();
});
