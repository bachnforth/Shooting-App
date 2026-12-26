import { classifierDivisions } from './classification';
import { Drill, TrainingSession } from './types';
import { hitFactorStandards, meetsPassMark, parTimeStandards, rankName, runRank, savedStrings } from './data/parTimeStandards';
import { isNoteDrill, isNotesSession, isUnlogged, isUnscored } from './data/skillSessions';
import { zonePointsOf } from './data/zonePoints';

export function netPoints(session: TrainingSession) {
  // Classifier results (they carry a division) keep the scorecard's own total, which already applies the zero floor per string.
  if (session.division && session.points !== undefined) return Math.max(0, session.points);
  const values = session.powerFactor === 'Major' ? { a: 5, c: 4, d: 2, m: -10 } : zonePointsOf(session.drillId);
  const scoredPoints = session.zoneHits
    ? session.zoneHits.a * values.a + session.zoneHits.c * values.c + session.zoneHits.d * values.d + session.zoneHits.m * values.m
    : (session.points ?? session.hits);
  return Math.max(0, scoredPoints - session.penalties);
}

// the distance a run was shot from (drills with distanceChoices), whether saved as a label or, before 2026-12-08, in yards
export function sessionDistance(session: TrainingSession) {
  return session.distance ?? (session.distanceYards ? `${session.distanceYards} yd` : undefined);
}

// what an entry's runs are compared within, like with like: the distance they were shot from, or the kind of mover (Moving Targets). The
// drop-down's name, its choices in order, and a run's own
export function likeWithLike(drill: Drill) {
  if (drill.distanceChoices) return { label: 'Distance', choices: drill.distanceChoices, of: sessionDistance };
  if (drill.moverChoices) return { label: 'Mover', choices: drill.moverChoices, of: (session: TrainingSession) => session.mover };
  return undefined;
}
// and the runs shown together out of some: the latest run's distance or mover until another is picked in the drop-down; a run saved without
// one is "Not recorded"
export function alikeRuns(drill: Drill, runs: TrainingSession[], picked?: string) {
  const like = likeWithLike(drill);
  const choiceOf = (run: TrainingSession) => like?.of(run) ?? 'Not recorded';
  const order = (name: string) => { const index = like?.choices.indexOf(name) ?? -1; return index < 0 ? 999 : index; };
  const choices = like ? [...new Set(runs.map(choiceOf))].sort((a, b) => order(a) - order(b)) : [];
  if (!like || !choices.length) return { label: '', choices, choice: '', runs };
  const choice = picked && choices.includes(picked) ? picked : choiceOf(runs.reduce((last, run) => (run.completedAt >= last.completedAt ? run : last)));
  return { label: like.label, choices, choice, runs: runs.filter((run) => choiceOf(run) === choice) };
}

export function hitFactor(session: TrainingSession) {
  if (!session.timeSeconds) return 0;
  return netPoints(session) / session.timeSeconds;
}

// your own Pass/Fail drills (first-time user review item 4) keep their par time as a time standard: a pass is within it with no misses, as
// Log a result shows it; the built-in pass/fail entries have no time standard and count over-par shots as misses
export function withinPar(session: TrainingSession, drill: Drill) {
  const par = drill.timeStandards?.[0];
  return !par || (session.timeSeconds !== undefined && (par.under ? session.timeSeconds < par.seconds : session.timeSeconds <= par.seconds));
}

// how an entry's results are read: as it is scored, but a pass or a fail on a standard whose strings each pass at their own hit factor, which
// has no hit factor of the whole run (Gateway Performance Standards, 2026-12-25)
export const resultKind = (drill: Drill) => (hitFactorStandards[drill.id] ? 'Pass/Fail' : drill.scoring);
// how a result is read: as its entry's are, or by its reps where it was saved before its Skill was scored by hit factor
const scoringOf = (session: TrainingSession, drill: Drill) => (isUnscored(session) ? 'Reps' : resultKind(drill));

export function sessionMetric(session: TrainingSession, drill: Drill) {
  switch (scoringOf(session, drill)) {
    case 'Time':
      return session.timeSeconds ?? 0;
    case 'Hit Factor':
      return hitFactor(session);
    case 'Pass/Fail': {
      // a standard scored string by string passes on its own pass mark, as its Results page says (P1T Elite: 6 of 8 runs, one on every
      // stage; user, 2026-12-24: it read "Fail" in History and Your progress unless all 8 passed)
      const standard = parTimeStandards[session.drillId] ?? hitFactorStandards[session.drillId]; const strings = savedStrings(session);
      // the level its times earned, counted from 1, where they earn one (Modern Samurai's belts): the higher, the better
      const levels = parTimeStandards[session.drillId]?.earnedLevels;
      if (levels && strings) return runRank(levels, strings);
      if (standard && strings) return meetsPassMark(standard, strings.map((string) => string.passed)) ? 1 : 0;
      return session.hits >= session.shots && withinPar(session, drill) ? 1 : 0;
    }
    case 'Reps':
      return session.shots ? (session.hits / session.shots) * 100 : 0;
    default:
      return netPoints(session);
  }
}

