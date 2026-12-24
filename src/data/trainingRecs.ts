// Live-fire training for the weak areas a range day showed (user, 2026-12-15: "recommends specific training that would isolate areas
// of weakness that the session revealed"). Each weak area the range-day coaching finds names the app's own drills that work on it
// alone, best first; the coaching then picks up to three (src/coaching.ts recommendTraining). Grounded in Practical Shooting Training
// (BOOK_NOTES.md; pages beside each line). A weak area the results cannot pin down (a day below your usual, a fade, a group in the
// wrong place, which points to the sights or zero) gets no drill.
import { CoachFocus } from './dryFire';
import { HitDirection } from './hitPatterns';

// Skills mistakes, by the mistake's id; `drillId:faultId` first where one id means different things on different drills.
const byFault: Record<string, string[]> = {
  // transitions: over- or under-swinging, tense shoulders (pp. 99, 163, 166): stop the gun on the spot, eyes first
  overswing: ['skill-wide-transitions', 'skill-spot-to-spot'],
  underswing: ['skill-spot-to-spot', 'skill-wide-transitions'],
  tense: ['skill-target-transitions', 'skill-wide-transitions'],
  // a shot fired before the gun arrived or as it left (pp. 98, 161, 172): the transition split into its exit and its entry (p. 103)
  dragged: ['skill-transition-entry-exit', 'skill-spot-to-spot'],
  early: ['skill-transition-entry-exit', 'skill-spot-to-spot'],
  // the eyes not on an exact spot (pp. 87, 101, 151)
  sight: ['skill-spot-to-spot', 'skill-target-transitions'],
  'far-dot': ['skill-spot-to-spot', 'skill-accelerator'],
  color: ['skill-spot-to-spot'],
  sweep: ['skill-spot-to-spot'],
  tunnel: ['skill-spot-to-spot', 'skill-target-transitions'],
  vertical: ['skill-target-transitions'],
  // too little or too much sight picture for the target (pp. 105, 110, 125-127, 213)
  rushed: ['skill-distance-changeup', 'skill-accelerator'],
  'far-rushed': ['skill-accelerator', 'skill-distance-changeup'],
  'under-confirmed': ['skill-distance-changeup', 'skill-confirmation'],
  'over-confirmed': ['skill-doubles', 'skill-accelerator'],
  predictive: ['skill-distance-changeup', 'skill-confirmation'],
  // the firing hand and trigger finger (pp. 83, 148): gun already up, one press, nothing else
  pushed: ['skill-trigger-control-speed', 'skill-group-shooting'],
  'far-pushed': ['skill-trigger-control-speed', 'skill-group-shooting'],
  freeze: ['skill-trigger-control-speed', 'skill-group-shooting'],
  sympathetic: ['skill-trigger-control-speed', 'skill-group-shooting'],
  'all-at-once': ['skill-group-shooting', 'skill-trigger-control-speed'],
  'grip-finger': ['skill-trigger-control-speed', 'skill-sight-tracking'],
  'skill-trigger-control-speed:tense': ['skill-group-shooting', 'skill-sight-tracking'],
  // support-hand pressure and a grip that changes during the string (pp. 92, 131, 217)
  support: ['skill-sight-tracking', 'skill-doubles'],
  'grip-changed': ['skill-sight-tracking', 'skill-doubles'],
  // recoil: over-correcting the rise (pp. 215-216, 226)
  'pushed-down': ['skill-measurement-drill', 'skill-sight-tracking'],
  overcorrected: ['skill-measurement-drill', 'skill-sight-tracking'],
  // one hand: holding the gun upright (p. 96)
  tilted: ['skill-single-handed'],
  // movement: entering, stopping and leaving positions (pp. 117-118, 189-190, 205-206)
  'sights-late': ['skill-unmounted-movement', 'skill-mounted-movement'],
  'rough-stop': ['skill-go-stop', 'skill-unmounted-movement'],
  'not-ready': ['skill-go-stop', 'skill-unmounted-movement'],
  'full-stop': ['skill-soft-stops', 'skill-go-stop'],
  'off-balance': ['skill-mounted-movement', 'skill-hitting-the-spot'],
  stance: ['skill-mounted-movement', 'skill-go-stop'],
  lean: ['skill-hitting-the-spot', 'skill-mounted-movement'],
  narrow: ['skill-go-stop', 'skill-hitting-the-spot'],
  robotic: ['skill-mounted-movement', 'skill-shooting-on-move'],
  // movers (pp. 115, 184)
  spot: ['skill-moving-targets'],
  'swinger-low': ['skill-moving-targets'],
  // the plan for a stage (p. 121)
  order: ['skill-designated-target', 'skill-mock-stage'],
  hesitated: ['skill-mock-stage', 'skill-designated-target'],
  // 'wrong-spot' (a tight group in the wrong place) points to the sights or zero (p. 82): no drill
};

