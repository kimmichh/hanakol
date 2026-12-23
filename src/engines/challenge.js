// One small optional challenge at a time. It is counted from the cooking log, ends by itself, and never blames.
const MEATS = ['لحمة', 'مفروم', 'فراخ', 'طيور', 'سمك'];
const CHALLENGES = {
  new: { name: '٣ أكلات جديدة', hint: 'أكلات مش في سجل الطبخ عندكم', goal: 3, fits: d => !isCooked(d.id) },
  light: {
    name: '٣ أكلات من غير لحوم',
    hint: 'لا لحمة ولا فراخ ولا سمك',
    goal: 3,
    fits: d => !d.kind && !d.tg.some(t => MEATS.includes(t)),
  },
  beans: { name: 'أكلتين بقول', hint: 'فول، عدس، لوبيا، فاصوليا…', goal: 2, fits: d => d.tg.includes('بقول') },
};
const CH_DAYS = 14;
let challenge = load('challenge', null);
if (!challenge || !Object.hasOwn(CHALLENGES, challenge.k) || typeof challenge.at !== 'string') challenge = null;
function setChallenge(k) {
  challenge = k ? { k, at: today() } : null;
  store('challenge', challenge);
}
// { k, name, hint, goal, done: dish ids, left: days } or null. Runs out quietly after two weeks.
function challengeNow() {
  if (!challenge) return null;
  const from = daysAgo(challenge.at),
    c = CHALLENGES[challenge.k],
    since = hist.filter(h => daysAgo(h.d) <= from),
    before = hist.filter(h => daysAgo(h.d) > from).map(h => h.id),
    ids = [...new Set(since.map(h => h.id))],
    done = ids.filter(id => {
      const d = byId0(id);
      return d && (challenge.k === 'new' ? !before.includes(id) : c.fits(d));
    });
  if (done.length < c.goal && from >= CH_DAYS) return null;
  return {
    k: challenge.k,
    name: c.name,
    hint: c.hint,
    goal: c.goal,
    done: done.slice(0, c.goal),
    left: CH_DAYS - from,
  };
}
// A test for dishes that would move the running challenge on. Work it out once, then ask about many dishes.
function challengeTest() {
  const now = challengeNow();
  if (!now || now.done.length >= now.goal) return () => false;
  return d => !now.done.includes(d.id) && CHALLENGES[now.k].fits(d);
}
