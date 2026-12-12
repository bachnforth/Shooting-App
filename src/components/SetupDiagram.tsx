import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

type ElementKind = 'arrow' | 'barrier' | 'cone' | 'guide' | 'line' | 'position' | 'shooter' | 'target' | 'movingTarget' | 'text';

type DiagramElement = {
  kind: ElementKind;
  x: number;
  y: number;
  label?: string;
  angle?: number;
  length?: number;
};

type Diagram = {
  note: string;
  elements: DiagramElement[];
};

const target = (x: number, y: number, label?: string): DiagramElement => ({ kind: 'target', x, y, label });
const movingTarget = (x: number, y: number, label?: string): DiagramElement => ({ kind: 'movingTarget', x, y, label });
const position = (x: number, y: number, label: string): DiagramElement => ({ kind: 'position', x, y, label });
const barrier = (x: number, y: number, label?: string): DiagramElement => ({ kind: 'barrier', x, y, label });
const cone = (x: number, y: number, label: string): DiagramElement => ({ kind: 'cone', x, y, label });
const arrow = (x: number, y: number, angle = 0, label?: string): DiagramElement => ({ kind: 'arrow', x, y, angle, label });
const line = (x: number, y: number, length: number, angle = 0, label?: string): DiagramElement => ({ kind: 'line', x, y, length, angle, label });
const guide = (x: number, y: number, length: number): DiagramElement => ({ kind: 'guide', x, y, length });
const text = (x: number, y: number, label: string): DiagramElement => ({ kind: 'text', x, y, label });

