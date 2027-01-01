// Export, validation and restore of a backup file.
// Every stored key and its empty shape. A new `hnakl.*` key must be added here or backups lose it.
const SAVED = {
  custom: [],
  hidden: [],
  hist: [],
  prefs: {},
  stats: {},
  dislike: [],
  fav: [],
  week: null,
  wkhave: [],
  pantry: {},
  cooking: null,
  rate: {},
  notes: {},
  challenge: null,
  inv: {},
  kit: {},
  feast: null,
  ramadan: {},
  state: null,
};
// `photos` (id -> data URL) travels beside the data. Older versions of the app ignore it.
function exportBackup(photos = {}) {
  const data = {};
  savedKeys().forEach(k => {
    if (k !== 'state') data['hnakl.' + k] = readRaw(k);
  });
  return JSON.stringify({ app: 'hanakol', v: 1, at: new Date().toISOString(), data, photos });
}
// The pictures in a file that parseBackup already accepted.
function photosIn(text) {
  const { photos } = JSON.parse(text);
  return isObj(photos) ? Object.fromEntries(Object.entries(photos).filter(([, v]) => isPhoto(v))) : {};
}
// Returns the checked contents, or throws: 'newer' for a file from a later version, 'invalid' for anything else.
function parseBackup(text) {
  const parse = s => {
    try {
      return JSON.parse(s);
    } catch (e) {
      throw new Error('invalid');
    }
  };
  const j = parse(text);
  if (!isObj(j) || j.app !== 'hanakol' || !j.data) throw new Error('invalid');
  if (+j.v > 1) throw new Error('newer');
  if (!isObj(j.data)) throw new Error('invalid');
  const out = {};
  Object.keys(j.data).forEach(k => {
    const name = k.replace(/^hnakl\./, '');
    if (!Object.hasOwn(SAVED, name)) return;
    const v = typeof j.data[k] === 'string' ? parse(j.data[k]) : j.data[k];
    if (!shapeOk(v, SAVED[name])) throw new Error('invalid');
    out[name] = v;
  });
  if (!Object.keys(out).length) throw new Error('invalid');
  if (out.prefs && typeof out.prefs.name === 'string') out.prefs.name = out.prefs.name.trim().slice(0, 20);
  return out;
}
