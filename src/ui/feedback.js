// «رأيك في الوصفة»: a rating, what went wrong, and a suggested change, sent to the programme's page on Messenger.
let fbDish = null;
const fbIssues = () => $$('#fbWhat .chip[aria-pressed=true]').map(c => c.dataset.issue);
function openFeedback(id) {
  fbDish = byId0(id);
  if (!fbDish) return;
  $('#fbT').textContent = fbDish.n;
  $('#fbRate').innerHTML = 'عجبتكم؟' + rateBtns(id);
  $('#fbWhat').innerHTML = Object.entries(ISSUES)
    .map(([k, t]) => `<button class="chip" data-issue="${k}" aria-pressed="false">${t}</button>`)
    .join('');
  $('#fbWords').value = '';
  $('#fb').hidden = false;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fb]');
  if (b) openFeedback(b.dataset.fb);
});
$('#fbWhat').addEventListener('click', e => {
  const c = e.target.closest('[data-issue]');
  if (c) c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true');
});
$('#fbSend').addEventListener('click', e => {
  const issues = fbIssues(),
    words = $('#fbWords').value;
  if (rate[fbDish.id] == null && !issues.length && !words.trim()) {
    e.preventDefault();
    toast('قوليلنا رأيك الأول، ولو بدوسة واحدة');
    return;
  }
  const text = feedbackText(fbDish, issues, words);
  e.currentTarget.href = feedbackLink(text);
  issues.forEach(k => countDish('issue-' + k, fbDish.id));
  // Copied as well, in case Messenger opens without the words.
  if (navigator.clipboard)
    navigator.clipboard.writeText(text).then(
      () => toast('الكلام اتنسخ. لو مش مكتوب في ماسنجر، الصقيه'),
      () => {},
    );
});
$('#fbKeep').addEventListener('click', () => {
  const words = $('#fbWords').value.trim();
  if (!words) {
    $('#fbWords').focus();
    toast('اكتبي التعديل الأول');
    return;
  }
  const all = [notes[fbDish.id], words].filter(Boolean).join('\n');
  if (all.length > 300) {
    toast('الملحوظة بقت طويلة، عدّليها من ألبوم الأكلات');
    return;
  }
  setNote(fbDish.id, all);
  toast('اتحفظ، وهتلاقيه مع الوصفة');
});
$('#fbClose').addEventListener('click', () => ($('#fb').hidden = true));
