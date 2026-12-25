import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { allAReading, leadingLines, OwnLines, quietHits, readingCount, TARGET_ORDERS, TargetOrder } from '../data/transitionHits';
import { readShotTimes, startText, startTimes } from '../data/shotTimes';
import { StartTimesDrop, YourTimes } from './ShotTimes';
import { steelFor, hitFactorPoints, idleRounds, isIdle, isNotesSession, isUnscored, noShootsOf, repHitFactor, repIsClean, repTapsOf, repZones, sessionHitFactor, shotsAt, SIGHT_TRACKING_ID, SkillSessionConfig, skillSessionConfigs, tapTargetsFor, readSessionHits, readsTogether } from '../data/skillSessions';
import { skillReading } from '../analytics';
import { inches } from '../data/hitGroups';
import { averageRise, shotDistance } from '../data/muzzleRise';
import { coachesGrip } from '../data/hitPatterns';
import { groupWidth, HitGoal, hitGoalFor } from '../data/hitGoals';
import { countTapZones, scoredZones, Tap, tapAlone, zoneOf, zoneOnTarget } from '../data/uspsaTarget';
import { loadClassifierHhf, loadSkillDrafts, saveClassifierHhf, saveSkillDrafts, today } from '../storage';
import { colors } from '../theme';
import { Drill, NewSession, SkillRep, TrainingSession } from '../types';
import { AdviceRow, AdviceRows, readHits, ResultStat, SessionResultCard, TAP_W_REP, TargetPhotoField, TargetTapPad, WatchForCard, WorkOnCard } from './HitPatterns';
import { bringIntoView } from './keyboardRoom';
import { Card, confirmThen, Dropdown, Field, PrimaryButton, SecondaryButton, SectionTitle, SheetPage } from './Ui';

const RECENT_SESSIONS = 5;

export const hasSkillSession = (drillId: string) => Boolean(skillSessionConfigs[drillId]);

const faultsFor = (config: SkillSessionConfig, variant?: string) => config.faults.filter((fault) => !fault.variants || !variant || fault.variants.includes(variant));

// What to watch for (user, 2026-12-15: "remove the clean/not clean and mistake selection features from the skills section ... keep the
// tap hits feature to help monitor trends and then list potential mistakes or things to pay attention to as described directly from the
// book"): the drill's mistakes with the book's fix for each, and its general lines; on a drill whose hits are read for transitions, only
// the mistakes hits cannot show
const READ_FROM_HITS = ['dragged', 'early', 'overswing', 'vertical', 'under-confirmed', 'over-confirmed'];
// the mistakes a drill's own hit readings name (config.hitReadings), read from the hits too
const namedInReadings = (config: SkillSessionConfig) => Object.values(config.hitReadings ?? {}).flatMap((ids) => ids ?? []);
// the drills whose hits are read target by target: the transition Skills, and those with their own reading (Special Challenges, Mounted Movement)
const readsHits = (config: SkillSessionConfig) => Boolean(config.hitsOnly || config.hitReadings);
// and the words of the ones the hits shown name, so a tip with the same words is not on the page twice (Moving Targets' "Track the target")
const saidInReadings = (config: SkillSessionConfig, readings: Array<{ id: string }>) => readings.flatMap(({ id }) => config.hitReadings?.[id as keyof OwnLines] ?? [])
  .flatMap((faultId) => config.faults.find((fault) => fault.id === faultId)?.tryThis ?? []);
// a drill's own words for the readings of its hits: each named mistake's name, then its fix, as the general lines read ("Overswing:
// relax your shoulders. ...")
function ownReadings(config: SkillSessionConfig): OwnLines {
  return Object.fromEntries(Object.entries(config.hitReadings ?? {}).map(([id, ids]) => [id, ids === null ? null : ids.flatMap((faultId) => {
    const fault = config.faults.find((item) => item.id === faultId);
    return (fault?.tryThis ?? []).map((line, index) => (index ? line : `${fault!.label}: ${line.charAt(0).toLowerCase()}${line.slice(1)}`));
  })]));
}
// Each mistake is its own closed row under its name, as the hit trends above it (user, 2026-12-16: "When I select the "also watch for"
// dropdown there is A LOT of information presented. Can you think of a way to make all the same information available, but in a more
// consumable manner?"), and the general lines are one row of their own; the book's words are unchanged
// said: lines another row of the page already gives, so none shows twice; more: the general lines
function watchFor(config: SkillSessionConfig, variant?: string, said: string[] = []): { mistakes: AdviceRow[]; more: AdviceRow[] } {
  const faults = faultsFor(config, variant).filter((fault) => !readsHits(config) || ![...READ_FROM_HITS, ...namedInReadings(config)].includes(fault.id));
  const rows = [{ title: 'Tips', lines: config.unexplained }, { title: 'As you improve', lines: config.evolution }]
    .map(({ title, lines = [] }) => ({ title, lines: lines.filter((line) => !said.includes(line)) }));
  return { mistakes: faults.map((fault) => ({ title: fault.label, lines: fault.tryThis })), more: rows.filter((row) => row.lines.length) };
}

// the Results page's What to watch for rows on the entry's own page, for a Skill that saves nothing and so has no Results page (Mock Stage Training)
export function WatchForSection({ drillId }: { drillId: string }) {
  const { mistakes, more } = watchFor(skillSessionConfigs[drillId]!);
  return (
    <>
      <SectionTitle title="What to watch for" />
      <AdviceRows rows={[...mistakes, ...more]} />
    </>
  );
}

const plural = (count: number) => `${count} ${count === 1 ? 'rep' : 'reps'}`;

// A session in progress is kept on the phone rep by rep (first-time user review item 2, user 2026-12-13: "Yes, go ahead and build item
// 2 as you planned it"), by drill and part, so a reload, a locked phone or the X does not lose its reps; it opens again on the next rep,
// and is dropped once saved, on Start over, or the next day. Read back when the app starts (hydrateSkillDrafts).
type KeptSession = { day: string; reps: SkillRep[]; variant?: string; distance?: string; tapMode: string; times: string; powerFactor?: PowerFactor; targetOrder?: TargetOrder };
type PowerFactor = 'Major' | 'Minor';
let keptSessions: Record<string, KeptSession> = {};
const keptKey = (drillId: string, part?: string) => `${drillId}|${part ?? ''}`;
export async function hydrateSkillDrafts() {
  const stored = await loadSkillDrafts<KeptSession>();
  keptSessions = Object.fromEntries(Object.entries(stored).filter(([, kept]) => kept.day === today() && kept.reps?.length));
}
const keepSession = (key: string, kept?: KeptSession) => {
  if (kept) keptSessions[key] = kept; else if (keptSessions[key]) delete keptSessions[key]; else return;
  saveSkillDrafts(keptSessions);
};
const keptSession = (drillId: string, part?: string) => {
  const kept = keptSessions[keptKey(drillId, part)];
  return kept && kept.day === today() && kept.reps.length ? kept : undefined;
};
// the drill page's button: "Continue session (4 reps)" while a session is kept, copied from Train's "Range day in progress: tap to continue"
export const sessionButtonLabel = (drillId: string, part?: string) => {
  const kept = keptSession(drillId, part);
  if (kept && isNotesSession({ drillId, reps: kept.reps })) return 'Continue session';
  return kept ? `Continue session (${plural(kept.reps.length)})` : 'Start a session';
};

// a rep's tapped hits by zone ("A 4", "C 1", "NS 1"), zeros left out
function hitParts(config: SkillSessionConfig, rep: SkillRep) {
  if (!rep.hits?.length && !rep.steel?.length) return [];
  const targets = tapTargetsFor(config, rep.variant);
  // the Measurement Drill's Return reps are not read, though older ones were tapped
  if (config.shotOrder && !targets.length) return [];
  const total = repZones(config, rep);
  return [
    ...(['a', 'c', 'd', 'm', 'ns'] as const).filter((key) => total[key]).map((key) => `${key.toUpperCase()} ${total[key]}`),
    ...(rep.steel?.length ? [`Steel ${rep.steel.filter((result) => result === 'Down').length}/${rep.steel.length}`] : []),
  ];
}
// a hit factor as the hit-factor scorecards show it (FiftyRoundWorksheet: "HF 1.234")
const hfText = (value?: number) => (value === undefined ? '–' : value.toFixed(3));
const STEEL_RESULTS = ['Down', 'Missed'];
const TAP_ROOM = 72; // under the target to tap: its Undo last and Clear all, which come up with the first tap, and 12 more

// " · Group 2.5 in" in a rep's line, at a distance whose goal is a group size and once two hits or more are tapped: a measure to
// compare with the goal, not a verdict (user, 2026-12-08: "Don't think of these "standards" for the skills as pass or fail")
function groupLine(config: SkillSessionConfig, rep: SkillRep, goal?: HitGoal) {
  // the Measurement Drill's reading: how far shot 2 landed from shot 1 (src/data/muzzleRise.ts)
  const apart = config.shotOrder ? shotDistance(rep) : undefined;
  if (apart !== undefined) return ` · Shot 1 to 2: ${inches(apart)} in`;
  if (goal?.kind !== 'group') return '';
  const width = groupWidth(repTapsOf(config, rep).taps);
  return width === undefined ? '' : ` · Group ${inches(width)} in`;
}

