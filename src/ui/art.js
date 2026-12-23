// Draws a dish from the plate engine's description. Everything is one small inline SVG.
// Filling: colour, texture, texture colour.
const FILL = {
  rice: ['#fbf3df', 'grain', '#dccba4'],
  srice: ['#fbf0d6', 'grain', '#a8692f'],
  yrice: ['#f3cd68', 'grain', '#c9962a'],
  redrice: ['#e39a55', 'grain', '#b5642a'],
  brice: ['#b98a55', 'grain', '#7d5327'],
  freek: ['#a0a35c', 'grain', '#6d7033'],
  cous: ['#efd183', 'dot', '#c9a044'],
  herbs: ['#5f9a3e', 'leaf', '#8fc265'],
  dlent: ['#7a5a30', 'dot', '#b08f58'],
  koshary: ['#c79a58', 'mix', '#6b4a26'],
  spag: ['#f3d585', 'strand', '#d3a83f'],
  penne: ['#efc96f', 'tube', '#fbe6ab'],
  bech: ['#f3d796', 'spot', '#c98a3a'],
  cheesebase: ['#f7cd5e', 'spot', '#cf8a2a'],
  flaky: ['#e2ab5a', 'strand', '#b97a2e'],
  omelet: ['#f7ca4d', 'spot', '#dba02c'],
  mash: ['#f8e6b4', 'swirl', '#dfc47c'],
  leaf: ['#7db356', 'leaf', '#a9d37f'],
  cabbageb: ['#dfe6b0', 'leaf', '#f6f8dc'],
  fruit: ['#f7c56a', 'dot', '#ee8a4a'],
  foul: ['#96603a', 'bean', '#6b3f20'],
  red: ['#cb472c', 'sheen', '#ec8263'],
  redsoup: ['#d9552f', 'sheen', '#f59a72'],
  green: ['#4c7a33', 'dot', '#7aa856'],
  brown: ['#86472a', 'sheen', '#b97750'],
  white: ['#f8ecd4', 'sheen', '#ffffff'],
  broth: ['#e6b85c', 'sheen', '#fbe3a4'],
  lentil: ['#eba93a', 'sheen', '#fbd58a'],
  dip: ['#eddcb6', 'swirl', '#cfb884'],
  smoky: ['#d6c6a0', 'swirl', '#b09c70'],
  cream: ['#fffaf0', 'swirl', '#ebdcc4'],
  choc: ['#4a2a1c', 'swirl', '#7a5240'],
};
const LIQUID = {
  lemonade: '#e8eca0',
  mangoj: '#f9ae2b',
  pink: '#f08ca0',
  orangej: '#f7962a',
  guava: '#f6b79a',
  cocktail: '#f2683f',
  datej: '#d3a97c',
  hibiscus: '#a8163a',
  tamar: '#6e3218',
  milkw: '#fbf5e8',
  apricot: '#ee8a24',
  licorice: '#33190f',
  coffeem: '#b98458',
  chocd: '#6b3f28',
  teac: '#b0541a',
  teamilk: '#d3a274',
  anise: '#e6c268',
  coffee: '#3a2015',
};
// Evenly spread points in the unit disc.
const SEEDS = Array.from({ length: 30 }, (_, i) => {
  const r = Math.sqrt((i + 0.5) / 30) * 0.92,
    a = i * 2.4;
  return [r * Math.cos(a), r * Math.sin(a), (i * 47) % 180];
});
function texture(kind, c, [cx, cy, rx, ry]) {
  const at = (n, f) =>
    SEEDS.slice(0, n)
      .map(([x, y, r]) => f((cx + x * rx).toFixed(1), (cy + y * ry).toFixed(1), r))
      .join('');
  const spin = (x, y, r) => `transform="rotate(${r} ${x} ${y})"`;
  if (kind === 'grain') return at(30, (x, y, r) => aE(x, y, 4, 1.5, c, 'opacity=".75" ' + spin(x, y, r)));
  if (kind === 'dot') return at(30, (x, y) => aE(x, y, 2.1, 1.6, c));
  if (kind === 'bean') return at(26, (x, y, r) => aE(x, y, 5.6, 3.6, c, spin(x, y, r)));
  if (kind === 'spot') return at(14, (x, y, r) => aE(x, y, 3 + (r % 5), 2 + (r % 3), c, 'opacity=".6"'));
  if (kind === 'leaf')
    return at(16, (x, y, r) =>
      aP('M-10 3C-9 -7 4 -9 11 -5C10 5 0 9 -10 3z', c, `transform="translate(${x} ${y}) rotate(${r})"`),
    );
  if (kind === 'tube')
    return at(
      20,
      (x, y, r) =>
        aL('M-6 0H6', c, 6.5, `transform="translate(${x} ${y}) rotate(${r})"`) + aE(x, y, 1.6, 1.6, '#c9973a'),
    );
  if (kind === 'mix')
    return at(28, (x, y, r) =>
      r % 3
        ? aL('M-5 0H5', r % 2 ? '#f3d585' : '#fbf3df', 4, `transform="translate(${x} ${y}) rotate(${r})"`)
        : aE(x, y, 3, 2.4, c),
    );
  if (kind === 'strand')
    return [-0.6, -0.3, 0, 0.3, 0.6]
      .map((k, i) => {
        const w = rx * Math.sqrt(1 - k * k) * 0.88,
          y = cy + k * ry,
          b = i % 2 ? 9 : -9;
        return aL(`M${cx - w} ${y}C${cx - w / 3} ${y + b} ${cx + w / 3} ${y - b} ${cx + w} ${y}`, c, 2.4);
      })
      .join('');
  if (kind === 'swirl')
    return aL(
      `M${cx - rx * 0.7} ${cy}C${cx - rx * 0.6} ${cy - ry * 0.9} ${cx + rx * 0.7} ${cy - ry * 0.8} ${cx + rx * 0.6} ${cy + ry * 0.1}C${cx + rx * 0.4} ${cy + ry * 0.8} ${cx - rx * 0.4} ${cy + ry * 0.6} ${cx - rx * 0.3} ${cy + ry * 0.05}`,
      c,
      3.4,
    );
  return aL(
    `M${cx - rx * 0.7} ${cy - ry * 0.25}C${cx - rx * 0.5} ${cy - ry * 0.7} ${cx - rx * 0.1} ${cy - ry * 0.8} ${cx + rx * 0.2} ${cy - ry * 0.75}`,
    c,
    3,
  );
}
// Each vessel: what is behind the food, the filling's ellipse, what is in front, how tall a dry filling heaps.
const shade = aE(100, 134, 78, 9, '#000', 'opacity=".1"');
const VESSEL = {
  plate: {
    area: [100, 86, 64, 27],
    heap: 12,
    hot: 1,
    back: shade + aE(100, 96, 90, 38, '#d9c4b2') + aE(100, 92, 90, 38, '#fffdf9') + aE(100, 91, 70, 28, '#f1e4d8'),
  },
  sweet: {
    area: [100, 88, 58, 22],
    heap: 0,
    back:
      shade +
      aE(100, 98, 82, 32, '#b9cbd0') +
      aE(100, 94, 82, 32, '#fdfefe') +
      aE(100, 94, 74, 28, 'none', 'stroke="#86abb8" stroke-width="2.4"'),
  },
  stand: {
    area: [100, 66, 40, 10],
    heap: 0,
    back:
      aE(100, 140, 34, 7, '#cbb6a5') +
      aP('M92 96H108L112 138H88z', '#e6d5c6') +
      aE(100, 96, 74, 17, '#cbb6a5') +
      aE(100, 92, 74, 17, '#fffdf9'),
  },
  bowl: {
    area: [100, 74, 62, 23],
    hot: 1,
    back:
      shade +
      aP('M28 72C30 118 62 136 100 136S170 118 172 72z', '#e2b9a4') +
      aP('M40 100C52 126 74 136 100 136C80 128 60 118 52 96z', '#fff', 'opacity=".25"') +
      aE(100, 72, 72, 29, '#fffaf4') +
      aE(100, 74, 64, 24.5, '#d3a78f'),
  },
  clay: {
    area: [100, 78, 66, 24],
    hot: 1,
    back:
      shade +
      aL('M22 82C8 82 8 98 26 98M178 82C192 82 192 98 174 98', '#8a4522', 8) +
      aP('M20 76C24 118 58 134 100 134S176 118 180 76z', '#a8562a') +
      aL('M30 98C48 112 152 112 170 98', '#cf8250', 3) +
      aE(100, 76, 80, 31, '#c0693a') +
      aE(100, 78, 70, 26, '#6e3518'),
  },
  pot: {
    area: [100, 70, 58, 20],
    hot: 1,
    back:
      shade +
      aL('M32 88H18M168 88H182', '#75594f', 9) +
      aP('M34 68V110C34 128 48 136 64 136H136C152 136 166 128 166 110V68z', '#a85a2a') +
      aP('M146 90V126C156 122 160 116 160 106V84z', '#000', 'opacity=".12"') +
      aE(100, 68, 66, 24, '#d08a5a') +
      aE(100, 70, 59, 20.5, '#5a2c14'),
  },
  pan: {
    area: [92, 88, 60, 27],
    hot: 1,
    back:
      shade +
      aL('M156 82L194 66', '#5a4d47', 11) +
      aE(92, 96, 76, 36, '#4d423d') +
      aE(92, 90, 76, 36, '#75675f') +
      aE(92, 90, 66, 30, '#332a27'),
  },
  tray: {
    area: [100, 82, 66, 25],
    hot: 1,
    box: 1,
    back:
      shade +
      aP(
        'M36 46H164C170 46 174 48 175 53L190 114C191 124 186 128 178 128H22C14 128 9 124 10 114L25 53C26 48 30 46 36 46z',
        '#9db3b8',
      ) +
      aP(
        'M40 50H160C165 50 168 51 169 55L182 110C182 114 180 116 176 116H24C20 116 18 114 18 110L31 55C32 51 35 50 40 50z',
        '#dbe6e8',
      ),
  },
  board: {
    area: [100, 88, 66, 22],
    heap: 0,
    back:
      shade +
      aP('M172 74L192 68C198 68 198 82 192 84L176 88z', '#b97f45') +
      aP('M34 58H166L186 116C187 124 182 128 176 128H24C18 128 13 124 14 116z', '#b97f45') +
      aP('M34 54H166L186 112C187 118 182 121 176 121H24C18 121 13 118 14 112z', '#dfac70') +
      aL('M42 70H150M34 90H120M28 108H168', '#c99355', 1.8),
  },
  salad: {
    area: [100, 72, 64, 24],
    heap: 16,
    back:
      shade +
      aP('M26 72C30 118 62 136 100 136S170 118 174 72z', '#bcd2d3') +
      aP('M36 76C42 112 68 128 100 128S158 112 164 76z', '#8fb978') +
      aL('M46 92C52 112 66 122 78 126', '#fff', 4, 'opacity=".6"') +
      aE(100, 72, 75, 29, '#e3eeee'),
  },
  coup: {
    area: [100, 58, 42, 15],
    back:
      aE(100, 140, 32, 7, '#b9cbd0') +
      aP('M95 106H105L108 138H92z', '#cfdde0') +
      aP('M50 56C52 92 72 110 100 110S148 92 150 56z', '#dbe8ea') +
      aL('M60 72C64 88 74 98 84 102', '#fff', 4) +
      aE(100, 56, 50, 18, '#eef5f6'),
  },
};
const SLOTS = [
  [[0, 0]],
  [
    [-0.42, -0.05],
    [0.42, 0.1],
  ],
  [
    [-0.5, -0.2],
    [0.48, -0.25],
    [0, 0.42],
  ],
  [
    [-0.56, -0.15],
    [0.1, -0.5],
    [0.6, 0.05],
    [-0.08, 0.5],
  ],
  [
    [-0.62, -0.2],
    [0, -0.55],
    [0.62, -0.2],
    [-0.32, 0.45],
    [0.34, 0.48],
  ],
  [
    [-0.62, -0.25],
    [0, -0.6],
    [0.62, -0.25],
    [-0.55, 0.4],
    [0.02, 0.1],
    [0.5, 0.48],
  ],
  [
    [-0.5, -0.5],
    [0.1, -0.62],
    [0.62, -0.25],
    [-0.72, 0.1],
    [0, 0.02],
    [0.45, 0.5],
    [-0.28, 0.6],
  ],
  [
    [-0.5, -0.5],
    [0.1, -0.62],
    [0.62, -0.35],
    [-0.72, 0.1],
    [0, -0.05],
    [0.68, 0.25],
    [-0.3, 0.6],
    [0.3, 0.6],
  ],
];
const TURN = [-10, 16, -18, 8, -14, 20, -6, 12];
// Pieces that lie flat, stand straight or are the whole dish do not get turned.
const STRAIGHT =
  /^(hen|duck|fish|butterfly|pizza|feteer|pancake|burger|hotdog|slicepasta|lasagna|eggbread|kunafa|saraya|flan|cake|biscuitcake|cheesecake|molten|bolo|red2|curry|steak|stuffed|sonion|sandwich|hawawshi|wrap|crepe|boat|manaqish|grilled|toast|creamtop|rice2|ghor|basb|baklava|scoop|foam|straw|rim|mango|crouton|cheese|taro)/;
