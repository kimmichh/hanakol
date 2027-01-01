// ingredients marked as missing, by recipe id
let missing = {};
const hr = new Date().getHours();
// In Ramadan `f` is suhoor and `g` is iftar.
const ans = {
  meal: isRam() ? (hr < 5 || hr >= 20 ? 'f' : 'g') : hr < 11 ? 'f' : hr < 18 ? 'g' : 'a',
  time: null,
  have: [],
  mood: null,
};
let shown = [];
const PROTS = ['فراخ', 'لحمة', 'مفروم', 'سمك', 'بيض', 'طيور'];
const fitsHave = (d, have) => {
  if (!have.length) return true;
  const ps = d.tg.filter(t => PROTS.includes(t));
  if (!ps.length) return true;
  return ps.every(t => have.includes(t) || (t === 'مفروم' && have.includes('لحمة')));
};
const isSide = d => (d.ml || '').includes('s');
let relaxed = [];
const RLX = { mood: 'المزاج', time: 'الوقت', have: 'اللي في البيت', meal: 'الوجبة' };
function askFilter(pool, skip) {
  skip = skip || [];
  if (ans.meal && !skip.includes('meal')) {
    pool = pool.filter(d => (d.ml || 'g').includes(ans.meal));
    if (ans.meal === 'f' && isRam()) pool = pool.filter(d => SUHOOR.includes(d.n) || d.id[0] === 'u');
  }
  if (ans.have.length && !skip.includes('have')) {
    const hp = ans.have.filter(t => PROTS.includes(t)).concat(ans.have.includes('لحمة') ? ['مفروم'] : []);
    pool = pool.filter(
      d => fitsHave(d, ans.have) && (hp.length ? d.tg.some(t => hp.includes(t)) : d.tg.some(t => ans.have.includes(t))),
    );
  }
  if (ans.time && !skip.includes('time')) pool = pool.filter(d => d.t <= +ans.time);
  if (ans.mood && ans.mood !== 'd' && !skip.includes('mood')) pool = pool.filter(d => d.m === ans.mood);
  return pool;
}
function askPool() {
  const rec = recent();
  let base = dishes.filter(d => !rec.includes(d.id));
  for (const b of base.length ? [base, dishes] : [dishes]) {
    for (const skip of [[], ['mood'], ['mood', 'time'], ['mood', 'time', 'meal'], ['mood', 'time', 'meal', 'have']]) {
      if (skip.length && !ans[skip[skip.length - 1]] && !(skip[skip.length - 1] === 'have' && ans.have.length))
        continue;
      const p = askFilter(b, skip);
      if (p.length) {
        relaxed = skip.filter(k => (k === 'have' ? ans.have.length : ans[k] && ans[k] !== 'd'));
        return p;
      }
    }
  }
  relaxed = [];
  return dishes.slice();
}
function pick(cur) {
  let pool = askPool();
  const fresh = pool.filter(d => !shown.includes(d.id));
  if (fresh.length) pool = fresh;
  else {
    shown = [];
    const g = pool.filter(d => d.id !== cur);
    if (g.length) pool = g;
  }
  // Nothing new for two weeks: lean a little towards a dish the house has not tried.
  const firstDay = {};
  hist.forEach(h => (firstDay[h.id] = Math.max(firstDay[h.id] ?? 0, daysAgo(h.d))));
  const breakLoop = hist.length >= 5 && Object.values(firstDay).every(n => n >= 14);
  const helps = challengeTest();
  const sc = d => {
    let s =
      Math.random() * 1.5 +
      (fav.includes(d.id) ? 2 : 0) +
      rv(d) +
      (helps(d) ? 2.5 : 0) +
      (breakLoop && !(d.id in firstDay) ? 1.5 : 0);
    if (ans.meal) {
      s += (d.ml || 'g').includes(ans.meal) ? 5 : -5;
    }
    if (isSide(d)) s -= 7;
    if (ans.time) {
      s += d.t <= +ans.time ? 3 : -4;
    }
    if (ans.mood && ans.mood !== 'd') {
      s += d.m === ans.mood ? 3 : -3;
    }
    if (ans.have.length) {
      const hit = d.tg.filter(t => ans.have.includes(t)).length,
        miss = d.tg.length - hit;
      s += hit * 2 - miss * 1.5;
      if (!miss) s += 3;
    }
    return s;
  };
  return pool.map(d => [sc(d), d]).sort((a, b) => b[0] - a[0])[0][1];
}
const HAVEN = {
  فراخ: 'الفراخ',
  لحمة: 'اللحمة',
  مفروم: 'اللحمة المفرومة',
  سمك: 'السمك',
  طيور: 'الطيور',
  بيض: 'البيض',
  رز: 'الرز',
  مكرونة: 'المكرونة',
  خضار: 'الخضار',
  بقول: 'البقول',
  جبن: 'الجبنة',
};
const longSince = n =>
  n < 14
    ? 'أكتر من أسبوع'
    : n < 21
      ? 'أسبوعين'
      : n < 30
        ? '٣ أسابيع'
        : n < 60
          ? 'شهر'
          : n < 90
            ? 'شهرين'
            : Math.floor(n / 30) <= 10
              ? AD(Math.floor(n / 30)) + ' شهور'
              : n < 365
                ? AD(Math.floor(n / 30)) + ' شهر'
                : 'أكتر من سنة';
