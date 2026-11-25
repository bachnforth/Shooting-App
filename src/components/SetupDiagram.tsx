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

const imageDiagrams: Record<string, { asset: number; aspectRatio: number; maxWidth?: number; note?: string }> = {
  'imported-p1t-elite': {
    asset: require('../../assets/ui/p1t-elite-standards-setup.png'),
    aspectRatio: 1.5,
    note: 'One USPSA/IPSC target with a 4×4-inch head zone and firing markers at 3, 7, 10, and 15 yards. Stage 4 requires continuous rearward movement from the 3-yard line.',
  },
  'imported-raven-wing': {
    asset: require('../../assets/ui/raven-wing-limited-setup.png'),
    aspectRatio: 1.5,
    note: 'Unkindness uses one target at 5 yards. Treachery uses three targets: 7 yards center, 15 yards left, and 25 yards right.',
  },
  'imported-ibx-standard': {
    asset: require('../../assets/ui/ibx-pistol-standard-setup.png'),
    aspectRatio: 1.5,
    note: 'T1 is centered at 7 yards; T2 is 3 yards left at 15 yards; T3 is 3 yards right at 10 yards. The paired-barrel cover positions are 3 yards forward of the start line.',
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
  'imported-pmm-warmup': {
    asset: require('../../assets/ui/pmm-warmup-setup.png'),
    aspectRatio: 1.2,
    maxWidth: 420,
    note: 'The sheet shows a circle target (1) and a box target (2), with firing lines at 7 and 3 yards. The source gives no other target layout, so none is drawn.',
  },
  'imported-norstar-tier-one': {
    asset: require('../../assets/ui/norstar-tier-one-setup.png'),
    aspectRatio: 0.667,
    maxWidth: 360,
    note: 'Head (A6) and body (A4) targets with firing markers at 3, 5, 7, and 25 meters. The source does not specify the target arrangement, so only the required cards and distances are shown.',
  },
  'imported-j3-standard': {
    asset: require('../../assets/ui/j3-pistol-standards-setup.png'),
    aspectRatio: 1.5,
    note: 'One USPSA/IPSC target with an A-zone and a separate 3×5-inch precision card, with firing markers at 3, 5, 7, and 15 yards. Stage 2 includes rearward movement from the 3-yard start.',
  },
  'imported-ap-standards': {
    asset: require('../../assets/ui/ap-standards-setup.png'),
    aspectRatio: 1.5,
    note: 'Two USPSA targets placed shoulder to shoulder, with firing markers at 10 and 25 yards. String 2 advances from 25 to 10 yards before the static head-box engagement.',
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
    aspectRatio: 1.5,
    note: 'Two scorable IPSC targets with centered firing markers at 7, 10, 20, and 40 meters.',
  },
};

const trexUspsaTarget = require('../../assets/ui/uspsa-target-trex-standard.png');

const diagrams: Record<string, Diagram> = {
  'skill-accelerator': {
    note: 'Targets are nearly in line; distance creates the difficulty change.',
    elements: [
      guide(63, 30, 116), guide(50, 48, 78), guide(37, 67, 38),
      target(63, 18, '25 yd'), target(50, 36, '15 yd'), target(37, 55, '7 yd'),
      line(50, 84, 32, 0, 'Start line'),
    ],
  },
  'skill-transition-entry-exit': {
    note: 'Two targets approximately 3 yards apart at a 10-yard shooting distance.',
    elements: [target(28, 26, 'T1'), target(72, 26, 'T2'), line(35, 48, 30, 0, '3 yd'), position(50, 80, '10 yd')],
  },
  'skill-distance-changeup': {
    note: 'Near targets flank a smaller, more difficult target placed farther downrange.',
    elements: [target(22, 48, '5 yd'), target(50, 19, '15 yd'), target(78, 48, '5 yd'), position(50, 82, 'Start')],
  },
  'skill-mxad': {
    note: 'Keep lateral separation small so this functions primarily as a depth transition.',
    elements: [
      guide(57, 30, 116), guide(39, 59, 58),
      target(57, 18, '12 yd · 2'), target(39, 47, '5 yd · 6'),
      line(50, 84, 32, 0, 'Start line'),
    ],
  },
  'skill-moving-targets': {
    note: 'Example array—change target type, exposure, and activation timing as needed.',
    elements: [movingTarget(26, 30, 'Swinger'), movingTarget(50, 22, 'Drop turner'), movingTarget(74, 34, 'Mover'), position(50, 82, 'Start')],
  },
  'skill-movement-scenario': {
    note: 'A basic two-position scenario; assign targets to the appropriate position.',
    elements: [target(18, 20, 'T1'), target(35, 28, 'T2'), target(65, 28, 'T3'), target(82, 20, 'T4'), position(27, 76, 'P1'), position(73, 76, 'P2'), arrow(50, 75, 0, 'Move')],
  },
  'skill-mock-stage': {
    note: 'Example multi-position stage with overlapping target availability.',
    elements: [target(12, 18, '1'), target(27, 27, '2'), target(42, 18, '3'), target(58, 18, '4'), target(73, 27, '5'), target(88, 18, '6'), position(18, 77, 'P1'), position(50, 65, 'P2'), position(82, 77, 'P3'), arrow(34, 70), arrow(66, 70)],
  },
  'skill-measurement-drill': {
    note: 'Use the second impact to observe the pistol’s natural recoil displacement.',
    elements: [target(50, 23, 'Aim point'), text(58, 29, '①'), text(63, 21, '②'), line(50, 50, 28, 90, '5 yd'), position(50, 82, 'Start')],
  },
  'skill-trigger-control-speed': {
    note: 'One target at a distance that makes trigger disturbance visible.',
    elements: [target(50, 25, 'Aim precisely'), line(50, 48, 25, 90, 'Any useful distance'), position(50, 82, 'Mounted start')],
  },
  'skill-practical-accuracy': {
    note: 'A single full-size target at 15 yards; all six rounds should stay in the A zone.',
    elements: [target(50, 22, '6 × A'), line(50, 48, 28, 90, '15 yd'), position(50, 82, 'Draw')],
  },
  'skill-wide-transitions': {
    note: 'Arrange the two arrays so the transition between them is at least 90 degrees.',
    elements: [target(12, 28, 'L1'), target(28, 19, 'L2'), target(72, 19, 'R1'), target(88, 28, 'R2'), position(50, 82, 'Start'), arrow(42, 58, 180), arrow(58, 58, 0), text(50, 50, '90°+')],
  },
  'skill-spot-to-spot': {
    note: 'Use any array. Move the eyes to one exact aiming spot on each target.',
    elements: [target(14, 25, '1'), target(35, 39, '2'), target(57, 20, '3'), target(82, 35, '4'), position(50, 82, 'Dry start'), arrow(25, 36), arrow(46, 31, -25), arrow(69, 31, 20)],
  },
  'skill-bar-hop': {
    note: 'The stick forces a short lateral movement; it is not a fault line.',
    elements: [target(36, 20, 'T1'), target(64, 20, 'T2'), position(30, 78, 'P1'), position(70, 78, 'P2'), line(50, 62, 34, 90, 'Stick'), arrow(50, 78, 0, 'Step over')],
  },
  'skill-unmounted-movement': {
    note: 'Place positions at least five steps apart so a full dismount and aggressive run make sense.',
    elements: [target(20, 20, 'P1 targets'), target(33, 30), target(67, 30), target(80, 20, 'P2 targets'), position(22, 78, 'P1'), position(78, 78, 'P2'), arrow(50, 77, 0, '5+ steps')],
  },
  'skill-mounted-movement': {
    note: 'Keep positions close enough to move with the pistol mounted and ready.',
    elements: [target(24, 22, 'P1 targets'), target(40, 31), target(60, 31), target(76, 22, 'P2 targets'), position(36, 78, 'P1'), position(64, 78, 'P2'), arrow(50, 77, 0, '1–4 steps')],
  },
  'skill-hitting-the-spot': {
    note: 'A tight port at P2 forces precise lateral positioning; P1 is conventional.',
    elements: [target(18, 23, 'P1 target'), target(55, 18, 'T2'), target(70, 27, 'T3'), target(84, 18, 'T4'), barrier(46, 48), barrier(67, 48), position(18, 79, 'P1'), position(57, 78, 'P2'), arrow(36, 77), arrow(36, 85, 180)],
  },
  'skill-shooting-on-move': {
    note: 'Demanding end targets bookend a free-fire zone approximately 10 yards long.',
    elements: [target(14, 22, 'Stop T1'), target(36, 35, 'Free'), target(50, 25, 'Free'), target(64, 35, 'Free'), target(86, 22, 'Stop T2'), position(15, 80, 'P1'), position(85, 80, 'P2'), arrow(50, 78, 0, 'Shoot while moving · 10 yd')],
  },
  'skill-track-a-zone': {
    note: 'Track each A zone while moving left, through the opening, and right.',
    elements: [target(16, 19, 'T1'), target(39, 19, 'T2'), target(61, 19, 'T3'), target(84, 19, 'T4'), barrier(39, 51, 'VB'), barrier(61, 51, 'VB'), position(25, 80, 'P1'), position(50, 80, 'P2'), position(75, 80, 'P3'), arrow(38, 78), arrow(63, 78)],
  },
  'skill-go-stop': {
    note: 'Return to position 1 after each outside position: 1–2–1–3–1–4–1.',
    elements: [target(14, 17, 'T1'), target(38, 25, 'T2'), target(63, 17, 'T3'), target(87, 25, 'T4'), cone(14, 76, '1'), cone(38, 66, '2'), cone(63, 76, '3'), cone(87, 66, '4'), arrow(26, 70), arrow(50, 70), arrow(75, 70)],
  },
};

export function hasSetupDiagram(drillId: string) {
  return Boolean(diagrams[drillId] || imageDiagrams[drillId]);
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
        <Text style={styles.disclaimer}>Not to scale · confirm safe distances and range-specific angles before setup.</Text>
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
