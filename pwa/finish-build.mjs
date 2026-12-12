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
//  4. Adds the loading screen (pwa/loading-screen.mjs, the target; LOADING_DESIGN=magazine picks pwa/loading-magazine.mjs), shown
//     while the app's code loads.
import { readFileSync, writeFileSync, readdirSync, statSync, copyFileSync, cpSync, mkdirSync } from 'node:fs';
import { join, relative, dirname, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { LOADING_SCREEN } from './loading-screen.mjs';
import { LOADING_SCREEN_MAGAZINE } from './loading-magazine.mjs';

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

let html = readFileSync(join(out, 'index.html'), 'utf8');
html = html
  .replaceAll('src="/_expo/', 'src="_expo/')
  .replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />')
  .replace(
    '</head>',
    `    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="Chuting Depot" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="theme-color" content="${BG}" />
    <link rel="apple-touch-icon" href="${icon[180]}" />
    <link rel="manifest" href="manifest.webmanifest" />
    <style>html,body{background:${BG}}html.fit-screen{height:var(--screen-h)!important}html.fit-screen [aria-modal="true"]{bottom:auto!important;height:var(--screen-h)!important}</style>
    <script>${FIT_SCREEN}</script>
  </head>`,
  )
  .replace('<body>', `<body>\n${process.env.LOADING_DESIGN === 'magazine' ? LOADING_SCREEN_MAGAZINE : LOADING_SCREEN}`)
  .replace(
    '</body>',
    `<script>if ('serviceWorker' in navigator) { window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js'); }); }</script>
</body>`,
  );
writeFileSync(join(out, 'index.html'), html);

// 3. Service worker. Everything except the big PDF/document library is stored on install
// (about 20 MB); library files are stored the first time each one is opened.
const toUrl = (f) => encodeURI(relative(out, f).split(sep).join('/'));
const files = walk(out)
  .map(toUrl)
  .filter((u) => !u.startsWith('assets/assets/resources/') && u !== 'metadata.json');
const core = ['./', ...files.filter((u) => u !== 'index.html')];
const version = createHash('sha256').update(core.join('\n')).update(bundles.map((b) => readFileSync(b)).join('')).digest('hex').slice(0, 12);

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
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  // The page itself: try the network first so updates arrive, fall back to the stored copy offline.
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(() => caches.match('./', { cacheName: CORE })));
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
