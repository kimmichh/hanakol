const stats = load('stats', { days: [], ok: 0, chg: 0, spin: 0, feast: 0 });
stats.days = SA(stats.days);
['ok', 'chg', 'spin', 'feast'].forEach(k => {
  if (typeof stats[k] !== 'number') stats[k] = 0;
});
const bump = k => {
  stats[k] = (stats[k] || 0) + 1;
  store('stats', stats);
};
let hist = load('hist', []).filter(h => isObj(h) && typeof h.id === 'string' && typeof h.d === 'string');
{
  const t0 = new Date(),
    k = t0.getFullYear() + '-' + (t0.getMonth() + 1) + '-' + t0.getDate();
  if (!stats.days.includes(k)) {
    stats.days.push(k);
    stats.days = stats.days.slice(-60);
    store('stats', stats);
  }
}
let rate = load('rate', {});
Object.keys(rate).forEach(k => {
  if (![1, 0, -1].includes(rate[k])) delete rate[k];
});
const rv = d => (rate[d.id] === 1 ? 3 : rate[d.id] === -1 ? -8 : 0);
const RATES = [
  [1, '😋 حلوة'],
  [0, '😐 عادي'],
  [-1, '👎 لأ'],
];
const recent = () => hist.filter(h => daysAgo(h.d) < 7).map(h => h.id);
function setHist(list) {
  hist = list;
  store('hist', hist);
}
// Two years are kept: the album and "how long since" read it.
const HIST_DAYS = 730;
const isCooked = id => hist.some(h => h.id === id);
// Days since the dish was last cooked, or null if it never was.
const sinceCooked = id => {
  const days = hist.filter(h => h.id === id).map(h => daysAgo(h.d));
  return days.length ? Math.min(...days) : null;
};
