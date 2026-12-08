import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { repIsClean, repTapsOf, SkillFault, SkillSessionConfig, skillSessionConfigs, tapTargetsFor } from '../data/skillSessions';
import { inches } from '../data/hitGroups';
import { groupWidth, HitGoal, hitGoalFor } from '../data/hitGoals';
import { countTapZones, Tap } from '../data/uspsaTarget';
import { colors } from '../theme';
import { Drill, NewSession, SkillRep, TrainingSession } from '../types';
import { TAP_HOLD_HINT, TargetPhotoField, TargetTapPad } from './HitPatterns';
import { Card, Dropdown, Field, PrimaryButton, SecondaryButton, SheetPage } from './Ui';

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
const unexplainedCount = (config: SkillSessionConfig, reps: SkillRep[]) =>
  reps.filter((rep) => !repIsClean(rep) && !rep.faults.some((id) => config.faults.some((fault) => fault.id === id))).length;

// what to try for not-clean reps with no mistake picked: the drill's general correction, or a nudge to spot the mistake next time
const unexplainedAdvice = (config: SkillSessionConfig) => config.unexplained ?? ['On the next reps, watch closely for what goes wrong, then select it.'];
const NO_MISTAKE = 'No mistake selected';

const plural = (count: number) => `${count} ${count === 1 ? 'rep' : 'reps'}`;

