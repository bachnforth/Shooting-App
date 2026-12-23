// Turns the plain web build (from `npx expo export --platform web`) into an installable,
// offline-capable phone web app ("PWA").
//
// Usage: node pwa/finish-build.mjs <build-folder>
//
// What it does:
//  1. Makes every file path relative, so the app works from any web address
//     (GitHub Pages serves it from /Shooting-App/, not from the site's root).
//  2. Adds the iPhone home-screen tags, the app icon and a web app manifest.
//  3. Adds a service worker: a small script the phone keeps that stores the app's
//     files, so it opens with no signal (at the range, for example).
//  4. Makes the app open on its newest version: a small file, version.json, names the build, and the page checks it when the app
//     opens and whenever it comes back to the front; if a newer build is out, it says "Updating" and reloads.
//  5. Adds plain dark launch pictures for iPhones, then the loading screen (pwa/loading-screen.mjs, the target; LOADING_DESIGN=magazine picks pwa/loading-magazine.mjs), shown
//     while the app's code loads.
import { readFileSync, writeFileSync, readdirSync, statSync, copyFileSync, cpSync, mkdirSync } from 'node:fs';
import { join, relative, dirname, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { LOADING_SCREEN } from './loading-screen.mjs';
import { LOADING_SCREEN_MAGAZINE, MAGAZINE_END, magazineArt, magazineCss } from './loading-magazine.mjs';

const out = process.argv[2];
if (!out) throw new Error('Give the build folder: node pwa/finish-build.mjs dist');
const here = dirname(fileURLToPath(import.meta.url));
const BG = '#101714';

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

// 1. Relative paths in the JavaScript bundles.
const bundles = walk(join(out, '_expo')).filter((f) => f.endsWith('.js'));
for (const f of bundles) {
  writeFileSync(f, readFileSync(f, 'utf8').replaceAll('"/assets/', '"assets/'));
}

// 2. Icons and manifest. The page names each icon by a fingerprint of the picture (icon-180.1a2b3c4d.png), so a new icon gets a
// new address and a phone adding the app can never be handed an old stored copy. Each icon is also published under its plain name
// (icon-180.png): a page Safari loaded before an icon change still asks for that name, and an iPhone that gets "not found" there
// puts the app name's first letter on the Home Screen instead of the icon (user's screenshot, 2026-12-08: a "C").
mkdirSync(join(out, 'icons'), { recursive: true });
const icon = {};
for (const size of [180, 192, 512]) {
  const src = join(here, 'icons', `icon-${size}.png`);
  icon[size] = `icons/icon-${size}.${createHash('sha256').update(readFileSync(src)).digest('hex').slice(0, 8)}.png`;
  copyFileSync(src, join(out, icon[size]));
  copyFileSync(src, join(out, 'icons', `icon-${size}.png`));
}
// Launch pictures. With none, an iPhone shows a white screen while the home-screen app starts, then the dark loading screen, which
// reads as a flash (user, 2026-12-12: "very abrupt", "a smoother transition"). Apple's guidance is a launch screen nearly
// identical to the first screen, a plain colour if the app starts on one, so each picture is the app's dark background alone,
// one per iPhone screen size (an iPhone uses only a picture whose size matches its screen exactly).
const solidPng = (w, h, hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const row = Buffer.alloc(1 + w * 3);
  for (let x = 0; x < w; x++) row.set([r, g, b], 1 + x * 3);
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, sum]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, 2, 0, 0, 0], 8); // 8 bits a channel, colour (RGB), no interlace
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', head),
    chunk('IDAT', deflateSync(Buffer.concat(Array.from({ length: h }, () => row)))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
};
// Screen width and height in points, and pixels per point, for each iPhone screen size.
const IPHONE_SCREENS = [
  [440, 956, 3], [402, 874, 3], [420, 912, 3], [430, 932, 3], [393, 852, 3], [428, 926, 3], [390, 844, 3],
  [375, 812, 3], [360, 780, 3], [414, 896, 3], [414, 896, 2], [375, 667, 2], [414, 736, 3], [320, 568, 2],
];
const launchLinks = IPHONE_SCREENS.map(([w, h, d]) => {
  const name = `icons/launch-${w * d}x${h * d}.png`;
  writeFileSync(join(out, name), solidPng(w * d, h * d, BG));
  return `    <link rel="apple-touch-startup-image" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${d}) and (orientation: portrait)" href="${name}" />`;
}).join('\n');

