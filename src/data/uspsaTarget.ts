// Tap-on-target scoring (user, 2026-11-30): the shooter taps where each shot hit on a USPSA target; the app scores each tap and works out
// the hit pattern. Zone outlines live in uspsaTargetZones.json (cm), the same file that draws the picture.
//
// A hit scores the highest zone its bullet touches (user, 2026-12-25: "By USPSA standards, line breakers score as the highest zone that the
// grease ring of the round touches"; until then it was scored by its middle). Rule 9.5.2: "If the bullet diameter of a hit on a scoring target
// touches the scoring line between two scoring areas, or the line between the non-scoring border and a scoring area, or if it crosses multiple
// scoring areas, it will be scored the higher value."
import zones from './uspsaTargetZones.json';

export type TapZone = 'a' | 'c' | 'd' | 'm';
// cm from the top-left corner of the target's scoring lines; off the cardboard is a miss.
// zone and ns are kept only on a hit taken away from its target (tapAlone, below): what it scored there, where the spot alone would say
// something else, and that it was a no-shoot hit too. covered: how sessions saved before 2026-12-25 keep a miss on hard cover
// aim: the part a shot was for, on a hit saved from a string of head shots and body shots that landed on the other one (aimedTaps, below)
export type Tap = { x: number; y: number; zone?: TapZone; ns?: true; covered?: true; aim?: 'head' | 'body' };
type Poly = number[][];
type Open = { a: Poly[]; c: Poly[]; d: Poly[] }; // the parts of a target that can be hit, by zone

export const targetZones = zones as { width: number; height: number; border: number; provisional: boolean; noShootDrop: number; hardCover: { left: number; right: number }; outline: Poly; head: Poly; headA: Poly; bodyC: Poly; bodyA: Poly; openAboveNoShoot: Open; openBetweenHardCover: Open };
const wholeTarget: Open = { a: [targetZones.headA, targetZones.bodyA], c: [targetZones.head, targetZones.bodyC], d: [targetZones.outline] };

// How far a hit reaches from its middle, cm: half a 9 mm bullet, the smallest the rules allow (5.1.2), and half of the scoring line, about 1 mm
// wide (ours: the app does not know the caliber, and the rules do not print the line's width)
const TOUCH = 0.5;

function inside(poly: Poly, x: number, y: number) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i] as [number, number]; const [xj, yj] = poly[j] as [number, number];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

// distance from a point to the nearest edge of a polygon
function edgeDistance(poly: Poly, x: number, y: number) {
  let best = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[j] as [number, number]; const [bx, by] = poly[i] as [number, number];
    const dx = bx - ax; const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(x - (ax + t * dx), y - (ay + t * dy)));
  }
  return best;
}

const touches = (polys: Poly[], { x, y }: Tap) => polys.some((poly) => inside(poly, x, y) || edgeDistance(poly, x, y) <= TOUCH + 1e-9);
const highest = (open: Open, tap: Tap): TapZone => (['a', 'c', 'd'] as const).find((zone) => touches(open[zone], tap)) ?? 'm';

// what a hit scores on a target with nothing over it, or away from its target (tapAlone)
export const zoneOf = (tap: Tap): TapZone => (tap.covered ? 'm' : tap.zone ?? highest(wholeTarget, tap));

// What a setup puts on a target.
// noShoot: a no-shoot hung over it (Distance Changeup's far target), a target lowered by noShootDrop cm (user, 2026-12-05). A hit that touches
// it is a no-shoot hit, and scores too where it touches an open part of the target: "If a bullet diameter touches the scoring area of both a
// scoring target and a no-shoot, it will earn the score and incur the penalty" (rule 9.5.3; the rulebook's own examples, p. 124).
// hardCover: hard cover on both sides of it (Shooting on the Move's first target), black from the two hardCover lines out to its edges; a
// hit wholly on it "will not count for score or penalty" (9.1.6.1), so its round is a miss, and one partly on it counts (9.1.6.3).
export type Covers = { noShoot?: boolean; hardCover?: boolean };
export type Score = { zone: TapZone; ns: boolean };
export function scoreOf(tap: Tap, { noShoot, hardCover }: Covers = {}): Score {
  if (noShoot) return { zone: highest(targetZones.openAboveNoShoot, tap), ns: touches([targetZones.outline], { x: tap.x, y: tap.y - targetZones.noShootDrop }) };
  return { zone: hardCover ? highest(targetZones.openBetweenHardCover, tap) : zoneOf(tap), ns: false };
}
// its zone, or 'ns' for a hit only on the no-shoot
export function zoneOnTarget(tap: Tap, covers?: Covers): TapZone | 'ns' {
  const { zone, ns } = scoreOf(tap, covers);
  return ns && zone === 'm' ? 'ns' : zone;
}