export const faultTraining = (drillId: string, faultId: string) => byFault[`${drillId}:${faultId}`] ?? byFault[faultId] ?? [];

// Hit trends read from the tapped hits (BOOK_NOTES.md section 3; right-handed directions, the coaching mirrors them for the left hand).
export const directionTraining: Record<HitDirection, string[]> = {
  // the firing hand pushing as it fires, or the grip and trigger finger (pp. 88, 92, 148, 150)
  'low-left': ['skill-trigger-control-speed', 'skill-group-shooting'],
  left: ['skill-trigger-control-speed', 'skill-group-shooting'],
  right: ['skill-trigger-control-speed', 'skill-group-shooting'],
  // no book picture for straight low; read as anticipating the shot (our reading): a slow press first
  low: ['skill-group-shooting', 'skill-trigger-control-speed'],
  // too little support-hand pressure or the eyes moving onto the sights (pp. 88, 92, 150)
  high: ['skill-sight-tracking', 'skill-doubles'],
  'high-right': ['skill-sight-tracking', 'skill-doubles'],
  'high-left': ['skill-sight-tracking', 'skill-doubles'],
  'low-right': ['skill-sight-tracking', 'skill-trigger-control-speed'],
  // no pattern: a more precise aiming scheme (pp. 163, 206)
  scattered: ['skill-confirmation', 'skill-practical-accuracy'],
};
// low left with high right (high left with low right, left-handed): the grip changing during the string (p. 92, the Doubles page)
export const gripChangeTraining = ['skill-doubles', 'skill-sight-tracking'];

// The scorecards' own counts.
export const zoneTraining = {
  // under 70% A's with no trend to explain it: a grip drill first (pp. 81, 87)
  pointsDropped: ['skill-practical-accuracy', 'skill-group-shooting'],
  // misses: see a sight picture before each press (pp. 87, 125-127)
  misses: ['skill-practical-accuracy', 'skill-confirmation'],
  // no-shoots: a partial target among easy ones (pp. 109-110)
  noShoots: ['skill-distance-changeup'],
  // procedurals: walk the stage and shoot it as planned (p. 121)
  procedurals: ['skill-mock-stage'],
};

// A string of a pass / fail standard over its par time, by what the string tests (`tests` in src/data/parTimeStandards.ts).
export const stringTraining: Partial<Record<CoachFocus, string[]>> = {
  // a draw or a reload: the book's own one-target drills with only that in them (pp. 79-80)
  draw: ['pst-pairs-one-target'],
  reload: ['pst-four-aces'],
  // 2 rounds each at 7, 15 and 25 yards (Raven Wing), the Accelerator's own distances and rounds (p. 105)
  transitions: ['skill-accelerator'],
  // a run between two firing lines (Candle Challenge): far enough apart "to dismount the gun completely and run aggressively" (p. 189)
  movement: ['skill-unmounted-movement'],
};
