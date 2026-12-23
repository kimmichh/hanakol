// What a cook tells the programme about a recipe. It becomes a message to the page, sent by the cook, never by the app.
const PAGE = 'mtbkhna.alsghyr';
const ISSUES = {
  amounts: 'المقادير',
  time: 'الوقت',
  taste: 'الطعم',
  step: 'خطوة مش واضحة',
  missing: 'حاجة ناقصة',
};
function feedbackText(d, issues, words) {
  const mine = RATES.find(([v]) => v === rate[d.id]);
  return [
    `رأيي في وصفة «${d.n}» من موقع مطبخنا الصغير`,
    mine && 'التقييم: ' + mine[1],
    issues.length && 'محتاج يتظبط: ' + issues.map(k => ISSUES[k]).join('، '),
    words.trim(),
    `(كنت بطبخ لـ${NP(prefs.ppl)})`,
  ]
    .filter(Boolean)
    .join('\n');
}
// Messenger takes a ready message of 2083 encoded characters at most. A longer one is pasted instead.
function feedbackLink(text) {
  const t = encodeURIComponent(text);
  return `https://m.me/${PAGE}` + (t.length <= 2083 ? '?text=' + t : '');
}
