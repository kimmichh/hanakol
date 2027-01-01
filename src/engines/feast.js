const FM = {
  فراخ: [
    'فراخ مشوية بالفرن',
    'صينية فراخ بالبطاطس',
    'فراخ محمرة ورز بالشعرية',
    'شيش طاووق',
    'فراخ بالليمون والتوم',
    'مقلوبة بتنجان بالفراخ',
    'برياني فراخ',
    'طاجن فراخ بالبصل',
    'مندي فراخ',
    'فريك بالفراخ',
    'حمام محشي',
    'بط بالبرتقال',
  ],
  لحمة: [
    'لحمة روستو',
    'كباب حلة',
    'عكاوي في الطاجن',
    'ريش ضاني مشوية',
    'فتة باللحمة',
    'طاجن لحمة بالبصل',
    'كبسة لحمة',
    'صينية بطاطس باللحمة',
    'كفتة مشوية',
    'طاجن لحمة بالخضار',
  ],
  سمك: ['سمك مشوي وصيادية', 'سمك سنجاري', 'سمك مقلي'],
  جمبري: ['جمبري مقلي', 'جمبري بالزبدة والتوم', 'كاليماري مقلي', 'طاجن سمك بالخضار'],
};
const FSIDE = {
  x: [
    'محشي كرنب',
    'ورق عنب',
    'محشي كوسة وبتنجان',
    'محشي فلفل باللحمة',
    'مكرونة بالبشاميل',
    'رقاق باللحمة',
    'كوسة بالبشاميل',
    'بطاطس بالبشاميل',
  ],
  سمك: ['ملوخية بالجمبري', 'بطاطس محمرة'],
};
const FSOUP = {
  فراخ: ['شوربة خضار بالفراخ', 'شوربة فريك بالفراخ', 'شوربة كريمة مشروم', 'شوربة لسان عصفور باللحمة'],
  لحمة: ['شوربة لسان عصفور باللحمة', 'شوربة كوارع', 'شوربة كريمة مشروم', 'شوربة عدس'],
  سمك: ['شوربة سي فود'],
};
const FRICE = { x: ['رز أبيض بالشعرية', 'رز بسمتي بالبهارات والمكسرات', 'رز معمر', 'رز بالخضار'], سمك: ['رز صيادية'] };
const SALADS = ['سلطة خضرا بلدي', 'طحينة', 'بابا غنوج', 'زبادي بالخيار والنعناع', 'مخلل وزيتون', 'تبولة', 'سلطة كرنب'];
const SWEETS = SW.map(s => s.n);
const fz = { guests: 8, fstyle: 'mix' };
let menu = null;
const fishOff = () => dislike.some(w => w === 'سمك' || w === 'جمبري');
const okD = n => !!byName(n);
// Salads this home eats: no hidden dish and nothing with a disliked ingredient.
const salads = () => SALADS.filter(x => okD(x) || SIDES[x]);
const RICEY = d => d && /مندي|برياني|كبسة|فتة|مقلوبة|فريك|صيادية|رز/.test(d.n);
function fPools() {
  const s = fz.fstyle,
    n = fz.guests,
    two = n >= 10;
  if (s === 'سمك')
    return { m1: FM['سمك'], m2: FM['جمبري'], side: FSIDE['سمك'], soup: FSOUP['سمك'], rice: FRICE['سمك'] };
  if (s === 'فراخ')
    return { m1: FM['فراخ'], m2: two ? FM['فراخ'] : null, side: FSIDE.x, soup: FSOUP['فراخ'], rice: FRICE.x };
  if (s === 'لحمة')
    return {
      m1: FM['لحمة'],
      m2: two ? FM['لحمة'].concat(['كفتة داوود باشا', 'لازانيا']) : null,
      side: FSIDE.x,
      soup: FSOUP['لحمة'],
      rice: FRICE.x,
    };
  return { m1: FM['فراخ'], m2: FM['لحمة'], side: FSIDE.x, soup: FSOUP['لحمة'], rice: FRICE.x };
}
// What ↻ has shown in each place of the menu, while the app is open.
let feastSeen = {};
function roll(k) {
  const P = fPools(),
    cur = menu[k],
    ids = [menu.m1, menu.m2, menu.side].filter(d => d && d !== cur).map(d => d.id);
  let round = false;
  const turn = (pool, now, best) => {
    const next = nextOf((feastSeen[k] = feastSeen[k] || []), pool, now, best);
    round = next.round;
    return next.id;
  };
  const pickD = list => {
    const p = (list || []).map(byName).filter(Boolean),
      q = p.filter(d => !ids.includes(d.id)).map(d => d.id);
    if (!q.length) return p.length ? rnd(p) : null;
    return byId0(
      turn(q, cur && cur.id, rest => {
        const f = rest.filter(id => fav.includes(id));
        return f.length && Math.random() < 0.5 ? rnd(f) : rnd(rest);
      }),
    );
  };
  const pickS = list => turn(list, cur, rnd);
  if (k === 'm1') menu.m1 = pickD(P.m1);
  if (k === 'm2') menu.m2 = P.m2 ? pickD(P.m2) : null;
  if (k === 'side') menu.side = pickD(P.side);
  if (k === 'soup') menu.soup = pickD(P.soup);
  if (k === 'rice') menu.rice = [menu.m1, menu.m2].some(RICEY) ? null : pickS(P.rice);
  if (k === 'sweet') menu.sweet = pickS(SWEETS);
  if (k === 'sal') {
    const base = fz.fstyle === 'سمك' ? ['طحينة'] : [];
    const rest = salads()
      .filter(x => !base.includes(x))
      .sort(() => Math.random() - 0.5);
    menu.sal = base.concat(rest).slice(0, 3);
  }
  if (/^sal\d$/.test(k)) {
    const i = +k[3],
      q = salads().filter(x => x === menu.sal[i] || !menu.sal.includes(x));
    menu.sal[i] = turn(q, menu.sal[i], rnd);
  }
  return round;
}
const rollAll = () => {
  menu = {};
  feastSeen = {};
  ['m1', 'm2', 'side', 'rice', 'soup', 'sal', 'sweet'].forEach(roll);
  if (menu.rice === undefined) menu.rice = null;
};
const fRice = n => byName(n) || { n, id: 'x:' + n, q: SIDES[n], ing: [], tg: [], t: 2 };
function fParts() {
  const n = fz.guests,
    mains = [menu.m1, menu.m2].filter(Boolean),
    sh = (mains.length > 1 ? 0.65 : 1) * 1.1;
  const P = [];
  mains.forEach(d => P.push({ ...d, _n: n * sh }));
  if (menu.side) P.push({ ...menu.side, _n: n * 0.6 });
  if (menu.soup) P.push({ ...menu.soup, _n: n * 0.8 });
  if (menu.rice) P.push({ ...fRice(menu.rice), _n: n * 0.8 });
  (menu.sal || []).forEach(x => P.push({ ...fRice(x), _n: n * 0.5 }));
  const sw = sweetByName(menu.sweet);
  if (sw) P.push({ ...sw, _n: n * 0.5 });
  return P;
}
const fAmt = d => {
  const it = shopItems([{ ...d, _n: fParts().find(p => p.id === d.id)._n }]).filter(i => i.c === 'm');
  return it.length ? 'تقريبًا ' + it.map(sLabel).join(' و') : '';
};
function fShop() {
  const items = shopItems(fParts());
  return SORD.split('')
    .map(c => [c, items.filter(i => i.c === c).map(sLabel)])
    .filter(g => g[1].length);
}
function fPlan() {
  const mains = [menu.m1, menu.m2].filter(Boolean),
    fish = mains.some(d => d.tg.includes('سمك')),
    meat = mains.some(d => !d.tg.includes('سمك')),
    L = [];
  const mar = mains.filter(d => !d.tg.includes('سمك') && /تبّلي|تبلي|تتبيل/.test(d.st.join(' '))).map(d => d.n),
    fmar = mains.filter(d => d.tg.includes('سمك') && /تبّلي|تبلي|تتبيل/.test(d.st.join(' '))).map(d => d.n),
    sw = sweetByName(menu.sweet),
    roll2 = menu.side && /محشي|ورق عنب|رقاق/.test(menu.side.n);
  L.push('قبلها بيومين: اشتري البقالة والعطارة' + (meat ? '، واللحمة والفراخ وخليهم في التلاجة' : '') + '.');
  const d1 = [];
  if (mar.length) d1.push('تبّلي ' + joinAr(mar) + ' وسيبيها في التلاجة');
  if (roll2) d1.push((/رقاق/.test(menu.side.n) ? 'جهّزي حشوة ' : 'جهّزي الحشو ولفّي ') + menu.side.n + ' (في التلاجة)');
  if (sw && sw.ch) d1.push('اعملي ' + sw.n + ' عشان محتاجة تلاجة ' + AD(sw.ch) + ' ساعات');
  if (fish) d1.push('اشتري السمك والجمبري بالليل ونضفيهم وخليهم في التلاجة');
  d1.push('اغسلي خضار السلطات');
  L.push('قبلها بيوم: ' + joinAr(d1) + '.');
  const long = mains.filter(d => d.t >= 3).map(d => d.n),
    short = mains.filter(d => d.t < 3).map(d => d.n);
  const d0 = [];
  if (fmar.length) d0.push('تبّلي ' + joinAr(fmar) + ' الصبح');
  if (sw && !sw.ch) d0.push('اعملي ' + sw.n + ' الصبح');
  if (menu.side) d0.push((roll2 ? 'اطبخي ' : 'اعملي ') + menu.side.n + ' الصبح (في التلاجة، وسخنيها كويس قبل الأكل)');
  if (long.length) d0.push('ابدئي ' + joinAr(long) + ' قبل الضيوف بـ٣ ساعات');
  if (short.length) d0.push(joinAr(short) + ' قبل الضيوف بساعة ونص');
  if (menu.soup) d0.push('الشوربة قبلها بساعة');
  if (menu.rice) d0.push(menu.rice + ' قبلها بنص ساعة');
  L.push('يوم العزومة: ' + joinAr(d0) + '.');
  L.push('آخر ربع ساعة: تتبيل السلطات وتسخين العيش.');
  return L;
}
const saveFeast = () =>
  store(
    'feast',
    menu && menu.m1
      ? {
          at: today(),
          fz: { ...fz },
          m1: menu.m1.id,
          m2: menu.m2 && menu.m2.id,
          side: menu.side && menu.side.id,
          soup: menu.soup && menu.soup.id,
          rice: menu.rice,
          sweet: menu.sweet,
          sal: menu.sal,
        }
      : null,
  );