// Big centre pieces: the others are laid around them.
const MAIN =
  /^(hen|duck|fish|butterfly|pizza|feteer|pancake|burger|hotdog|slicepasta|lasagna|eggbread|kunafa|saraya|flan|cakeo|cakec|cakey|biscuitcake|cheesecake|molten|bolo|red2|curry|steak|creamtop)$/;
const AROUND = [
  [0.72, 0.42],
  [-0.76, 0.3],
  [0.5, -0.62],
  [-0.55, -0.6],
];

const piece = (name, x, y, r, s, i) =>
  `<g class="pc" style="--i:${i}"><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r}) scale(${s.toFixed(2)})">${PIECES[name]}</g></g>`;
const STEAM =
  '<g class="steam"><path d="M78 40c-8-9 8-15 0-27"/><path d="M100 36c-8-9 8-15 0-27"/><path d="M122 40c-8-9 8-15 0-27"/></g>';

function food(p) {
  const v = VESSEL[p.vessel],
    [cx, cy, rx, ry] = v.area,
    fill = FILL[p.base];
  let out = v.back;
  if (v.box && fill)
    out +=
      aP(
        'M42 54H158C162 54 164 55 165 58L176 107C176 110 174 111 171 111H29C26 111 24 110 24 107L35 58C36 55 38 54 42 54z',
        fill[0],
      ) + texture(fill[1], fill[2], [100, 82, 64, 24]);
  else if (fill) {
    const h = v.heap || 0;
    if (h)
      out += aP(
        `M${cx - rx} ${cy + 3}C${cx - rx + 6} ${cy - ry - h} ${cx + rx - 6} ${cy - ry - h} ${cx + rx} ${cy + 3}C${cx + rx - 8} ${cy + ry + 4} ${cx - rx + 8} ${cy + ry + 4} ${cx - rx} ${cy + 3}z`,
        fill[0],
      );
    else out += aE(cx, cy, rx, ry, fill[0]);
    out += texture(fill[1], fill[2], [cx, cy - h / 3, rx * 0.88, ry * 0.8]);
  }
  const up = fill && v.heap ? v.heap * 0.6 : 0,
    main = p.pieces.find(x => MAIN.test(x)),
    rest = main ? p.pieces.filter(x => x !== main) : p.pieces,
    n = rest.length,
    slots = main ? AROUND : SLOTS[Math.min(n, 8) - 1] || [],
    size = main ? 0.85 : [0, 1.5, 1.3, 1.15, 1.05, 0.98, 0.92, 0.88, 0.82][Math.min(n, 8)];
  const laid = rest
    .slice(0, slots.length)
    .map((x, i) => [x, cx + slots[i][0] * rx, cy - up + slots[i][1] * ry, STRAIGHT.test(x) ? 0 : TURN[i % 8], size]);
  if (main) out += piece(main, cx, cy - up - (p.vessel === 'stand' ? 0 : 4), 0, 1, 0);
  // the back of the plate is drawn first
  out += laid
    .sort((a, b) => a[2] - b[2])
    .map(([x, px, py, r, s], i) => piece(x, px, py, r, s, i + (main ? 1 : 0)))
    .join('');
  return (
    out +
    (v.hot && !p.pieces.includes('pickle') && p.base !== 'cream' && p.base !== 'dip' && p.base !== 'smoky' ? STEAM : '')
  );
}
function drink(p) {
  const c = LIQUID[p.base] || FILL[p.base][0],
    inside = /^(ice|berry|banana|mango|date|mint|coco|cinn|nut|raisin|pist|chick|lemon)$/;
  let out = shade;
  if (p.vessel === 'glass') {
    const [low, top] = [p.pieces.filter(x => inside.test(x)), p.pieces.filter(x => !inside.test(x))];
    out += aP('M64 22H136L127 132C126 139 122 142 116 142H84C78 142 74 139 73 132z', '#e6eff0', 'opacity=".75"');
    out += top
      .filter(x => x === 'straw')
      .map((x, i) => piece(x, 104, 38, 0, 1, i))
      .join('');
    out +=
      aP('M68 44H132L125 130C124 135 121 137 116 137H84C79 137 76 135 75 130z', c) +
      aE(100, 44, 32, 7, c) +
      aE(100, 44, 32, 7, '#fff', 'opacity=".3"');
    out += low
      .map((x, i) => piece(x, x === 'ice' ? 100 : 100 + (i % 2 ? 14 : -10), x === 'ice' ? 62 : 44, 0, 0.95, i))
      .join('');
    out += top
      .filter(x => x !== 'straw')
      .map((x, i) => piece(x, 100, x === 'foam' || x === 'scoop' ? 40 : 46, 0, 1.15, i + 1))
      .join('');
    return out + aL('M78 56L84 124', '#fff', 4, 'opacity=".45"');
  }
  const cup = p.vessel === 'cup';
  out += cup
    ? aE(100, 128, 62, 14, '#d9c4b2') +
      aE(100, 125, 62, 14, '#fffdf9') +
      aL('M134 84C158 80 156 110 130 108', '#e2b9a4', 7) +
      aP('M64 72C64 104 76 124 100 124S136 104 136 72z', '#e2b9a4') +
      aE(100, 72, 36, 11, '#fffaf4') +
      aE(100, 73, 31, 8.6, c)
    : aL('M142 72C172 68 172 116 138 112', '#c97b52', 10) +
      aP('M54 56V120C54 134 64 140 76 140H124C136 140 146 134 146 120V56z', '#dc9a72') +
      aP('M64 66V118C64 126 68 131 74 133V66z', '#fff', 'opacity=".25"') +
      aE(100, 56, 46, 14, '#fffaf4') +
      aE(100, 58, 40, 10.6, c);
  const y = cup ? 73 : 57;
  out += p.pieces
    .map((x, i) =>
      piece(x, 100 + (p.pieces.length > 1 ? (i - (p.pieces.length - 1) / 2) * 24 : 0), y, 0, cup ? 1.2 : 1.05, i),
    )
    .join('');
  return out + aT(cup ? 'translate(0 22)' : 'translate(0 6)', STEAM);
}
const LID =
  '<g class="cover">' +
  aP('M20 98C20 34 60 14 100 14S180 34 180 98z', '#c9d3d6') +
  aP('M34 92C36 48 62 28 88 24C62 42 52 66 52 92z', '#fff', 'opacity=".55"') +
  aR(14, 94, 172, 12, 6, '#a9b7bb') +
  aE(100, 11, 9, 8, '#a85a2a') +
  '</g>';
