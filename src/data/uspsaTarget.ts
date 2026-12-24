// Tap-on-target scoring (user, 2026-11-30): the shooter taps where each shot hit on a USPSA target; the app scores each tap by the zone
// it falls in and works out the hit pattern. Zone outlines live in uspsaTargetZones.json (cm), the same file that draws the picture.
import zones from './uspsaTargetZones.json';

// cm from the target's top-left corner; outside the target is a miss. covered: it hit the target's hard cover (tapAlone below), a miss too
export type Tap = { x: number; y: number; covered?: true };
export type TapZone = 'a' | 'c' | 'd' | 'm';
type Poly = number[][];

export const targetZones = zones as { width: number; height: number; border: number; provisional: boolean; noShootDrop: number; hardCover: { left: number; right: number }; outline: Poly; head: Poly; headA: Poly; bodyC: Poly; bodyA: Poly };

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

// A tap off the target, or on its 0.5 cm non-scoring border, is a miss.
export function zoneOf({ x, y, covered }: Tap): TapZone {
  const z = targetZones;
  if (covered || !inside(z.outline, x, y) || edgeDistance(z.outline, x, y) < z.border) return 'm';
  if (inside(z.headA, x, y) || inside(z.bodyA, x, y)) return 'a';
  if (inside(z.head, x, y) || inside(z.bodyC, x, y)) return 'c';
  return 'd';
}

// What a setup puts on a target.
// noShoot: a no-shoot hung over it (Distance Changeup's far target), a target outline lowered by noShootDrop cm; a tap on it is a no-shoot
// hit, whatever is behind it (user, 2026-12-05).
// hardCover: hard cover on both sides of it (Shooting on the Move's first target), black from the two hardCover lines out to its edges; a
// hit on it "will not count for score or penalty" (rule 9.1.6.1), so its round is a miss.
export type Covers = { noShoot?: boolean; hardCover?: boolean };
export function zoneOnTarget(tap: Tap, { noShoot, hardCover }: Covers = {}): TapZone | 'ns' {
  if (noShoot && inside(targetZones.outline, tap.x, tap.y - targetZones.noShootDrop)) return 'ns';
  if (hardCover && (tap.x < targetZones.hardCover.left || tap.x >= targetZones.hardCover.right)) return 'm';
  return zoneOf(tap);
}

export function countTapZones(taps: Tap[], covers?: Covers) {
  const counts = { a: 0, c: 0, d: 0, m: 0, ns: 0 };
  taps.forEach((tap) => { counts[zoneOnTarget(tap, covers)] += 1; });
  return counts;
}

// What a target scores where any number of shots may be fired (Comstock; user, 2026-12-24: "if a shooter accidentally shoots a NS ... he can
// make the "M" up with a make up shot to get some points back, but he is still penalized for the NS"). Rule 9.2.2.1: "the highest value
// stipulated number of hits per target, minus penalties": its best `rounds` hits, an M for each one still missing, and every hit on its
// no-shoot (9.4.2). With no more taps than `rounds`, every shot off the target, on hard cover or on the no-shoot is an M.
export function scoredZones(taps: Tap[], rounds: number, covers?: Covers) {
  const all = countTapZones(taps, covers);
  const a = Math.min(all.a, rounds);
  const c = Math.min(all.c, rounds - a);
  const d = Math.min(all.d, rounds - a - c);
  return { a, c, d, m: Math.min(taps.length, rounds) - a - c - d, ns: all.ns };
}

// A hit as the one-target pictures and a saved session's hits hold it, away from the target it was on: one on hard cover keeps that with
// it, so it stays where it landed and is a miss wherever it is counted.
export const tapAlone = (tap: Tap, covers?: Covers): Tap => (zoneOnTarget(tap, covers) === 'm' && zoneOf(tap) !== 'm' ? { ...tap, covered: true } : tap);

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

// The eight directions a hit can go from the A zone it was aimed at, in degrees (0 = right, 90 = up); hits are read in src/data/hitGroups.ts.
export const directionAngles = { right: 0, 'high-right': 45, high: 90, 'high-left': 135, left: 180, 'low-left': 225, low: 270, 'low-right': 315 } as const;
export type HitHeading = keyof typeof directionAngles;

// One hit's direction from the A zone it was aimed at (the head's for hits at head height, else the body's), and that zone's middle.
export function directionOf(tap: Tap): { from: Tap; direction: HitHeading } {
  const from = tap.y < headBottom ? headCenter : bodyCenter;
  const angle = (Math.atan2(from.y - tap.y, tap.x - from.x) * 180) / Math.PI; // 0 = right, 90 = up
  const sector = Math.round(((angle + 360) % 360) / 45) % 8;
  return { from, direction: (Object.keys(directionAngles) as HitHeading[])[sector]! };
}
