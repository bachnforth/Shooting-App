// The loading screen of the phone web app (user, 2026-12-12: "Build the target"): while the phone loads and starts the app's
// code (about 1.5 MB), the page would otherwise show only the dark background. This draws the home-screen icon's cardboard target
// putting itself together, then its six hits landing in the A zone, so the last frame is the icon that was just tapped.
//
// It is plain HTML, SVG and CSS put straight into index.html by pwa/finish-build.mjs, so it shows on the first paint, before any of
// the app's code has loaded. The app takes it away (src/loadingScreen.ts) as soon as it has its saved data and has drawn its first
// page, but never before the animation has finished and held the finished target for a moment (user, 2026-12-12: "The loading
// screen doesn't run its whole course before being interrupted by the Home Screen. Can you fix that?"). If the app takes longer,
// the finished target simply stays until it is ready.
//
// The target is the icon's (pwa/make_icons.py): the same outline and zones (src/data/uspsaTargetZones.json), and the colors and
// hits make_icons.py writes to pwa/icons/icon-target.json, so a new cardboard shade reaches both when the icon is redrawn.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const Z = JSON.parse(readFileSync(join(here, '..', 'src', 'data', 'uspsaTargetZones.json'), 'utf8'));
const C = JSON.parse(readFileSync(join(here, 'icons', 'icon-target.json'), 'utf8'));
const ACCENT = '#E5A94E'; // colors.accent in src/theme.ts

const pts = (poly) => poly.map(([x, y]) => `${x},${y}`).join(' ');

// Timing in seconds: the frame, the body panel rising, the head dropping, the zone lines drawing, then six hits a fast string apart.
const HIT_START = 1.0; // was 0.75; the pieces now ease in more slowly (user, 2026-12-12: "very abrupt", "a smoother transition")
const HIT_SPLIT = 0.09;
// Hole size in cm on the 45 x 75 cm target. The icon draws its holes about three times true size so they show at 180 px;
// here they are true 9 mm holes with a thin dark rim (user, 2026-12-12: "more proportional to pistol caliber"; was 1.35 + 0.45).
const HOLE_RADIUS = 0.45;
const RIM_WIDTH = 0.2;
const hits = C.hits
  .map(([x, y], i) => {
    const delay = (HIT_START + HIT_SPLIT * i).toFixed(2);
    return `<g class="cdl-hit" style="animation-delay:${delay}s"><circle cx="${x}" cy="${y}" r="${HOLE_RADIUS + RIM_WIDTH}" fill="${C.grease}"/><circle cx="${x}" cy="${y}" r="${HOLE_RADIUS}" fill="${C.hole}"/></g>`;
  })
  .join('');
// When the last hit has landed, and how long the finished target stays before the app may take the screen away.
const ANIMATION_END = HIT_START + HIT_SPLIT * (C.hits.length - 1) + 0.18;
const HOLD = 1.0; // user, 2026-12-12: "Make it a full second" (was 0.8, before that 0.3)
const lines = ['bodyC', 'bodyA', 'headA']
  .map((name) => `<polygon class="cdl-line" points="${pts(Z[name])}" fill="none" stroke="${C.line}" stroke-width="0.35" stroke-linejoin="round"/>`)
  .join('');

// The page around either design (this target, or the magazine in pwa/loading-magazine.mjs): the dark background, the drawing,
// the app's name under it, and the script that tells the app (src/loadingScreen.ts) when the animation has finished and been held.
export function loadingScreen({ svg, css, end, hold = HOLD }) {
  return `<div id="cd-loading" aria-hidden="true">
${svg}
<p>Chuting Depot</p>
</div>
<style>
#cd-loading{position:fixed;inset:0;z-index:2147483647;background:${C.background};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;transition:opacity .5s cubic-bezier(.4,0,.2,1)}
#cd-loading.cd-done{opacity:0;pointer-events:none}
#cd-loading svg,#cd-loading p{transition:transform .5s cubic-bezier(.4,0,.2,1)}
#cd-loading.cd-done svg,#cd-loading.cd-done p{transform:scale(1.06)}
#cd-loading svg{height:min(36vh,300px);width:auto;overflow:visible}
#cd-loading p{margin:0;color:${ACCENT};font:900 12px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;letter-spacing:1.7px;text-transform:uppercase;animation:cd-name .5s .2s ease-out both}
@keyframes cd-name{from{opacity:0}to{opacity:1}}
${css}@media (prefers-reduced-motion:reduce){#cd-loading *{animation:none!important;transition:none!important}#cd-loading{transition-duration:.2s}}
</style>
<script>window.cdLoadingEnds=(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)?0:performance.now()+${Math.round((end + hold) * 1000)};
setTimeout(function(){var e=document.getElementById('cd-loading');if(e)e.remove();},20000);</script>`;
}

export const LOADING_SCREEN = loadingScreen({
  end: ANIMATION_END,
  hold: HOLD,
  svg: `<svg viewBox="-1 -1 ${Z.width + 2} ${Z.height + 2}">
<defs><clipPath id="cdl-clip"><polygon points="${pts(Z.outline)}"/></clipPath></defs>
<polygon class="cdl-frame" points="${pts(Z.outline)}" fill="${C.cardDark}"/>
<polygon class="cdl-body" points="${pts(Z.bodyC)}" fill="${C.card}" clip-path="url(#cdl-clip)"/>
<polygon class="cdl-head" points="${pts(Z.head)}" fill="${C.card}" clip-path="url(#cdl-clip)"/>
<polygon class="cdl-frame" points="${pts(Z.outline)}" fill="none" stroke="${C.border}" stroke-width="${Z.border * 3.2}" clip-path="url(#cdl-clip)"/>
${lines}${hits}
</svg>`,
  css: `#cd-loading .cdl-frame{transform-box:fill-box;transform-origin:center;animation:cdl-frame .45s cubic-bezier(.2,.7,.3,1) both}
#cd-loading .cdl-body{animation:cdl-body .45s .15s cubic-bezier(.2,.7,.3,1) both}
#cd-loading .cdl-head{animation:cdl-head .45s .25s cubic-bezier(.2,.7,.3,1) both}
#cd-loading .cdl-line{stroke-dasharray:200;animation:cdl-line .5s .5s ease-in-out both}
#cd-loading .cdl-hit{transform-box:fill-box;transform-origin:center;animation:cdl-hit .18s ease-out both}
@keyframes cdl-frame{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}
@keyframes cdl-body{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes cdl-head{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
@keyframes cdl-line{from{stroke-dashoffset:200}to{stroke-dashoffset:0}}
@keyframes cdl-hit{0%{opacity:0;transform:scale(.4)}60%{opacity:1;transform:scale(1.12)}100%{opacity:1;transform:none}}
`,
});
// The 20-second fallback above only matters if the app's code never starts: the page underneath is then shown, not a frozen target.