const svgOf = (inner, cls = '') => `<svg class="art ${cls}" viewBox="0 0 200 150" aria-hidden="true">${inner}</svg>`;
const dishInner = p => (VESSEL[p.vessel] ? food(p) : drink(p));
function dishArt(d, cls = '') {
  const p = plateOf(d),
    s = dishInner(p);
  return svgOf(cls === 'mini' ? s.replace(STEAM, '') : s, cls + (p.vessel === 'glass' ? ' glass' : ''));
}
// The same dish filling up as the cooking goes on: `done` is 0 to 1.
function cookArt(d, done) {
  const p = plateOf(d),
    n = p.pieces.length;
  return svgOf(
    dishInner(p)
      .replace(STEAM, '')
      .replace(/class="pc" style="--i:(\d+)"/g, (all, i) =>
        (+i + 1) / n <= done ? all : `class="pc wait" style="--i:${i}"`,
      ),
    'mini',
  );
}
// A covered plate while the app is choosing.
const coveredArt = () => svgOf(VESSEL.plate.back + LID, 'choosing');
const emptyGlass = () => svgOf(drink({ vessel: 'glass', base: 'milkw', pieces: [] }), 'choosing glass');
// A tick that can be drawn with a stroke.
const CHECK = '<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';
// An empty plate with a fork and a knife for screens with nothing on them yet.
const emptyArt = () =>
  svgOf(
    VESSEL.plate.back +
      aL('M10 44V112M4 44V60C4 68 16 68 16 60V44M10 44V60', '#a9b7bb', 4) +
      aP('M188 40C198 52 198 74 191 84V114H186V40z', '#a9b7bb'),
    'empty',
  );
// One row for a list with nothing in it: a drawing, a sentence and a way out.
const nothingYet = (text, btn = '') => `<li class="none">${emptyArt()}<p>${text}</p>${btn}</li>`;
