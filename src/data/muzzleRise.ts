// Measurement Drill: the muzzle rise read from the tapped hits (proficiency proposal 3, PROFICIENCY_REVIEW.md; user, 2026-12-17: build
// the proposals in the agreed order, starting with #3). No new input: each rep's two taps are its two shots, in the order tapped (the
// rep page asks for shot 1 first: `shotOrder` in the drill's session config).
//   Measure, p. 215: "Fire a second shot at the point the gun recoiled to without re-aiming ... The distance between the two shots is the
//   information you are looking for. This will measure how much the muzzle rises and thus how much it should be returned."
//   Return, pp. 215-216: return the muzzle and fire again, "Start going slowly (1 or 2 seconds between shots)" and speed up; "The main
//   issue you will have as you learn to shoot faster and faster is battling your tendency to overcorrect or overcontrol that recoil."
// Ours: the distance in inches (the app's other hit measures are inches), and shot 2 landing below shot 1 read as overcorrecting, below
// meaning more than 1 in lower (a 9 mm hole is about 0.35 in, and a tap is placed by eye).
import type { SkillRep } from '../types';
import type { Tap } from './uspsaTarget';

const BELOW_CM = 2.54; // shot 2 more than 1 in lower than shot 1 (ours)

// a rep's two shots, in the order tapped
const shotsOf = (rep: SkillRep): [Tap, Tap] | undefined => {
  const taps = (rep.hits ?? []).flatMap((hit) => hit.taps);
  return taps.length >= 2 ? [taps[0]!, taps[1]!] : undefined;
};

// how far shot 2 landed from shot 1, in cm, center to center
export function shotDistance(rep: SkillRep) {
  const shots = shotsOf(rep);
  return shots ? Math.hypot(shots[1].x - shots[0].x, shots[1].y - shots[0].y) : undefined;
}

// shot 2 below shot 1 (the target's y runs down)
export function landedBelow(rep: SkillRep) {
  const shots = shotsOf(rep);
  return shots ? shots[1].y - shots[0].y > BELOW_CM : false;
}

const average = (values: number[]) => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : undefined);

// a set of reps of one part (Measure or Return): the average distance, the average time between shots, how many were tapped and how
// many landed below
export function readPart(reps: SkillRep[], part: string) {
  const own = reps.filter((rep) => rep.variant === part);
  const distances = own.map(shotDistance).filter((value): value is number => value !== undefined);
  const seconds = own.map((rep) => rep.seconds).filter((value): value is number => Boolean(value));
  return {
    reps: own.length,
    tapped: distances.length,
    distance: average(distances),
    seconds: average(seconds),
    below: own.filter(landedBelow).length,
  };
}
