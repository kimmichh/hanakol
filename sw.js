// Offline cache. The page comes from the network first, with the saved copy as fallback.
// Icons, manifest and fonts come from the cache first and refresh in the background.
const C = 'hanakol-v2';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-180.png',
  './icon-32.png',
];
const ROOT = new URL('./', self.location).pathname;

self.addEventListener('install', e => {
  e.waitUntil(
    caches
      .open(C)
      .then(c => c.addAll(CORE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches
      .keys()
      .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const save = (key, res) =>
  caches
    .open(C)
    .then(c => c.put(key, res))
    .catch(() => {});

async function page(e) {
  const saved = () => caches.match('./index.html');
  try {
    const res = await fetch(e.request);
    // Only a good copy of the app itself may replace the saved one.
    if (res.ok) e.waitUntil(save('./index.html', res.clone()));
    return res.status >= 500 ? (await saved()) || res : res;
  } catch (err) {
    return (await saved()) || Response.error();
  }
}

async function asset(e) {
  const hit = await caches.match(e.request);
  const net = fetch(e.request).then(res => {
    if (res.ok || res.type === 'opaque') e.waitUntil(save(e.request, res.clone()));
    return res;
  });
  if (!hit) return net;
  e.waitUntil(net.catch(() => {}));
  return hit;
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  const own = u.origin === self.location.origin;
  if (!own && !/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  const isApp = own && (u.pathname === ROOT || u.pathname === ROOT + 'index.html');
  if (e.request.mode === 'navigate' && isApp) e.respondWith(page(e));
  else e.respondWith(asset(e));
});
