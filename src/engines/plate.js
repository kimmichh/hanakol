// How a dish looks on the table: which vessel, what fills it and what sits on top.
// Rows of `plates` are: pattern on the name | vessel | filling | pieces. The first match wins.
const PLATES = table('plates').map(l => {
  const [re, vessel, base, pieces] = l.split('|');
  return {
    re: new RegExp(re),
    vessel,
    base,
    pieces: pieces.split(' ').flatMap(p => {
      const [name, n] = p.split('*');
      return name === '-' ? [] : Array(+n || 1).fill(name);
    }),
  };
});
// Dishes with no row of their own, such as the user's: drawn from their tags, main ingredient first.
const BY_TAG = [
  ['فراخ', ['drum', 'drum']],
  ['طيور', ['bird', 'bird']],
  ['لحمة', ['meat', 'meat', 'meat']],
  ['مفروم', ['koftak', 'koftak']],
  ['سمك', ['fish']],
  ['بيض', ['fried']],
  ['جبن', ['cheese', 'cheese']],
  ['بقول', ['chick', 'chick']],
  ['خضار', ['carrot', 'pea', 'zuke']],
];
function plateOf(d) {
  const own = d.id && d.id[0] === 'u';
  const row = !own && PLATES.find(p => p.re.test(d.n));
  if (row) return row;
  const tags = d.tg || [];
  return {
    vessel: 'plate',
    base: tags.includes('رز') ? 'rice' : tags.includes('مكرونة') ? 'penne' : '-',
    pieces: BY_TAG.filter(([t]) => tags.includes(t))
      .flatMap(([, p]) => p)
      .slice(0, 5)
      .concat('herb'),
  };
}