// Levels side by side (proficiency proposal 4; pp. 125-127, "a good sample of data that gives you an idea of the time and accuracy
// difference between different levels of confirmation"), the table copied from Hit patterns. Each level is its own session, so each row
// is that level's latest one (ours; sessions pooled would only widen a group, as on Hit patterns); a level not shot yet shows dashes.
// Moving Targets' target orders the same way (p. 183: "By varying the order of the targets you engage in your scenario you will better
// understand sequencing"): it is scored by hit factor, so with the columns of Table Start's table.
type LevelSession = Pick<TrainingSession, 'reps' | 'tapHits'>;
const partsOf = (config: SkillSessionConfig) => config.variants ?? config.targetChoices ?? [];
// "at the other levels", "in the other orders"
const partWords = (config: SkillSessionConfig) => ({ part: config.compareParts!.toLowerCase(), at: config.targetChoices ? 'in' : 'at' });
function LevelTable({ config, sessions }: { config: SkillSessionConfig; sessions: LevelSession[] }) {
  const rows = partsOf(config).map(({ name }) => {
    const latest = [...sessions].reverse().find((session) => session.reps?.some((rep) => rep.variant === name));
    const reps = (latest?.reps ?? []).filter((rep) => rep.variant === name);
    const tapped = reps.flatMap((rep) => repTapsOf(config, rep).taps);
    // hits tapped once at the end belong to the session, not a rep
    const taps = tapped.length || latest?.reps?.length !== reps.length ? tapped : latest?.tapHits ?? [];
    const time = average(reps.filter((rep) => rep.seconds).map((rep) => rep.seconds!));
    const width = groupWidth(taps);
    const factor = sessionHitFactor(reps);
    if (config.hitFactor) return { name, values: [reps.length ? String(reps.length) : '–', time === undefined ? '–' : `${time.toFixed(2)} s`, factor === undefined ? '–' : factor.toFixed(2)] };
    return { name, values: [
      reps.length ? String(reps.length) : '–', time === undefined ? '–' : `${time.toFixed(2)} s`,
      taps.length ? `${taps.filter((tap) => zoneOf(tap) === 'a').length} of ${taps.length}` : '–', width === undefined ? '–' : `${inches(width)} in`,
    ] };
  });
  return config.hitFactor ? <CompareTable columns={[3.3, 0.8, 1.6, 0.9]} heads={[config.compareParts!, 'Reps', 'Avg time', 'HF']} rows={rows} />
    : <CompareTable heads={[config.compareParts!, 'Reps', 'Avg time', 'A hits', 'Group']} rows={rows.map((row) => ({ ...row, name: row.name.replace(/^.* /, '') }))} />;
}

// Table Start: Loaded Gun beside Empty Gun (proficiency proposal 2, user, 2026-12-23: "Yes, build the Loaded and Empty table"): each
// tile's latest session, and what loading costs, to the first shot where both have shot times, else in total time. The comparison is
// ours; the line stays off when a start is missing or empty was no slower.
function StartTable({ starts, sessions }: { starts: NonNullable<SkillSessionConfig['compareStarts']>; sessions: Array<Pick<TrainingSession, 'drillId' | 'reps'>> }) {
  const read = starts.map(({ id, name }) => {
    const reps = [...sessions].reverse().find((session) => session.drillId === id && session.reps?.length)?.reps ?? [];
    return {
      name, reps: reps.length, factor: sessionHitFactor(reps),
      first: average(reps.flatMap((rep) => (rep.shotTimes?.length ? [rep.shotTimes[0]!] : []))),
      time: average(reps.flatMap((rep) => (rep.seconds ? [rep.seconds] : []))),
    };
  });
  const [loaded, empty] = read;
  const cost = (from?: number, to?: number) => (from === undefined || to === undefined ? undefined : Number((Number(to.toFixed(2)) - Number(from.toFixed(2))).toFixed(2)));
  const toFirst = cost(loaded?.first, empty?.first);
  const total = cost(loaded?.time, empty?.time);
  const line = toFirst !== undefined ? (toFirst > 0 ? `Loading takes you ${toFirst.toFixed(2)} s to the first shot.` : '') : total !== undefined && total > 0 ? `Loading adds ${total.toFixed(2)} s to your time.` : '';
  const seconds = (value?: number) => (value === undefined ? '–' : `${value.toFixed(2)} s`);
  return (
    <>
      <CompareTable
        heads={['Start', 'Reps', 'First shot', 'Time', 'HF']}
        rows={read.map((row) => ({ name: row.name, values: [row.reps ? String(row.reps) : '–', seconds(row.first), seconds(row.time), row.factor === undefined ? '–' : row.factor.toFixed(2)] }))}
      />
      {line ? <Text style={styles.line}>{line}</Text> : null}
    </>
  );
}

// columns: each one's share of the width; the target orders' take most of it, so each name stays on one line
function CompareTable({ heads, rows, columns = [1, 0.7, 1.3, 1.3, 1.3] }: { heads: string[]; rows: Array<{ name: string; values: string[] }>; columns?: number[] }) {
  const cell = (index: number) => [styles.levelCell, index === 0 && styles.levelName, { flex: columns[index] }];
  return (
    <View>
      <View style={styles.tableRow}>
        {heads.map((head, index) => <Text key={head} style={[styles.tableHead, cell(index)]}>{head}</Text>)}
      </View>
      {rows.map((row) => (
        <View key={row.name} style={[styles.tableRow, styles.tableLine]}>
          {[row.name, ...row.values].map((value, index) => <Text key={index} style={[styles.tableCell, cell(index)]}>{value}</Text>)}
        </View>
      ))}
    </View>
  );
}

const average = (values: number[]) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : undefined;

// Guided rep logging (user, 2026-12-09: "the process of logging each rep is kind of clunky and burdensome. I want it to be guided and
// easy with minimal searching/scrolling"; "Yes" to the mockup, design/rep-logging-proposal.png). A session runs as pages:
//   setup   the choices for the whole session (Distance, Tap hits, Times), shared drop-downs, remembered per drill; skipped when the
//           drill has nothing to choose
//   rep     one page per rep that fits a phone screen: tap the hit(s), then the time if Times is on (no call and no mistake buttons
//           since 2026-12-15); Finish and Next rep in a bar fixed at the bottom; after Next a "Rep N saved" line
//           with Undo
//   taps    with "Once, at the end": every hit of the session tapped on one target per target, after the last rep
//   results copied from the Standards' Results and save page: the reps (Edit opens one again), the coaching, photo, notes, Save
type Stage = 'setup' | 'rep' | 'taps' | 'results';
const EACH_REP = 'After each rep';
const AT_END = 'Once, at the end';
const NO_TAPS = "Don't tap";
const TAP_MODES = [EACH_REP, AT_END, NO_TAPS];
// a few words under each Tap hits choice, saying what it gives and what it costs (first-time user review item 10: "Three options with
// no hint of cost ... A few words under each"); the chosen one's words also show under the closed box
const TAP_NOTES: Record<string, string> = {
  [EACH_REP]: "Tap the hits after every rep, so each rep shows its own hits. Adds a step to every rep.",
  [AT_END]: 'Shoot every rep on one target, then tap all the hits after the last rep. Quicker between reps, but hits are not matched to reps.',
  [NO_TAPS]: 'Count your reps (and times, if on) without hits. Quickest, but no hit trends from this session.',
};
const TIMES = ['Off', 'On'];
// the set-up choices a saved session was logged with, read from what it holds: an edited session opens with them, so a changed rep keeps
// its time and is only asked for the hits it was asked for (2026-12-24: a changed rep lost its time without a word, and a session with its
// hits tapped once at the end, or not tapped, could not have a rep changed)
const tapModeOf = ({ reps, tapHits }: TrainingSession) => (reps?.some((rep) => rep.hits?.length) ? EACH_REP : tapHits?.length ? AT_END : NO_TAPS);
const timesOf = ({ reps }: TrainingSession) => (reps?.some((rep) => rep.seconds) ? 'On' : 'Off');
// steel: each steel target's Down or Missed, in the config's order, on an entry scored by hit factor
type Draft = { time: string; first: string; splits: string; taps: Tap[][]; note: string; steel: Array<'Down' | 'Missed' | undefined> };
const emptyDraft: Draft = { time: '', first: '', splits: '', taps: [], note: '', steel: [] };

