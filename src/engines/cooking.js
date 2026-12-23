// The one dish being cooked right now, and the last finished one so it can be undone.
let cooking = load('cooking', null);
if (cooking && typeof cooking.id !== 'string') cooking = null;
if (cooking)
  cooking.timers = (Array.isArray(cooking.timers) ? cooking.timers : []).filter(
    t => isObj(t) && [t.i, t.m, t.end].every(Number.isFinite),
  );
let lastDone = null;
const saveCooking = () => store('cooking', cooking);
// Returns the ingredients the pantry cannot cover.
function startCooking(id) {
  const d = byId0(id),
    short = d ? shortOf(d, prefs.ppl || 4) : [];
  cooking = { id, ppl: prefs.ppl || 4, miss: [...new Set((missing[id] || []).concat(short))], steps: [], at: today() };
  saveCooking();
  return short;
}
// `list` is 'miss' or 'steps'. Returns whether the entry is now on.
function toggleCooking(list, i) {
  const k = cooking[list].indexOf(i);
  k < 0 ? cooking[list].push(i) : cooking[list].splice(k, 1);
  saveCooking();
  return k < 0;
}
// Times worth a timer in a step, in minutes: 3 minutes to 4 hours. For a range, the shorter one.
function minutesIn(text) {
  const t = text.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)),
    out = [],
    re =
      /(?:(\d+) (?:لـ|-|أو) ?)?(\d+) (دقيقة|دقايق|ساعات|ساعة)|(ربع|نص|تلت) ساعة|(ساعتين)|(?:^|[^\u0621-\u064A])ساعة(?![\u0621-\u064A])( ونص| وربع)?/g;
  for (const [, low, n, unit, part, two, extra] of t.matchAll(re)) {
    const m = n
      ? +(low || n) * (unit[0] === 'س' ? 60 : 1)
      : part
        ? { ربع: 15, تلت: 20, نص: 30 }[part]
        : two
          ? 120
          : 60 + ({ ' ونص': 30, ' وربع': 15 }[extra] || 0);
    if (m >= 3 && m <= 240 && !out.includes(m)) out.push(m);
  }
  return out;
}
function stopTimer(i, m) {
  cooking.timers = (cooking.timers || []).filter(t => t.i !== i || t.m !== m);
  saveCooking();
}
function startTimer(i, m) {
  stopTimer(i, m);
  cooking.timers.push({ i, m, end: Date.now() + m * 60000 });
  saveCooking();
}
function setCookingPeople(n) {
  cooking.ppl = n;
  saveCooking();
}
function cancelCooking() {
  cooking = null;
  saveCooking();
}
// Logs the dish on `day` and takes its staples from the pantry. Returns the staples that ran low.
function finishCooking(day) {
  const d = byId0(cooking.id);
  lastDone = {
    hist: hist.slice(),
    lv: { ...pantry.lv },
    asked: pantry.asked.slice(),
    cooking: JSON.parse(JSON.stringify(cooking)),
  };
  setHist(
    hist
      .filter(h => !(h.d === day && h.id === cooking.id))
      .concat({ id: cooking.id, d: day })
      .filter(h => daysAgo(h.d) < HIST_DAYS),
  );
  const low = d ? cookPantry(d, cooking.ppl) : [];
  cancelCooking();
  return low;
}
function undoCooking() {
  setHist(lastDone.hist);
  pantry.lv = lastDone.lv;
  pantry.asked = lastDone.asked;
  savePantry();
  cooking = lastDone.cooking;
  saveCooking();
  lastDone = null;
}
