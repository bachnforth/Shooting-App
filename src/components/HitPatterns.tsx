import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { HitDirection, hitAdvice, hitAdviceNote, hitGrid, hitLabels, ShootingHand } from '../data/hitPatterns';
import { chooseTargetPhoto, takeTargetPhoto } from '../photos';
import { loadClassifierHhf, saveClassifierHhf } from '../storage';
import { colors } from '../theme';
import { TrainingSession } from '../types';
import { Card, Pill, SecondaryButton } from './Ui';

const RECENT = 10;

// Where the C, D and M hits went, tapped on a 3 x 3 grid as seen on the target (several areas may apply).
export function HitPatternPicker({ value, onChange }: { value: HitDirection[]; onChange: (next: HitDirection[]) => void }) {
  const toggle = (direction: HitDirection) => {
    if (direction === 'scattered') { onChange(value.includes('scattered') ? [] : ['scattered']); return; }
    const rest = value.filter((item) => item !== 'scattered');
    onChange(rest.includes(direction) ? rest.filter((item) => item !== direction) : [...rest, direction]);
  };
  return (
    <View style={styles.block}>
      <Text style={styles.prompt}>Where did your C, D and M hits go? Tap each area that applies, as you see it on the target.</Text>
      <View style={styles.grid}>
        {hitGrid.map((direction) => {
          const active = value.includes(direction);
          return (
            <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} key={direction} onPress={() => toggle(direction)} style={[styles.cell, active && styles.cellActive]}>
              <Text style={[styles.cellText, active && styles.cellTextActive]}>{hitLabels[direction]}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// Take a photo at the range or choose one from the library; the photo is kept with the saved result.
export function TargetPhotoField({ uri, onChange }: { uri?: string; onChange: (uri?: string) => void }) {
  const pick = (source: () => Promise<string | undefined>) => source().then((next) => { if (next) onChange(next); }).catch(() => undefined);
  return (
    <View style={styles.block}>
      {uri ? (
        <>
          <Image resizeMode="contain" source={{ uri }} style={styles.preview} />
          <Pressable onPress={() => onChange(undefined)}><Text style={styles.link}>Remove photo</Text></Pressable>
        </>
      ) : null}
      <View style={styles.buttonRow}>
        <View style={styles.flexOne}><SecondaryButton label={uri ? 'Retake photo' : 'Take photo'} onPress={() => pick(takeTargetPhoto)} /></View>
        <View style={styles.flexOne}><SecondaryButton label="Choose photo" onPress={() => pick(chooseTargetPhoto)} /></View>
      </View>
    </View>
  );
}

// "Hit patterns" on a skill builder's page: how often each area was marked over the recent runs, and for the most common one the
// usual causes and what to try.
export function HitPatternTrend({ sessions }: { sessions: TrainingSession[] }) {
  const [hand, setHand] = useState<ShootingHand>('Right');
  useEffect(() => { loadClassifierHhf().then((store) => { if (store.shootingHand) setHand(store.shootingHand); }); }, []);
  const chooseHand = (next: ShootingHand) => {
    setHand(next);
    loadClassifierHhf().then((store) => saveClassifierHhf({ ...store, shootingHand: next }));
  };

  const tagged = sessions.filter((session) => session.hitPattern?.length)
    .sort((a, b) => a.completedAt.localeCompare(b.completedAt)).slice(-RECENT);
  if (!tagged.length) return null;
  const counts = Object.fromEntries(hitGrid.map((direction) => [direction, tagged.filter((session) => session.hitPattern!.includes(direction)).length])) as Record<HitDirection, number>;
  const most = Math.max(...Object.values(counts));
  const top = hitGrid.filter((direction) => counts[direction] === most);

  return (
    <Card style={styles.card}>
      <Text style={styles.title}>Hit patterns</Text>
      <Text style={styles.muted}>Where your C, D and M hits went in your last {tagged.length === 1 ? 'marked run' : `${tagged.length} marked runs`}.</Text>
      <View style={styles.grid}>
        {hitGrid.map((direction) => {
          const share = counts[direction] / tagged.length;
          return (
            <View key={direction} style={[styles.cell, counts[direction] ? { backgroundColor: `rgba(229, 169, 78, ${0.15 + 0.6 * share})`, borderColor: colors.accent } : null]}>
              <Text style={[styles.cellText, counts[direction] ? styles.countText : null]}>{counts[direction] || '·'}</Text>
              <Text style={styles.cellSmall}>{hitLabels[direction]}</Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.summary}>
        Most common: {top.map((direction) => hitLabels[direction]).join(', ')}, in {most} of {tagged.length} {tagged.length === 1 ? 'run' : 'runs'}.
      </Text>
      {top.map((direction) => {
        const advice = hitAdvice(direction, hand);
        return (
          <View key={direction} style={styles.adviceBlock}>
            {top.length > 1 ? <Text style={styles.adviceTitle}>{hitLabels[direction]}</Text> : null}
            <Text style={styles.heading}>Common causes</Text>
            {advice.causes.map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
            <Text style={styles.heading}>Try</Text>
            {advice.tryThis.map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
          </View>
        );
      })}
      <Text style={styles.muted}>{hitAdviceNote}</Text>
      <View style={styles.handRow}>
        <Text style={styles.muted}>Shooting hand</Text>
        {(['Right', 'Left'] as const).map((option) => (
          <Pressable key={option} onPress={() => chooseHand(option)}><Pill active={hand === option}>{option}</Pill></Pressable>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  block: { gap: 10 },
  prompt: { color: colors.text, fontSize: 12, lineHeight: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: { alignItems: 'center', backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 10, borderWidth: 1, justifyContent: 'center', minHeight: 48, paddingHorizontal: 4, paddingVertical: 6, width: '31.5%' },
  cellActive: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  cellText: { color: colors.muted, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  cellTextActive: { color: colors.accent },
  countText: { color: colors.text, fontSize: 16 },
  cellSmall: { color: colors.muted, fontSize: 10, marginTop: 2, textAlign: 'center' },
  preview: { backgroundColor: colors.surfaceRaised, borderRadius: 12, height: 300, width: '100%' },
  link: { color: colors.accent, fontSize: 12, fontWeight: '800', textDecorationLine: 'underline' },
  buttonRow: { flexDirection: 'row', gap: 8 },
  flexOne: { flex: 1 },
  card: { gap: 10, marginTop: 12 },
  title: { color: colors.text, fontSize: 18, fontWeight: '900' },
  muted: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  summary: { color: colors.text, fontSize: 13, fontWeight: '800', lineHeight: 19 },
  adviceBlock: { gap: 3 },
  adviceTitle: { color: colors.text, fontSize: 13, fontWeight: '900', marginTop: 4 },
  heading: { color: colors.accent, fontSize: 11, fontWeight: '900', marginTop: 6, textTransform: 'uppercase' },
  line: { color: colors.text, fontSize: 12, lineHeight: 18 },
  handRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
});
