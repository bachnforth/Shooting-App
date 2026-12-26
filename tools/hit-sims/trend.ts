// Scores and trends: points, hit factor and class; how results are compared (Your progress, personal bests); the range day's review and its
// recommended training (coaching.ts); shot times (shotTimes.ts); the Measurement Drill's muzzle rise.
import { netPoints, hitFactor, sessionMetric, personalBest, formatMetric } from '../../src/analytics';
import { classifierPercent, classFromPercent } from '../../src/classification';
import { coachRangeDay } from '../../src/coaching';
import { readShotTimes, shotPlan } from '../../src/data/shotTimes';
import { averageRise } from '../../src/data/muzzleRise';
import { parTimeStandards, stagesFor, meetsPassMark } from '../../src/data/parTimeStandards';
import { importedDrills } from '../../src/data/importedDrills';
import { practicalShootingStandards } from '../../src/data/practicalShootingStandards';
import { classifiers } from '../../src/data/classifiers';
import { skillBuilderDrills, miniStageDrills } from '../../src/data/skillBuilderDrills';
import { skillSessionConfigs, tapTargetsFor, repTapsOf, hitFactorPoints } from '../../src/data/skillSessions';
import type { Drill, TrainingSession, PlanRun, SkillRep } from '../../src/types';
import type { Tap } from '../../src/data/uspsaTarget';
import { SCALE, expect, reseed, group, tail, shifted, around, bodyAim, rand } from './lib';

const all: Drill[] = [...importedDrills, ...practicalShootingStandards, ...miniStageDrills, ...skillBuilderDrills, ...classifiers];
const drills = new Map(all.map((d) => [d.id, d]));
const D = (id: string) => drills.get(id)!;
let n = 0;
const S = (drillId: string, day: string, extra: Partial<TrainingSession>): TrainingSession => ({ id: `s${n += 1}`, drillId, completedAt: `${day}T${String(10 + Math.floor(n / 60) % 12).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}:00Z`, penalties: 0, hits: 0, shots: 0, firearm: '', notes: '', ...extra });
const run = (items: Array<[string, number]>): PlanRun => ({ id: 'run1', planId: 'p', planName: 'Test day', items: items.map(([drillId, iterations]) => ({ drillId, iterations })), startedAt: '2026-12-20T08:00:00Z', finishedAt: '2026-12-20T12:00:00Z' });
const today = (drillId: string, extra: Partial<TrainingSession>) => ({ ...S(drillId, '2026-12-20', extra), planRunId: 'run1' });
const titles = (r: ReturnType<typeof coachRangeDay>) => r.findings.map((f) => f.title);
const trains = (r: ReturnType<typeof coachRangeDay>) => r.training.map((t) => t.drill.id);

