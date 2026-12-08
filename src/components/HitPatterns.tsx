import { useEffect, useRef, useState } from 'react';
import { GestureResponderEvent, Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { HitDirection, hitAdvice, hitAdviceNote, hitGrid, hitLabels, ShootingHand } from '../data/hitPatterns';
import { countTapZones, Tap, targetZones, zoneOf, zoneWithNoShoot } from '../data/uspsaTarget';
import { chooseTargetPhoto, takeTargetPhoto } from '../photos';
import { loadClassifierHhf, saveClassifierHhf } from '../storage';
import { colors } from '../theme';
import { TrainingSession } from '../types';
import { SubSection } from './ClassifierInfo';
import { Card, Dropdown, SecondaryButton } from './Ui';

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

// Press and hold (user, 2026-12-05: "add a hold/drag feature for precise placement"): a quick tap places a shot where it lands, as before;
// holding still for HOLD_MS brings up the shot under the finger with a magnifier showing its exact spot and zone, a drag moves it and
// letting go places it. Holding on a shot already marked picks it up to move it. A swipe that starts on the target still scrolls the page.
export const TAP_HOLD_HINT = 'Press, hold and drag to place or move a shot.';
const HOLD_MS = 300;
const SLOP = 10; // px a finger may drift during the hold before the press counts as a scroll
const PICK = 14; // px: a hold this close to a marked shot picks that shot up
const LOUPE = 108; // magnifier, px across
const ZOOM = 3;
const LOUPE_GAP = 40; // px between the finger and the magnifier
const HOLE = 0.9 * PX * ZOOM; // a 9 mm hole, magnified: the ring in the middle of the magnifier
const zoneNames = { a: 'A', c: 'C', d: 'D', m: 'Miss', ns: 'No-shoot' } as const;
type Drag = { index: number | null; x: number; y: number }; // index: the shot being moved, null for a new one; x, y: px in the frame

// prompt: the line above the target (null leaves it out, e.g. when several targets share one prompt above them); noShoot: the target has
// a no-shoot hung over it (picture taller by the drop; a tap on the no-shoot counts as NS).
export function TargetTapPad({ taps, rounds, onChange, prompt = `Tap each hit; outside the target is a miss. ${TAP_HOLD_HINT} The boxes fill in from your taps.`, noShoot }: {
  taps: Tap[]; rounds: number; onChange: (next: Tap[]) => void; prompt?: string | null; noShoot?: boolean;
}) {
  const counts = countTapZones(taps, noShoot);
  const pictureH = (targetZones.height + (noShoot ? targetZones.noShootDrop : 0)) * PX;
  const frameW = TARGET_W + 2 * GUTTER;
  const frameH = pictureH + 2 * GUTTER;
  const full = taps.length >= rounds;
  const frame = useRef<View>(null);
  const press = useRef<{ x: number; y: number; dragging: boolean; cancelled: boolean; timer?: ReturnType<typeof setTimeout> } | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const showDrag = (next: Drag | null) => { dragRef.current = next; setDrag(next); };
  const toTap = (x: number, y: number): Tap => ({ x: Math.round(((x - GUTTER) / PX) * 10) / 10, y: Math.round(((y - GUTTER) / PX) * 10) / 10 });
  const toPx = (tap: Tap) => ({ x: GUTTER + tap.x * PX, y: GUTTER + tap.y * PX });
  const clampX = (x: number) => Math.max(0, Math.min(frameW, x));
  const clampY = (y: number) => Math.max(0, Math.min(frameH, y));
  // the touch's position in the frame (the frame is the responder and its contents ignore touches, so location is frame-relative)
  const at = (event: GestureResponderEvent) => ({ x: event.nativeEvent.locationX, y: event.nativeEvent.locationY });
  const end = () => { if (press.current?.timer) clearTimeout(press.current.timer); press.current = null; showDrag(null); };
  useEffect(() => () => { if (press.current?.timer) clearTimeout(press.current.timer); }, []);

  // Web: once a hold has started, stop the page from scrolling under the drag; no long-press menu or text selection on the target.
  useEffect(() => {
    if (Platform.OS !== 'web') return undefined;
    const node = frame.current as unknown as HTMLElement | null;
    if (!node?.addEventListener) return undefined;
    const holdScroll = (event: Event) => { if (press.current?.dragging && event.cancelable) event.preventDefault(); };
    const noMenu = (event: Event) => event.preventDefault();
    node.addEventListener('touchmove', holdScroll, { passive: false });
    node.addEventListener('contextmenu', noMenu);
    Object.assign(node.style, { userSelect: 'none', webkitUserSelect: 'none', webkitTouchCallout: 'none' });
    return () => { node.removeEventListener('touchmove', holdScroll); node.removeEventListener('contextmenu', noMenu); };
  }, []);

  const onGrant = (event: GestureResponderEvent) => {
    const start = at(event);
    const current = { ...start, dragging: false, cancelled: false } as NonNullable<typeof press.current>;
    current.timer = setTimeout(() => {
      if (press.current !== current || current.cancelled) return;
      // the nearest marked shot within reach is picked up; otherwise a new shot, if any are left to mark
      let index: number | null = null; let best = PICK;
      taps.forEach((tap, i) => { const p = toPx(tap); const d = Math.hypot(p.x - start.x, p.y - start.y); if (d <= best) { best = d; index = i; } });
      if (index === null && full) { current.cancelled = true; return; }
      current.dragging = true;
      showDrag({ index, x: clampX(start.x), y: clampY(start.y) });
    }, HOLD_MS);
    press.current = current;
  };
  const onMove = (event: GestureResponderEvent) => {
    const current = press.current;
    if (!current || current.cancelled) return;
    const point = at(event);
    if (!current.dragging) {
      if (Math.hypot(point.x - current.x, point.y - current.y) > SLOP) { current.cancelled = true; if (current.timer) clearTimeout(current.timer); }
      return;
    }
    showDrag({ index: dragRef.current?.index ?? null, x: clampX(point.x), y: clampY(point.y) });
  };
  const onRelease = () => {
    const current = press.current; const placed = dragRef.current;
    if (current && !current.cancelled) {
      if (current.dragging && placed) {
        const tap = toTap(placed.x, placed.y);
        onChange(placed.index === null ? [...taps, tap] : taps.map((old, i) => (i === placed.index ? tap : old)));
      } else if (!current.dragging && !full) onChange([...taps, toTap(current.x, current.y)]);
    }
    end();
  };

  // the shots on screen: a shot being moved follows the finger; a new one being placed is added at the end
  const dragTap = drag ? toTap(drag.x, drag.y) : null;
  const shown = taps.map((tap, index) => (drag && dragTap && drag.index === index ? dragTap : tap));
  if (drag && dragTap && drag.index === null) shown.push(dragTap);
  const activeIndex = drag ? (drag.index ?? shown.length - 1) : -1;
  // the magnifier sits above the finger, or beside it near the top of the target
  let loupeLeft = 0; let loupeTop = 0;
  if (drag) {
    if (drag.y - LOUPE_GAP - LOUPE >= 0) { loupeLeft = drag.x - LOUPE / 2; loupeTop = drag.y - LOUPE_GAP - LOUPE; }
    else { loupeLeft = drag.x > frameW / 2 ? drag.x - LOUPE_GAP - LOUPE : drag.x + LOUPE_GAP; loupeTop = drag.y - LOUPE / 2; }
    loupeLeft = Math.max(-LOUPE_GAP, Math.min(frameW - LOUPE + LOUPE_GAP, loupeLeft));
    loupeTop = Math.max(0, Math.min(frameH - LOUPE, loupeTop));
  }
  const picture = noShoot ? tapTargetNoShoot : tapTarget;
  return (
    <View style={styles.tapBlock}>
      {prompt ? <Text style={styles.prompt}>{prompt}</Text> : null}
      <View
        accessibilityLabel="Target: tap where a shot hit"
        accessibilityRole="button"
        onResponderGrant={onGrant}
        onResponderMove={onMove}
        onResponderRelease={onRelease}
        onResponderTerminate={end}
        onResponderTerminationRequest={() => !press.current?.dragging}
        onStartShouldSetResponder={() => true}
        ref={frame}
        style={[styles.tapFrame, { height: frameH }]}
      >
        <View pointerEvents="none" style={styles.tapInner}>
          <Image source={picture} style={{ height: pictureH, left: GUTTER, position: 'absolute', top: GUTTER, width: TARGET_W }} />
          {shown.map((tap, index) => {
            const zone = zoneWithNoShoot(tap, noShoot);
            return (
              <View key={index} style={[styles.dot, zone === 'm' && styles.dotMiss, zone === 'ns' && styles.dotNoShoot, index === activeIndex && styles.dotActive, { left: GUTTER + tap.x * PX - 8, top: GUTTER + tap.y * PX - 8 }]}>
                <Text style={[styles.dotText, zone === 'ns' && styles.dotTextNoShoot]}>{index + 1}</Text>
              </View>
            );
          })}
          {drag && dragTap ? (
            <View style={[styles.loupe, { left: loupeLeft, top: loupeTop }]}>
              <Image source={picture} style={{ height: pictureH * ZOOM, left: LOUPE / 2 + (GUTTER - drag.x) * ZOOM, position: 'absolute', top: LOUPE / 2 + (GUTTER - drag.y) * ZOOM, width: TARGET_W * ZOOM }} />
              {shown.map((tap, index) => {
                if (index === activeIndex) return null;
                const p = toPx(tap); const zone = zoneWithNoShoot(tap, noShoot);
                return <View key={index} style={[styles.loupeDot, zone === 'm' && styles.dotMiss, zone === 'ns' && styles.dotNoShoot, { left: LOUPE / 2 + (p.x - drag.x) * ZOOM - 6, top: LOUPE / 2 + (p.y - drag.y) * ZOOM - 6 }]} />;
              })}
              <View style={[styles.crossH, { top: LOUPE / 2 }]} />
              <View style={[styles.crossV, { left: LOUPE / 2 }]} />
              <View style={[styles.hole, { height: HOLE, left: LOUPE / 2 - HOLE / 2, top: LOUPE / 2 - HOLE / 2, width: HOLE }]} />
              <Text style={styles.loupeZone}>{zoneNames[zoneWithNoShoot(dragTap, noShoot)]}</Text>
            </View>
          ) : null}
        </View>
      </View>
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
// usual causes and what to try. The grid and its advice fold into a tile, like the Scoring card's Misses and Penalties
// (user, 2026-12-08: "provide this feature as an expandable tile"); its note gives the answer while it is closed. With every
// hit an A there is no grid, only that line.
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
      <SubSection title="Where your C, D and M hits went" note={most ? (top.length > 2 ? 'Several' : top.map((direction) => hitLabels[direction]).join(', ')) : "All A's"}>
        {most ? (
          <>
            <Text style={styles.muted}>How many of your last {tagged.length === 1 ? 'run' : `${tagged.length} runs`} went each way, measured from the A zone.</Text>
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
          </>
        ) : null}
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
        {most ? (
          <>
            <Text style={styles.muted}>{hitAdviceNote}</Text>
            <Dropdown compact label="Shooting hand" value={hand} options={['Right', 'Left']} onChange={(option) => chooseHand(option as ShootingHand)} />
          </>
        ) : null}
      </SubSection>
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
  dotActive: { borderColor: colors.white, borderWidth: 2 },
  loupe: { backgroundColor: '#1F3A2C', borderColor: colors.accent, borderRadius: LOUPE / 2, borderWidth: 2, height: LOUPE, overflow: 'hidden', position: 'absolute', width: LOUPE },
  loupeDot: { backgroundColor: colors.accent, borderColor: '#101714', borderRadius: 6, borderWidth: 1, height: 12, position: 'absolute', width: 12 },
  crossH: { backgroundColor: 'rgba(16, 23, 20, 0.55)', height: 1, left: 0, position: 'absolute', right: 0 },
  crossV: { backgroundColor: 'rgba(16, 23, 20, 0.55)', bottom: 0, position: 'absolute', top: 0, width: 1 },
  hole: { backgroundColor: 'rgba(229, 169, 78, 0.35)', borderColor: colors.accent, borderRadius: 999, borderWidth: 2, position: 'absolute' },
  loupeZone: { alignSelf: 'center', backgroundColor: 'rgba(16, 23, 20, 0.8)', borderRadius: 8, bottom: 8, color: colors.white, fontSize: 11, fontWeight: '900', overflow: 'hidden', paddingHorizontal: 6, paddingVertical: 1, position: 'absolute' },
  summaryDone: { color: colors.accent },
  recentFrame: { alignSelf: 'center', backgroundColor: '#1F3A2C', borderRadius: 10 },
  recentDot: { backgroundColor: colors.accent, borderColor: '#101714', borderRadius: 3, borderWidth: 0.5, height: 6, opacity: 0.85, position: 'absolute', width: 6 },
});