// pdf.js (Mozilla's free PDF-drawing library) for the in-app PDF viewer (src/components/DocumentViewer.tsx).
// It is loaded only when a PDF opens, so it stays out of the app's main code bundle.
const pdfjs = join(here, '..', 'node_modules', 'pdfjs-dist');
mkdirSync(join(out, 'pdfjs'), { recursive: true });
for (const name of ['pdf.min.mjs', 'pdf.worker.min.mjs']) copyFileSync(join(pdfjs, 'build', name), join(out, 'pdfjs', name));
cpSync(join(pdfjs, 'standard_fonts'), join(out, 'pdfjs', 'standard_fonts'), { recursive: true });

writeFileSync(
  join(out, 'manifest.webmanifest'),
  JSON.stringify(
    {
      name: 'Chuting Depot',
      short_name: 'Chuting Depot',
      start_url: './',
      scope: './',
      display: 'standalone',
      orientation: 'portrait',
      background_color: BG,
      theme_color: BG,
      icons: [
        { src: icon[192], sizes: '192x192', type: 'image/png' },
        { src: icon[512], sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2,
  ),
);

// The bottom of the screen in the iPhone home-screen app. With the see-through status bar ("black-translucent") the page is
// drawn from the very top of the screen, under the status bar, but iPhones size it as if it started below the status bar, so
// every page stops short of the bottom (user's screenshots, 2026-12-09: about 57 pt of empty space under the bottom bar).
// This sets the page, and the pop-up pages (which sit on the screen, not in the page), to the screen's own height. It never
// adds the shortfall to the page's height: on the user's iPhone (2026-12-10) that pushed the pop-up pages' bottom bar about as
// far below the screen as the gap had been above it, the page being full height by then. It runs only in the home-screen app
// (navigator.standalone), only when the window is the whole width of the screen, and only for a shortfall no bigger than the
// status bar: a bigger one is the keyboard, and none means the iPhone sized the page correctly, so both leave the page as it is.
const FIT_SCREEN = `(function () {
  if (!navigator.standalone) return;
  var root = document.documentElement;
  var probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;bottom:0;left:0;width:0;padding-top:env(safe-area-inset-top);visibility:hidden;pointer-events:none';
  function fit() {
    root.appendChild(probe);
    var fixedHeight = probe.getBoundingClientRect().height;
    var inset = parseFloat(getComputedStyle(probe).paddingTop) || 0;
    root.removeChild(probe);
    var portrait = matchMedia('(orientation: portrait)').matches;
    var big = Math.max(screen.width, screen.height), small = Math.min(screen.width, screen.height);
    var screenHeight = portrait ? big : small, screenWidth = portrait ? small : big;
    if (Math.abs(innerWidth - screenWidth) > 1) { root.classList.remove('fit-screen'); return; }
    var short = Math.round(screenHeight - Math.min(root.clientHeight, fixedHeight));
    if (short > inset + 8) return;
    if (inset > 0 && short > 0) { root.style.setProperty('--screen-h', screenHeight + 'px'); root.classList.add('fit-screen'); }
    else root.classList.remove('fit-screen');
  }
  fit();
  addEventListener('resize', fit);
  addEventListener('pageshow', fit);
  addEventListener('orientationchange', function () { setTimeout(fit, 300); });
  // The iPhone can change the page's size with no resize event (2026-12-10), and a pop-up page opened after that ran past the bottom
  // of the screen (user, 2026-12-12: Skills rep page, "obstructed buttons on the bottoms of the page"). So check again whenever a
  // pop-up page opens or closes (it is added to or removed from the body), when the app comes back to the front, and once a second.
  document.addEventListener('visibilitychange', function () { if (!document.hidden) fit(); });
  addEventListener('DOMContentLoaded', function () { new MutationObserver(fit).observe(document.body, { childList: true }); });
  setInterval(fit, 1000);
})();`;

// No leftover zoom (user's photo, 2026-12-23: the home page 16/15 too big, its right edge off the screen). An iPhone zooms in on a
// small box and keeps that zoom through a reload, so it outlived the update that stopped it (inputTextSize in src/theme.ts). Allowing
// no zoom for a moment brings the page back to its normal size; then pinching to zoom works again. Done while the app opens (the
// page starts with it), and when the app comes back to the front still zoomed in.
const VIEWPORT = 'width=device-width, initial-scale=1, viewport-fit=cover';
const NO_ZOOM = `${VIEWPORT}, maximum-scale=1`;
const CLEAR_ZOOM = `(function () {
  var meta = document.querySelector('meta[name="viewport"]'), timer;
  function allowZoom(ms) { clearTimeout(timer); timer = setTimeout(function () { meta.setAttribute('content', '${VIEWPORT}'); }, ms); }
  function clearZoom() {
    if (!window.visualViewport || visualViewport.scale < 1.01) return;
    meta.setAttribute('content', '${NO_ZOOM}');
    allowZoom(500);
  }
  addEventListener('load', function () { allowZoom(1500); });
  addEventListener('pageshow', function (e) { if (e.persisted) clearZoom(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) clearZoom(); });
})();`;

// Newest version on open (first-time user review; user, 2026-12-14: "Newest version"). An iPhone home-screen app is rarely started
// fresh: it comes back to the front as it was left, so a published update used to show only after closing the app and opening it
// again, and even then the phone could reuse its stored copy of the page for up to 10 minutes (the site lets it keep one that long).
// Now the page knows its own build (the same fingerprint as the service worker's) and asks the site for version.json, past every
// stored copy, when it opens and each time the app comes back to the front. When the site has a newer build, a dark screen in the
// loading screen's look says "Updating" and the page reloads; the loading screen then plays as on any open. Unsaved scorecards and
// Skills reps are kept on the phone, so they come back after the reload. With no signal it does nothing. It tries once for each
// new build, so a site still handing out the old page can never make it reload over and over.
// The updating screen plays the magazine being loaded (user, 2026-12-14: "For the 'updating Chuting depot' screen can you add the
// magazine loading clip you made?"), the same drawing and motion as pwa/loading-magazine.mjs, laid out like the loading screen with
// "Updating Chuting Depot" under it. The page reloads once the last round is seated and has been seen for a moment (1.25 s + 0.25 s),
// so the clip is never cut off part way; it was 0.6 s with the plain label. With reduced motion turned on in the phone's settings
// the magazine shows already loaded and the reload stays at 0.6 s.
const UPDATING_HOLD = 0.25;
const UPDATING_RELOAD_MS = Math.round((MAGAZINE_END + UPDATING_HOLD) * 1000);
const UPDATING_SCREEN = `${magazineArt()}
<p>Updating Chuting Depot</p>
<style>
#cd-updating{position:fixed;inset:0;z-index:2147483647;background:${BG};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px}
#cd-updating p{margin:0;color:#E5A94E;font:900 12px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;letter-spacing:1.7px;text-transform:uppercase}
${magazineCss('#cd-updating')}@media (prefers-reduced-motion:reduce){#cd-updating *{animation:none!important}}
</style>`;

const UPDATE_CHECK = (build) => `(function () {
  var BUILD = '${build}', TRIED = 'cd-update-tried', busy = false;
  function updating() {
    var s = document.createElement('div');
    s.id = 'cd-updating';
    s.setAttribute('role', 'status');
    s.innerHTML = ${JSON.stringify(UPDATING_SCREEN).replaceAll('</', '<\\/')};
    (document.body || document.documentElement).appendChild(s);
  }
  function check() {
    if (busy || navigator.onLine === false) return;
    busy = true;
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (v) {
        busy = false;
        if (!v || typeof v.version !== 'string' || v.version === BUILD) return;
        try { if (sessionStorage.getItem(TRIED) === v.version) return; sessionStorage.setItem(TRIED, v.version); } catch (e) { return; }
        updating();
        var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        setTimeout(function () { location.reload(); }, still ? 600 : ${UPDATING_RELOAD_MS});
      })
      .catch(function () { busy = false; });
  }
  check();
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  addEventListener('pageshow', function (e) { if (e.persisted) check(); });
})();`;

let html = readFileSync(join(out, 'index.html'), 'utf8');
html = html
  .replaceAll('src="/_expo/', 'src="_expo/')
  .replace(/<meta name="viewport"[^>]*>/, `<meta name="viewport" content="${NO_ZOOM}" />`)
  .replace(
    '</head>',
    `    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="Chuting Depot" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="theme-color" content="${BG}" />
    <link rel="apple-touch-icon" href="${icon[180]}" />
    <link rel="manifest" href="manifest.webmanifest" />
${launchLinks}
    <style>html,body{background:${BG}}html.fit-screen{height:var(--screen-h)!important}html.fit-screen [aria-modal="true"]{bottom:auto!important;height:var(--screen-h)!important}</style>
    <script>${FIT_SCREEN}</script>
    <script>${CLEAR_ZOOM}</script>
    <script>__CD_UPDATE_CHECK__</script>
  </head>`,
  )
  .replace('<body>', `<body>\n${process.env.LOADING_DESIGN === 'magazine' ? LOADING_SCREEN_MAGAZINE : LOADING_SCREEN}`)
  .replace(
    '</body>',
    `<script>if ('serviceWorker' in navigator) { window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').then(function (reg) { document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update().catch(function () {}); }); }); }); }</script>
</body>`,
  );

// 3. Service worker. Everything except the big PDF/document library is stored on install
// (about 20 MB); library files are stored the first time each one is opened.
const toUrl = (f) => encodeURI(relative(out, f).split(sep).join('/'));
const files = walk(out)
  .map(toUrl)
  .filter((u) => !u.startsWith('assets/assets/resources/') && u !== 'metadata.json' && u !== 'version.json');
const core = ['./', ...files.filter((u) => u !== 'index.html')];
// The build's fingerprint covers the page too, so a change made only here (the loading screen, for example) also counts as a new version.
// The update check itself is put into the page after this, so it is counted on its own (a change to the updating screen alone
// would otherwise not reach phones).
const version = createHash('sha256').update(core.join('\n')).update(html).update(UPDATE_CHECK('')).update(bundles.map((b) => readFileSync(b)).join('')).digest('hex').slice(0, 12);
writeFileSync(join(out, 'index.html'), html.replace('__CD_UPDATE_CHECK__', () => UPDATE_CHECK(version)));
writeFileSync(join(out, 'version.json'), JSON.stringify({ version }) + '\n');

writeFileSync(
  join(out, 'sw.js'),
  `// Generated by pwa/finish-build.mjs. Keeps the app's files on the phone so it works offline.
const CORE = 'chuting-core-${version}';
const LIBRARY = 'chuting-library';
const FILES = ${JSON.stringify(core)};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CORE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CORE && k !== LIBRARY).map((k) => caches.delete(k))))
      // The service worker before this one stored version.json like any other file; drop those copies.
      .then(() => caches.open(LIBRARY))
      .then((c) => c.keys().then((reqs) => Promise.all(reqs.filter((r) => new URL(r.url).pathname.endsWith('/version.json')).map((r) => c.delete(r)))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  // The newest build's name (version.json): always from the site, never stored, so the page can tell when an update is out.
  if (new URL(req.url).pathname.endsWith('/version.json')) return;

  // The page itself: from the site first, past the phone's own stored copy (it may keep one for up to 10 minutes), so updates
  // arrive at once; the stored copy offline.
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => caches.match('./', { cacheName: CORE })));
    return;
  }

  // Everything else: use the stored copy; if there is none, download it and keep it.
  event.respondWith(
    caches.match(req).then((hit) =>
      hit ||
      fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(LIBRARY).then((c) => c.put(req, copy));
        }
        return res;
      }),
    ),
  );
});
`,
);

writeFileSync(join(out, '.nojekyll'), '');
console.log(`PWA ready in ${out}: ${core.length} files stored for offline use, version ${version}.`);
