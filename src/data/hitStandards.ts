// A hit standard for each distance (user, 2026-12-08: "for a drill like this and doubles, the desired outcome would be a grouping the
// size of about a fist at 7 yards. As you move back to about 25 yards the standard for hits would be something like all a zone";
// "Build 1, 2 and 3"). The book has no group size; it says groups should open concentrically as the distance grows (pp. 89, 152, 155)
// and sets all A's at 15 yards (Practical Accuracy, pp. 87, 149) and at 25 yards (Group Shooting, p. 81). 10 yards is our reading: a
// fist at 7 yards, opened in proportion, is about 6 inches at 10, the width of the A zone, so all A's.
import { Tap, zoneOf } from './uspsaTarget';

export type HitStandard = { kind: 'fist' } | { kind: 'all-a' };

// the distances these drills offer, in the order of the book's standards tables
export const hitStandardDistances = ['7 yd', '10 yd', '15 yd', '25 yd'];
const standardDrills = ['skill-practical-accuracy', 'skill-doubles', 'skill-group-shooting'];

export const FIST_CM = 10.16; // a fist, about 4 inches across

export function hitStandardFor(drillId: string, distance?: string): HitStandard | undefined {
  if (!standardDrills.includes(drillId) || !distance || !hitStandardDistances.includes(distance)) return undefined;
  return distance === '7 yd' ? { kind: 'fist' } : { kind: 'all-a' };
}

export const standardWords = (standard: HitStandard) => (standard.kind === 'fist' ? 'every hit inside a fist (about 4 in across)' : 'every hit an A');

// the smallest circle round a set of points (few points per rep, so every circle through two or three of them is tried)
export function enclosingCircle(points: Tap[]): { center: Tap; radius: number } {
  const fits = (center: Tap, radius: number) => points.every((point) => Math.hypot(point.x - center.x, point.y - center.y) <= radius + 1e-6);
  let best = { center: points[0] ?? { x: 0, y: 0 }, radius: Infinity };
  const consider = (center: Tap, radius: number) => { if (radius < best.radius && fits(center, radius)) best = { center, radius }; };
  if (points.length === 1) return { center: points[0]!, radius: 0 };
  points.forEach((a, i) => points.slice(i + 1).forEach((b, j) => {
    const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    consider(center, Math.hypot(a.x - center.x, a.y - center.y));
    points.slice(i + j + 2).forEach((c) => {
      const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
      if (Math.abs(d) < 1e-9) return;
      const ux = ((a.x ** 2 + a.y ** 2) * (b.y - c.y) + (b.x ** 2 + b.y ** 2) * (c.y - a.y) + (c.x ** 2 + c.y ** 2) * (a.y - b.y)) / d;
      const uy = ((a.x ** 2 + a.y ** 2) * (c.x - b.x) + (b.x ** 2 + b.y ** 2) * (a.x - c.x) + (c.x ** 2 + c.y ** 2) * (b.x - a.x)) / d;
      consider({ x: ux, y: uy }, Math.hypot(a.x - ux, a.y - uy));
    });
  }));
  return best;
}

// A rep passes or fails only when every round of it was tapped; undefined otherwise. The fist is measured to the holes' outer
// edges (a 9 mm hole is about 0.9 cm across).
export function meetsStandard(standard: HitStandard, taps: Tap[], rounds: number): boolean | undefined {
  if (!taps.length || taps.length < rounds) return undefined;
  if (standard.kind === 'all-a') return taps.every((tap) => zoneOf(tap) === 'a');
  return 2 * enclosingCircle(taps).radius + 0.9 <= FIST_CM;
}