const SC = 'Scores: points, hit factor, class';
// netPoints / hit factor (USPSA: A 5, C 3 minor / 4 major, D 1 / 2, M -10; never below 0)
{
  const minor = S('pst-bill-drill', '2026-12-01', { zoneHits: { a: 4, c: 1, d: 1, m: 0 }, timeSeconds: 3, hits: 6, shots: 6 });
  expect(SC, `Minor 4A 1C 1D in 3 s: ${netPoints(minor)} pts, HF ${hitFactor(minor).toFixed(3)} (expected 24, 8.000)`, netPoints(minor) === 24 && Math.abs(hitFactor(minor) - 8) < 1e-9);
  const major = { ...minor, powerFactor: 'Major' as const };
  expect(SC, `Major same hits: ${netPoints(major)} pts (expected 26)`, netPoints(major) === 26);
  const neg = S('pst-bill-drill', '2026-12-01', { zoneHits: { a: 0, c: 0, d: 1, m: 5 }, timeSeconds: 3, penalties: 10 });
  expect(SC, `5 misses: ${netPoints(neg)} (never below 0)`, netPoints(neg) === 0);
  const carb = S('imported-trex-intermediate-carbine', '2026-12-01', { zoneHits: { a: 3, c: 1, d: 1, m: 1 }, timeSeconds: 10 });
  expect(SC, `T.REX Intermediate Carbine values (A10 C6 D2 M-10): ${netPoints(carb)} (expected 30+6+2-10 = 28)`, netPoints(carb) === 28);
  const cls = S('uspsa-classifier-99-11', '2026-12-01', { division: 'Production', points: 140, timeSeconds: 14, zoneHits: { a: 20, c: 4, d: 0, m: 0 } });
  const pct = classifierPercent(hitFactor(cls), 10)!;
  expect(SC, `Classifier keeps its scorecard total: HF ${hitFactor(cls).toFixed(2)}, ${pct.toFixed(1)}% of HHF 10 -> class ${classFromPercent(pct).label} (expected 10.00, 100%, GM)`, Math.abs(hitFactor(cls) - 10) < 1e-9 && classFromPercent(pct).label === 'GM');
  const edges: Array<[number, string]> = [[95, 'GM'], [94.99, 'M'], [85, 'M'], [75, 'A'], [60, 'B'], [59.99, 'C'], [40, 'C'], [39.99, 'D']];
  expect(SC, 'Class cutoffs at 95 / 85 / 75 / 60 / 40%', edges.every(([p, c]) => classFromPercent(p).label === c));
  expect(SC, 'Percent of HHF is undefined with no HHF', classifierPercent(5, 0) === undefined);
}

const CM = 'Comparing results (Your progress, personal bests)';
{
  const t = [S('imported-wilson-5x5', '2026-12-01', { timeSeconds: 0 }), S('imported-wilson-5x5', '2026-12-02', { timeSeconds: 21.5 }), S('imported-wilson-5x5', '2026-12-03', { timeSeconds: 19.2 })];
  expect(CM, `Time drill best = lowest real time (${sessionMetric(personalBest(t, D('imported-wilson-5x5'))!, D('imported-wilson-5x5'))} s), a 0 s run ignored`, sessionMetric(personalBest(t, D('imported-wilson-5x5'))!, D('imported-wilson-5x5')) === 19.2);
  const hf = [S('pst-bill-drill', '2026-12-01', { zoneHits: { a: 6, c: 0, d: 0, m: 0 }, timeSeconds: 3 }), S('pst-bill-drill', '2026-12-02', { zoneHits: { a: 6, c: 0, d: 0, m: 0 }, timeSeconds: 2.5 })];
  expect(CM, 'Hit factor best = highest', personalBest(hf, D('pst-bill-drill'))!.timeSeconds === 2.5);
  const pa = S('skill-practical-accuracy', '2026-12-01', { hits: 9, shots: 12, tapHits: group(12, 2), reps: [{ faults: [] }] });
  expect(CM, `Skills session reads as its share of A hits: ${formatMetric(pa, D('skill-practical-accuracy'))}`, formatMetric(pa, D('skill-practical-accuracy')) === '75% A hits');
  // P1T Elite passes on its own pass mark (6 of 8, one on every stage), user 2026-12-24
  const p1t = parTimeStandards['imported-p1t-elite']!;
  const passed = [true, false, true, true, false, true, true, true];
  expect(CM, `P1T Elite: 6 of 8 with one on every stage passes: ${meetsPassMark(p1t, passed)}`, meetsPassMark(p1t, passed) === (p1t.requiredGroups ?? []).every((g) => g.some((i) => passed[i])));
  const j3 = parTimeStandards['imported-j3-standard']!;
  expect(CM, 'J3: one failed string fails the run (6 of 6 needed)', !meetsPassMark(j3, [true, true, true, true, false, true]) && meetsPassMark(j3, [true, true, true, true, true, true]));
}

