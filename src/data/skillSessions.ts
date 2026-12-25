// Skills (user, 2026-11-27): fundamentals drills are logged as a session of several reps. Since 2026-12-15 (user: "remove the clean/not
// clean and mistake selection features from the skills section ... keep the tap hits feature to help monitor trends and then list
// potential mistakes or things to pay attention to as described directly from the book") each rep logs its hits and time only; the
// mistakes below are the book's list of what to watch for, with its fix for each, shown on the Results page. The mistakes and coaching are
// written in our own words from Practical Shooting Training (Stoeger & Park); page photos in assets/resources/Practical Shooting Training/.
import type { SkillRep, TrainingSession } from '../types';
import { readMovementHits, Way } from './movementHits';
import { Beside, HitReadingId, HitsRead, OwnLines, readTransitionHits, TargetHits } from './transitionHits';
import { countTapZones, countZones, Covers, scoreByMiddle, scoredZones, scoreOf, Tap, tapAlone, zoneOf } from './uspsaTarget';

export type SkillFault = {
  id: string;
  // full name, shown in What to watch for
  label: string;
  // shorter name (from when mistakes had buttons; kept for older saved reps)
  chip?: string;
  // the target (or part of the drill) it applies to; buttons are grouped under it (user, 2026-11-30: offer mistakes only where they apply)
  group?: string;
  // only offered for these variants (e.g. Exit or Entry); every variant when left out
  variants?: string[];
  // only about these kinds of mover (Drill.moverChoices); every kind when left out
  movers?: string[];
  // what the book says to do about it
  tryThis: string[];
};

// A target whose hits can be tapped on each rep (user, 2026-12-05): its name when the drill has several, the rounds fired at it in one
// rep, and what is on it: a no-shoot hung over it (Distance Changeup's far target) or hard cover on both sides (Shooting on the Move's first).
// beside: the sides of it another target stands on, shot in the same position, where the setup is fixed (a shot can be dragged that way)
// conventional: shot from a conventional position beside the drill's hard one (Hitting the Spot, Barrel Lean, Into and Out of Position), or standing
// still beside the ones shot on the move (Shooting on the Move, Soft Stops), so its poor hits are read on their own
// mover: a target that moves ('self'), or one that stands still and is shot after the popper that starts the mover ('out') (Moving Targets)
export type SkillTapTarget = Covers & { name?: string; rounds: number; beside?: Beside; conventional?: boolean; mover?: 'self' | 'out' };

export type SkillSessionConfig = {
  // rep types the drill alternates between; `timed` asks for an optional time with that label; `targets` as below, for that rep type
  // `notes`: this part is not logged rep by rep but as one notes box for the whole session, with this prompt and example
  variants?: Array<{ name: string; timed?: string; targets?: SkillTapTarget[]; notes?: { label: string; prompt: string; placeholder: string; before: string[] } }>;
  // the targets whose hits can be tapped on each rep, in the order they stand (left to right)
  targets?: SkillTapTarget[];
  // drills set up on whatever targets you have (user, 2026-12-14: tap hits on Target Transitions and Wide Transitions): a "Targets"
  // drop-down on the New session page, each choice with its own tap targets; the choice is kept on each rep as its variant
  // a choice can carry its own steel targets (Unmounted Movement: the popper or a paper target in its place)
  targetChoices?: Array<{ name: string; targets: SkillTapTarget[]; steel?: string[] }>;
  // the drop-down's label for targetChoices, "Targets" when not given
  targetChoiceLabel?: string;
  // a drill without parts can ask for an optional time on every rep, with this label
  timed?: string;
  faults: SkillFault[];
  // the drill's general lines from the book, listed after its mistakes in What to watch for
  unexplained?: string[];
  // how to take the drill further (the book's Evolution), its own row, last in What to watch for
  evolution?: string[];
  // how many reps to run, shown when a session starts (moved from the drill page's old How to log card, 2026-12-09)
  repsNote?: string;
  // a time goal at one distance, shown with that distance's hit goal on the New session page (words) and under the time on the Results
  // page (short); a goal, never pass or fail
  timeGoal?: { distance: string; words: string; short: string };
  // each rep is logged as a short note, in place of the Clean / Not clean call (user, 2026-12-12, Sight Tracking: "The clean/not clean
  // selection doesn't really make sense here"; "Use a note"): the step's title, the box's label and an example; the mistakes stay, optional
  note?: { label: string; ask: string; placeholder: string };
  // nothing is saved (user, 2026-12-24, Mock Stage Training: "I don't think saving data for this type of training is very useful,
  // considering the setup would likely differ every time"): no session button, no Your progress, and what to watch for sits on the
  // entry's own page; on a range day it is a step with nothing to log
  unlogged?: boolean;
  // what to watch for, shown above the first rep (user, 2026-12-12, Sight Tracking: the What to work on tile "would be more useful in the
  // description or something before the user does the drill")
  before?: string[];
  // fired at no target (Sight Tracking: into a backstop), so the Results page has no target photo (user, 2026-12-12)
  noTarget?: boolean;
  // hits tapped on every rep and read for transition mistakes on the Results page (src/data/transitionHits.ts; user, 2026-12-15, on Designated Target: "it makes more sense to log the hits, and then for the app to
  // suggest coaching based on the hit pattern"). The faults stay as the coaching text the readings use, and the ones hits cannot show
  // are listed as things to watch for.
  hitsOnly?: boolean;
  // on a drill read for transitions, the drill's own mistakes behind each reading of its hits, by id (user, 2026-12-16: "make sure the
  // coaching being given is applicable to the skill being trained"): the reading gives their names and fixes in place of the general
  // transition lines, and they leave What to watch for; null where the reading does not fit the drill; left out, the general lines
  hitReadings?: Partial<Record<HitReadingId, string[] | null>>;
  // what a session of all A hits says, where it is not one of the drill's mistakes (Special Challenges)
  allA?: string[];
  // a movement Skill on a fixed course: the side you move toward, where its pages say what that does to the hits. A Skill with 'poor' in
  // hitReadings has its hits read for poor ones by target, and with `moves` for shots trending that way too ('travel'), in place of the
  // transition readings (movementHits.ts)
  moves?: Way;
  // shot to a set rhythm (Rhythm Drill, pp. 221-223; user, 2026-12-15: "Build the tap hits feature in and provide a place to enter the
  // target split time"): the rhythm is asked on every rep with no Times choice, each rep starting from the last rep's value, and the
  // Results page and Your progress show the fastest rhythm
  rhythm?: boolean;
  // scored by hit factor on a fixed setup (user, 2026-12-16: "we need to provide a specific setup for the user"; Unmounted Movement's
  // Drill Progress Tracker, p. 191, records Drill Time and Hit Factor), Comstock: any number of shots, each target's best hits count, so
  // make-up shots are tapped too (user, 2026-12-24): every rep's hits are tapped target by target, each steel target
  // in `steel` is marked Down or Missed (not a popper that starts a mover, startsMover), and the time is asked every rep with no Times choice; the New session page asks the power
  // factor (Minor / Major, remembered with the hit-factor drills'), and the Results page, History and Your progress show the hit factor
  hitFactor?: boolean;
  // the steel targets of a hit-factor entry, by name, in the order they are shot
  steel?: string[];
  // each rep's hits are tapped in the order fired, shot 1 first (Measurement Drill: the distance from shot 1 to shot 2 is the reading,
  // src/data/muzzleRise.ts)
  shotOrder?: boolean;
  // a drill whose parts are levels to compare (Confirmation Drill): the Results page and Your progress show them side by side, each
  // level's reps, average time, A hits and group (proficiency proposal 4), under this column name; or the target orders of one scored by
  // hit factor (Moving Targets, its targetChoices): each order's reps, average time and hit factor
  compareParts?: string;
  // two tiles that are one exercise begun two ways (Table Start, loaded and empty): the Results page and Your progress show the latest
  // session of each side by side (proficiency proposal 2)
  compareStarts?: Array<{ id: string; name: string }>;
  // a start tile, or Low Port: the first shot leads the Results card (user, 2026-12-23)
  firstShot?: boolean;
};

// a session logged as one notes box (the Measurement Drill's Return part): one entry carrying the note, no reps or rounds counted
export const isNotesSession = (session: { drillId: string; reps?: SkillRep[] }) => {
  const rep = session.reps?.length === 1 ? session.reps[0] : undefined;
  return rep?.note !== undefined && Boolean(skillSessionConfigs[session.drillId]?.variants?.find((item) => item.name === rep.variant)?.notes);
};
// a drill whose reps are logged as notes (no Clean / Not clean, so no share of clean reps)
export const isNoteDrill = (drillId: string) => Boolean(skillSessionConfigs[drillId]?.note);
// an entry that saves nothing; sessions saved before that stay in History, where they can be read and deleted
export const isUnlogged = (drillId: string) => Boolean(skillSessionConfigs[drillId]?.unlogged);
// what was written in such a session: its reps' notes, then its own
export const sessionNotes = (session: Pick<TrainingSession, 'reps' | 'notes'>) =>
  [...(session.reps ?? []).map((rep) => rep.note ?? ''), session.notes].map((note) => note.trim()).filter(Boolean);
export const isHitsOnlyDrill = (drillId: string) => Boolean(skillSessionConfigs[drillId]?.hitsOnly);
// a drill whose hits are read in its own way (the transition Skills, the Measurement Drill's muzzle rise): its "Your hits" card carries
// the reading, so it has no Hit patterns card and its Results picture no trend ovals (user, 2026-12-18: "Drop the card", on the
// Measurement Drill's High / Low trend, which only showed the muzzle rise the drill makes on purpose)
export const readsOwnHits = (drillId: string) => Boolean(skillSessionConfigs[drillId]?.hitsOnly || skillSessionConfigs[drillId]?.shotOrder);
// a Skill that reads its hits together, for dragged shots and scatter (Special Challenges) or for poor hits and the way you moved (Mounted
// Movement, Hitting the Spot, Shooting on the Move, Go / Stop, Soft Stops, Moving Targets): Hit patterns' ovals and Trend row come from that reading, so the page never names a direction beside it
export const readsTogether = (config?: SkillSessionConfig) => Boolean(config?.hitReadings && !config.hitsOnly);
// a session's hits, target by target, with what a dragged shot is read from: the sides it can be dragged to (either one on the transition
// Skills, where the targets stand as the shooter set them up) and the order the targets were shot in; on a movement Skill, the no-shoot
// over a target and each steel target's results
type Shot = Pick<TrainingSession, 'reps' | 'targetOrder'>;
const readsMovement = (config: SkillSessionConfig) => Boolean(config.hitReadings?.poor);
function targetHitsOf(config: SkillSessionConfig, session: Shot): TargetHits[] {
  const reps = session.reps ?? [];
  const places = tapTargetsFor(config, reps[0]?.variant);
  const byTarget = new Map<string, Tap[]>();
  reps.forEach((rep) => (rep.hits ?? []).forEach((hit) => byTarget.set(hit.target ?? '', [...(byTarget.get(hit.target ?? '') ?? []), ...hit.taps])));
  const paper = [...byTarget].map(([name, taps]): TargetHits => {
    if (config.hitsOnly) return { name, taps, beside: 'both' };
    const place = places.find((target) => target.name === name);
    return { name, taps, beside: place?.beside, order: session.targetOrder, once: reps.length, ...(readsMovement(config) ? { noShoot: place?.noShoot, conventional: place?.conventional, mover: place?.mover } : {}) };
  });
  if (!readsMovement(config) || !paper.length || startsMover(config, reps[0]?.variant)) return paper;
  return [...paper, ...steelFor(config, reps[0]?.variant).map((name, index) => ({ name, taps: [], steel: reps.flatMap((rep) => rep.steel?.[index] ?? []) }))];
}
// what one session's hits show, or several sessions' added up: poor hits and the way you moved on a movement Skill, the transitions between
// targets on the rest; own: the drill's own lines
export function readSessionHits(config: SkillSessionConfig, sessions: Shot[], own: OwnLines = {}): HitsRead {
  const hits = sessions.map((session) => targetHitsOf(config, session)).filter((targets) => targets.length);
  return readsMovement(config) ? readMovementHits(hits, config.moves, own) : readTransitionHits(hits, own, readsTogether(config));
}
export const isHitFactorSkill = (drillId: string) => Boolean(skillSessionConfigs[drillId]?.hitFactor);
// a session saved before its Skill was scored by hit factor (reps with no points): it is read and edited as it was logged, and never set
// beside scored ones (its reps over its time read as a hit factor, and an edit saved it as 0.00)
export const isUnscored = (session: Pick<TrainingSession, 'drillId' | 'reps' | 'points'>) => isHitFactorSkill(session.drillId) && Boolean(session.reps?.length) && session.points === undefined;