// What a Skills session's hits and shots count: A hits when hits were tapped, only its reps when they were not ("Don't tap", or a Skill with
// no hits to tap), clean reps on one saved with the Clean / Not clean call (removed from every Skill 2026-12-15). A session is compared only
// with ones that count the same thing, and one that only counted its reps with none: it read as 100% A hits, so it was the personal best and
// "better than usual" on a range day (a correction found with proficiency proposal 9, 2026-12-24)
export const skillReading = (session: TrainingSession, drill: Drill): 'clean' | 'hits' | 'reps' | undefined =>
  scoringOf(session, drill) !== 'Reps' || !session.reps?.length ? undefined
    : session.reps.some((rep) => rep.clean !== undefined || rep.faults.length) ? 'clean'
    : session.tapHits?.length ? 'hits' : 'reps';
// whether others of its entry can be set beside it: a Skills session counts by its share of A hits or its hit factor, never by its reps,
// by clean reps, or from before its Skill was scored
export const isMeasured = (session: TrainingSession, drill: Drill) => !isUnscored(session) && ['hits', undefined].includes(skillReading(session, drill));

export function formatMetric(session: TrainingSession, drill: Drill) {
  // a Skills drill logged as notes has no share of clean reps (Sight Tracking, 2026-12-12)
  if (isNoteDrill(drill.id)) return `${session.shots} ${session.shots === 1 ? 'rep' : 'reps'}`;
  if (isNotesSession(session)) return 'Notes';
  const metric = sessionMetric(session, drill);
  switch (scoringOf(session, drill)) {
    case 'Time':
      return metric ? `${metric.toFixed(2)} s` : '—';
    case 'Hit Factor':
      return `${metric.toFixed(2)} HF`;
    case 'Pass/Fail':
      return parTimeStandards[drill.id]?.earnedLevels ? rankName(parTimeStandards[drill.id]!.earnedLevels!, metric) : metric === 1 ? 'Pass' : 'Fail';
    case 'Reps':
      if (skillReading(session, drill) === 'reps') return `${session.shots} ${session.shots === 1 ? 'rep' : 'reps'}`;
      return `${Math.round(metric)}% ${skillReading(session, drill) === 'clean' ? 'clean' : 'A hits'}`;
    default:
      return `${Math.round(metric)} pts`;
  }
}

// The division a classifier result was shot in. Results saved before divisions were stored carry it in their class note
// ("Class C (47.17% of Limited HHF 7.6527)").
export function sessionDivision(session: TrainingSession) {
  return session.division ?? session.notes.match(/% of (.+?) HHF/)?.[1];
}

export function personalBest(sessions: TrainingSession[], drill: Drill) {
  if (isNoteDrill(drill.id) || isUnlogged(drill.id)) return undefined;
  const own = sessions.filter((session) => session.drillId === drill.id && !isNotesSession(session) && skillReading(session, drill) !== 'reps');
  // a Skill's best share of A hits once hits are tapped, never an old share of clean reps
  const measured = own.filter((session) => isMeasured(session, drill));
  const candidates = measured.length ? measured : own;
  if (!candidates.length) return undefined;
  return candidates.reduce((best, current) => {
    const bestMetric = sessionMetric(best, drill);
    const currentMetric = sessionMetric(current, drill);
    if (drill.scoring === 'Time') {
      if (!bestMetric) return current;
      return currentMetric > 0 && currentMetric < bestMetric ? current : best;
    }
    return currentMetric > bestMetric ? current : best;
  });
}

export function formatShortDate(iso: string) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(iso));
}

// A classifier's best result in each division shot, in the usual division order.
export function bestsByDivision(sessions: TrainingSession[], drill: Drill) {
  const best = new Map<string, TrainingSession>();
  sessions.filter((session) => session.drillId === drill.id).forEach((session) => {
    const division = sessionDivision(session) ?? 'Division not saved';
    const current = best.get(division);
    if (!current || sessionMetric(session, drill) > sessionMetric(current, drill)) best.set(division, session);
  });
  const order = (division: string) => { const index = (classifierDivisions as readonly string[]).indexOf(division); return index < 0 ? 99 : index; };
  return [...best.entries()].map(([division, session]) => ({ division, session })).sort((a, b) => order(a.division) - order(b.division));
}
