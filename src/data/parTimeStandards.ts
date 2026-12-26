// The standards passed or failed string by string: on par times (each string's par time and shots, the levels and the pass mark), or on each
// string's own hit factor (hitFactorStandards, below). The scorecard scores a run with them (src/components/FiftyRoundWorksheet.tsx);
// History, Your progress and the range day's review read the saved runs back with the same ones.
import { Drill, TrainingSession } from '../types';
import { CoachFocus } from './dryFire';

export type EarnedLevel = { label: string; short: string; pars: number[] };
export type ParTimeStandard = {
  stages: Array<{ par: number; label: string }>;
  minimumPasses: number;
  // the shots in each string, from its course (they add up to the entry's round count): one shot has no splits to ask for
  shots: number[];
  // what to train when a string is over par, for the range day's review (proficiency proposal #5; our reading of each course): the
  // reload where the string has one on the clock, else the draw where the gun starts holstered; the run between 15 and 5 meters on
  // Candle Challenge and the three distances on Raven Wing's second. 'precision' where the gun starts up (Man Card) or the source gives
  // no start position (Manzano): the results do not say more
  tests: CoachFocus[];
  requiredGroups?: number[][];
  // strings scored together on one page (P1T: each stage is run twice; user, 2026-11-28: "Score stage N" for both runs)
  scoreGroups?: Array<{ title: string; strings: number[] }>;
  requirement: string;
  // `add`: seconds added to every par (Norstar tiers). `pars`: the level's own par times, in place of the stages' (Manzano Cold
  // Standards: Handgun, Rifle and a Demi God level of each); `labels` replaces a string's label on that level (by string index);
  // `firearm`: the loadout's magazines are drawn for that firearm on that level (user, 2026-12-08: rifle magazines on the Rifle levels).
  // `missZones`: the zone named in the Misses box on that level (by string index), where it differs from `missZone`.
  tiers?: Array<{ label: string; add: number; pars?: number[]; labels?: Record<number, string>; firearm?: 'Pistol' | 'Rifle'; missZones?: Record<number, string> }>;
  // the tiers' drop-down label (default "Tier")
  tierLabel?: string;
  // the levels a run's own times earn, the lowest first, with nothing to pick (Modern Samurai's belts; user, 2026-12-26: "Selecting a belt
  // doesn't really make sense. The results page should just show the shooter which belt tier their performance would fall in"). The stages'
  // par times are the first level's: a string over them fails
  earnedLevels?: EarnedLevel[];
  // a Misses box under each stage's time: a stage with any miss fails, whatever its time (Raven Wing, J3, P1T; user 2026-11-26:
  // every pass/fail par-time standard gets it as it is reviewed)
  countMisses?: boolean;
  // the zone named in the Misses box, "Misses (hits outside the C-zone)" (user, 2026-12-08, Manzano Cold Standards); default "required zone"
  missZone?: string;
  // a "Second chance used" switch on each string: a failed string may be shot once more and the second try entered (Candle Challenge,
  // user 2026-11-30); the strings that needed it are listed on the results and in the saved notes
  secondChance?: boolean;
  // what the course calls its parts on the scorecard ("string" or the default "stage")
  unit?: 'string';
  // Time handicaps added to each stage's raw time (J3): one holster choice for every stage, plus a reload choice that adds time only on
  // the stages with a reload. The adjusted time is what is compared with par.
  handicaps?: {
    // `add` may be negative: time taken off (Modern Samurai: ALS and SLS, -0.20 s)
    holsters: Array<{ label: string; add: number }>;
    // no reload choice where the standard has none (Modern Samurai)
    reloads?: Array<{ label: string; add: number }>;
    reloadStages?: number[];
    // how the hint names the reload stages (default: "stages N and M")
    reloadWhere?: string;
  };
};

