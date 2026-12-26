// Range-day coaching (user, 2026-11-30): at the end of a range plan, look at the results saved during it for trends and turn them
// into feedback and dry-fire homework. Rule-based and offline, like the Skills coaching; findings are clues, not proof.
import { isMeasured, likeWithLike, resultKind, sessionMetric, withinPar } from './analytics';
import { CoachFocus, dryFireDrills, DryFireDrill } from './data/dryFire';
import { coachesGrip, gripChanged, gripTrend, hitAdvice, HitDirection, hitLabels, mirrored, ShootingHand } from './data/hitPatterns';
import { hasGripFault, isHitsOnlyDrill, isNoteDrill, logsNoMistakes, noShootsOf, repIsClean, sessionZones, SIGHT_TRACKING_ID, sightTrackingTip, skillSessionConfigs } from './data/skillSessions';
import { directionTraining, faultTraining, gripChangeTraining, stringTraining, zoneTraining } from './data/trainingRecs';
import { patternOf } from './data/hitGroups';
import { EarnedLevel, hitFactorStandards, partsOf, parTimeStandards, savedStrings, stagesFor, tierOf } from './data/parTimeStandards';
import { countZones } from './data/uspsaTarget';
import { lateMisses, OVERTIME, pointsPars, stringsOverPar, zonePointsOf, zoneSecondsOf } from './data/zonePoints';
import { Drill, PlanRun, RangePlanItem, TrainingSession } from './types';

// train: the app's drills that work on this alone, best first (src/data/trainingRecs.ts); seenIn: the drills it showed up in, which are
// not recommended for it (the point is to isolate it)
export type Finding = { tone: 'good' | 'work'; title: string; detail: string; focus?: CoachFocus[]; weight: number; train?: string[]; seenIn?: string[] };

const higherIsBetter = (drill: Drill) => resultKind(drill) !== 'Time';
const passFail = (drill: Drill) => resultKind(drill) === 'Pass/Fail';
const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const fmt = (drill: Drill, value: number) => resultKind(drill) === 'Time' ? `${value.toFixed(2)} s`
  : resultKind(drill) === 'Hit Factor' ? value.toFixed(2)
    : resultKind(drill) === 'Reps' ? `${Math.round(value)}%`
      : passFail(drill) ? `${Math.round(value * 100)}% passed` : `${Math.round(value)} pts`;
const metricName = (drill: Drill) => resultKind(drill) === 'Time' ? 'time' : resultKind(drill) === 'Hit Factor' ? 'hit factor' : resultKind(drill) === 'Reps' ? 'share of A hits' : passFail(drill) ? 'pass rate' : 'score';

// The results saved during a range day, matched to the plan's items in order (an entry listed twice fills its first slot first).
export function resultsByItem(run: PlanRun, sessions: TrainingSession[]) {
  const own = sessions.filter((session) => session.planRunId === run.id).sort((a, b) => a.completedAt.localeCompare(b.completedAt));
  const used = new Set<string>();
  return run.items.map((item: RangePlanItem) => {
    const results = own.filter((session) => session.drillId === item.drillId && !used.has(session.id)).slice(0, item.iterations);
    results.forEach((session) => used.add(session.id));
    return { item, results };
  });
}

// Mistake buttons on Skills sessions, mapped to what dry fire should work on.
const faultFocus: Record<string, CoachFocus[]> = {
  overswing: ['transitions', 'tension'], underswing: ['transitions'], dragged: ['transitions', 'sights'], early: ['sights', 'calling'],
  sight: ['sights'], tense: ['tension'], 'far-rushed': ['precision', 'calling'], 'far-pushed': ['trigger'],
  'far-dot': ['sights'],
};

// Hit-pattern directions, mapped to what dry fire should work on.
const directionFocus: Record<HitDirection, CoachFocus[]> = {
  'low-left': ['trigger', 'grip'], left: ['trigger'], right: ['trigger', 'grip'], low: ['anticipation'], 'high-right': ['anticipation', 'grip'],
  'low-right': ['grip'], 'high-left': ['grip'], high: ['sights'], scattered: ['calling'],
};

