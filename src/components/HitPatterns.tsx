import { useEffect, useRef, useState } from 'react';
import { GestureResponderEvent, Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { sessionDistance } from '../analytics';
import { inches, readFromAim } from '../data/hitGroups';
import { BookReading, bookReading, gripChanged, gripChangedReading, HitDirection, hitAdvice, hitLabels, otherDirectionNote, readingNote, ShootingHand } from '../data/hitPatterns';
import { goalRing, groupWidth, HitGoal, hitGoalFor } from '../data/hitGoals';
import { countTapZones, Tap, targetZones, zoneOf, zoneWithNoShoot } from '../data/uspsaTarget';
import { chooseTargetPhoto, takeTargetPhoto } from '../photos';
import { loadClassifierHhf, saveClassifierHhf } from '../storage';
import { colors } from '../theme';
import { Drill, TrainingSession } from '../types';
import { SubSection } from './ClassifierInfo';
import { Card, Dropdown, SecondaryButton } from './Ui';

const RECENT = 10;
const RECENT_TAPPED = 5;

// Tap-on-target scoring (user, 2026-11-30, replaces the 3 x 3 grid): tap where each shot hit on a USPSA target, outside it for a miss.
// Each tap is scored by its zone; the A, C, D and M boxes fill in from the taps. All the targets of a string share one picture.
const TARGET_W = 190; // px on screen, unless a page asks for another size (the Skills rep page: TAP_W_REP)
export const TAP_W_REP = 160; // the rep page's target, so a whole rep fits on one phone screen (user, 2026-12-09)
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
const zoneNames = { a: 'A', c: 'C', d: 'D', m: 'Miss', ns: 'No-shoot' } as const;
type Drag = { index: number | null; x: number; y: number }; // index: the shot being moved, null for a new one; x, y: px in the frame

// prompt: the line above the target (null leaves it out, e.g. when several targets share one prompt above them); noShoot: the target has
// a no-shoot hung over it (picture taller by the drop; a tap on the no-shoot counts as NS).
export function TargetTapPad({ taps, rounds, onChange, prompt = `Tap each hit; outside the target is a miss. ${TAP_HOLD_HINT} The boxes fill in from your taps.`, noShoot, width = TARGET_W }: {
  taps: Tap[]; rounds: number; onChange: (next: Tap[]) => void; prompt?: string | null; noShoot?: boolean; width?: number;
}) {
  const PX = width / targetZones.width; // px per cm
  const HOLE = 0.9 * PX * ZOOM; // a 9 mm hole, magnified: the ring in the middle of the magnifier
  const counts = countTapZones(taps, noShoot);
  const pictureH = (targetZones.height + (noShoot ? targetZones.noShootDrop : 0)) * PX;
  const frameW = width + 2 * GUTTER;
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
        style={[styles.tapFrame, { height: frameH, width: frameW }]}
      >
        <View pointerEvents="none" style={styles.tapInner}>
          <Image source={picture} style={{ height: pictureH, left: GUTTER, position: 'absolute', top: GUTTER, width }} />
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
              <Image source={picture} style={{ height: pictureH * ZOOM, left: LOUPE / 2 + (GUTTER - drag.x) * ZOOM, position: 'absolute', top: LOUPE / 2 + (GUTTER - drag.y) * ZOOM, width: width * ZOOM }} />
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

// The main group's circle, a trend's oval and the fist ring, drawn with plain views (an ellipse is a box with 50% corners, turned to
// the trend's line). Each is a light ring over a dark one, so it shows on the cardboard and on the green border alike.
function Ring({ x, y, rx, ry, degrees = 0, dashed, color = colors.white }: { x: number; y: number; rx: number; ry: number; degrees?: number; dashed?: boolean; color?: string }) {
  const ring = (pad: number, tone: string, width: number) => (
    <View style={{ borderColor: tone, borderRadius: '50%', borderStyle: dashed ? 'dashed' : 'solid', borderWidth: width, height: 2 * (ry + pad), left: x - rx - pad, position: 'absolute', top: y - ry - pad, transform: [{ rotate: `${degrees}deg` }], width: 2 * (rx + pad) }} />
  );
  return <>{ring(1, '#101714', 4)}{ring(0, color, 2)}</>;
}

// The hits of recent runs drawn on one target, faint, with a cross on the aim point (the A zone's middle), a circle round the hits on it
// and a dashed oval round each group away from it, reaching back to the aim point (user, 2026-12-08 and 2026-12-09), and, where the goal
// is a group size (7 and 10 yards), an amber ring that size placed round as many hits as it holds. Drawn larger than before (150 px)
// so a fist-sized group reads (user approved the larger picture in the 2026-12-08 sample).
const RECENT_W = 230;
const AIM_GAP = 8; const AIM_TICK = 7; // px: the aim cross is four ticks round an open middle, so hits on the aim point stay visible
function RecentHits({ taps, read, ring, goal }: { taps: Tap[]; read: ReturnType<typeof readFromAim>; ring?: Tap; goal?: HitGoal }) {
  const scale = RECENT_W / targetZones.width;
  const px = (tap: Tap) => ({ x: 12 + tap.x * scale, y: 12 + tap.y * scale });
  return (
    <View style={[styles.recentFrame, { height: targetZones.height * scale + 24, width: RECENT_W + 24 }]}>
      <Image source={tapTarget} style={{ height: targetZones.height * scale, left: 12, position: 'absolute', top: 12, width: RECENT_W }} />
      {ring && goal?.kind === 'group' ? <Ring color={colors.accent} rx={(goal.cm / 2) * scale} ry={(goal.cm / 2) * scale} x={px(ring).x} y={px(ring).y} /> : null}
      {read.groups.map((group, index) => (
        <Ring dashed={!group.onAim} degrees={group.degrees} key={index} rx={Math.max(5, group.along * scale)} ry={Math.max(5, group.across * scale)} x={px(group.center).x} y={px(group.center).y} />
      ))}
      {read.aims.map((aim, index) => [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dy]) => (
        <View key={`${index}${dx}${dy}`} pointerEvents="none" style={[styles.crossArm, {
          height: dx ? 3 : AIM_TICK, left: px(aim).x + dx! * (AIM_GAP + AIM_TICK / 2) - (dx ? AIM_TICK : 3) / 2, top: px(aim).y + dy! * (AIM_GAP + AIM_TICK / 2) - (dx ? 3 : AIM_TICK) / 2, width: dx ? AIM_TICK : 3,
        }]} />
      )))}
      {/* the hits last, on top of every line, so none hides under a ring (user, 2026-12-09) */}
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

// "Hit patterns" on a scored page (user, 2026-12-08: "identify the main point of impact with a small circle, and then identify trending
// impacts outside of the main impact with an oval"; "Build 1, 2 and 3"; 2026-12-09: read from where you aimed, "The shooter would be
// aiming center mass"): the tapped hits of the last few runs on one target, a cross on the aim point, a circle round the hits on it and an
// oval round each group away from it, each oval with what the book says it usually means. On a drill shot at a distance you choose, only
// runs from one distance are drawn together (a Distance drop-down picks which, when there are several), and on Practical Accuracy,
// Doubles, Group Shooting and Trigger Control at Speed the goal for that distance follows (src/data/hitGoals.ts): at 7 and 10 yards a
// ring that size placed round as many hits as it holds (consistency), at 15 and 25 every hit an A; how many hits land outside it and
// where, never a pass or fail. The book's corrections fold into the "View hit pattern trends" tile, like the Scoring card's Misses and
// Penalties; its note names the directions. It replaced the 3 x 3 grid of directions measured from the A zone, which could not see a
// tail of A hits leaving a tight group.
const NOT_RECORDED = 'Not recorded';
const lower = (direction: HitDirection) => hitLabels[direction].toLowerCase();
const ofHits = (count: number, total: number) => `${count} of ${total} hits`;

export function HitPatternTrend({ drill, sessions }: { drill: Drill; sessions: TrainingSession[] }) {
  const [hand, setHand] = useState<ShootingHand>('Right');
  const [pickedDistance, setPickedDistance] = useState<string>();
  useEffect(() => { loadClassifierHhf().then((store) => { if (store.shootingHand) setHand(store.shootingHand); }); }, []);
  const chooseHand = (next: ShootingHand) => {
    setHand(next);
    loadClassifierHhf().then((store) => saveClassifierHhf({ ...store, shootingHand: next }));
  };

  const tapped = sessions.filter((session) => session.tapHits?.length).sort((a, b) => a.completedAt.localeCompare(b.completedAt));
  const last = tapped[tapped.length - 1];
  if (!last) return null;
  // the distance each run was shot from, on drills shot at a distance you choose; the latest run's distance is shown first
  const byDistance = Boolean(drill.distanceChoices);
  const distanceOf = (session: TrainingSession) => sessionDistance(session) ?? NOT_RECORDED;
  const order = (name: string) => { const index = drill.distanceChoices?.indexOf(name) ?? -1; return index < 0 ? 999 : index; };
  const distances = byDistance ? [...new Set(tapped.map(distanceOf))].sort((a, b) => order(a) - order(b)) : [];
  const distance = byDistance ? (pickedDistance && distances.includes(pickedDistance) ? pickedDistance : distanceOf(last)) : undefined;
  const shown = tapped.filter((session) => !distance || distanceOf(session) === distance).slice(-RECENT_TAPPED);
  const taps = shown.flatMap((session) => session.tapHits!);
  const read = readFromAim(taps);
  const onAim = read.groups.filter((group) => group.onAim);
  const away = read.groups.filter((group) => !group.onAim);
  const awayCount = away.reduce((sum, group) => sum + group.hits.length, 0);
  const goal = distance && distance !== NOT_RECORDED ? hitGoalFor(drill.id, distance) : undefined;
  const ringed = goal?.kind === 'group' ? goal : undefined;
  const directions = away.map((group) => group.direction);
  const together = gripChanged(directions, hand);
  const aimWords = read.aims.length > 1 ? 'the middle of each A zone' : 'the middle of the A zone';
  // the goal ring (placed round as many hits as it holds) and the hits outside it: in the circle, in an oval, or strays
  const check = goal && read.groups.length ? goalRing(goal, taps) : undefined;
  const outside = check?.outside;
  const outsideWords = outside ? [
    ...read.groups.map((group) => ({ count: outside.filter((tap) => group.hits.includes(tap)).length, words: group.onAim ? 'in the circle' : `in the ${lower(group.direction)} oval` })),
    { count: outside.filter((tap) => read.flyers.includes(tap)).length, words: 'stray' },
  ].filter((part) => part.count).map((part) => `${part.count} ${part.words === 'stray' && part.count > 1 ? 'strays' : part.words}`).join(', ') : '';
  const span = ringed ? groupWidth(taps) : undefined;
  const runsWord = shown.length === 1 ? 'tapped run' : `${shown.length} tapped runs`;
  const awayLine = (group: (typeof away)[number]) => `${ofHits(group.hits.length, taps.length)} about ${Math.max(0.5, inches(group.offset))} in ${lower(group.direction)} of where you aimed`;

  return (
    <Card style={styles.card}>
      <Text style={styles.title}>Hit patterns</Text>
      {distances.length > 1 ? <Dropdown compact label="Distance" value={distance!} options={distances} onChange={setPickedDistance} /> : null}
      <Text style={styles.muted}>Your hits in your last {runsWord}{distance && distance !== NOT_RECORDED ? ` at ${distance}` : distance ? ' with no distance recorded' : ''}.</Text>
      <RecentHits goal={goal} read={read} ring={check?.center} taps={taps} />
      {read.groups.length ? (
        <View style={styles.legend}>
          <Text style={styles.legendLine}><Text style={styles.legendKey}>Cross:</Text> where you aimed, {aimWords}.</Text>
          {onAim.length ? <Text style={styles.legendLine}><Text style={styles.legendKey}>Circle:</Text> on your aim point, {ofHits(onAim.reduce((sum, group) => sum + group.hits.length, 0), taps.length)}.</Text> : null}
          {together ? (
            <Text style={styles.legendLine}><Text style={styles.legendKey}>Ovals:</Text> {away.map(awayLine).join(' and ')}: {gripChangedReading.short} ({gripChangedReading.pages}).</Text>
          ) : away.map((group, index) => {
            const reading = bookReading(group.direction, hand);
            return <Text key={index} style={styles.legendLine}><Text style={styles.legendKey}>Oval:</Text> {awayLine(group)}{reading ? `: ${reading.short} (${reading.pages})` : '. The book has no picture for this direction'}.</Text>;
          })}
          {ringed ? <Text style={styles.legendLine}><Text style={styles.legendKey}>Amber ring:</Text> the goal at {distance}, {ringed.ring}, placed round as many of your hits as it holds.</Text> : null}
          {read.flyers.length ? <Text style={styles.legendLine}>{read.flyers.length === 1 ? '1 stray hit is' : `${read.flyers.length} stray hits are`} left out: flyers happen.</Text> : null}
          {!away.length ? <Text style={styles.legendLine}>No group away from your aim point.</Text> : null}
          {2 * awayCount > taps.length ? <Text style={styles.legendLine}>Most of your hits landed away from where you aimed. Work on grip pressure and the trigger finger first (p. 150); if a tight group keeps landing in the same wrong place, have a friend shoot the gun to check the sights (p. 82).</Text> : null}
        </View>
      ) : <Text style={styles.muted}>Tap at least 3 hits to see your group.</Text>}
      {goal ? (
        <Text style={styles.summary}>
          Goal at {distance}: {goal.words}.{span ? ` Your hits span about ${inches(span)} in.` : ''}{outside ? (outside.length ? ` ${outside.length} of ${taps.length} hits ${outside.length === 1 ? 'lands' : 'land'} outside it: ${outsideWords}.` : ' Every hit is inside it.') : ''}
        </Text>
      ) : null}
      {read.groups.length ? (
        <SubSection title="View hit pattern trends" note={away.length ? directions.map((direction) => hitLabels[direction]).join(', ') : 'No trend'}>
          {together ? <TrendAdvice reading={gripChangedReading} title={directions.map((direction) => hitLabels[direction]).join(' and ')} /> : null}
          {!together ? away.map((group) => {
            const reading = bookReading(group.direction, hand);
            const title = away.length > 1 ? hitLabels[group.direction] : undefined;
            if (reading) return <TrendAdvice key={group.direction} reading={reading} title={title} />;
            const advice = hitAdvice(group.direction, hand);
            return (
              <View key={group.direction} style={styles.adviceBlock}>
                {title ? <Text style={styles.adviceTitle}>{title}</Text> : null}
                <Text style={styles.line}>{otherDirectionNote}</Text>
                <Text style={styles.heading}>Common causes (not from the book)</Text>
                {advice.causes.map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
                <Text style={styles.heading}>Try (not from the book)</Text>
                {advice.tryThis.map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
              </View>
            );
          }) : null}
          {!away.length ? (
            <View style={styles.adviceBlock}>
              <Text style={styles.summary}>Your hits are on your aim point.</Text>
              <Text style={styles.line}>With hits this good, ask whether you could have fired sooner: push the pace until a trend shows (pp. 151, 163).</Text>
            </View>
          ) : null}
          <Text style={styles.muted}>{readingNote}</Text>
          <Dropdown compact label="Shooting hand" value={hand} options={['Right', 'Left']} onChange={(option) => chooseHand(option as ShootingHand)} />
        </SubSection>
      ) : null}
    </Card>
  );
}

// what the book says a trend usually means, and what to try
function TrendAdvice({ reading, title }: { reading: BookReading; title?: string }) {
  return (
    <View style={styles.adviceBlock}>
      {title ? <Text style={styles.adviceTitle}>{title}</Text> : null}
      <Text style={styles.heading}>What it usually means</Text>
      <Text style={styles.line}>{reading.meaning} ({reading.pages})</Text>
      <Text style={styles.heading}>Try</Text>
      {reading.tryThis.map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: 10 },
  prompt: { color: colors.text, fontSize: 12, lineHeight: 18 },
  cellActive: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  cellText: { color: colors.muted, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  cellTextActive: { color: colors.accent },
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
  tapFrame: { alignSelf: 'center', backgroundColor: '#1F3A2C', borderColor: colors.border, borderRadius: 12, borderWidth: 1 },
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
  recentFrame: { alignSelf: 'center', backgroundColor: '#1F3A2C', borderRadius: 10, overflow: 'hidden' },
  legend: { gap: 2 },
  legendLine: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  legendKey: { color: colors.text, fontWeight: '800' },
  crossArm: { backgroundColor: colors.white, borderColor: '#101714', borderWidth: 0.5, position: 'absolute' },
  recentDot: { backgroundColor: colors.accent, borderColor: '#101714', borderRadius: 3, borderWidth: 0.5, height: 6, opacity: 0.85, position: 'absolute', width: 6 },
});