function why(d) {
  if (relaxed.length) return 'مفيش حاجة على كل اختياراتك، فدي أقرب حاجة من غير ' + joinAr(relaxed.map(k => RLX[k]));
  const p = [];
  if (ans.time && d.t <= +ans.time) p.push('على قد وقتك');
  const hit = (ans.have || [])
    .filter(t => d.tg.includes(t) || (t === 'لحمة' && d.tg.includes('مفروم')))
    .map(t => HAVEN[t])
    .filter(Boolean);
  if (hit.length) p.push('فيها ' + joinAr(hit) + ' اللي عندك');
  if (ans.mood && d.m === ans.mood) p.push('مناسبة لمزاجك');
  if (challengeTest()(d)) p.push('تنفع في التحدي');
  const ago = sinceCooked(d.id);
  if (ago >= 7) p.push('بقالكم ' + longSince(ago) + ' ماطبختوهاش');
  // the log used to keep 30 days only, so "new" is said once it reaches back two months
  else if (ago == null && hist.some(h => daysAgo(h.d) >= 60)) p.push('جديدة عليكم');
  if (!p.length && ans.meal && (d.ml || '').includes(ans.meal)) p.push('تنفع ' + MEAL[ans.meal]);
  return p.length ? p.join('، و') : 'اختيار حلو لليوم';
}
function wheelPool() {
  const ml = ans.meal === 'sw' || ans.meal === 'dr' ? 'g' : ans.meal,
    rc = recent(),
    main = dishes.filter(d => !isSide(d)),
    p1 = main.filter(d => !rc.includes(d.id) && (d.ml || 'g').includes(ml));
  if (p1.length >= 8) return [p1, 0];
  const p2 = main.filter(d => (d.ml || 'g').includes(ml));
  if (p2.length >= 8) return [p2, 0];
  return [p2.concat(main.filter(d => !p2.includes(d))), p2.length];
}
// questions adapt to the meal: desserts get dessert ingredients and moods, breakfast gets breakfast ingredients
const SWHAVE = [
  ['دقيق', /دقيق/],
  ['سميد', /سميد/],
  ['لبن', /لبن/],
  ['بيض', /بيض/],
  ['زبدة / سمنة', /زبدة|سمن/],
  ['شوكولاتة / كاكاو', /شوكولاتة|كاكاو/],
  ['بسكويت / توست', /بسكويت|توست/],
  ['قشطة / كريمة', /قشطة|كريمة/],
  ['مكسرات', /مكسرات|عين جمل|فستق|لوز/],
  ['فاكهة', /فاكهة|برتقال|موز|فراولة/],
  ['كنافة / جلاش / قطايف / رقاق', /كنافة|جلاش|قطايف|رقاق/],
];
const SWMOOD = [
  ['xc', 'حاجة ساقعة', /مهلبية|رز بلبن|كريم كراميل|تورتة البسكويت|سلطة فواكه|تشيز كيك|بودنج|عيش السرايا/],
  ['xh', 'حاجة سخنة', /أم علي|بسبوسة|كنافة|بقلاوة|جلاش|مولتن|فطير بالسكر|بلح الشام|لقمة القاضي|قطايف/],
  ['xn', 'من غير فرن', /مهلبية|رز بلبن|تورتة البسكويت|سلطة فواكه|تشيز كيك|بودنج|بلح الشام|لقمة القاضي|قطايف/],
  ['xl', 'حاجة خفيفة', /سلطة فواكه|مهلبية|رز بلبن|كيكة الزبادي|كيكة برتقال|كريم كراميل/],
];
const DRHAVE = [
  ['لبن', /لبن|آيس كريم/],
  ['فواكه', /فاكهة|فراولة|مانجا|موز|جوافة|برتقال/],
  ['ليمون', /ليمون/],
  ['نعناع', /نعناع/],
  ['قهوة / نسكافيه', /قهوة|نسكافيه|بن /],
  ['شاي', /شاي/],
  ['كاكاو / شوكولاتة', /كاكاو|شوكولاتة/],
  ['زبادي', /زبادي/],
  ['تمر', /تمر /],
  ['عسل', /عسل/],
  ['أعشاب (كركديه / ينسون / قرفة)', /كركديه|ينسون|قرفة|جنزبيل|عرقسوس|خروب|تمر هندي/],
];
const DRMOOD = [
  ['xc', 'ساقع', 'c'],
  ['xh', 'سخن', 'h'],
  ['xn', 'عصير طبيعي', 'n'],
  ['xs', 'صحي', 's'],
];
const FHAVE = { بيض: 'بيض', جبن: 'جبن / لبن', بقول: 'فول / عدس', خضار: 'خضار', لحمة: 'سجق / بسطرمة / كبدة' };
let shownSw = [],
  shownDr = [];
