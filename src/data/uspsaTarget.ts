// Tap-on-target scoring (user, 2026-11-30): the shooter taps where each shot hit on a USPSA target; the app scores each tap by the zone
// it falls in and works out the hit pattern. Zone outlines live in uspsaTargetZones.json (cm), the same file that draws the picture.
import zones from './uspsaTargetZones.json';
import { HitDirection } from './hitPatterns';

export type Tap = { x: number; y: number }; // cm from the target's top-left corner; outside the target is a miss
export type TapZone = 'a' | 'c' | 'd' | 'm';
type Poly = number[][];

export const targetZones = zones as { width: number; height: number; border: number; provisional: boolean; noShootDrop: number; outline: Poly; head: Poly; headA: Poly; bodyC: Poly; bodyA: Poly };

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
export function zoneOf({ x, y }: Tap): TapZone {
  const z = targetZones;
  if (!inside(z.outline, x, y) || edgeDistance(z.outline, x, y) < z.border) return 'm';
  if (inside(z.headA, x, y) || inside(z.bodyA, x, y)) return 'a';
  if (inside(z.head, x, y) || inside(z.bodyC, x, y)) return 'c';
  return 'd';
}

// A target with a no-shoot hung over it (Distance Changeup's far target): the no-shoot is a target outline lowered by noShootDrop cm; a
// tap on it is a no-shoot hit, whatever is behind it (user, 2026-12-05).
export function zoneWithNoShoot(tap: Tap, noShoot?: boolean): TapZone | 'ns' {
  if (noShoot && inside(targetZones.outline, tap.x, tap.y - targetZones.noShootDrop)) return 'ns';
  return zoneOf(tap);
}

export function countTapZones(taps: Tap[], noShoot?: boolean) {
  const counts = { a: 0, c: 0, d: 0, m: 0, ns: 0 };
  taps.forEach((tap) => { counts[zoneWithNoShoot(tap, noShoot)] += 1; });
  return counts;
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
const headBottom = Math.max(...targetZones.head.map((p) => p[1]!));

// Where the hits outside the A zones went, as seen on the target: each one is placed in one of eight directions from the A zone it
// was aimed at (the head's for hits at head height, else the body's). A direction counts when it holds at least a third of those hits;
// four or more hits with none reaching two in five are "scattered".
export function patternOf(taps: Tap[]): HitDirection[] {
  const off = taps.filter((tap) => zoneOf(tap) !== 'a');
  if (!off.length) return [];
  const counts = new Map<HitDirection, number>();
  off.forEach((tap) => {
    const c = tap.y < headBottom ? headCenter : bodyCenter;
    const angle = (Math.atan2(c.y - tap.y, tap.x - c.x) * 180) / Math.PI; // 0 = right, 90 = up
    const sector = Math.round(((angle + 360) % 360) / 45) % 8;
    const direction = (['right', 'high-right', 'high', 'high-left', 'left', 'low-left', 'low', 'low-right'] as const)[sector]!;
    counts.set(direction, (counts.get(direction) ?? 0) + 1);
  });
  const top = Math.max(...counts.values());
  if (off.length >= 4 && top / off.length < 0.4) return ['scattered'];
  return [...counts.entries()].filter(([, count]) => count / off.length >= 1 / 3).sort((a, b) => b[1] - a[1]).map(([direction]) => direction);
}