// a rep's tapped hits in one line ("Hits A 4 · C 1 · NS 1"), zeros left out
function hitsLine(config: SkillSessionConfig, rep: SkillRep) {
  if (!rep.hits?.length) return '';
  const targets = tapTargetsFor(config, rep.variant);
  const total = { a: 0, c: 0, d: 0, m: 0, ns: 0 };
  rep.hits.forEach((hit) => {
    const counts = countTapZones(hit.taps, targets.find((target) => target.name === hit.target)?.noShoot);
    (Object.keys(total) as Array<keyof typeof total>).forEach((key) => { total[key] += counts[key]; });
  });
  const parts = (['a', 'c', 'd', 'm', 'ns'] as const).filter((key) => total[key]).map((key) => `${key.toUpperCase()} ${total[key]}`);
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

// The Train button on a course card (user, 2026-11-27: "Train Exit") opens a full-screen session log for that part of the drill.
export function SkillSessionModal({ drill, variant, onClose, onSave }: { drill: Drill; variant?: string; onClose: () => void; onSave: (session: NewSession) => void }) {
  return (
    <SheetPage eyebrow={drill.name} title={variant ? `Train ${variant}` : 'Training session'} onClose={onClose}>
      <SkillSessionLog drill={drill} lockedVariant={variant} onSave={onSave} />
    </SheetPage>
  );
}

// Log a session of reps on a fundamentals drill: mark each rep Clean or Not clean, and for a rep that was not clean the mistake(s) seen,
// if known (user, 2026-12-03: the result first, the mistakes as its optional why). lockedVariant: the part of the drill this session
// trains (from its Train button); without it the rep type is chosen per rep.
export function SkillSessionLog({ drill, lockedVariant, onSave }: { drill: Drill; lockedVariant?: string; onSave: (session: NewSession) => void }) {
  const config = skillSessionConfigs[drill.id]!;
  // the distance shot from, on drills with a hit goal per distance: the shared Distance drop-down, first on the form, as on Score
  // a run (user, 2026-12-08: "Build 1, 2 and 3")
  const [distance, setDistance] = useState(drill.distanceChoices?.[0]);
  const [variant, setVariant] = useState(lockedVariant ?? config.variants?.[0]?.name);
  const [result, setResult] = useState<'clean' | 'not'>();
  const [picked, setPicked] = useState<string[]>([]);
  const [time, setTime] = useState('');
  // the hits tapped for the rep being logged, one list per target (optional; user, 2026-12-05)
  const [repTaps, setRepTaps] = useState<Tap[][]>([]);
  const [tapOpen, setTapOpen] = useState(false);
  const [reps, setReps] = useState<SkillRep[]>([]);
  const [photoUri, setPhotoUri] = useState<string>();
  const [notes, setNotes] = useState('');
  // coaching is shown only when asked for (user, 2026-11-27), for the reps logged so far; a new rep hides it again
  const [showCoaching, setShowCoaching] = useState(false);
  useEffect(() => { setDistance(drill.distanceChoices?.[0]); setReps([]); setResult(undefined); setPicked([]); setTime(''); setRepTaps([]); setTapOpen(false); setPhotoUri(undefined); setNotes(''); setShowCoaching(false); }, [drill.id]);

  const timedLabel = config.variants?.find((item) => item.name === variant)?.timed ?? config.timed;
  const timedVariant = config.variants?.find((item) => item.timed)?.name;
  const options = faultsFor(config, variant);
  const tapTargets = tapTargetsFor(config, variant);
  const showTaps = tapOpen || repTaps.some((taps) => taps.length);
  const clean = reps.filter(repIsClean).length;
  const counts = useMemo(() => countFaults(config, reps), [config, reps]);
  const unexplained = unexplainedCount(config, reps);
  const goal = hitGoalFor(drill.id, distance);

  const chooseVariant = (name: string) => { setVariant(name); setResult(undefined); setPicked([]); setTime(''); setRepTaps([]); setTapOpen(false); };
  const chooseResult = (value: 'clean' | 'not') => { setResult(value); if (value === 'clean') setPicked([]); };
  const toggle = (id: string) => setPicked((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const addRep = () => {
    if (!result) return;
    const seconds = Number(time);
    const isClean = result === 'clean';
    const hits = tapTargets.map((target, index) => ({ ...(target.name ? { target: target.name } : {}), taps: repTaps[index] ?? [] })).filter((hit) => hit.taps.length);
    setReps((current) => [...current, { variant, clean: isClean, faults: isClean ? [] : picked, ...(timedLabel && seconds > 0 ? { seconds } : {}), ...(hits.length ? { hits } : {}) }]);
    setResult(undefined); setPicked([]); setTime(''); setRepTaps([]); setTapOpen(false); setShowCoaching(false);
  };
  const save = () => {
    const times = reps.map((rep) => rep.seconds).filter((value): value is number => value !== undefined);
    // every tapped hit of the session on one target, for Hit patterns on the drill page (no-shoot hits left out: they are not
    // hits on the target)
    const tapHits = reps.flatMap((rep) => repTapsOf(config, rep).taps);
    onSave({
      drillId: drill.id, hits: clean, shots: reps.length, penalties: 0, firearm: '', notes, ...(drill.distanceChoices && distance ? { distance } : {}),
      timeSeconds: average(times), reps, ...(photoUri ? { photoUri } : {}), ...(tapHits.length ? { tapHits } : {}),
    });
    // the session page then closes and the drill page shows "Saved" (user, 2026-12-05: Save returns to the drill page)
  };

  return (
    <View style={styles.wrap}>
      <Card style={styles.card}>
        {drill.distanceChoices && distance ? <Dropdown label="Distance" value={distance} options={drill.distanceChoices} onChange={setDistance} /> : null}
        {goal ? <Text style={styles.muted}>Goal at {distance}: {goal.words}. Tap your hits, and the drill page shows your group against the goal and where hits leave it.</Text> : null}
        <Text style={styles.muted}>Mark each rep Clean or Not clean.</Text>
        {config.variants && !lockedVariant ? (
          <Dropdown label="Part" value={variant ?? config.variants[0]!.name} options={config.variants.map((item) => item.name)} onChange={chooseVariant} />
        ) : null}
        <View style={styles.resultRow}>
          {(['clean', 'not'] as const).map((value) => {
            const active = result === value;
            return (
              <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} key={value} onPress={() => chooseResult(value)} style={[styles.chip, styles.resultChip, active && styles.chipActive]}>
                <Text style={[styles.chipText, styles.resultText, active && styles.chipTextActive]}>{value === 'clean' ? 'Clean' : 'Not clean'}</Text>
              </Pressable>
            );
          })}
        </View>
        {result === 'not' ? <Text style={styles.muted}>Select the mistake(s), if known.</Text> : null}
        {result === 'not' ? groupsOf(options).map(({ group, faults }) => (
          <View key={group ?? 'all'} style={styles.group}>
            {group ? <Text style={styles.heading}>{group}</Text> : null}
            <View style={styles.chips}>
              {faults.map((fault) => {
                const active = picked.includes(fault.id);
                return (
                  <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} key={fault.id} onPress={() => toggle(fault.id)} style={[styles.chip, active && styles.chipActive]}>
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{fault.chip ?? fault.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )) : null}
        {tapTargets.length ? (showTaps ? (
          <View style={styles.tapGroup}>
            <Text style={styles.muted}>Tap each hit; outside the target is a miss.{tapTargets.some((target) => target.noShoot) ? ' A tap on the white no-shoot is an NS.' : ''} {TAP_HOLD_HINT}</Text>
            {tapTargets.map((target, index) => (
              <View key={target.name ?? index} style={styles.group}>
                {target.name ? <Text style={styles.heading}>{target.name}</Text> : null}
                <TargetTapPad noShoot={target.noShoot} prompt={null} rounds={target.rounds} taps={repTaps[index] ?? []} onChange={(next) => setRepTaps((current) => {
                  const copy = tapTargets.map((_, i) => current[i] ?? []); copy[index] = next; return copy;
                })} />
              </View>
            ))}
          </View>
        ) : <SecondaryButton label={tapTargets.length > 1 ? 'Tap hits on the targets' : 'Tap hits on the target'} onPress={() => setTapOpen(true)} />) : null}
        {timedLabel ? <Field keyboardType="decimal-pad" label={timedLabel} onChangeText={setTime} placeholder="0.00" value={time} />
          : timedVariant && !lockedVariant ? <Text style={styles.muted}>{timedVariant} reps can be timed: choose {timedVariant} to enter a time.</Text> : null}
        <PrimaryButton disabled={!result} label="Add rep" onPress={addRep} />
        {reps.length ? (
          <View style={styles.repList}>
            <Text style={styles.summaryLine}>{reps.length} {reps.length === 1 ? 'rep' : 'reps'} · {clean} clean ({Math.round((clean / reps.length) * 100)}%)</Text>
            {reps.map((rep, index) => (
              <Text key={index} style={styles.repLine}>
                {index + 1}. {rep.variant ? `${rep.variant} · ` : ''}{rep.seconds ? `${rep.seconds.toFixed(2)} s · ` : ''}{repIsClean(rep) ? 'Clean' : `Not clean${rep.faults.length ? `: ${rep.faults.map((id) => config.faults.find((fault) => fault.id === id)?.label).filter(Boolean).join(', ')}` : ''}`}{hitsLine(config, rep)}{groupLine(config, rep, goal)}
              </Text>
            ))}
          </View>
        ) : null}
        {reps.length ? (
          // Undo as a full amber button, like the tap target's Undo / Clear (user, 2026-12-05; it was a small underlined link)
          <View style={styles.row}>
            <View style={styles.flexOne}><SecondaryButton accent label="Undo last rep" onPress={() => { setReps((current) => current.slice(0, -1)); setShowCoaching(false); }} /></View>
            <View style={styles.flexOne}><SecondaryButton label={showCoaching ? 'Hide coaching' : 'Get coaching'} onPress={() => setShowCoaching((current) => !current)} /></View>
          </View>
        ) : null}
        {showCoaching && reps.length ? (
          <View style={styles.coaching}>
            <Text style={styles.summaryLine}>Coaching for this session ({plural(reps.length)})</Text>
            {counts.map(({ fault, count }) => (
              <View key={fault.id} style={styles.coachItem}>
                <Text style={styles.heading}>{fault.label}: {count} of {plural(reps.length)}</Text>
                {fault.tryThis.map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
              </View>
            ))}
            {unexplained ? (
              <View style={styles.coachItem}>
                <Text style={styles.heading}>Not clean, no mistake selected: {unexplained} of {plural(reps.length)}</Text>
                {unexplainedAdvice(config).map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
              </View>
            ) : null}
            {!counts.length && !unexplained ? <Text style={styles.line}>Every rep was clean. Push the pace until mistakes show.</Text> : null}
          </View>
        ) : null}
      </Card>
      {reps.length ? (
        <Card style={styles.card}>
          <Text style={styles.title}>Save the session</Text>
          <TargetPhotoField uri={photoUri} onChange={setPhotoUri} />
          <Field label="Notes (optional)" multiline onChangeText={setNotes} placeholder="What did you notice?" value={notes} />
          <PrimaryButton label={`Save session (${reps.length} ${reps.length === 1 ? 'rep' : 'reps'})`} onPress={save} />
        </Card>
      ) : null}
    </View>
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
  const times = recent.map((session) => average(session.reps!.filter((rep) => rep.seconds).map((rep) => rep.seconds!))).filter((value): value is number => value !== undefined);
  return (
    <Card style={styles.trendCard}>
      <Text style={styles.title}>Common mistakes</Text>
      <Text style={styles.muted}>Your last {recent.length === 1 ? 'session' : `${recent.length} sessions`}: {plural(reps.length)}, {reps.filter(repIsClean).length} clean.</Text>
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
      {!counts.length && !unexplained ? <Text style={styles.line}>No mistakes logged. Push the pace.</Text> : null}
      {top ? <Coaching label={top.label} lines={top.lines} count={top.count} of={reps.length} /> : null}
      {timedName && times.length ? (
        <Text style={styles.muted}>{timedName} time, session average: {times.map((value) => value.toFixed(2)).join(' → ')} s</Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  card: { gap: 12 },
  trendCard: { gap: 10, marginTop: 12 },
  title: { color: colors.text, fontSize: 18, fontWeight: '900' },
  muted: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  row: { flexDirection: 'row', gap: 8 },
  group: { gap: 6 },
  tapGroup: { gap: 12 },
  flexOne: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 12, borderWidth: 1, minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  chipActive: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  chipText: { color: colors.muted, fontSize: 13, fontWeight: '800' },
  chipTextActive: { color: colors.accent },
  resultRow: { flexDirection: 'row', gap: 8 },
  resultChip: { alignItems: 'center', flex: 1, minHeight: 52 },
  resultText: { fontSize: 15 },
  repList: { gap: 4 },
  repLine: { color: colors.text, fontSize: 12, lineHeight: 18 },
  summaryLine: { color: colors.text, fontSize: 13, fontWeight: '800', lineHeight: 19 },
  coaching: { borderTopColor: colors.border, borderTopWidth: 1, gap: 3, paddingTop: 10 },
  coachItem: { gap: 3, marginTop: 4 },
  heading: { color: colors.accent, fontSize: 11, fontWeight: '900', marginTop: 4, textTransform: 'uppercase' },
  line: { color: colors.text, fontSize: 12, lineHeight: 18 },
  barRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  barLabel: { color: colors.text, fontSize: 12, width: 130 },
  barTrack: { backgroundColor: colors.surfaceRaised, borderRadius: 4, flex: 1, height: 8, overflow: 'hidden' },
  bar: { backgroundColor: colors.accent, height: 8 },
  barCount: { color: colors.muted, fontSize: 12, textAlign: 'right', width: 22 },
});
