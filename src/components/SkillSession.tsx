import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { allAReading, readRhythmHits, readTransitionHits, rhythmAllAReading } from '../data/transitionHits';
import { hasGripFault, repIsClean, repTapsOf, SIGHT_TRACKING_ID, SkillFault, SkillSessionConfig, skillSessionConfigs, sightTrackingTip, tapTargetsFor } from '../data/skillSessions';
import { inches } from '../data/hitGroups';
import { groupWidth, HitGoal, hitGoalFor } from '../data/hitGoals';
import { countTapZones, Tap, zoneOf, zoneWithNoShoot } from '../data/uspsaTarget';
import { loadClassifierHhf, loadSkillDrafts, saveClassifierHhf, saveSkillDrafts, today } from '../storage';
import { colors } from '../theme';
import { Drill, NewSession, SkillRep, TrainingSession } from '../types';
import { readHits, ResultStat, SessionResultCard, TAP_W_REP, TargetPhotoField, TargetTapPad, WorkOnCard, WorkOnItem } from './HitPatterns';
import { Card, confirmThen, Dropdown, Field, PrimaryButton, SecondaryButton, SheetPage } from './Ui';

const RECENT_SESSIONS = 5;

export const hasSkillSession = (drillId: string) => Boolean(skillSessionConfigs[drillId]);

const faultsFor = (config: SkillSessionConfig, variant?: string) => config.faults.filter((fault) => !fault.variants || !variant || fault.variants.includes(variant));

// counts each mistake over a list of reps, most frequent first
function countFaults(config: SkillSessionConfig, reps: SkillRep[]) {
  return config.faults
    .map((fault) => ({ fault, count: reps.filter((rep) => rep.faults.includes(fault.id)).length }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);
}

// reps marked Not clean with no mistake picked (a retired mistake, such as Distance Changeup's old "Hits off", counts as none)
// (none on a drill with no mistakes to log, such as Confirmation Drill: a Not clean rep there is data, not a mistake)
const unexplainedCount = (config: SkillSessionConfig, reps: SkillRep[]) => !config.faults.length ? 0 :
  reps.filter((rep) => !repIsClean(rep) && !rep.faults.some((id) => config.faults.some((fault) => fault.id === id))).length;

// what to try for not-clean reps with no mistake picked: the drill's general correction, or a nudge to spot the mistake next time
const unexplainedAdvice = (config: SkillSessionConfig) => config.unexplained ?? ['On the next reps, watch closely for what goes wrong, then select it.'];
const NO_MISTAKE = 'No mistake selected';

const plural = (count: number) => `${count} ${count === 1 ? 'rep' : 'reps'}`;

// A session in progress is kept on the phone rep by rep (first-time user review item 2, user 2026-12-13: "Yes, go ahead and build item
// 2 as you planned it"), by drill and part, so a reload, a locked phone or the X does not lose its reps; it opens again on the next rep,
// and is dropped once saved, on Start over, or the next day. Read back when the app starts (hydrateSkillDrafts).
type KeptSession = { day: string; reps: SkillRep[]; variant?: string; distance?: string; tapMode: string; times: string };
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
  return kept ? `Continue session (${plural(kept.reps.length)})` : 'Start a session';
};

// a rep's tapped hits by zone ("A 4", "C 1", "NS 1"), zeros left out
function hitParts(config: SkillSessionConfig, rep: SkillRep) {
  if (!rep.hits?.length) return [];
  const targets = tapTargetsFor(config, rep.variant);
  const total = { a: 0, c: 0, d: 0, m: 0, ns: 0 };
  rep.hits.forEach((hit) => {
    const counts = countTapZones(hit.taps, targets.find((target) => target.name === hit.target)?.noShoot);
    (Object.keys(total) as Array<keyof typeof total>).forEach((key) => { total[key] += counts[key]; });
  });
  return (['a', 'c', 'd', 'm', 'ns'] as const).filter((key) => total[key]).map((key) => `${key.toUpperCase()} ${total[key]}`);
}

// a rep's tapped hits in one line ("Hits A 4 · C 1 · NS 1"), for the "Rep N saved" line
function hitsLine(config: SkillSessionConfig, rep: SkillRep) {
  const parts = hitParts(config, rep);
  return parts.length ? ` · Hits ${parts.join(' · ')}` : '';
}

// " · Group 2.5 in" in a rep's line, at a distance whose goal is a group size and once two hits or more are tapped: a measure to
// compare with the goal, not a verdict (user, 2026-12-08: "Don't think of these "standards" for the skills as pass or fail")
function groupLine(config: SkillSessionConfig, rep: SkillRep, goal?: HitGoal) {
  if (goal?.kind !== 'group') return '';
  const width = groupWidth(repTapsOf(config, rep).taps);
  return width === undefined ? '' : ` · Group ${inches(width)} in`;
}