export const parTimeStandards: Record<string, ParTimeStandard> = {
  'imported-j3-standard': {
    shots: [5, 3, 2, 1, 6, 1],
    tests: ['draw', 'reload', 'draw', 'draw', 'reload', 'draw'],
    minimumPasses: 6,
    countMisses: true,
    unit: 'string',
    requirement: 'Pass every string within its par time with all required hits.',
    handicaps: {
      holsters: [
        { label: 'IWB (concealed)', add: 0 },
        { label: 'OWB, no retention', add: 0.2 },
        { label: 'OWB, ALS only', add: 0.1 },
        { label: 'OWB, ALS + SLS', add: 0 },
      ],
      reloads: [
        { label: 'From concealment', add: 0 },
        { label: 'Not from concealment', add: 0.2 },
      ],
      reloadStages: [1, 4],
    },
    stages: [
    { par: 1.99, label: '3 yd · 3 A\u00A0zone + 2 card' },
    { par: 4.00, label: '3 yd · Moving A\u00A0zone · Reload · Card' },
    { par: 1.99, label: '5 yd · 2 card' },
    { par: 0.99, label: '5 yd · 1 A\u00A0zone' },
    { par: 6.00, label: '7 yd · 2 card · Reload · 4 card' },
    { par: 1.50, label: '15 yd · 1 A\u00A0zone' },
    ],
  },
  'imported-p1t-elite': {
    shots: [5, 5, 2, 2, 6, 6, 6, 6],
    tests: ['draw', 'draw', 'draw', 'draw', 'reload', 'reload', 'draw', 'draw'],
    minimumPasses: 6,
    countMisses: true,
    requiredGroups: [[0, 1], [2, 3], [4, 5], [6, 7]],
    scoreGroups: [{ title: 'Stage 1', strings: [0, 1] }, { title: 'Stage 2', strings: [2, 3] }, { title: 'Stage 3', strings: [4, 5] }, { title: 'Stage 4', strings: [6, 7] }],
    requirement: 'Pass 6 of 8 runs, including at least one pass on every stage.',
    handicaps: {
      holsters: [
        { label: 'IWB (concealed)', add: 0 },
        { label: 'OWB, no retention', add: 0.2 },
        { label: 'OWB, ALS only', add: 0.1 },
        { label: 'OWB, ALS + SLS', add: 0 },
      ],
      reloads: [
        { label: 'From concealment', add: 0 },
        { label: 'Not from concealment', add: 0.2 },
      ],
      reloadStages: [4, 5],
      reloadWhere: 'both Stage 3 runs',
    },
    stages: [
      { par: 2.60, label: 'Stage 1 · Run 1 · 15 yd · 5 A\u00A0zone' },
      { par: 2.60, label: 'Stage 1 · Run 2 · 15 yd · 5 A\u00A0zone' },
      { par: 1.90, label: 'Stage 2 · Run 1 · 10 yd · 2 head box' },
      { par: 1.90, label: 'Stage 2 · Run 2 · 10 yd · 2 head box' },
      { par: 4.99, label: 'Stage 3 · Run 1 · 7 yd · Reload · 6 head box' },
      { par: 4.99, label: 'Stage 3 · Run 2 · 7 yd · Reload · 6 head box' },
      { par: 1.99, label: 'Stage 4 · Run 1 · 3 yd · Moving · 6 A\u00A0zone' },
      { par: 1.99, label: 'Stage 4 · Run 2 · 3 yd · Moving · 6 A\u00A0zone' },
    ],
  },
  'imported-norstar-tier-one': {
    shots: [1, 3, 4, 6, 1],
    tests: ['draw', 'draw', 'reload', 'draw', 'draw'],
    minimumPasses: 5,
    countMisses: true,
    unit: 'string',
    requirement: 'Pass all five strings within their par times. One miss fails the standard.',
    tiers: [{ label: 'Tier 1', add: 0 }, { label: 'Tier 2', add: 0.2 }, { label: 'Tier 3', add: 0.5 }],
    stages: [
      { par: 1.0, label: '3 m · 1 head' },
      { par: 1.3, label: '3 m · 2 body, 1 head · Tactical reload' },
      { par: 3.0, label: '5 m · 1 body · Reload · 3 body' },
      { par: 2.0, label: '7 m · 6 body' },
      { par: 1.5, label: '25 m · 1 body' },
    ],
  },
  'imported-candle-challenge': {
    shots: [6, 3, 6, 1, 4, 4, 3, 5],
    tests: ['reload', 'draw', 'draw', 'draw', 'reload', 'reload', 'movement', 'draw'],
    minimumPasses: 8,
    countMisses: true,
    secondChance: true,
    unit: 'string',
    requirement: 'Pass all eight strings within their par times with no misses. A failed string may be shot once more.',
    stages: [
      { par: 4.0, label: '3 m · 3 A6 · Reload · 3 A6' },
      { par: 2.0, label: '3 m · 2 A5, 1 A6' },
      { par: 3.0, label: '7 m · 3 A5, 3 A6' },
      { par: 1.5, label: '7 m · 1 A6' },
      { par: 4.5, label: '7 m · 2 A6 · Reload · 2 A6' },
      { par: 4.5, label: '15 m · 3 A5 · Reload · 1 A6' },
      { par: 10.0, label: '15 m · A5 · 5 m · A5 · 15 m · A6' },
      { par: 4.0, label: '25 m · 5 A4' },
    ],
  },
  'imported-manzano-cold-standards': {
    shots: [1, 5, 5, 6, 5, 1],
    tests: ['precision', 'precision', 'precision', 'reload', 'precision', 'precision'],
    minimumPasses: 6,
    countMisses: true,
    unit: 'string',
    requirement: 'Pass all six strings within their par times with no misses.',
    tierLabel: 'Level',
    missZone: 'C\u00A0zone',
    tiers: [
      { label: 'Handgun', add: 0, pars: [1.5, 2.5, 5, 7, 7, 2.5] },
      { label: 'Handgun Demi God', add: 0, pars: [0.85, 2, 2.5, 5, 5, 1.5] },
      { label: 'Rifle', add: 0, pars: [0.85, 2, 2.5, 5, 5, 1.5], firearm: 'Rifle' },
      { label: 'Rifle Demi God', add: 0, pars: [0.43, 1, 1.25, 3.5, 3.5, 1.5], labels: { 5: '25 yd · 1 round · Head box' }, firearm: 'Rifle', missZones: { 5: 'head box' } },
    ],
    stages: [
      { par: 1.5, label: '5 yd · 1 round' },
      { par: 2.5, label: '5 yd · 5 rounds' },
      { par: 5, label: '10 yd · 5 rounds' },
      { par: 7, label: '10 yd · 3 rounds · Reload · 3 rounds' },
      { par: 7, label: '25 yd · 5 rounds' },
      { par: 2.5, label: '25 yd · 1 round' },
    ],
  },
  // Modern Samurai Black Belt (2026-12-14): the belt comes from the times, string by string as Gateway's classes do (user, 2026-12-26)
  'imported-msp-black-belt': {
    shots: [5, 1, 6, 1],
    tests: ['draw', 'draw', 'draw', 'draw'],
    minimumPasses: 4,
    countMisses: true,
    unit: 'string',
    requirement: 'You earn the highest belt that all four strings meet. One failed string fails the standard.',
    // shot from concealment; the holster adjustments from the user's screenshot of the Modern Samurai video (2026-12-14)
    handicaps: {
      holsters: [
        { label: 'Concealed', add: 0 },
        { label: 'Open or competition, passive or no retention', add: 0.2 },
        { label: 'ALS and SLS', add: -0.2 },
      ],
    },
    earnedLevels: [
      { label: 'Blue belt', short: 'Blue', pars: [3.0, 1.5, 3.0, 2.25] },
      { label: 'Purple belt', short: 'Purple', pars: [2.5, 1.3, 2.5, 2.0] },
      // the user's screenshots, 2026-12-14 (the video's table and a search summary); not on today's web page
      { label: 'Brown belt', short: 'Brown', pars: [2.15, 1.1, 2.15, 1.65] },
      { label: 'Black belt', short: 'Black', pars: [2.0, 1.0, 2.0, 1.5] },
    ],
    stages: [
      { par: 3.0, label: '3 yd · 3 A\u00A0zone + 2 card' },
      { par: 1.5, label: '7 yd · 1 A\u00A0zone' },
      { par: 3.0, label: '7 yd · 6 A\u00A0zone' },
      { par: 2.25, label: '25 yd · 1 A\u00A0zone' },
    ],
  },
  'imported-aht-man-card': {
    shots: [1, 1, 1, 1, 2],
    tests: ['precision', 'draw', 'precision', 'precision', 'draw'],
    minimumPasses: 5,
    countMisses: true,
    unit: 'string',
    requirement: 'Pass all five strings within their par times with every hit in the C\u00A0zone. One attempt.',
    missZone: 'C\u00A0zone',
    stages: [
      { par: 1.0, label: 'Pistol · Compressed ready · 1 round' },
      { par: 1.5, label: 'Pistol · Holster · 1 round' },
      { par: 1.0, label: 'Rifle · Low ready · 1 round' },
      { par: 1.0, label: 'Rifle · High ready · 1 round' },
      { par: 2.5, label: 'Rifle 1 round · Transition · Pistol 1 round' },
    ],
  },
  'imported-raven-wing': {
    shots: [8, 6],
    tests: ['reload', 'transitions'],
    minimumPasses: 2,
    countMisses: true,
    requirement: 'Pass both stages within their par times with all required hits.',
    stages: [
      { par: 4.50, label: '5 yd · Body/head · Reload · Head/body' },
      { par: 3.75, label: '7, 15 and 25 yd · 2 A\u00A0zone each' },
    ],
  },
};

