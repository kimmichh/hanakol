// Offline cache. The page comes from the network first. The saved copy is used when the network fails,
// answers with an error, or takes longer than SLOW.
// Icons, manifest and fonts come from the cache first and refresh in the background.
const C = 'hanakol-v3';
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
const SLOW = 3000;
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

const saved = () => caches.match('./index.html');

// Saves a good copy of the app. Returns true when it differs from the one saved before.
async function keep(res) {
  const old = await saved();
  const same = old && (await old.text()) === (await res.clone().text());
  if (!same) await save('./index.html', res);
  return !!old && !same;
}

async function page(e) {
  let usedSaved = false;
  const net = fetch(e.request);
  e.waitUntil(
    net
      .then(res => res.ok && keep(res.clone()))
      .then(async changed => {
        const client = changed && usedSaved && (await self.clients.get(e.resultingClientId));
        if (client) client.postMessage('new-version');
      })
      .catch(() => {}),
  );
  const copy = await saved();
  if (!copy) return net;
  const res = await Promise.race([net.catch(() => null), new Promise(r => setTimeout(r, SLOW))]);
  if (res && res.status < 500) return res;
  usedSaved = true;
  return copy;
}

self.addEventListener('message', e => {
  if (e.data !== 'check') return;
  e.waitUntil(
    fetch('./', { cache: 'no-cache' })
      .then(res => res.ok && keep(res))
      .then(changed => changed && e.source.postMessage('new-version'))
      .catch(() => {}),
  );
});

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
