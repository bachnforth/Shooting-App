import { useEffect, useRef, useState } from 'react';
import { GestureResponderEvent, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { HitDirection, hitAdvice, hitAdviceNote, hitGrid, hitLabels, ShootingHand } from '../data/hitPatterns';
import { countTapZones, Tap, targetZones, zoneOf, zoneWithNoShoot } from '../data/uspsaTarget';
import { chooseTargetPhoto, takeTargetPhoto } from '../photos';
import { loadClassifierHhf, saveClassifierHhf } from '../storage';
import { colors } from '../theme';
import { TrainingSession } from '../types';
import { Card, Pill, SecondaryButton } from './Ui';

const RECENT = 10;
const RECENT_TAPPED = 5;

// Tap-on-target scoring (user, 2026-11-30, replaces the 3 x 3 grid): tap where each shot hit on a USPSA target, outside it for a miss.
// Each tap is scored by its zone; the A, C, D and M boxes fill in from the taps. All the targets of a string share one picture.
const TARGET_W = 190; // px on screen
const PX = TARGET_W / targetZones.width; // px per cm
const TARGET_H = targetZones.height * PX;
const GUTTER = 26; // tappable border around the target for misses
const tapTarget = require('../../assets/ui/uspsa-tap-target.png');
// the same target with a no-shoot hung over it, lowered by targetZones.noShootDrop (Distance Changeup's far target)
const tapTargetNoShoot = require('../../assets/ui/uspsa-tap-target-ns.png');

// prompt: the line above the target (null leaves it out, e.g. when several targets share one prompt above them); noShoot: the target has
// a no-shoot hung over it (picture taller by the drop; a tap on the no-shoot counts as NS).
export function TargetTapPad({ taps, rounds, onChange, prompt = 'Tap where each shot hit. Tap outside the target for a miss. The score boxes fill in from your taps.', noShoot }: {
  taps: Tap[]; rounds: number; onChange: (next: Tap[]) => void; prompt?: string | null; noShoot?: boolean;
}) {
  const counts = countTapZones(taps, noShoot);
  const pictureH = (targetZones.height + (noShoot ? targetZones.noShootDrop : 0)) * PX;
  const full = taps.length >= rounds;
  const frame = useRef<View>(null);
  const add = (event: GestureResponderEvent) => {
    if (full) return;
    const { pageX, pageY, locationX, locationY } = event.nativeEvent;
    const place = (lx: number, ly: number) => onChange([...taps, { x: Math.round(((lx - GUTTER) / PX) * 10) / 10, y: Math.round(((ly - GUTTER) / PX) * 10) / 10 }]);
    // the tap's position inside the frame: measured from the page position (reliable on the web and on phones), else locationX/Y
    if (frame.current && Number.isFinite(pageX)) frame.current.measure((_x, _y, _w, _h, left, top) => place(pageX - left, pageY - top));
    else place(locationX, locationY);
  };
  return (
    <View style={styles.tapBlock}>
      {prompt ? <Text style={styles.prompt}>{prompt}</Text> : null}
      <Pressable accessibilityLabel="Target: tap where a shot hit" onPress={add} ref={frame} style={[styles.tapFrame, { height: pictureH + 2 * GUTTER }]}>
        <View pointerEvents="none" style={styles.tapInner}>
          <Image source={noShoot ? tapTargetNoShoot : tapTarget} style={{ height: pictureH, left: GUTTER, position: 'absolute', top: GUTTER, width: TARGET_W }} />
          {taps.map((tap, index) => {
            const zone = zoneWithNoShoot(tap, noShoot);
            return (
              <View key={index} style={[styles.dot, zone === 'm' && styles.dotMiss, zone === 'ns' && styles.dotNoShoot, { left: GUTTER + tap.x * PX - 8, top: GUTTER + tap.y * PX - 8 }]}>
                <Text style={[styles.dotText, zone === 'ns' && styles.dotTextNoShoot]}>{index + 1}</Text>
              </View>
            );
          })}
        </View>
      </Pressable>
      <Text style={[styles.summary, full && styles.summaryDone]}>{taps.length} of {rounds} marked · A {counts.a} · C {counts.c} · D {counts.d} · M {counts.m}{noShoot ? ` · NS ${counts.ns}` : ''}</Text>
      {taps.length ? (
        // Undo and Clear as full amber buttons, easy to see and hit at the range (user, 2026-12-05; they were small underlined links)
        <View style={styles.buttonRow}>
          <View style={styles.flexOne}><SecondaryButton accent label="Undo last" onPress={() => onChange(taps.slice(0, -1))} /></View>
          <View style={styles.flexOne}><SecondaryButton accent label="Clear all" onPress={() => onChange([])} /></View>
        </View>
      ) : null}
    </View>
  );
}

// The hits of recent runs drawn on one target, faint, so a drift shows at a glance.
function RecentHits({ taps }: { taps: Tap[] }) {
  const scale = 150 / targetZones.width;
  return (
    <View style={[styles.recentFrame, { height: targetZones.height * scale + 24, width: 150 + 24 }]}>
      <Image source={tapTarget} style={{ height: targetZones.height * scale, left: 12, position: 'absolute', top: 12, width: 150 }} />
      {taps.map((tap, index) => (
        <View key={index} style={[styles.recentDot, zoneOf(tap) === 'm' && styles.dotMiss, { left: 12 + Math.max(-11, Math.min(targetZones.width + 11 / scale, tap.x)) * scale - 3, top: 12 + Math.max(-11 / scale, Math.min(targetZones.height + 11 / scale, tap.y)) * scale - 3 }]} />
      ))}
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

// "Hit patterns" on a scored page: how often each area was marked over the recent runs, and for the most common one the
// usual causes and what to try.
export function HitPatternTrend({ sessions }: { sessions: TrainingSession[] }) {
  const [hand, setHand] = useState<ShootingHand>('Right');
  useEffect(() => { loadClassifierHhf().then((store) => { if (store.shootingHand) setHand(store.shootingHand); }); }, []);
  const chooseHand = (next: ShootingHand) => {
    setHand(next);
    loadClassifierHhf().then((store) => saveClassifierHhf({ ...store, shootingHand: next }));
  };

  const tagged = sessions.filter((session) => session.hitPattern?.length || session.tapHits?.length)
    .sort((a, b) => a.completedAt.localeCompare(b.completedAt)).slice(-RECENT);
  if (!tagged.length) return null;
  // every tapped hit of the last few tapped runs
  const recentTaps = sessions.filter((session) => session.tapHits?.length).sort((a, b) => a.completedAt.localeCompare(b.completedAt)).slice(-RECENT_TAPPED).flatMap((session) => session.tapHits!);
  const counts = Object.fromEntries(hitGrid.map((direction) => [direction, tagged.filter((session) => session.hitPattern?.includes(direction)).length])) as Record<HitDirection, number>;
  const most = Math.max(...Object.values(counts));
  const top = hitGrid.filter((direction) => counts[direction] === most);

  return (
    <Card style={styles.card}>
      <Text style={styles.title}>Hit patterns</Text>
      {recentTaps.length ? (
        <>
          <Text style={styles.muted}>Your hits in your last {Math.min(RECENT_TAPPED, sessions.filter((session) => session.tapHits?.length).length) === 1 ? 'tapped run' : `${Math.min(RECENT_TAPPED, sessions.filter((session) => session.tapHits?.length).length)} tapped runs`}.</Text>
          <RecentHits taps={recentTaps} />
        </>
      ) : null}
      <Text style={styles.muted}>Where your C, D and M hits went in your last {tagged.length === 1 ? 'run' : `${tagged.length} runs`}.</Text>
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
        {most ? `Most common: ${top.map((direction) => hitLabels[direction]).join(', ')}, in ${most} of ${tagged.length} ${tagged.length === 1 ? 'run' : 'runs'}.` : 'Every tapped hit was an A. No pattern to fix.'}
      </Text>
      {(most ? top : []).map((direction) => {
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
  tapBlock: { gap: 8 },
  tapFrame: { alignSelf: 'center', backgroundColor: '#1F3A2C', borderColor: colors.border, borderRadius: 12, borderWidth: 1, height: TARGET_H + 2 * GUTTER, width: TARGET_W + 2 * GUTTER },
  tapInner: { height: '100%', width: '100%' },
  dot: { alignItems: 'center', backgroundColor: colors.accent, borderColor: '#101714', borderRadius: 8, borderWidth: 1.5, height: 16, justifyContent: 'center', position: 'absolute', width: 16 },
  dotMiss: { backgroundColor: colors.danger },
  dotNoShoot: { backgroundColor: '#222622', borderColor: colors.accent },
  dotTextNoShoot: { color: colors.white },
  dotText: { color: '#101714', fontSize: 8, fontWeight: '900' },
  summaryDone: { color: colors.accent },
  recentFrame: { alignSelf: 'center', backgroundColor: '#1F3A2C', borderRadius: 10 },
  recentDot: { backgroundColor: colors.accent, borderColor: '#101714', borderRadius: 3, borderWidth: 0.5, height: 6, opacity: 0.85, position: 'absolute', width: 6 },
  handRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
});
