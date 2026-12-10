/* 星谕 Service Worker —— 全站预缓存，离线可用。version 变化时清旧缓存。 */
const CACHE = 'xingyu-v2-2a980d2f0a';
const ASSETS = [
  './',
  './index.html',
  './app.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
];
/*__CARD_ASSETS_START__*/
const CARD_ASSETS = [
  './cards/back.webp',
  './cards/major.00.webp',
  './cards/major.01.webp',
  './cards/major.02.webp',
  './cards/major.03.webp',
  './cards/major.04.webp',
  './cards/major.05.webp',
  './cards/major.06.webp',
  './cards/major.07.webp',
  './cards/major.08.webp',
  './cards/major.09.webp',
  './cards/major.10.webp',
  './cards/major.11.webp',
  './cards/major.12.webp',
  './cards/major.13.webp',
  './cards/major.14.webp',
  './cards/major.15.webp',
  './cards/major.16.webp',
  './cards/major.17.webp',
  './cards/major.18.webp',
  './cards/major.19.webp',
  './cards/major.20.webp',
  './cards/major.21.webp',
  './cards/wands.01.webp',
  './cards/wands.02.webp',
  './cards/wands.03.webp',
  './cards/wands.04.webp',
  './cards/wands.05.webp',
  './cards/wands.06.webp',
  './cards/wands.07.webp',
  './cards/wands.08.webp',
  './cards/wands.09.webp',
  './cards/wands.10.webp',
  './cards/wands.page.webp',
  './cards/wands.knight.webp',
  './cards/wands.queen.webp',
  './cards/wands.king.webp',
  './cards/cups.01.webp',
  './cards/cups.02.webp',
  './cards/cups.03.webp',
  './cards/cups.04.webp',
  './cards/cups.05.webp',
  './cards/cups.06.webp',
  './cards/cups.07.webp',
  './cards/cups.08.webp',
  './cards/cups.09.webp',
  './cards/cups.10.webp',
  './cards/cups.page.webp',
  './cards/cups.knight.webp',
  './cards/cups.queen.webp',
  './cards/cups.king.webp',
  './cards/swords.01.webp',
  './cards/swords.02.webp',
  './cards/swords.03.webp',
  './cards/swords.04.webp',
  './cards/swords.05.webp',
  './cards/swords.06.webp',
  './cards/swords.07.webp',
  './cards/swords.08.webp',
  './cards/swords.09.webp',
  './cards/swords.10.webp',
  './cards/swords.page.webp',
  './cards/swords.knight.webp',
  './cards/swords.queen.webp',
  './cards/swords.king.webp',
  './cards/pentacles.01.webp',
  './cards/pentacles.02.webp',
  './cards/pentacles.03.webp',
  './cards/pentacles.04.webp',
  './cards/pentacles.05.webp',
  './cards/pentacles.06.webp',
  './cards/pentacles.07.webp',
  './cards/pentacles.08.webp',
  './cards/pentacles.09.webp',
  './cards/pentacles.10.webp',
  './cards/pentacles.page.webp',
  './cards/pentacles.knight.webp',
  './cards/pentacles.queen.webp',
  './cards/pentacles.king.webp',
];
/*__CARD_ASSETS_END__*/

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    /* 预缓存失败必须让 install 失败：过去每个失败都 catch 成 null，install 照样 resolve、
       接着 activate 把旧缓存全删——用户会得到一个「离线即残」的 PWA 且没有任何提示。
       现在：核心外壳缺任何一个就整体 reject（保留旧缓存继续服务）；
       只有牌面允许个别缺失，但会 postMessage 告知页面具体缺了哪些。 */
    const shell = await Promise.all(ASSETS.map(async (a) => {
      const r = await fetch(a, { cache: 'reload' });
      if (!r.ok) throw new Error('shell precache failed: ' + a + ' ' + r.status);
      await c.put(a, r);
      return a;
    }));
    const missingCards = [];
    await Promise.all(CARD_ASSETS.map(async (a) => {
      try {
        const r = await fetch(a, { cache: 'reload' });
        if (!r.ok) throw new Error(String(r.status));
        await c.put(a, r);
      } catch (_) { missingCards.push(a); }
    }));
    if (missingCards.length) {
      const clients = await self.clients.matchAll({ includeUncontrolled: true });
      for (const cl of clients) {
        try { cl.postMessage({ type: 'precache-incomplete', missing: missingCards }); } catch (_) { /* 忽略 */ }
      }
    }
    await self.skipWaiting();
    return shell.length;
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(
      /* 只删本应用自己的旧版本缓存，避免误删同源下其它应用的缓存 */
      keys.filter((k) => k !== CACHE && /^xingyu-v[12]-/.test(k)).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // 缓存优先，miss 时网络补齐并回填
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res && res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