const plural = (count: number, one: string, many = `${one}s`) => (count === 1 ? one : many);
const listed = (numbers: Array<number | string>) => (numbers.length < 2 ? numbers.join() : `${numbers.slice(0, -1).join(', ')} and ${numbers[numbers.length - 1]}`);

// whether any number of shots may be fired, so a miss can be made up: the Skills scored by hit factor and the Comstock classifiers
const takesMakeUps = (drill?: Drill) => Boolean(drill && (skillSessionConfigs[drill.id]?.hitFactor || (drill.collection === 'Classifier' && !drill.scoringDetails?.startsWith('Virginia Count'))));

type FailedString = { number: number; label: string; test: CoachFocus; slow: boolean; misses: number; dropped: boolean; passes: number; tries: number };

// The strings of a standard that failed today and how, with their passes in the last five runs (runs: today's among them, as Your progress
// counts them). A string on a par time that failed with no miss was over it. One passed at its own hit factor (Gateway) was too slow when
// all its points in that time would still be under its class; with no miss and time enough, it dropped the points. Where the times earn a level
// (Modern Samurai's belts), a string is held to the next one.
function failedStrings(drill: Drill, failed: TrainingSession[], runs: TrainingSession[], next?: EarnedLevel): FailedString[] {
  const tier = tierOf(failed[0]!);
  const byHitFactor = hitFactorStandards[drill.id]; const standard = byHitFactor ?? parTimeStandards[drill.id]!;
  const pars = next?.pars ?? (byHitFactor ? [] : stagesFor(parTimeStandards[drill.id]!, tier).map((stage) => stage.par));
  const rows = failed.flatMap((session) => savedStrings(session) ?? []);
  const passed = (row: (typeof rows)[number]) => (next ? !row.m && row.timeSeconds <= pars[row.stage - 1]! : row.passed);
  const tooSlow = (row: (typeof rows)[number]) => {
    const own = byHitFactor?.stages[row.stage - 1];
    return own ? own.points / row.timeSeconds < own.classes[0]!.hitFactor : !row.m || row.timeSeconds > pars[row.stage - 1]!;
  };
  return partsOf(drill, tier).map(({ label, strings }, index) => {
    const lost = rows.filter((row) => strings.includes(row.stage - 1) && !passed(row));
    const tries = runs.flatMap((session) => strings.map((at) => passed(savedStrings(session)![at]!)));
    return {
      number: index + 1, label, test: standard.tests[strings[0]!]!, slow: lost.some(tooSlow), misses: lost.reduce((sum, row) => sum + row.m, 0),
      dropped: lost.some((row) => !row.m && !tooSlow(row)), passes: tries.filter(Boolean).length, tries: tries.length,
    };
  }).filter((string) => string.slow || string.misses || string.dropped);
}

// what to train for the strings that failed or ran out of time: the one behind the most of them first
const aimAt = (aims: CoachFocus[]) => {
  const count = (aim: CoachFocus) => aims.filter((other) => other === aim).length;
  const focus = [...new Set(aims)].sort((a, b) => count(b) - count(a));
  return { focus, train: focus.flatMap((aim) => stringTraining[aim] ?? []) };
};

