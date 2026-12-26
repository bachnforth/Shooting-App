// The made-up shooter in the demo video: about eight weeks of saved results, a range day today and the settings, as the app itself saves
// them (src/types.ts). Right-handed, Carry Optics, getting steadily better. Nobody's real results.
const HHF = 10.3391; // El Presidente's High Hit Factor in Carry Optics (src/data/classifierHhf.ts)
const EL_PRESIDENTE = 'uspsa-classifier-99-11';
const ACCURACY = 'skill-practical-accuracy';
const COLD_START = 'imported-ibx-cold-start';
const BILL_DRILL = 'pst-bill-drill';

// The hits tapped on camera, in cm from the middle of the A zone (right and up are positive), in the order they are tapped.
const RUN_TIME = '6.98';
const RUN_HITS = [[-1.6, 2.2], [1.9, 4.6], [0.7, -2.4], [3.4, 1.2], [-3.9, 5.6], [2.4, -5.8], [-0.9, 7.8], [5.1, 3.4], [-2.8, -3.6], [9.7, 1.6], [1.3, 10.4], [-9.6, -3.1]];
// The longer film's twelve: the same nine As and two Cs by quick taps, and the last by press and hold. Its bullet hole starts beside the A
// zone's right line (7.5 cm from the middle) and is moved until it touches it, so it counts as an A: 10 A and 2 C, as above.
const HOLD_HITS = [...RUN_HITS.slice(0, 4), RUN_HITS[11], ...RUN_HITS.slice(5, 11)];
const HOLD_FROM = [10.1, -4.4];
const HOLD_TO = [7.9, -5];
// J3 Tactical Pistol Standards' six times. The last is over its par of 1.50 s from the first digit typed: 1.62 would say PASS after the 1
const STRING_TIMES = ['1.91', '3.61', '1.74', '0.97', '5.32', '2.04'];
// Practical Accuracy's four reps: most round the middle, a second group low left
const REPS = [
  [[-1.2, 2.1], [1.7, -0.6], [-6.8, -6.9], [2.9, 2.6], [-0.4, -2.3], [-5.2, -8.8]],
  [[0.6, 3.4], [-2.6, 0.8], [2.2, -2.7], [-7.9, -8.3], [1.1, 1.2], [3.6, 0.3]],
  [[-0.9, -1.1], [-5.9, -5.6], [2.4, 3.9], [-3.1, 2.7], [-6.4, -9.9], [0.3, 0.6]],
  [[1.4, 2.3], [-1.9, -0.7], [-7.3, -7.4], [3.1, -1.4], [-0.2, 3.9], [-5.6, -7.7]],
];
const onTarget = ([right, up]) => ({ x: +(22.5 + right).toFixed(1), y: +(34 - up).toFixed(1) }); // as the app keeps a tap

// a repeatable shuffle, so every build of the video shows the same hits
function chance(seed) {
  let state = seed;
  const next = () => (state = (state * 16807) % 2147483647) / 2147483647;
  return { next, bell: () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next()) };
}
const classOf = (percent) => (percent >= 95 ? 'GM' : percent >= 85 ? 'M' : percent >= 75 ? 'A' : percent >= 60 ? 'B' : percent >= 40 ? 'C' : 'D');

const elPresidente = (timeSeconds, a, c, d = 0) => {
  const points = 5 * a + 3 * c + d; const hitFactor = points / timeSeconds; const percent = (100 * hitFactor) / HHF;
  return { timeSeconds, points, penaltyCounts: { ns: 0, pen: 0 }, hits: 12, shots: 12, zoneHits: { a, c, d, m: 0 }, scoringMode: 'String by string', division: 'Carry Optics', powerFactor: 'Minor',
    notes: `Class ${classOf(percent)} (${percent.toFixed(2)}% of Carry Optics HHF ${HHF}, minor)`,
    stageResults: [{ stage: 1, a, c, d, m: 0, ns: 0, pen: 0, timeSeconds, points, hitFactor }] };
};
const drillRun = (shots, timeSeconds, a, c) => {
  const points = 5 * a + 3 * c;
  return { timeSeconds, points, hits: shots, shots, zoneHits: { a, c, d: 0, m: 0 }, distance: '7 yd', powerFactor: 'Minor', stageResults: [{ stage: 1, a, c, d: 0, m: 0, timeSeconds, points, hitFactor: points / timeSeconds }] };
};
const coldStart = (timeSeconds) => ({ timeSeconds, points: 0, hits: 14, shots: 14 });
const accuracy = (reps) => { const all = reps.flat(); return { distance: '7 yd', reps: reps.map((taps) => ({ faults: [], hits: [{ taps }] })), hits: all.length, shots: all.length, tapHits: all }; };