// Brings back the last menu and replaces dishes that are gone.
// Returns how many were replaced, or -1 when there is no menu to show.
function loadFeast() {
  const F = load('feast', null);
  if (!F || !F.m1 || daysAgo(F.at) > 14) return -1;
  Object.assign(fz, F.fz || {});
  if (fishOff() && fz.fstyle === 'سمك') fz.fstyle = 'mix';
  menu = {
    m1: byId(F.m1),
    m2: F.m2 ? byId(F.m2) : null,
    side: F.side ? byId(F.side) : null,
    soup: F.soup ? byId(F.soup) : null,
    rice: F.rice ? (byName(F.rice) || { n: F.rice }).n : null,
    sweet: (sweetByName(F.sweet) || {}).n || null,
    sal: Array.isArray(F.sal) ? F.sal.map(x => (byName(x) || { n: x }).n).filter(x => salads().includes(x)) : [],
  };
  let fixed = 0;
  if (!menu.m1) {
    roll('m1');
    fixed++;
  }
  if (F.m2 && !menu.m2) {
    roll('m2');
    fixed++;
  }
  if (F.side && !menu.side) {
    roll('side');
    fixed++;
  }
  if (F.soup && !menu.soup) {
    roll('soup');
    fixed++;
  }
  if (!menu.sweet) {
    roll('sweet');
  }
  if (menu.sal.length < 3) roll('sal');
  return menu.m1 ? fixed : -1;
}
function clearFeast() {
  menu = null;
  saveFeast();
}
