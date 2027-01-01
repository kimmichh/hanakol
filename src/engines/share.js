function waLink(d) {
  const msg = 'إيه رأيك نعمل ' + d.n + ' النهاردة؟';
  const ph = PH();
  return 'https://wa.me/' + ph + '?text=' + encodeURIComponent(msg);
}
function waMiss(d) {
  const L = ingOf(d),
    items = (missing[d.id] || []).map(i => L[i]);
  return (
    'https://wa.me/' + PH() + '?text=' + encodeURIComponent('هنعمل ' + d.n + '، ومحتاجين:\n- ' + items.join('\n- '))
  );
}
function waFeast() {
  const n = fz.guests;
  const names = [
    menu.m1.n,
    menu.m2 && menu.m2.n,
    menu.side && menu.side.n,
    menu.rice,
    menu.soup && menu.soup.n,
    menu.sal.join('، '),
    menu.sweet,
  ].filter(Boolean);
  const msg =
    'منيو العزومة (' +
    NP(n) +
    '):\n- ' +
    names.join('\n- ') +
    '\n\nالمشتريات:\n' +
    fShop()
      .map(([c, a]) => SCAT[c] + ':\n- ' + a.join('\n- '))
      .join('\n') +
    '\n\nترتيب الوقت:\n' +
    fPlan()
      .map((x, i) => AD(i + 1) + '. ' + x)
      .join('\n');
  return 'https://wa.me/' + PH() + '?text=' + encodeURIComponent(msg);
}
const waVote = list =>
  'https://wa.me/?text=' +
  encodeURIComponent('ناكل ايه النهاردة؟ ردوا برقم:\n' + list.map((d, i) => AD(i + 1) + '. ' + d.n).join('\n'));
// The iPhone shortcut that adds each line to a Reminders list. It is made on an iPhone, and its iCloud link goes here.
// The button stays hidden until there is a link.
const SHORTCUT = { name: 'Matbakhna', link: '' };
// What to buy from a reviewed message, grouped: "# heading", then its items. The shortcut makes the heading
// a reminder and puts the items under it. The feast's dishes and its time plan are not shopping.
const OTHER = 'حاجات تانية';
function buyLines(text) {
  const groups = [];
  let skip = false,
    at = OTHER;
  text
    .split('\n')
    .map(l => l.trim())
    .forEach(l => {
      if (l.startsWith('- ')) {
        const item = l.slice(2).replace(/^[#\s]+/, '');
        if (skip || !item) return;
        let g = groups.find(x => x[0] === at);
        if (!g) groups.push((g = [at]));
        g.push(item);
      } else if (l.endsWith(':')) {
        skip = l.startsWith('منيو العزومة');
        at = l.startsWith('ترتيب الوقت')
          ? OTHER
          : l.slice(0, -1).replace(/^(?:ناقصني عشان|هنعمل) (.+?)(?:، ومحتاجين)?$/, 'عشان $1');
      }
    });
  return groups.flatMap(([h, ...items]) => ['# ' + h, ...items]);
}
const remindLink = lines =>
  `shortcuts://run-shortcut?name=${encodeURIComponent(SHORTCUT.name)}&input=text&text=${encodeURIComponent(lines.join('\n'))}`;