const RD = 'Range day review and recommended training (coaching.ts)';
reseed(51);
{
  const hfSession = (day: string, time: number, plan = false) => (plan ? today : (id: string, e: Partial<TrainingSession>) => S(id, day, e))('pst-bill-drill', { zoneHits: { a: 6, c: 0, d: 0, m: 0 }, timeSeconds: time, hits: 6, shots: 6 });
  const before = [1, 2, 3, 4, 5].map((d) => hfSession(`2026-12-0${d}`, 6));
  const better = coachRangeDay(run([['pst-bill-drill', 3]]), [...before, hfSession('', 5, true), hfSession('', 5, true), hfSession('', 5, true)], drills, 'Right');
  expect(RD, `Hit factor up 20% on usual: "${titles(better).find((t) => /better/.test(t))}"`, titles(better).some((t) => /better than usual/.test(t)));
  const fade = coachRangeDay(run([['pst-bill-drill', 3]]), [hfSession('', 5, true), hfSession('', 5.5, true), hfSession('', 6.5, true)], drills, 'Right');
  expect(RD, `Best run first, worst last: ${titles(fade).join(' | ')}`, titles(fade).some((t) => /faded/.test(t)));
  const up = coachRangeDay(run([['pst-bill-drill', 3]]), [hfSession('', 6.5, true), hfSession('', 5.5, true), hfSession('', 5, true)], drills, 'Right');
  expect(RD, `Worst run first, best last: ${titles(up).join(' | ')}`, titles(up).some((t) => /improved/.test(t)) && titles(up).some((t) => /slow start/.test(t)));
  // a Time drill 10% slower than usual
  const tBefore = [1, 2, 3].map((d) => S('imported-wilson-5x5', `2026-12-0${d}`, { timeSeconds: 20 }));
  const slow = coachRangeDay(run([['imported-wilson-5x5', 1]]), [...tBefore, today('imported-wilson-5x5', { timeSeconds: 22 })], drills, 'Right');
  expect(RD, `Time drill 10% slower: "${titles(slow).find((t) => /usual/.test(t))}"`, titles(slow).some((t) => /below your usual/.test(t)));
  // pass / fail: every run failed before, every run passed today
  const pf = (day: string, ok: boolean, plan = false) => (plan ? today : (id: string, e: Partial<TrainingSession>) => S(id, day, e))('imported-three-sevens', { timeSeconds: ok ? 5 : 9, hits: ok ? 7 : 6, shots: 7 });
  const pfBefore = [1, 2, 3].map((d) => pf(`2026-12-0${d}`, false));
  const turn = coachRangeDay(run([['imported-three-sevens', 2]]), [...pfBefore, pf('', true, true), pf('', true, true)], drills, 'Right');
  const scoringOf = D('imported-three-sevens').scoring;
  expect(RD, `Three Sevens (${scoringOf}): failed every run before, passed both today: ${titles(turn).join(' | ') || 'no finding'}`, scoringOf !== 'Pass/Fail' || titles(turn).some((t) => /better/.test(t)) ? true : 'doubt',
    scoringOf === 'Pass/Fail' ? 'a pass rate up from 0% gives no "better than usual": the change is worked out as a share of 0' : 'Three Sevens is scored by time here');
}