// Setup drawings only for entries with more than one target (user, 2026-12-07 for the Drills; 2026-12-08 for the whole app: "remove the
// sketches for anything that only use a single target"). One-target Standards whose scoring zones are not the plain USPSA zones show a
// picture of the target instead, under the heading "Target" (user, 2026-12-08: "please just provide a visual example of what the target
// should look like with the modified scoring zones"; tools/setup-graphics/s_standard_targets.py).
const imageDiagrams: Record<string, { asset: number; aspectRatio: number; maxWidth?: number; note?: string; title?: string }> = {
  'skill-transition-entry-exit': {
    asset: require('../../assets/ui/skill-transition-exit-entry-setup.png'),
    aspectRatio: 1.404,
  },
  'skill-accelerator': {
    asset: require('../../assets/ui/skill-accelerator-setup.png'),
    aspectRatio: 0.767,
  },
  'skill-distance-changeup': {
    asset: require('../../assets/ui/skill-distance-changeup-setup.png'),
    aspectRatio: 1.158,
    note: 'Place the 15-yard target so no shot at one target can pass through into another.',
  },
  'skill-moving-targets': {
    asset: require('../../assets/ui/skill-moving-targets-setup.png'),
    aspectRatio: 1.435,
    note: 'An example. Use whatever props and activated targets you have: swingers, drop turners, max traps, windmills or others.',
  },
  'skill-single-handed': {
    asset: require('../../assets/ui/skill-single-handed-setup.png'),
    aspectRatio: 1.435,
    note: 'An example. Set up any targets you like.',
  },
  'skill-confirmation': {
    asset: require('../../assets/ui/skill-confirmation-setup.png'),
    aspectRatio: 1.65,
  },
  'skill-wide-transitions': {
    asset: require('../../assets/ui/skill-wide-transitions-setup.png'),
    aspectRatio: 2.129,
    note: 'An example. Use any two arrays of targets.',
  },
  'skill-unmounted-movement': { asset: require('../../assets/ui/skill-unmounted-movement-setup.png'), aspectRatio: 1.913, note: 'An example. Set at least two shooting positions, at least five steps apart, each with a few targets.' },
  'skill-mounted-movement': { asset: require('../../assets/ui/skill-mounted-movement-setup.png'), aspectRatio: 1.913, note: 'An example. Set two shooting positions 1 to 4 steps apart, with targets shot from each.' },
  'skill-hitting-the-spot': { asset: require('../../assets/ui/skill-hitting-the-spot-setup.png'), aspectRatio: 1.467, note: 'An example. Set the two vision barriers close together so you cannot see all of position 2\'s targets without shifting with your legs; the fault line keeps you back from the opening, and every shot from position 2 must pass through it. Position 1 needs only one target.' },
  'skill-shooting-on-move': { asset: require('../../assets/ui/skill-shooting-on-move-setup.png'), aspectRatio: 1.913, note: 'An example. Mark the two positions and give each one target hard enough that you stop to shoot it; set the other targets in the free-fire zone between them.' },
  'skill-go-stop': { asset: require('../../assets/ui/skill-go-stop-setup.png'), aspectRatio: 1.913, note: 'An example. Mark several shooting positions with cones, each with its own target.' },
  // Spot to Spot's sample setup is the same random target set as Single-handed Shooting's (pp. 95 and 101), so it shows the same drawing
  'skill-spot-to-spot': { asset: require('../../assets/ui/skill-single-handed-setup.png'), aspectRatio: 1.435, note: 'An example. Use whatever targets you are training on.' },
  'skill-bar-hop': { asset: require('../../assets/ui/skill-bar-hop-setup.png'), aspectRatio: 1.222, note: 'The stick only makes you move; it is not a fault line.' },
  'skill-mock-stage': { asset: require('../../assets/ui/skill-mock-stage-setup.png'), aspectRatio: 1.833, note: "An example, in this order: T1 to T4 from position 1, T3 to T6 from position 2, T2 and T3 from position 3. A target can be shot from more than one position." },
  // Target Transitions' sample setup is the same random target set as Single-handed Shooting's (pp. 95 and 97)
  'skill-target-transitions': { asset: require('../../assets/ui/skill-single-handed-setup.png'), aspectRatio: 1.435, note: 'An example. Use targets of mixed distance and difficulty, a plain cross-section of what you expect at matches.' },
  'skill-designated-target': { asset: require('../../assets/ui/skill-designated-target-setup.png'), aspectRatio: 1.737, note: 'An example with five targets. Use at least three (five recommended; more uses a lot of ammunition), of different distance and difficulty.' },
  'skill-rhythm-drill': { asset: require('../../assets/ui/skill-rhythm-drill-setup.png'), aspectRatio: 1.65 },
  // the book's standard drills with three targets (user, 2026-12-07: sketches only for the drills that use multiple targets)
  'pst-one-per-target': { asset: require('../../assets/ui/book-standard-25-setup.png'), aspectRatio: 1.65 },
  'pst-blake-drill': { asset: require('../../assets/ui/book-standard-25-setup.png'), aspectRatio: 1.65 },
  'pst-el-prez': { asset: require('../../assets/ui/book-standard-25-setup.png'), aspectRatio: 1.65 },
  'pst-criss-cross': { asset: require('../../assets/ui/book-standard-15-setup.png'), aspectRatio: 1.65 },
  'pst-strong-hand-only': { asset: require('../../assets/ui/book-standard-15-setup.png'), aspectRatio: 1.65 },
  'pst-weak-hand-only': { asset: require('../../assets/ui/book-standard-15-setup.png'), aspectRatio: 1.65 },
  'skill-movement': { asset: require('../../assets/ui/skill-movement-setup.png'), aspectRatio: 1.913, note: 'An example. Set the targets as a fair picture of what you expect to see in matches; the number over a target is the position it is shot from.' },
  'skill-special-challenges': { asset: require('../../assets/ui/skill-special-challenges-setup.png'), aspectRatio: 1.535, note: 'An example: lean out from behind the barrels at position 1. Build small, simple challenges you expect in matches; the number over a target is the position it is shot from.' },
  'skill-mxad': {
    asset: require('../../assets/ui/skill-mxad-setup.png'),
    aspectRatio: 1.32,
    note: 'Set the targets so the gun barely swings from one to the other: the transition is almost all in depth.',
  },
  'skill-track-a-zone': {
    asset: require('../../assets/ui/skill-track-a-zone-setup.png'),
    aspectRatio: 1.32,
    note: 'Use opaque vision barriers. There are no fault lines, and you should not have to lean.',
  },
  'imported-raven-wing': {
    asset: require('../../assets/ui/raven-wing-limited-setup.png'),
    aspectRatio: 0.688,
  },
  'imported-ibx-standard': {
    asset: require('../../assets/ui/ibx-pistol-standard-setup.png'),
    aspectRatio: 0.917,
  },
  'uspsa-classifier-03-09': {
    asset: require('../../assets/ui/uspsa-03-09-setup.png'),
    aspectRatio: 0.904,
  },
  'uspsa-classifier-13-04': {
    asset: require('../../assets/ui/uspsa-13-04-setup.png'),
    aspectRatio: 0.75,
  },
  'uspsa-classifier-25-01': {
    asset: require('../../assets/ui/uspsa-25-01-setup.png'),
    aspectRatio: 0.316,
  },
  'uspsa-classifier-25-05': {
    asset: require('../../assets/ui/uspsa-25-05-setup.png'),
    aspectRatio: 0.335,
  },
  'uspsa-classifier-25-07': {
    asset: require('../../assets/ui/uspsa-25-07-setup.png'),
    aspectRatio: 0.485,
  },
  'uspsa-classifier-25-06': {
    asset: require('../../assets/ui/uspsa-25-06-setup.png'),
    aspectRatio: 0.395,
  },
  'uspsa-classifier-25-09': {
    asset: require('../../assets/ui/uspsa-25-09-setup.png'),
    aspectRatio: 0.512,
  },
  'uspsa-classifier-25-08': {
    asset: require('../../assets/ui/uspsa-25-08-setup.png'),
    aspectRatio: 0.416,
  },
  'uspsa-classifier-25-04': {
    asset: require('../../assets/ui/uspsa-25-04-setup.png'),
    aspectRatio: 0.742,
  },
  'uspsa-classifier-25-03': {
    asset: require('../../assets/ui/uspsa-25-03-setup.png'),
    aspectRatio: 0.537,
  },
  'uspsa-classifier-99-08': {
    asset: require('../../assets/ui/uspsa-99-08-setup.png'),
    aspectRatio: 1.1,
  },
  'uspsa-classifier-99-11': {
    asset: require('../../assets/ui/uspsa-99-11-setup.png'),
    aspectRatio: 1.1,
  },
  'uspsa-classifier-99-12': {
    asset: require('../../assets/ui/uspsa-99-12-setup.png'),
    aspectRatio: 1.32,
  },
  'uspsa-classifier-99-13': {
    asset: require('../../assets/ui/uspsa-99-13-setup.png'),
    aspectRatio: 1.179,
  },
  'uspsa-classifier-99-19': {
    asset: require('../../assets/ui/uspsa-99-19-setup.png'),
    aspectRatio: 1.1,
  },
  'uspsa-classifier-99-28': {
    asset: require('../../assets/ui/uspsa-99-28-setup.png'),
    aspectRatio: 0.579,
  },
  'uspsa-classifier-99-42': {
    asset: require('../../assets/ui/uspsa-99-42-setup.png'),
    aspectRatio: 0.657,
  },
  'uspsa-classifier-99-46': {
    asset: require('../../assets/ui/uspsa-99-46-setup.png'),
    aspectRatio: 1.065,
  },
  'uspsa-classifier-99-53': {
    asset: require('../../assets/ui/uspsa-99-53-setup.png'),
    aspectRatio: 0.714,
  },
  'uspsa-classifier-99-57': {
    asset: require('../../assets/ui/uspsa-99-57-setup.png'),
    aspectRatio: 0.657,
  },
  'uspsa-classifier-99-62': {
    asset: require('../../assets/ui/uspsa-99-62-setup.png'),
    aspectRatio: 0.688,
  },
  'uspsa-classifier-99-10': {
    asset: require('../../assets/ui/uspsa-99-10-setup.png'),
    aspectRatio: 1.179,
  },
  'uspsa-classifier-24-09': {
    asset: require('../../assets/ui/uspsa-24-09-setup.png'),
    aspectRatio: 0.776,
  },
  'uspsa-classifier-24-08': {
    asset: require('../../assets/ui/uspsa-24-08-setup.png'),
    aspectRatio: 0.554,
  },
  'uspsa-classifier-24-06': {
    asset: require('../../assets/ui/uspsa-24-06-setup.png'),
    aspectRatio: 0.767,
  },
  'uspsa-classifier-24-04': {
    asset: require('../../assets/ui/uspsa-24-04-setup.png'),
    aspectRatio: 0.917,
  },
  'uspsa-classifier-24-02': {
    asset: require('../../assets/ui/uspsa-24-02-setup.png'),
    aspectRatio: 0.68,
  },
  'uspsa-classifier-24-01': {
    asset: require('../../assets/ui/uspsa-24-01-setup.png'),
    aspectRatio: 0.917,
  },
  'uspsa-classifier-23-02': {
    asset: require('../../assets/ui/uspsa-23-02-setup.png'),
    aspectRatio: 0.402,
  },
  'uspsa-classifier-23-01': {
    asset: require('../../assets/ui/uspsa-23-01-setup.png'),
    aspectRatio: 0.493,
  },
  'uspsa-classifier-22-07': {
    asset: require('../../assets/ui/uspsa-22-07-setup.png'),
    aspectRatio: 0.537,
  },
  'uspsa-classifier-22-06': {
    asset: require('../../assets/ui/uspsa-22-06-setup.png'),
    aspectRatio: 0.866,
  },
  'uspsa-classifier-22-04': {
    asset: require('../../assets/ui/uspsa-22-04-setup.png'),
    aspectRatio: 0.776,
  },
  'uspsa-classifier-22-02': {
    asset: require('../../assets/ui/uspsa-22-02-setup.png'),
    aspectRatio: 0.68,
  },
  'uspsa-classifier-22-01': {
    asset: require('../../assets/ui/uspsa-22-01-setup.png'),
    aspectRatio: 0.68,
  },
  'uspsa-classifier-21-01': {
    asset: require('../../assets/ui/uspsa-21-01-setup.png'),
    aspectRatio: 0.68,
  },
  'uspsa-classifier-20-03': {
    asset: require('../../assets/ui/uspsa-20-03-setup.png'),
    aspectRatio: 0.702,
  },
  'uspsa-classifier-20-02': {
    asset: require('../../assets/ui/uspsa-20-02-setup.png'),
    aspectRatio: 1.61,
  },
  'uspsa-classifier-20-01': {
    asset: require('../../assets/ui/uspsa-20-01-setup.png'),
    aspectRatio: 0.629,
  },
  'uspsa-classifier-19-04': {
    asset: require('../../assets/ui/uspsa-19-04-setup.png'),
    aspectRatio: 0.427,
  },
  'uspsa-classifier-19-02': {
    asset: require('../../assets/ui/uspsa-19-02-setup.png'),
    aspectRatio: 0.646,
  },
  'uspsa-classifier-19-01': {
    asset: require('../../assets/ui/uspsa-19-01-setup.png'),
    aspectRatio: 0.65,
  },
  'uspsa-classifier-18-09': {
    asset: require('../../assets/ui/uspsa-18-09-setup.png'),
    aspectRatio: 0.846,
  },
  'uspsa-classifier-18-08': {
    asset: require('../../assets/ui/uspsa-18-08-setup.png'),
    aspectRatio: 0.587,
  },
  'uspsa-classifier-18-07': {
    asset: require('../../assets/ui/uspsa-18-07-setup.png'),
    aspectRatio: 0.558,
  },
  'uspsa-classifier-18-05': {
    asset: require('../../assets/ui/uspsa-18-05-setup.png'),
    aspectRatio: 0.425,
  },
  'uspsa-classifier-18-03': {
    asset: require('../../assets/ui/uspsa-18-03-setup.png'),
    aspectRatio: 0.66,
  },
  'uspsa-classifier-13-06': {
    asset: require('../../assets/ui/uspsa-13-06-setup.png'),
    aspectRatio: 0.886,
  },
  'uspsa-classifier-13-05': {
    asset: require('../../assets/ui/uspsa-13-05-setup.png'),
    aspectRatio: 0.532,
  },
  'uspsa-classifier-13-02': {
    asset: require('../../assets/ui/uspsa-13-02-setup.png'),
    aspectRatio: 0.733,
  },
  'uspsa-classifier-09-10': {
    asset: require('../../assets/ui/uspsa-09-10-setup.png'),
    aspectRatio: 1.119,
  },
  'uspsa-classifier-08-03': {
    asset: require('../../assets/ui/uspsa-08-03-setup.png'),
    aspectRatio: 0.767,
  },
  'uspsa-classifier-08-02': {
    asset: require('../../assets/ui/uspsa-08-02-setup.png'),
    aspectRatio: 0.825,
  },
  'uspsa-classifier-06-10': {
    asset: require('../../assets/ui/uspsa-06-10-setup.png'),
    aspectRatio: 0.825,
  },
  'uspsa-classifier-06-05': {
    asset: require('../../assets/ui/uspsa-06-05-setup.png'),
    aspectRatio: 0.846,
  },
  'uspsa-classifier-06-04': {
    asset: require('../../assets/ui/uspsa-06-04-setup.png'),
    aspectRatio: 0.846,
  },
  'uspsa-classifier-06-03': {
    asset: require('../../assets/ui/uspsa-06-03-setup.png'),
    aspectRatio: 1.031,
  },
  'uspsa-classifier-03-18': {
    asset: require('../../assets/ui/uspsa-03-18-setup.png'),
    aspectRatio: 0.767,
  },
  'uspsa-classifier-03-08': {
    asset: require('../../assets/ui/uspsa-03-08-setup.png'),
    aspectRatio: 0.733,
  },
  'uspsa-classifier-03-07': {
    asset: require('../../assets/ui/uspsa-03-07-setup.png'),
    aspectRatio: 0.825,
  },
  'uspsa-classifier-03-05': {
    asset: require('../../assets/ui/uspsa-03-05-setup.png'),
    aspectRatio: 0.55,
  },
  'uspsa-classifier-03-03': {
    asset: require('../../assets/ui/uspsa-03-03-setup.png'),
    aspectRatio: 0.528,
  },
  'uspsa-classifier-25-02': {
    asset: require('../../assets/ui/uspsa-25-02-setup.png'),
    aspectRatio: 0.34,
  },
  'imported-wilson-5x5': { title: 'Target', asset: require('../../assets/ui/wilson-5x5-target.png'), aspectRatio: 1.186 },
  'imported-j3-standard': { title: 'Target', asset: require('../../assets/ui/j3-pistol-standards-target.png'), aspectRatio: 1.186 },
  'imported-p1t-elite': { title: 'Target', asset: require('../../assets/ui/p1t-elite-standards-target.png'), aspectRatio: 1.186 },
  'imported-norstar-tier-one': {
    title: 'Target',
    asset: require('../../assets/ui/norstar-tier-one-target.png'),
    aspectRatio: 1.186,
    note: 'A4 and A6 are standard international paper sizes. A4 is 8.3 × 11.7 inches (210 × 297 mm), close to US letter paper. A6 is 4.1 × 5.8 inches (105 × 148 mm), a quarter of an A4 sheet, about postcard size. Both are used upright (portrait).',
  },
  'imported-candle-challenge': {
    title: 'Target',
    asset: require('../../assets/ui/candle-challenge-target.png'),
    aspectRatio: 1.186,
    note: 'A4, A5 and A6 are standard international paper sizes, all used upright (portrait). A4 is 8.3 × 11.7 inches (210 × 297 mm), close to US letter paper. A5 is 5.8 × 8.3 inches (148 × 210 mm), half an A4 sheet. A6 is 4.1 × 5.8 inches (105 × 148 mm), a quarter of an A4 sheet, about postcard size.',
  },
  'imported-ap-standards': {
    asset: require('../../assets/ui/ap-standards-setup.png'),
    aspectRatio: 1.031,
    note: 'The targets may be placed shoulder to shoulder.',
  },
  'imported-trex-50-pistol': {
    asset: require('../../assets/ui/trex-50-pistol-setup.png'),
    aspectRatio: 1.346,
    note: 'Three targets spaced 5 meters apart, with firing markers at 5, 10, and 20 meters and a 20-meter lateral boundary.',
  },
  'imported-trex-50-carbine': {
    asset: require('../../assets/ui/trex-50-carbine-setup.png'),
    aspectRatio: 1.5,
    note: 'Three targets spaced 5 meters apart, with center firing markers at 5 and 10 meters and outer 25-meter paths ending at a 10-meter-wide stick boundary.',
  },
  'imported-trex-carry-pistol': {
    asset: require('../../assets/ui/trex-carry-pistol-setup.png'),
    aspectRatio: 0.686,
    maxWidth: 420,
    note: 'Two targets spaced 5 yards apart, with center firing markers at 5, 7, 10, and 25 yards and a 15-yard lateral firing line.',
  },
  'imported-trex-scrambler': {
    asset: require('../../assets/ui/trex-scrambler-setup.png'),
    aspectRatio: 1.448,
    note: 'Three targets spaced 5 meters apart. A and B form the 20-meter rear line; D and C form the 10-meter forward line, creating a 10-by-10-meter movement box.',
  },
  'imported-trex-close-quarters-rifle': {
    asset: require('../../assets/ui/trex-close-quarters-rifle-setup.png'),
    aspectRatio: 1.423,
    note: 'Four targets across a 10-yard line with the center pair adjacent, center firing markers at 5, 15, and 50 yards, and three-position lateral lines at 10 and 25 yards.',
  },
  'imported-trex-secondary-pistol': {
    asset: require('../../assets/ui/trex-secondary-pistol-setup.png'),
    aspectRatio: 1.25,
    note: 'Three targets spaced 4 yards apart with a tuxedo target in the center, center firing markers at 5, 7, 15, and 25 yards, and a three-position lateral line at 10 yards.',
  },
  'imported-trex-intermediate-carbine': {
    asset: require('../../assets/ui/trex-intermediate-carbine-setup.png'),
    aspectRatio: 1.087,
    note: 'Four targets arranged in depth at 50, 100, 200, and 300 yards, with a barricade at the firing line and a start marker 5 yards behind it.',
  },
  'imported-xa-cqb': {
    asset: require('../../assets/ui/xray-alpha-cqb-setup-v2.png'),
    aspectRatio: 1.423, // file is 1496 x 1051 (app review R5, user 2026-12-12: "Yes, fix it")
    note: 'Two scorable IPSC targets with centered firing markers at 7, 10, 20, and 40 meters.',
  },
};