// Why the runs of a pass/fail entry failed. A standard names its strings (proficiency proposal #5): the ones that failed today, then how often
// the one that fails the most has passed ("A single attempt does not mean much; you are looking for consistency.", p. 79, said of the
// book's own drills; counting a standard's strings one by one is ours). Training and homework follow that string, not the whole standard.
function whyFailed(drill: Drill, failed: TrainingSession[], lastFive: TrainingSession[], next?: EarnedLevel): Pick<Finding, 'detail' | 'focus' | 'train'> {
  const byHitFactor = hitFactorStandards[drill.id]; const inStages = Boolean(parTimeStandards[drill.id]?.scoreGroups);
  const runs = lastFive.filter(savedStrings);
  const strings = byHitFactor || parTimeStandards[drill.id] ? failedStrings(drill, failed, runs, next) : [];
  if (strings.length) {
    // "string 5 (7 yd · 2 card · Reload · 4 card)", "strings 2 and 5"
    const named = (list: FailedString[], course = false) => `${plural(list.length, inStages ? 'stage' : 'string')} ${listed(list.map((item) => item.number))}${course && list.length === 1 ? ` (${list[0]!.label})` : ''}`;
    const level = byHitFactor ? ` for ${byHitFactor.stages[0]!.classes[0]!.label} class` : '';
    const slow = strings.filter((item) => item.slow);
    const missed = strings.filter((item) => item.misses);
    const dropped = strings.filter((item) => item.dropped);
    const ways = [
      { list: slow, was: `${plural(slow.length, 'was', 'were')} ${byHitFactor ? `too slow${level}` : next ? `over the ${next.label} par` : 'over par'}` },
      { list: missed, was: missed.length === 1 ? `had ${missed[0]!.misses} ${plural(missed[0]!.misses, 'miss', 'misses')}` : 'had misses' },
      { list: dropped, was: `dropped too many points${level}` },
    ].filter((way) => way.list.length);
    const today = strings.length === 1 ? `${named(strings, true)} ${ways.map((way) => way.was).join(' and ')}` : ways.map((way) => `${named(way.list)} ${way.was}`).join('; ');
    // one try says which strings failed, not which one keeps failing. A stage shot twice in every run counts its own runs (P1T Elite)
    const { tries } = strings[0]!;
    const passes = Math.min(...strings.map((item) => item.passes));
    // a level above the one that passes is made, not passed
    const above = next === parTimeStandards[drill.id]?.earnedLevels?.[0] ? undefined : next;
    const worst = tries > 1 ? strings.filter((item) => item.passes === passes) : strings;
    const record = inStages ? `passed ${passes || 'none'} of its last ${tries} runs.` : `${above ? `made ${above.label}` : 'passed'} in ${passes || 'none'} of your last ${tries} runs.`;
    const keeps = tries < 2 ? '' : strings.length === 1 ? ` It ${record}` : worst.length === strings.length ? ` Each ${record}`
      : ` Of these, ${named(worst, true)} ${above ? `${plural(worst.length, 'falls', 'fall')} short` : plural(worst.length, 'fails', 'fail')} the most: ${plural(worst.length, 'it', 'each')} ${record}`;
    return { detail: `${today[0]!.toUpperCase()}${today.slice(1)}.${keeps}`, ...aimAt(worst.map((item) => (item.slow ? item.test : 'precision'))) };
  }
  const aim = aimAt([drill.category === 'Reload' ? 'reload' : drill.category === 'Draw' ? 'draw' : 'precision']);
  if (drill.builtIn) return { detail: drill.category === 'Draw' ? 'The draw and first shot decide these.' : 'Check which strings failed: time or misses.', ...aim };
  // your own drill has one time and its misses
  const over = failed.filter((session) => !withinPar(session, drill)).length;
  const misses = failed.reduce((sum, session) => sum + Math.max(0, session.shots - session.hits), 0);
  return { detail: [...(over ? [`Over par in ${over} ${plural(over, 'run')}.`] : []), ...(misses ? [`${misses} ${plural(misses, 'miss', 'misses')}.`] : [])].join(' '), ...aim };
}

