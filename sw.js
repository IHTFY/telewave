// @ts-nocheck -- existing strict-lint exception, tracked in #53
/* Frequency service worker.
   Offline: every app file is precached on install, the two fonts included (they are served from this site).
   Freshness: same-origin files are fetched network-first (cache is only the offline
   fallback), so a stale copy is never served while online. A changed sw.js installs
   as a waiting worker and the page offers a reload (see the script in index.html).
   Bump VERSION when you change the precache list; old caches are deleted on activate. */
const VERSION = 'v11';
const APP = `telewave-app-${VERSION}`;
const NETWORK_TIMEOUT = 4000;

const PRECACHE = [
	'./',
	'index.html',
	'styles/styles.css?v=2.8',
	'fonts/fredoka-latin-wght-normal.woff2',
	'fonts/karla-latin-wght-normal.woff2',
	'scripts/random.js',
	'scripts/data.js',
	'scripts/board.js',
	'manifest.webmanifest',
	'icons/icon.svg',
	'icons/icon-192.png',
	'icons/icon-512.png',
	'icons/maskable-512.png',
	'icons/apple-touch-icon.png',
	'icons/favicon-32.png'
];

self.addEventListener('install', event => {
	event.waitUntil((async () => {
		const app = await caches.open(APP);
		// cache: 'reload' bypasses the HTTP cache so we never precache stale files
		await Promise.all(PRECACHE.map(async url => {
			const res = await fetch(new Request(url, { cache: 'reload' }));
			if (!res.ok) throw new Error(`precache failed: ${url}`);
			await app.put(url, res);
		}));
		// No skipWaiting here: the page asks for it so an update never swaps files mid-game.
	})());
});

self.addEventListener('activate', event => {
	event.waitUntil((async () => {
		const keep = new Set([APP]); // also drops the old telewave-fonts cache
		for (const key of await caches.keys()) if (!keep.has(key)) await caches.delete(key);
		await self.clients.claim();
	})());
});

self.addEventListener('message', event => {
	if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
	const req = event.request;
	if (req.method !== 'GET') return;
	const url = new URL(req.url);

	if (url.origin === location.origin) {
		event.respondWith(networkFirst(req, url));
	}
	// Anything else goes straight to the network, never through a cache: the ad loader
	// (ihtfy.com/ads/), AdSense, and Google's consent message, including the fonts it loads.
});

const isAppPage = (req, url) => req.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/index.html');

async function networkFirst(req, url) {
	const cache = await caches.open(APP);
	// Shared links carry ?shuffle=...&card=...; only app page navigations map to the cached index.
	const isPage = isAppPage(req, url);
	const key = isPage ? 'index.html' : req;
	try {
		const res = await Promise.race([
			fetch(req, { cache: 'no-cache' }),
			new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), NETWORK_TIMEOUT))
		]);
		if (res.ok) cache.put(key, res.clone());
		return res;
	} catch (e) {
		const hit = await cache.match(key, { ignoreSearch: isPage });
		if (hit) return hit;
		throw e;
	}
}
