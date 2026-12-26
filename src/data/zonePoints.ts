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
