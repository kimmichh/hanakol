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
// What to buy from a reviewed message: the headings, the feast's dishes and its time plan are not shopping.
function buyLines(text) {
  let dishes = false;
  return text
    .split('\n')
    .map(l => l.trim())
    .filter(l => {
      if (l.startsWith('- ')) return !dishes;
      if (l) dishes = l.startsWith('منيو العزومة');
      return false;
    })
    .map(l => l.slice(2).trim())
    .filter(Boolean);
}
const remindLink = lines =>
  `shortcuts://run-shortcut?name=${encodeURIComponent(SHORTCUT.name)}&input=text&text=${encodeURIComponent(lines.join('\n'))}`;
