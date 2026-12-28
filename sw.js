/* Al-Oqab Player PWA Service Worker v3 (Batch 5 Final)
 * Caches ONLY the public player app shell & static icons.
 * Never caches cross-origin requests, live streams, playlists, subtitles,
 * or origin JSON files (config.json, users.json, catalog.json, playlists.json).
 */
const CACHE_NAME = 'aloqab-shell-v3';
const APP_SHELL_FILES = [
    './',
    './index.html',
    './manifest.json',
    './icon-192.png',
    './icon-512.png',
    './icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return Promise.allSettled(
                APP_SHELL_FILES.map((url) =>
                    fetch(url, { cache: 'no-cache' })
                        .then((res) => (res && res.ok ? cache.put(url, res) : null))
                        .catch(() => null)
                )
            );
        }).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
            ))
            .then(() => self.clients.claim())
    );
});

function isBypassRequest(request) {
    if (request.method !== 'GET') return true;
    const url = new URL(request.url);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return true;

    // Never intercept cross-origin requests (origin JSON host, streams, CDNs, proxies)
    if (url.origin !== self.location.origin) return true;

    const p = url.pathname.toLowerCase();
    // Never cache origin data JSON files even if accidentally co-hosted same-origin
    if (/(?:^|\/)(config|users|catalog|playlists)\.json$/.test(p)) {
        return true;
    }
    // Never cache streams, manifests, segments, media files, or subtitles
    if (/\.(m3u8?|ts|mts|m2ts|m4s|mp4|mpd|flv|mkv|avi|webm|mov|aac|mp3|srt|vtt)$/.test(p)) {
        return true;
    }
    return false;
}

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (isBypassRequest(req)) return;

    // HTML navigation: network-first, fallback to cached app shell
    if (req.mode === 'navigate') {
        event.respondWith(
            fetch(req)
                .then((res) => {
                    if (res && res.ok) {
                        const copy = res.clone();
                        caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
                    }
                    return res;
                })
                .catch(async () => {
                    const cache = await caches.open(CACHE_NAME);
                    return (
                        (await cache.match(req)) ||
                        (await cache.match('./index.html')) ||
                        (await cache.match('./'))
                    );
                })
        );
        return;
    }

    // Same-origin static assets (manifest, icons, html): stale-while-revalidate
    event.respondWith(
        caches.open(CACHE_NAME).then(async (cache) => {
            const cached = await cache.match(req);
            const netFetch = fetch(req)
                .then((res) => {
                    if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
                    return res;
                })
                .catch(() => cached);
            return cached || netFetch;
        })
    );
});
