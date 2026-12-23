const TIPS = table('tips').map(l => {
  const p = l.split('|'),
    a = p.pop(),
    q = p.pop(),
    k = p.join('|');
  return k[0] === '=' ? { n: k.slice(1), q, a } : { re: new RegExp(k), q, a };
});
function tipsOf(d) {
  const txt = d.n + '¦' + (d.ing || []).join('، ');
  const ex = TIPS.filter(t => t.n === d.n),
    ot = TIPS.filter(t => t.re && t.re.test(txt));
  const seen = new Set();
  return ex
    .concat(ot)
    .filter(t => !seen.has(t.q) && seen.add(t.q))
    .slice(0, 4);
}
function pair(d) {
  const t = d.tg,
    n = d.n;
  if (/سلطة|شوربة|سندوتش|برجر|بيتزا|كريب|شاورما|فاهيتا|هوت دوج|توست|بان كيك|شوفان|زبادي/.test(n))
    return 'عيش سخن أو بطاطس محمرة';
  if (d.ml && !d.ml.includes('g')) return 'عيش بلدي سخن، وشاي';
  if (t.includes('سمك')) return 'رز صيادية، وطحينة، وسلطة خضرا';
  if (/محشي|ورق عنب|ممبار/.test(n)) return 'زبادي، وسلطة خضرا، ومخلل';
  if (/بشاميل|مكرونة|لازانيا|كشري/.test(n)) return 'سلطة خضرا بلدي';
  if (t.includes('خضار') && t.includes('رز')) return 'رز أبيض بالشعرية، وسلطة خضرا';
  if (t.includes('فراخ')) return 'رز بالشعرية، وسلطة زبادي بالخيار، أو بطاطس محمرة';
  if (t.includes('لحمة') || t.includes('مفروم')) return 'رز بالشعرية، وطحينة، وسلطة خضرا';
  if (t.includes('بقول')) return 'عيش بلدي، وسلطة خضرا، وبصل أخضر';
  return 'سلطة خضرا بلدي';
}
