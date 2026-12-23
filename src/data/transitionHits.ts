// Reading a transition drill's hits (user, 2026-12-15: "calling clean/not clean doesn't really make sense for a complex drill like
// this. I think it makes more sense to log the hits, and then for the app to suggest coaching based on the hit pattern"; "Yes" to the
// proposal). Designated Target, Target Transitions and Wide Transitions log only the hits, target by target, and the Results page reads
// them against the corrections of the transition drills in Practical Shooting Training. The thresholds are ours; the readings and
// coaching are the book's (pages in each comment). Hits are read on the body (aimed at the A zone's middle, as on the other Skills).
import { groupWidth } from './hitGoals';
import { bodyAim, Tap, targetZones, zoneOf } from './uspsaTarget';

export type TransitionReading = { id: string; title: string; count: number; unit: 'hits' | 'targets'; lines: string[] };
// the readings below, by id, and the all-A row the Results page adds ('all-a'); 'clustered' is read only for a drill that names it
// (the Rhythm Drill, p. 222: "Hits clustered outside of the A-zone is indicative of looking at the wrong spot on the target"), in place
// of the overswing and high-or-low readings
export type HitReadingId = 'dragged' | 'overswing' | 'vertical' | 'clustered' | 'under-confirmed' | 'all-a';
// a drill's own words for a reading (its own mistakes, from its own pages), in place of the general lines; null where the reading does
// not fit the drill
export type OwnLines = Partial<Record<HitReadingId, string[] | null>>;

const SIDE_TREND = 0.8; // share of a target's hits on one side of its middle that reads as a trend to that side
const SIDE_CM = 2.5; // and how far off the middle, on average, they must sit
const SCATTER_CM = 20; // a target's hits spread wider than this (about 8 in) with no trend read as scattered

const [aLeft, aRight] = (() => { const xs = targetZones.bodyA.map((p) => p[0]!); return [Math.min(...xs), Math.max(...xs)]; })();
const [aTop, aBottom] = (() => { const ys = targetZones.bodyA.map((p) => p[1]!); return [Math.min(...ys), Math.max(...ys)]; })();
// how far off the middle, on average, hits above or below it must sit: SIDE_CM in proportion to the A zone's height (it is taller than
// it is wide)
const UP_DOWN_CM = (SIDE_CM * (aBottom - aTop)) / (aRight - aLeft);

// a hit outside the A zone and off to the side of it (left or right of the A zone's sides, not above or below it)
const offSide = (tap: Tap) => zoneOf(tap) !== 'a' && (tap.x < aLeft || tap.x > aRight) && tap.y >= aTop - 2;
// a hit above or below the body's A zone, within its width
const offVertical = (tap: Tap) => zoneOf(tap) !== 'a' && tap.x >= aLeft && tap.x <= aRight && (tap.y < aTop || tap.y > aBottom);

// Special Challenges (proficiency proposal 8): a target reads as scattered only when at least this share of its hits is outside the A
// zone too (ours), so a session of mostly A hits is never called erratic
export const ERRATIC_OFF = 1 / 3;

// targets: each target's hits for the session (all reps poured together, target by target); own: the drill's own lines (OwnLines);
// offShare: the least share of a target's hits outside the A zone for it to read as scattered
export function readTransitionHits(targets: Tap[][], own: OwnLines = {}, offShare = 0): { readings: TransitionReading[]; total: number; aHits: number } {
  const all = targets.flat();
  const total = all.length;
  const aHits = all.filter((tap) => zoneOf(tap) === 'a').length;
  if (!total) return { readings: [], total, aHits };
  // a drill that reads clusters: a target's hits to one side, or high or low, are one reading (clustered), not an overswing
  const clusters = Boolean(own.clustered);
  let overswing = 0; let clustered = 0; let scattered = 0;
  targets.forEach((taps) => {
    if (taps.length < 3) return;
    const left = taps.filter((tap) => tap.x < bodyAim.x).length;
    const side = Math.max(left, taps.length - left) / taps.length;
    const lean = Math.abs(taps.reduce((sum, tap) => sum + tap.x - bodyAim.x, 0) / taps.length);
    const toSide = side >= SIDE_TREND && lean >= SIDE_CM;
    const high = taps.filter((tap) => tap.y < bodyAim.y).length;
    const upDown = Math.max(high, taps.length - high) / taps.length >= SIDE_TREND
      && Math.abs(taps.reduce((sum, tap) => sum + tap.y - bodyAim.y, 0) / taps.length) >= UP_DOWN_CM;
    if (clusters && (toSide || upDown)) clustered += 1;
    else if (!clusters && toSide) overswing += 1;
    else if ((groupWidth(taps) ?? 0) > SCATTER_CM && taps.filter((tap) => zoneOf(tap) !== 'a').length / taps.length >= offShare) scattered += 1;
  });
  const pulled = all.filter(offSide).length;
  const vertical = all.filter(offVertical).length;
  // each reading in the drill's own words where it has them (user, 2026-12-16: "make sure the coaching being given is applicable to the
  // skill being trained"), the general transition lines where it does not, and left out where the drill says it does not fit
  const reading = (id: HitReadingId, title: string, count: number, unit: 'hits' | 'targets', general: string[]): TransitionReading[] =>
    !count || own[id] === null ? [] : [{ id, title, count, unit, lines: own[id] ?? general }];
  const readings: TransitionReading[] = [
    // p. 98 and p. 160 (drag off), p. 98 and p. 161 (drag on): the hits land on the side the gun came from or went to
    ...reading('dragged', 'Hits pulled to the side', pulled, 'hits', [
      'Shot dragged: moving your eyes off a target before you are done shooting it drags the hits off it, most often on targets you see as easy. Keep your eyes on the target until you are done shooting it.',
      'Broke shot early: pressing before the gun gets to the aim point drags the hit onto the target. See your sights show up on the target you are moving to before you fire.',
    ]),
    // p. 99 and p. 163: overswinging, "the hits will all trend on one side of the target"
    ...reading('overswing', 'Hits trending to one side', overswing, 'targets', [
      'Overswing: relax your shoulders. A telltale sign is feeling very tense as you move the gun; your shoulders should be no more raised or tense than when you stand normally.',
    ]),
    // p. 222 (Rhythm Drill): hits clustered off the middle of a target, read only for a drill whose own words name it
    ...reading('clustered', 'Hits clustered off the middle', clustered, 'targets', []),
    // p. 162: vertical changes in an array
    ...reading('vertical', 'High or low hits', clusters ? 0 : vertical, 'hits', [
      'Missed the vertical change: moving the gun straight left or right after a target can give high or low hits. Look at the exact spot you want to hit on the next target; the sights go where you look.',
    ]),
    // p. 163: "If the hits are widely scattered on a target with no real pattern, select a more precise aiming scheme."
    ...reading('under-confirmed', 'Hits scattered with no pattern', scattered, 'targets', [
      'Under-confirmed: select a more precise aiming scheme for that target.',
    ]),
  ];
  return { readings: readings.sort((a, b) => b.count - a.count), total, aHits };
}

// every hit an A: p. 99 and p. 163, "Do not over aim or over confirm on close-ranged, open targets ... 'Could I have been shooting sooner?'"
export const allAReading = ['Every hit was an A. Do not over-aim or over-confirm on close, open targets: shoot as soon as you see the gun is on target, and ask yourself, "Could I have been shooting sooner?"'];