// a rep's hits by zone, added up over its targets: on a Skill scored by hit factor what each target scores (scoredZones: a round only on
// the no-shoot or off the target is an M until a make-up shot replaces it, so A, C, D and M add up to the rounds asked for), elsewhere every
// hit as it was tapped; so too a hit of an older session on a target the drill no longer has
export function repZones(config: SkillSessionConfig, rep: Pick<SkillRep, 'hits' | 'variant'>, read = scoreOf) {
  const targets = tapTargetsFor(config, rep.variant);
  const total = { a: 0, c: 0, d: 0, m: 0, ns: 0 };
  (rep.hits ?? []).forEach((hit) => {
    const target = targets.find((item) => item.name === hit.target);
    const counts = config.hitFactor ? scoredZones(hit.taps, target?.rounds ?? hit.taps.length, target, read) : countTapZones(hit.taps, target, read);
    (Object.keys(total) as Array<keyof typeof total>).forEach((key) => { total[key] += counts[key]; });
  });
  return total;
}
// and a session's, for the range day's review: a round only on the no-shoot is an M on its target there too, scored or not
export function sessionZones(config: SkillSessionConfig, session: Pick<TrainingSession, 'reps' | 'tapHits' | 'shots'>) {
  const reps = session.reps ?? [];
  if (config.hitFactor && reps.some((rep) => rep.hits?.length)) {
    return reps.map((rep) => repZones(config, rep)).reduce((sum, rep) => ({ a: sum.a + rep.a, c: sum.c + rep.c, d: sum.d + rep.d, m: sum.m + rep.m }), { a: 0, c: 0, d: 0, m: 0 });
  }
  if (!session.tapHits?.length) return undefined;
  const hits = countZones(session.tapHits);
  return { ...hits, m: hits.m + noShootsOf(config, session).only };
}
// a hit-factor rep's points (USPSA scoring, the hit-factor drills' values): paper A 5, C 3 (4 major), D 1 (2 major), each miss -10
// (rule 9.4.4), each hit on a no-shoot -10 (9.4.2), each steel target 5 down or -10 missed; never below zero (9.5.6), as on the hit-factor
// drills' scorecard
export function hitFactorPoints(config: SkillSessionConfig, rep: Pick<SkillRep, 'hits' | 'steel' | 'variant'>, powerFactor: 'Major' | 'Minor', read = scoreOf) {
  const values = powerFactor === 'Major' ? { a: 5, c: 4, d: 2 } : { a: 5, c: 3, d: 1 };
  const { a, c, d, m, ns } = repZones(config, rep, read);
  const steel = (rep.steel ?? []).reduce((sum, result) => sum + (result === 'Down' ? 5 : -10), 0);
  return Math.max(0, a * values.a + c * values.c + d * values.d - 10 * (m + ns) + steel);
}
// a rep's hit factor (points per second; the book's tracker gives one per run), and a session's: all its points over all its time, as
// the hit-factor drills' scorecard adds up its strings
export const repHitFactor = (rep: SkillRep) => (rep.points !== undefined && rep.seconds ? rep.points / rep.seconds : undefined);
export function sessionHitFactor(reps: SkillRep[]) {
  const scored = reps.filter((rep) => repHitFactor(rep) !== undefined);
  const time = scored.reduce((sum, rep) => sum + rep.seconds!, 0);
  return time ? scored.reduce((sum, rep) => sum + rep.points!, 0) / time : undefined;
}

// Sight Tracking as a suggestion (user, 2026-12-12: "let's have the app recognize when this exercise could be useful to a user based on the
// results that are being saved. It can be a recommendation as part of the coaching feature"). Its purpose is to "test the cause and
// effect relationships related to your grip" (p. 131), so it is offered when saved results point to the grip (our reading): one of these
// mistakes marked on a Skills rep, or a hit trend the app reads as grip (gripTrend in src/data/hitPatterns.ts). Never on Sight Tracking.
// a drill whose reps are data with no mistakes to log (Confirmation Drill) or notes: its Clean / Not clean is no grade
export const logsNoMistakes = (drillId: string) => { const config = skillSessionConfigs[drillId]; return Boolean(config && !config.faults.length); };

export const SIGHT_TRACKING_ID = 'skill-sight-tracking';
const gripFaults = new Set(['support', 'grip-finger', 'grip-changed', 'overcorrected', 'pushed-down']);
export const hasGripFault = (faults: string[]) => faults.some((id) => gripFaults.has(id));
export const sightTrackingTip = {
  title: 'Try Sight Tracking',
  line: 'In Skills, Recoil Control: with no target, fire into a backstop and watch how the sights move as you change your grip pressure.',
};

// A rep's result: the shooter's Clean / Not clean call, or, for reps saved before that switch existed, no mistake picked.
export const repIsClean = (rep: { clean?: boolean; faults: string[] }) => rep.clean ?? rep.faults.length === 0;

// the targets whose hits can be tapped for a rep of this type
export const tapTargetsFor = (config: SkillSessionConfig, variant?: string): SkillTapTarget[] =>
  config.variants?.find((item) => item.name === variant)?.targets ?? config.targetChoices?.find((item) => item.name === variant)?.targets ?? config.targets ?? [];
// the steel targets of a hit-factor rep of this type, by name
export const steelFor = (config: SkillSessionConfig, variant?: string): string[] =>
  config.targetChoices?.find((item) => item.name === variant)?.steel ?? (config.targetChoices?.some((item) => item.name === variant) ? [] : config.steel ?? []);
// whether its steel target is the popper that starts a mover (Moving Targets): the mover only runs once it has fallen, so it is down on every
// rep and never asked, its 5 points and its round counted (user, 2026-12-25: "I don't understand why I need to mark the steel as down or missed
// when the only way to activate mover is to drop the popper")
export const startsMover = (config: SkillSessionConfig, variant?: string) => tapTargetsFor(config, variant).some((target) => target.mover === 'self');

// the rounds fired at a target in one rep: the ones it asks for, or more where make-up shots were tapped too
export const shotsAt = (target: SkillTapTarget, taps: Tap[] = []) => Math.max(target.rounds, taps.length);
// rounds fired in a session, for History's count: each rep's rounds from its tap targets (by rep type), or the entry's round count per
// rep where it has none; a drill whose round count varies (0) or a dry-fire drill adds none
export const skillSessionRounds = (config: SkillSessionConfig, reps: SkillRep[], roundsPerRep: number) =>
  reps.reduce((sum, rep) => {
    const targets = tapTargetsFor(config, rep.variant);
    return sum + (targets.length ? targets.reduce((total, target) => total + shotsAt(target, rep.hits?.find((hit) => hit.target === target.name)?.taps), 0) + steelFor(config, rep.variant).length : roundsPerRep);
  }, 0);

// Some hits taken away from the targets they were on, for the pages' one target and a saved session: the ones on a target (tapAlone), and the
// no-shoot hits: `all` of them, each a penalty, and `only`, the ones that touch nothing else. Those are no hits on the target, so they are not
// among the taps, but they count in the number of hits
export type NoShoots = { all: number; only: number };
export function tapsAlone(hits: Array<{ taps: Tap[]; target?: Covers }>): { taps: Tap[]; noShoots: NoShoots } {
  const read = hits.flatMap(({ taps, target }) => taps.map((tap) => ({ tap: tapAlone(tap, target), ...scoreOf(tap, target) })));
  const taps = read.filter(({ zone, ns }) => zone !== 'm' || !ns).map(({ tap }) => tap);
  return { taps, noShoots: { all: read.filter(({ ns }) => ns).length, only: read.length - taps.length } };
}
export const repsTapsOf = (config: SkillSessionConfig, reps: SkillRep[]) => tapsAlone(reps.flatMap((rep) => {
  const targets = tapTargetsFor(config, rep.variant);
  return (rep.hits ?? []).map((hit) => ({ taps: hit.taps, target: targets.find((item) => item.name === hit.target) }));
}));
export const repTapsOf = (config: SkillSessionConfig, rep: SkillRep) => repsTapsOf(config, [rep]);
// the hits on the targets aimed at in the body: every one with no no-shoot over it
export const bodyTapsOf = (config: SkillSessionConfig, reps: SkillRep[]) => reps.flatMap((rep) => {
  const covered = tapTargetsFor(config, rep.variant).filter((target) => target.noShoot).map((target) => target.name ?? '');
  return (rep.hits ?? []).filter((hit) => !covered.includes(hit.target ?? '')).flatMap((hit) => hit.taps);
});

// a session's no-shoot hits, from its reps' taps, or, with the hits tapped once at the end, from the ones it keeps and the ones its saved count
// holds over them
export function noShootsOf(config: SkillSessionConfig, session: Pick<TrainingSession, 'reps' | 'tapHits' | 'shots'>): NoShoots {
  const reps = session.reps ?? []; const taps = session.tapHits ?? [];
  if (reps.some((rep) => rep.hits?.length)) return repsTapsOf(config, reps).noShoots;
  const covered = tapTargetsFor(config, reps[0]?.variant).some((target) => target.noShoot);
  const only = covered && taps.length ? Math.max(0, session.shots - taps.length) : 0;
  return { all: only + taps.filter((tap) => tap.ns).length, only };
}

// Work saved before 2026-12-25, when a hit on a line was scored by its middle (uspsaTarget.ts), scored again from its tapped hits as the app
// opens, so old and new sessions are read by one rule: a hit-factor Skill's reps get their points anew, and a session its points, its A hits
// and the hits the pages show. Only where it was scored that way: a rep whose points the old reading does not give was shot when its targets
// were set up differently (Barrel Lean before its covers), and it keeps them, as does all of its session.
export function rescoredReps(config: SkillSessionConfig, reps: SkillRep[], powerFactor: 'Major' | 'Minor' = 'Minor') {
  if (!config.hitFactor || !reps.every((rep) => rep.points !== undefined && rep.points === hitFactorPoints(config, rep, powerFactor, scoreByMiddle))) return undefined;
  return reps.map((rep) => ({ ...rep, points: hitFactorPoints(config, rep, powerFactor) }));
}
export function rescored(session: TrainingSession): TrainingSession {
  const config = skillSessionConfigs[session.drillId]; const { reps = [], tapHits = [] } = session;
  const aHits = (taps: Tap[]) => taps.filter((tap) => zoneOf(tap) === 'a').length;
  // one saved with the Clean / Not clean call counts its clean reps, not its A hits
  if (!config || !tapHits.length || reps.some((rep) => rep.clean !== undefined || rep.faults.length) || session.hits !== tapHits.filter((tap) => scoreByMiddle(tap).zone === 'a').length) return session;
  const scored = session.points === undefined ? undefined : rescoredReps(config, reps, session.powerFactor);
  if (session.points !== undefined && !scored) return session;
  // the hits tapped once at the end, or on a session from before its Skill was scored (isUnscored), are read as they were saved
  const alone = reps.some((rep) => rep.hits?.length) && !isUnscored(session) ? repsTapsOf(config, reps) : undefined;
  return {
    ...session, ...(scored ? { reps: scored, points: scored.reduce((sum, rep) => sum + rep.points, 0) } : {}),
    ...(alone ? { tapHits: alone.taps, hits: aHits(alone.taps), shots: alone.taps.length + alone.noShoots.only } : { hits: aHits(tapHits) }),
  };
}

