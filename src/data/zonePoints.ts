import type { TrainingSession } from '../types';
import type { CoachFocus } from './dryFire';

// What a hit in each zone scores, by entry, for the courses that do not score as USPSA minor does (A 5, C 3, D 1, a miss -10). The scorecards
// and every place that reads a saved run back use these.
export type ZonePoints = { a: number; c: number; d: number; m: number };
export const minorPoints: ZonePoints = { a: 5, c: 3, d: 1, m: -10 };
const own: Record<string, ZonePoints> = {
  'imported-trex-intermediate-carbine': { a: 10, c: 6, d: 2, m: -10 },
  // points only, where a miss scores nothing: History and Your progress took 10 points off for each one (found 2026-12-25)
  'imported-xa-cqb': { a: 5, c: 3, d: 1, m: 0 },
  'imported-xa-bill-drill-run-down': { a: 5, c: 3, d: 1, m: 0 },
};
export const zonePointsOf = (drillId: string) => own[drillId] ?? minorPoints;

// and what one adds in seconds, by entry, for the courses scored by time plus penalties instead: SpecTrain's Billy Drill, "add .5 seconds for each
// charlie, 1 second for each delta, and 5 seconds for each mike"
const seconds: Record<string, ZonePoints> = { 'imported-spectrain-billy': { a: 0, c: 0.5, d: 1, m: 5 } };
export const zoneSecondsOf = (drillId: string): ZonePoints | undefined => seconds[drillId];

// The courses scored on points only with a par time per string (seconds). A string's time is its last shot's, so one over its par has late
// shots: each counts as a miss (Xray Alpha's sheets: "Any shot over time standard counts as a miss.") or, with ownBox, goes in the OT box
// once it is more than OVERTIME late (PSTG K; USPSA Competition Rules 9.4.6.2). tests: what to train when a string is over par, for the range
// day's review, as on the par-time standards (our reading of each course)
export const OVERTIME = 0.3;
export const pointsPars: Record<string, { pars: number[]; ownBox?: boolean; tests: CoachFocus[] }> = {
  // into prone, the runs from 40 to 20 and 20 to 10 meters, two rifle-to-pistol transitions (a draw, as on the Man Card), a magazine change
  'imported-xa-cqb': { pars: [6, 9, 7, 6, 3, 5], tests: ['movement', 'movement', 'movement', 'draw', 'draw', 'reload'] },
  // from 25 to 10 to 5 yards in one string
  'imported-xa-bill-drill-run-down': { pars: [15], tests: ['movement'] },
  // M L M R M, strong hand only, the run from 15 to 7 yards, weak hand only, a reload
  'imported-pstg-k-standards': { pars: [6, 6, 6, 6, 6], ownBox: true, tests: ['transitions', 'draw', 'movement', 'draw', 'reload'] },
};
export const isOverPar = (drillId: string, string: number, timeSeconds: number) => {
  const course = pointsPars[drillId];
  return Boolean(course && timeSeconds > course.pars[string]! + (course.ownBox ? OVERTIME : 0));
};
// a saved run's strings over their par, by their time or (one saved before the time was asked for, 2026-12-26) by the shots in their OT box
export const stringsOverPar = (session: TrainingSession) => (session.stageResults ?? []).filter((row) => isOverPar(session.drillId, row.stage - 1, row.timeSeconds)
  || Boolean(pointsPars[session.drillId]?.ownBox && row.pen));
// its misses that may be late shots, not wide ones: a run does not say which, so every one on a string over par (at the end of the course: of the run)
export function lateMisses(session: TrainingSession) {
  const over = stringsOverPar(session);
  if (!over.length || pointsPars[session.drillId]!.ownBox) return 0;
  return session.scoringMode === 'End of course' ? session.zoneHits?.m ?? 0 : over.reduce((sum, row) => sum + row.m, 0);
}