// The standards whose strings are each passed at their own hit factor: every string's course as the scorecard writes it, the points it can
// make, its classes (the first is the one that passes), the strings that must pass, and what to train when a string fails, read from its
// course as above
export type HitFactorStandard = { stages: Array<{ label: string; points: number; classes: Array<{ label: string; hitFactor: number }> }>; minimumPasses: number; tests: CoachFocus[] };
export const hitFactorStandards: Record<string, HitFactorStandard> = {
  // "Passing score is the A Class threshold for each string" (Gateway Defense's page): one hit factor over all three strings means nothing
  // here, and History and Your progress showed one until 2026-12-25
  'imported-gateway-standards': {
    minimumPasses: 3,
    tests: ['reload', 'transitions', 'movement'],
    stages: [
      { label: '7 yd · T1 · Reload · T1', points: 60, classes: [{ label: 'A', hitFactor: 12.0 }, { label: 'M', hitFactor: 13.6 }, { label: 'GM', hitFactor: 15.2 }] },
      { label: '10 yd · Head and body pairs in order', points: 60, classes: [{ label: 'A', hitFactor: 10.87 }, { label: 'M', hitFactor: 12.32 }, { label: 'GM', hitFactor: 13.77 }] },
      { label: '25 to 10 yd · Bodies · Heads · Bodies on the move', points: 60, classes: [{ label: 'A', hitFactor: 4.5 }, { label: 'M', hitFactor: 5.1 }, { label: 'GM', hitFactor: 5.7 }] },
    ],
  },
};
// the highest class a string's hit factor reaches, or undefined below the passing one
export const stringClassOf = (standard: HitFactorStandard, index: number, hitFactor: number) =>
  [...standard.stages[index]!.classes].reverse().find((item) => hitFactor >= item.hitFactor)?.label;