// 2 to 6 targets, 2 rounds on each (our count: the book's drills print none; a pair is its usual engagement)
const targetCountChoices = [2, 3, 4, 5, 6].map((n) => ({ name: `${n} targets`, targets: Array.from({ length: n }, (_, i) => ({ name: `Target ${i + 1}`, rounds: 2 })) }));

// Special Challenges' book words (pp. 225-226: the cues, corrections and tip; user, 2026-12-15: "list potential mistakes or things to
// pay attention to as described directly from the book"), shared by its tiles
const specialChallenge: SkillSessionConfig = {
  hitFactor: true,
  // p. 225, "If you are getting erratic results, make sure you are not doing predictive shooting": hits scattered with no pattern read as
  // Shot predictively and Under-confirmed, neither listed when the hits do not show it (user, 2026-12-23: with all As "it doesn't seem likely that the shooter was using an inappropriate
  // confirmation level, but the app lists "shot predictively" under what to work on"). Dragged shots read as on the transition Skills, in their
  // general lines (pp. 98, 160, 161): these pages do not name them, but each rep has transitions (user, 2026-12-23: "I was trying to
  // simulate a shooter that was dragging shots on and off the targets during his transitions")
  hitReadings: { 'under-confirmed': ['predictive', 'under-confirmed'] },
  // p. 226, the second cue: a question, never a mistake's name
  allA: ['Constantly evaluate the aiming scheme you are using for each target. Are you over/under confirming for the given target? Look for opportunities to increase your speed or optimize your points scored.'],
  timed: 'Time (seconds)',
  unexplained: [
    // p. 226, the third correction, whole: it is about both kinds of aiming mistake, which all A hits do not show
    'It is common for people to use wildly incorrect aiming schemes when negotiating special challenges. Some aggressive shooters barely look at their sights, and some people go entirely the other direction and over confirm. Be sure you are carefully assessing yourself as you go.',
    'When the shooting is awkward or difficult, remember shooting fundamentals. Confirm sight alignment and carefully stack pressure onto the trigger for each demanding shot and you will get the best chance at a good score you could possibly have that day.',
    'The best piece of advice to remember for special challenges is that you do not need to be the best at everything. You need to be able to hit the targets under pressure. Shooting from an awkward position is a challenge for everyone and no one is going to be comfortable doing it. Suppress the feelings you have about being too slow and simply execute the shots.',
  ],
  faults: [
    {
      // p. 225
      id: 'predictive', label: 'Shot predictively',
      tryThis: ['If you are getting erratic results, make sure you are not doing predictive shooting. It is not productive to get a marginal time advantage, but have spotty results. Predictive shooting is best done when the circumstances are more normal.'],
    },
    {
      // p. 226, the first correction
      id: 'under-confirmed', label: 'Under-confirmed',
      tryThis: ['Pay close attention to the sight pictures you are seeing. As the shooting gets more awkward or difficult, your gun will not behave the same as when you are standing comfortably in your preferred stance. If you sense the gun is not properly aimed where it needs to be, have the discipline to hold off on shooting until it is.'],
    },
    {
      // p. 226, the second correction
      id: 'overcorrected', label: 'Overcorrected the recoil',
      tryThis: ['If the gun is not returning to your point of aim as quickly as it normally does, you will need to resist the temptation to force that to happen. It is quite common for shooters to aggressively over return the gun back to the target and induce even more errors.'],
    },
  ],
};
// the start tiles (user, 2026-12-23: "The main thing we care about for these drills is the time of the first shot") and Low Port, whose first
// shot holds the draw and getting down to the port as Seated Start's holds getting up and the draw (ours, 2026-12-25)
const firstShotTiles = ['skill-special-table-loaded', 'skill-special-table-empty', 'skill-special-seated', 'skill-special-low-port'];
const tableStarts = [{ id: 'skill-special-table-loaded', name: 'Loaded' }, { id: 'skill-special-table-empty', name: 'Empty' }];
// Barrel Lean's, as drawn (k_special_challenges.py lean), the three sample targets of p. 225 in its order: position 1's behind the barrels;
// position 2's, shot standing as usual, the left one with hard cover on both sides and the right one behind a no-shoot
const leanPaper: SkillTapTarget[] = [
  { name: 'Position 1 target', rounds: 2 },
  { name: 'Position 2, left target', rounds: 2, beside: 'right', conventional: true, hardCover: true },
  { name: 'Position 2, right target', rounds: 2, beside: 'left', conventional: true, noShoot: true },
];
// Into and Out of Position's, as drawn (k_special_challenges.py in-out), p. 226's example: position 1's target, shot standing as usual before
// and after position 2 (its four hits cannot be told apart, as on Hitting the Spot), and the two seen through the low port of position 2
const inOutPaper: SkillTapTarget[] = [
  { name: 'Position 1 target', rounds: 4, conventional: true },
  { name: 'Position 2, left target', rounds: 2, beside: 'right' },
  { name: 'Position 2, right target', rounds: 2, beside: 'left' },
];
const threeTargets: SkillTapTarget[] = (['right', 'both', 'left'] as const).map((beside, index) => ({ name: `${['Left', 'Middle', 'Right'][index]} target`, rounds: 2, beside }));

// Unmounted Movement's paper targets, as drawn (k_movement.py unmounted), and Mounted Movement's (mounted): the same names, a no-shoot
// over position 2's right one
const unmountedPaper: SkillTapTarget[] = [1, 2].flatMap((position) => ['left', 'right'].map((side) => ({ name: `Position ${position}, ${side} target`, rounds: 2 })));
const mountedPaper = unmountedPaper.map((target, index) => (index === 3 ? { ...target, noShoot: true } : target));
const GUN_UP = 'Make sure you keep your gun up and ready to shoot. Always be looking to fire the next shot sooner.';
// Hitting the Spot's, as drawn (k_hitting_the_spot.py): position 1's target, shot before and after position 2 (its four hits cannot be told
// apart), and position 2's three, a no-shoot over the right one
const spotPaper: SkillTapTarget[] = [
  { name: 'Position 1 target', rounds: 4, conventional: true },
  ...['left', 'middle', 'right'].map((side) => ({ name: `Position 2, ${side} target`, rounds: 2, ...(side === 'right' ? { noShoot: true } : {}) })),
];
// Shooting on the Move's, as drawn (k_movement.py on-move): position 1's target with hard cover on both sides and position 2's behind a
// no-shoot, both shot standing still, and the three in the free fire zone between them, shot on the move
const onMovePaper: SkillTapTarget[] = [
  { name: 'Position 1 target', rounds: 2, hardCover: true, conventional: true },
  ...['left', 'middle', 'right'].map((side) => ({ name: `Free fire zone, ${side} target`, rounds: 2 })),
  { name: 'Position 2 target', rounds: 2, noShoot: true, conventional: true },
];
// Go / Stop's, as drawn (k_movement.py go-stop): one target a position. The order 1 2 1 3 1 4 1 comes to position 1 four times, and its
// eight hits cannot be told apart; position 2's target is behind a no-shoot
const goStopPaper: SkillTapTarget[] = [1, 2, 3, 4].map((position) => ({ name: `Position ${position} target`, rounds: position === 1 ? 8 : 2, ...(position === 2 ? { noShoot: true } : {}) }));
// Movement's, as drawn (k_movement.py movement): Hitting the Spot's names for position 2's three, a no-shoot over position 1's right one
const movementPaper: SkillTapTarget[] = [
  ...['left', 'right'].map((side) => ({ name: `Position 1, ${side} target`, rounds: 2, ...(side === 'right' ? { noShoot: true } : {}) })),
  ...['left', 'middle', 'right'].map((side) => ({ name: `Position 2, ${side} target`, rounds: 2 })),
];
// Soft Stops', as drawn (k_movement.py soft-stops): position 1's target with hard cover on both sides and position 3's two, the right one
// behind a no-shoot, all shot stopped, and position 2's two, shot without fully stopping
const softStopsPaper: SkillTapTarget[] = [
  { name: 'Position 1 target', rounds: 2, hardCover: true, conventional: true },
  ...['left', 'right'].map((side) => ({ name: `Position 2, ${side} target`, rounds: 2 })),
  ...['left', 'right'].map((side) => ({ name: `Position 3, ${side} target`, rounds: 2, conventional: true, ...(side === 'right' ? { noShoot: true } : {}) })),
];
// Moving Targets', as drawn (k_moving_targets.py), left to right. The popper starts the mover, so the paper target is shot with the mover out
// in the orders that shoot it after the popper
const moverPaper = (out: boolean): SkillTapTarget[] => [{ name: 'Paper target', rounds: 2, conventional: true, ...(out ? { mover: 'out' } : {}) }, { name: 'Mover', rounds: 2, mover: 'self' }];
const SEQUENCE = 'You should carefully create an engagement sequence. The idea here is to minimize waiting. This generally means that you will activate a moving target, shoot some other things, then engage the moving target. By varying the order of the targets you engage in your scenario you will better understand sequencing.';
const TRACK = 'Track the target. The most important thing to remember when you are shooting a mover is your vision should be in the spot on the target that you wish to hit. Your gun will naturally track that spot if you keep your vision and attention focused there.';
const SMOKER = 'Move aggressively. This drill is physically demanding: it is a "smoker." It is important that you leverage all your athletic ability to the greatest extent possible. This drill will not be an effective training tool without going at it aggressively to produce the errors you are attempting to fix.';
const MOVE_SPEED = 'Modulate your movement speed as you do more repetitions. This will help you get a sense for how quickly you can move and still get acceptable hits. To get an accurate assessment of this, you can calculate hit factors over a number of runs using a number of different strategies.';
const EXPERIMENT = 'The main variable you should play around with on this exercise is the target difficulty/distance in position 2. Understanding what your abilities and limitations are is going to help you get an accurate "gut feeling" for what precisely you can get away with as it relates to shooting while you move. Do not be shy about putting no-shoots up to test yourself. Try setting the targets at very close range and see how aggressively you can move and still get acceptable hits. Experimentation is important.';
const BLEND = 'Assess position 2 very carefully. If there is a viable way to "blend" together the targets where you can in any way maintain motion through the position, try to do it. The little tricks like this are the time savers at matches that make the difference in major championship matches.';