function Coaching({ label, lines, count, of }: { label: string; lines: string[]; count: number; of: number }) {
  return (
    <View style={styles.coaching}>
      <Text style={styles.summaryLine}>Most common: {label}, in {count} of {plural(of)}.</Text>
      <Text style={styles.heading}>What to try</Text>
      {lines.map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
    </View>
  );
}

// mistake buttons grouped by the target they apply to, in the order the groups first appear
function groupsOf(faults: SkillFault[]) {
  const groups: Array<{ group?: string; faults: SkillFault[] }> = [];
  faults.forEach((fault) => {
    const existing = groups.find((item) => item.group === fault.group);
    if (existing) existing.faults.push(fault); else groups.push({ group: fault.group, faults: [fault] });
  });
  return groups;
}

const average = (values: number[]) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : undefined;

// Guided rep logging (user, 2026-12-09: "the process of logging each rep is kind of clunky and burdensome. I want it to be guided and
// easy with minimal searching/scrolling"; "Yes" to the mockup, design/rep-logging-proposal.png). A session runs as pages:
//   setup   the choices for the whole session (Distance, Tap hits, Times), shared drop-downs, remembered per drill; skipped when the
//           drill has nothing to choose
//   rep     one page per rep that fits a phone screen: tap the hit(s), then the call (Clean / Not clean, the mistakes opening in
//           place), then the time if Times is on; Finish and Next rep in a bar fixed at the bottom; after Next a "Rep N saved" line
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
  [NO_TAPS]: 'Log only your call on each rep. Quickest, but no hit patterns from this session.',
};
const TIMES = ['Off', 'On'];
type Draft = { result?: 'clean' | 'not'; picked: string[]; time: string; taps: Tap[][]; note: string };
const emptyDraft: Draft = { picked: [], time: '', taps: [], note: '' };

// a hits-only drill's hits read for coaching: the Rhythm Drill against its own corrections, the others against the transition drills'
const readHitsOf = (config: SkillSessionConfig, targets: Tap[][]) => (config.rhythm
  ? readRhythmHits(targets, (id) => config.faults.find((fault) => fault.id === id)?.tryThis ?? [])
  : readTransitionHits(targets));
const allAOf = (config: SkillSessionConfig) => (config.rhythm ? rhythmAllAReading : allAReading);

// The Train button on a course card (user, 2026-11-27: "Train Exit") opens the session for that part of the drill.
export function SkillSessionModal({ drill, variant, editSession, onClose, onSave }: { drill: Drill; variant?: string; editSession?: TrainingSession; onClose: () => void; onSave: (session: NewSession) => void }) {
  return <SkillSessionLog drill={drill} lockedVariant={variant} editSession={editSession} onClose={onClose} onSave={onSave} />;
}

