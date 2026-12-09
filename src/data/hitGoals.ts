// A hit goal for each distance (user, 2026-12-08: "for a drill like this and doubles, the desired outcome would be a grouping the size
// of about a fist at 7 yards. As you move back to about 25 yards the standard for hits would be something like all a zone"; "Build 1,
// 2 and 3"). Goals, not pass or fail (user, 2026-12-08: "Don't think of these "standards" for the skills as pass or fail. The purpose
// is simply to identify trends and short falls in technique"): the app shows how your hits compare with the goal and which hits fall
// outside it, never a verdict.
//
// 10 yards (user, 2026-12-08: "Jumping straight to all A's at 10 yards seems a little under zealous. The zone is pretty large
// vertically. Please do some math and compare the ratio of 7 yards to 10 yards"): a group opens in proportion to the distance (the book:
// groups open concentrically, pp. 89, 152, 155), so the fist at 7 yards becomes 4 in x 10/7 = 5.7 in at 10 yards. All A's would have
// allowed 5.9 in side to side but 11 in up and down (the body A zone is 15 x 28 cm), nearly twice that. The goal is put as a size you
// can picture (user, 2026-12-09: "The 5 3/4" is not a practical measurement. Something like and open hand print makes more sense"): an
// adult's open hand print fits in a circle about 7 in across (a hand is about 7 to 7.5 in from the wrist to the middle fingertip).
// 15 and 25 yards keep all A's: the book's goal at 15 (Practical Accuracy, pp. 87, 149) and 25 (Group Shooting, p. 81), and the user's
// at 25.
import { Tap, zoneOf } from './uspsaTarget';

// group: every hit inside a circle this many cm across, round the group's middle; all-a: every hit in the A zone
export type HitGoal = { kind: 'group'; cm: number; words: string; ring: string } | { kind: 'all-a'; words: string };

// the distances these drills offer, in the order of the book's standards tables
export const hitGoalDistances = ['7 yd', '10 yd', '15 yd', '25 yd'];
const goalDrills = ['skill-practical-accuracy', 'skill-doubles', 'skill-group-shooting', 'skill-trigger-control-speed'];

const FIST_CM = 10.16; // a fist, about 4 inches across
const HAND_CM = 17.78; // an open hand print, about 7 inches across
const goals: Record<string, HitGoal> = {
  '7 yd': { kind: 'group', cm: FIST_CM, words: 'a group about the size of a fist (4 in across)', ring: 'a fist, 4 in across' },
  '10 yd': { kind: 'group', cm: HAND_CM, words: 'a group about the size of an open hand print (about 7 in across)', ring: 'an open hand print, about 7 in across' },
  '15 yd': { kind: 'all-a', words: 'every hit in the A zone' },
  '25 yd': { kind: 'all-a', words: 'every hit in the A zone' },
};

export function hitGoalFor(drillId: string, distance?: string): HitGoal | undefined {
  return goalDrills.includes(drillId) && distance ? goals[distance] : undefined;
}

const HOLE_CM = 0.9; // a 9 mm hole: groups are measured to the holes' outer edges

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

// how wide a rep's hits are, in cm, to the holes' outer edges (two hits or more)
export const groupWidth = (taps: Tap[]) => (taps.length < 2 ? undefined : 2 * enclosingCircle(taps).radius + HOLE_CM);

// the hits outside the goal: beyond the goal circle round the group's middle, or outside the A zone
export function outsideGoal(goal: HitGoal, taps: Tap[], middle?: Tap): Tap[] {
  if (goal.kind === 'all-a') return taps.filter((tap) => zoneOf(tap) !== 'a');
  if (!middle) return [];
  return taps.filter((tap) => Math.hypot(tap.x - middle.x, tap.y - middle.y) + HOLE_CM / 2 > goal.cm / 2);
}