export const skillSessionConfigs: Record<string, SkillSessionConfig> = {
  // pp. 103-104 (cues and corrections); "Shot dragged" from the transition corrections on p. 98
  'skill-transition-entry-exit': {
    // one round per rep: Exit at the first target, Entry at the second
    variants: [{ name: 'Exit', targets: [{ rounds: 1 }] }, { name: 'Entry', timed: 'Entry time (seconds, optional)', targets: [{ rounds: 1 }] }],
    faults: [
      {
        id: 'overswing', label: 'Overswing',
        tryThis: ['Look exactly where you want the gun to stop, and let it go there smoothly.', 'Be extremely critical of any extra movement you see.', 'Relax your back and shoulders: tension pushes the gun past the spot.'],
      },
      {
        id: 'underswing', label: 'Underswing',
        tryThis: ['Look exactly where you want the gun to go before it moves; your vision drives everything.', 'Let the gun travel all the way to that spot instead of stopping short and correcting.'],
      },
      {
        id: 'dragged', label: 'Shot dragged', variants: ['Exit'],
        tryThis: ['Keep your eyes on the first target until the shot has broken; moving them early drags the hit off the target.', 'The gun follows your eyes, so leave only when you are done shooting.'],
      },
      {
        id: 'early', label: 'Broke shot early', variants: ['Entry'],
        tryThis: ['Let the gun arrive where you are looking and get an appropriate sight picture before you press.', 'Pressing early drags the hit onto the target, anywhere from between the targets to just outside the A\u00A0zone.'],
      },
      {
        id: 'sight', label: 'Not target focused',
        tryThis: ['Focus on the target while you transition, never the sight: get your vision out to the target.', 'A very bright fiber or dot makes this hard; turn it down.'],
      },
      {
        id: 'tense', label: 'Tense shoulders',
        tryThis: ['Relax your back and shoulders as much as you can; it makes the transitions more exact.'],
      },
    ],
  },  // pp. 109-110 (cues, corrections and tips)
  'skill-distance-changeup': {
    timed: 'Time (seconds, optional)',
    targets: [{ name: 'Left close target (5 yd)', rounds: 2 }, { name: 'Far target (15 yd)', rounds: 2, noShoot: true }, { name: 'Right close target (5 yd)', rounds: 2 }],
    // "Hits off" was a result, not a mistake (user, 2026-12-03); the book's general correction now answers not-clean reps with no mistake picked
    unexplained: ['Watch your sights on the far target. Discipline on that target is the main point of the drill.', 'Take your time in a hurry: shoot quickly, but do not rush; aim carefully, but do not waste time.'],
    faults: [
      {
        id: 'far-rushed', label: 'Rushed the far shots', chip: 'Rushed the shots', group: 'Far target (15 yd)',
        tryThis: ['Get two distinct sight pictures on the far target, one for each shot.', 'Confirm each shot before you fire the next one.'],
      },
      {
        id: 'far-pushed', label: 'Pushed the gun off the far target', chip: 'Pushed the gun off', group: 'Far target (15 yd)',
        tryThis: ['Switch your attention to your firing hand so it does not push the gun off the target as you press.'],
      },
      {
        // "Not target focused", as on Transition Exit / Entry (user, 2026-12-03; was "Eyes stuck on the dot / fiber"); id kept for saved sessions
        id: 'far-dot', label: 'Not target focused on the far target', chip: 'Not target focused', group: 'Far target (15 yd)',
        tryThis: ['Keep your focus on the far target, not on the dot or fiber.', 'Turn down the brightness of your dot or fiber until it no longer pulls your focus off the far target.'],
      },
      // Dragging split by what the gun did, under "Transitions" (user, 2026-12-03; was one "Dragged on/off" under "Any target"). Same names
      // and ids as Transition Exit / Entry. Shot dragged: p. 109 ("done shooting them when you transition off"); Broke shot early: from the
      // transition pages (p. 98, pp. 103-104), an interpretation, since pp. 109-110 only say "dragging on/off".
      {
        id: 'dragged', label: 'Shot dragged', group: 'Transitions',
        tryThis: ['You hit where you look: keep your attention in the center of each target until you are done shooting it.', 'Leave the target only after the last shot on it has broken. The close targets tempt this most.'],
      },
      {
        id: 'early', label: 'Broke shot early', group: 'Transitions',
        tryThis: ['Let the gun arrive where you are looking and get an appropriate sight picture before you press.', 'Pressing early drags the hit onto the target, anywhere from between the targets to just outside the A\u00A0zone.'],
      },
    ],
  },
  // pp. 87-89 (cues, corrections and tips), and the Level 3 pages 149-152. Mistakes named for what the shooter did, not where the hits went (user, 2026-12-03);
  // "Pushed the gun" and "Rushed the shots" as on Distance Changeup, "Not target focused" as on every Skill.
  'skill-practical-accuracy': {
    repsNote: 'Six reps at a time is recommended.',
    timed: 'Time (seconds, optional)',
    targets: [{ rounds: 6 }],
    unexplained: ['Treat this as a grip exercise first: focus on your hands, not on how the sight picture looks.', 'Compare where the hits went with how your hands felt as each shot broke. Connecting the two is how the errors go away.'],
    faults: [
      {
        id: 'pushed', label: 'Pushed the gun',
        tryThis: ['Hits low and left (low and right for a left-handed shooter) almost always mean the firing hand moved the gun as you fired.', 'Pay close attention to how the gun feels in your hands. Once you feel the push, it becomes much easier to stop.'],
      },
      {
        id: 'support', label: 'Too little support-hand pressure',
        tryThis: ['High hits usually come from too little support-hand pressure: grip harder with the support hand.'],
      },
      {
        id: 'sight', label: 'Not target focused',
        tryThis: ['Look at one small spot on the target, about the size of a coin, not its outline or its color.', 'If your focus moves to the front sight or dot, the hits climb, because you stop bringing the sights back down to the spot.'],
      },
      {
        id: 'rushed', label: 'Rushed the shots',
        tryThis: ['Follow-up shots much faster than about 0.3 seconds usually mean you fired to a rhythm without seeing the sights return.', 'Control the pace: shoot each shot on its own sight picture.'],
      },
      {
        id: 'over-confirmed', label: 'Over-confirmed',
        tryThis: ['Follow-up shots of about 0.6 seconds or more usually mean you sat on the sight picture.', 'When the sights come back, shoot. Waiting longer does not help.'],
      },
      {
        // Level 3 page (p. 150)
        id: 'grip-finger', label: 'Grip pressure or finger placement off',
        tryThis: ['Hits that drift a little to one side can often be fixed with small changes to your grip pressure and where your trigger finger sits.', 'Experiment to find what works best.'],
      },
    ],
  },
  // pp. 91-93 (cues, corrections and tips). "Pushed the gun" and "Too little support-hand pressure" as on Practical Accuracy.
  'skill-doubles': {
    repsNote: 'Run several reps.',
    timed: 'Slowest split (seconds, optional)',
    // p. 91: "Hold the A zone at 7 yards while firing your pistol at practical pace. Splits should be under .25 seconds." Kept as a goal
    // at 7 yd (user, 2026-12-11: "You can keep the .25 second goal, but splits over .25 seconds shouldn't mean a "failure" of the drill")
    timeGoal: { distance: '7 yd', words: 'splits under 0.25 seconds', short: 'goal: under 0.25 s' },
    targets: [{ rounds: 8 }],
    unexplained: ['Treat this as a grip exercise first: focus on your hands, not on how the sight picture looks.', 'Watch how the sights move in recoil, and compare where the hits went with how your hands felt.'],
    faults: [
      {
        id: 'pushed', label: 'Pushed the gun',
        tryThis: ['Hits low and left (low and right for a left-handed shooter) almost always mean the firing hand moved the gun as you fired.', 'Pay close attention to how the gun feels in your hands. Once you feel the push, it becomes much easier to stop.'],
      },
      {
        id: 'support', label: 'Too little support-hand pressure',
        tryThis: ['High hits usually come from too little support-hand pressure: grip harder with the support hand.'],
      },
      {
        id: 'grip-changed', label: 'Changed grip while shooting',
        tryThis: ['Hits strung from low left to high right usually mean your grip changed as you fired: you pushed on the gun and let the support-hand pressure go.', 'Set your grip before the signal and hold it the same through all four pairs.'],
      },
      {
        id: 'freeze', label: 'Trigger freeze',
        tryThis: ['If the trigger would not reset for the second shot (one split far slower than the rest), your firing hand is usually too tense.', 'Isolate the trigger finger, and make sure the other fingers of your firing hand are not curling.'],
      },
    ],
  },
  // p. 131 (cues and corrections). No target, so no tap target and no time. A note on each rep (user, 2026-12-12): the page gives nothing
  // to score, only "Assess how the sights move" and "Notice how the sights track differently as you adjust your hand pressure".
  'skill-sight-tracking': {
    note: { label: 'Grip and sights', ask: 'What you saw (optional)', placeholder: 'More support hand: the dot came straight back down.' },
    // the cue, then the correction (p. 131), shown above the first rep; the "Did not see the sights move" button was removed (user,
    // 2026-12-12: "Get rid of the did not see sights button"), so its correction now sits here
    noTarget: true,
    before: ['Pay attention to your hands, and notice how the sights move differently as you change your hand pressure.', 'Keep your eyes open. If you are not sure what you just saw, you did not see enough.'],
    faults: [],
  },
  // pp. 85-86 (cues and corrections). "Pushed the gun" as on Practical Accuracy and Doubles.
  'skill-trigger-control-speed': {
    timed: 'Time (seconds, optional)',
    targets: [{ rounds: 1 }],
    unexplained: ['Pay attention to your hands: tension or movement in them tells you why the shot missed where you aimed.'],
    faults: [
      {
        id: 'pushed', label: 'Pushed the gun',
        tryThis: ['Shots pressed low and left (low and right for a left-handed shooter) are the most common miss: hold your hand still.', 'Isolate your trigger finger. Putting more attention on the sights will not help.'],
      },
      {
        id: 'tense', label: 'Tense firing hand',
        tryThis: ['If your firing hand tenses up as you fire, the shot will not land exactly where you aimed. Keep the hand still and move only the trigger finger.'],
      },
      {
        id: 'sympathetic', label: 'Other fingers moved',
        tryThis: ['Other fingers moving along with the trigger finger (sympathetic movement) push the shot off where you aimed.', 'Isolate the trigger finger: only it should move.'],
      },
    ],
  },
  // p. 165-166 (cues and corrections). "Overswing" as on Transition Exit / Entry, "Not target focused" as on every Skill.
  'skill-wide-transitions': {
    hitsOnly: true,
    // p. 166: "Hits patterning in the direction of the transition are often caused by "overdriving" the gun": a target's hits trending
    // to one side get this drill's brakes, not only the relaxed shoulders of the general reading
    hitReadings: { overswing: ['overswing'] },
    targetChoices: targetCountChoices,
    timed: 'Transition time (seconds, optional)',
    unexplained: ['Fast then slow: drive the gun hard from one array to the other and slow it down at the end of the transition, so it stops perfectly still and correctly aimed.'],
    faults: [
      {
        id: 'overswing', label: 'Overswing',
        tryThis: ['Hits that pattern in the direction of the transition usually mean you overdrove the gun.', 'Start braking during the transition, before the gun gets to the target. Relaxing your shoulders helps you not slam the gun into position.'],
      },
      {
        id: 'sight', label: 'Not target focused',
        tryThis: ['You may be watching the sight the whole way through the transition.', 'Actively move your attention off the sight and into the center of the next target you intend to shoot.'],
      },
      // Dragging on / off (user, 2026-12-14: "Would drag on/off make sense as mistakes here?", then "Yes"): copied from Distance
      // Changeup (names, ids, coaching; its "The close targets tempt this most." left out, no close targets here). Not on pp. 165-166:
      // Shot dragged from p. 109, Broke shot early from p. 161.
      {
        id: 'dragged', label: 'Shot dragged',
        tryThis: ['You hit where you look: keep your attention in the center of each target until you are done shooting it.', 'Leave the target only after the last shot on it has broken.'],
      },
      {
        id: 'early', label: 'Broke shot early',
        tryThis: ['Let the gun arrive where you are looking and get an appropriate sight picture before you press.', 'Pressing early drags the hit onto the target, anywhere from between the targets to just outside the A zone.'],
      },
    ],
  },
  // pp. 189-191 (cues, corrections and tips). "Rough stop" and "Not ready to move" are shared with Go / Stop (and Not ready to move with Mounted Movement).
  // Special Challenges (pp. 225-226): every tile a fixed setup scored by hit factor (user, 2026-12-16), with the book's own words on
  // what to watch for (they were Special Challenges' list before it was removed and brought back as tiles)
  ...Object.fromEntries(([
    ['skill-special-table-loaded', threeTargets, tableStarts],
    ['skill-special-table-empty', threeTargets, tableStarts],
    ['skill-special-seated', threeTargets],
    ['skill-special-barrel-lean', leanPaper],
    ['skill-special-low-port', [{ name: 'Left target', rounds: 2, beside: 'right' }, { name: 'Right target', rounds: 2, beside: 'left' }]],
    ['skill-special-in-out', inOutPaper],
    // an awkward position beside a conventional one: its hits are read position by position, as Hitting the Spot's (movementHits.ts), in the
    // same words of p. 225 and p. 226 as the tiles read all together
  ] as Array<[string, SkillTapTarget[], SkillSessionConfig['compareStarts']?]>).map(([id, targets, compareStarts]) => [id, {
    ...specialChallenge, targets, ...(targets.some((target) => target.conventional) ? { hitReadings: { poor: ['predictive', 'under-confirmed'] } } : {}),
    ...(compareStarts ? { compareStarts } : {}), ...(firstShotTiles.includes(id) ? { firstShot: true } : {}),
  }])),

  'skill-unmounted-movement': {
    // a fixed setup scored by hit factor (user, 2026-12-16); the targets as drawn (k_movement.py unmounted)
    hitFactor: true,
    timed: 'Time (seconds)',
    targets: unmountedPaper,
    steel: ['Popper'],
    // no popper: a paper target in its place, one hit, scored as paper (user, 2026-12-16: "in the absence of a steel popper it can be
    // substituted for a paper tuxedo or similar target. For scoring purposes let's give the user the ability to select whether or not
    // they will use the steel"); `targets` and `steel` above stay for sessions saved before the choice
    targetChoiceLabel: 'Popper',
    targetChoices: [
      { name: 'Steel popper', targets: unmountedPaper, steel: ['Popper'] },
      { name: 'Paper in its place', targets: [...unmountedPaper, { name: 'Position 2, paper popper', rounds: 1 }] },
    ],
    // the book's own words, pp. 189-191 (user, 2026-12-15: "list potential mistakes or things to pay attention to as described directly
    // from the book"): the first correction and the tips
    unexplained: [
      'When you move, move as athletically and aggressively as possible. After four or five repetitions, you should be out of breath. This ensures that you are training to maximize your physical potential. If you do training in slow motion expect to overrun positions in real matches when you are shooting "juiced up" from adrenaline.',
      'When practicing the proper movement technique, it is extremely helpful to have a competent training partner that can help spot problems. In the absence of a training partner, use your phone to video your runs. This can help eliminate any doubt in your mind as to what is actually happening.',
    ],
    faults: [
      {
        // p. 189, the first cue
        id: 'sights-late', label: 'Sights not seen on entry',
        tryThis: ['Have your gun up ready to shoot as you enter a shooting position. You should see your sights in your field of view just before you mean to start shooting the first target in your second shooting location. It is not good enough just to have the gun up, you need to be actually seeing the sights. You save time by starting to shoot earlier and you need to see your sights to shoot.'],
      },
      {
        // p. 190, the second correction
        id: 'rough-stop', label: 'Rough stop',
        tryThis: ['Slow down into the shooting position gently. Use soft steps to come to a clean stop so you can start engaging targets when your sights dictate. If you see your sights bouncing around an excessive amount when you are slowing to a stop, you need to fix the issue with your lower body mechanics.'],
      },
      {
        // p. 190, the third correction, and p. 189, the second cue
        id: 'not-ready', label: 'Not ready to move',
        tryThis: ['Stop so you can move again immediately. You need to build the habit of stopping with your feet wide apart, square to the target, knees bent and 50/50 weight distribution.', 'After you finish a repetition of the exercise, you should consciously check to make sure you are standing properly. Remember: Knees bent, wide stance, 50/50 weight distribution, ready to MOVE.'],
      },
    ],
  },

  // pp. 193-194, and the Level 4 pages 287-288. A fixed setup since 2026-12-24, copied from Unmounted Movement: its hits tapped target by
  // target, the time asked, scored by hit factor. p. 194's tip on shooting faster is one of the Tips, as on its page (it was a mistake,
  // "Rushed the shots": the hits can show rushing, so it cannot stand under the ones they do not).
  'skill-mounted-movement': {
    hitFactor: true, moves: 'right', timed: 'Time (seconds)', targets: mountedPaper, steel: ['Popper'],
    // the same popper choice as Unmounted Movement's; the paper in its place stands between position 2's two targets
    targetChoiceLabel: 'Popper',
    targetChoices: [
      { name: 'Steel popper', targets: mountedPaper, steel: ['Popper'] },
      { name: 'Paper in its place', targets: [...mountedPaper.slice(0, 3), { name: 'Position 2, paper popper', rounds: 1 }, ...mountedPaper.slice(3)] },
    ],
    // the two mistakes hits show, each listed only when they do (movementHits.ts)
    hitReadings: { travel: ['sight'], poor: ['off-balance'] },
    // p. 193, the first cue (also the first tip, which leaves the Tips row when this row shows)
    allA: [GUN_UP],
    // the book's own words: p. 193's first two cues, p. 287's fourth, and p. 194's tip
    unexplained: [
      GUN_UP,
      'Focus on blending the positions together rather than moving in between them quickly.',
      'Make sure you remain target focused during the movement.',
      'It is important you do not conflate the idea of blending two positions together by shooting as you move between them with the idea of shooting faster. When learning these skills, many people early in their shooting career naturally want to shoot faster during this exercise. It is important that you DO NOT give in to this temptation. The movement serves the shooting and not the other way around.',
    ],
    // p. 194's Evolution, and the paragraph p. 288 adds, as on Mock Stage Training
    evolution: [
      'Run this exercise with movement in any direction. It is a quite common situation at matches where you will be keeping the gun in action and engaging targets while you move only a couple steps. It is important that you feel comfortable and secure in all possible scenarios.',
      'Be sure to vary the target difficulty, especially on the targets you are engaging during the movement. Easier, low risk targets will lend themselves to more aggressive movement. Tougher targets will make movement during engagement more difficult. Work all these potential scenarios.',
      'You should occasionally set up the targets to be more difficult than you find reasonable. This will allow you to assess your limits and perhaps realize that you have expanded them somewhat.',
    ],
    faults: [
      {
        // p. 288, the second correction
        id: 'sight', label: 'Not target focused',
        tryThis: ['If you have shots trending in the direction of your movement, you should be suspicious that you are not shooting target focused. When you move, you will tend to drag shots off the target if you stare at the front sight or the dot. Ensure this is not the case by frequently thinking about what your vision is doing while you assess your repetitions.'],
      },
      {
        // p. 193, the correction
        id: 'off-balance', label: 'Poor hits while off balance',
        tryThis: ['If the target or targets that you are engaging while your weight is off balance have poor hits, remember that your ability to shoot using predictive fire is going to be hampered. When you are off balance, moving, or the circumstances are in any way more challenging than normal, switch away from predictive shooting to reactive shooting. Make sure you are seeing your sights recover between shots. As you gain more and more stability (as your movement completes) you can switch to predictive shooting.'],
      },
      {
        // p. 193, the third cue
        id: 'not-ready', label: 'Not ready to move',
        tryThis: ['Make sure that you finish the exercise in a proper stance. You should be set up wide, low and 50/50 weight distribution if possible.'],
      },
    ],
  },
  // pp. 195-196, and the Level 4 pages 291-292. A fixed setup since 2026-12-24, copied from Mounted Movement: its hits tapped target by
  // target, the time asked, scored by hit factor. These pages say nothing of hits trending the way you move, so there is no `moves`.
  // p. 195's second cue is one of the Tips (it was a mistake, "Over-confirmed": all A hits name none, user, 2026-12-23).
  'skill-hitting-the-spot': {
    hitFactor: true, timed: 'Time (seconds)', targets: spotPaper, steel: ['Popper'],
    // the same popper choice as Mounted Movement's; the paper in its place stands between position 2's left and middle targets
    targetChoiceLabel: 'Popper',
    targetChoices: [
      { name: 'Steel popper', targets: spotPaper, steel: ['Popper'] },
      { name: 'Paper in its place', targets: [...spotPaper.slice(0, 2), { name: 'Position 2, paper popper', rounds: 1 }, ...spotPaper.slice(2)] },
    ],
    // p. 196's correction is about position 2, the targets seen through the opening: listed only when their hits are poor (movementHits.ts)
    hitReadings: { poor: ['lean'] },
    // p. 292, the third cue (also a tip, which leaves the Tips row when this row shows)
    allA: [BLEND],
    // the book's own words: p. 195's second cue, p. 292's third, and p. 196's tip ("the group" there is a misprint for the ground)
    unexplained: [
      'When it comes to shooting, the best practice is to react to what you are seeing. You will be off balance or unstable as you work through position 2. If your sights look good, start shooting. It is common on this drill for people to be far too conservative as it relates to what the sights need to look like.',
      BLEND,
      'The most important thing you need to bear in mind for this drill is, it requires you to have a plan. You need to take the drill seriously. Walk it through just like you would in a match. Find "markers" (spots on the vision barrier or the ground) that help you find your shooting position. You must have a specific strategy to locate the exact, correct shooting locations when you move to position 2. Do not neglect this step.',
    ],
    // p. 196's Evolution
    evolution: [
      'The main variable you can focus on to change things up is the opening in position 2. By altering the width of the opening and the distance of that opening from the fault line you can make life for yourself extremely easy or very difficult. As you improve, do not be shy about making this drill very tough.',
      'You should also alter your path through position 2. You can work the position left to right or right to left and that will usually make things change quite a bit.',
      'Do not be shy about stipulating a "goofy" order of target engagement. Goofy orders are orders that make no sense for a match. For example, shooting the center target in position 2 then the left and then finally the right target would add challenge. This makes for good training even if you would not do it in a match.',
    ],
    faults: [
      {
        // p. 196, the correction
        id: 'lean', label: 'Leaned instead of stepping',
        tryThis: ['If you find yourself excessively off balance or unstable, the likely cause is that you are making yourself lean a little bit to see a target as opposed to moving the extra half step so you can stand comfortably and engage it. This problem is common. Move an extra little bit to make the shooting easier.'],
      },
      {
        // p. 195, the first cue
        id: 'narrow', label: 'Stance too tall or narrow',
        tryThis: ['When it comes to moving through this drill, the most important thing you can do is to get your stance nice and wide. If you set the drill up properly, you will need to make a few small position changes when working through position 2 of the drill. If you are standing tall with your feet close together, the difficulty of this will be magnified quickly. Get low, get wide and be ready to move.'],
      },
    ],
  },
  // pp. 197-198, and the Level 4 pages 295-296. A fixed setup since 2026-12-24, copied from Mounted Movement: its hits tapped target by
  // target, the time asked, scored by hit factor (p. 296: "you can calculate hit factors over a number of runs"). As p. 198's correction
  // picture shows it, only the hits fired on the move trend, so the two positions' targets are what they are compared with (movementHits.ts).
  'skill-shooting-on-move': {
    hitFactor: true, moves: 'right', timed: 'Time (seconds)', targets: onMovePaper,
    // p. 198's two corrections, each listed only when the hits show it
    hitReadings: { travel: ['sight'], poor: ['rushed'] },
    // the paragraph p. 296 adds (also part of "As you improve", which leaves it out when this row shows)
    allA: [MOVE_SPEED],
    // the book's own words: p. 197's first two cues and p. 198's tip
    unexplained: [
      'When there is movement involved, be it you are moving or the target moving, it is necessary to shoot with your vision focused on the target. This is the most missed element of shooting on the move and it cannot be repeated often enough. If you shoot focused on your front sight or dot, you will tend to "drag" hits in the same direction that you are moving. When you are focused on the sights, it becomes exceedingly difficult to "track" the target. When there is movement involved, you do need to continually adjust your aim. This adjustment happens nearly automatically when you focus on the target.',
      'When you are shooting on the move, disregard what you think you know in terms of predictive shooting. Your ability to predict how the gun is going to track is greatly diminished when you add in the movement element. Switch to reactive shooting and you will see your results improve. Do NOT rush your shooting. You are saving time by shooting as you move so it is not necessary to shoot at maximum possible pace.',
      "Moving through the drill while holding a half full water bottle upside-down at arm's length like you would hold your pistol can show you a lot about how your movement affects your sights. Notice how the water in the bottle moves as you experiment. Try setting your feet down more gently as you move and try taking shorter steps. Your sights are moving in the same way the water does.",
    ],
    // p. 198's Evolution, and the paragraph p. 296 adds
    evolution: [
      'The main variable you should play around with on this exercise is the target difficulty/distance. Understanding what your abilities and limitations are is going to help you get an accurate "gut feeling" for what precisely you can get away with as it relates to shooting while you move. Do not be shy about putting no-shoots up to test yourself. Try setting the targets at very close range and see how aggressively you can move and still get acceptable hits. Experimentation is important.',
      MOVE_SPEED,
    ],
    faults: [
      {
        // p. 198, the first correction
        id: 'sight', label: 'Not target focused',
        tryThis: ['If you shoot focused on your sights, you will have hits trending in the direction you are travelling. It is imperative you shoot target focused.'],
      },
      {
        // p. 198, the second correction
        id: 'rushed', label: 'Rushed the shots',
        tryThis: ['Shoot reacting to your sights for each shot. Try to stay away from predictive shooting. If you are feeling rushed and shooting wildly, you will struggle. React to what you are seeing for each shot and the results will be excellent.'],
      },
      {
        // p. 198, the third cue
        id: 'bouncing', label: 'Sights bouncing around',
        tryThis: ['Bend your knees and get down nice and low. You are going to want to use your lower body to maintain stability. If you see your sights bouncing around an unacceptable amount, you will fix that with lower body mechanics.'],
      },
    ],
  },
  // pp. 205-207, and the Level 4 pages 307-309. A fixed setup since 2026-12-24, copied from Hitting the Spot: its hits tapped target by
  // target, the time asked, scored by hit factor (p. 207's tracker records Drill Time and Hit Factor). These pages say nothing of hits
  // trending the way you move, so there is no `moves`. "Rough stop" and "Not ready to move" as on Unmounted Movement.
  'skill-go-stop': {
    hitFactor: true, timed: 'Time (seconds)', targets: goStopPaper,
    // p. 206's second correction, listed only when the hits show it (movementHits.ts)
    hitReadings: { poor: ['under-confirmed'] },
    // p. 205, the first cue (also a tip, which leaves the Tips row when this row shows)
    allA: [SMOKER],
    // the book's own words: p. 205's first cue, and the tips on pp. 206 and 309 (p. 207 leaves out "one")
    unexplained: [
      SMOKER,
      'This drill is very physically demanding. If you are doing it properly, it will take substantial amounts of time to shoot the drill, physically recover and shoot the drill again. It is wise to set up a second drill alongside this one to avoid extended downtime and prolong the training session.',
      'This drill is a good one to use video on. The assessment of your movement style is virtually impossible to do without seeing it from a third person point of view. If you do not have a training partner watching you, be sure to check what is going on by using video.',
    ],
    // the Evolution of pp. 206 and 308; p. 308 adds the lines on false steps
    evolution: [
      'Try this drill with targets of different difficulty and risk levels. Close ranged targets will place the emphasis for this drill on fast changes of direction. More difficult targets will punish you for not stopping correctly and getting to stability to shoot accurately. Work on the whole spectrum of possibilities.',
      'Vary the direction of your movement. This drill can be run laterally, up range/downrange, or diagonally. As you improve, test out the less common movement directions to learn more. On the more difficult movement directions, make sure that you do not have "false" steps into, or out of position. These are steps that do not move you in the direction you are trying to go, but just reorient your body.',
    ],
    faults: [
      {
        // p. 206, the first correction
        id: 'rough-stop', label: 'Rough stop',
        tryThis: ['If you feel like you are stopping rough into a shooting position, you want to take short steps as you approach the next position to help you decelerate. If you attempt to stop in the space of a single step, you will likely be unable to control your body and get it stopped properly.'],
      },
      {
        // p. 205, the second cue, and p. 206, the third
        id: 'not-ready', label: 'Not ready to move',
        tryThis: [
          'Do your best to get your stance set up nice and wide. You want to have the ability to efficiently move to the next shooting position when you get done shooting.',
          'Make sure you do not have extraneous steps or movement when you exit a shooting position. This means taking small steps to change your stance, coiling your body up like a spring, or drop stepping should not occur when you are trying to move. You should stop and stabilize in position already "pre-loaded" and ready to move.',
        ],
      },
      {
        // p. 206, the second correction
        id: 'under-confirmed', label: 'Under-confirmed',
        tryThis: ['If you have widely scattered hits on the target you are engaging, make sure that you are waiting to get an appropriate sight picture on the targets.'],
      },
    ],
  },
  // pp. 303-305 (Level 4). A fixed setup since 2026-12-25, copied from Shooting on the Move: its hits tapped target by target, the time asked,
  // scored by hit factor (p. 305's tracker records Drill Time and Hit Factor). As p. 304's correction picture shows it, only the hits fired at
  // position 2, on the move, trend, so positions 1 and 3's targets are what they are compared with (movementHits.ts).
  'skill-soft-stops': {
    hitFactor: true, moves: 'right', timed: 'Time (seconds)', targets: softStopsPaper,
    // p. 304's two corrections, each listed only when the hits show it
    hitReadings: { travel: ['sight'], poor: ['rushed'] },
    // p. 304's Evolution (also "As you improve", which leaves the page when this row shows)
    allA: [EXPERIMENT],
    // the book's own words: p. 303's first cue (without "Firstly,"), and the tips of pp. 304-305 (p. 304 prints "in particular. most people")
    unexplained: [
      'As always when shooting on the move, make sure you are shooting target focused in position 2. Getting tunnel vision and focusing on your sights instead of the target will tend to induce dragging the hits off the target in the same direction that you are travelling. If you are having this issue, remember the solution is to switch to target focus.',
      'When learning proper movement technique, it is extremely helpful to have a competent training partner that can help spot problems. When it comes to movement training in particular, most people simply do not have awareness of what each part of their body is doing. The shooting mechanics layered on top of the movement and the time pressure is just too much to keep track of. Your training partner can help cut through that and inform you about what your body is actually doing.',
      'In the absence of a training partner, use your phone to video your runs. This can help eliminate any doubt in your mind as to what is actually happening.',
    ],
    evolution: [EXPERIMENT],
    faults: [
      {
        // p. 304, the first correction
        id: 'sight', label: 'Not target focused',
        tryThis: ['If you shoot sight focused, you will have hits trending in the direction you are travelling. It is imperative you shoot target focused.'],
      },
      {
        // p. 304, the second correction
        id: 'rushed', label: 'Rushed the shots',
        tryThis: ['Shoot reacting to your sights for each shot. Try to stay away from predictive shooting. If you are feeling rushed and shooting wildly you will struggle. React to what you are seeing for each shot and the results will be excellent.'],
      },
      {
        // pp. 303-304, "the second and more important cue"; the name is our reading of it and of the purpose ("without fully stopping")
        id: 'full-stop', label: 'Stopped fully at position 2',
        tryThis: ['Have your feet stop momentarily but have your body continue moving. This might sound a bit strange, but it is a good technique for a soft stop. If your center of gravity (indicated by your shoulders if you video yourself) keeps moving, you will be saving time. Simply stopping your feet in place for a moment and allowing yourself to continue moving will feel strange at first. It will feel like you are falling through the position. However, it will allow you to shoot very accurately and save time while you do it.'],
      },
    ],
  },
  // pp. 115-116, the Level 3 pages 183-184 and the Level 4 pages 277-278. A fixed setup since 2026-12-24, copied from Go / Stop: its hits tapped
  // target by target, the time asked, scored by hit factor (p. 184's tracker records Drill Time and Hit Factor).
  'skill-moving-targets': {
    hitFactor: true, timed: 'Time (seconds)', targets: moverPaper(true), steel: ['Popper'],
    // the order, asked with the Popper choice's drop-down (Unmounted Movement), and compared as the Confirmation Drill's levels are ("By
    // varying the order of the targets you engage in your scenario you will better understand sequencing"); the first is the cue's own:
    // activate the mover, shoot something else, then the mover. The popper has to fall to start the mover, so no paper in its place
    targetChoiceLabel: 'Target order', compareParts: 'Order',
    targetChoices: [
      { name: 'Popper, paper, mover', targets: moverPaper(true), steel: ['Popper'] },
      { name: 'Popper, mover, paper', targets: moverPaper(true), steel: ['Popper'] },
      { name: 'Paper, popper, mover', targets: moverPaper(false), steel: ['Popper'] },
    ],
    // the three mistakes hits show, each listed only when they do (movementHits.ts)
    hitReadings: { poor: ['spot'], low: ['swinger-low'], distracted: ['distracted'] },
    allA: [SEQUENCE],
    // the book's own words: the two cues of pp. 183 and 277
    unexplained: [SEQUENCE, TRACK],
    // p. 278's Evolution (without its "at this level"), which takes in the one line of pp. 116 and 184
    evolution: ['Make sure you set up and test yourself against any type of moving target you can find. Your goal is to make sure there is nothing you run into in a match that you are not prepared for. Scour the internet for footage of matches. Find interesting/challenging bits of moving targets online and set it up and test it.'],
    faults: [
      // p. 115, the cue
      { id: 'spot', label: 'Did not track the spot', tryThis: [TRACK] },
      {
        // p. 115, the correction (the page prints "for the target be hit low"): about swinging targets, so other movers' low hits are poor
        // ones, with the cue's words
        id: 'swinger-low', label: 'Eyes drifted low', movers: ['Swinger'],
        tryThis: ['It is extremely common on swinging targets for the target to be hit low. The low part of the swinger will attract your vision because it moves slower. Remember, you hit where you look. Make sure you lock your vision on the part of the target you want to hit.'],
      },
      {
        // p. 184, the first correction, up to its last sentence
        id: 'distracted', label: 'Distracted by the mover',
        tryThis: ['If you notice the activated target moving while engaging your sequence, it can sometimes pull your vision off the target you are engaging. Be on guard for this distraction as you work through your sequence. You need to get used to seeing things happen out of the corner of your eye while you shoot a target sequence, it will commonly happen in matches.'],
      },
      {
        // and its last sentence, which hits cannot show
        id: 'order', label: 'Left the planned order',
        tryThis: ['Train yourself to stick to the order you visualized, and do not deviate from it regardless of what you see while shooting the sequence.'],
      },
    ],
  },
  // pp. 81-83 (cue, corrections and tips). "Pushed the gun" as on Practical Accuracy, Doubles and Trigger Control at Speed.
  'skill-group-shooting': {
    targets: [{ rounds: 5 }],
    // the wrong-spot tip moved to its own mistake (Eric, 2026-12-12), so it no longer shows here
    unexplained: ['Focus on the feel of your firing hand rather than on how the sights look; it usually gives better groups.'],
    faults: [
      {
        id: 'pushed', label: 'Pushed the gun',
        tryThis: ['Hits low and left (low and right for a left-handed shooter) are the classic sign of pushing down into the recoil you expect.', 'Hold your firing hand still while you press the trigger straight.'],
      },
      {
        // label renamed from 'Pressed all at once' (Eric, 2026-12-12); id kept so saved sessions still match
        id: 'all-at-once', label: 'Jerked the trigger',
        tryThis: ['Pressing the whole trigger the moment the sights look right often moves them off the target. It usually comes with pushing down into the recoil.', 'Press slowly and continually until the shot breaks, adding pressure in one smooth motion. Accept a little wobble in the sight picture.'],
      },
      {
        // pp. 82, 144: a small group in the wrong spot (added as a mistake at Eric's request, 2026-12-12)
        id: 'wrong-spot', label: 'Group in the wrong spot',
        tryThis: ['A small group in the wrong spot may mean your sights need adjusting.', 'If you are not sure whether it is you or the sights, have a friend shoot your gun to confirm the zero.'],
      },
      {
        // added at Eric's request (2026-12-12); not on pp. 81-83 or 143-144. Same name and id as Go / Stop's, in our own words of p. 206 (one target here)
        id: 'under-confirmed', label: 'Under-confirmed',
        tryThis: ['Widely scattered hits mean you shot before you had an acceptable sight picture.', 'Make sure you wait for the sight picture you need before each shot.'],
      },
    ],
  },
  // pp. 95-96 (cue, correction and tips). "Pushed the gun" and "Rushed the shots" as on the other Skills.
  'skill-single-handed': {
    variants: [{ name: 'Strong hand', timed: 'Time (seconds, optional)' }, { name: 'Weak hand', timed: 'Time (seconds, optional)' }],
    unexplained: ['Pay attention to your firing hand all through the drill.', 'Do lots of one-handed dry-fire repetitions, above all with a dot sight: your weak hand needs its own index to bring the sight exactly where it must be.'],
    faults: [
      {
        id: 'pushed', label: 'Pushed the gun',
        tryThis: ['Shots low and left with the right hand (low and right with the left hand) are very common, especially as you speed up: you are pushing down on the gun as you press the trigger.', 'This is the main mistake to get rid of. Pay attention to your firing hand all through the drill.'],
      },
      {
        id: 'rushed', label: 'Rushed the shots',
        tryThis: ['Aiming with one hand feels slow. Keep the discipline to aim and press the trigger properly, however long it feels like it is taking.'],
      },
      {
        id: 'tilted', label: 'Tilted the gun',
        // the second line from the Level 3 tips (p. 158), which allow a cant
        tryThis: ['Hold the gun upright when you can. Tilting it sideways (canting) shifts where the shots land, especially at longer distances.', 'Some shooters tilt the gun on purpose so the sight lines up with their dominant eye. That is fine; just learn where it hits at distance.'],
      },
    ],
  },
  // pp. 125-127 (cue, correction and tips). The drill builds no technique, so it has no mistakes to log (user, 2026-12-13: "Make the
  // changes", replacing the one mistake "Did not use the intended confirmation"); the cue comes before the first rep instead, and
  // the results compare the levels (SkillFaultTrend)
  'skill-confirmation': {
    repsNote: 'For example, 10 reps of each confirmation level.',
    compareParts: 'Level',
    variants: [1, 2, 3].map((n) => ({ name: `Confirmation ${n}`, timed: 'Time (seconds, optional)', targets: [{ rounds: 1 }] })),
    before: ['Make sure you use the confirmation you intend to. You are collecting good data, not chasing a good hit.', 'If a shot did not use it, undo that rep and fire it again.'],
    unexplained: ['Higher levels take longer, but the hits are much cleaner.'],
    faults: [],
  },
  // pp. 101-102 and 167-168 (cue and corrections); eyes only, so no time and no targets to tap (user, 2026-12-06)
  'skill-spot-to-spot': {
    unexplained: ['Look at the exact spot where you want to hit.', 'Do this regularly, on the training range and in matches: it helps you memorize the exact spots you need to pay attention to.'],
    faults: [
      {
        id: 'color', label: 'Looked at the color, not a spot',
        tryThis: ['Find a specific spot on the target; do not settle for the brown blob or the shape of the target.', 'Look exactly where you want to hit.'],
      },
      {
        id: 'sweep', label: 'Swept the gaze through the target',
        tryThis: ['Do not "sweep" or "drag" your eyes through the target. Find a spot and aim.'],
      },
      // Gun movement (user, 2026-12-14): copied from Transition Exit / Entry (names, ids, coaching; none of it needs hits)
      {
        id: 'overswing', label: 'Overswing',
        tryThis: ['Look exactly where you want the gun to stop, and let it go there smoothly.', 'Be extremely critical of any extra movement you see.', 'Relax your back and shoulders: tension pushes the gun past the spot.'],
      },
      {
        id: 'underswing', label: 'Underswing',
        tryThis: ['Look exactly where you want the gun to go before it moves; your vision drives everything.', 'Let the gun travel all the way to that spot instead of stopping short and correcting.'],
      },
      {
        id: 'sight', label: 'Not target focused',
        tryThis: ['Focus on the target while you transition, never the sight: get your vision out to the target.', 'A very bright fiber or dot makes this hard; turn it down.'],
      },
      {
        id: 'tense', label: 'Tense shoulders',
        tryThis: ['Relax your back and shoulders as much as you can; it makes the transitions more exact.'],
      },
    ],
  },
  // pp. 215-216: the book says the drill builds or corrects no technique; the mistakes are its instructions (do not push the gun back
  // down) and its tip (people overcorrect the recoil) (user, 2026-12-06)
  // Only Measure taps its hits (user, 2026-12-22: "take tap hits out of the Return portion"): p. 215 ties "The distance between the two
  // shots is the information you are looking for" to Measure alone; Return only asks to return the muzzle and speed up, so its reps are
  // not
  // read. Return is one notes box for the session (user, 2026-12-22: "provide a notes section that prompts the user to annotate any
  // observations and times associated with the exercise"); `timed` stays only for Return sessions saved rep by rep before that
  'skill-measurement-drill': {
    shotOrder: true,
    variants: [{ name: 'Measure', targets: [{ rounds: 2 }] }, { name: 'Return', timed: 'Time between shots (seconds, optional)', notes: {
      label: 'Observations and times', prompt: 'What changed as you sped up? Add your distance, and your splits (times between shots) if you have them.',
      placeholder: 'e.g. 5 yards: fist-sized group, splits varied from 0.18 to 0.25 s.',
      before: ['As you shoot faster, the main problem is the urge to overcorrect or overcontrol the recoil.', 'Return the gun with as little force as it needs: the muzzle only rises a little.'],
    } }],
    unexplained: ['This drill builds no technique: your only job is to learn how much energy it takes to return the pistol to the point of aim after a shot.', 'The muzzle should only rise a little. You do not need much muscle or effort to bring the pistol down out of recoil.'],
    faults: [
      {
        id: 'pushed-down', label: 'Pushed the gun back down', variants: ['Measure'],
        tryThis: ['Do not push the gun back down after the first shot, and do not re-aim: fire the second shot where the gun recoiled to.', 'The distance between the two hits is the information you are looking for.'],
      },
      {
        id: 'overcorrected', label: 'Overcorrected the recoil', variants: ['Return'],
        tryThis: ['As you shoot faster, the main problem is the urge to overcorrect or overcontrol the recoil.', 'Return the gun with as little force as it needs: the muzzle only rises a little.'],
      },
    ],
  },
  // pp. 185-186 (cues, corrections and tips). "Not target focused" and "Not ready to move" as on Shooting on the Move and the
  // movement Skills (user, 2026-12-06)
  'skill-bar-hop': {
    timed: 'Time (seconds, optional)',
    targets: [{ name: 'Left target', rounds: 4 }, { name: 'Right target', rounds: 4 }],
    unexplained: ['Use video: your movement style is almost impossible to assess without seeing it from a third-person view. If no training partner is watching, record yourself.', 'Keep the gun up and ready, and always look to engage the next target.'],
    faults: [
      {
        id: 'robotic', label: 'Shoot-move-shoot',
        tryThis: ['If you are robotic and not fluidly engaging the targets on each side of the stick, think of shooting the targets continuously instead of shoot-move-shoot.', 'The stick only makes you move: blend the two shooting positions together.'],
      },
      {
        id: 'stance', label: 'Off balance or narrow stance',
        tryThis: ['Start and finish in a proper shooting stance; do not accept an off-balance or narrow stance, especially at the finish.', 'Get your stance wide so you do not have to drop step to move. Keep extra or false steps to a minimum.'],
      },
      {
        id: 'sight', label: 'Not target focused',
        tryThis: ['Hits trending in the direction you are moving mean you were focused on your sights.', 'Look at the spot on the target exactly where you want to hit.'],
      },
      {
        id: 'not-ready', label: 'Not ready to move',
        tryThis: ['Be ready to move again when you finish a rep. It does not show on the timer, but not learning the habit will hurt you in competition.'],
      },
    ],
  },
  // pp. 121-122 and 209-210 (cues, corrections, Evolution and tips). "Over-confirmed" and "Under-confirmed" as on the other Skills (user,
  // 2026-12-06). Page 210's Evolution was left out, as on every Skill, until the user asked for it (2026-12-24)
  'skill-mock-stage': {
    unlogged: true,
    unexplained: [
      'Shoot your mock stage just like a match stage: do not focus on training cues during the run.',
      // p. 210: "The main reason to do full stage training is to observe your abilities. You should take this as an opportunity to test your
      // shooting under a variety of circumstances. You want to make sure that you spot weak points in technique or mindset ..."
      'The main reason to do mock stages is to observe your abilities: test your shooting under a variety of circumstances, and spot weak points in technique or mindset so you can train them.',
      // pp. 122 and 210: "The way you shoot, your style, your inclinations, and your habits are what you are assessing when doing this
      // exercise. You are not trying to accomplish anything specific by doing this training."
      'You are assessing the way you shoot: your style, your inclinations and your habits. You are not trying to accomplish anything specific.',
      'Look at the big picture: what mistakes do you make repeatedly, what exercises would fix them, and are you confident you can perform on a random set of competition stages?',
    ],
    // p. 210: "Eventually, you should be able to change the order of targets/positions every single run and be able to hold a good
    // performance. Once you can pick an order, visualize it and then execute it without hesitation, you are in excellent shape. You should
    // alternate start positions and shooting style (one handed, kneeling, prone, etc.)."
    evolution: [
      'Work toward holding a good performance with a new order of targets and positions every run. Once you can pick an order, visualize it and shoot it without hesitation, you are in excellent shape.',
      'Alternate your start position and your shooting style: one-handed, kneeling, prone and so on.',
      // p. 312 (the same training at Level 4): "Alternate between pushing for an aggressive time, shooting your "match" mode and shooting a
      // safer style."
      'Alternate your pace: push for an aggressive time, shoot your match pace, then shoot a safer style.',
    ],
    faults: [
      {
        id: 'hesitated', label: 'Hesitated or forgot the plan',
        tryThis: ['Visualize the entire stage. When you can see a first-person "GoPro" video of your run without needing to think the stage through, you are ready to shoot it.', 'Do frequent walk-throughs, just as you would in competition.'],
      },
      {
        id: 'over-confirmed', label: 'Over-confirmed',
        tryThis: ['Be on guard for undisciplined shooting: apply the correct aiming scheme for each target and do not confirm more than it needs.'],
      },
      {
        id: 'under-confirmed', label: 'Under-confirmed',
        tryThis: ['Be on guard for undisciplined shooting: apply the correct aiming scheme for each target and wait for the sight picture it needs.'],
      },
    ],
  },
  // pp. 97-99 and 159-164 (cues, corrections and tips). Shared names: Not target focused, Shot dragged, Broke shot early, Overswing,
  // Over-confirmed, Under-confirmed (user, 2026-12-06)
  'skill-target-transitions': {
    hitsOnly: true,
    targetChoices: targetCountChoices,
    timed: 'Time (seconds, optional)',
    // "Lead with your eyes" left to Not target focused (user, 2026-12-14: redundancy rule)
    unexplained: ['Do not muscle the gun around: muscling it makes the sights stop imprecisely.', 'Get in the habit of recalling what you saw as you shot: once you can recall flashes of your sight pictures, the hits are no longer a mystery.'],
    faults: [
      {
        id: 'sight', label: 'Not target focused',
        tryThis: ['If the gun is not moving quickly or precisely to your aim point, make sure you are leading with your eyes.', 'Look exactly where you want to hit: not at a big brown target, but at an exact spot to move the gun to.'],
      },
      {
        id: 'dragged', label: 'Shot dragged',
        tryThis: ['Keep your eyes on the target until you are done shooting it, however easy it looks: your gun follows your eyes, and leaving early drags the hits off it.'], // p. 160, one line (redundancy rule)
      },
      {
        id: 'early', label: 'Broke shot early',
        tryThis: ['Pressing before the gun gets to the aim point drags the hit onto the target: anything from a shot between the targets to an edge D, a C or a hit on the A\u00A0zone line.', 'It often comes from attacking a target very fast. See your sights show up on the new target before you fire.'],
      },
      {
        id: 'vertical', label: 'Missed the vertical change',
        tryThis: ['Watch the vertical changes in an array: moving the gun straight left or right after a target can give high or low hits.'], // p. 162; the exact-spot line is Not target focused's (redundancy rule)
      },
      {
        id: 'overswing', label: 'Overswing',
        tryThis: ['If you overswing or overdrive the gun, relax your shoulders. A telltale sign is feeling very tense as you transition; your shoulders should be no more raised or tense than when you stand normally.', 'Commonly the hits all trend to one side of the target.'],
      },
      {
        id: 'under-confirmed', label: 'Under-confirmed',
        tryThis: ['Hits widely scattered on a target with no real pattern: select a more precise aiming scheme.'],
      },
      {
        id: 'over-confirmed', label: 'Over-confirmed',
        tryThis: ['Do not over-aim or over-confirm on close, open targets: shoot as soon as you see the gun is on target.', 'Ask yourself, "Could I have been shooting sooner?"'],
      },
    ],
  },
  // pp. 181-182 (cues and corrections): "This drill will bring out the worst in your transitions" (user, 2026-12-06)
  'skill-designated-target': {
    hitsOnly: true,
    // as many targets as the shooter says (user, 2026-12-15), 3 to 6 (p. 181: minimum three, five recommended, more is excessive):
    // the designated target is shot first, between every other target and last, so n times; two rounds per engagement (our reading
    // of the example 3 1 3 2 3 RELOAD 4 3 5 3 with 10-round magazines: 18 rounds for five targets)
    targetChoices: [3, 4, 5, 6].map((n) => ({ name: `${n} targets`, targets: [{ name: 'Designated target', rounds: 2 * n }, ...Array.from({ length: n - 1 }, (_, i) => ({ name: `Other target ${i + 1}`, rounds: 2 }))] })),
    // p. 182's corrections: "You may have drag on/drag off issues. You might have difficulty locating the center of the target visually
    // due to the visual confusion of crossing targets you are not engaging right away. You may have issues over confirming or under
    // confirming sight pictures." High or low hits read as not finding the center (our reading: the drill's array can be any shape)
    hitReadings: { dragged: ['dragged', 'early'], overswing: ['overswing'], vertical: ['center'], 'under-confirmed': ['under-confirmed'], 'all-a': ['over-confirmed'] },
    timed: 'Time (seconds, optional)',
    // shoulders and head lines left to Overswing and Tunnel vision (redundancy rule, 2026-12-14)
    unexplained: ['This drill brings out the worst in your transitions, and anything can happen: look at your hits to see which mistake it was.'],
    faults: [
      {
        id: 'overswing', label: 'Overswing',
        tryThis: ['Relax your shoulders. This drill swings the gun all over the place; tense shoulders make you slow and inefficient from overswinging.'],
      },
      {
        id: 'tunnel', label: 'Tunnel vision on the sights',
        tryThis: ['Do not "tunnel in" on the front sight or dot. When the shooting looks difficult, people react with tunnel vision and nothing good happens.', 'Allow your head to come off the gun to find the next target.'],
      },
      {
        id: 'dragged', label: 'Shot dragged',
        tryThis: ['Keep your eyes on a target until you are done shooting it; leaving it early drags the hits off it.'],
      },
      {
        id: 'early', label: 'Broke shot early',
        tryThis: ['See your sights arrive on the new target before you fire; pressing on the way in drags the hit onto the target.'],
      },
      {
        id: 'center', label: 'Could not find the center',
        tryThis: ['Crossing targets you are not shooting yet makes it hard to find the center of the next one. Look for the exact spot you want to hit before the gun gets there.'],
      },
      {
        id: 'over-confirmed', label: 'Over-confirmed',
        tryThis: ['Confirm only as much as each target needs; the complexity tempts you to over-confirm.'],
      },
      {
        id: 'under-confirmed', label: 'Under-confirmed',
        tryThis: ['Wait for the sight picture each target needs; the complexity tempts you to rush some shots.'],
      },
    ],
  },
  // pp. 221-223 (cues, corrections and tips) (user, 2026-12-06)
  'skill-rhythm-drill': {
    rhythm: true,
    // an El Prez array (p. 221): three targets; 2 rounds on each is ours (the book prints no round count). Hits read for transitions,
    // like Target Transitions, once the call was removed from every Skill (user, 2026-12-15): a dragged shot shows in the hits (p. 222)
    hitsOnly: true,
    targets: [1, 2, 3].map((n) => ({ name: `Target ${n}`, rounds: 2 })),
    timed: 'Target split (seconds)',
    // its own pages (user, 2026-12-16: "make sure the coaching being given is applicable to the skill being trained"): hits pulled to
    // the side are drag on / drag off (p. 222: "mentally leave a target before you are done shooting it, or ... be too slow getting the
    // gun to the next target"); hits clustered off the middle of a target are the wrong spot (p. 222), not an overswing or a missed
    // vertical change (the El Prez array has none, p. 221); confirming is not allowed (p. 222), so scattered hits and all A hits read
    // as past or short of the breaking point (p. 221; our reading)
    hitReadings: { dragged: ['dragged', 'late'], clustered: ['wrong-spot'], 'under-confirmed': ['breaking-point'], 'all-a': ['speed-up'] },
    // p. 222's cue "Look exactly where you want to hit ... loose and relaxed" left to Looked at the wrong spot and Tense shoulders
    // (redundancy rule, 2026-12-15)
    unexplained: ['Do not speed up your draw with the rhythm: the draw is not part of this drill, so let it be what it naturally is and start with a good grip.'],
    faults: [
      {
        id: 'dragged', label: 'Shot dragged',
        tryThis: ['Leaving a target mentally before you are done shooting it is natural here, above all at .18 to .20 splits. Keep your vision under control.'],
      },
      {
        id: 'late', label: 'Gun late to the next target',
        tryThis: ['Your job is to get your eyes exactly where they need to be and bring the gun to the next target precisely, in time for the next shot.'],
      },
      {
        id: 'broke-rhythm', label: 'Broke the rhythm',
        tryThis: ['Shoot the rhythm you chose no matter what: waiting for visual confirmation is not allowed. At speed you will press without visual confirmation; that is a normal part of the drill.'],
      },
      {
        id: 'wrong-spot', label: 'Looked at the wrong spot',
        tryThis: ['Hits clustered outside the A\u00A0zone mean you looked at the wrong spot on the target.', 'Get your vision to the exact center of the target: the gun goes where you look, as if on autopilot.'],
      },
      {
        id: 'tense', label: 'Tense shoulders',
        tryThis: ['Relax. As you speed up, tension creeps into your firing hand, shoulders and arms; let it go and you may be shocked how quickly the gun transitions.'],
      },
      // read from the hits only (hitReadings), never listed in What to watch for: p. 221, "Keep speeding up the rhythm until you find
      // your breaking point. Eventually you will be unable to hold things together at the rhythm you are shooting. Back off just a
      // little bit from that point and you will have found a good 'training zone' to stick in"; p. 222, "If you are shooting at your
      // maximum pace and still unable to break your technique, you can simply widen out the setup of the targets"
      {
        id: 'breaking-point', label: 'Past your breaking point',
        tryThis: ['You can no longer hold things together at this rhythm. Back off just a little, and you will have found a good training zone to stick in.'],
      },
      {
        id: 'speed-up', label: 'Not at your breaking point yet',
        tryThis: ['Keep speeding up the rhythm until you find it.', 'If you are at your maximum pace and still cannot break your technique, widen out the targets: that will push you to the edge.'],
      },
    ],
  },
  // pp. 117-119. A fixed setup since 2026-12-25, copied from Unmounted Movement: its hits tapped target by target, the time asked, scored by
  // hit factor (p. 119's tracker records Drill Time and Hit Factor). These pages say nothing of hits, so none of the mistakes is read from
  // them. The mistakes in the pages' order (p. 118: safety first, "After you are certain you are being safe, start checking yourself against
  // the other important training cues"), each cue of pp. 117-118 above its correction; the third cue is the correction's first sentence.
  'skill-movement': {
    hitFactor: true, timed: 'Time (seconds)', targets: movementPaper,
    // the book's own words: p. 118's first and third corrections, and p. 119's tip
    unexplained: [
      'The place you want to get to in your training is where you are comfortable moving around and staying safe while you do it. After you are certain you are being safe, start checking yourself against the other important training cues.',
      'Use a buddy or a camera to check out your movement. Make sure that what you are seeing on the camera playback or what your buddy reports to you is consistent with what you think is happening. It is exceedingly difficult to assess your own shooting in the moment so make sure you get verification from a 3rd party.',
    ],
    // p. 118's Evolution
    evolution: [
      'Initially, your primary concern should be learning to move laterally and downrange. These are your typical directions of movement in competition and will not present much of a challenge to someone who has done the most rudimentary safety training. After you are comfortable, start working in up range movements. It is important that you actively think through how to keep the gun safe during your training so when you have the occasional up range movement during competition, you are not thrown off by it.',
      'Be sure to work through this exercise dry, without using ammunition. This will allow you to carefully assess whether you are getting yourself stopped properly when you move. It will also take all the shooting out of the equation so you can focus very clearly on the specifics of your movements.',
    ],
    faults: [
      {
        // p. 118, the last cue and the second correction (without its "Firstly,")
        id: 'unsafe', label: 'Unsafe muzzle or finger',
        tryThis: [
          'Remember the "laser" rule. Imagine a laser emanating from the muzzle of your pistol. You NEVER allow that laser to cross anything you do not want to shoot.',
          'If you are running afoul of a safety rule, or in any way building habits that will cause you to be unsafe, you must correct that issue immediately. If you notice your finger in the trigger guard, or you swing your muzzle right on the safe angle while you run, act immediately. As you ramp up the speed and aggression level in your training the habits you build now are going to be what keeps you safe and keeps you appearing to be safe. The appearance of safety is going to matter a lot when you get to high pressure situations in matches.',
        ],
      },
      {
        // p. 117, the second cue, and p. 118, the fourth correction
        id: 'slow', label: 'Not at full speed',
        tryThis: [
          'Run aggressively enough that you get winded quickly.',
          'Make sure when you are training, you are going full power/full speed. As you go faster and faster it will change the nature of your movement at a very fundamental level. Faster running means, you need to apply the brakes and slow yourself down to a stop a bit sooner. You cannot learn everything you need to unless you are truly going aggressively. Doing proper movement training will cause you to tire quickly for this reason. If you are going slowly, you are not training yourself correctly.',
        ],
      },
      {
        // p. 118, the fifth correction
        id: 'not-ready', label: 'Not ready to move',
        tryThis: ['Make sure that every time you stop you are ready to move. This means your feet should be spread apart, knees bent, 50/50 weight distribution, ready to spring to the next place you need to go. Consciously check each movement to make sure you are getting the outcome you want.'],
      },
      {
        // p. 117, the first cue, and p. 118, the last correction
        id: 'mounted-late', label: 'Gun mounted late',
        tryThis: [
          'Have the gun mounted and ready to shoot as you are approaching the next shooting position.',
          'If it feels like it is taking ages to get started shooting when you get to a new position, you might be late to get the gun mounted and pointed where you want it. If you get to your second shooting position and notice that your gun is not yet up in front of you ready to go, make a point to get the gun gripped properly and mounted a step or two sooner as you come into position.',
        ],
      },
    ],
  },
  // pp. 225-226 (cues, corrections and tips). "Overcorrected the recoil" as on Measurement Drill; Over- and Under-confirmed shared
  // (user, 2026-12-06)


};
