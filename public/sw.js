// Police & Thief Offline-First Service Worker (Solo Mode works 100% offline with zero data!)
const CACHE_PREFIX = 'pat-offline-';
const CACHE_NAME = 'pat-offline-v__BUILD_HASH__';
const PRECACHE_MANIFEST_URL = '/sw-precache.json';

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const fallbackCore = ['/', '/index.html', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];
      try {
        const res = await fetch(PRECACHE_MANIFEST_URL, { cache: 'no-store' });
        if (res.ok) {
          const urls = await res.json();
          const uniqueUrls = Array.from(new Set([...fallbackCore, ...(Array.isArray(urls) ? urls : [])]));
          // Cache in small chunks so a single missing file never breaks the entire offline install!
          await Promise.allSettled(
            uniqueUrls.map((u) =>
              cache.add(new Request(u, { cache: 'reload' })).catch(() => null)
            )
          );
        } else {
          await Promise.allSettled(fallbackCore.map((u) => cache.add(u).catch(() => null)));
        }
      } catch {
        await Promise.allSettled(fallbackCore.map((u) => cache.add(u).catch(() => null)));
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept Supabase API / Realtime / Vercel Analytics requests (must stay live or gracefully fail offline)
  if (
    url.hostname.includes('supabase.co') ||
    url.pathname.startsWith('/_vercel') ||
    url.pathname.startsWith('/admin')
  ) {
    return;
  }

  // Navigation requests (opening the installed app offline!) -> Network first, instant cached index.html fallback
  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(req);
          if (fresh && fresh.ok) {
            const cache = await caches.open(CACHE_NAME);
            cache.put('/index.html', fresh.clone()).catch(() => {});
          }
          return fresh;
        } catch {
          const cache = await caches.open(CACHE_NAME);
          return (
            (await cache.match('/index.html')) ||
            (await cache.match('/')) ||
            new Response('Offline — please reopen once connected.', { status: 503 })
          );
        }
      })()
    );
    return;
  }

  // Static game assets, audio, icons, fonts -> Cache-First with background refresh so offline play is instant!
  const isSameOrigin = url.origin === self.location.origin;
  const isGoogleFonts =
    url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (isSameOrigin || isGoogleFonts) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(req);
        if (cached) {
          // Silently revalidate in background when online
          fetch(req)
            .then((fresh) => {
              if (fresh && (fresh.ok || fresh.type === 'opaque')) {
                cache.put(req, fresh.clone()).catch(() => {});
              }
            })
            .catch(() => {});
          return cached;
        }
        try {
          const fresh = await fetch(req);
          if (fresh && (fresh.ok || fresh.type === 'opaque')) {
            cache.put(req, fresh.clone()).catch(() => {});
          }
          return fresh;
        } catch {
          return new Response('', { status: 504 });
        }
      })()
    );
  }
});