// a string's hit factor as shown beside its class: rounded, as on every scorecard, but never up to a class it did not reach (60 points in
// 5.52 s is 10.8696, which is below 10.87 and must not read as 10.870)
export const hitFactorShown = (standard: HitFactorStandard, index: number, hitFactor: number, digits: number) => {
  const rounded = hitFactor.toFixed(digits);
  return stringClassOf(standard, index, Number(rounded)) === stringClassOf(standard, index, hitFactor) ? rounded : (Math.floor(hitFactor * 10 ** digits) / 10 ** digits).toFixed(digits);
};
// a string's hit factor and class where there is no room for more (Your progress, the saved notes): 12.31 and A, 10.43 and below A
export const hitFactorAndClass = (standard: HitFactorStandard, index: number, hitFactor: number) => ({
  hitFactor: hitFactorShown(standard, index, hitFactor, 2), level: stringClassOf(standard, index, hitFactor) ?? `below\u00A0${standard.stages[index]!.classes[0]!.label}`,
});

type Tier = NonNullable<ParTimeStandard['tiers']>[number];

// each string's label and par time on a level
export const stagesFor = (standard: ParTimeStandard, tier?: Tier) => standard.stages.map((stage, index) => ({
  label: tier?.labels?.[index] ?? stage.label,
  par: tier?.pars?.[index] ?? Math.round((stage.par + (tier?.add ?? 0)) * 100) / 100,
}));