// How a hit was scored until 2026-12-25: by its middle, and with the non-scoring border inside the scoring lines. Only to tell which saved
// sessions were scored that way (rescored, skillSessions.ts)
export function scoreByMiddle(tap: Tap, { noShoot, hardCover }: Covers = {}): Score {
  const { x, y } = tap; const z = targetZones;
  if (noShoot && inside(z.outline, x, y - z.noShootDrop)) return { zone: 'm', ns: true };
  if (tap.covered || (hardCover && (x < z.hardCover.left || x >= z.hardCover.right)) || !inside(z.outline, x, y) || edgeDistance(z.outline, x, y) < z.border) return { zone: 'm', ns: false };
  const on = (polys: Poly[]) => polys.some((poly) => inside(poly, x, y));
  return { zone: on(wholeTarget.a) ? 'a' : on(wholeTarget.c) ? 'c' : 'd', ns: false };
}

// how many of some hits scored each zone, and how many were no-shoot hits: one that touched both counts in both, one only on the no-shoot is
// no M here
export function countTapZones(taps: Tap[], covers?: Covers, read = scoreOf) {
  const counts = { a: 0, c: 0, d: 0, m: 0, ns: 0 };
  taps.forEach((tap) => {
    const { zone, ns } = read(tap, covers);
    if (ns) counts.ns += 1;
    if (zone !== 'm' || !ns) counts[zone] += 1;
  });
  return counts;
}

// What a target scores where any number of shots may be fired (Comstock; user, 2026-12-24: "if a shooter accidentally shoots a NS ... he can
// make the "M" up with a make up shot to get some points back, but he is still penalized for the NS"). Rule 9.2.2.1: "the highest value
// stipulated number of hits per target, minus penalties": its best `rounds` hits, an M for each one still missing, and every hit on its
// no-shoot (9.4.2). With no more taps than `rounds`, every shot off the target, only on hard cover or only on the no-shoot is an M.
export function scoredZones(taps: Tap[], rounds: number, covers?: Covers, read = scoreOf) {
  const all = countTapZones(taps, covers, read);
  const a = Math.min(all.a, rounds);
  const c = Math.min(all.c, rounds - a);
  const d = Math.min(all.d, rounds - a - c);
  return { a, c, d, m: Math.min(taps.length, rounds) - a - c - d, ns: all.ns };
}

// A hit as the one-target pictures and a saved session's hits hold it, away from the target it was on: it stays where it landed, and keeps
// what it scored there where the spot alone would say something else (a miss on hard cover, a C beside the no-shoot over the A zone), and
// that it hit the no-shoot too.
export function tapAlone(tap: Tap, covers?: Covers): Tap {
  const { zone, ns } = scoreOf(tap, covers);
  return { ...tap, ...(zone === zoneOf(tap) ? {} : { zone }), ...(ns ? { ns } : {}) };
}

export function countZones(taps: Tap[]) {
  const counts = { a: 0, c: 0, d: 0, m: 0 };
  taps.forEach((tap) => { counts[zoneOf(tap)] += 1; });
  return counts;
}

const center = (poly: Poly) => {
  const xs = poly.map((p) => p[0]!); const ys = poly.map((p) => p[1]!);
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
};
const headCenter = center(targetZones.headA);
const bodyCenter = center(targetZones.bodyA);
export const bodyAim = bodyCenter; // where a shooter aims on the body: the A zone's middle (center mass)
export const headAim = headCenter; // and on the head, the only part a no-shoot over the body leaves open
export const headBottom = Math.max(...targetZones.head.map((p) => p[1]!));