const trexUspsaTarget = require('../../assets/ui/uspsa-target-trex-standard.png');

const diagrams: Record<string, Diagram> = {
};

export function hasSetupDiagram(drillId: string) {
  return Boolean(diagrams[drillId] || imageDiagrams[drillId]);
}

// the heading over the picture: "Setup" for a range drawing, "Target" for a target picture
export function setupDiagramTitle(drillId: string) {
  return imageDiagrams[drillId]?.title ?? 'Setup';
}

export function SetupDiagram({ drillId }: { drillId: string }) {
  const imageDiagram = imageDiagrams[drillId];
  if (imageDiagram) {
    return (
      <View style={styles.card}>
        <View style={[styles.setupImageFrame, { aspectRatio: imageDiagram.aspectRatio }, imageDiagram.maxWidth ? { alignSelf: 'center', maxWidth: imageDiagram.maxWidth } : null]}>
          <Image resizeMode="cover" source={imageDiagram.asset} style={styles.setupImage} />
        </View>
        {imageDiagram.note ? <Text style={styles.note}>{imageDiagram.note}</Text> : null}
        {/* a target picture has no range distances, so no range disclaimer */}
        {imageDiagram.title === 'Target' ? null : <Text style={styles.disclaimer}>Not to scale · confirm safe distances and range-specific angles before setup.</Text>}
      </View>
    );
  }
  const diagram = diagrams[drillId];
  if (!diagram) return null;

  return (
    <View style={styles.card}>
      <View style={styles.range}>
        <View style={styles.downrangeBand}><Text style={styles.directionLabel}>DOWNRANGE</Text></View>
        {diagram.elements.map((element, index) => <DiagramItem element={element} key={`${element.kind}-${index}`} />)}
        <View style={styles.uprangeLine} />
      </View>
      <View style={styles.legendRow}>
        <Legend icon="stop-outline" label="Target" />
        <Legend icon="radio-button-on-outline" label="Position" />
        <Legend icon="tablet-landscape-outline" label="Barrier" />
      </View>
      <Text style={styles.note}>{diagram.note}</Text>
      <Text style={styles.disclaimer}>Not to scale · confirm safe distances and range-specific angles before setup.</Text>
    </View>
  );
}