// a Pass/Fail entry: from 0% passed to 100% (a standard with saved strings)
{
  const std = parTimeStandards['imported-j3-standard']!;
  const stages = stagesFor(std);
  const rows = (fail: number[]) => stages.map((st, i) => ({ stage: i + 1, timeSeconds: fail.includes(i) ? st.par + 0.4 : st.par - 0.3, a: 2, c: 0, d: 0, m: 0, points: fail.includes(i) ? 0 : 1, hitFactor: 0 }));
  const j3 = (day: string, fail: number[], plan = false) => (plan ? today : (id: string, e: Partial<TrainingSession>) => S(id, day, e))('imported-j3-standard', { stageResults: rows(fail), hits: 18, shots: 18 });
  const before = [1, 2, 3].map((d) => j3(`2026-12-0${d}`, [4]));
  const r = coachRangeDay(run([['imported-j3-standard', 2]]), [...before, j3('', [4], true), j3('', [4], true)], drills, 'Right');
  const f = r.findings.find((x) => /did not pass/.test(x.title));
  expect(RD, `J3, string 5 (a reload string) over par every run: "${f?.detail}" -> training ${trains(r).join(', ')}`, Boolean(f?.detail.includes('String 5')) && trains(r).includes('pst-four-aces'));
  const fixed = coachRangeDay(run([['imported-j3-standard', 2]]), [...before, j3('', [], true), j3('', [], true)], drills, 'Right');
  expect(RD, `J3 from 0 of 3 passed to 2 of 2 today: ${titles(fixed).join(' | ') || 'no finding'}`, titles(fixed).some((t) => /better/.test(t)) ? true : 'doubt', 'the review says nothing when a pass rate rises from 0%');
}

// marksmanship taps on a range day: each made-up day run M times, the share where the review said what it should
const M = 100 * SCALE;
const share = (check: () => boolean) => { let yes = 0; for (let i = 0; i < M; i += 1) if (check()) yes += 1; return Math.round((100 * yes) / M); };
{
  const pa = (taps: Tap[]) => today('skill-practical-accuracy', { tapHits: taps, hits: taps.length, shots: taps.length, distance: '7 yd', reps: [{ faults: [], hits: [{ taps: taps.slice(0, 6) }] }, { faults: [], hits: [{ taps: taps.slice(6) }] }] });
  const day = (taps: Tap[], hand: 'Right' | 'Left' = 'Right') => coachRangeDay(run([['skill-practical-accuracy', 1]]), [pa(taps)], drills, hand);
  const ll = share(() => { const r = day(tail(12, 1.8, 'low-left', 1 / 3, 10)); return titles(r).includes('Hit pattern: low left') && trains(r)[0] === 'skill-trigger-control-speed'; });
  expect(RD, `Practical Accuracy, low-left tail (${M} days): named with Trigger Control at Speed first in ${ll}%`, ll >= 90 ? true : 'doubt');
  const lefty = share(() => { const r = day(tail(12, 1.8, 'low-right', 1 / 3, 10), 'Left'); return titles(r).includes('Hit pattern: low right') && trains(r)[0] === 'skill-trigger-control-speed'; });
  expect(RD, `Same for a left-handed shooter, low right (${M} days): ${lefty}%`, Math.abs(lefty - ll) <= 10 ? true : false);
  const offTrain = share(() => trains(day(shifted(12, 1.5, 7, 0))).length > 0);
  expect(RD, `Tight group 2.75 in right, p. 82 sights or zero (${M} days): drills recommended anyway in ${offTrain}%`, offTrain === 0 ? true : 'doubt', 'trainingRecs.ts says a group in the wrong place gets no drill, but the review cannot tell it from a lean and sends trigger drills');
  const back = share(() => trains(day(group(12, 8))).includes('skill-practical-accuracy'));
  expect(RD, `Practical Accuracy, wide scatter (${M} days): Practical Accuracy recommended back for it in ${back}%`, back === 0 ? true : 'doubt', 'from "Points dropped on the target", whose drills (Practical Accuracy, Group Shooting) do not leave out the drill the points were dropped on');
}