export function coachRangeDay(run: PlanRun, sessions: TrainingSession[], drills: Map<string, Drill>, hand: ShootingHand) {
  const findings: Finding[] = [];
  const own = sessions.filter((session) => session.planRunId === run.id).sort((a, b) => a.completedAt.localeCompare(b.completedAt));
  const drillIds = [...new Set(own.map((session) => session.drillId))];

  // 1. Each entry: today against your earlier results, and how today went from the first run to the last.
  drillIds.forEach((id) => {
    const drill = drills.get(id);
    // a Skills drill logged as notes has no result to compare (Sight Tracking, 2026-12-12)
    if (!drill || isNoteDrill(id)) return;
    // a drill shot at a distance you choose is compared distance by distance, like with like (user, 2026-12-06), one shot with a kind of
    // mover kind by kind, and a standard shot at a level with its own par times level by level (Norstar's tiers, Manzano's levels)
    const like = likeWithLike(drill);
    const setupOf = (session: TrainingSession) => (like ? like.of(session) : tierOf(session)?.label);
    [...new Set(own.filter((session) => session.drillId === id).map(setupOf))].forEach((setup) => {
      // a Skills session is compared by its share of A hits, so only one with tapped hits, or by its hit factor
      const same = (session: TrainingSession) => session.drillId === id && setupOf(session) === setup && isMeasured(session, drill);
      const name = setup ? `${drill.name} (${setup})` : drill.name;
      const today = own.filter(same);
      // a pass is a pass at whatever level it was earned
      const measure = (session: TrainingSession) => (passFail(drill) ? Math.min(1, sessionMetric(session, drill)) : sessionMetric(session, drill));
      const values = today.map(measure).filter((value) => passFail(drill) || value > 0);
      if (!values.length) return;
      const better = (a: number, b: number) => higherIsBetter(drill) ? a > b : a < b;
      const earlier = sessions.filter((session) => same(session) && session.planRunId !== run.id && session.completedAt < run.startedAt)
        .sort((a, b) => a.completedAt.localeCompare(b.completedAt)).slice(-5);
      const before = earlier.map(measure).filter((value) => passFail(drill) || value > 0);
      const todayAvg = average(values);
      if (before.length) {
        const prior = average(before);
        const change = prior ? ((todayAvg - prior) / prior) * 100 : 0;
        const gain = higherIsBetter(drill) ? change : -change;
        if (Math.abs(gain) >= 5) {
          findings.push(gain > 0
            ? { tone: 'good', weight: 1, title: `${name}: better than usual`, detail: `Today's average ${metricName(drill)} was ${fmt(drill, todayAvg)}, ${Math.abs(change).toFixed(0)}% better than your last ${before.length === 1 ? 'result' : `${before.length} results`} (${fmt(drill, prior)}).` }
            : { tone: 'work', weight: 2, title: `${name}: below your usual`, detail: `Today's average ${metricName(drill)} was ${fmt(drill, todayAvg)}, ${Math.abs(change).toFixed(0)}% off your last ${before.length === 1 ? 'result' : `${before.length} results`} (${fmt(drill, prior)}).`, focus: ['consistency'] });
        }
      }
      if (values.length >= 3) {
        const first = values[0]!; const last = values[values.length - 1]!; const best = values.reduce((a, b) => (better(a, b) ? a : b));
        if (first === best && better(first, last) && Math.abs(first - last) / Math.abs(first || 1) >= 0.1) {
          findings.push({ tone: 'work', weight: 2, title: `${name}: faded over the day`, detail: `Best run first (${fmt(drill, first)}), last run ${fmt(drill, last)}. Try shorter sets with full focus.`, focus: ['consistency'] });
        } else if (better(last, first) && Math.abs(first - last) / Math.abs(first || 1) >= 0.1) {
          findings.push({ tone: 'good', weight: 1, title: `${name}: improved through the day`, detail: `From ${fmt(drill, first)} on the first run to ${fmt(drill, last)} on the last.` });
          // worse than every other run: on a pass / fail standard the next one may have failed too (2026-12-25)
          if (values.slice(1).every((value) => better(value, first))) {
            findings.push({ tone: 'work', weight: 1, title: `${name}: slow start`, detail: 'Your first (cold) run was your worst. Matches are shot cold: rehearse the first rep in dry fire.', focus: ['cold', 'draw'] });
          }
        }
      }
      // a course on points with a time limit: the runs that ran out of time. Their late shots count as misses (or as overtime shots), so they are
      // named here, never as hits that went wide (2026-12-26: three late shots read "Slow down just enough" and "Call every shot")
      const course = pointsPars[id];
      // (overtime shots entered at the end of the course do not say which string had them)
      const late = today.filter((session) => stringsOverPar(session).length || (course?.ownBox && session.penaltyCounts?.pen));
      if (course && late.length) {
        const rows = late.flatMap(stringsOverPar);
        const strings = [...new Set(rows.map((row) => row.stage))].sort((a, b) => a - b);
        const which = !strings.length ? '' : course.pars.length > 1 ? `${plural(strings.length, 'String')} ${listed(strings)} ${plural(strings.length, 'was', 'were')} over par. `
          : `The last ${plural(rows.length, 'shot')} came at ${listed(rows.map((row) => row.timeSeconds.toFixed(2)))} s. `;
        const rule = `Every shot fired ${course.ownBox ? `more than ${OVERTIME.toFixed(2)} seconds after the par time costs 10 points` : `after ${course.pars.length > 1 ? 'the par time' : `${course.pars[0]} seconds`} counts as a miss`}.`;
        findings.push({ tone: 'work', weight: 2, title: `${name}: ${late.length} of ${today.length} ${plural(today.length, 'run')} over par`, detail: `${which}${rule}`, ...aimAt(rows.length ? rows.map((row) => course.tests[row.stage - 1]!) : course.tests), seenIn: [id] });
      }
      // pass / fail standards, on par times or on each string's hit factor: which strings failed. Where the times earn a level (Modern Samurai's
      // belts), which ones kept the day's lowest run from the next
      if (passFail(drill)) {
        const lowest = Math.min(...today.map((session) => sessionMetric(session, drill)));
        const next = parTimeStandards[id]?.earnedLevels?.[lowest];
        const failed = today.filter((session) => sessionMetric(session, drill) < (next ? lowest + 1 : 1));
        if (failed.length) findings.push({ tone: 'work', weight: 2, title: `${name}: ${failed.length} of ${today.length} ${plural(today.length, 'run')} ${lowest ? `below ${next!.label}` : 'did not pass'}`, ...whyFailed(drill, failed, [...earlier, ...today].slice(-5), next), seenIn: [id] });
      }
    });
  });

  // 2. Hits across the day: A-zone share, misses, no-shoots and procedurals. A result without a scorecard (a Skills session) counts
  // its tapped hits instead (user, 2026-12-05: misses on Skills reps count too), with the rest as the scorecards count it: a round only on a
  // no-shoot is a miss on its target too, unless a make-up shot replaced it (sessionZones), a steel target down is an A and one left
  // standing a miss.
  const noShootHits = (session: TrainingSession) => { const config = skillSessionConfigs[session.drillId]; return config ? noShootsOf(config, session).all : 0; };
  const zonesIn = (session: TrainingSession) => {
    const config = skillSessionConfigs[session.drillId];
    const hits = session.zoneHits ?? (config ? sessionZones(config, session) : session.tapHits?.length ? countZones(session.tapHits) : undefined);
    if (!hits) return { a: 0, c: 0, d: 0, m: 0 };
    const steel = (session.reps ?? []).flatMap((rep) => rep.steel ?? []);
    const down = steel.filter((result) => result === 'Down').length;
    return { a: hits.a + down, c: hits.c, d: hits.d, m: hits.m + steel.length - down - lateMisses(session) };
  };
  const zones = own.map(zonesIn).reduce((sum, hits) => ({ a: sum.a + hits.a, c: sum.c + hits.c, d: sum.d + hits.d, m: sum.m + hits.m }), { a: 0, c: 0, d: 0, m: 0 });
  const parMisses = own.reduce((sum, session) => sum + (drills.get(session.drillId)?.scoring === 'Pass/Fail' ? (session.stageResults ?? []).reduce((total, row) => total + row.m, 0) : 0), 0);
  const ns = own.reduce((sum, session) => sum + (session.penaltyCounts?.ns ?? 0) + noShootHits(session), 0);
  const scored = zones.a + zones.c + zones.d + zones.m;
  if (scored >= 6) {
    const aShare = zones.a / scored;
    // never beside a miss or a no-shoot hit, whose own lines say to call every shot (2026-12-24: "Push the pace" stood beside "4 misses")
    if (aShare >= 0.85 && !zones.m && !parMisses && !ns) findings.push({ tone: 'good', weight: 1, title: 'Accurate day', detail: `${Math.round(aShare * 100)}% A's on ${scored} scored hits. Push the pace.`, focus: ['draw'] });
    // (a time-plus course gives no points: on a day of those alone, the hits are only outside the A zone)
    else if (aShare < 0.7) findings.push({ tone: 'work', weight: 3, title: own.some((session) => !zoneSecondsOf(session.drillId) && zonesIn(session).c + zonesIn(session).d + zonesIn(session).m) ? 'Points dropped on the target' : 'Hits outside the A\u00A0zone', detail: `${Math.round(aShare * 100)}% A's (${zones.a} A, ${zones.c} C, ${zones.d} D, ${zones.m} M${own.some(lateMisses) ? '; late shots not counted' : ''}). Slow down just enough to see an acceptable sight picture.`, focus: ['sights', 'calling'], train: zoneTraining.pointsDropped });
    if (zones.m) {
      // what a miss costs on the courses that had one, and a make-up shot only where they allow it (2026-12-25: a day of Gateway, whose card
      // says "No make-up shots", was told to make up its misses); on a time-plus course a miss adds seconds (the Billy Drill, 2026-12-26)
      const missed = own.filter((session) => zonesIn(session).m);
      const timed = missed.filter((session) => zoneSecondsOf(session.drillId));
      const costs = missed.filter((session) => !timed.includes(session)).map((session) => zonePointsOf(session.drillId)).map((points) => points.a - points.m);
      const [least, most] = [Math.min(...costs), Math.max(...costs)];
      const cost = [
        ...(costs.length ? [`costs ${least === most ? most : `${least} to ${most}`} points against an A`] : []),
        ...[...new Set(timed.map((session) => session.drillId))].map((id) => `adds ${zoneSecondsOf(id)!.m} seconds${costs.length ? ` on ${drills.get(id)?.name}` : ''}`),
      ].join(', or ');
      const allowed = missed.filter((session) => takesMakeUps(drills.get(session.drillId))).length;
      const makeUp = !allowed ? '' : `; ${allowed < missed.length ? 'where make-up shots are allowed, ' : ''}make up any you did not see hit`;
      findings.push({ tone: 'work', weight: 3, title: `${zones.m} ${zones.m === 1 ? 'miss' : 'misses'}`, detail: `Each miss ${cost}. Call every shot${makeUp}.`, focus: ['calling'], train: zoneTraining.misses });
    }
  }
  if (parMisses) findings.push({ tone: 'work', weight: 3, title: `${parMisses} ${parMisses === 1 ? 'miss' : 'misses'} on the standards`, detail: 'A miss fails a string on most standards. Accuracy first, then speed.', focus: ['precision', 'calling'], train: zoneTraining.misses });
  // (the overtime shots of a course with a box for them are not procedurals: they are named with its strings over par)
  const pen = own.reduce((sum, session) => sum + (pointsPars[session.drillId]?.ownBox ? 0 : session.penaltyCounts?.pen ?? 0), 0);
  if (ns) findings.push({ tone: 'work', weight: 2, title: `${ns} no-shoot ${ns === 1 ? 'hit' : 'hits'}`, detail: 'On partial targets, confirm the sights on open scoring area before pressing.', focus: ['precision'], train: zoneTraining.noShoots });
  if (pen) findings.push({ tone: 'work', weight: 2, title: `${pen} procedural ${pen === 1 ? 'penalty' : 'penalties'}`, detail: 'Walk the course first and say the plan out loud.', focus: ['movement'], train: zoneTraining.procedurals });

  // 3. Where the hits went: every tapped hit of the day together, or the patterns tagged on runs without taps. Only the marksmanship
  // drills' hits (coachesGrip, user 2026-12-16: "This feedback is not really applicable outside of skills like trigger control at
  // speed, practical accuracy, etc."): a grip or trigger reading of a stage's, a transition drill's or a table start's hits is not
  // about the skill they train.
  const gripRuns = own.filter((session) => coachesGrip(session.drillId));
  const taps = gripRuns.flatMap((session) => session.tapHits ?? []);
  const directions: HitDirection[] = taps.length >= 6 ? patternOf(taps)
    : [...new Set(gripRuns.flatMap((session) => session.tapHits?.length ? [] : session.hitPattern ?? []))];
  // the drills read the direction as a right-handed shooter's (mirrored for the left hand); low left with high right is the grip changing
  const asRightHand = (direction: HitDirection) => (hand === 'Left' ? mirrored[direction] : direction);
  const gripChange = gripChanged(directions.slice(0, 2), hand);
  directions.slice(0, 2).forEach((direction) => {
    const advice = hitAdvice(direction, hand);
    findings.push({ tone: 'work', weight: 3, title: `Hit pattern: ${hitLabels[direction].toLowerCase()}`, detail: `${direction === 'scattered' ? 'Your hits landed wide with no one direction' : `Your hits leaned ${hitLabels[direction].toLowerCase()}`}${taps.length ? ` (${taps.length} tapped)` : ''}. Common causes: ${advice.causes.join(' ').replace(/\.$/, '')}.`, focus: directionFocus[direction],
      train: gripChange ? gripChangeTraining : directionTraining[asRightHand(direction)] });
  });

  // 4. Skills sessions: the mistakes logged on their reps.
  const reps = own.flatMap((session) => (session.reps ?? []).map((rep) => ({ rep, drillId: session.drillId })));
  if (reps.length) {
    const counts = new Map<string, { label: string; count: number; drills: Set<string> }>();
    reps.forEach(({ rep, drillId }) => rep.faults.forEach((id) => {
      // a mistake no longer offered (Distance Changeup's "Hits off", retired 2026-12-03) is left out
      const label = skillSessionConfigs[drillId]?.faults.find((fault) => fault.id === id)?.label;
      if (!label) return;
      const entry = counts.get(id) ?? { label, count: 0, drills: new Set<string>() };
      entry.count += 1; entry.drills.add(drillId);
      counts.set(id, entry);
    }));
    // the drills for a mistake, from every drill it was marked on (one id can mean different things on different drills)
    const trainFor = (id: string) => [...new Set([...(counts.get(id)?.drills ?? [])].flatMap((drillId) => faultTraining(drillId, id)))];
    // reps logged as notes have no Clean / Not clean, so they are left out of the share of clean reps
    // and so are reps of a drill with no mistakes to log (Confirmation Drill: a Not clean rep there is data, user, 2026-12-13)
    // and so are reps of a drill logged as hits only (no call: user, 2026-12-15)
    // and so are reps logged since the call was removed from every Skill (user, 2026-12-15): only reps that carry a call count
    const called = reps.filter(({ drillId, rep }) => rep.clean !== undefined && !isNoteDrill(drillId) && !logsNoMistakes(drillId) && !isHitsOnlyDrill(drillId));
    const clean = called.filter(({ rep }) => repIsClean(rep)).length;
    const top = [...counts.entries()].sort((a, b) => b[1].count - a[1].count)[0];
    if (top && top[1].count >= 2) findings.push({ tone: 'work', weight: 3, title: `Most common mistake: ${top[1].label}`, detail: `In ${top[1].count} of ${reps.length} reps${called.length ? ` (${clean} clean)` : ''}.`, focus: faultFocus[top[0]] ?? ['consistency'], train: trainFor(top[0]), seenIn: [...top[1].drills] });
    else if (!called.length) { /* no reps with a call (notes, hits only, or logged since 2026-12-15): nothing to count */ }
    else if (clean / called.length >= 0.8) findings.push({ tone: 'good', weight: 1, title: 'Clean skill reps', detail: `${clean} of ${called.length} reps were clean. Push the pace until mistakes show up.` });
    // no mistake came up twice and under 80% were clean: still say what was logged (user, 2026-12-05: a bad session must not go silent)
    else findings.push({
      tone: 'work', weight: 2, title: `Skill reps: ${clean} of ${called.length} clean`,
      detail: counts.size ? `Mistakes marked once each: ${[...counts.values()].map((item) => item.label).join(', ')}. The one that repeats shows what to work on.`
        : 'No mistakes marked. Marking them picks better homework.',
      focus: counts.size ? [...new Set([...counts.keys()].flatMap((id): CoachFocus[] => faultFocus[id] ?? ['consistency']))] : ['consistency'],
      // marked once each, none stands out: the first drill for each, in the order they were counted
      train: [...new Set([...counts.keys()].map((id) => trainFor(id)[0]).filter((drillId): drillId is string => !!drillId))],
      seenIn: [...new Set([...counts.values()].flatMap((item) => [...item.drills]))],
    });
  }

  // 5. Sight Tracking, when the day points to the grip (user, 2026-12-12): a grip mistake on a Skills rep, or a hit trend read as grip;
  // not when Sight Tracking was shot today
  const gripDay = hasGripFault(reps.flatMap(({ rep }) => rep.faults)) || gripTrend(directions.slice(0, 2), hand);
  if (gripDay && !drillIds.includes(SIGHT_TRACKING_ID)) findings.push({ tone: 'work', weight: 2, title: sightTrackingTip.title, detail: sightTrackingTip.line, focus: ['grip'] });

  findings.sort((a, b) => (a.tone === b.tone ? b.weight - a.weight : a.tone === 'work' ? -1 : 1));
  const training = recommendTraining(findings, drills);
  // Sight Tracking recommended as training: its own tip would say the same thing twice
  const shown = training.some((item) => item.drill.id === SIGHT_TRACKING_ID) ? findings.filter((finding) => finding.title !== sightTrackingTip.title) : findings;
  return { findings: shown, training, homework: prescribe(findings), resultCount: own.length };
}

