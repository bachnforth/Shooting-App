import { classifierDivisions } from './classification';
import { Drill, TrainingSession } from './types';
import { meetsPassMark, parTimeStandards, savedStrings } from './data/parTimeStandards';
import { isHitsOnlyDrill, isNoteDrill, isNotesSession } from './data/skillSessions';

export function netPoints(session: TrainingSession) {
  // Classifier results (they carry a division) keep the scorecard's own total, which already applies the zero floor per string.
  if (session.division && session.points !== undefined) return Math.max(0, session.points);
  const values = session.drillId === 'imported-trex-intermediate-carbine'
    ? { a: 10, c: 6, d: 2, m: -10 }
    : session.powerFactor === 'Major'
      ? { a: 5, c: 4, d: 2, m: -10 }
      : { a: 5, c: 3, d: 1, m: -10 };
  const scoredPoints = session.zoneHits
    ? session.zoneHits.a * values.a + session.zoneHits.c * values.c + session.zoneHits.d * values.d + session.zoneHits.m * values.m
    : (session.points ?? session.hits);
  return Math.max(0, scoredPoints - session.penalties);
}

// the distance a run was shot from (drills with distanceChoices), whether saved as a label or, before 2026-12-08, in yards
export function sessionDistance(session: TrainingSession) {
  return session.distance ?? (session.distanceYards ? `${session.distanceYards} yd` : undefined);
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

export function sessionMetric(session: TrainingSession, drill: Drill) {
  switch (drill.scoring) {
    case 'Time':
      return session.timeSeconds ?? 0;
    case 'Hit Factor':
      return hitFactor(session);
    case 'Pass/Fail': {
      // a standard scored string by string passes on its own pass mark, as its Results page says (P1T Elite: 6 of 8 runs, one on every
      // stage; user, 2026-12-24: it read "Fail" in History and Your progress unless all 8 passed)
      const standard = parTimeStandards[session.drillId]; const strings = savedStrings(session);
      if (standard && strings) return meetsPassMark(standard, strings.map((string) => string.points === 1)) ? 1 : 0;
      return session.hits >= session.shots && withinPar(session, drill) ? 1 : 0;
    }
    case 'Reps':
      return session.shots ? (session.hits / session.shots) * 100 : 0;
    default:
      return netPoints(session);
  }
}

export function formatMetric(session: TrainingSession, drill: Drill) {
  // a Skills drill logged as notes has no share of clean reps (Sight Tracking, 2026-12-12)
  if (isNoteDrill(drill.id)) return `${session.shots} ${session.shots === 1 ? 'rep' : 'reps'}`;
  if (isNotesSession(session)) return 'Notes';
  const metric = sessionMetric(session, drill);
  switch (drill.scoring) {
    case 'Time':
      return metric ? `${metric.toFixed(2)} s` : '—';
    case 'Hit Factor':
      return `${metric.toFixed(2)} HF`;
    case 'Pass/Fail':
      return metric === 1 ? 'Pass' : 'Fail';
    case 'Reps':
      // a Skills drill logged as hits only: its share of A hits (2026-12-15)
      // since 2026-12-15 no Skill has a call: a session with tapped hits shows its A hits, one without shows its reps; sessions saved
      // with Clean / Not clean before then keep their share of clean reps
      if (!isHitsOnlyDrill(drill.id) && session.reps?.some((rep) => rep.clean !== undefined || rep.faults.length)) return `${Math.round(metric)}% clean`;
      if (isHitsOnlyDrill(drill.id) || session.tapHits?.length || !session.reps?.length) return `${Math.round(metric)}% A hits`;
      return `${session.shots} ${session.shots === 1 ? 'rep' : 'reps'}`;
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
  if (isNoteDrill(drill.id)) return undefined;
  const candidates = sessions.filter((session) => session.drillId === drill.id && !isNotesSession(session));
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