// transition, movement and stop-and-go Skills on a range day: are their hit readings used?
{
  const config = skillSessionConfigs['skill-target-transitions']!;
  const targets = tapTargetsFor(config, '3 targets');
  const dragDay = () => {
    const reps: SkillRep[] = Array.from({ length: 5 }, () => ({ variant: '3 targets', faults: [], hits: targets.map((t, i) => ({ target: t.name, taps: [around(bodyAim, 2.5), i < 2 && rand() < 0.6 ? around({ x: bodyAim.x + 9, y: bodyAim.y }, 1) : around(bodyAim, 2.5)] })) }));
    const tapHits = reps.flatMap((r) => repTapsOf(config, r).taps);
    return coachRangeDay(run([['skill-target-transitions', 1]]), [today('skill-target-transitions', { reps, tapHits, hits: tapHits.length, shots: tapHits.length })], drills, 'Right');
  };
  const drag = share(() => trains(dragDay()).includes('skill-transition-entry-exit'));
  expect(RD, `Target Transitions, shots dragged off (${M} days): Transition Exit / Entry recommended in ${drag}%`, drag >= 80 ? true : drag >= 50 ? 'doubt' : false,
    'needs the review to read the Skills\' own hit readings; since 2026-12-15 reps carry no mistakes, so without that a drag (p. 98) never reaches it');
  const cleanDay = () => {
    const reps: SkillRep[] = Array.from({ length: 5 }, () => ({ variant: '3 targets', faults: [], hits: targets.map((t) => ({ target: t.name, taps: [around(bodyAim, 2.5), around(bodyAim, 2.5)] })) }));
    const tapHits = reps.flatMap((r) => repTapsOf(config, r).taps);
    return coachRangeDay(run([['skill-target-transitions', 1]]), [today('skill-target-transitions', { reps, tapHits, hits: tapHits.length, shots: tapHits.length })], drills, 'Right');
  };
  const falseRec = share(() => titles(cleanDay()).some((t) => t.startsWith('Target Transitions:')));
  expect(RD, `Target Transitions, clean shooter (${M} days): a hit reading named anyway in ${falseRec}%`, falseRec <= 10);
  const mm = skillSessionConfigs['skill-mounted-movement']!;
  const choice = mm.targetChoices![0]!.name;
  const mt = tapTargetsFor(mm, choice);
  const travelDay = () => {
    const mreps: SkillRep[] = Array.from({ length: 4 }, () => ({ variant: choice, faults: [], seconds: 6, steel: ['Down'], hits: mt.map((t) => ({ target: t.name, taps: Array.from({ length: t.rounds }, () => around({ x: 22.5 + (t.noShoot ? 3 : 6), y: t.noShoot ? 5 : 34 }, 2)) })) }));
    mreps.forEach((rep) => { rep.points = hitFactorPoints(mm, rep, 'Minor'); });
    const mtaps = mreps.flatMap((rep) => repTapsOf(mm, rep).taps);
    return coachRangeDay(run([['skill-mounted-movement', 1]]), [today('skill-mounted-movement', { reps: mreps, tapHits: mtaps, hits: mtaps.length, shots: mtaps.length, points: mreps.reduce((a, b) => a + (b.points ?? 0), 0), timeSeconds: 24 })], drills, 'Right');
  };
  const travel = share(() => titles(travelDay()).some((t) => /the way you moved/.test(t)));
  expect(RD, `Mounted Movement, hits trending the way you moved (${M} days): named in the review in ${travel}%`, travel >= 80 ? true : travel >= 50 ? 'doubt' : false, 'same: the movement Skills\' own readings (p. 288)');
  const gs = skillSessionConfigs['skill-go-stop']!;
  const gt = tapTargetsFor(gs, undefined);
  const goDay = () => {
    const greps: SkillRep[] = Array.from({ length: 3 }, () => ({ faults: [], seconds: 12, hits: gt.map((t) => ({ target: t.name, taps: Array.from({ length: t.rounds }, () => around(t.noShoot ? { x: 22.5, y: 5 } : bodyAim, t.noShoot ? 4 : 8)) })) }));
    greps.forEach((rep) => { rep.points = hitFactorPoints(gs, rep, 'Minor'); });
    const gtaps = greps.flatMap((rep) => repTapsOf(gs, rep).taps);
    return coachRangeDay(run([['skill-go-stop', 1]]), [today('skill-go-stop', { reps: greps, tapHits: gtaps, hits: gtaps.length, shots: gtaps.length, points: greps.reduce((a, b) => a + (b.points ?? 0), 0), timeSeconds: 36 })], drills, 'Right');
  };
  const goPoor = share(() => titles(goDay()).some((t) => /^Go \/ Stop: poor hits/.test(t)));
  expect(RD, `Go / Stop, widely scattered hits (${M} days): "poor hits" in the review in ${goPoor}%`, goPoor >= 80 ? true : goPoor >= 50 ? 'doubt' : false, 'p. 206; same gap');
}

