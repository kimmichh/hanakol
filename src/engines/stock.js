let kit = load('kit', { at: null, keys: [], tags: [], draft: null });
kit.keys = SA(kit.keys);
kit.tags = SA(kit.tags);
if (typeof kit.at !== 'string') kit.at = null;
if (!isObj(kit.draft) || !Array.isArray(kit.draft.sel) || !Array.isArray(kit.draft.more)) kit.draft = null;
const KDAYS = { m: 7, d: 7, v: 5, f: 5, b: 4, z: 60 };
if (kit.at && kit.tags.length && daysAgo(kit.at) >= KDAYS.m) {
  wkHave = wkHave.filter(t => !kit.tags.includes(t));
  store('wkhave', wkHave);
  kit.tags = [];
  store('kit', kit);
}
const kitOk = k => kit.at && daysAgo(kit.at) < (KDAYS[k[0]] || 30) && kit.keys.includes(k);
let inv = load('inv', { have: [], out: [] });
inv.have = SA(inv.have);
inv.out = SA(inv.out);
if (!isObj(inv.at)) inv.at = {};
{
  const T = today();
  inv.have.forEach(k => {
    if (!inv.at[k]) inv.at[k] = T;
  });
  const keep = inv.have.filter(k => daysAgo(inv.at[k]) < (k[0] === 's' ? 60 : 30));
  inv.have.filter(k => !keep.includes(k)).forEach(k => delete inv.at[k]);
  if (keep.length !== inv.have.length) {
    inv.have = keep;
  }
  store('inv', inv);
}
const saveInv = () => store('inv', inv);