// the seconds the holster and reload chosen (by place in their lists) add to a string's raw time, or take off it
export const handicapOf = ({ handicaps }: Pick<ParTimeStandard, 'handicaps'>, holster: number, reload: number, string: number) =>
  (handicaps?.holsters[holster]?.add ?? 0) + (handicaps?.reloadStages?.includes(string) ? handicaps.reloads?.[reload]?.add ?? 0 : 0);

// the standard's own pass mark: enough strings passed, and one in each group that needs one (P1T Elite: 6 of 8 runs, one on every stage)
export const meetsPassMark = (standard: Pick<ParTimeStandard, 'minimumPasses' | 'requiredGroups'>, passed: boolean[]) => passed.filter(Boolean).length >= standard.minimumPasses
  && (standard.requiredGroups ?? []).every((group) => group.some((index) => passed[index]));

// how high a string's time reaches among the levels a run earns: 1 for the first, 0 for none of them or with a miss
export const stringRank = (levels: EarnedLevel[], string: number, { timeSeconds, m }: { timeSeconds: number; m: number }) =>
  (timeSeconds > 0 && !m ? levels.filter((level) => timeSeconds <= level.pars[string]!).length : 0);
// the run's own is its lowest string's (user, 2026-12-26: "if 3 of the 4 strings met the black belt standards, but one string met the brown
// belt standards, the result would be brown belt")
export const runRank = (levels: EarnedLevel[], strings: Array<{ timeSeconds: number; m: number }>) =>
  Math.min(...strings.map((string, index) => stringRank(levels, index, string)));
export const rankName = (levels: EarnedLevel[], rank: number) => levels[rank - 1]?.label ?? 'Fail';

// the level a run was shot at (Norstar's tier, Manzano's level), saved as the first part of its notes; a run
// without one was shot at the first. Its par times differ, so a run is compared only with runs at the same level
export function tierOf(session: TrainingSession) {
  const tiers = parTimeStandards[session.drillId]?.tiers;
  const name = session.notes.split(' · ')[0];
  return tiers?.find((tier) => tier.label === name) ?? tiers?.[0];
}

// a saved run's strings in course order: whether each passed, its misses (m) and the time compared with par or its hit factor; undefined where
// it has none, or its entry is not passed or failed string by string
export function savedStrings(session: TrainingSession) {
  const rows = session.stageResults;
  const classes = hitFactorStandards[session.drillId]?.stages;
  if (!rows?.length || rows.length !== (classes ?? parTimeStandards[session.drillId]?.stages)?.length) return undefined;
  return rows.map((row, index) => ({ ...row, passed: classes ? row.hitFactor >= classes[index]!.classes[0]!.hitFactor : row.points === 1 }));
}

// what a standard is passed or failed on, named as its page names it: each string, or each stage where every stage is run twice (P1T Elite)
export function partsOf(drill: Drill, tier?: Tier): Array<{ name: string; label: string; strings: number[] }> {
  const standard = parTimeStandards[drill.id];
  const labels = standard ? stagesFor(standard, tier).map((stage) => stage.label) : hitFactorStandards[drill.id]?.stages.map((stage) => stage.label) ?? [];
  if (standard?.scoreGroups) return standard.scoreGroups.map(({ title, strings }) => ({ name: title, label: labels[strings[0]!]!.replace(/^Stage \d+ · Run \d+ · /, ''), strings }));
  const names = drill.courseOfFire.split('\n').filter((line) => /^String \d+\b.*:$/.test(line)).map((line) => line.slice(0, -1));
  return labels.map((label, index) => ({ name: names[index] ?? `String ${index + 1}`, label, strings: [index] }));
}
