export type DrillCategory = 'Accuracy' | 'Speed' | 'Draw' | 'Reload' | 'Movement' | 'Dry Fire';
export type SkillArea = 'Accuracy' | 'Movement' | 'Recoil Control' | 'Stage Skills' | 'Transitions' | 'Trigger Control' | 'Vision';
// the Train page's Training focus order, shared with the range-plan focus question
export const skillAreaOrder: SkillArea[] = ['Vision', 'Transitions', 'Movement', 'Recoil Control', 'Accuracy', 'Trigger Control', 'Stage Skills'];
export type TargetFormat = 'Printable 8.5×11' | 'USPSA/IPSC' | 'IDPA';
export type ClassifierMovement = 'Dynamic' | 'Static';
export type ClassifierTargetType = 'Paper only' | 'Includes steel';

// What an entry needs at the range (user, 2026-12-05; src/data/rangeNeeds.ts): a value left out is not given by the source.
export type RangeNeeds = {
  targets: number;
  steel?: number;
  noShoots?: number;
  // the farthest distance, from the back of the shooting area or firing line to the farthest target, rounded up to a whole yard
  yards: number;
  // starts with the gun holstered (a draw)
  holster?: boolean;
  // moving between shooting positions or shooting on the move
  movement: boolean;
  // walls, barricades, barrels or ports
  barriers: boolean;
  // how many extra targets can stand in for them, as the setup caption says (user, 2026-12-25)
  standIns?: number;
  firearm: 'Pistol' | 'Rifle' | 'Pistol or rifle' | 'Rifle and pistol';
};

// What you have at the range, asked when you build a range plan (user, 2026-12-05). A number left out is not a limit.
export type RangeSetup = {
  // 'Rifle' is a rifle or a pistol-caliber carbine (PCC)
  firearm: 'Pistol' | 'Rifle' | 'Both';
  targets?: number;
  noShoots?: number;
  steel?: number;
  rounds?: number;
  yards?: number;
  draws: boolean;
  movement: boolean;
  barriers: boolean;
  // a fundamental to work on: Skills that train it are listed first
  focus?: SkillArea;
};

export type Drill = {
  id: string;
  name: string;
  category: DrillCategory;
  description: string;
  courseOfFire: string;
  distanceYards: number;
  rounds: number;
  // 'Reps': a Skills session of several reps, measured as the share of clean reps (user, 2026-11-27)
  scoring: 'Time' | 'Points' | 'Hit Factor' | 'Pass/Fail' | 'Reps';
  builtIn: boolean;
  collection: 'Drill' | 'Standard' | 'Assessment' | 'Cold Start' | 'Skill Builder' | 'Classifier';
  targetFormat?: TargetFormat;
  skillArea?: SkillArea;
  resourceId?: string;
  // further printable files for the same entry (e.g. a drill that needs two different targets), each with its own button
  extraResourceIds?: string[];
  // printed time standards for a drill's Log a result form; under=true means strictly less than the time ("less than 7 seconds")
  timeStandards?: Array<{ label: string; seconds: number; under?: boolean }>;
  // a drill shot at a distance you choose: Score a run asks which one, the result keeps it, Your progress draws one line per
  // distance and range-day coaching compares like with like (user, 2026-12-06: the book drills, '3 yd' ... '25 yd'; 2026-12-08:
  // BAER Standard, 'Pistol 3 m' ... 'Rifle 10 m', its sheet's distances per firearm)
  distanceChoices?: string[];
  // a Skill shot with one of several kinds of mover, chosen, kept and compared as the distance is (user, 2026-12-25, on Moving Targets: "I
  // think it would be useful to be able to select which type of mover the shooter is training with")
  moverChoices?: string[];
  // a drill scored by final time = raw time + missPenaltySeconds per miss, ranked in bands (best first; `under` = final time below it)
  missPenaltySeconds?: number;
  timeLevels?: Array<{ label: string; under?: number; atMost?: number }>;
  // a sub-category inside a section (the Cold Starts live in Drills; user, 2026-11-26)
  drillType?: 'Cold Start';
  // entries that share one row in their section's list and open as tiles under it (user, 2026-12-16: Special Challenges, "under
  // special challenges we could have a tile for table starts, seated starts, leaving positions, etc."); the group's own text is in
  // entryGroups (src/data/skillBuilderDrills.ts)
  group?: string;
  source?: string;
  sourceUrl?: string;
  stageNumber?: string;
  classifierMovement?: ClassifierMovement;
  classifierTargetType?: ClassifierTargetType;
  paperTargets?: number;
  steelTargets?: number;
  totalTargets?: number;
  startPosition?: string;
  scoringDetails?: string;
  setupNotes?: string;
  loadout?: Array<{
    title?: string;
    note?: string;
    // a Skill shot as repeated reps from a full magazine: one rep's rounds (said in the note), for range plans' round estimates
    perRep?: number;
    magazines: Array<{
      label: string;
      rounds: number | 'Full' | 'Empty';
      firearm?: 'Pistol' | 'Rifle';
    }>;
  }>;
};