// The Train button on a course card (user, 2026-11-27: "Train Exit") opens the session for that part of the drill.
export function SkillSessionModal({ drill, variant, sessions, allSessions, editSession, onClose, onSave }: { drill: Drill; variant?: string; sessions?: TrainingSession[]; allSessions?: TrainingSession[]; editSession?: TrainingSession; onClose: () => void; onSave: (session: NewSession) => void }) {
  return <SkillSessionLog drill={drill} lockedVariant={variant} sessions={sessions} allSessions={allSessions} editSession={editSession} onClose={onClose} onSave={onSave} />;
}

// Log a session of reps on a fundamentals drill: each rep's hits and time (optional); the Results page reads the hits and lists what to
// watch for from the book (no Clean / Not clean and no mistake buttons since 2026-12-15). lockedVariant:
// the part of the drill this session trains (from its Train button).
// editSession (app review I5): a saved session opened again on its Results page, its reps, notes, photo and distance filled in
export function SkillSessionLog({ drill, lockedVariant, sessions = [], allSessions = [], editSession, onClose, onSave }: { drill: Drill; lockedVariant?: string; sessions?: TrainingSession[]; allSessions?: TrainingSession[]; editSession?: TrainingSession; onClose: () => void; onSave: (session: NewSession) => void }) {
  const config = skillSessionConfigs[drill.id]!;
  const sessionKey = keptKey(drill.id, lockedVariant);
  const [kept] = useState(() => (editSession ? undefined : keptSession(drill.id, lockedVariant)));
  // one scroll handle for every page of the session: the page is created once, and on the web its scroll area takes the handle only then
  const scrollRef = useRef<ScrollView>(null);
  const [distance, setDistance] = useState(kept?.distance ?? editSession?.distance ?? drill.distanceChoices?.[0]);
  const [variant, setVariant] = useState(lockedVariant ?? kept?.variant ?? editSession?.reps?.[0]?.variant ?? config.variants?.[0]?.name);
  const [tapChoice, setTapMode] = useState(kept?.tapMode ?? (editSession ? tapModeOf(editSession) : EACH_REP));
  // a drill whose hits are read for transitions taps every rep's hits: tapping is the log (user, 2026-12-15)
  const hitsOnly = Boolean(config.hitsOnly);
  // an entry scored by hit factor taps every rep's hits, marks its steel and asks its time (user, 2026-12-16: a specific setup, scored)
  // (a session saved before a drill asked for hits on every rep, or was scored, is edited without them)
  const hitFactor = Boolean(config.hitFactor) && !(editSession && isUnscored(editSession));
  const tapMode = hitFactor || (hitsOnly && !editSession) ? EACH_REP : tapChoice;
  // its power factor, remembered with the hit-factor drills' (FiftyRoundWorksheet's skillPowerFactor)
  const [powerFactor, setPowerFactor] = useState<PowerFactor>(kept?.powerFactor ?? editSession?.powerFactor ?? 'Minor');
  const [times, setTimes] = useState(kept?.times ?? (editSession ? timesOf(editSession) : 'Off'));
  // the order the targets are shot in: asked, never assumed, as the Targets drop-down (a dragged shot is read from it)
  const [targetOrder, setTargetOrder] = useState<TargetOrder | undefined>(kept?.targetOrder ?? editSession?.targetOrder);
  const tapTargets = tapTargetsFor(config, variant);
  const asksOrder = tapTargets.some((target) => target.beside);
  const timedLabel = config.variants?.find((item) => item.name === variant)?.timed ?? config.timed;
  const choosePart = Boolean(config.variants && !lockedVariant);
  // a part logged as one notes box (the Measurement Drill's Return); a session of it saved or started rep by rep before then still opens
  // as reps
  const logged = editSession?.reps ?? kept?.reps;
  const notesPart = !logged || isNotesSession({ drillId: drill.id, reps: logged }) ? config.variants?.find((item) => item.name === variant)?.notes : undefined;
  const [sessionNote, setSessionNote] = useState(notesPart ? logged?.[0]?.note ?? '' : '');
  // asked, never assumed (user, 2026-12-15: "ask the user how many targets he is going to use ... instead of just assuming the number"):
  // no choice until one is picked (or kept from the last session), and Start rep 1 waits for it
  const chooseTargets = Boolean(config.targetChoices && !config.variants);
  // the Rhythm Drill asks its rhythm on every rep, so it needs no Times choice
  const hasSetup = Boolean(drill.distanceChoices || (tapTargets.length && !hitsOnly) || (timedLabel && !config.rhythm && !notesPart) || choosePart || chooseTargets || hitFactor);
  const [stage, setStage] = useState<Stage>(editSession && !notesPart ? 'results' : editSession ? 'rep' : kept || !hasSetup ? 'rep' : 'setup');
  const [reps, setReps] = useState<SkillRep[]>(editSession?.reps ?? kept?.reps ?? []);
  // every rep is kept on the phone as it is logged (not while a saved session is edited)
  useEffect(() => {
    if (editSession || notesPart) return;
    keepSession(sessionKey, reps.length ? { day: today(), reps, variant, distance, tapMode, times, ...(hitFactor ? { powerFactor } : {}), ...(targetOrder ? { targetOrder } : {}) } : undefined);
  }, [reps]);
  // a notes box is kept as it is typed
  useEffect(() => {
    if (editSession || !notesPart) return;
    keepSession(sessionKey, sessionNote.trim() ? { day: today(), reps: [{ variant, faults: [], note: sessionNote }], variant, distance, tapMode, times } : undefined);
  }, [sessionNote]);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [pickedTarget, setTargetIndex] = useState(0);
  // the targets a rep asks hits on, by place: all of them, but not a mover whose popper was left standing (isIdle), which has none
  const askedIn = (from: Draft) => tapTargets.flatMap((target, index) => (isIdle(target, from) ? [] : [index]));
  const asked = askedIn(draft);
  const targetIndex = asked.includes(pickedTarget) ? pickedTarget : asked[asked.length - 1] ?? 0;
  const [passed, setPassed] = useState<number>(); // a target gone on from without a make-up shot (goOn, below)
  // the rep being edited from the Results page, and the rep just saved (its "Rep N saved" line with Undo)
  const [editing, setEditing] = useState<number | null>(null);
  const [justSaved, setJustSaved] = useState<number | null>(null);
  // hits tapped once at the end come back on their target; a drill with several targets did not save which one, so its saved hits stay
  // until new ones are tapped (sessionOf)
  const [endTaps, setEndTaps] = useState<Tap[][]>(editSession?.tapHits && tapMode === AT_END && tapTargets.length === 1 ? [editSession.tapHits] : []);
  const [photoUri, setPhotoUri] = useState<string | undefined>(editSession?.photoUri);
  const [notes, setNotes] = useState(editSession?.notes ?? '');

  // last session's choices for this drill
  useEffect(() => {
    if (editSession || kept) return;
    loadClassifierHhf().then((store) => {
      if (hitFactor && store.skillPowerFactor) setPowerFactor(store.skillPowerFactor);
      const kept = store.skillSetup?.[drill.id];
      if (!kept) return;
      if (kept.distance && drill.distanceChoices?.includes(kept.distance)) setDistance(kept.distance);
      if (kept.tapHits && TAP_MODES.includes(kept.tapHits)) setTapMode(kept.tapHits);
      if (kept.times && TIMES.includes(kept.times)) setTimes(kept.times);
      if (kept.targetOrder) setTargetOrder(kept.targetOrder);
      if (kept.part && !lockedVariant && config.variants?.some((item) => item.name === kept.part)) setVariant(kept.part);
      if (kept.part && config.targetChoices?.some((item) => item.name === kept.part)) setVariant(kept.part);
    });
  }, [drill.id]);

  const goal = hitGoalFor(drill.id, distance);
  const timeGoal = config.timeGoal && config.timeGoal.distance === distance ? config.timeGoal.words : undefined;
  const tapEach = tapMode === EACH_REP && tapTargets.length > 0;
  // a drill logged as notes (Sight Tracking)
  const noteBox = config.note;
  const toTap = (from: Draft) => askedIn(from).find((index) => (from.taps[index]?.length ?? 0) < tapTargets[index]!.rounds); // the first target with hits still to tap
  const allTapped = (from: Draft) => tapTargets.length > 0 && toTap(from) === undefined;
  const timed = Boolean(timedLabel) && (config.rhythm || hitFactor || times === 'On');
  const steelNames = hitFactor ? steelFor(config, variant) : [];
  // the popper that starts a mover comes first on the rep page: whether it fell decides what there is to tap (user, 2026-12-25, on Moving
  // Targets, where it came after the mover's hits as on every other rep page: "The scoring seems weird. The mover is activated by the popper right?")
  const steelFirst = steelNames.length > 0 && tapTargets.some((target) => target.mover === 'self');
  // the timer's shot times, beside a run time (not a split, a rhythm or a transition time) on a rep of more than one shot (src/data/shotTimes.ts):
  // the rep's shots are the ones on paper, make-up shots tapped among them, and one at each steel target
  const repRounds = asked.reduce((sum, index) => sum + shotsAt(tapTargets[index]!, draft.taps[index]), 0) + steelNames.length;
  const shotsAsked = timed && /^Time \(/.test(timedLabel ?? '') && repRounds !== 1;
  // a hit-factor rep is scored only once every hit is tapped, every steel target marked and the time entered
  const scorable = (from: Draft) => allTapped(from) && steelNames.every((_, index) => from.steel[index]) && Number(from.time) > 0;
  // Next rep opens once every hit of the rep is tapped (when hits are tapped rep by rep); Finish keeps the rep on the page once anything
  // is entered on it, or always when a rep has nothing to enter (a drill with no hits to tap and no time: the rep is just counted)
  const ready = hitFactor ? scorable(draft) : tapEach ? allTapped(draft) : true;
  const hasInput = tapEach || timed || Boolean(noteBox);
  const written = (from: Draft) => !hasInput || from.taps.some((taps) => taps?.length) || Boolean(from.time.trim()) || Boolean(from.first.trim()) || Boolean(from.splits.trim()) || Boolean(from.note.trim()) || from.steel.some(Boolean);
  const repNumber = (editing ?? reps.length) + 1;
  const targetName = (index: number) => tapTargets[index]?.name ?? `Target ${index + 1}`;
  const eyebrow = [drill.name, distance, choosePart || lockedVariant || config.compareParts ? variant : undefined].filter(Boolean).join(' · ');

  const start = () => {
    loadClassifierHhf().then((store) => saveClassifierHhf({ ...store, ...(hitFactor ? { skillPowerFactor: powerFactor } : {}), skillSetup: { ...store.skillSetup, [drill.id]: { distance, tapHits: tapMode, times, part: choosePart || chooseTargets ? variant : undefined, targetOrder } } }));
    setStage('rep');
  };
  const repOf = (from: Draft): SkillRep => {
    const seconds = Number(from.time);
    const shotTimes = shotsAsked ? startTimes(from.first, from.splits) : undefined;
    const hits = askedIn(from).map((index) => ({ ...(tapTargets[index]!.name ? { target: tapTargets[index]!.name } : {}), taps: from.taps[index] ?? [] })).filter((hit) => hit.taps.length);
    const extras = { ...(timed && seconds > 0 ? { seconds } : {}), ...(shotTimes ? { shotTimes } : {}), ...(hits.length ? { hits } : {}) };
    const rep: SkillRep = { variant, faults: [], ...(noteBox && from.note.trim() ? { note: from.note.trim() } : {}), ...extras };
    if (!hitFactor) return rep;
    const steel = steelNames.map((_, index) => from.steel[index]).filter((result): result is 'Down' | 'Missed' => Boolean(result));
    const scored = { ...rep, ...(steel.length ? { steel } : {}) };
    return { ...scored, points: hitFactorPoints(config, scored, powerFactor) };
  };
  const draftOf = (rep: SkillRep): Draft => ({
    time: rep.seconds ? String(rep.seconds) : '', ...startText(rep.shotTimes),
    taps: tapTargets.map((target) => rep.hits?.find((hit) => hit.target === target.name)?.taps ?? []), note: rep.note ?? '', steel: rep.steel ?? [],
  });
  const fresh = () => { setDraft(emptyDraft); setTargetIndex(0); setPassed(undefined); scrollRef.current?.scrollTo({ y: 0, animated: false }); };
  // a saved rep back on the page, its misses already gone on from
  const bringBack = (rep: SkillRep) => { setDraft(draftOf(rep)); setTargetIndex(0); setPassed(0); setJustSaved(null); };
  const nextRep = () => {
    if (!ready) return;
    setReps((current) => [...current, repOf(draft)]);
    setJustSaved(reps.length);
    const time = draft.time;
    fresh();
    // the next rep starts from this rep's rhythm, so speeding up is one small change
    if (config.rhythm && time) setDraft((current) => ({ ...current, time }));
  };
  const undo = () => {
    const last = reps[reps.length - 1];
    if (!last) return;
    setReps((current) => current.slice(0, -1));
    bringBack(last);
  };
  const finish = () => {
    const done = (keep: boolean) => {
      const all = keep ? [...reps, repOf(draft)] : reps;
      if (keep) setReps(all);
      setJustSaved(null); fresh();
      if (!all.length) return;
      setStage(tapMode === AT_END && tapTargets.length ? 'taps' : 'results');
    };
    // a hit-factor rep half entered cannot be scored: it is left out, once you say so
    if (hitFactor && written(draft) && !ready) {
      confirmThen(`Leave rep ${repNumber} out?`, `Its ${steelNames.length ? 'hits, steel and time are' : 'hits and time are'} not all entered, so it cannot be scored.`, 'Leave it out', () => done(false));
      return;
    }
    done(written(draft));
  };
  const edit = (index: number) => { setEditing(index); bringBack(reps[index]!); setStage('rep'); };
  const saveEdit = () => {
    if (editing === null || !ready) return;
    // what a rep is no longer asked (the clean call and mistakes of an older one) stays as it was saved
    setReps((current) => current.map((rep, index) => (index !== editing ? rep : { ...repOf(draft), faults: rep.faults, ...(rep.clean !== undefined ? { clean: rep.clean } : {}), ...(!tapTargets.length && rep.hits ? { hits: rep.hits } : {}) })));
    setEditing(null); fresh(); setStage('results');
  };
  const cancelEdit = () => { setEditing(null); fresh(); setStage('results'); };
  // a scored target with every round marked and a hit still missing: the page waits there for a make-up shot (user, 2026-12-24: "we need to
  // offer additional taps for partial targets with a NS so that the shooter can score the run properly"); the bar goes on without one
  const isShort = (index: number, taps: Tap[] = []) => {
    const target = tapTargets[index];
    return hitFactor && target !== undefined && taps.length >= target.rounds && scoredZones(taps, target.rounds, target).m > 0;
  };
  const toEnd = () => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120);
  const nextTarget = (index: number) => asked.find((other) => other > index);
  const goOn = () => {
    const next = nextTarget(targetIndex);
    if (next !== undefined) { setTargetIndex(next); return; }
    setPassed(targetIndex);
    // back up to a popper not marked yet: misses alone do not say whether it started the mover
    if (steelFirst && !steelNames.every((_, index) => draft.steel[index])) scrollRef.current?.scrollTo({ y: 0, animated: true }); else toEnd();
  };
  const setTaps = (index: number, next: Tap[]) => {
    const before = draft.taps[index] ?? [];
    const target = tapTargets[index];
    // a hit on the mover says the popper that starts it fell, so it is not asked for again (a miss does not say so)
    const fell = steelFirst && target?.mover === 'self' && next.some((tap) => !['m', 'ns'].includes(zoneOnTarget(tap, target)));
    setDraft((current) => {
      const taps = tapTargets.map((_, i) => current.taps[i] ?? []); taps[index] = next;
      return { ...current, taps, ...(fell ? { steel: steelNames.map((_, i) => current.steel[i] ?? 'Down') } : {}) };
    });
    setPassed(undefined);
    // guided: once a target's hits are all marked, the next target comes up (not on an Undo, which can leave enough of them); a make-up
    // shot that ends the rep's last wait scrolls on as below
    if (!target || next.length < target.rounds || next.length < before.length || isShort(index, next)) return;
    setTargetIndex(nextTarget(index) ?? index);
    if (hitsDone && isShort(index, before)) toEnd();
  };
  const tapArea = useRef<View>(null);
  const markSteel = (index: number, result: 'Down' | 'Missed') => {
    const steel = steelNames.map((_, i) => (i === index ? result : draft.steel[i]));
    setDraft((current) => ({ ...current, steel }));
    // guided: once the popper that starts the mover is marked, the target with hits still to tap comes up
    const next = steelFirst ? toTap({ ...draft, steel }) : undefined;
    if (next === undefined) return;
    setTargetIndex(next);
    setTimeout(() => bringIntoView(tapArea.current, TAP_ROOM), 120);
  };
  // guided: once every hit of the rep is marked, the page scrolls on to the call (user, 2026-12-09, on a phone: "after I tap, I then need
  // to scroll down after the "undo last/clear all" options appear")
  const hitsDone = tapMode === EACH_REP && allTapped(draft);
  const waits = passed !== targetIndex && isShort(targetIndex, draft.taps[targetIndex]);
  useEffect(() => {
    if (!hitsDone || waits || stage !== 'rep') return undefined;
    const timer = toEnd();
    return () => clearTimeout(timer);
  }, [hitsDone, stage]);
  // hits tapped once at the end of a saved session stay as they were until new ones are tapped
  const untouched = tapMode === AT_END && tapTargets.length > 1 && !endTaps.some((taps) => taps?.length) ? editSession?.tapHits : undefined;
  // rounds on a no-shoot: no hits on the target, so they are not drawn with them, but no A hits either, so they count in the total; so do
  // the misses at a mover nothing started
  const undrawn = (untouched ? noShootsOf(config, editSession!)
    : tapMode === AT_END ? tapTargets.reduce((sum, target, index) => sum + countTapZones(endTaps[index] ?? [], target).ns, 0)
    : reps.reduce((sum, rep) => sum + repTapsOf(config, rep).noShoots, 0)) + idleRounds(config, reps);
  const sessionOf = (): NewSession => {
    const secondsList = reps.map((rep) => rep.seconds).filter((value): value is number => value !== undefined);
    // every tapped hit of the session on one target, for Hit patterns on the drill page (no-shoot hits left out: they are not hits
    // on the target): each rep's, or the hits tapped once at the end
    const tapHits = untouched ?? (tapMode === AT_END
      ? tapTargets.flatMap((target, index) => (endTaps[index] ?? []).filter((tap) => zoneOnTarget(tap, target) !== 'ns').map((tap) => tapAlone(tap, target)))
      : reps.flatMap((rep) => repTapsOf(config, rep).taps));
    // A hits of all hits when hits were tapped (History shows "A hits"); otherwise the reps. An older session saved with the clean call
    // still counts its clean reps when it is edited (skillReading, src/analytics.ts)
    const called = editSession && skillReading(editSession, drill) === 'clean';
    const tapped = tapHits.length + undrawn;
    const count = called ? { hits: reps.filter(repIsClean).length, shots: reps.length }
      : { hits: tapped ? tapHits.filter((tap) => zoneOf(tap) === 'a').length : reps.length, shots: tapped || reps.length };
    return {
      drillId: drill.id, ...count, penalties: 0, firearm: '', notes, ...(drill.distanceChoices && distance ? { distance } : {}),
      // hits all taken off a saved session are gone (without an empty list, App.tsx would put the saved ones back)
      timeSeconds: average(secondsList), reps, ...(photoUri ? { photoUri } : {}), ...(tapHits.length || (editSession?.tapHits && tapMode === AT_END) ? { tapHits } : {}),
      ...(targetOrder ? { targetOrder } : {}),
      // scored by hit factor: the reps' points and times added up, so History and Your progress show points over time, as the
      // hit-factor drills' scorecard does for its strings
      ...(hitFactor ? { powerFactor, points: reps.reduce((sum, rep) => sum + (rep.points ?? 0), 0), timeSeconds: secondsList.reduce((sum, value) => sum + value, 0) } : {}),
    };
  };
  // the page then closes and the drill page shows "Saved to History." (user, 2026-12-05)
  const save = () => { const session = sessionOf(); keepSession(sessionKey, undefined); onSave(session); };
  // any session with a rep logged can be started again from rep 1 (user, 2026-12-15: "Yes, add Start over to every Skill"; it was
  // only on a session continued from earlier)
  const startOver = () => confirmThen('Start over?', `The ${plural(reps.length)} logged so far will be cleared.`, 'Start over', () => {
    setReps([]); setJustSaved(null); fresh(); setStage(hasSetup ? 'setup' : 'rep');
  });
  const repSummary = (rep: SkillRep) => noteBox ? rep.note ?? 'No note'
    : [rep.seconds ? `${rep.seconds.toFixed(2)} s` : '', hitParts(config, rep).join(' · ') || (tapEach ? 'No hits' : ''), hitFactor ? `HF ${hfText(repHitFactor(rep))}` : ''].filter(Boolean).join(' · ') + groupLine(config, rep, goal) || 'Logged';
  const footer = (left: { label: string; onPress: () => void } | null, right: { label: string; onPress: () => void; disabled?: boolean }) => (
    <>
      {left ? <View style={styles.flexOne}><SecondaryButton label={left.label} onPress={left.onPress} /></View> : null}
      <View style={styles.flexTwo}><PrimaryButton disabled={right.disabled} label={right.label} onPress={right.onPress} /></View>
    </>
  );

  if (stage === 'setup') {
    return (
      <SheetPage eyebrow={drill.name} title="New session" onClose={onClose} scrollRef={scrollRef} footer={footer(null, { label: 'Start rep 1', onPress: start, disabled: (chooseTargets && !variant) || (asksOrder && !targetOrder) })}>
        <Card style={styles.card}>
          {choosePart ? <Dropdown label="Part" value={variant ?? config.variants![0]!.name} options={config.variants!.map((item) => item.name)} onChange={setVariant} /> : null}
          {chooseTargets ? <Dropdown label={config.targetChoiceLabel ?? 'Targets'} value={variant ?? 'Choose'} options={config.targetChoices!.map((item) => item.name)} onChange={setVariant} /> : null}
          {drill.distanceChoices && distance ? <Dropdown label="Distance" value={distance} options={drill.distanceChoices} onChange={setDistance} /> : null}
          {goal || timeGoal ? <Text style={styles.muted}>Goal at {distance}: {[goal?.words, timeGoal].filter(Boolean).join(', with ')}.</Text> : null}
          {asksOrder ? <Dropdown label="Target order" value={targetOrder ?? 'Choose'} options={TARGET_ORDERS} onChange={(option) => setTargetOrder(option as TargetOrder)} /> : null}
          {hitFactor ? (
            <>
              <Dropdown label="Power factor" value={powerFactor} options={['Minor', 'Major']} onChange={(option) => setPowerFactor(option as PowerFactor)} />
              <Text style={styles.muted}>Points: A 5 · C {powerFactor === 'Major' ? 4 : 3} · D {powerFactor === 'Major' ? 2 : 1} · M −10 · NS −10{steelNames.length ? ' · Steel 5 down, −10 missed' : ''}. Make-up shots are allowed: the best hits on each target count. Hit factor is points divided by time.</Text>
            </>
          ) : null}
          {!hitsOnly && !hitFactor && (tapTargets.length || chooseTargets) ? (
            <>
              <Dropdown label="Tap hits" value={tapMode} options={TAP_MODES} notes={TAP_NOTES} onChange={setTapMode} />
              <Text style={styles.muted}>{TAP_NOTES[tapMode]}{goal && tapMode === NO_TAPS ? ' The goal needs your hits tapped.' : ''}</Text>
            </>
          ) : null}
          {timedLabel && !config.rhythm && !hitFactor ? <Dropdown label="Times" value={times} options={TIMES} onChange={setTimes} /> : null}
          {config.repsNote ? <Text style={styles.muted}>{config.repsNote}</Text> : null}
          <Text style={styles.muted}>These choices are kept for your next session.</Text>
        </Card>
      </SheetPage>
    );
  }

  if (notesPart) {
    // one page for the whole session: what to watch for, copied from Sight Tracking's first rep, then the notes box
    const saveNotes = () => {
      const note = sessionNote.trim();
      keepSession(sessionKey, undefined);
      onSave({ drillId: drill.id, hits: 0, shots: 0, penalties: 0, firearm: '', notes: note, reps: [{ variant, faults: [], note }] });
    };
    return (
      <SheetPage eyebrow={drill.name} title={editSession ? 'Edit result' : variant ?? 'Notes'} onClose={onClose} scrollRef={scrollRef} footer={footer(null, { label: 'Save session', onPress: saveNotes, disabled: !sessionNote.trim() })}>
        <View style={styles.wrap}>
          <Card style={styles.card}>
            <Text style={styles.heading}>What to watch for</Text>
            {notesPart.before.map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
          </Card>
          <Card style={styles.card}>
            <Text style={styles.muted}>{notesPart.prompt}</Text>
            <Field label={notesPart.label} multiline onChangeText={setSessionNote} placeholder={notesPart.placeholder} value={sessionNote} />
          </Card>
        </View>
      </SheetPage>
    );
  }

  if (stage === 'taps') {
    return (
      <SheetPage eyebrow={eyebrow} title="Tap your hits" onClose={onClose} scrollRef={scrollRef} footer={footer({ label: 'Back', onPress: () => setStage('rep') }, { label: 'See results', onPress: () => setStage('results') })}>
        <Card style={styles.card}>
          <Text style={styles.muted}>Tap every hit of the session ({plural(reps.length)}). Outside the target is a miss.{tapTargets.some((target) => target.noShoot) ? ' A tap on the white no-shoot is an NS.' : ''}{tapTargets.some((target) => target.hardCover) ? ' A tap on the black hard cover is a miss too.' : ''}</Text>
          {tapTargets.map((target, index) => (
            <View key={target.name ?? index} style={styles.group}>
              {tapTargets.length > 1 ? <Text style={styles.heading}>{targetName(index)}</Text> : null}
              <TargetTapPad hardCover={target.hardCover} noShoot={target.noShoot} prompt={null} tip={index === 0} rounds={target.rounds * reps.length} taps={endTaps[index] ?? []} onChange={(next) => setEndTaps((current) => {
                const copy = tapTargets.map((_, i) => current[i] ?? []); copy[index] = next; return copy;
              })} />
            </View>
          ))}
        </Card>
      </SheetPage>
    );
  }

  if (stage === 'results') {
    // The page as redesigned (user, 2026-12-11: "It seems clunky to me and not well thought out"; "Yes, build it", to
    // design/results-page-proposal.png): the result first (the hits beside the numbers), then one list of what to work on, then the reps
    // as a short table (tap a row to change that rep, in place of the Edit links), then the photo and notes
    const sessionHits = config.shotOrder && !tapTargets.length ? [] : sessionOf().tapHits ?? [];
    const hits = sessionHits.length ? readHits(sessionHits, goal) : undefined;
    const seconds = reps.map((rep) => rep.seconds).filter((value): value is number => value !== undefined);
    const timeName = (timedLabel ?? '').replace(/\s*\(.*\)$/, '').toLowerCase();
    // a drill logged as hits only: its hits poured together target by target, read for the transition mistakes they show, in the
    // drill's own words where its pages give them
    const own = ownReadings(config);
    const allA = config.allA ?? (own['all-a'] === undefined ? allAReading : own['all-a']);
    const transition = readsHits(config) && sessionHits.length + undrawn ? readSessionHits(config, [{ reps, targetOrder }], own) : undefined;
    const rise = config.shotOrder ? averageRise(reps) : undefined;
    const firstShot = config.firstShot ? average(reps.flatMap((rep) => (rep.shotTimes?.length ? [rep.shotTimes[0]!] : []))) : undefined;
    const stats: ResultStat[] = [
      ...(firstShot !== undefined ? [{ value: `${firstShot.toFixed(2)} s`, label: 'avg first shot' }] : []),
      ...(hitFactor ? [{ value: hfText(sessionHitFactor(reps)), label: 'hit factor' }] : []),
      sessionHits.length + undrawn ? { value: `${sessionHits.filter((tap) => zoneOf(tap) === 'a').length} of ${sessionHits.length + undrawn}`, label: 'A hits' } : { value: String(reps.length), label: reps.length === 1 ? 'rep' : 'reps' },
      ...(goal?.kind === 'group' && hits?.span ? [{ value: `${inches(hits.span)} in`, label: 'group', goal: goal.short }] : []),
      ...(goal && hits?.check ? [{ value: `${hits.check.outside.length} of ${hits.taps.length}`, label: 'hits outside the goal', goal: goal.kind === 'all-a' ? goal.short : undefined }] : []),
      // the Rhythm Drill speeds up rep by rep, so its fastest rhythm says more than an average
      ...(seconds.length && config.rhythm ? [{ value: `${Math.min(...seconds).toFixed(2)} s`, label: `fastest ${timeName}` }] : []),
      ...(seconds.length && !config.rhythm ? [{ value: `${average(seconds)!.toFixed(2)} s`, label: `avg ${timeName}`, goal: config.timeGoal && config.timeGoal.distance === distance ? config.timeGoal.short : undefined }] : []),
      // the Measurement Drill's Measure reps give the muzzle rise (p. 215)
      ...(rise !== undefined ? [{ value: `${inches(rise)} in`, label: 'avg muzzle rise' }] : []),
    ];
    // What to work on: what the hits show, and what the drill's own pages say about the timer's shot times (src/data/shotTimes.ts). What to
    // watch for: the rest of the book's mistakes (on a drill read for transitions, the ones hits cannot show); one read from the times leaves
    // it, as one read from the hits does
    const shotRuns = reps.map((rep) => rep.shotTimes).filter((times): times is number[] => Boolean(times?.length));
    const shotReadings = readShotTimes(drill.id, shotRuns);
    const everyA = transition?.allA ? allA ?? [] : [];
    const watch = watchFor(config, variant, [...everyA, ...saidInReadings(config, transition?.readings ?? [])]);
    const found: AdviceRow[] = transition ? [
      ...transition.readings.map((reading) => ({ title: reading.title, note: reading.unit === 'hits' && !reading.note ? `${reading.count} of ${transition.total} hits` : readingCount(reading), lines: reading.lines })),
      ...(everyA.length ? [{ title: 'All A hits', note: `${transition.total} of ${transition.total} hits`, lines: everyA }] : []),
    ] : [];
    // the reps table's columns: hits and group only when reps were tapped one by one, the time when any rep has one
    const zonesOf = (rep: SkillRep) => hitParts(config, rep).join('\n');
    const groupOf = (rep: SkillRep) => (config.shotOrder ? shotDistance(rep) : goal?.kind === 'group' ? groupWidth(repTapsOf(config, rep).taps) : undefined);
    const showHits = reps.some((rep) => zonesOf(rep));
    const showNote = Boolean(noteBox);
    const showGroup = reps.some((rep) => groupOf(rep) !== undefined);
    const timeHead = /split/i.test(timeName) ? 'Split' : /rhythm/i.test(timeName) ? 'Rhythm' : 'Time';
    const showHf = hitFactor && reps.some((rep) => repHitFactor(rep) !== undefined);
    return (
      <SheetPage eyebrow={eyebrow} title={editSession ? 'Edit result' : 'Results'} onClose={onClose} scrollRef={scrollRef} footer={footer({ label: 'Back', onPress: () => setStage(tapMode === AT_END && tapTargets.length ? 'taps' : 'rep') }, { label: `Save session (${plural(reps.length)})`, onPress: save })}>
        <View style={styles.wrap}>
          {/* hits read below: the ovals that reading gives, so the picture and the list name the same hits (Special Challenges draw no others) */}
          <SessionResultCard goal={goal} hits={hits} noTrend={Boolean(config.shotOrder || transition?.ovals.length) || readsTogether(config)} ovals={transition?.ovals} stats={stats} />
          {/* not on a session saved before the target order was asked: it has no row in the table */}
          {config.compareParts && variant ? (
            <Card style={styles.card}>
              <Text style={styles.title}>By {partWords(config).part}</Text>
              <Text style={styles.muted}>This session, beside your latest {partWords(config).at} the other {partWords(config).part}s.</Text>
              <LevelTable config={config} sessions={[...sessions.filter((session) => session.id !== editSession?.id).sort((a, b) => a.completedAt.localeCompare(b.completedAt)), sessionOf()]} />
            </Card>
          ) : null}
          {config.compareStarts ? (
            <Card style={styles.card}>
              <Text style={styles.title}>Loaded and empty</Text>
              <Text style={styles.muted}>This session, beside your latest from the other start.</Text>
              <StartTable starts={config.compareStarts} sessions={[...allSessions.filter((session) => session.id !== editSession?.id).sort((a, b) => a.completedAt.localeCompare(b.completedAt)), sessionOf()]} />
            </Card>
          ) : null}
          <YourTimes drillId={drill.id} reps={reps.length} runs={shotRuns} />
          {/* the hit rows (trends read from the aim point, with their grip and trigger advice) only on the marksmanship Skills (coachesGrip, user
              2026-12-16: "This feedback is not really applicable outside of skills like trigger control at speed, practical accuracy, etc."); the
              transition, start and movement Skills have their own readings; on the rest hits are not read, and only What to watch for shows. A
              drill with no mistakes and no tips has neither card: its tips come before the first rep (Sight Tracking, user, 2026-12-12) */}
          <WorkOnCard found={found} hits={transition || !coachesGrip(drill.id) ? undefined : hits} offerSightTracking={drill.id !== SIGHT_TRACKING_ID} quiet={transition && quietHits(transition, Boolean(hits?.directions.length))} rushed={shotReadings.some((reading) => reading.title === 'Rushed the shots')} times={shotReadings} />
          <WatchForCard mistakes={watch.mistakes.filter((item) => !shotReadings.some((reading) => reading.title === item.title))} more={watch.more} />
          <Card style={styles.card}>
            <Text style={styles.title}>Reps</Text>
            <View>
              <View style={styles.tableRow}>
                <Text style={[styles.tableHead, styles.repNumber]}>#</Text>
                {showNote ? <Text style={[styles.tableHead, styles.callCell]}>Note</Text> : null}
                {showHits ? <Text style={[styles.tableHead, styles.numberCell, !showNote && styles.flexOne]}>Hits</Text> : null}
                {!showNote && !showHits ? <View style={styles.flexOne} /> : null}
                {showGroup ? <Text style={[styles.tableHead, styles.numberCell]}>{config.shotOrder ? '1 to 2' : 'Group'}</Text> : null}
                {seconds.length ? <Text style={[styles.tableHead, styles.numberCell]}>{timeHead}</Text> : null}
                {showHf ? <Text style={[styles.tableHead, styles.numberCell]}>HF</Text> : null}
                <View style={styles.rowChevron} />
              </View>
              {reps.map((rep, index) => {
                const width = groupOf(rep);
                return (
                  <Pressable accessibilityLabel={`Change rep ${index + 1}`} accessibilityRole="button" key={index} onPress={() => edit(index)} style={({ pressed }) => [styles.tableRow, styles.tableLine, pressed && styles.pressed]}>
                    <Text style={[styles.tableCell, styles.repNumber]}>{index + 1}</Text>
                    {showNote ? <View style={styles.callCell}><Text style={styles.tableCell}>{rep.note ?? '–'}</Text></View> : null}
                    {showHits ? <Text style={[styles.tableCell, styles.numberCell, !showNote && styles.flexOne]}>{zonesOf(rep) || '–'}</Text> : null}
                    {!showNote && !showHits ? <View style={styles.flexOne} /> : null}
                    {showGroup ? <Text style={[styles.tableCell, styles.numberCell]}>{width === undefined ? '–' : `${inches(width)} in`}</Text> : null}
                    {seconds.length ? <Text style={[styles.tableCell, styles.numberCell]}>{rep.seconds ? `${rep.seconds.toFixed(2)} s` : '–'}</Text> : null}
                    {showHf ? <Text style={[styles.tableCell, styles.numberCell]}>{hfText(repHitFactor(rep))}</Text> : null}
                    <Ionicons color={colors.accent} name="chevron-forward" size={16} style={styles.rowChevron} />
                  </Pressable>
                );
              })}
            </View>
          </Card>
          {/* no target photo on a drill fired at no target, and no second notes box on a drill whose reps carry notes (user, 2026-12-12:
              "The target photo tile is useless here"; "There is also 2 places for notes currently. That seems unnecessary.") */}
          {config.noTarget ? null : (
            <Card style={styles.card}>
              <Text style={styles.photoTitle}>Target photo</Text>
              <TargetPhotoField uri={photoUri} onChange={setPhotoUri} />
            </Card>
          )}
          {noteBox ? null : <Field small label="Notes (optional)" multiline onChangeText={setNotes} placeholder="What did you notice?" value={notes} />}
        </View>
      </SheetPage>
    );
  }

  // one rep
  const target = tapTargets[targetIndex];
  let step = 0;
  const stepTitle = (label: string, done: boolean) => {
    step += 1;
    return (
      <View style={styles.stepRow}>
        <View style={[styles.stepNumber, done && styles.stepDone]}><Text style={styles.stepNumberText}>{step}</Text></View>
        <Text style={styles.stepLabel}>{label}</Text>
      </View>
    );
  };
  const rounds = asked.reduce((sum, index) => sum + tapTargets[index]!.rounds, 0);
  const idle = tapTargets.filter((item) => isIdle(item, draft));
  const saved = justSaved !== null && editing === null ? reps[justSaved] : undefined;
  return (
    <SheetPage
      eyebrow={eyebrow}
      title={`Rep ${repNumber}`}
      onClose={onClose}
      scrollRef={scrollRef}
      footer={footer(editing !== null ? { label: 'Cancel', onPress: cancelEdit } : { label: 'Finish', onPress: finish },
        waits && !ready ? { label: nextTarget(targetIndex) !== undefined ? 'Next target →' : 'Next step →', onPress: goOn }
        : editing !== null ? { label: 'Save rep', onPress: saveEdit, disabled: !ready } : { label: 'Next rep →', onPress: nextRep, disabled: !ready })}
    >
      <View style={styles.wrap}>
        {saved ? (
          <View style={[styles.statusRow, styles.savedRow]}>
            <Text style={[styles.statusText, styles.flexOne]}><Text style={styles.savedKey}>Rep {justSaved! + 1} saved:</Text> {repSummary(saved)}</Text>
            <Pressable accessibilityRole="button" hitSlop={8} onPress={undo}><Text style={styles.editLink}>Undo</Text></Pressable>
            <Pressable accessibilityRole="button" hitSlop={8} onPress={startOver}><Text style={styles.editLink}>Start over</Text></Pressable>
          </View>
        ) : reps.length && editing === null ? (
          <View style={styles.statusRow}>
            <Text style={[styles.statusText, styles.flexOne]}><Text style={styles.statusStrong}>{plural(reps.length)}</Text></Text>
            <Pressable accessibilityRole="button" hitSlop={8} onPress={startOver}><Text style={styles.editLink}>Start over</Text></Pressable>
            <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setStage('results')}><Text style={styles.editLink}>See reps</Text></Pressable>
          </View>
        ) : null}
        {!hasSetup && config.repsNote && !reps.length && editing === null ? <Text style={styles.muted}>{config.repsNote}</Text> : null}
        {config.before && !reps.length && editing === null ? (
          <Card style={styles.card}>
            <Text style={styles.heading}>What to watch for</Text>
            {config.before.map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
          </Card>
        ) : null}
        {/* with several targets, the time has its own card after the hits, so it reads as the rep's, not one target's */}
        {(() => {
          const markPart = () => steelNames.length ? (
            <>
              {stepTitle(steelNames.length === 1 ? 'Mark the steel' : `Mark the ${steelNames.length} steel targets`, steelNames.every((_, index) => draft.steel[index]))}
              {steelNames.map((name, index) => (
                <Dropdown compact key={name} label={name} value={draft.steel[index] ?? 'Choose'} options={STEEL_RESULTS} onChange={(result) => markSteel(index, result as 'Down' | 'Missed')} />
              ))}
            </>
          ) : null;
          const firstPart = steelFirst ? markPart() : null; // built first, so it is step 1
          const tapPart = (
            <>
          {tapEach && target ? (
            <>
              {stepTitle(config.shotOrder ? 'Tap shot 1, then shot 2' : rounds === 1 ? 'Tap your hit' : `Tap your ${rounds} hits`, hitsDone)}
              {idle.length ? <Text style={styles.muted}>{idle.map((item) => `The ${item.name!.toLowerCase()} was not activated, so it counts as ${item.rounds} misses.`).join(' ')}</Text> : null}
              {repNumber === 1 ? <Text style={styles.muted}>Outside the target is a miss.{target.noShoot ? ` A tap on the white no-shoot is an NS${hitFactor ? ', and also a miss until a make-up shot replaces it' : ''}.` : ''}{target.hardCover ? ' A tap on the black hard cover is a miss too.' : ''}</Text> : null}
              {tapTargets.length > 1 ? <Dropdown compact label="Target" value={targetName(targetIndex)} options={asked.map(targetName)} onChange={(name) => setTargetIndex(Math.max(0, tapTargets.findIndex((_, index) => targetName(index) === name)))} /> : null}
              <View ref={tapArea}>
                <TargetTapPad hardCover={target.hardCover} key={targetIndex} noShoot={target.noShoot} comstock={hitFactor} prompt={null} rounds={target.rounds} taps={draft.taps[targetIndex] ?? []} width={TAP_W_REP} onChange={(next) => setTaps(targetIndex, next)} />
              </View>
            </>
          ) : null}
            </>
          );
          const callPart = (
            <>
          {steelFirst ? null : markPart()}
          {timed && timedLabel ? (
            <>
              {stepTitle(config.rhythm ? 'Your target split' : 'Your time', Boolean(draft.time))}
              <Field keyboardType="decimal-pad" label={timedLabel} onChangeText={(time) => setDraft((current) => ({ ...current, time }))} placeholder="0.00" value={draft.time} />
              {shotsAsked ? <StartTimesDrop first={draft.first} onChange={(next) => setDraft((current) => ({ ...current, ...next }))} rounds={repRounds || undefined} splits={draft.splits} time={draft.time} /> : null}
            </>
          ) : null}
          {noteBox ? (
            <>
              {stepTitle(noteBox.label, Boolean(draft.note.trim()))}
              <Field label={noteBox.ask} multiline onChangeText={(note) => setDraft((current) => ({ ...current, note }))} placeholder={noteBox.placeholder} value={draft.note} />
            </>
          ) : null}
            </>
          );
          const hasCall = Boolean(noteBox) || timed || steelNames.length > 0;
          // a rep that needs nothing entered: Next and Finish both count it
          if (!hasInput) return <Card style={styles.card}><Text style={styles.muted}>Shoot the rep, then tap Next rep (or Finish after the last one).</Text></Card>;
          return tapEach && tapTargets.length > 1 && hasCall
            ? <><Card style={styles.card}>{firstPart}{tapPart}</Card><Card style={styles.card}>{callPart}</Card></>
            : <Card style={styles.card}>{firstPart}{tapPart}{hasCall ? callPart : null}</Card>;
        })()}
      </View>
    </SheetPage>
  );
}

// Across sessions (last few): the share of A hits session by session and, on a drill read for transitions, what its hits read most
// often; the times; the latest notes on a drill logged as notes. Mistakes are no longer logged (2026-12-15), so none are counted.
export function SkillFaultTrend({ drill, sessions, allSessions }: { drill: Drill; sessions: TrainingSession[]; allSessions: TrainingSession[] }) {
  const config = skillSessionConfigs[drill.id];
  if (!config) return null;
  const logged = sessions.filter((session) => session.reps?.length).sort((a, b) => a.completedAt.localeCompare(b.completedAt));
  // once a Skill is scored by hit factor, its sessions from before that are not set beside the scored ones
  const scored = logged.filter((session) => !isUnscored(session));
  const recent = (scored.length ? scored : logged).slice(-RECENT_SESSIONS);
  if (!recent.length) return null;
  const reps = recent.filter((session) => !isNotesSession(session)).flatMap((session) => session.reps!);
  const timedName = config.variants?.find((item) => item.timed)?.name ?? (config.timed ? 'Run' : undefined);
  const latest = config.note ? recent[recent.length - 1] : [...recent].reverse().find(isNotesSession);
  const latestNotes = (latest?.reps ?? []).flatMap((rep) => (rep.note ? [rep.note] : []));
  const fastest = recent.map((session) => session.reps!.map((rep) => rep.seconds).filter((value): value is number => Boolean(value))).filter((list) => list.length).map((list) => Math.min(...list));
  const times = recent.map((session) => average(session.reps!.filter((rep) => rep.seconds).map((rep) => rep.seconds!))).filter((value): value is number => value !== undefined);
  // each session's tapped hits (not a Measurement Drill Return session's, saved when they were still tapped; the rounds on a no-shoot
  // counted with them, noShootsOf, and the misses at a mover nothing started, idleRounds), and its share of A hits
  const tapped = recent.map((session) => {
    const taps = config.shotOrder && !tapTargetsFor(config, session.reps![0]!.variant).length ? [] : session.tapHits ?? session.reps!.flatMap((rep) => repTapsOf(config, rep).taps);
    return { a: taps.filter((tap) => zoneOf(tap) === 'a').length, all: taps.length + noShootsOf(config, session) + idleRounds(config, session.reps) };
  }).filter((session) => session.all);
  const aShares = tapped.map((session) => Math.round((100 * session.a) / session.all));
  const aHits = tapped.reduce((sum, session) => sum + session.a, 0);
  const allHits = tapped.reduce((sum, session) => sum + session.all, 0);
  const own = ownReadings(config);
  const allA = config.allA ?? (own['all-a'] === undefined ? allAReading : own['all-a']);
  const read = readsHits(config) && allHits ? readSessionHits(config, recent, own) : undefined;
  const first = read?.readings[0];
  // the Measurement Drill (p. 215): the muzzle rise, session by session
  const rises = config.shotOrder ? recent.map((session) => averageRise(session.reps!)).filter((value): value is number => value !== undefined) : [];
  // levels, or target orders, are compared in the table; session by session only while every session was shot in the same order
  const alike = !config.compareParts || Boolean(config.targetChoices && new Set(recent.map((session) => session.reps![0]!.variant)).size === 1);
  const factors = config.hitFactor ? recent.map((session) => sessionHitFactor(session.reps!)).filter((value): value is number => value !== undefined) : [];
  return (
    <Card style={styles.trendCard}>
      <Text style={styles.title}>{allHits ? 'Your hits' : config.note || !reps.length ? 'Your notes' : 'Your results'}</Text>
      <Text style={styles.muted}>Your last {recent.length === 1 ? 'session' : `${recent.length} sessions`}{reps.length ? `: ${plural(reps.length)}` : ''}{allHits ? `, ${aHits} of ${allHits} hits A` : ''}{factors.length === 1 ? `, hit factor ${factors[0]!.toFixed(2)}` : ''}.</Text>
      {factors.length > 1 && alike ? <Text style={styles.line}>Hit factor, by session: {factors.map((value) => value.toFixed(2)).join(' → ')}</Text> : null}
      {aShares.length > 1 && alike ? <Text style={styles.line}>A hits, by session: {aShares.map((share) => `${share}%`).join(' → ')}</Text> : null}
      {read?.readings.map((reading) => <Text key={reading.id} style={styles.line}>• {reading.title}: {readingCount(reading)}</Text>)}
      {read && (first || (allA && read.allA)) ? (
        <View style={styles.coaching}>
          <Text style={styles.heading}>What to try</Text>
          {(first ? leadingLines(read.readings) : allA ?? []).map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
        </View>
      ) : null}
      {/* a drill with levels compares them side by side (Confirmation Drill, user, 2026-12-13; a table since proposal 4) */}
      {config.compareParts && recent.some((session) => session.reps![0]!.variant) ? (
        <View style={styles.coaching}>
          <Text style={styles.heading}>Latest session {partWords(config).at} each {partWords(config).part}</Text>
          <LevelTable config={config} sessions={sessions.filter((session) => session.reps?.length).sort((a, b) => a.completedAt.localeCompare(b.completedAt))} />
        </View>
      ) : null}
      {config.compareStarts ? (
        <View style={styles.coaching}>
          <Text style={styles.heading}>Latest session from each start</Text>
          <StartTable starts={config.compareStarts} sessions={[...allSessions].sort((a, b) => a.completedAt.localeCompare(b.completedAt))} />
        </View>
      ) : null}
      {/* a drill logged as notes: the latest session's notes, to compare what each grip did (Sight Tracking, 2026-12-12) */}
      {latestNotes.length ? (
        <View style={styles.coaching}>
          <Text style={styles.heading}>Latest notes</Text>
          {latestNotes.map((note, index) => <Text key={index} style={styles.line}>• {note}</Text>)}
        </View>
      ) : null}
      {rises.length ? <Text style={styles.line}>Muzzle rise, by session: {rises.map((value) => `${inches(value)} in`).join(' → ')}</Text> : null}
      {timedName && times.length && !config.rhythm && alike ? (
        <Text style={styles.muted}>{timedName} time, session average: {times.map((value) => value.toFixed(2)).join(' → ')} s</Text>
      ) : null}
      {/* the Rhythm Drill speeds up rep by rep: its fastest target split per session */}
      {config.rhythm && fastest.length ? <Text style={styles.muted}>Fastest target split, by session: {fastest.map((value) => value.toFixed(2)).join(' → ')} s</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  photoTitle: { color: colors.text, fontSize: 18, fontWeight: '900' },
  wrap: { gap: 12 },
  card: { gap: 12 },
  trendCard: { gap: 12, marginTop: 12 },
  title: { color: colors.text, fontSize: 18, fontWeight: '900' },
  muted: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  row: { flexDirection: 'row', gap: 8 },
  group: { gap: 8 },
  tapGroup: { gap: 12 },
  flexOne: { flex: 1 },
  flexTwo: { flex: 2 },
  stepRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  stepNumber: { alignItems: 'center', backgroundColor: colors.accent, borderRadius: 11, height: 22, justifyContent: 'center', width: 22 },
  stepDone: { backgroundColor: colors.success },
  stepNumberText: { color: colors.background, fontSize: 12, fontWeight: '900' },
  stepLabel: { color: colors.text, fontSize: 15, fontWeight: '900' },
  statusRow: { alignItems: 'center', backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 14, borderWidth: 1, flexDirection: 'row', gap: 12, paddingHorizontal: 12, paddingVertical: 8 },
  savedRow: { backgroundColor: colors.successSoft, borderColor: colors.success },
  statusText: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  statusStrong: { color: colors.text, fontWeight: '800' },
  savedKey: { color: colors.success, fontWeight: '800' },
  editLink: { color: colors.accent, fontSize: 13, fontWeight: '800' },
  // the Results page's reps table, its styles copied from Hit patterns' table
  tableRow: { alignItems: 'flex-start', flexDirection: 'row', gap: 8, paddingVertical: 8 },
  tableLine: { borderTopColor: colors.border, borderTopWidth: 1 },
  tableHead: { color: colors.muted, fontSize: 12, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' },
  tableCell: { color: colors.text, fontSize: 13, fontVariant: ['tabular-nums'], fontWeight: '800' },
  numberCell: { textAlign: 'right', width: 60 }, // holds "15.50 s" on one line (52 did not: the user's iPhone, 2026-12-24)
  repNumber: { width: 20 },
  callCell: { flex: 1 },
  callNote: { color: colors.muted, fontSize: 12, fontWeight: '700', marginTop: 2 },
  rowChevron: { marginTop: 1, width: 16 },
  levelCell: { textAlign: 'right' },
  levelName: { textAlign: 'left' },
  pressed: { opacity: 0.6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 14, borderWidth: 1, minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  chipActive: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  chipText: { color: colors.muted, fontSize: 13, fontWeight: '800' },
  chipTextActive: { color: colors.accent },
  resultRow: { flexDirection: 'row', gap: 8 },
  resultChip: { alignItems: 'center', flex: 1, minHeight: 52 },
  resultText: { fontSize: 15 },
  summaryLine: { color: colors.text, fontSize: 13, fontWeight: '800', lineHeight: 19 },
  coaching: { borderTopColor: colors.border, borderTopWidth: 1, gap: 3, paddingTop: 12 },
  heading: { color: colors.accent, fontSize: 12, fontWeight: '900', marginTop: 4, textTransform: 'uppercase' },
  line: { color: colors.text, fontSize: 12, lineHeight: 18 },
  barRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  barLabel: { color: colors.text, fontSize: 12, width: 130 },
  barTrack: { backgroundColor: colors.surfaceRaised, borderRadius: 4, flex: 1, height: 8, overflow: 'hidden' },
  bar: { backgroundColor: colors.accent, height: 8 },
  barCount: { color: colors.muted, fontSize: 12, textAlign: 'right', width: 22 },
});
