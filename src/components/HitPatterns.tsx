import { Ionicons } from '@expo/vector-icons';
import { Fragment, ReactNode, useEffect, useRef, useState } from 'react';
import { GestureResponderEvent, Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { alikeRuns, formatShortDate } from '../analytics';
import { AimGroup, inches, readFromAim } from '../data/hitGroups';
import { BookReading, bookReading, coachesGrip, gripChanged, gripChangedReading, gripTrend, HitDirection, hitAdvice, hitLabels, otherDirectionNote, readingNote, ShootingHand } from '../data/hitPatterns';
import { isHitFactorSkill, noShootsOf, readSessionHits, SIGHT_TRACKING_ID, sightTrackingTip, readsTogether, skillSessionConfigs } from '../data/skillSessions';
import { goalRing, groupWidth, HitGoal, hitGoalFor } from '../data/hitGoals';
import { countTapZones, Covers, HeadShots, scoredZones, scoreOf, Tap, targetZones, zoneOf, zonesByPart } from '../data/uspsaTarget';
import { chooseTargetPhoto, takeTargetPhoto } from '../photos';
import { loadClassifierHhf, saveClassifierHhf } from '../storage';
import { colors, seriesColors } from '../theme';
import { Drill, TrainingSession } from '../types';
import { SubSection } from './ClassifierInfo';
import { bringIntoView } from './keyboardRoom';
import { Card, Dropdown, SecondaryButton } from './Ui';

const RECENT_TAPPED = 5;

// Tap-on-target scoring (user, 2026-11-30, replaces the 3 x 3 grid): tap where each shot hit on a USPSA target, outside it for a miss.
// Each tap is scored by its zone; the A, C, D and M boxes fill in from the taps. All the targets of a string share one picture.
const TARGET_W = 190; // px on screen, unless a page asks for another size (the Skills rep page: TAP_W_REP)
export const TAP_W_REP = 160; // the rep page's target, so a whole rep fits on one phone screen (user, 2026-12-09)
const GUTTER = 26; // tappable border around the target for misses
const tapTarget = require('../../assets/ui/uspsa-tap-target.png');
// the same target with a no-shoot hung over it, lowered by targetZones.noShootDrop (Distance Changeup's far target)
const tapTargetNoShoot = require('../../assets/ui/uspsa-tap-target-ns.png');
// and with hard cover on both sides, black outside targetZones.hardCover (Shooting on the Move's first target)
const tapTargetHardCover = require('../../assets/ui/uspsa-tap-target-hc.png');

// Press and hold (user, 2026-12-05: "add a hold/drag feature for precise placement"): a quick tap places a shot where it lands, as before;
// holding still for HOLD_MS brings up the shot under the finger with a magnifier showing its exact spot and zone, a drag moves it and
// letting go places it. Holding on a shot already marked picks it up to move it. A swipe that starts on the target still scrolls the page.
const HOLD_MS = 300;
const SLOP = 10; // px a finger may drift during the hold before the press counts as a scroll
const PICK = 14; // px: a hold this close to a marked shot picks that shot up
const PAUSE_MS = 800; // with no tap for this long, the page may move to show the offer of make-up shots
const LOUPE = 108; // magnifier, px across
const ZOOM = 3;
const LOUPE_GAP = 40; // px between the finger and the magnifier
// what the hit under the finger scores: "A", "C, NS" where it touches the no-shoot too (as the rulebook writes it, p. 124), "No-shoot" where it
// touches nothing else, "Miss"
const scoreName = (tap: Tap, covers: Covers) => { const { zone, ns } = scoreOf(tap, covers); return zone === 'm' ? (ns ? 'No-shoot' : 'Miss') : `${zone.toUpperCase()}${ns ? ', NS' : ''}`; };
// a marked hit's look: a no-shoot hit's, whatever else it touches, or a miss's
const dotLook = (tap: Tap, covers: Covers) => { const { zone, ns } = scoreOf(tap, covers); return { ns, style: ns ? styles.dotNoShoot : zone === 'm' ? styles.dotMiss : undefined }; };
// why a string with every hit on the target has a miss: "9 body hits from 8 body shots: 1 head shot landed low, which is a miss."
const wrongPart = (hits: number, part: 'body' | 'head', shots: number, extra: number, from: 'body' | 'head', way: 'low' | 'high') =>
  `${hits} ${part} hits from ${shots} ${part} shots: ${extra} ${from} ${extra === 1 ? 'shot' : 'shots'} landed ${way}, which is a miss${extra === 1 ? '' : ' each'}.`;
// the pictures reach past the scoring lines the hits are measured from, by the non-scoring border on every side
const RIM = targetZones.border;
type Drag = { index: number | null; x: number; y: number }; // index: the shot being moved, null for a new one; x, y: px in the frame

// First-use tip (first-time user review item 10: "Quick tap vs press and hold ... One first-use tip"): the press and hold is explained
// once, in a box above the first tap target met, until "Got it"; kept in the settings store (tipsSeen), so it never shows again. Every
// target on screen shares one answer, and nothing shows while it is read from the phone.
const TAP_TIP = 'tap-hold';
let tapTipSeen: boolean | undefined;
const tapTipListeners = new Set<() => void>();
const tellTapTip = () => tapTipListeners.forEach((listener) => listener());
function useTapTip() {
  const [seen, setSeen] = useState(tapTipSeen);
  useEffect(() => {
    const update = () => setSeen(tapTipSeen);
    tapTipListeners.add(update);
    if (tapTipSeen === undefined) loadClassifierHhf().then((store) => { tapTipSeen ??= Boolean(store.tipsSeen?.includes(TAP_TIP)); tellTapTip(); });
    return () => { tapTipListeners.delete(update); };
  }, []);
  const dismiss = () => {
    tapTipSeen = true; tellTapTip();
    loadClassifierHhf().then((store) => saveClassifierHhf({ ...store, tipsSeen: [...new Set([...(store.tipsSeen ?? []), TAP_TIP])] }));
  };
  return { show: seen === false, dismiss };
}
export function TapHoldTip() {
  const { show, dismiss } = useTapTip();
  if (!show) return null;
  return (
    <View style={styles.tipBox}>
      <View style={styles.tipHead}>
        <Ionicons color={colors.accent} name="hand-left-outline" size={16} />
        <Text style={styles.tipHeadText}>Tip: placing a hit exactly</Text>
        <Pressable accessibilityRole="button" onPress={dismiss} style={({ pressed }) => [styles.tipButton, pressed && styles.tipPressed]}>
          <Text style={styles.tipButtonText}>Got it</Text>
        </Pressable>
      </View>
      <Text style={styles.tipBody}>A quick tap places a hit. For a hit on a line, press and hold: a magnifier shows the 9 mm hole to scale and what it scores, the higher zone when it touches the line. Drag, then let go to place it. Hold a marked hit to move it.</Text>
    </View>
  );
}

// prompt: the line above the target (null leaves it out, e.g. when several targets share one prompt above them); noShoot: the target has
// a no-shoot hung over it (picture taller by the drop; a hit that touches the no-shoot counts as NS); hardCover: the target has hard cover on
// both sides (a hit only on it is a miss); comstock: any number of shots may be fired at it (a Skill scored by hit factor), so make-up shots
// past `rounds` are marked too and the line under it shows what the target scores (scoredZones): a round only on the no-shoot is also a miss,
// until a make-up shot replaces it. headShots: some of a string's shots are for a head box, where one that lands in the body is a miss
// (zonesByPart); the line under the target says when it counts one, as every hit marked is on the target.
// tip: the one-time press-and-hold tip above this target (off on the second and later targets of a page)
export function TargetTapPad({ taps, rounds, onChange, prompt = 'Tap each hit; outside the target is a miss. The boxes fill in from your taps.', noShoot, hardCover, comstock, headShots, width = TARGET_W, tip = true }: {
  taps: Tap[]; rounds: number; onChange: (next: Tap[]) => void; prompt?: string | null; noShoot?: boolean; hardCover?: boolean; comstock?: boolean; headShots?: HeadShots; width?: number; tip?: boolean;
}) {
  const PX = width / targetZones.width; // px per cm
  const HOLE = 0.9 * PX * ZOOM; // a 9 mm hole, magnified: the ring in the middle of the magnifier, which touches a line where the hit does
  const covers = { noShoot, hardCover };
  const parts = headShots ? zonesByPart(taps, rounds, headShots) : undefined;
  const counts = parts ?? (comstock ? scoredZones(taps, rounds, covers) : countTapZones(taps, covers));
  const pictureH = (targetZones.height + (noShoot ? targetZones.noShootDrop : 0)) * PX;
  const frameW = width + 2 * GUTTER;
  const frameH = pictureH + 2 * GUTTER;
  const done = taps.length >= rounds;
  const full = done && !comstock; // no more shots to mark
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
  // the offer of make-up shots can come up below the page's edge (a short screen): the page then moves up to show it (user, 2026-12-09:
  // "after I tap, I then need to scroll down"), but only once no tap has followed for a moment, never under a quick next one
  const offerLine = useRef<Text>(null);
  const pause = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mark = (next: Tap[]) => {
    onChange(next);
    clearTimeout(pause.current);
    pause.current = setTimeout(() => { if (!press.current) bringIntoView(offerLine.current); }, PAUSE_MS);
  };
  useEffect(() => () => { clearTimeout(press.current?.timer); clearTimeout(pause.current); }, []);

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
        mark(placed.index === null ? [...taps, tap] : taps.map((old, i) => (i === placed.index ? tap : old)));
      } else if (!current.dragging && !full) mark([...taps, toTap(current.x, current.y)]);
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
  const picture = noShoot ? tapTargetNoShoot : hardCover ? tapTargetHardCover : tapTarget;
  const marked = taps.length > rounds ? `${taps.length} marked, best ${rounds === 1 ? '1 counts' : `${rounds} count`}` : `${taps.length} of ${rounds} marked`;
  // a count keeps its letter and the dot after it, so a narrow page never starts a line with a number or a dot
  const summary = [marked, ...(['a', 'c', 'd', 'm', 'ns'] as const).filter((key) => key !== 'ns' || noShoot).map((key) => `${key.toUpperCase()}\u00A0${counts[key]}`)].join('\u00A0· ');
  return (
    <View style={styles.tapBlock}>
      {tip ? <TapHoldTip /> : null}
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
          <Image source={picture} style={{ height: pictureH + 2 * RIM * PX, left: GUTTER - RIM * PX, position: 'absolute', top: GUTTER - RIM * PX, width: width + 2 * RIM * PX }} />
          {shown.map((tap, index) => {
            const look = dotLook(tap, covers);
            return (
              <View key={index} style={[styles.dot, look.style, index === activeIndex && styles.dotActive, { left: GUTTER + tap.x * PX - 8, top: GUTTER + tap.y * PX - 8 }]}>
                <Text style={[styles.dotText, look.ns && styles.dotTextNoShoot]}>{index + 1}</Text>
              </View>
            );
          })}
          {drag && dragTap ? (
            <View style={[styles.loupe, { left: loupeLeft, top: loupeTop }]}>
              <Image source={picture} style={{ height: (pictureH + 2 * RIM * PX) * ZOOM, left: LOUPE / 2 + (GUTTER - RIM * PX - drag.x) * ZOOM, position: 'absolute', top: LOUPE / 2 + (GUTTER - RIM * PX - drag.y) * ZOOM, width: (width + 2 * RIM * PX) * ZOOM }} />
              {shown.map((tap, index) => {
                if (index === activeIndex) return null;
                const p = toPx(tap);
                return <View key={index} style={[styles.loupeDot, dotLook(tap, covers).style, { left: LOUPE / 2 + (p.x - drag.x) * ZOOM - 6, top: LOUPE / 2 + (p.y - drag.y) * ZOOM - 6 }]} />;
              })}
              <View style={[styles.crossH, { top: LOUPE / 2 }]} />
              <View style={[styles.crossV, { left: LOUPE / 2 }]} />
              <View style={[styles.hole, { height: HOLE, left: LOUPE / 2 - HOLE / 2, top: LOUPE / 2 - HOLE / 2, width: HOLE }]} />
              <Text style={styles.loupeZone}>{scoreName(dragTap, covers)}</Text>
            </View>
          ) : null}
        </View>
      </View>
      <Text style={[styles.summary, done && styles.summaryDone]}>{summary}</Text>
      {comstock && done && counts.m ? <Text ref={offerLine} style={styles.line}>Tap any make-up shots too.</Text> : null}
      {parts && headShots && parts.lowHeads ? <Text style={styles.line}>{wrongPart(parts.onBodies, 'body', rounds - headShots.heads, parts.lowHeads, 'head', 'low')}</Text> : null}
      {parts && headShots && parts.highBodies ? <Text style={styles.line}>{wrongPart(parts.onHeads, 'head', headShots.heads, parts.highBodies, 'body', 'high')}</Text> : null}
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
  return <>{ring(1, colors.background, 4)}{ring(0, color, 2)}</>;
}

// The latest run and the runs before it drawn on one target, each set in its own color (user, 2026-12-10: "use different colors on one
// target to identify the most recent session and the previous five"): a dashed oval round each group away from the aim point, reaching
// back to it (user, 2026-12-08 and 2026-12-09), and, where the goal is a group size (7 and 10 yards), a ring that size placed round as
// many hits as it holds; no aim mark (removed 2026-12-16). The runs before sit under the latest, a little
// faded. Zoomed in round every hit across the card's width; one run alone, the whole target 230 px wide.
const RECENT_W = 230;
// the part of the target the picture shows when it holds two sets, in cm: round every hit and aim point of both, and the whole of their ovals
type ZoomArea = { x: number; y: number; w: number; h: number };
const VIEW_PAD = 4; const VIEW_MIN_W = 24; const VIEW_EDGE = 6; // cm: room round the hits, narrowest view, green border shown
function viewOf(points: Tap[], groups: AimGroup[] = []): ZoomArea {
  const xs = points.map((point) => point.x); const ys = points.map((point) => point.y);
  // how far each oval reaches from its middle, across the picture and down it, with 1 cm to spare
  const ovals = groups.filter((group) => !group.onAim).map(({ center, along, across, degrees }) => {
    const cos = Math.cos((degrees * Math.PI) / 180); const sin = Math.sin((degrees * Math.PI) / 180);
    return { ...center, w: Math.hypot(along * cos, across * sin) + 1, h: Math.hypot(along * sin, across * cos) + 1 };
  });
  const left = Math.min(Math.min(...xs) - VIEW_PAD, ...ovals.map((oval) => oval.x - oval.w)); const right = Math.max(Math.max(...xs) + VIEW_PAD, ...ovals.map((oval) => oval.x + oval.w));
  const top = Math.min(Math.min(...ys) - VIEW_PAD, ...ovals.map((oval) => oval.y - oval.h)); const bottom = Math.max(Math.max(...ys) + VIEW_PAD, ...ovals.map((oval) => oval.y + oval.h));
  let w = Math.max(right - left, VIEW_MIN_W); let h = Math.max(bottom - top, w * 1.15);
  w = Math.min(Math.max(w, h / 1.7), targetZones.width + 2 * VIEW_EDGE); h = Math.min(h, targetZones.height + 2 * VIEW_EDGE);
  const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
  return {
    x: clamp((left + right - w) / 2, -VIEW_EDGE, targetZones.width + VIEW_EDGE - w),
    y: clamp((top + bottom - h) / 2, -VIEW_EDGE, targetZones.height + VIEW_EDGE - h), w, h,
  };
}

// one set of hits on the picture: the latest run with its ovals and ring, or the runs before it as dots only (each was read on its own,
// so their rings and ovals sit in as many places; user, 2026-12-11: "Yes", to dropping them)
type HitLayer = { taps: Tap[]; groups: AimGroup[]; aims: Tap[]; ring?: Tap; color: string; faded?: boolean };
function RecentHits({ layers, goal, width = RECENT_W, view }: { layers: HitLayer[]; goal?: HitGoal; width?: number; view?: ZoomArea }) {
  const edge = view ? 0 : 12; // px of green round the whole target, where misses show; a zoomed view has its own
  const scale = view ? width / view.w : width / targetZones.width;
  const area = view ?? { x: -edge / scale, y: -edge / scale }; // the target's point at the picture's top left corner, in cm
  const frameW = view ? width : width + 2 * edge; const frameH = view ? view.h * scale : targetZones.height * scale + 2 * edge;
  const dot = view ? 8 : 7; // px; a little larger on the zoomed picture, so the two colors are easy to tell apart
  const px = (tap: Tap) => ({ x: (tap.x - area.x) * scale, y: (tap.y - area.y) * scale });
  const inside = (value: number, size: number) => Math.max(dot / 2 + 1, Math.min(size - dot / 2 - 1, value)); // a miss off the picture sits at its edge
  // no aim mark on the picture (user, 2026-12-16: "Can you remove the whit crosshair?"); a layer's aims only widen a zoomed view
  return (
    <View style={[styles.recentFrame, { height: frameH, width: frameW }]}>
      <Image source={tapTarget} style={{ height: (targetZones.height + 2 * RIM) * scale, left: (-RIM - area.x) * scale, position: 'absolute', top: (-RIM - area.y) * scale, width: (targetZones.width + 2 * RIM) * scale }} />
      {layers.map((layer, number) => (
        <Fragment key={number}>
          {layer.ring && goal?.kind === 'group' ? <Ring color={layer.color} rx={(goal.cm / 2) * scale} ry={(goal.cm / 2) * scale} x={px(layer.ring).x} y={px(layer.ring).y} /> : null}
          {layer.groups.filter((group) => !group.onAim).map((group, index) => (
            <Ring color={layer.color} dashed degrees={group.degrees} key={index} rx={Math.max(5, group.along * scale)} ry={Math.max(5, group.across * scale)} x={px(group.center).x} y={px(group.center).y} />
          ))}
        </Fragment>
      ))}
      {/* the hits last, on top of every line, so none hides under a ring (user, 2026-12-09) */}
      {layers.map((layer, number) => layer.taps.map((tap, index) => (
        <View key={`${number}-${index}`} style={[styles.recentDot, { backgroundColor: layer.color, borderRadius: dot / 2, height: dot, opacity: layer.faded ? 0.75 : 1, width: dot, left: inside(px(tap).x, frameW) - dot / 2, top: inside(px(tap).y, frameH) - dot / 2 }]} />
      )))}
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
// aiming center mass"): the tapped hits on a target and a dashed oval round each group away from the aim point. The latest tapped run is
// set against the 5 tapped runs before it, both on one target in two colors with a Latest / 5 before table under it (user, 2026-12-10:
// "contrast the most recent session from the historic five recent sessions"; "use different colors on one target"; the latest is not in
// the 5, and older runs are left out; the colors and the table's color keys copy Your progress). 2026-12-10 too: no line above the picture, no white
// circle round the hits on the aim point, no aim mark (2026-12-16: removed everywhere), nothing under the table
// that the pictures or the table already show, and no "the book" or page numbers in the app's text (the pages stay in these comments).
// On a drill shot at a distance you choose, only runs from one distance are compared (a Distance drop-down picks which, when there are
// several), and on Practical Accuracy, Doubles, Group Shooting and Trigger Control at Speed the goal for that distance follows
// (src/data/hitGoals.ts): at 7 and 10 yards a ring that size placed round as many hits as it holds (consistency), at 15 and 25 every hit
// an A; how many hits land outside it, never a pass or fail. What a trend usually means and what to try fold into the "View hit pattern
// trends" tile, like the Scoring card's Misses and Penalties; its note names the directions (BOOK_NOTES.md section 3).
const percent = (count: number, total: number) => `${count} (${Math.round((100 * count) / total)}%)`;

// one set of hits read from the aim point: the groups away from it, the goal ring and the hits outside it. No "On your aim point" row
// (user, 2026-12-11: 'Remove "on your Aimpoint"'); the picture shows where the hits sit
export function readHits(taps: Tap[], goal?: HitGoal) {
  const read = readFromAim(taps);
  const away = read.groups.filter((group) => !group.onAim);
  return {
    taps, read, away,
    awayCount: away.reduce((sum, group) => sum + group.hits.length, 0),
    check: goal && read.groups.length ? goalRing(goal, taps) : undefined,
    span: goal?.kind === 'group' && read.groups.length ? groupWidth(taps) : undefined,
    directions: [...new Set(away.map((group) => group.direction))],
  };
}
export type HitRead = ReturnType<typeof readHits>;

// Hits with no trend (ours, approved 2026-12-23): good ones ask for more speed (p. 151, "Even if your target looks great, constantly be assessing if
// you could have shot sooner or more aggressively"); loose ones do not, and there is no one side to fix, so the grip and the feel of the
// hands (pp. 88, 151: "When you feel an errant shot happen because you pushed the gun sideways or some similar mistake, you will generally stop
// making that mistake so frequently"). Good: at most 15% outside the distance's goal, or, with no goal, 85% A hits (the range day's "Accurate day").
// Hits that are good but for their strays are not spread, so they get their own line (a tapped run of 4 on the aim point and 2 low left).
const GOOD_SHARE = 0.85;
const FEEL = 'Once you feel what sends a shot wide, you do it less often.';
const noTrendLines = (hits: HitRead) => {
  const off = hits.check ? hits.check.outside : hits.taps.filter((tap) => zoneOf(tap) !== 'a');
  const good = (list: Tap[]) => list.filter((tap) => !off.includes(tap)).length >= GOOD_SHARE * list.length;
  if (good(hits.taps)) return { good: true, says: 'Your hits are on your aim point.', next: 'With hits this good, ask whether you could have fired sooner: push the pace until a trend shows.' };
  const strays = hits.read.flyers;
  const rest = hits.taps.filter((tap) => !strays.includes(tap));
  if (strays.length && good(rest)) {
    const wide = strays.length === 1 ? 'One landed wide, and one hit alone is no trend.' : `The other ${strays.length} landed wide, too few on any one side to show a trend.`;
    return { good: false, says: `${rest.length} of your ${hits.taps.length} hits were around your aim point. ${wide}`, next: `Notice how your hands feel as each shot breaks. ${FEEL}` };
  }
  return { good: false, says: 'Your hits spread around your aim point, with no clear side to fix.', next: `Grip the gun the same way for every shot, and notice how your hands feel. ${FEEL}` };
};

// The trend most of the runs before show, a tie going to the one with more hits in it (user, 2026-12-11: "limit the trend for the previous
// sessions to 1 overall trend", then "instead of most severe, I should have said most recurring"; the tie is our choice). A trend that showed in
// only one of three runs or more does not recur, so it is none (ours, approved 2026-12-23).
const mostSeen = <Name extends string>(runs: Array<Array<{ name: Name; hits: number }>>): Name | undefined => {
  const tally = new Map<Name, { runs: number; hits: number }>();
  runs.forEach((run) => new Set(run.map((trend) => trend.name)).forEach((name) => {
    const count = tally.get(name) ?? { runs: 0, hits: 0 };
    tally.set(name, { runs: count.runs + 1, hits: run.reduce((sum, trend) => sum + (trend.name === name ? trend.hits : 0), count.hits) });
  }));
  return [...tally.entries()].filter(([, count]) => count.runs > 1 || runs.length < 3).sort((a, b) => b[1].runs - a[1].runs || b[1].hits - a[1].hits)[0]?.[0];
};

// pick: the page's own drop-down for the sessions it shows (the kind of mover), under the title
export function HitPatternTrend({ drill, sessions, pick }: { drill: Drill; sessions: TrainingSession[]; pick?: ReactNode }) {
  const [hand, setHand] = useState<ShootingHand>('Right');
  const [picked, setPicked] = useState<string>();
  const [pickedLevel, setPickedLevel] = useState<string>();
  const [rowWidth, setRowWidth] = useState(0);
  useEffect(() => { loadClassifierHhf().then((store) => { if (store.shootingHand) setHand(store.shootingHand); }); }, []);
  const chooseHand = (next: ShootingHand) => {
    setHand(next);
    loadClassifierHhf().then((store) => saveClassifierHhf({ ...store, shootingHand: next }));
  };

  const tapped = sessions.filter((session) => session.tapHits?.length).sort((a, b) => a.completedAt.localeCompare(b.completedAt));
  if (!tapped.length) return null;
  // on drills shot at a distance you choose, one distance at a time, the latest run's first
  const alike = alikeRuns(drill, tapped, picked);
  // the Confirmation Drill's levels the same way (user, 2026-12-23): a session is compared only with earlier ones at its own level; so too
  // Moving Targets' target orders
  const parts = skillSessionConfigs[drill.id];
  const levelOf = (session: TrainingSession) => session.reps?.[0]?.variant;
  const levels = parts?.compareParts ? (parts.variants ?? parts.targetChoices ?? []).map((part) => part.name).filter((name) => alike.runs.some((session) => levelOf(session) === name)) : [];
  const level = levels.length ? (pickedLevel && levels.includes(pickedLevel) ? pickedLevel : levelOf(alike.runs[alike.runs.length - 1]!)) : undefined;
  const runs = alike.runs.filter((session) => !level || levelOf(session) === level);
  const latestRun = runs[runs.length - 1]!;
  const beforeRuns = runs.slice(-1 - RECENT_TAPPED, -1);
  const goal = hitGoalFor(drill.id, alike.choice);
  const ringed = goal?.kind === 'group' ? goal : undefined;
  const latest = readHits(latestRun.tapHits!, goal);
  // The runs before it, each read on its own and then averaged, as Your progress's "Last 5 avg" column (user, 2026-12-11: "Yes", to
  // reading them run by run; pooled into one set, runs grouped in different places blurred into one cloud round the aim point that read
  // as no trend, one goal ring could not hold their groups, and the span only grew with every run added)
  const before = beforeRuns.map((session) => readHits(session.tapHits!, goal));
  const sets = [latest, ...before];
  // a Skills session of reps (a hit-factor Skill too) is a session, a drill's result a run
  const unit = drill.scoring === 'Reps' || isHitFactorSkill(drill.id) ? 'session' : 'run';
  const beforeName = before.length === 1 ? `the ${unit} before it` : `the ${before.length} before it`;
  const beforeHead = before.length === 1 ? '1 before' : `${before.length} before avg`;
  const dates = (list: TrainingSession[]) => {
    const first = formatShortDate(list[0]!.completedAt); const last = formatShortDate(list[list.length - 1]!.completedAt);
    return first === last ? first : `${first} – ${last}`;
  };
  const anyGroups = sets.some((set) => set.read.groups.length);
  // Special Challenges (user, 2026-12-23), and Mounted Movement: the Trend row names what Your hits below names, the ovals go round those
  // hits, and no hit is a stray; the runs before show the reading most of them have, each read on its own, as their trend below
  const ownRead = readsTogether(parts) ? (session: TrainingSession) => readSessionHits(parts!, [session]) : undefined;
  const latestOwn = ownRead?.(latestRun);
  const ownBefore = (ownRead && mostSeen(beforeRuns.map((session) => ownRead(session).trends))) || 'None';
  const strays = !latestOwn && sets.some((set) => set.read.flyers.length);
  // the runs before show one overall trend, the most recurring (mostSeen)
  type Direction = HitRead['directions'][number];
  const beforeTop = mostSeen(before.map((set) => set.away.map((group) => ({ name: group.direction, hits: group.hits.length }))));
  // most hits away from the aim point (the fundamentals, pp. 82, 150); the runs before counted together
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
  const mostlyAway = (list: HitRead[]) => list.length > 0 && 2 * sum(list.map((set) => set.awayCount)) > sum(list.map((set) => set.taps.length));
  // the grip and trigger advice (the fundamentals line and the trends tile) only on the marksmanship drills (coachesGrip, user
  // 2026-12-16); elsewhere the card keeps the picture and the table
  const coached = coachesGrip(drill.id);
  const fundamentals = !coached ? '' : mostlyAway([latest]) && mostlyAway(before) ? `In your latest ${unit} and in ${beforeName}, most`
    : mostlyAway([latest]) ? `In your latest ${unit}, most` : mostlyAway(before) ? `In ${beforeName}, most` : '';
  // what the latest run's trends and the runs before's one trend usually mean, each said once, titled with where it showed; how the trends
  // changed is left to the picture (user, 2026-12-10). Low left and high right in the latest run are the grip changing during the string
  // (p. 92): one reading for the pair, and either direction has its own only where it showed without the other
  type Trends = { directions: Direction[] };
  const beforeTrends: Trends | undefined = beforeTop ? { directions: [beforeTop] } : undefined;
  const trendSets: Trends[] = [latest, ...(beforeTrends ? [beforeTrends] : [])];
  const directions = [...new Set(trendSets.flatMap((set) => set.directions))];
  const whereOf = (has: (set: Trends) => boolean) => !before.length ? '' : has(latest) && beforeTrends && has(beforeTrends) ? ` (latest and ${before.length} before)` : has(latest) ? ' (latest)' : ` (${before.length} before)`;
  const pairIn = (set: Trends) => gripChanged(set.directions, hand);
  const inPair = (set: Trends, direction: Direction) => pairIn(set) && !gripChanged(set.directions.filter((other) => other !== direction), hand);
  const pair = directions.filter((direction) => trendSets.some((set) => inPair(set, direction)));
  const alone = directions.filter((direction) => trendSets.some((set) => set.directions.includes(direction) && !inPair(set, direction)));
  // the latest in the first chart color, the runs before it in the second (Your progress's line colors); with both, zoomed in round every hit
  const columns = [{ name: 'Latest', color: seriesColors[0]!, runs: [latestRun] }, ...(before.length ? [{ name: beforeHead, color: seriesColors[1]!, runs: beforeRuns }] : [])];
  const beforeTaps = before.flatMap((set) => set.taps);
  const beforeAims = before.flatMap((set) => set.read.aims);
  const layers: HitLayer[] = [
    ...(before.length ? [{ taps: beforeTaps, groups: [], aims: beforeAims, color: columns[1]!.color, faded: true }] : []),
    { taps: latest.taps, groups: latestOwn ? latestOwn.ovals : latest.read.groups, aims: latest.read.aims, ring: latest.check?.center, color: columns[0]!.color },
  ];
  const view = before.length ? viewOf([...latest.taps, ...beforeTaps, ...latest.read.aims, ...beforeAims], latestOwn ? latestOwn.ovals : latest.read.groups) : undefined;
  // the runs before: the average per run (whole numbers, as Your progress rounds its points), the share of all their hits, and their one
  // trend; the latest's trends one to a line, so none breaks across two
  const average = (values: number[]) => sum(values) / values.length;
  const read = before.filter((set) => set.read.groups.length);
  const spans = before.flatMap((set) => (set.span ? [set.span] : []));
  const checked = before.filter((set) => set.check);
  const outside = (list: HitRead[]) => sum(list.map((set) => set.check!.outside.length));
  const beforeTrend = !read.length ? '–' : beforeTop ? hitLabels[beforeTop] : 'None';
  const latestTrend = !latest.read.groups.length ? '–' : latest.away.length ? latest.directions.map((direction) => hitLabels[direction]).join('\n') : 'None';
  const beforeValues = (value: string) => (before.length ? [value] : []);
  // no-shoot hits get a row of their own when there are any, as strays do; the ones that touch nothing else count among the hits, but the
  // picture leaves them out, as they are not on the target
  const noShoots = [latestRun, ...beforeRuns].map((session) => (parts ? noShootsOf(parts, session) : { all: 0, only: 0 }));
  const rows: { label: string; values: string[] }[] = [
    { label: 'Dates', values: columns.map((column) => dates(column.runs)) },
    { label: 'Hits', values: [String(latest.taps.length + noShoots[0]!.only), ...beforeValues(String(Math.round(average(before.map((set, index) => set.taps.length + noShoots[index + 1]!.only)))))] },
    ...(noShoots.some((run) => run.all) ? [{ label: 'No-shoots', values: [String(noShoots[0]!.all), ...beforeValues(String(Math.round(average(noShoots.slice(1).map((run) => run.all)))))] }] : []),
    ...(ringed ? [{ label: 'Group span', values: [latest.span ? `${inches(latest.span)} in` : '–', ...beforeValues(spans.length ? `${inches(average(spans))} in` : '–')] }] : []),
    ...(goal ? [{ label: 'Outside the goal', values: [
      latest.check ? percent(latest.check.outside.length, latest.taps.length) : '–',
      ...beforeValues(checked.length ? `${Math.round(outside(checked) / checked.length)} (${Math.round((100 * outside(checked)) / sum(checked.map((set) => set.taps.length)))}%)` : '–'),
    ] }] : []),
    { label: 'Trend', values: latestOwn ? [latestOwn.trends.map((trend) => trend.name).join('\n') || 'None', ...beforeValues(ownBefore)] : [latestTrend, ...beforeValues(beforeTrend)] },
    ...(strays ? [{ label: 'Strays', values: [String(latest.read.flyers.length), ...beforeValues(String(Math.round(average(before.map((set) => set.read.flyers.length)))))] }] : []),
  ];

  return (
    <Card style={styles.card}>
      <Text style={styles.title}>Hit patterns</Text>
      {pick}
      {alike.choices.length > 1 ? <Dropdown compact label={alike.label} value={alike.choice} options={alike.choices} onChange={setPicked} /> : null}
      {levels.length > 1 ? <Dropdown compact label={parts!.compareParts!} value={level!} options={levels} onChange={setPickedLevel} /> : null}
      {/* both sets: the card's full width, so overlapping rings stay apart; one run: the whole target at 230 px */}
      <View onLayout={(event) => setRowWidth(event.nativeEvent.layout.width)}>
        {before.length && !rowWidth ? null : <RecentHits goal={goal} layers={layers} view={view} width={before.length ? rowWidth : RECENT_W} />}
      </View>
      <View>
        {/* each column's color key beside its name, as Your progress's table keys its lines */}
        <View style={styles.tableRow}>
          <Text style={[styles.tableHead, styles.tableName]}> </Text>
          {columns.map((column) => (
            <View key={column.name} style={styles.tableKeyCell}>
              <View style={[styles.tableKey, { backgroundColor: column.color }]} />
              <Text style={styles.tableHeadText}>{column.name}</Text>
            </View>
          ))}
        </View>
        {rows.map((row) => (
          <View key={row.label} style={[styles.tableRow, styles.tableLine]}>
            <Text style={[styles.tableLabel, styles.tableName]}>{row.label}</Text>
            {row.values.map((value, index) => <Text key={index} style={styles.tableCell}>{value}</Text>)}
          </View>
        ))}
      </View>
      {fundamentals ? <Text style={styles.line}>{fundamentals} of your hits landed away from where you aimed. Work on grip pressure and the trigger finger first; if a tight group keeps landing in the same wrong place, have a friend shoot the gun to check the sights.</Text> : null}
      {anyGroups || latestOwn ? null : <Text style={styles.muted}>Tap at least 3 hits to see your group.</Text>}
      {anyGroups && coached ? (
        <SubSection title="View hit pattern trends" note={directions.length ? directions.map((direction) => hitLabels[direction]).join(', ') : 'No trend'}>
          {pair.length ? <TrendAdvice reading={gripChangedReading} title={`${pair.map((direction) => hitLabels[direction]).join(' and ')}${whereOf(pairIn)}`} /> : null}
          {alone.map((direction) => {
            const reading = bookReading(direction, hand);
            const title = directions.length > 1 || before.length ? `${hitLabels[direction]}${whereOf((set) => set.directions.includes(direction))}` : undefined;
            if (reading) return <TrendAdvice key={direction} reading={reading} title={title} />;
            return <DirectionAdvice direction={direction} hand={hand} key={direction} title={title} />;
          })}
          {/* a trend the app reads as grip suggests Sight Tracking (user, 2026-12-12) */}
          {drill.id !== SIGHT_TRACKING_ID && gripTrend(directions, hand) ? (
            <View style={styles.adviceBlock}>
              <Text style={styles.adviceTitle}>{sightTrackingTip.title}</Text>
              <Text style={styles.line}>{sightTrackingTip.line}</Text>
            </View>
          ) : null}
          {!directions.length ? (
            <View style={styles.adviceBlock}>
              <Text style={styles.summary}>{noTrendLines(latest).says}</Text>
              <Text style={styles.line}>{noTrendLines(latest).next}</Text>
            </View>
          ) : null}
          <Text style={styles.muted}>{readingNote}</Text>
          <Dropdown compact label="Shooting hand" value={hand} options={['Right', 'Left']} onChange={(option) => chooseHand(option as ShootingHand)} />
        </SubSection>
      ) : null}
    </Card>
  );
}

// a direction the book gives no reading for: common causes and what to try
function DirectionAdvice({ direction, hand, title }: { direction: HitDirection; hand: ShootingHand; title?: string }) {
  const advice = hitAdvice(direction, hand);
  return (
    <View style={styles.adviceBlock}>
      {title ? <Text style={styles.adviceTitle}>{title}</Text> : null}
      <Text style={styles.line}>{otherDirectionNote}</Text>
      <Text style={styles.heading}>Common causes</Text>
      {advice.causes.map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
      <Text style={styles.heading}>Try</Text>
      {advice.tryThis.map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
    </View>
  );
}

// what a trend usually means, and what to try (from the book; the pages stay in src/data/hitPatterns.ts)
function TrendAdvice({ reading, title }: { reading: BookReading; title?: string }) {
  return (
    <View style={styles.adviceBlock}>
      {title ? <Text style={styles.adviceTitle}>{title}</Text> : null}
      <Text style={styles.heading}>What it usually means</Text>
      <Text style={styles.line}>{reading.meaning}</Text>
      <Text style={styles.heading}>Try</Text>
      {reading.tryThis.map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
    </View>
  );
}

// The Skills Results page (user, 2026-12-11: "Please spend some time thinking about the format of this page. It seems clunky to me and not
// well thought out. Maybe reference some other apps for ideas."; "Yes, build it", to design/results-page-proposal.png). Ideas from other
// apps: MantisX's shot list with session averages and coaching from the shot pattern, archery scoring apps' hit map with the group beside
// the numbers, Strava's summary numbers first and the details after. It opens on the answer: the session's hits, zoomed in as on the
// drill page's two-set picture, beside the numbers, each goal under its number (the numbers styled like History's summary strip).
export type ResultStat = { value: string; label: string; goal?: string };
const RESULT_PIC_W = 140;
const TREND_PIC_W = 110; // the picture in a trend row, beside its line
// noTrend: no trend ovals (a drill that reads its hits in its own way); ovals: its own ones, round the dragged hits
export function SessionResultCard({ hits, goal, stats, noTrend = false, ovals = [] }: { hits?: HitRead; goal?: HitGoal; stats: ResultStat[]; noTrend?: boolean; ovals?: AimGroup[] }) {
  const picture = hits?.taps.length ? hits : undefined;
  const statViews = stats.map((stat, index) => (
    <View key={stat.label} style={[picture ? styles.statItem : styles.statCell, index > 0 && (picture ? styles.statLineTop : styles.statLineLeft)]}>
      <Text style={[styles.statValue, !picture && styles.centered]}>{stat.value}</Text>
      <Text style={[styles.statLabel, !picture && styles.centered]}>{stat.label}</Text>
      {stat.goal ? <Text style={[styles.statGoal, !picture && styles.centered]}>{stat.goal}</Text> : null}
    </View>
  ));
  if (!picture) return <Card style={styles.resultCard}><View style={styles.statRow}>{statViews}</View></Card>;
  const layer: HitLayer = { taps: picture.taps, groups: noTrend ? ovals : picture.read.groups, aims: picture.read.aims, ring: picture.check?.center, color: seriesColors[0]! };
  return (
    <Card style={styles.resultCard}>
      <View style={styles.resultRow}>
        <RecentHits goal={goal} layers={[layer]} view={viewOf([...picture.taps, ...picture.read.aims], layer.groups)} width={RESULT_PIC_W} />
        <View style={styles.statColumn}>{statViews}</View>
      </View>
      {picture.read.groups.length || noTrend ? null : <Text style={styles.muted}>Tap at least 3 hits to see your group.</Text>}
    </Card>
  );
}

// A fold-out row of the two cards below: its title, a note beside it (how many hits), its lines
export type AdviceRow = { title: string; note?: string; lines: string[] };
type Row = { key: string; title: string; note?: string; body: ReactNode };
const rowOf = ({ title, note, lines }: AdviceRow): Row => ({ key: `row-${title}`, title, note, body: lines.map((line) => <Text key={line} style={styles.line}>{lines.length > 1 ? '• ' : ''}{line}</Text>) });
const foldOuts = (rows: Row[], openFirst = false) => rows.map((row, index) => <SubSection key={row.key} note={row.note} startOpen={openFirst && !index} title={row.title}>{row.body}</SubSection>);
// the rows alone, the first one open, for an entry's own page, where the section heading above the card names them
export const AdviceRows = ({ rows }: { rows: AdviceRow[] }) => <Card style={styles.resultCard}>{foldOuts(rows.map(rowOf), true)}</Card>;

// "What to work on": only what this session's hits and times show, so all of it is something to work on, and no card when they show nothing. The
// drill's general mistakes are in What to watch for, a card of its own below it (user, 2026-12-24, on one list with both, the general ones under
// "Watch for: your hits do not show these": "The "what to work on" box is still confusing. Do I need to work on these or not? I'm seeing
// conflicting information."). Fold-out tiles, the first one open: the trends read from the hits (most hits first; low left with high right as
// one, the grip changing, p. 92), then "Away from your aim point" when most hits are (the fundamentals, pp. 82, 150); or found: what a Skill
// that reads its hits in its own way found in them; then what the shot times say; the Shooting hand drop-down last, as in the trends tile.
// quiet: said in place of the rows when the hits were read and show none of the drill's mistakes
// offerSightTracking: Sight Tracking may be suggested from a grip trend in the hits (not on Sight Tracking itself) (user, 2026-12-12)
// rushed: the shot times already read as too fast (src/data/shotTimes.ts), so good hits do not also say to push the pace
export function WorkOnCard({ hits, found, times, quiet, offerSightTracking = false, rushed = false }: { hits?: HitRead; found: AdviceRow[]; times: AdviceRow[]; quiet?: string; offerSightTracking?: boolean; rushed?: boolean }) {
  const [hand, setHand] = useState<ShootingHand>('Right');
  useEffect(() => { loadClassifierHhf().then((store) => { if (store.shootingHand) setHand(store.shootingHand); }); }, []);
  const chooseHand = (next: ShootingHand) => {
    setHand(next);
    loadClassifierHhf().then((store) => saveClassifierHhf({ ...store, shootingHand: next }));
  };
  const total = hits?.taps.length ?? 0;
  const directions = hits?.directions ?? [];
  const inPair = (direction: HitDirection) => gripChanged(directions, hand) && !gripChanged(directions.filter((other) => other !== direction), hand);
  const pair = directions.filter(inPair);
  const hitsIn = (list: HitDirection[]) => (hits?.away ?? []).filter((group) => list.includes(group.direction)).reduce((sum, group) => sum + group.hits.length, 0);
  type Entry = Row & { count: number };
  // Each trend row opens on the hits it means (user, 2026-12-16: "I can't tell which hits it means"): the session's picture again,
  // copied from the Results card's, with this trend's hits and ovals in the first chart color and the other hits faded gray, as Hit
  // patterns fades the runs before; beside it how many hits were on the aim point, and, when the trend holds fewer than half the hits,
  // that it is a clue, not proof (user: "It sounds too sure of itself")
  const onAim = (hits?.read.groups ?? []).filter((group) => group.onAim).reduce((sum, group) => sum + group.hits.length, 0);
  const shown = (list: HitDirection[], advice: ReactNode) => {
    const groups = (hits?.away ?? []).filter((group) => list.includes(group.direction));
    const mine = groups.flatMap((group) => group.hits);
    const others = (hits?.taps ?? []).filter((tap) => !mine.includes(tap));
    // where the rest sat, or, with most of the hits in this one group, how far off it is
    const place = onAim ? `${onAim} of your ${total} hits were around your aim point.` : groups.length === 1 && 2 * mine.length > total ? `Your group sits about ${inches(groups[0]!.offset)} in from your aim point.` : '';
    return (
      <>
        <View style={styles.resultRow}>
          <RecentHits layers={[{ taps: others, groups: [], aims: [], color: colors.muted, faded: true }, { taps: mine, groups, aims: hits?.read.aims ?? [], color: seriesColors[0]! }]}
            view={viewOf([...(hits?.taps ?? []), ...(hits?.read.aims ?? [])], groups)} width={TREND_PIC_W} />
          <View style={styles.flexOne}>
            {place ? <Text style={styles.line}>{place}</Text> : null}
            {2 * mine.length < total ? <Text style={styles.muted}>A pattern in fewer than half your hits is a clue, not proof: see if it shows again next session.</Text> : null}
          </View>
        </View>
        {advice}
      </>
    );
  };
  const trends: Entry[] = [
    ...(pair.length ? [{ key: 'pair', title: pair.map((direction) => hitLabels[direction]).join(' and '), count: hitsIn(pair), body: shown(pair, <TrendAdvice reading={gripChangedReading} />) }] : []),
    ...directions.filter((direction) => !inPair(direction)).map((direction) => {
      const reading = bookReading(direction, hand);
      return { key: direction, title: hitLabels[direction], count: hitsIn([direction]), body: shown([direction], reading ? <TrendAdvice reading={reading} /> : <DirectionAdvice direction={direction} hand={hand} />) };
    }),
  ].sort((a, b) => b.count - a.count).map((entry) => ({ ...entry, note: `${entry.count} of ${total} hits` }));
  const none = hits ? noTrendLines(hits) : { says: '', next: '', good: true };
  // what the hits show (Sight Tracking with them, as it reads from the hits too), and what the times do, each under a heading when both are there
  const fromHits: Row[] = [
    ...trends,
    ...(hits && 2 * hits.awayCount > total ? [{ key: 'away', title: 'Away from your aim point', note: `${hits.awayCount} of ${total} hits`,
      body: shown(directions, <Text style={styles.line}>Most of your hits landed away from where you aimed. Work on grip pressure and the trigger finger first; if a tight group keeps landing in the same wrong place, have a friend shoot the gun to check the sights.</Text>) }] : []),
    ...(hits?.read.groups.length && !directions.length ? [{ key: 'none', title: 'No trend in your hits',
      body: <Text style={styles.line}>{none.says}{rushed && none.good ? '' : ` ${none.next}`}</Text> }] : []),
    ...(offerSightTracking && gripTrend(directions, hand) ? [{ key: 'sight-tracking', title: sightTrackingTip.title, body: <Text style={styles.line}>{sightTrackingTip.line}</Text> }] : []),
    ...found.map(rowOf),
  ];
  const fromTimes = times.map(rowOf);
  if (!fromHits.length && !fromTimes.length && !quiet) return null;
  const heading = (name: string) => (fromHits.length && fromTimes.length ? <Text style={styles.heading}>{name}</Text> : null);
  return (
    <Card style={styles.resultCard}>
      <Text style={styles.title}>What to work on</Text>
      {heading('Your hits')}
      {foldOuts(fromHits, true)}
      {heading('Your times')}
      {foldOuts(fromTimes, !fromHits.length)}
      {fromHits.length || fromTimes.length ? null : <Text style={styles.line}>{quiet}</Text>}
      {directions.length ? (
        <>
          <Text style={styles.muted}>{readingNote}</Text>
          <Dropdown compact label="Shooting hand" value={hand} options={['Right', 'Left']} onChange={(option) => chooseHand(option as ShootingHand)} />
        </>
      ) : null}
    </Card>
  );
}

// "What to watch for": the drill's own mistakes, for the ones only the shooter can have noticed, then its general lines (more). Its line answers
// "Do I need to work on these or not?" (user, 2026-12-24); the pages put their corrections the same way ("If you feel like you are stopping
// rough into a shooting position ...", p. 206). Every mistake starts closed: open, it reads as a finding (user, 2026-12-23)
export function WatchForCard({ mistakes, more }: { mistakes: AdviceRow[]; more: AdviceRow[] }) {
  if (!mistakes.length && !more.length) return null;
  return (
    <Card style={styles.resultCard}>
      <Text style={styles.title}>What to watch for</Text>
      {mistakes.length ? <Text style={styles.muted}>{mistakes.length > 1 ? 'Common mistakes on this drill. Work on one only if you noticed it.' : 'A common mistake on this drill. Work on it only if you noticed it.'}</Text> : null}
      {foldOuts(mistakes.map(rowOf))}
      {mistakes.length && more.length ? <Text style={styles.heading}>More on this drill</Text> : null}
      {foldOuts(more.map(rowOf), !mistakes.length)}
    </Card>
  );
}

const styles = StyleSheet.create({
  block: { gap: 12 },
  prompt: { color: colors.text, fontSize: 12, lineHeight: 18 },
  cellActive: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  cellText: { color: colors.muted, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  cellTextActive: { color: colors.accent },
  preview: { backgroundColor: colors.surfaceRaised, borderRadius: 14, height: 300, width: '100%' },
  link: { color: colors.accent, fontSize: 12, fontWeight: '800', textDecorationLine: 'underline' },
  buttonRow: { flexDirection: 'row', gap: 8 },
  flexOne: { flex: 1 },
  card: { gap: 12, marginTop: 12 },
  resultCard: { gap: 12 },
  resultRow: { flexDirection: 'row', gap: 16 },
  statColumn: { flex: 1, justifyContent: 'space-between' },
  statRow: { flexDirection: 'row' },
  statItem: { paddingVertical: 4 },
  statCell: { flex: 1, paddingHorizontal: 4 },
  statLineTop: { borderTopColor: colors.border, borderTopWidth: 1 },
  statLineLeft: { borderLeftColor: colors.border, borderLeftWidth: 1 },
  statValue: { color: colors.text, fontSize: 22, fontWeight: '900' },
  statLabel: { color: colors.muted, fontSize: 12, marginTop: 1 },
  statGoal: { color: colors.text, fontSize: 12, fontWeight: '800', marginTop: 1 },
  centered: { textAlign: 'center' },
  title: { color: colors.text, fontSize: 18, fontWeight: '900' },
  muted: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  summary: { color: colors.text, fontSize: 13, fontWeight: '800', lineHeight: 19 },
  adviceBlock: { gap: 3 },
  adviceTitle: { color: colors.text, fontSize: 13, fontWeight: '900', marginTop: 4 },
  heading: { color: colors.accent, fontSize: 12, fontWeight: '900', marginTop: 8, textTransform: 'uppercase' },
  line: { color: colors.text, fontSize: 12, lineHeight: 18 },
  tapBlock: { gap: 8 },
  // the one-time tip: the entry page's note look (accent edge on accentSoft), with its own Got it button
  tipBox: { backgroundColor: colors.accentSoft, borderColor: colors.accent, borderRadius: 8, borderWidth: 1, paddingBottom: 12, paddingLeft: 12, paddingRight: 4 },
  tipHead: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  tipHeadText: { color: colors.accent, flex: 1, fontSize: 13, fontWeight: '800' },
  tipBody: { color: colors.text, fontSize: 12, lineHeight: 18, paddingRight: 8 },
  tipButton: { alignItems: 'center', justifyContent: 'center', minHeight: 44, minWidth: 64, paddingHorizontal: 8 },
  tipPressed: { opacity: 0.6 },
  tipButtonText: { color: colors.accent, fontSize: 15, fontWeight: '800' },
  tapFrame: { alignSelf: 'center', backgroundColor: '#1F3A2C', borderColor: colors.border, borderRadius: 14, borderWidth: 1 },
  tapInner: { height: '100%', width: '100%' },
  dot: { alignItems: 'center', backgroundColor: colors.accent, borderColor: colors.background, borderRadius: 8, borderWidth: 1.5, height: 16, justifyContent: 'center', position: 'absolute', width: 16 },
  dotMiss: { backgroundColor: colors.danger },
  dotNoShoot: { backgroundColor: '#222622', borderColor: colors.accent },
  dotTextNoShoot: { color: colors.white },
  dotText: { color: colors.background, fontSize: 12, fontWeight: '900' },
  dotActive: { borderColor: colors.white, borderWidth: 2 },
  loupe: { backgroundColor: '#1F3A2C', borderColor: colors.accent, borderRadius: LOUPE / 2, borderWidth: 2, height: LOUPE, overflow: 'hidden', position: 'absolute', width: LOUPE },
  loupeDot: { backgroundColor: colors.accent, borderColor: colors.background, borderRadius: 6, borderWidth: 1, height: 12, position: 'absolute', width: 12 },
  crossH: { backgroundColor: 'rgba(16, 23, 20, 0.55)', height: 1, left: 0, position: 'absolute', right: 0 },
  crossV: { backgroundColor: 'rgba(16, 23, 20, 0.55)', bottom: 0, position: 'absolute', top: 0, width: 1 },
  hole: { backgroundColor: 'rgba(229, 169, 78, 0.35)', borderColor: colors.accent, borderRadius: 999, borderWidth: 2, position: 'absolute' },
  loupeZone: { alignSelf: 'center', backgroundColor: 'rgba(16, 23, 20, 0.8)', borderRadius: 8, bottom: 8, color: colors.white, fontSize: 12, fontWeight: '900', overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 1, position: 'absolute' },
  summaryDone: { color: colors.accent },
  recentFrame: { alignSelf: 'center', backgroundColor: '#1F3A2C', borderRadius: 8, overflow: 'hidden' },
  tableRow: { alignItems: 'center', flexDirection: 'row', gap: 8, paddingVertical: 8 },
  tableLine: { borderTopColor: colors.border, borderTopWidth: 1 },
  tableHead: { color: colors.muted, flex: 1, fontSize: 12, fontWeight: '800', letterSpacing: 0.6, textAlign: 'right', textTransform: 'uppercase' },
  tableName: { flex: 1.3, textAlign: 'left' },
  tableKeyCell: { alignItems: 'center', flex: 1, flexDirection: 'row', gap: 4, justifyContent: 'flex-end' },
  tableKey: { borderColor: colors.background, borderRadius: 4, borderWidth: 1, height: 8, width: 8 },
  tableHeadText: { color: colors.muted, fontSize: 12, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' },
  tableLabel: { color: colors.muted, fontSize: 12, fontWeight: '800' },
  tableCell: { color: colors.text, flex: 1, fontSize: 13, fontVariant: ['tabular-nums'], fontWeight: '800', textAlign: 'right' },
  recentDot: { borderColor: colors.background, borderWidth: 1, position: 'absolute' },
});