function sweetPool() {
  const nr = a => {
    const rc = recent();
    let b = a.filter(s => rate[s.id] !== -1 && !rc.includes(s.id));
    if (!b.length) b = a.filter(s => rate[s.id] !== -1);
    return b.length ? b : a;
  };
  let p = SW.filter(s => !ans.time || (s.t <= +ans.time && (+ans.time >= 3 || !s.ch)));
  if (!p.length) p = SW.slice();
  if (ans.meal !== 'sw') return nr(p);
  const m = SWMOOD.find(t => t[0] === ans.swMood);
  if (m) {
    const f = p.filter(s => m[2].test(s.n));
    if (f.length) p = f;
  }
  const hv = (ans.swHave || []).map(v => SWHAVE.find(t => t[0] === v)).filter(Boolean);
  if (hv.length) {
    const sc = s => {
      const txt = s.ing.join('، ');
      return hv.filter(t => t[1].test(txt)).length;
    };
    const mx = Math.max(...p.map(sc));
    if (mx > 0) p = p.filter(s => sc(s) === mx);
  }
  return nr(p);
}
function drinkPool() {
  const nr = a => {
    const rc = recent();
    let b = a.filter(x => rate[x.id] !== -1 && !rc.includes(x.id));
    if (!b.length) b = a.filter(x => rate[x.id] !== -1);
    return b.length ? b : a;
  };
  let p = DR.filter(x => !ans.time || x.t <= +ans.time);
  if (!p.length) p = DR.slice();
  const m = DRMOOD.find(t => t[0] === ans.drMood);
  if (m) {
    const f = p.filter(x => x.k.includes(m[2]));
    if (f.length) p = f;
  }
  const hv = (ans.drHave || []).map(v => DRHAVE.find(t => t[0] === v)).filter(Boolean);
  if (hv.length) {
    const sc = x => {
      const t = x.n + ' ' + x.ing.join('، ');
      return hv.filter(h => h[1].test(t)).length;
    };
    const mx = Math.max(...p.map(sc));
    if (mx > 0) p = p.filter(x => sc(x) === mx);
  }
  return nr(p);
}
const LOOSE = {
  main: { mood: ['mood', 'المزاج'], have: ['have', 'اللي في البيت'], time: ['time', 'الوقت'] },
  sw: { mood: ['swMood', 'المزاج'], have: ['swHave', 'اللي عندك'], time: ['time', 'الوقت'] },
  dr: { mood: ['drMood', 'المزاج'], have: ['drHave', 'اللي عندك'], time: ['time', 'الوقت'] },
};
const poolOf = k => (k === 'sw' ? sweetPool() : k === 'dr' ? drinkPool() : askPool());
// Up to 8 shuffled dishes for the wheel: ones that suit the meal first, then favourites.
function pickWheel() {
  const [src, few] = wheelPool();
  if (few) {
    const own = src.slice(0, few).sort(() => Math.random() - 0.5),
      rest = src.slice(few).sort(() => Math.random() - 0.5);
    return own
      .concat(rest)
      .slice(0, Math.min(8, src.length))
      .sort(() => Math.random() - 0.5);
  }
  const sh = src.slice().sort(() => Math.random() - 0.5),
    fv = sh.filter(d => fav.includes(d.id)).slice(0, 4);
  return fv
    .concat(sh.filter(d => !fv.includes(d)))
    .slice(0, Math.min(8, src.length))
    .sort(() => Math.random() - 0.5);
}
// Lets already shown suggestions come up again. `kind` is 'main', 'sw' or 'dr'.
function forgetShown(kind) {
  if (kind === 'sw') shownSw = [];
  else if (kind === 'dr') shownDr = [];
  else {
    const now = askPool().map(d => d.id);
    shown = shown.filter(id => !now.includes(id));
  }
}
const setShown = ids => {
  shown = ids;
};
// Three different choices for the family to vote on, with different main ingredients where possible.
function pickThree(not = []) {
  const kind = ans.meal === 'sw' || ans.meal === 'dr' ? ans.meal : 'main',
    all = poolOf(kind).filter(d => kind !== 'main' || !isSide(d)),
    fresh = all.filter(d => !not.includes(d.id)),
    rest = (fresh.length >= 3 ? fresh : all).slice().sort(() => Math.random() - 0.5),
    out = [];
  for (const strict of [true, false])
    for (const d of rest)
      if (out.length < 3 && !out.includes(d) && !(strict && kind === 'main' && out.some(o => o.tg[0] === d.tg[0])))
        out.push(d);
  return out;
}