// `now` is the moment the video plays at; every date counts back from it. `logged`: how many of today's six results are already saved;
// `day`: 'none', 'open' (the range day is being shot) or 'finished'
function sampleData(now, { logged = 0, day = 'none' } = {}) {
  const sessions = [];
  const save = (drillId, when, more) => sessions.push({ id: `demo-${sessions.length + 1}`, drillId, completedAt: when.toISOString(), penalties: 0, firearm: '', notes: '', ...more });
  const before = (daysAgo, hour, minute) => { const date = new Date(now); date.setUTCDate(date.getUTCDate() - daysAgo); date.setUTCHours(hour, minute, 0, 0); return date; };

  // the weeks before: [days ago, ...result]
  [[56, 9.84, 8, 3, 1], [49, 9.31, 9, 3], [42, 8.92, 8, 4], [35, 8.47, 9, 3], [28, 8.55, 8, 3, 1], [21, 7.96, 10, 2], [14, 7.71, 9, 3], [7, 7.52, 10, 2]].forEach(([days, ...run]) => save(EL_PRESIDENTE, before(days, 10, 40), elPresidente(...run)));
  [[49, 3.42, 5, 1], [35, 3.10, 5, 1], [21, 2.88, 6, 0], [7, 2.71, 5, 1]].forEach(([days, ...run]) => save(BILL_DRILL, before(days, 10, 15), drillRun(6, ...run)));
  [[42, 4.35, 4, 0], [28, 4.02, 3, 1], [14, 3.64, 4, 0]].forEach(([days, ...run]) => save('pst-four-aces', before(days, 10, 22), drillRun(4, ...run)));
  [[56, 16.42], [42, 15.10], [21, 14.36], [7, 13.58]].forEach(([days, time]) => save(COLD_START, before(days, 9, 55), coldStart(time)));
  [[42, 0.36, 2.7], [28, 0.33, 2.5], [14, 0.3, 2.4]].forEach(([days, low, spread], index) => {
    const { next, bell } = chance(31 * (index + 3));
    const hit = () => (next() < low ? onTarget([-6.3 + 1.6 * bell(), -7.4 + 1.8 * bell()]) : onTarget([spread * bell(), 0.6 + spread * bell()]));
    save(ACCURACY, before(days, 10, 5), accuracy(Array.from({ length: 4 }, () => Array.from({ length: 6 }, hit))));
  });

  // today's range day, in the plan's order; the Practical Accuracy session and the El Presidente run are the ones tapped on camera
  const plan = { id: 'demo-plan', name: 'Saturday range day', updatedAt: before(1, 20, 0).toISOString(),
    items: [{ drillId: COLD_START, iterations: 1 }, { drillId: ACCURACY, iterations: 1 }, { drillId: BILL_DRILL, iterations: 3 }, { drillId: EL_PRESIDENTE, iterations: 1 }] };
  const ago = (minutes) => new Date(now.getTime() - minutes * 60000);
  const run = { id: 'demo-day', planId: plan.id, planName: plan.name, items: plan.items, startedAt: ago(75).toISOString(), ...(day === 'finished' ? { finishedAt: now.toISOString() } : {}) };
  [[COLD_START, 70, coldStart(13.12)], [ACCURACY, 48, accuracy(REPS.map((taps) => taps.map(onTarget)))], [BILL_DRILL, 36, drillRun(6, 2.96, 5, 1)], [BILL_DRILL, 33, drillRun(6, 2.79, 6, 0)], [BILL_DRILL, 30, drillRun(6, 2.61, 6, 0)],
    [EL_PRESIDENTE, 12, elPresidente(+RUN_TIME, 10, 2)]].slice(0, logged).forEach(([drillId, minutes, result]) => save(drillId, ago(minutes), { planRunId: day === 'none' ? undefined : run.id, ...result }));

  return {
    runs: sessions.sort((a, b) => b.completedAt.localeCompare(a.completedAt)),
    store: {
      '@shooting-progress/classifier-hhf-v1': { hhf: {}, division: 'Carry Optics', tipsSeen: ['tap-hold'], shootingHand: 'Right' },
      '@shooting-progress/range-plans-v1': [plan],
      ...(day === 'none' ? {} : { '@shooting-progress/plan-runs-v1': [run] }),
    },
  };
}

// a Practical Accuracy session in progress, its first three reps logged, as the app keeps one (src/components/SkillSession.tsx)
const sessionInProgress = (now) => ({ '@shooting-progress/skill-drafts-v1': { [`${ACCURACY}|`]: { day: now.toDateString(), reps: accuracy(REPS.slice(0, 3).map((taps) => taps.map(onTarget))).reps, distance: '7 yd', tapMode: 'After each rep', times: 'Off' } } });

module.exports = { sampleData, sessionInProgress, RUN_TIME, RUN_HITS, HOLD_HITS, HOLD_FROM, HOLD_TO, STRING_TIMES, REPS };