const ST = 'Shot times (shotTimes.ts)';
{
  const pa = (splits: number[]) => readShotTimes('skill-practical-accuracy', [[1.2, ...splits]]).map((r) => r.title);
  expect(ST, `Practical Accuracy splits .25 -> ${pa([0.25, 0.25, 0.25, 0.25, 0.25]).join() || 'nothing'}`, pa([0.25, 0.25, 0.25, 0.25, 0.25]).includes('Rushed the shots'));
  expect(ST, `Practical Accuracy splits .45 -> ${pa([0.45, 0.45, 0.45, 0.45, 0.45]).join() || 'nothing'}`, pa([0.45, 0.45, 0.45, 0.45, 0.45]).length === 0);
  expect(ST, `Practical Accuracy splits exactly .60 -> ${pa([0.6, 0.6, 0.6, 0.6, 0.6]).join() || 'nothing'}`, pa([0.6, 0.6, 0.6, 0.6, 0.6]).length === 0 ? true : 'doubt', 'p. 151 gives "about .3 to .6"; the code calls .60 over-confirmed (>= .6), while .30 is in range');
  const acc = (t: number) => readShotTimes('skill-accelerator', [[1.4, 0.2, t, 0.2, t, 0.2, 1.5, 0.2, t, 0.2, t, 0.2]]);
  expect(ST, `Accelerator transitions .55 -> ${acc(0.55)[0]?.title ?? 'nothing'} ${acc(0.55)[0]?.note ?? ''}`, acc(0.55)[0]?.note === '4 of 4');
  expect(ST, `Accelerator transitions .45 -> ${acc(0.45)[0]?.title ?? 'nothing'}`, acc(0.45).length === 0);
  const mx = readShotTimes('skill-mxad', [[1.3, 0.15, 0.16, 0.43, 0.17, 0.15, 0.5, 0.3]]);
  expect(ST, `MXAD one .43 split among .15-.17 (p. 114) -> ${mx[0]?.title} (${mx[0]?.note})`, mx[0]?.title === 'Trigger freeze' && mx[0]!.note.startsWith('.43'));
  const even = readShotTimes('skill-mxad', [[1.3, 0.2, 0.21, 0.22, 0.2, 0.21, 0.5, 0.3]]);
  expect(ST, `MXAD even splits -> ${even[0]?.title ?? 'nothing'}`, even.length === 0);
  expect(ST, 'A course with a different number of times is read as plain shots, not mislabelled', shotPlan('skill-accelerator', 5).slice(1).every((k) => k === 'shot'));
}

const MR = 'Measurement Drill muzzle rise (p. 215)';
{
  const rep = (a: Tap, b: Tap): SkillRep => ({ variant: 'Measure', faults: [], hits: [{ taps: [a, b] }] });
  const r = averageRise([rep({ x: 22.5, y: 34 }, { x: 22.5, y: 29 }), rep({ x: 22.5, y: 34 }, { x: 22.5, y: 31 })]);
  expect(MR, `Two reps, shot 2 landed 5 and 3 cm above shot 1: average ${r} cm`, r === 4);
  expect(MR, 'Return reps are not read', averageRise([{ variant: 'Return', faults: [], hits: [{ taps: [{ x: 1, y: 1 }, { x: 9, y: 9 }] }] }]) === undefined);
}
void rand;