export type TrainingResource = {
  id: string;
  title: string;
  publisher: string;
  kind: 'Drill' | 'Standard' | 'Target' | 'Packet' | 'Scorecard' | 'Rules';
  fileType: 'PDF' | 'DOCX' | 'XLSX' | 'PNG';
  asset: number;
  // a picture of the first page, shown above the button on drill pages (width / height in previewAspect)
  preview?: number;
  previewAspect?: number;
};

export type TrainingSession = {
  id: string;
  drillId: string;
  completedAt: string;
  timeSeconds?: number;
  points?: number;
  zoneHits?: {
    a: number;
    c: number;
    d: number;
    m: number;
  };
  penalties: number;
  // the -0, -1 and -3 hits and the misses of an IDPA run scored at the end of the course (Wilson 5x5); string by string its strings' rows hold them
  downHits?: { zero: number; one: number; three: number; miss: number };
  // How many no-shoot hits (NS) and procedural penalties (PEN) the penalty points came from; older results lack it.
  penaltyCounts?: { ns: number; pen: number };
  hits: number;
  shots: number;
  firearm: string;
  notes: string;
  // the distance a run was shot from, on drills with distanceChoices: one of its labels ('7 yd', 'Pistol 5 m'); results saved
  // before 2026-12-08 kept yards in distanceYards instead (read both with sessionDistance in analytics.ts)
  distance?: string;
  distanceYards?: number;
  // the kind of mover a run was shot with, on a Skill with moverChoices; sessions saved before 2026-12-25 have none
  mover?: string;
  scoringMode?: 'String by string' | 'End of course';
  division?: string;
  powerFactor?: 'Major' | 'Minor';
  // the order a Skill's targets were shot in, where a dragged shot is read from it (src/data/transitionHits.ts)
  targetOrder?: 'Left to right' | 'Right to left';
  photoUri?: string;
  // a Skills session: each rep's type, the mistakes seen (none = clean) and an optional time (src/data/skillSessions.ts)
  reps?: SkillRep[];
  // where the C, D and M hits went, as seen on the target (worked out from the taps since 2026-11-30; see src/data/hitPatterns.ts)
  hitPattern?: import('./data/hitPatterns').HitDirection[];
  // every tapped hit of the run, in cm on the USPSA target (src/data/uspsaTarget.ts); all strings together
  tapHits?: import("./data/uspsaTarget").Tap[];
  // the range day (a run of a range plan) this result was saved in (user, 2026-11-30)
  planRunId?: string;
  // the first shot and each split of a run logged with one time (src/data/shotTimes.ts); runs of strings keep theirs in stageResults
  shotTimes?: number[];
  stageResults?: Array<{
    stage: number;
    timeSeconds: number;
    a: number;
    c: number;
    d: number;
    m: number;
    ns?: number;
    pen?: number;
    points: number;
    hitFactor: number;
    // each shot's own time from the timer, when typed (src/data/shotTimes.ts; user, 2026-12-16)
    shotTimes?: number[];
    // how many of the run's tapHits were tapped on this string, in string order
    taps?: number;
    // how far this string was shot from, on a course whose strings once ran in another order (Billy Drill, src/components/FiftyRoundWorksheet.tsx)
    yards?: number;
  }>;
};

// clean: the shooter's own call on the rep (user, 2026-12-03: Clean / Not clean first, mistakes as the optional why). Reps saved before
// then have no `clean`; they count as clean when no mistake was picked (see repIsClean).
// hits: where the rep's shots hit, tapped per target (optional; user, 2026-12-05); target is the target's name when the drill has several.
// note: what the shooter saw, on a drill logged as notes (Sight Tracking, 2026-12-12)
// steel and points: a Skills entry scored by hit factor (user, 2026-12-16): each steel target Down or Missed, in the config's order, and
// the rep's points (paper zones by the session's power factor, steel 5 down or -10 missed, misses and no-shoots -10, never below zero)
export type SkillRep = { variant?: string; faults: string[]; seconds?: number; shotTimes?: number[]; clean?: boolean; note?: string; hits?: Array<{ target?: string; taps: import('./data/uspsaTarget').Tap[] }>; steel?: Array<'Down' | 'Missed'>; points?: number };

export type NewSession = Omit<TrainingSession, 'id' | 'completedAt'>;

// Range plans (user, 2026-11-30): an ordered list of entries, each run a chosen number of times at the range.
export type RangePlanItem = { drillId: string; iterations: number };
export type RangePlan = { id: string; name: string; items: RangePlanItem[]; updatedAt: string; setup?: RangeSetup };
// One range day: the plan as it was started (a copy, so later edits to the plan do not change it), when it started and finished.
export type PlanRun = { id: string; planId: string; planName: string; items: RangePlanItem[]; startedAt: string; finishedAt?: string;
  // the rounds you brought, for each Skill's share at the range (src/data/skillRounds.ts)
  rounds?: number };
