// Reading a transition drill's hits (user, 2026-12-15: "calling clean/not clean doesn't really make sense for a complex drill like
// this. I think it makes more sense to log the hits, and then for the app to suggest coaching based on the hit pattern"; "Yes" to the
// proposal). Designated Target, Target Transitions and Wide Transitions log only the hits, target by target, and the Results page reads
// them against the corrections of the transition drills in Practical Shooting Training. The thresholds are ours; the readings and
// coaching are the book's (pages in each comment). Hits are read on the body (aimed at the A zone's middle, as on the other Skills).
import { groupWidth } from './hitGoals';
import { bodyAim, Tap, targetZones, zoneOf } from './uspsaTarget';

export type TransitionReading = { id: string; title: string; count: number; unit: 'hits' | 'targets'; lines: string[] };

const SIDE_TREND = 0.8; // share of a target's hits on one side of its middle that reads as a trend to that side
const SIDE_CM = 2.5; // and how far off the middle, on average, they must sit
const SCATTER_CM = 20; // a target's hits spread wider than this (about 8 in) with no trend read as scattered

const [aLeft, aRight] = (() => { const xs = targetZones.bodyA.map((p) => p[0]!); return [Math.min(...xs), Math.max(...xs)]; })();
const [aTop, aBottom] = (() => { const ys = targetZones.bodyA.map((p) => p[1]!); return [Math.min(...ys), Math.max(...ys)]; })();

// a hit outside the A zone and off to the side of it (left or right of the A zone's sides, not above or below it)
const offSide = (tap: Tap) => zoneOf(tap) !== 'a' && (tap.x < aLeft || tap.x > aRight) && tap.y >= aTop - 2;
// a hit above or below the body's A zone, within its width
const offVertical = (tap: Tap) => zoneOf(tap) !== 'a' && tap.x >= aLeft && tap.x <= aRight && (tap.y < aTop || tap.y > aBottom);

// targets: each target's hits for the session (all reps poured together, target by target)
export function readTransitionHits(targets: Tap[][]): { readings: TransitionReading[]; total: number; aHits: number } {
  const all = targets.flat();
  const total = all.length;
  const aHits = all.filter((tap) => zoneOf(tap) === 'a').length;
  if (!total) return { readings: [], total, aHits };
  let overswing = 0; let scattered = 0;
  targets.forEach((taps) => {
    if (taps.length < 3) return;
    const left = taps.filter((tap) => tap.x < bodyAim.x).length;
    const side = Math.max(left, taps.length - left) / taps.length;
    const lean = Math.abs(taps.reduce((sum, tap) => sum + tap.x - bodyAim.x, 0) / taps.length);
    if (side >= SIDE_TREND && lean >= SIDE_CM) overswing += 1;
    else if ((groupWidth(taps) ?? 0) > SCATTER_CM) scattered += 1;
  });
  const pulled = all.filter(offSide).length;
  const vertical = all.filter(offVertical).length;
  const readings: TransitionReading[] = [
    // p. 98 and p. 160 (drag off), p. 98 and p. 161 (drag on): the hits land on the side the gun came from or went to
    ...(pulled ? [{ id: 'dragged', title: 'Hits pulled to the side', count: pulled, unit: 'hits' as const, lines: [
      'Shot dragged: moving your eyes off a target before you are done shooting it drags the hits off it, most often on targets you see as easy. Keep your eyes on the target until you are done shooting it.',
      'Broke shot early: pressing before the gun gets to the aim point drags the hit onto the target. See your sights show up on the target you are moving to before you fire.',
    ] }] : []),
    // p. 99 and p. 163: overswinging, "the hits will all trend on one side of the target"
    ...(overswing ? [{ id: 'overswing', title: 'Hits trending to one side', count: overswing, unit: 'targets' as const, lines: [
      'Overswing: relax your shoulders. A telltale sign is feeling very tense as you move the gun; your shoulders should be no more raised or tense than when you stand normally.',
    ] }] : []),
    // p. 162: vertical changes in an array
    ...(vertical ? [{ id: 'vertical', title: 'High or low hits', count: vertical, unit: 'hits' as const, lines: [
      'Missed the vertical change: moving the gun straight left or right after a target can give high or low hits. Look at the exact spot you want to hit on the next target; the sights go where you look.',
    ] }] : []),
    // p. 163: "If the hits are widely scattered on a target with no real pattern, select a more precise aiming scheme."
    ...(scattered ? [{ id: 'under-confirmed', title: 'Hits scattered with no pattern', count: scattered, unit: 'targets' as const, lines: [
      'Under-confirmed: select a more precise aiming scheme for that target.',
    ] }] : []),
  ];
  return { readings: readings.sort((a, b) => b.count - a.count), total, aHits };
}

// every hit an A: p. 99 and p. 163, "Do not over aim or over confirm on close-ranged, open targets ... 'Could I have been shooting sooner?'"
export const allAReading = ['Every hit was an A. Do not over-aim or over-confirm on close, open targets: shoot as soon as you see the gun is on target, and ask yourself, "Could I have been shooting sooner?"'];

// Rhythm Drill (pp. 221-222): its own corrections only, since the shooter is forced to fire on the rhythm and may not wait for the
// sights (so the other drills' aiming-scheme readings do not apply). `lines` gives the drill's coaching for a mistake id.
const CLUSTER_OUT = 2 / 3; // share of a target's hits outside the A zone, in a group no wider than SCATTER_CM, that reads as clustered there
export function readRhythmHits(targets: Tap[][], lines: (id: string) => string[]): { readings: TransitionReading[]; total: number; aHits: number } {
  const all = targets.flat();
  const total = all.length;
  const aHits = all.filter((tap) => zoneOf(tap) === 'a').length;
  if (!total) return { readings: [], total, aHits };
  // p. 222: "Hits clustered outside of the A-zone is indicative of looking at the wrong spot on the target"
  const clustered = targets.filter((taps) => taps.length >= 3 && taps.filter((tap) => zoneOf(tap) !== 'a').length / taps.length >= CLUSTER_OUT
    && (groupWidth(taps) ?? 0) <= SCATTER_CM).length;
  const pulled = all.filter(offSide).length;
  const readings: TransitionReading[] = [
    // p. 222: "Drag on/drag off transitions are the most common issue on this drill"
    ...(pulled ? [{ id: 'dragged', title: 'Hits pulled to the side', count: pulled, unit: 'hits' as const, lines: [...lines('dragged'), ...lines('late')] }] : []),
    ...(clustered ? [{ id: 'wrong-spot', title: 'Hits clustered outside the A\u00A0zone', count: clustered, unit: 'targets' as const, lines: lines('wrong-spot') }] : []),
  ];
  return { readings: readings.sort((a, b) => b.count - a.count), total, aHits };
}

// every hit an A on the Rhythm Drill: p. 221 ("Keep speeding up the rhythm until you find your breaking point") and p. 222's Evolution
export const rhythmAllAReading = ['Every hit was an A: speed up the rhythm. If you are already at your fastest pace, set the targets wider apart.'];