// Live-fire training for next time (user, 2026-12-15): the app's drills that isolate what the day showed, three at most, scored the
// way the dry-fire homework is (each finding's weight, its first drill counting most) and spread so each weak area gets one before any
// gets two, never a drill for a weak area that showed up in that same drill. Good days, days below your usual and fades name no drill (nothing in the results says which skill to isolate).
export function recommendTraining(findings: Finding[], drills: Map<string, Drill>): Array<{ drill: Drill; because: string[] }> {
  const score = new Map<string, { weight: number; titles: string[] }>();
  findings.filter((finding) => finding.tone === 'work').forEach((finding) => (finding.train ?? [])
    .filter((drillId) => drills.has(drillId) && !(finding.seenIn ?? []).includes(drillId))
    .forEach((drillId, index) => {
      const entry = score.get(drillId) ?? { weight: 0, titles: [] };
      entry.weight += finding.weight / (index + 1);
      if (!entry.titles.includes(finding.title)) entry.titles.push(finding.title);
      score.set(drillId, entry);
    }));
  // spread over the weak areas: a drill that covers one not yet covered comes first, then the rest by weight
  const ranked = [...score.entries()].sort((a, b) => b[1].weight - a[1].weight);
  const picked: typeof ranked = [];
  const covered = new Set<string>();
  ranked.forEach((item) => { if (picked.length < 3 && item[1].titles.some((title) => !covered.has(title))) { picked.push(item); item[1].titles.forEach((title) => covered.add(title)); } });
  ranked.forEach((item) => { if (picked.length < 3 && !picked.includes(item)) picked.push(item); });
  return picked.map(([drillId, entry]) => ({ drill: drills.get(drillId)!, because: entry.titles }));
}

