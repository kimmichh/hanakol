// The one dish being cooked right now, and the last finished one so it can be undone.
let cooking = load('cooking', null);
if (cooking && typeof cooking.id !== 'string') cooking = null;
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
      .filter(h => daysAgo(h.d) < 30),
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
