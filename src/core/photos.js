// Pictures of the family's own cooking, one per dish: id -> JPEG data URL. Too big for localStorage, so IndexedDB.
// Everything answers with a promise and fails with the browser's own error.
const photoDb = () =>
  new Promise((ok, no) => {
    const r = indexedDB.open('hanakol', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('photos');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
async function inPhotos(mode, work) {
  const db = await photoDb();
  try {
    return await new Promise((ok, no) => {
      const t = db.transaction('photos', mode),
        r = work(t.objectStore('photos'));
      t.oncomplete = () => ok(r && r.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  } finally {
    db.close();
  }
}
const isPhoto = v => typeof v === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v);
const getPhoto = id => inPhotos('readonly', s => s.get(id));
const photoIds = () => inPhotos('readonly', s => s.getAllKeys());
const putPhotos = all =>
  inPhotos('readwrite', s => Object.entries(all).forEach(([id, v]) => void (isPhoto(v) && s.put(v, id))));
const dropPhoto = id => inPhotos('readwrite', s => void s.delete(id));
async function allPhotos() {
  const out = {};
  for (const id of await photoIds()) out[id] = await getPhoto(id);
  return out;
}