// Dry-fire homework: the drills that cover the most-weighted things to work on; three at most. A clean day still gets a draw drill.
export function prescribe(findings: Finding[]): Array<{ drill: DryFireDrill; because: string[] }> {
  const score = new Map<CoachFocus, { weight: number; titles: string[] }>();
  findings.filter((finding) => finding.tone === 'work' || finding.focus).forEach((finding) => (finding.focus ?? []).forEach((focus, index) => {
    const entry = score.get(focus) ?? { weight: 0, titles: [] };
    entry.weight += finding.weight / (index + 1); entry.titles.push(finding.title);
    score.set(focus, entry);
  }));
  const ranked = dryFireDrills.map((drill) => ({
    drill,
    weight: drill.focus.reduce((sum, focus, index) => sum + (score.get(focus)?.weight ?? 0) / (index + 1), 0),
    because: [...new Set(drill.focus.flatMap((focus) => score.get(focus)?.titles ?? []))],
  })).filter((item) => item.weight > 0).sort((a, b) => b.weight - a.weight);
  const picked: typeof ranked = [];
  ranked.forEach((item) => { if (picked.length < 3 && !picked.some((other) => other.because.join() === item.because.join() && other.drill.focus[0] === item.drill.focus[0])) picked.push(item); });
  if (!picked.length) {
    const draw = dryFireDrills.find((drill) => drill.id === 'draw-par')!;
    return [{ drill: draw, because: ['Nothing stood out today: keep the draw sharp.'] }];
  }
  return picked.map(({ drill, because }) => ({ drill, because }));
}
