// What the house remembers about its cooking: the album, the last 30 days, and a note on a dish.
let notes = load('notes', {});
Object.keys(notes).forEach(k => {
  if (typeof notes[k] !== 'string' || !notes[k].trim()) delete notes[k];
});
function setNote(id, text) {
  const t = text.trim().slice(0, 300);
  if (t) notes[id] = t;
  else delete notes[id];
  store('notes', notes);
}
// Every dish cooked and still known, latest first: { d, n: times, last: days ago }.
function cooked(days = Infinity) {
  const all = new Map();
  hist.forEach(h => {
    const d = byId0(h.id),
      last = daysAgo(h.d);
    if (!d || last >= days) return;
    const o = all.get(h.id);
    if (o) {
      o.n++;
      o.last = Math.min(o.last, last);
    } else all.set(h.id, { d, n: 1, last });
  });
  return [...all.values()].sort((a, b) => a.last - b.last);
}
// Dishes not tried yet that could still be suggested, sweets and drinks at the end.
const untried = () => dishes.concat(EXTRA()).filter(d => !isCooked(d.id));
// The last 30 days in numbers, or null when there is too little to tell.
function recap() {
  const list = cooked(30),
    meals = list.reduce((s, o) => s + o.n, 0);
  if (meals < 4) return null;
  const top = list.slice().sort((a, b) => b.n - a.n || a.last - b.last);
  return { meals, kinds: list.length, top: top.slice(0, 3).map(o => ({ id: o.d.id, n: o.n })) };
}
