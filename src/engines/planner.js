const WD = ['السبت', 'الحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة'];
let week = load('week', null);
if (week && (!Array.isArray(week.ids) || typeof week.start !== 'string')) week = null;
let wkHave = SA(load('wkhave', []));
const protOf = d => ['سمك', 'فراخ', 'لحمة', 'مفروم', 'بقول'].find(t => d.tg.includes(t)) || 'خضار';
const protKey = d => {
  const p = protOf(d);
  return p === 'مفروم' ? 'لحمة' : p;
};
const weekPool = () => {
  const base = dishes.filter(
    d =>
      (d.ml || 'g').includes('g') &&
      !/سندوتش|برجر|هوت دوج|بيتزا|كريب|سلطة|بطاطس محمرة|بابا غنوج|حمص بالطحينة|بطارخ|بطاطا|خضار سوتيه|زبادي|رز بالخضار|رز بسمتي|تبولة/.test(
        d.n,
      ),
  );
  if (!wkHave.some(t => PROTS.includes(t))) return base;
  const f = base.filter(d => fitsHave(d, wkHave));
  return f.length >= 7 ? f : base;
};
function fitDay(i, days, pool, ex) {
  const used = days
      .filter(Boolean)
      .map(x => x.id)
      .concat(ex ? [ex] : []),
    cnt = {};
  days.forEach((x, j) => {
    if (x && j !== i) {
      const k = protKey(x);
      cnt[k] = (cnt[k] || 0) + 1;
    }
  });
  const prev = days[i - 1],
    next = days[i + 1],
    rec = recent();
  const ok = pool.filter(
    d =>
      !used.includes(d.id) &&
      !rec.includes(d.id) &&
      (!prev || protKey(prev) !== protKey(d)) &&
      (!next || protKey(next) !== protKey(d)) &&
      (cnt[protKey(d)] || 0) < (wkHave.some(t => PROTS.includes(t)) ? 3 : protKey(d) === 'سمك' ? 1 : 2),
  );
  const sc = d =>
    Math.random() * 2 +
    (fav.includes(d.id) ? 2 : 0) +
    rv(d) +
    d.tg.filter(t => wkHave.includes(t)).length * 1.5 +
    (i === 6 && d.t >= 2 ? 2 : 0) +
    ((i === 2 || i === 4) && d.t === 1 ? 2 : 0) -
    (i === 6 && d.t === 1 ? 1 : 0);
  const c = ok.length ? ok : pool.filter(d => !used.includes(d.id));
  return c.sort((a, b) => sc(b) - sc(a))[0];
}
// What ↻ has shown on each day, while the app is open.
let weekSeen = {};
// Changes one day of the week. Returns null when there is nothing else to offer.
function swapDay(i) {
  const days = weekDays(),
    old = days[i],
    others = days.map((d, j) => (j === i ? null : d)),
    pool = weekPool()
      .filter(d => !others.some(x => x && x.id === d.id))
      .map(d => d.id);
  const next = nextOf(
    (weekSeen[i] = weekSeen[i] || []),
    pool,
    old && old.id,
    rest =>
      fitDay(
        i,
        others,
        weekPool().filter(d => rest.includes(d.id)),
      ).id,
  );
  if (!next.id || (old && next.id === old.id)) return null;
  week.ids[i] = next.id;
  store('week', week);
  return next;
}
function newWeek() {
  weekSeen = {};
  const pool = weekPool(),
    days = Array(7).fill(null),
    ti = (new Date().getDay() + 1) % 7;
  for (let i = ti; i < 7; i++) days[i] = fitDay(i, days, pool) || null;
  week = { start: key(satOf(new Date())), ids: days.map(d => (d ? d.id : null)) };
  store('week', week);
}
function weekDays() {
  return week ? week.ids.map(byId0) : [];
}
