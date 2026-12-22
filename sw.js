// موديلي - ذاكرة الموقع (service worker)
// ملفات التطبيق (اللي أساميها فيها رقم) بتنحفظ وبتفتح بدون نت. الصفحة نفسها بتنجاب من النت أول، ولو ما في نت من الذاكرة.
// البيانات (Supabase) ما بتمر من هون، التطبيق بيحفظها لحاله.
const CACHE = 'modeli-v1';
// التطبيق ساكن تحت مجلد على الدومين (مثلاً /modeli-web)
const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, '');

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE + '/')) return;

  // الصفحة: من النت أول
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const net = fetch(req).then(async (res) => { if (res.ok) { const c = await caches.open(CACHE); await c.put(BASE + '/', res.clone()); } return res; });
      const old = await caches.match(BASE + '/');
      if (!old) return net;
      // النت بطيء: بنفتح من النسخة اللي على الجوال، والجديدة بتنحفظ للمرة الجاية
      const wait = new Promise((r) => setTimeout(() => r(old), 900));
      e.waitUntil(net.catch(() => {}));
      return Promise.race([net.catch(() => old), wait]);
    })());
    return;
  }

  // ملفات التطبيق والخطوط والأيقونات: من الذاكرة أول
  const p = url.pathname.slice(BASE.length);
  if (p.startsWith('/_expo/') || p.startsWith('/assets/') || /\.(png|ico|ttf|woff2?|json)$/.test(url.pathname)) {
    e.respondWith((async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) { const c = await caches.open(CACHE); c.put(req, res.clone()); }
      return res;
    })());
  }
});

// ===== الإشعارات =====
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'موديلي';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '',
    icon: BASE + '/icon-192.png',
    badge: BASE + '/icon-192.png',
    lang: 'ar', dir: 'rtl',
    data: { url: (d.data && d.data.url) || d.url || '/' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if ('focus' in c) { await c.focus(); c.postMessage({ type: 'open', url }); return; }
    }
    await self.clients.openWindow(BASE + url);
  })());
});