function DiagramItem({ element }: { element: DiagramElement }) {
  const placed = { left: `${element.x}%` as `${number}%`, top: `${element.y}%` as `${number}%` };

  if (element.kind === 'target' || element.kind === 'movingTarget') {
    return (
      <View style={[styles.item, styles.targetWrap, placed]}>
        <View style={styles.targetHead}><View style={styles.aZone} /></View>
        <View style={styles.targetStand} />
        {element.kind === 'movingTarget' ? <Ionicons color={colors.success} name="swap-horizontal" size={16} style={styles.movingIcon} /> : null}
        {element.label ? <Text style={styles.itemLabel}>{element.label}</Text> : null}
      </View>
    );
  }
  if (element.kind === 'position' || element.kind === 'shooter') {
    return (
      <View style={[styles.item, styles.positionWrap, placed]}>
        <View style={styles.positionDot}><Ionicons color={colors.background} name="locate" size={13} /></View>
        {element.label ? <Text style={styles.itemLabel}>{element.label}</Text> : null}
      </View>
    );
  }
  if (element.kind === 'barrier') {
    return (
      <View style={[styles.item, styles.barrierWrap, placed]}>
        <View style={styles.barrier} />
        {element.label ? <Text style={styles.itemLabel}>{element.label}</Text> : null}
      </View>
    );
  }
  if (element.kind === 'cone') {
    return (
      <View style={[styles.item, styles.coneWrap, placed]}>
        <View style={styles.cone} />
        <Text style={styles.itemLabel}>{element.label}</Text>
      </View>
    );
  }
  if (element.kind === 'arrow') {
    return (
      <View style={[styles.item, styles.arrowWrap, placed, { transform: [{ rotate: `${element.angle ?? 0}deg` }] }]}>
        <Ionicons color={colors.success} name="arrow-forward" size={25} />
        {element.label ? <Text style={styles.arrowLabel}>{element.label}</Text> : null}
      </View>
    );
  }
  if (element.kind === 'line') {
    return (
      <View style={[styles.item, styles.lineWrap, placed]}>
        <View style={[styles.line, { width: element.length ?? 30, transform: [{ rotate: `${element.angle ?? 0}deg` }] }]} />
        {element.label ? <Text style={styles.lineLabel}>{element.label}</Text> : null}
      </View>
    );
  }
  if (element.kind === 'guide') {
    return <View style={[styles.item, styles.guide, placed, { height: element.length ?? 40 }]} />;
  }
  return <Text style={[styles.item, styles.diagramText, placed]}>{element.label}</Text>;
}

