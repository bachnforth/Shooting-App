import { Image, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

// Setup drawings only for entries with more than one target (user, 2026-12-07 for the Drills; 2026-12-08 for the whole app: "remove the
// sketches for anything that only use a single target"). One-target Standards whose scoring zones are not the plain USPSA zones show a
// picture of the target instead, under the heading "Target" (user, 2026-12-08: "please just provide a visual example of what the target
// should look like with the modified scoring zones"; tools/setup-graphics/s_standard_targets.py).
// A stand-in for a port or for barrels the range does not have (user, 2026-12-25: "suggests using an extra target with the center cut out
// as a make shift port if the range that the user is training on doesn't have a fully purposed port barrier. This would apply to other
// drills that use vision barriers as well"): last in the caption, as "No popper? ..."; a port is a target with its center cut out, a stack
// of barrels a whole one (rangeNeeds.ts `standIns` counts them for the range plans). Not on the classifiers, set up strictly as drawn
// (rule 1.2.2.2), nor on the T.REX carbine assessment, whose rifle rests on its barricade.
const NO_PORT = 'No port barrier? Use an extra target with the center cut out as a makeshift port.';
const noBarrels = (where: 'in their place' | 'in place of each stack', as: 'vision barrier' | 'barricade' = 'vision barrier') => `No barrels? Use an extra target ${where} as a makeshift ${as}.`;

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
    aspectRatio: 1.542,
    note: `The popper activates the mover when it falls. The mover can be a swinger, a drop turner, a max trap, a windmill or any other activated target. ${noBarrels('in their place')}`,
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
  'skill-unmounted-movement': { asset: require('../../assets/ui/skill-unmounted-movement-setup.png'), aspectRatio: 2.075, note: "The number over a target is the position it is shot from. Position 2's paper targets are 1 yd apart, as position 1's. No popper? Set a paper target (a tuxedo or similar) in its place and choose \"Paper in its place\" when you start a session." },
  // Special Challenges' tiles (2026-12-16), each its own fixed setup (k_special_challenges.py)
  'skill-special-table-loaded': { asset: require('../../assets/ui/skill-special-table-start-setup.png'), aspectRatio: 1.65 },
  'skill-special-table-empty': { asset: require('../../assets/ui/skill-special-table-start-setup.png'), aspectRatio: 1.65 },
  'skill-special-seated': { asset: require('../../assets/ui/skill-special-seated-start-setup.png'), aspectRatio: 1.65 },
  'skill-special-barrel-lean': { asset: require('../../assets/ui/skill-special-barrel-lean-setup.png'), aspectRatio: 1.535, note: "The number over a target is the position it is shot from. Set position 1's target so the barrels hide it until you lean out. Cover both sides of position 2's left target with black tape or paint, up to its A\u00A0zone. " + noBarrels('in their place') },
  'skill-special-low-port': { asset: require('../../assets/ui/skill-special-low-port-setup.png'), aspectRatio: 1.404, note: `Set the port low enough that you have to kneel to see both targets through it. ${NO_PORT}` },
  'skill-special-in-out': { asset: require('../../assets/ui/skill-special-in-and-out-setup.png'), aspectRatio: 1.535, note: "The number over a target is the position it is shot from. Set the port low enough that you have to kneel to see position 2's targets through it. " + NO_PORT },
  'skill-mounted-movement': { asset: require('../../assets/ui/skill-mounted-movement-setup.png'), aspectRatio: 1.557, note: 'The number over a target is the position it is shot from. No popper? Set a paper target (a tuxedo or similar) in its place and choose "Paper in its place" when you start a session.' },
  'skill-hitting-the-spot': { asset: require('../../assets/ui/skill-hitting-the-spot-setup.png'), aspectRatio: 1.222, note: 'The number over a target is the position it is shot from. When properly constructed, you will not be able to see all the targets in position 2 without shifting yourself around using your legs. ' + noBarrels('in place of each stack') + ' No popper? Set a paper target (a tuxedo or similar) in its place and choose "Paper in its place" when you start a session.' },
  'skill-shooting-on-move': { asset: require('../../assets/ui/skill-shooting-on-move-setup.png'), aspectRatio: 1.958, note: "The number over a target is the position it is shot from. Each position has a single target set up to be challenging enough to encourage you to stop to shoot it. Cover both sides of position 1's target with black tape or paint, up to its A\u00A0zone." },
  'skill-go-stop': { asset: require('../../assets/ui/skill-go-stop-setup.png'), aspectRatio: 2.171, note: 'The number over a target is the position it is shot from. Mark the four shooting positions with cones.' },
  'skill-soft-stops': { asset: require('../../assets/ui/skill-soft-stops-setup.png'), aspectRatio: 2.089, note: "The number over a target is the position it is shot from. Positions 1 and 3 each have at least one target set so that you must be stopped and stable to successfully engage it. Cover both sides of position 1's target with black tape or paint, up to its A\u00A0zone." },
  // Spot to Spot's sample setup is the same random target set as Single-handed Shooting's (pp. 95 and 101), so it shows the same drawing
  'skill-spot-to-spot': { asset: require('../../assets/ui/skill-single-handed-setup.png'), aspectRatio: 1.435, note: 'An example. Use whatever targets you are training on.' },
  'skill-bar-hop': { asset: require('../../assets/ui/skill-bar-hop-setup.png'), aspectRatio: 1.222, note: 'The stick only makes you move; it is not a fault line.' },
  'skill-mock-stage': { asset: require('../../assets/ui/skill-mock-stage-setup.png'), aspectRatio: 1.833, note: "An example, in this order: engage T1 to T4 from position 1, T3 to T6 from position 2, T2 and T3 from position 3. Build a stage with several shooting positions and targets; a target can be shot from more than one position." },
  // Target Transitions' sample setup is the same random target set as Single-handed Shooting's (pp. 95 and 97)
  // set-up lives in the caption, not the course of fire (user, 2026-12-15: "Under CoF is really setup. Not a part of the COF")
  'skill-target-transitions': { asset: require('../../assets/ui/skill-single-handed-setup.png'), aspectRatio: 1.435, note: 'An example. Set up targets of mixed distance and shot difficulty (steel plates or poppers are optional), a plain cross-section of what you expect at matches.' },
  'skill-designated-target': { asset: require('../../assets/ui/skill-designated-target-setup.png'), aspectRatio: 1.737, note: 'An example. Set up at least three targets (five recommended; more uses a lot of ammunition) of different distance and difficulty.' },
  'skill-rhythm-drill': { asset: require('../../assets/ui/skill-rhythm-drill-setup.png'), aspectRatio: 1.65 },
  // the book's standard drills with three targets (user, 2026-12-07: sketches only for the drills that use multiple targets)
  'pst-one-per-target': { asset: require('../../assets/ui/book-standard-25-setup.png'), aspectRatio: 1.65 },
  'pst-blake-drill': { asset: require('../../assets/ui/book-standard-25-setup.png'), aspectRatio: 1.65 },
  'pst-el-prez': { asset: require('../../assets/ui/book-standard-25-setup.png'), aspectRatio: 1.65 },
  'pst-criss-cross': { asset: require('../../assets/ui/book-standard-15-setup.png'), aspectRatio: 1.65 },
  'pst-strong-hand-only': { asset: require('../../assets/ui/book-standard-15-setup.png'), aspectRatio: 1.65 },
  'pst-weak-hand-only': { asset: require('../../assets/ui/book-standard-15-setup.png'), aspectRatio: 1.65 },
  'skill-movement': { asset: require('../../assets/ui/skill-movement-setup.png'), aspectRatio: 1.976, note: 'The number over a target is the position it is shot from.' },
  'skill-mxad': {
    asset: require('../../assets/ui/skill-mxad-setup.png'),
    aspectRatio: 1.32,
    note: 'Set the targets so the gun barely swings from one to the other: the transition is almost all in depth.',
  },
  'skill-track-a-zone': {
    asset: require('../../assets/ui/skill-track-a-zone-setup.png'),
    aspectRatio: 1.32,
    note: `Use opaque vision barriers. There are no fault lines, and you should not have to lean. ${noBarrels('in place of each stack')}`,
  },
  'imported-raven-wing': {
    asset: require('../../assets/ui/raven-wing-limited-setup.png'),
    aspectRatio: 0.688,
  },
  'imported-ibx-standard': {
    asset: require('../../assets/ui/ibx-pistol-standard-setup.png'),
    aspectRatio: 0.917,
    note: noBarrels('in place of each stack', 'barricade'), // the sheet itself: "4 barrels or anything to use as two barricades"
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
  'imported-msp-black-belt': { title: 'Target', asset: require('../../assets/ui/j3-pistol-standards-target.png'), aspectRatio: 1.186 },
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
  'imported-pstg-k-standards': {
    asset: require('../../assets/ui/pstg-k-standards-setup.png'),
    aspectRatio: 1.65,
    note: 'L, M and R stand side by side, 1 yard apart edge to edge. Strings 1 to 3 start at 15 yards, strings 4 and 5 at 7 yards.',
  },
  'imported-gateway-standards': {
    asset: require('../../assets/ui/gateway-standards-setup.png'),
    aspectRatio: 1.031,
    note: 'T1 and T2 stand side by side, no more than 12 inches apart edge to edge. String 1 uses T1 only.',
  },
  'imported-ap-standards': {
    asset: require('../../assets/ui/ap-standards-setup.png'),
    aspectRatio: 1.031,
    note: 'The targets may be placed shoulder to shoulder.',
  },
  'imported-trex-50-pistol': {
    asset: require('../../assets/ui/trex-50-pistol-setup.png'),
    aspectRatio: 1.346,
  },
  'imported-trex-50-carbine': {
    asset: require('../../assets/ui/trex-50-carbine-setup.png'),
    aspectRatio: 1.5,
  },
  'imported-trex-carry-pistol': {
    asset: require('../../assets/ui/trex-carry-pistol-setup.png'),
    aspectRatio: 0.686,
    maxWidth: 420,
  },
  'imported-trex-scrambler': {
    asset: require('../../assets/ui/trex-scrambler-setup.png'),
    aspectRatio: 1.448,
  },
  'imported-trex-close-quarters-rifle': {
    asset: require('../../assets/ui/trex-close-quarters-rifle-setup.png'),
    aspectRatio: 1.423,
  },
  'imported-trex-secondary-pistol': {
    asset: require('../../assets/ui/trex-secondary-pistol-setup.png'),
    aspectRatio: 1.25,
    note: 'The center target is a tuxedo target.', // only what the drawing cannot show; the other assessments have no caption (app review R9, user 2026-12-12: "Yes, fix it")
  },
  'imported-trex-intermediate-carbine': {
    asset: require('../../assets/ui/trex-intermediate-carbine-setup.png'),
    aspectRatio: 1.087,
  },
  'imported-xa-cqb': {
    asset: require('../../assets/ui/xray-alpha-cqb-setup-v2.png'),
    aspectRatio: 1.423, // file is 1496 x 1051 (app review R5, user 2026-12-12: "Yes, fix it")
  },
};

const trexUspsaTarget = require('../../assets/ui/uspsa-target-trex-standard.png');


export function hasSetupDiagram(drillId: string) {
  return Boolean(imageDiagrams[drillId]);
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
  return null;
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 14, borderWidth: 1, overflow: 'hidden', padding: 12 },
  setupImageFrame: { borderRadius: 14, overflow: 'hidden', width: '100%' },
  setupImage: { height: '100%', width: '100%' },
  note: { color: colors.text, fontSize: 12, lineHeight: 18, marginTop: 12 },
  disclaimer: { color: colors.muted, fontSize: 12, lineHeight: 19, marginTop: 4 },
});
