import { useEffect, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { KeyboardAvoidingView, Modal, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SkillFault, SkillSessionConfig, skillSessionConfigs } from '../data/skillSessions';
import { colors } from '../theme';
import { Drill, NewSession, SkillRep, TrainingSession } from '../types';
import { SavedNote, useSavedNote } from './FiftyRoundWorksheet';
import { TargetPhotoField } from './HitPatterns';
import { Card, Field, Pill, PrimaryButton, SecondaryButton } from './Ui';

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

function Coaching({ fault, count, of }: { fault: SkillFault; count: number; of: number }) {
  return (
    <View style={styles.coaching}>
      <Text style={styles.summaryLine}>Most common: {fault.label}, in {count} of {of} {of === 1 ? 'rep' : 'reps'}.</Text>
      <Text style={styles.heading}>What to try</Text>
      {fault.tryThis.map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
    </View>
  );
}

const average = (values: number[]) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : undefined;

// The Train button on a course card (user, 2026-11-27: "Train Exit") opens a full-screen session log for that part of the drill.
export function SkillSessionModal({ drill, variant, onClose, onSave }: { drill: Drill; variant?: string; onClose: () => void; onSave: (session: NewSession) => void }) {
  return (
    <Modal animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet" visible>
      <SafeAreaView style={styles.modalPage}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flexOne}>
          <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
            <View style={styles.modalHeader}>
              <View style={styles.flexOne}>
                <Text style={styles.eyebrow}>{drill.name}</Text>
                <Text style={styles.modalTitle}>{variant ? `Train ${variant}` : 'Training session'}</Text>
              </View>
              <Pressable accessibilityLabel="Close" onPress={onClose} style={styles.closeButton}><Ionicons color={colors.text} name="close" size={24} /></Pressable>
            </View>
            <SkillSessionLog drill={drill} lockedVariant={variant} onSave={onSave} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

// Log a session of reps on a fundamentals drill: tap what went wrong (nothing = clean), add the rep. lockedVariant: the part of the
// drill this session trains (from its Train button); without it the rep type is chosen per rep.
export function SkillSessionLog({ drill, lockedVariant, onSave }: { drill: Drill; lockedVariant?: string; onSave: (session: NewSession) => void }) {
  const config = skillSessionConfigs[drill.id]!;
  const [variant, setVariant] = useState(lockedVariant ?? config.variants?.[0]?.name);
  const [picked, setPicked] = useState<string[]>([]);
  const [time, setTime] = useState('');
  const [reps, setReps] = useState<SkillRep[]>([]);
  const [photoUri, setPhotoUri] = useState<string>();
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useSavedNote();
  // coaching is shown only when asked for (user, 2026-11-27), for the reps logged so far; a new rep hides it again
  const [showCoaching, setShowCoaching] = useState(false);
  useEffect(() => { setReps([]); setPicked([]); setTime(''); setPhotoUri(undefined); setNotes(''); setShowCoaching(false); }, [drill.id]);

  const timedLabel = config.variants?.find((item) => item.name === variant)?.timed;
  const timedVariant = config.variants?.find((item) => item.timed)?.name;
  const options = faultsFor(config, variant);
  const clean = reps.filter((rep) => rep.faults.length === 0).length;
  const counts = useMemo(() => countFaults(config, reps), [config, reps]);

  const chooseVariant = (name: string) => { setVariant(name); setPicked([]); setTime(''); };
  const toggle = (id: string) => setPicked((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const addRep = () => {
    const seconds = Number(time);
    setReps((current) => [...current, { variant, faults: picked, ...(timedLabel && seconds > 0 ? { seconds } : {}) }]);
    setPicked([]); setTime(''); setSaved(false); setShowCoaching(false);
  };
  const save = () => {
    const times = reps.map((rep) => rep.seconds).filter((value): value is number => value !== undefined);
    onSave({
      drillId: drill.id, hits: clean, shots: reps.length, penalties: 0, firearm: '', notes,
      timeSeconds: average(times), reps, ...(photoUri ? { photoUri } : {}),
    });
    setReps([]); setPicked([]); setTime(''); setPhotoUri(undefined); setNotes(''); setShowCoaching(false); setSaved(true);
  };

  return (
    <View style={styles.wrap}>
      <Card style={styles.card}>
        <Text style={styles.muted}>Log every rep. Select the applicable mistake(s), or none if the rep was clean.</Text>
        {config.variants && !lockedVariant ? (
          <View style={styles.row}>
            {config.variants.map((item) => (
              <Pressable key={item.name} onPress={() => chooseVariant(item.name)}><Pill active={variant === item.name}>{item.name}</Pill></Pressable>
            ))}
          </View>
        ) : null}
        <View style={styles.chips}>
          {options.map((fault) => {
            const active = picked.includes(fault.id);
            return (
              <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} key={fault.id} onPress={() => toggle(fault.id)} style={[styles.chip, active && styles.chipActive]}>
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{fault.label}</Text>
              </Pressable>
            );
          })}
        </View>
        {timedLabel ? <Field keyboardType="decimal-pad" label={timedLabel} onChangeText={setTime} placeholder="0.00" value={time} />
          : timedVariant && !lockedVariant ? <Text style={styles.muted}>{timedVariant} reps can be timed: choose {timedVariant} to enter a time.</Text> : null}
        <PrimaryButton label={picked.length ? `Add rep (${picked.length} ${picked.length === 1 ? 'mistake' : 'mistakes'})` : 'Add clean rep'} onPress={addRep} />
        {reps.length ? (
          <View style={styles.repList}>
            <Text style={styles.summaryLine}>{reps.length} {reps.length === 1 ? 'rep' : 'reps'} · {clean} clean ({Math.round((clean / reps.length) * 100)}%)</Text>
            {reps.map((rep, index) => (
              <Text key={index} style={styles.repLine}>
                {index + 1}. {rep.variant ? `${rep.variant} · ` : ''}{rep.seconds ? `${rep.seconds.toFixed(2)} s · ` : ''}{rep.faults.length ? rep.faults.map((id) => config.faults.find((fault) => fault.id === id)?.label).join(', ') : 'Clean'}
              </Text>
            ))}
            <Pressable onPress={() => { setReps((current) => current.slice(0, -1)); setShowCoaching(false); }}><Text style={styles.link}>Undo last rep</Text></Pressable>
          </View>
        ) : null}
        {reps.length ? <SecondaryButton label={showCoaching ? 'Hide coaching' : 'Get coaching'} onPress={() => setShowCoaching((current) => !current)} /> : null}
        {showCoaching && reps.length ? (
          <View style={styles.coaching}>
            <Text style={styles.summaryLine}>Coaching for this session ({reps.length} {reps.length === 1 ? 'rep' : 'reps'})</Text>
            {counts.length ? counts.map(({ fault, count }) => (
              <View key={fault.id} style={styles.coachItem}>
                <Text style={styles.heading}>{fault.label}: {count} of {reps.length} {reps.length === 1 ? 'rep' : 'reps'}</Text>
                {fault.tryThis.map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
              </View>
            )) : <Text style={styles.line}>Every rep was clean. Push the pace a little until mistakes show up, then work on them.</Text>}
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
      {saved ? <SavedNote /> : null}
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
  const timedName = config.variants?.find((item) => item.timed)?.name;
  const times = recent.map((session) => average(session.reps!.filter((rep) => rep.seconds).map((rep) => rep.seconds!))).filter((value): value is number => value !== undefined);
  return (
    <Card style={styles.trendCard}>
      <Text style={styles.title}>Common mistakes</Text>
      <Text style={styles.muted}>Your last {recent.length === 1 ? 'session' : `${recent.length} sessions`}: {reps.length} reps, {reps.filter((rep) => !rep.faults.length).length} clean.</Text>
      {counts.length ? counts.map(({ fault, count }) => (
        <View key={fault.id} style={styles.barRow}>
          <Text style={styles.barLabel}>{fault.label}</Text>
          <View style={styles.barTrack}><View style={[styles.bar, { width: `${Math.round((count / reps.length) * 100)}%` }]} /></View>
          <Text style={styles.barCount}>{count}</Text>
        </View>
      )) : <Text style={styles.line}>No mistakes logged. Keep the reps honest and push the pace.</Text>}
      {counts[0] ? <Coaching fault={counts[0].fault} count={counts[0].count} of={reps.length} /> : null}
      {timedName && times.length ? (
        <Text style={styles.muted}>{timedName} time, session average: {times.map((value) => value.toFixed(2)).join(' → ')} s</Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  flexOne: { flex: 1 },
  modalPage: { backgroundColor: colors.background, flex: 1 },
  modalContent: { paddingBottom: 36, paddingHorizontal: 20, paddingTop: 18 },
  modalHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18 },
  eyebrow: { color: colors.accent, fontSize: 11, fontWeight: '900', letterSpacing: 0.8, textTransform: 'uppercase' },
  modalTitle: { color: colors.text, fontSize: 24, fontWeight: '900', marginTop: 3 },
  closeButton: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: 18, height: 36, justifyContent: 'center', width: 36 },
  card: { gap: 12 },
  trendCard: { gap: 10, marginTop: 12 },
  title: { color: colors.text, fontSize: 18, fontWeight: '900' },
  muted: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  row: { flexDirection: 'row', gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 12, borderWidth: 1, minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  chipActive: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  chipText: { color: colors.muted, fontSize: 13, fontWeight: '800' },
  chipTextActive: { color: colors.accent },
  repList: { gap: 4 },
  repLine: { color: colors.text, fontSize: 12, lineHeight: 18 },
  summaryLine: { color: colors.text, fontSize: 13, fontWeight: '800', lineHeight: 19 },
  link: { color: colors.accent, fontSize: 12, fontWeight: '800', marginTop: 4, textDecorationLine: 'underline' },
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