function Legend({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return <View style={styles.legend}><Ionicons color={colors.muted} name={icon} size={13} /><Text style={styles.legendText}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 18, borderWidth: 1, overflow: 'hidden', padding: 12 },
  setupImageFrame: { borderRadius: 13, overflow: 'hidden', width: '100%' },
  setupImage: { height: '100%', width: '100%' },
  roscoeRange: { aspectRatio: 1.35, backgroundColor: '#071813', borderColor: colors.border, borderRadius: 13, borderWidth: 1, overflow: 'hidden', position: 'relative', width: '100%' },
  roscoeTargetStation: { alignItems: 'center', position: 'absolute', top: '14%', width: 58 },
  roscoeT1: { left: '5%' },
  roscoeT3: { right: '5%' },
  roscoeTargetLabel: { color: colors.accent, fontSize: 8, fontWeight: '900', letterSpacing: 0.5, marginBottom: 3, textAlign: 'center' },
  roscoeTarget: { height: 86, width: 52 },
  roscoeCenterArray: { alignItems: 'center', left: '50%', marginLeft: -73, position: 'absolute', top: '14%', width: 146 },
  roscoeCenterTargets: { alignItems: 'flex-start', flexDirection: 'row', justifyContent: 'center' },
  roscoeScoringTarget: { marginHorizontal: -5, zIndex: 3 },
  roscoeNoShoot: { height: 86, position: 'relative', width: 52, zIndex: 2 },
  roscoeNoShootImage: { opacity: 0.55 },
  roscoeNoShootSlash: { backgroundColor: colors.accent, height: 3, left: 5, position: 'absolute', top: 41, width: 43 },
  roscoeNoShootSlashForward: { transform: [{ rotate: '53deg' }] },
  roscoeNoShootSlashBack: { transform: [{ rotate: '-53deg' }] },
  roscoeSpacing: { borderTopColor: colors.muted, borderTopWidth: 1, position: 'absolute', top: '40%', width: '17%' },
  roscoeSpacingLeft: { left: '19%' },
  roscoeSpacingRight: { right: '19%' },
  roscoeSpacingText: { backgroundColor: '#071813', color: colors.muted, fontSize: 7, fontWeight: '900', left: '34%', paddingHorizontal: 3, position: 'absolute', top: -5 },
  roscoeDistanceLine: { borderLeftColor: colors.accent, borderLeftWidth: 1, borderStyle: 'dashed', bottom: '19%', left: '50%', position: 'absolute', top: '48%', width: 1 },
  roscoeDistanceText: { backgroundColor: '#071813', color: colors.accent, fontSize: 8, fontWeight: '900', left: 7, paddingVertical: 3, position: 'absolute', top: '38%', width: 70 },
  roscoeStartBox: { alignItems: 'center', borderColor: colors.text, borderWidth: 1, bottom: '5%', height: 50, justifyContent: 'center', left: '50%', marginLeft: -41, position: 'absolute', width: 82 },
  roscoeStartTitle: { color: colors.text, fontSize: 9, fontWeight: '900', marginTop: 1 },
  roscoeStartSize: { color: colors.muted, fontSize: 7, fontWeight: '800' },
  range: { aspectRatio: 1.52, backgroundColor: '#111C17', borderColor: colors.border, borderRadius: 13, borderWidth: 1, overflow: 'hidden', position: 'relative', width: '100%' },
  downrangeBand: { alignItems: 'center', backgroundColor: colors.accentSoft, left: 0, paddingVertical: 4, position: 'absolute', right: 0, top: 0 },
  directionLabel: { color: colors.accent, fontSize: 8, fontWeight: '900', letterSpacing: 1.5 },
  uprangeLine: { backgroundColor: colors.border, bottom: '12%', height: 1, left: '5%', position: 'absolute', right: '5%' },
  item: { position: 'absolute' },
  targetWrap: { alignItems: 'center', marginLeft: -20, marginTop: -18, width: 40 },
  targetHead: { alignItems: 'center', backgroundColor: '#B7A77E', borderColor: '#E7D7A6', borderRadius: 4, borderWidth: 1, height: 30, justifyContent: 'center', width: 22 },
  aZone: { borderColor: '#716749', borderRadius: 2, borderWidth: 1, height: 16, width: 8 },
  targetStand: { borderLeftColor: colors.muted, borderLeftWidth: 1, borderRightColor: colors.muted, borderRightWidth: 1, height: 11, width: 18 },
  movingIcon: { position: 'absolute', right: -4, top: 7 },
  itemLabel: { color: colors.text, fontSize: 8, fontWeight: '800', marginTop: 2, textAlign: 'center' },
  positionWrap: { alignItems: 'center', marginLeft: -30, marginTop: -13, width: 60 },
  positionDot: { alignItems: 'center', backgroundColor: colors.accent, borderRadius: 13, height: 25, justifyContent: 'center', width: 25 },
  barrierWrap: { alignItems: 'center', marginLeft: -15, marginTop: -29, width: 30 },
  barrier: { backgroundColor: '#44544C', borderColor: '#6E8178', borderRadius: 3, borderWidth: 1, height: 56, width: 14 },
  coneWrap: { alignItems: 'center', marginLeft: -18, marginTop: -11, width: 36 },
  cone: { borderBottomColor: colors.accent, borderBottomWidth: 17, borderLeftColor: 'transparent', borderLeftWidth: 8, borderRightColor: 'transparent', borderRightWidth: 8, height: 0, width: 0 },
  arrowWrap: { alignItems: 'center', marginLeft: -27, marginTop: -12, width: 54 },
  arrowLabel: { color: colors.success, fontSize: 7, fontWeight: '800', textAlign: 'center' },
  lineWrap: { alignItems: 'center', marginLeft: -16, marginTop: -4 },
  line: { backgroundColor: colors.muted, height: 2 },
  lineLabel: { color: colors.muted, fontSize: 7, fontWeight: '700', marginTop: 4 },
  guide: { borderLeftColor: colors.muted, borderLeftWidth: 1, borderStyle: 'dashed', width: 1 },
  diagramText: { color: colors.accent, fontSize: 9, fontWeight: '900', marginLeft: -8 },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 10 },
  legend: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  legendText: { color: colors.muted, fontSize: 9, fontWeight: '700' },
  note: { color: colors.text, fontSize: 12, lineHeight: 18, marginTop: 10 },
  disclaimer: { color: colors.muted, fontSize: 9, lineHeight: 14, marginTop: 5 },
});
