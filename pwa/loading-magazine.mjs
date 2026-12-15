// The magazine loading screen (user, 2026-12-12: "build out the loading magazine option? But make it match the artwork/aesthetic
// of the app more closely"). It is drawn only from the app's own magazine pictures, the ones the Magazine loadout card shows
// (assets/ui/magazine-empty-card-v2.png and magazine-loaded-card-v2.png), on their own card color: the empty magazine appears,
// six copies of the loaded picture's top round (cut out by pwa/make_loading_round.py) are pressed in one after another, the
// magazine dipping a little under each press like the spring. It ends on the empty picture with the round seated in its feed lips,
// which is the loaded picture's look (the two pictures are drawn a little differently, so fading to the loaded one would jump).
//
// It uses the same page, name line and timing rules as the target (loadingScreen in pwa/loading-screen.mjs): it plays to the end,
// holds the loaded magazine, then the app fades it out when it is ready. pwa/finish-build.mjs picks the design.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadingScreen } from './loading-screen.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const png = (path) => `data:image/png;base64,${readFileSync(join(here, '..', path)).toString('base64')}`;
const EMPTY = png('assets/ui/magazine-empty-card-v2.png');
const ROUND = png('pwa/loading/magazine-round.png');
const R = JSON.parse(readFileSync(join(here, 'loading', 'magazine-round.json'), 'utf8'));
const [W, H] = R.picture; // the loaded picture's size; the empty one is drawn 1 across and 5 down to line up with it
const EMPTY_AT = [1, 5];
const CARD = '#18211D'; // the pictures' own background, colors.surface in src/theme.ts

// Timing in seconds: the magazine appears, then six rounds a fast press apart, each dropping in along the magazine's lean.
const ROUNDS = 6;
const FIRST = 0.25;
const SPLIT = 0.15;
const DROP = 0.13;
const DIP = 2; // how far the magazine gives under a press, in picture pixels
const lands = Array.from({ length: ROUNDS }, (_, i) => FIRST + SPLIT * i + DROP);
const END = lands[ROUNDS - 1] + 0.12;

// Sizes and moves are written as shares of the picture, so the clip scales to any screen: x across the 132-wide picture,
// y down its 228 height; a move inside one piece is a share of that piece's own size.
const pc = (v) => `${+v.toFixed(3)}%`;
const X = (v) => pc((v / W) * 100);
const Y = (v) => pc((v / H) * 100);
const pct = (t) => `${((t / END) * 100).toFixed(2)}%`;
const dipFrames = ['0%{transform:none}']
  .concat(lands.flatMap((t) => [`${pct(t)}{transform:none}`, `${pct(t + 0.04)}{transform:translateY(${Y(DIP)})}`, `${pct(t + 0.11)}{transform:none}`]))
  .concat(['100%{transform:none}'])
  .join('');

const rounds = lands
  .map((t, i) => {
    const hide = i < ROUNDS - 1 ? `,cdm-hide 0s ${lands[i + 1].toFixed(2)}s forwards` : '';
    return `<img class="cdm-round" src="${ROUND}" alt="" style="left:${X(R.x)};top:${Y(R.y)};width:${X(R.width)};height:${Y(R.height)};animation:cdm-drop ${DROP}s ${(t - DROP).toFixed(2)}s cubic-bezier(.5,0,.8,.6) both${hide}">`;
  })
  .join('');

// The clip and its motion, for any screen that shows the magazine: the loading screen here, and the "Updating Chuting Depot"
// screen in pwa/finish-build.mjs (user, 2026-12-14: "For the 'updating Chuting depot' screen can you add the magazine loading
// clip you made?"). scope is the screen's own id, so its CSS reaches only inside that screen.
// It is built from plain HTML pictures on a rounded card, not an SVG drawing: on the first draft of the updating screen the
// magazine did not show at all, only the words (user, 2026-12-14: "There's no image. Text only"), and an SVG's rounded-corner
// clip and pictures are the likeliest parts to fail when a phone draws it from a script. Same pictures, places,
// timing and motion as the SVG it replaces.
export const MAGAZINE_END = END;
export const magazineArt = () => `<div class="cdm-box"><div class="cdm-card"><div class="cdm-mag">
<img class="cdm-empty" src="${EMPTY}" alt="">${rounds}
</div></div></div>`;
export const magazineCss = (scope) => `${scope} .cdm-box{height:min(36vh,300px);width:min(${+((36 * W) / H).toFixed(3)}vh,${+((300 * W) / H).toFixed(2)}px)}
${scope} .cdm-card{position:relative;width:100%;height:100%;background:${CARD};border-radius:${X(12)}/${Y(12)};overflow:hidden;-webkit-clip-path:inset(0 round ${X(12)}/${Y(12)});clip-path:inset(0 round ${X(12)}/${Y(12)});animation:cdm-card .2s cubic-bezier(.3,.7,.4,1) both}
${scope} .cdm-mag{position:absolute;inset:0;animation:cdm-dip ${END.toFixed(2)}s linear both}
${scope} .cdm-mag img{position:absolute;display:block;max-width:none}
${scope} .cdm-empty{left:${X(EMPTY_AT[0])};top:${Y(EMPTY_AT[1])};width:${X(131)};height:${Y(222)}}
@keyframes cdm-card{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}
@keyframes cdm-dip{${dipFrames}}
@keyframes cdm-drop{from{opacity:0;transform:translate(${pc((6 / R.width) * 100)},${pc((-22 / R.height) * 100)})}30%{opacity:1}to{opacity:1;transform:none}}
@keyframes cdm-hide{to{opacity:0}}
`;

export const LOADING_SCREEN_MAGAZINE = loadingScreen({
  end: END,
  svg: magazineArt(),
  // The loading screen's exit (a slight grow as it fades) is set on its SVG; the magazine is not one, so it gets the same here.
  css: `${magazineCss('#cd-loading')}#cd-loading .cdm-box{transition:transform .5s cubic-bezier(.4,0,.2,1)}
#cd-loading.cd-done .cdm-box{transform:scale(1.06)}
`,
});
