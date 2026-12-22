// Measurement Drill: the muzzle rise read from the tapped hits (proficiency proposal 3, PROFICIENCY_REVIEW.md; user, 2026-12-17: build
// the proposals in the agreed order, starting with #3). No new input: each rep's two taps are its two shots, in the order tapped (the
// rep page asks for shot 1 first: `shotOrder` in the drill's session config).
//   Measure, p. 215: "Fire a second shot at the point the gun recoiled to without re-aiming ... The distance between the two shots is the
//   information you are looking for. This will measure how much the muzzle rises and thus how much it should be returned."
// Return reps are not tapped or read (user, 2026-12-22): the book measures nothing there ("This drill does not have any objective to
// build or correct technique", p. 216). Taps saved on them before then stay in the saved session, unread.
// Ours: the distance in inches (the app's other hit measures are inches), a straight line center to center, shot order = tap order.
import type { SkillRep } from '../types';
import type { Tap } from './uspsaTarget';

// a Measure rep's two shots, in the order tapped
const shotsOf = (rep: SkillRep): [Tap, Tap] | undefined => {
  if (rep.variant !== 'Measure') return undefined;
  const taps = (rep.hits ?? []).flatMap((hit) => hit.taps);
  return taps.length >= 2 ? [taps[0]!, taps[1]!] : undefined;
};

// how far shot 2 landed from shot 1, in cm, center to center
export function shotDistance(rep: SkillRep) {
  const shots = shotsOf(rep);
  return shots ? Math.hypot(shots[1].x - shots[0].x, shots[1].y - shots[0].y) : undefined;
}

const average = (values: number[]) => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : undefined);

// the average muzzle rise of a set of reps, undefined when none was tapped
export const averageRise = (reps: SkillRep[]) => average(reps.map(shotDistance).filter((value): value is number => value !== undefined));