// Log a session of reps on a fundamentals drill: each rep's hits (optional), the shooter's call, Clean or Not clean, and for a rep that
// was not clean the mistake(s) seen, if known (user, 2026-12-03: the result first, the mistakes as its optional why). lockedVariant:
// the part of the drill this session trains (from its Train button).
// editSession (app review I5): a saved session opened again on its Results page, its reps, notes, photo and distance filled in
export function SkillSessionLog({ drill, lockedVariant, editSession, onClose, onSave }: { drill: Drill; lockedVariant?: string; editSession?: TrainingSession; onClose: () => void; onSave: (session: NewSession) => void }) {
  const config = skillSessionConfigs[drill.id]!;
  const sessionKey = keptKey(drill.id, lockedVariant);
  const [kept] = useState(() => (editSession ? undefined : keptSession(drill.id, lockedVariant)));
  const [resumed, setResumed] = useState(Boolean(kept));
  // one scroll handle for every page of the session: the page is created once, and on the web its scroll area takes the handle only then
  const scrollRef = useRef<ScrollView>(null);
  const [distance, setDistance] = useState(kept?.distance ?? editSession?.distance ?? drill.distanceChoices?.[0]);
  const [variant, setVariant] = useState(lockedVariant ?? kept?.variant ?? editSession?.reps?.[0]?.variant ?? config.variants?.[0]?.name);
  const [tapChoice, setTapMode] = useState(kept?.tapMode ?? EACH_REP);
  // a drill logged as hits only taps every rep's hits: tapping is the log (user, 2026-12-15)
  const hitsOnly = Boolean(config.hitsOnly);
  const tapMode = hitsOnly ? EACH_REP : tapChoice;
  const [times, setTimes] = useState(kept?.times ?? 'Off');
  const tapTargets = tapTargetsFor(config, variant);
  const timedLabel = config.variants?.find((item) => item.name === variant)?.timed ?? config.timed;
  const choosePart = Boolean(config.variants && !lockedVariant);
  // asked, never assumed (user, 2026-12-15: "ask the user how many targets he is going to use ... instead of just assuming the number"):
  // no choice until one is picked (or kept from the last session), and Start rep 1 waits for it
  const chooseTargets = Boolean(config.targetChoices && !config.variants);
  // the Rhythm Drill asks its rhythm on every rep and taps every rep, so it has nothing to choose before rep 1
  const hasSetup = Boolean(drill.distanceChoices || (tapTargets.length && !hitsOnly) || (timedLabel && !config.rhythm) || choosePart || chooseTargets);
  const [stage, setStage] = useState<Stage>(editSession ? 'results' : kept || !hasSetup ? 'rep' : 'setup');
  const [reps, setReps] = useState<SkillRep[]>(editSession?.reps ?? kept?.reps ?? []);
  // every rep is kept on the phone as it is logged (not while a saved session is edited)
  useEffect(() => {
    if (editSession) return;
    keepSession(sessionKey, reps.length ? { day: today(), reps, variant, distance, tapMode, times } : undefined);
  }, [reps]);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [targetIndex, setTargetIndex] = useState(0);
  // the rep being edited from the Results page, and the rep just saved (its "Rep N saved" line with Undo)
  const [editing, setEditing] = useState<number | null>(null);
  const [justSaved, setJustSaved] = useState<number | null>(null);
  const [endTaps, setEndTaps] = useState<Tap[][]>([]);
  const [photoUri, setPhotoUri] = useState<string | undefined>(editSession?.photoUri);
  const [notes, setNotes] = useState(editSession?.notes ?? '');

  // last session's choices for this drill
  useEffect(() => {
    if (editSession || kept) return;
    loadClassifierHhf().then((store) => {
      const kept = store.skillSetup?.[drill.id];
      if (!kept) return;
      if (kept.distance && drill.distanceChoices?.includes(kept.distance)) setDistance(kept.distance);
      if (kept.tapHits && TAP_MODES.includes(kept.tapHits)) setTapMode(kept.tapHits);
      if (kept.times && TIMES.includes(kept.times)) setTimes(kept.times);
      if (kept.part && !lockedVariant && config.variants?.some((item) => item.name === kept.part)) setVariant(kept.part);
      if (kept.part && config.targetChoices?.some((item) => item.name === kept.part)) setVariant(kept.part);
    });
  }, [drill.id]);

  const goal = hitGoalFor(drill.id, distance);
  const timeGoal = config.timeGoal && config.timeGoal.distance === distance ? config.timeGoal.words : undefined;
  const options = faultsFor(config, variant);
  const tapEach = tapMode === EACH_REP && tapTargets.length > 0;
  // a drill logged as notes (Sight Tracking): no call to make, so Next rep is always open, and Finish keeps the rep only once something
  // is written or picked on it
  const noteMode = config.note;
  const allTapped = (from: Draft) => tapTargets.length > 0 && tapTargets.every((item, index) => (from.taps[index]?.length ?? 0) >= item.rounds);
  const ready = noteMode ? true : hitsOnly ? allTapped(draft) : Boolean(draft.result);
  const written = (from: Draft) => (noteMode ? Boolean(from.note.trim() || from.picked.length) : hitsOnly ? from.taps.some((taps) => taps?.length) : Boolean(from.result));
  const timed = Boolean(timedLabel) && (config.rhythm || times === 'On');
  const clean = reps.filter(repIsClean).length;
  const counts = useMemo(() => countFaults(config, reps), [config, reps]);
  const unexplained = unexplainedCount(config, reps);
  const repNumber = (editing ?? reps.length) + 1;
  const targetName = (index: number) => tapTargets[index]?.name ?? `Target ${index + 1}`;
  const eyebrow = [drill.name, distance, choosePart || lockedVariant ? variant : undefined].filter(Boolean).join(' · ');

  const start = () => {
    loadClassifierHhf().then((store) => saveClassifierHhf({ ...store, skillSetup: { ...store.skillSetup, [drill.id]: { distance, tapHits: tapMode, times, part: choosePart || chooseTargets ? variant : undefined } } }));
    setStage('rep');
  };
  const repOf = (from: Draft): SkillRep => {
    const isClean = from.result === 'clean';
    const seconds = Number(from.time);
    const hits = tapTargets.map((target, index) => ({ ...(target.name ? { target: target.name } : {}), taps: from.taps[index] ?? [] })).filter((hit) => hit.taps.length);
    const extras = { ...(timed && seconds > 0 ? { seconds } : {}), ...(hits.length ? { hits } : {}) };
    if (noteMode) return { variant, faults: from.picked, ...(from.note.trim() ? { note: from.note.trim() } : {}), ...extras };
    if (hitsOnly) return { variant, faults: [], ...extras };
    return { variant, clean: isClean, faults: isClean ? [] : from.picked, ...extras };
  };
  const draftOf = (rep: SkillRep): Draft => ({
    result: noteMode ? undefined : repIsClean(rep) ? 'clean' : 'not', picked: rep.faults, time: rep.seconds ? String(rep.seconds) : '',
    taps: tapTargets.map((target) => rep.hits?.find((hit) => hit.target === target.name)?.taps ?? []), note: rep.note ?? '',
  });
  const fresh = () => { setDraft(emptyDraft); setTargetIndex(0); scrollRef.current?.scrollTo({ y: 0, animated: false }); };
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
    setDraft(draftOf(last)); setTargetIndex(0); setJustSaved(null);
  };
  const finish = () => {
    const all = written(draft) ? [...reps, repOf(draft)] : reps;
    if (written(draft)) setReps(all);
    setJustSaved(null); fresh();
    if (!all.length) return;
    setStage(tapMode === AT_END && tapTargets.length ? 'taps' : 'results');
  };
  const edit = (index: number) => { setEditing(index); setDraft(draftOf(reps[index]!)); setTargetIndex(0); setJustSaved(null); setStage('rep'); };
  const saveEdit = () => {
    if (editing === null || !ready) return;
    setReps((current) => current.map((rep, index) => (index === editing ? repOf(draft) : rep)));
    setEditing(null); fresh(); setStage('results');
  };
  const cancelEdit = () => { setEditing(null); fresh(); setStage('results'); };
  const setTaps = (index: number, next: Tap[]) => {
    setDraft((current) => { const taps = tapTargets.map((_, i) => current.taps[i] ?? []); taps[index] = next; return { ...current, taps }; });
    // guided: once a target's hits are all marked and the rep's call is made, the next target comes up (user, 2026-12-15: "Make it
    // wait for the clean/not clean call first")
    const target = tapTargets[index];
    if ((draft.result || hitsOnly) && target && next.length >= target.rounds && index < tapTargets.length - 1) setTargetIndex(index + 1);
  };
  // the next target that still needs hits, after the one shown
  const nextOpenTarget = (taps: Tap[][]) => tapTargets.findIndex((target, i) => i > targetIndex && (taps[i]?.length ?? 0) < target.rounds);
  const chooseResult = (value: 'clean' | 'not') => {
    setDraft((current) => ({ ...current, result: value, picked: value === 'clean' ? [] : current.picked }));
    // the call made on a finished target brings up the next one
    const shown = tapTargets[targetIndex];
    if (!draft.result && shown && (draft.taps[targetIndex]?.length ?? 0) >= shown.rounds) {
      const open = nextOpenTarget(draft.taps);
      if (open >= 0) setTargetIndex(open);
    }
  };
  // guided: once every hit of the rep is marked, the page scrolls on to the call (user, 2026-12-09, on a phone: "after I tap, I then need
  // to scroll down after the "undo last/clear all" options appear")
  const hitsDone = tapMode === EACH_REP && tapTargets.length > 0 && tapTargets.every((item, index) => (draft.taps[index]?.length ?? 0) >= item.rounds);
  useEffect(() => {
    if (!hitsDone || stage !== 'rep') return undefined;
    const timer = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120);
    return () => clearTimeout(timer);
  }, [hitsDone, stage]);
  // guided: when the mistakes open under Not clean, the page scrolls them into view above the bottom bar (after they have been laid out)
  useEffect(() => {
    if (draft.result !== 'not' || stage !== 'rep') return undefined;
    const timer = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120);
    return () => clearTimeout(timer);
  }, [draft.result, stage]);
  const toggle = (id: string) => setDraft((current) => ({ ...current, picked: current.picked.includes(id) ? current.picked.filter((item) => item !== id) : [...current.picked, id] }));
  const sessionOf = (): NewSession => {
    const secondsList = reps.map((rep) => rep.seconds).filter((value): value is number => value !== undefined);
    // every tapped hit of the session on one target, for Hit patterns on the drill page (no-shoot hits left out: they are not hits
    // on the target): each rep's, or the hits tapped once at the end
    const tapHits = tapMode === AT_END
      ? tapTargets.flatMap((target, index) => (endTaps[index] ?? []).filter((tap) => zoneWithNoShoot(tap, target.noShoot) !== 'ns'))
      : reps.flatMap((rep) => repTapsOf(config, rep).taps);
    // a drill logged as hits only counts A hits of all hits (History shows "A hits")
    const zones = hitsOnly ? reps.flatMap((rep) => repTapsOf(config, rep).taps) : [];
    return {
      drillId: drill.id, hits: hitsOnly ? zones.filter((tap) => zoneOf(tap) === 'a').length : noteMode ? reps.length : clean, shots: hitsOnly ? zones.length : reps.length, penalties: 0, firearm: '', notes, ...(drill.distanceChoices && distance ? { distance } : {}),
      timeSeconds: average(secondsList), reps, ...(photoUri ? { photoUri } : {}), ...(tapHits.length ? { tapHits } : {}),
    };
  };
  // the page then closes and the drill page shows "Saved to History." (user, 2026-12-05)
  const save = () => { const session = sessionOf(); keepSession(sessionKey, undefined); onSave(session); };
  // a session continued from earlier can be started again from rep 1
  const startOver = () => confirmThen('Start over?', `The ${plural(reps.length)} logged earlier will be cleared.`, 'Start over', () => {
    setReps([]); setResumed(false); setJustSaved(null); fresh(); setStage(hasSetup ? 'setup' : 'rep');
  });
  const faultNames = (rep: SkillRep) => rep.faults.map((id) => config.faults.find((fault) => fault.id === id)?.label).filter(Boolean).join(', ');
  const repSummary = (rep: SkillRep) => hitsOnly ? `${rep.seconds ? `${rep.seconds.toFixed(2)} s · ` : ''}${hitParts(config, rep).join(' · ') || 'No hits'}` : noteMode ? [rep.note ?? 'No note', faultNames(rep)].filter(Boolean).join(' · ') : `${rep.seconds ? `${rep.seconds.toFixed(2)} s · ` : ''}${repIsClean(rep) ? 'Clean' : `Not clean${rep.faults.length ? `: ${rep.faults.map((id) => config.faults.find((fault) => fault.id === id)?.label).filter(Boolean).join(', ')}` : ''}`}${hitsLine(config, rep)}${groupLine(config, rep, goal)}`;
  const footer = (left: { label: string; onPress: () => void } | null, right: { label: string; onPress: () => void; disabled?: boolean }) => (
    <>
      {left ? <View style={styles.flexOne}><SecondaryButton label={left.label} onPress={left.onPress} /></View> : null}
      <View style={styles.flexTwo}><PrimaryButton disabled={right.disabled} label={right.label} onPress={right.onPress} /></View>
    </>
  );

  if (stage === 'setup') {
    return (
      <SheetPage eyebrow={drill.name} title="New session" onClose={onClose} scrollRef={scrollRef} footer={footer(null, { label: 'Start rep 1', onPress: start, disabled: chooseTargets && !variant })}>
        <Card style={styles.card}>
          {choosePart ? <Dropdown label="Part" value={variant ?? config.variants![0]!.name} options={config.variants!.map((item) => item.name)} onChange={setVariant} /> : null}
          {chooseTargets ? <Dropdown label="Targets" value={variant ?? 'Choose'} options={config.targetChoices!.map((item) => item.name)} onChange={setVariant} /> : null}
          {drill.distanceChoices && distance ? <Dropdown label="Distance" value={distance} options={drill.distanceChoices} onChange={setDistance} /> : null}
          {goal || timeGoal ? <Text style={styles.muted}>Goal at {distance}: {[goal?.words, timeGoal].filter(Boolean).join(', with ')}.</Text> : null}
          {!hitsOnly && (tapTargets.length || chooseTargets) ? (
            <>
              <Dropdown label="Tap hits" value={tapMode} options={TAP_MODES} notes={TAP_NOTES} onChange={setTapMode} />
              <Text style={styles.muted}>{TAP_NOTES[tapMode]}{goal && tapMode === NO_TAPS ? ' The goal needs your hits tapped.' : ''}</Text>
            </>
          ) : null}
          {timedLabel ? <Dropdown label="Times" value={times} options={TIMES} onChange={setTimes} /> : null}
          {config.repsNote ? <Text style={styles.muted}>{config.repsNote}</Text> : null}
          <Text style={styles.muted}>These choices are kept for your next session.</Text>
        </Card>
      </SheetPage>
    );
  }

  if (stage === 'taps') {
    return (
      <SheetPage eyebrow={eyebrow} title="Tap your hits" onClose={onClose} scrollRef={scrollRef} footer={footer({ label: 'Back', onPress: () => setStage('rep') }, { label: 'See results', onPress: () => setStage('results') })}>
        <Card style={styles.card}>
          <Text style={styles.muted}>Tap every hit of the session ({plural(reps.length)}). Outside the target is a miss.{tapTargets.some((target) => target.noShoot) ? ' A tap on the white no-shoot is an NS.' : ''}</Text>
          {tapTargets.map((target, index) => (
            <View key={target.name ?? index} style={styles.group}>
              {tapTargets.length > 1 ? <Text style={styles.heading}>{targetName(index)}</Text> : null}
              <TargetTapPad noShoot={target.noShoot} prompt={null} tip={index === 0} rounds={target.rounds * reps.length} taps={endTaps[index] ?? []} onChange={(next) => setEndTaps((current) => {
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
    const sessionHits = sessionOf().tapHits ?? [];
    const hits = sessionHits.length ? readHits(sessionHits, goal) : undefined;
    const seconds = reps.map((rep) => rep.seconds).filter((value): value is number => value !== undefined);
    const timeName = (timedLabel ?? '').replace(/\s*\(.*\)$/, '').toLowerCase();
    // a drill logged as hits only: its hits poured together target by target, read for the transition mistakes they show
    const transition = hitsOnly ? readHitsOf(config, (() => {
      const byTarget = new Map<string, Tap[]>();
      reps.forEach((rep) => (rep.hits ?? []).forEach((hit) => byTarget.set(hit.target ?? '', [...(byTarget.get(hit.target ?? '') ?? []), ...hit.taps])));
      return [...byTarget.values()];
    })()) : undefined;
    const stats: ResultStat[] = [
      transition ? { value: `${transition.aHits} of ${transition.total}`, label: 'A hits' } : noteMode ? { value: String(reps.length), label: reps.length === 1 ? 'rep' : 'reps' } : { value: `${clean} of ${reps.length}`, label: 'clean reps' },
      ...(goal?.kind === 'group' && hits?.span ? [{ value: `${inches(hits.span)} in`, label: 'group', goal: goal.short }] : []),
      ...(goal && hits?.check ? [{ value: `${hits.check.outside.length} of ${hits.taps.length}`, label: 'hits outside the goal', goal: goal.kind === 'all-a' ? goal.short : undefined }] : []),
      // the Rhythm Drill speeds up rep by rep, so its fastest rhythm says more than an average
      ...(seconds.length && config.rhythm ? [{ value: `${Math.min(...seconds).toFixed(2)} s`, label: `fastest ${timeName}` }] : []),
      ...(seconds.length && !config.rhythm ? [{ value: `${average(seconds)!.toFixed(2)} s`, label: `avg ${timeName}`, goal: config.timeGoal && config.timeGoal.distance === distance ? config.timeGoal.short : undefined }] : []),
    ];
    // mistakes the hits cannot show (tunnel vision, finding center): one general item, the drill's own lines
    const shown = config.rhythm ? ['dragged', 'late', 'wrong-spot'] : ['dragged', 'early', 'overswing', 'vertical', 'under-confirmed', 'over-confirmed'];
    const unseen = config.faults.filter((fault) => !shown.includes(fault.id));
    const mistakes: WorkOnItem[] = transition ? [
      ...transition.readings.map((reading) => ({ title: reading.title, note: reading.unit === 'targets' ? `${reading.count} ${reading.count === 1 ? 'target' : 'targets'}` : `${reading.count} of ${transition.total} hits`, lines: reading.lines })),
      ...(transition.total && transition.aHits === transition.total ? [{ title: 'All A hits', note: `${transition.total} of ${transition.total} hits`, lines: allAOf(config) }] : []),
      ...(unseen.length ? [{ title: 'Also watch for', note: 'hits do not show these', lines: unseen.flatMap((fault) => [`${fault.label}: ${fault.tryThis[0] ?? ''}`]) }] : []),
    ] : [
      ...counts.map(({ fault, count }) => ({ title: fault.label, note: `${count} of ${plural(reps.length)}`, lines: fault.tryThis })),
      ...(unexplained ? [{ title: 'No mistake picked', note: `${unexplained} of ${plural(reps.length)}`, lines: unexplainedAdvice(config) }] : []),
    ];
    // the reps table's columns: hits and group only when reps were tapped one by one, the time when any rep has one
    const zonesOf = (rep: SkillRep) => hitParts(config, rep).join('\n');
    const groupOf = (rep: SkillRep) => (goal?.kind === 'group' ? groupWidth(repTapsOf(config, rep).taps) : undefined);
    const showHits = reps.some((rep) => zonesOf(rep));
    const showGroup = reps.some((rep) => groupOf(rep) !== undefined);
    const timeHead = /split/i.test(timeName) ? 'Split' : /rhythm/i.test(timeName) ? 'Rhythm' : 'Time';
    return (
      <SheetPage eyebrow={eyebrow} title={editSession ? 'Edit result' : 'Results'} onClose={onClose} scrollRef={scrollRef} footer={footer({ label: 'Back', onPress: () => setStage(tapMode === AT_END && tapTargets.length ? 'taps' : 'rep') }, { label: `Save session (${plural(reps.length)})`, onPress: save })}>
        <View style={styles.wrap}>
          <SessionResultCard goal={goal} hits={hits} stats={stats} />
          {/* a drill logged as notes with no mistakes and no hits has nothing to work on here; its tips come before the first rep
              (Sight Tracking, user, 2026-12-12) */}
          {(noteMode || !config.faults.length) && !mistakes.length && !hits ? null : (
            <WorkOnCard empty="Every rep was clean. Push the pace until mistakes show." hits={transition ? undefined : hits} mistakes={mistakes}
              sightTracking={drill.id !== SIGHT_TRACKING_ID && hasGripFault(reps.flatMap((rep) => rep.faults))} offerSightTracking={drill.id !== SIGHT_TRACKING_ID} />
          )}
          <Card style={styles.card}>
            <Text style={styles.title}>Reps</Text>
            <View>
              <View style={styles.tableRow}>
                <Text style={[styles.tableHead, styles.repNumber]}>#</Text>
                {hitsOnly ? null : <Text style={[styles.tableHead, styles.callCell]}>{noteMode ? 'Note' : 'Call'}</Text>}
                {showHits ? <Text style={[styles.tableHead, styles.numberCell, hitsOnly && styles.flexOne]}>Hits</Text> : null}
                {showGroup ? <Text style={[styles.tableHead, styles.numberCell]}>Group</Text> : null}
                {seconds.length ? <Text style={[styles.tableHead, styles.numberCell]}>{timeHead}</Text> : null}
                <View style={styles.rowChevron} />
              </View>
              {reps.map((rep, index) => {
                const width = groupOf(rep);
                const mistakeNames = faultNames(rep);
                return (
                  <Pressable accessibilityLabel={`Change rep ${index + 1}`} accessibilityRole="button" key={index} onPress={() => edit(index)} style={({ pressed }) => [styles.tableRow, styles.tableLine, pressed && styles.pressed]}>
                    <Text style={[styles.tableCell, styles.repNumber]}>{index + 1}</Text>
                    {hitsOnly ? null : <View style={styles.callCell}>
                      <Text style={styles.tableCell}>{noteMode ? rep.note ?? '–' : repIsClean(rep) ? 'Clean' : 'Not clean'}</Text>
                      {mistakeNames ? <Text style={styles.callNote}>{mistakeNames}</Text> : null}
                    </View>}
                    {showHits ? <Text style={[styles.tableCell, styles.numberCell, hitsOnly && styles.flexOne]}>{zonesOf(rep) || '–'}</Text> : null}
                    {showGroup ? <Text style={[styles.tableCell, styles.numberCell]}>{width === undefined ? '–' : `${inches(width)} in`}</Text> : null}
                    {seconds.length ? <Text style={[styles.tableCell, styles.numberCell]}>{rep.seconds ? `${rep.seconds.toFixed(2)} s` : '–'}</Text> : null}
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
          {noteMode ? null : <Field small label="Notes (optional)" multiline onChangeText={setNotes} placeholder="What did you notice?" value={notes} />}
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
  const rounds = tapTargets.reduce((sum, item) => sum + item.rounds, 0);
  const saved = justSaved !== null && editing === null ? reps[justSaved] : undefined;
  return (
    <SheetPage
      eyebrow={eyebrow}
      title={`Rep ${repNumber}`}
      onClose={onClose}
      scrollRef={scrollRef}
      footer={editing !== null
        ? footer({ label: 'Cancel', onPress: cancelEdit }, { label: 'Save rep', onPress: saveEdit, disabled: !ready })
        : footer({ label: 'Finish', onPress: finish }, { label: 'Next rep →', onPress: nextRep, disabled: !ready })}
    >
      <View style={styles.wrap}>
        {saved ? (
          <View style={[styles.statusRow, styles.savedRow]}>
            <Text style={[styles.statusText, styles.flexOne]}><Text style={styles.savedKey}>Rep {justSaved! + 1} saved:</Text> {repSummary(saved)}</Text>
            <Pressable accessibilityRole="button" hitSlop={8} onPress={undo}><Text style={styles.editLink}>Undo</Text></Pressable>
          </View>
        ) : reps.length && editing === null ? (
          <View style={styles.statusRow}>
            <Text style={[styles.statusText, styles.flexOne]}><Text style={styles.statusStrong}>{plural(reps.length)}</Text>{noteMode || hitsOnly ? '' : ` · ${clean} clean`}</Text>
            {resumed ? <Pressable accessibilityRole="button" hitSlop={8} onPress={startOver}><Text style={styles.editLink}>Start over</Text></Pressable> : null}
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
        <Card style={styles.card}>
          {tapEach && target ? (
            <>
              {stepTitle(rounds === 1 ? 'Tap your hit' : `Tap your ${rounds} hits`, hitsDone)}
              {repNumber === 1 ? <Text style={styles.muted}>Outside the target is a miss.{target.noShoot ? ' A tap on the white no-shoot is an NS.' : ''}</Text> : null}
              {tapTargets.length > 1 ? <Dropdown compact label="Target" value={targetName(targetIndex)} options={tapTargets.map((_, index) => targetName(index))} onChange={(name) => setTargetIndex(Math.max(0, tapTargets.findIndex((_, index) => targetName(index) === name)))} /> : null}
              <TargetTapPad key={targetIndex} noShoot={target.noShoot} prompt={null} rounds={target.rounds} taps={draft.taps[targetIndex] ?? []} width={TAP_W_REP} onChange={(next) => setTaps(targetIndex, next)} />
            </>
          ) : null}
          {noteMode ? (
            <>
              {stepTitle(noteMode.label, Boolean(draft.note.trim()))}
              <Field label="What you saw (optional)" multiline onChangeText={(note) => setDraft((current) => ({ ...current, note }))} placeholder={noteMode.placeholder} value={draft.note} />
              {options.length ? <Text style={styles.muted}>What went wrong? (optional, pick any)</Text> : null}
              <View style={styles.chips}>
                {options.map((fault) => {
                  const active = draft.picked.includes(fault.id);
                  return (
                    <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} key={fault.id} onPress={() => toggle(fault.id)} style={[styles.chip, active && styles.chipActive]}>
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>{fault.chip ?? fault.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          ) : hitsOnly ? null : stepTitle('Your call', Boolean(draft.result))}
          {noteMode || hitsOnly ? null : <View style={styles.resultRow}>
            {(['clean', 'not'] as const).map((value) => {
              const active = draft.result === value;
              return (
                <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} key={value} onPress={() => chooseResult(value)} style={[styles.chip, styles.resultChip, active && styles.chipActive]}>
                  <Text style={[styles.chipText, styles.resultText, active && styles.chipTextActive]}>{value === 'clean' ? 'Clean' : 'Not clean'}</Text>
                </Pressable>
              );
            })}
          </View>}
          {draft.result === 'not' && options.length ? <Text style={styles.muted}>What went wrong? (optional, pick any)</Text> : null}
          {draft.result === 'not' ? groupsOf(options).map(({ group, faults }) => (
            <View key={group ?? 'all'} style={styles.group}>
              {group ? <Text style={styles.heading}>{group}</Text> : null}
              <View style={styles.chips}>
                {faults.map((fault) => {
                  const active = draft.picked.includes(fault.id);
                  return (
                    <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} key={fault.id} onPress={() => toggle(fault.id)} style={[styles.chip, active && styles.chipActive]}>
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>{fault.chip ?? fault.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )) : null}
          {timed && timedLabel ? (
            <>
              {stepTitle(config.rhythm ? 'Your target split' : 'Your time', Boolean(draft.time))}
              <Field keyboardType="decimal-pad" label={timedLabel} onChangeText={(time) => setDraft((current) => ({ ...current, time }))} placeholder="0.00" value={draft.time} />
            </>
          ) : null}
        </Card>
      </View>
    </SheetPage>
  );
}

// Across sessions: how often each mistake came up in the last few sessions, the book's fix for the most common one, and the
// average timed rep (e.g. Entry) per session.
export function SkillFaultTrend({ drill, sessions }: { drill: Drill; sessions: TrainingSession[] }) {
  const config = skillSessionConfigs[drill.id];
  if (!config) return null;
  const recent = sessions.filter((session) => session.reps?.length).sort((a, b) => a.completedAt.localeCompare(b.completedAt)).slice(-RECENT_SESSIONS);
  if (!recent.length) return null;
  const reps = recent.flatMap((session) => session.reps!);
  const counts = countFaults(config, reps);
  const unexplained = unexplainedCount(config, reps);
  // the most common item: a mistake, or not-clean reps with no mistake selected when those are more frequent
  const top = counts[0] && counts[0].count >= unexplained ? { label: counts[0].fault.label, lines: counts[0].fault.tryThis, count: counts[0].count }
    : unexplained ? { label: 'not clean with no mistake selected', lines: unexplainedAdvice(config), count: unexplained } : undefined;
  const timedName = config.variants?.find((item) => item.timed)?.name ?? (config.timed ? 'Run' : undefined);
  const latestNotes = recent[recent.length - 1]!.reps!.flatMap((rep) => (rep.note ? [rep.note] : []));
  // a grip mistake in these sessions suggests Sight Tracking (user, 2026-12-12)
  const gripFault = drill.id !== SIGHT_TRACKING_ID && hasGripFault(counts.map(({ fault }) => fault.id));
  const times = recent.map((session) => average(session.reps!.filter((rep) => rep.seconds).map((rep) => rep.seconds!))).filter((value): value is number => value !== undefined);
  // a drill logged as hits only: its A hits and what its hits read most often, in place of the mistakes logged (2026-12-15)
  if (config.hitsOnly) {
    const byTarget = new Map<string, Tap[]>();
    recent.forEach((session, index) => session.reps!.forEach((rep) => (rep.hits ?? []).forEach((hit) => {
      const key = `${index}:${hit.target ?? ''}`;
      byTarget.set(key, [...(byTarget.get(key) ?? []), ...hit.taps]);
    })));
    const read = readHitsOf(config, [...byTarget.values()]);
    const fastest = recent.map((session) => session.reps!.map((rep) => rep.seconds).filter((value): value is number => Boolean(value))).filter((list) => list.length).map((list) => Math.min(...list));
    const first = read.readings[0];
    return (
      <Card style={styles.trendCard}>
        <Text style={styles.title}>Your hits</Text>
        <Text style={styles.muted}>Your last {recent.length === 1 ? 'session' : `${recent.length} sessions`}: {plural(reps.length)}, {read.aHits} of {read.total} hits A.</Text>
        {read.readings.map((reading) => <Text key={reading.id} style={styles.line}>• {reading.title}: {reading.count} {reading.unit === 'targets' ? (reading.count === 1 ? 'target' : 'targets') : 'hits'}</Text>)}
        {first || (read.total && read.aHits === read.total) ? (
          <View style={styles.coaching}>
            <Text style={styles.heading}>What to try</Text>
            {(first ? first.lines : allAOf(config)).map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
          </View>
        ) : null}
        {config.rhythm && fastest.length ? <Text style={styles.muted}>Fastest target split, by session: {fastest.map((value) => value.toFixed(2)).join(' → ')} s</Text> : null}
        {!config.rhythm && timedName && times.length ? <Text style={styles.muted}>{timedName} time, session average: {times.map((value) => value.toFixed(2)).join(' → ')} s</Text> : null}
      </Card>
    );
  }
  return (
    <Card style={styles.trendCard}>
      <Text style={styles.title}>{config.faults.length ? 'Common mistakes' : config.note ? 'Your notes' : 'Your results'}</Text>
      <Text style={styles.muted}>Your last {recent.length === 1 ? 'session' : `${recent.length} sessions`}: {plural(reps.length)}{config.note ? '' : `, ${reps.filter(repIsClean).length} clean`}.</Text>
      {counts.map(({ fault, count }) => (
        <View key={fault.id} style={styles.barRow}>
          <Text style={styles.barLabel}>{fault.label}</Text>
          <View style={styles.barTrack}><View style={[styles.bar, { width: `${Math.round((count / reps.length) * 100)}%` }]} /></View>
          <Text style={styles.barCount}>{count}</Text>
        </View>
      ))}
      {unexplained ? (
        <View style={styles.barRow}>
          <Text style={styles.barLabel}>{NO_MISTAKE}</Text>
          <View style={styles.barTrack}><View style={[styles.bar, { width: `${Math.round((unexplained / reps.length) * 100)}%` }]} /></View>
          <Text style={styles.barCount}>{unexplained}</Text>
        </View>
      ) : null}
      {!counts.length && !unexplained && config.faults.length ? <Text style={styles.line}>{config.note ? 'No mistakes logged.' : 'No mistakes logged. Push the pace.'}</Text> : null}
      {top ? <Coaching label={top.label} lines={top.lines} count={top.count} of={reps.length} /> : null}
      {/* a drill with no mistakes to log compares its parts instead: clean reps and average time for each (Confirmation Drill,
          user, 2026-12-13); its general lines say what to look for */}
      {!config.faults.length && !config.note && config.variants ? (
        <View style={styles.coaching}>
          {config.variants.map(({ name }) => {
            const own = reps.filter((rep) => rep.variant === name);
            if (!own.length) return null;
            const time = average(own.filter((rep) => rep.seconds).map((rep) => rep.seconds!));
            return <Text key={name} style={styles.line}>• {name}: {own.filter(repIsClean).length} of {plural(own.length)} clean{time !== undefined ? `, ${time.toFixed(2)} s average` : ''}</Text>;
          })}
          {(config.unexplained ?? []).map((line) => <Text key={line} style={styles.muted}>{line}</Text>)}
        </View>
      ) : null}
      {/* a drill logged as notes: the latest session's notes, to compare what each grip did (Sight Tracking, 2026-12-12) */}
      {config.note && latestNotes.length ? (
        <View style={styles.coaching}>
          <Text style={styles.heading}>Latest notes</Text>
          {latestNotes.map((note, index) => <Text key={index} style={styles.line}>• {note}</Text>)}
        </View>
      ) : null}
      {gripFault ? (
        <View style={styles.coaching}>
          <Text style={styles.heading}>{sightTrackingTip.title}</Text>
          <Text style={styles.line}>{sightTrackingTip.line}</Text>
        </View>
      ) : null}
      {timedName && times.length ? (
        <Text style={styles.muted}>{timedName} time, session average: {times.map((value) => value.toFixed(2)).join(' → ')} s</Text>
      ) : null}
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
  numberCell: { textAlign: 'right', width: 52 },
  repNumber: { width: 20 },
  callCell: { flex: 1 },
  callNote: { color: colors.muted, fontSize: 12, fontWeight: '700', marginTop: 2 },
  rowChevron: { marginTop: 1, width: 16 },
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