// What a string scores when each of its shots was for a head box or for a body. "Best 2 per headbox and best 4 per body will score", and
// "each head box will be treated as its own target. Thus, any shot aimed at the head box that drops below the bottom of the head (shoulder
// perf to shoulder perf) will count as a Miss. The inverse is true for any shot aimed at the body that goes high into the headbox" (Gateway
// Performance Standards; AP Standards: "Best 6/paper on each body/head to score"). The hits do not show what a shot was aimed at, but a hit
// more on the bodies than shots fired at them is a head shot that landed low: each part's best hits score, and any past them are misses.
// A hit on the line between the two parts touches both and goes to the one still short of a hit (rule 9.5.2, the higher value).
// heads: how many of the shots were for a head box. highScores: only a head shot that lands low is a miss; a body shot that lands in the head
// box scores there (Velox names only the head shots).
export type HeadShots = { heads: number; highScores?: boolean };
const bodyPart = targetZones.outline.filter((p) => p[1]! >= headBottom);
function byPart(taps: Tap[], heads: number) {
  const hits = taps.filter((tap) => zoneOf(tap) !== 'm');
  const high = hits.filter((tap) => !touches([bodyPart], tap));
  const low = hits.filter((tap) => !touches([targetZones.head], tap));
  const onLine = hits.filter((tap) => !high.includes(tap) && !low.includes(tap));
  const toHeads = onLine.splice(0, Math.max(0, heads - high.length));
  return { onHeads: [...high, ...toHeads], onBodies: [...low, ...onLine] };
}
export function zonesByPart(taps: Tap[], rounds: number, { heads, highScores }: HeadShots) {
  const { onHeads, onBodies } = byPart(taps, heads);
  const bodies = rounds - heads;
  const head = scoredZones(onHeads, highScores ? rounds : heads); const body = scoredZones(onBodies, bodies);
  const [a, c, d] = [head.a + body.a, head.c + body.c, head.d + body.d];
  // lowHeads, highBodies: the shots that landed in the wrong part, of `onBodies` and `onHeads` hits there
  return {
    a, c, d, m: taps.length - a - c - d, ns: 0, onHeads: onHeads.length, onBodies: onBodies.length,
    lowHeads: Math.max(0, onBodies.length - bodies), highBodies: highScores ? 0 : Math.max(0, onHeads.length - heads),
  };
}

// Those hits as a result keeps them, each with the part its shot was for where it landed on the other one: of too many hits on the bodies the
// ones nearest the heads were head shots, of too many on the heads the ones nearest the bodies were body shots. So the hit patterns read each
// from where it was aimed: four head shots that had dropped to the neck read as body shots gone "high" (found 2026-12-25)
export function aimedTaps(taps: Tap[], rounds: number, { heads }: HeadShots): Tap[] {
  const { onHeads, onBodies } = byPart(taps, heads);
  const nearest = (hits: Tap[], count: number) => [...hits].sort((a, b) => Math.abs(a.y - headBottom) - Math.abs(b.y - headBottom)).slice(0, Math.max(0, count));
  const dropped = nearest(onBodies, onBodies.length - (rounds - heads));
  const rose = nearest(onHeads, onHeads.length - heads);
  const forHeads = [...onHeads.filter((tap) => !rose.includes(tap)), ...dropped]; const forBodies = [...onBodies.filter((tap) => !dropped.includes(tap)), ...rose];
  return taps.map((tap) => {
    const aim = forHeads.includes(tap) ? 'head' : forBodies.includes(tap) ? 'body' : undefined;
    return aim && (aim === 'head') !== tap.y < headBottom ? { ...tap, aim } : tap;
  });
}

// The eight directions a hit can go from the A zone it was aimed at, in degrees (0 = right, 90 = up); hits are read in src/data/hitGroups.ts.
export const directionAngles = { right: 0, 'high-right': 45, high: 90, 'high-left': 135, left: 180, 'low-left': 225, low: 270, 'low-right': 315 } as const;
export type HitHeading = keyof typeof directionAngles;

// One hit's direction from the A zone it was aimed at (the head's for hits at head height, else the body's, unless its aim is known), and that
// zone's middle.
export function directionOf(tap: Tap): { from: Tap; direction: HitHeading } {
  const from = (tap.aim ? tap.aim === 'head' : tap.y < headBottom) ? headCenter : bodyCenter;
  const angle = (Math.atan2(from.y - tap.y, tap.x - from.x) * 180) / Math.PI; // 0 = right, 90 = up
  const sector = Math.round(((angle + 360) % 360) / 45) % 8;
  return { from, direction: (Object.keys(directionAngles) as HitHeading[])[sector]! };
}
