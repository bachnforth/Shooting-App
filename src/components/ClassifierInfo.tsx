import { Ionicons } from '@expo/vector-icons';
import { ReactNode, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';
import { Drill } from '../types';

// Turns a paragraph into short bullet lines: one per sentence or semicolon clause, without trailing periods.
export function toBullets(text: string) {
  return text
    .replace(/\.\s+(?=[A-Z0-9])/g, '.\n')
    .replace(/;\s+/g, '\n')
    .split('\n')
    .map((line) => line.trim().replace(/\.$/, ''))
    .filter(Boolean)
    .map((line) => line.charAt(0).toUpperCase() + line.slice(1));
}

function Bullets({ lines }: { lines: string[] }) {
  return (
    <View style={styles.bullets}>
      {lines.map((line, index) => (
        <View key={index} style={styles.bulletRow}>
          <View style={styles.bulletDot} />
          <Text style={styles.bulletText}>{line}</Text>
        </View>
      ))}
    </View>
  );
}

function Expandable({ title, summary, children }: { title: string; summary?: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((value) => !value)}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}
      >
        <View style={styles.headerText}>
          <Text style={styles.title}>{title}</Text>
          {summary}
        </View>
        <Ionicons color={colors.accent} name={open ? 'chevron-up' : 'chevron-down'} size={22} />
      </Pressable>
      {open ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

// A small tile inside a card that folds open with a tap (the Scoring card's Rules, Misses and Penalties; Hit patterns' C, D and M hits).
// startOpen: open when first shown (the first item of the Skills Results page's What to work on)
export function SubSection({ title, note, children, startOpen = false }: { title: string; note?: string; children: ReactNode; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <View style={styles.sub}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((value) => !value)}
        style={({ pressed }) => [styles.subHeader, pressed && styles.pressed]}
      >
        <Text style={styles.subTitle}>{title}</Text>
        {note ? <Text style={styles.subNote}>{note}</Text> : null}
        <Ionicons color={colors.accent} name={open ? 'chevron-up' : 'chevron-down'} size={18} />
      </Pressable>
      {open ? <View style={styles.subBody}>{children}</View> : null}
    </View>
  );
}

// How a classifier is scored, from its own Scoring text: Virginia Count (a set number of shots) or Comstock (any number), and the hits that
// score on each paper target; every stage with no-shoots names them in its description or setup notes.
function stageRules(drill: Drill) {
  const details = drill.scoringDetails ?? '';
  return {
    virginia: details.startsWith('Virginia Count'),
    best: details.match(/Best (\d+) hits/)?.[1] ?? '2',
    hasNoShoot: `${drill.description} ${drill.setupNotes ?? ''}`.toLowerCase().includes('no-shoot'),
  };
}

// The line over a Comstock classifier's tap target (user, 2026-12-24, on make-up shots: "Do a sweep to see where else this would be
// applicable"): one picture takes the hits of every target, so it cannot tell which target an extra hit was on, and takes the ones that
// score. Undefined on a Virginia Count stage, where the target's own line stands.
export function comstockTapLine(drill: Drill) {
  const { virginia, best, hasNoShoot } = stageRules(drill);
  if (drill.collection !== 'Classifier' || virginia) return undefined;
  const steel = (drill.steelTargets ?? 0) > 0;
  const hits = drill.paperTargets
    ? `Tap your best ${best} hits on each ${steel ? 'paper ' : ''}target, make-up shots included${steel ? ', and the A\u00A0zone for each steel target that fell' : ''}; outside the target is a miss.`
    : 'Tap the A\u00A0zone for each steel target that fell; outside the target is a miss.';
  return `${hits} The boxes fill in from your taps.${hasNoShoot ? ' A hit on a no-shoot goes in the NS box.' : ''}`;
}

// What to write in each scorecard box, listing only the penalties that can happen on this stage.
// Values and rule numbers from the USPSA Competition Rules (September 2026): misses 9.4.4, no-shoots 9.4.2,
// procedurals 10.1.2 (each -10 where an A is worth 5).
function recordGuide(drill: Drill) {
  const { virginia, best, hasNoShoot } = stageRules(drill);
  const course = drill.courseOfFire.toLowerCase();
  const misses: string[] = [];
  if ((drill.paperTargets ?? 0) > 0) misses.push(virginia ? 'Each required hit that is not on its target' : `Each hit short of the best ${best} on a paper target`);
  if ((drill.steelTargets ?? 0) > 0) misses.push('Each popper that does not fall');
  // where any number of shots may be fired, the miss can be made up; the no-shoot hit stays (9.2.2.1, 9.4.2; user, 2026-12-24)
  const noShoots = hasNoShoot
    ? [`Each hit on a no-shoot (rule 9.4.2). A shot that hits only the no-shoot is also an M on its target${virginia ? '' : ', until a make-up shot replaces it; the NS stays'}`]
    : [];
  const strong = course.includes('strong hand only');
  const weak = course.includes('weak hand only');
  const stagePenalties = [
    ...(course.includes('mandatory reload') ? ['Each shot fired after a mandatory reload was due, until you reload (rule 10.2.4)'] : []),
    ...(strong || weak ? [`Each shot fired ${strong && weak ? 'strong or weak hand only' : strong ? 'strong hand only' : 'weak hand only'} while touching the gun with the other hand, supporting the gun, wrist or arm with it, or bracing it on a wall or prop (rule 10.2.8)`] : []),
    ...(virginia ? [
      'Each shot beyond the number the stage allows; only the allowed number of best hits score (rule 9.4.5.1)',
      'Each hit on a target beyond the number the stage allows (rule 9.4.5.2)',
      'Each transition saved by firing extra rounds at one target and fewer at another (rule 9.4.5.3)',
    ] : []),
  ];
  const everyStage = [
    'Each time you fire while touching the ground outside the shooting area; one per shot instead if it gave you an advantage on a target (rule 10.2.1)',
    'Each time you break the stage procedure, such as shooting a target from the wrong box or side; one per shot instead if it gave you an advantage (rule 10.2.2)',
    'Each target you do not shoot at, on top of its misses (rule 10.2.7)',
    'Moving your hands or body toward a better position at the start signal: one (rule 10.2.6)',
  ];
  return { misses, noShoots, stagePenalties, everyStage };
}

// Setup notes for a classifier, folded into a card the reader opens with a tap.
export function SetupNotesCard({ drill }: { drill: Drill }) {
  if (!drill.setupNotes) return null;
  return (
    <Expandable title="Setup notes">
      <Bullets lines={toBullets(drill.setupNotes)} />
    </Expandable>
  );
}

// Scoring rules and what to record in each scorecard box, folded into a card; it sits right above the scorecard.
// The Scoring card on drills, standards and assessments (user, 2026-11-28): folds open like the classifiers' Scoring card.
export function ScoringTextCard({ text }: { text: string }) {
  return (
    <Expandable title="Scoring">
      <Text style={styles.scoringText}>{text}</Text>
    </Expandable>
  );
}

export function ScoringCard({ drill }: { drill: Drill }) {
  const [headline, ...rest] = (drill.scoringDetails ?? drill.scoring).split('\n');
  const rules = toBullets(rest.join(' '));
  const scored = drill.rounds > 0;
  const guide = recordGuide(drill);
  // folded: title only; the description already gives the method, rounds and points (app review R8, user 2026-12-12: "Yes, fix it")
  return (
    <Expandable title="Scoring">
      <Text style={styles.targetsLine}>
        Targets: {[drill.paperTargets ? `${drill.paperTargets} paper` : '', drill.steelTargets ? `${drill.steelTargets} steel` : ''].filter(Boolean).join(' · ')}
      </Text>
      {rules.length ? <SubSection title="Rules"><Bullets lines={rules} /></SubSection> : null}
      {scored ? (
        <>
          <SubSection title="Misses (M)" note="−10 each"><Bullets lines={guide.misses} /></SubSection>
          {guide.noShoots.length ? <SubSection title="No-shoots (NS)" note="−10 each"><Bullets lines={guide.noShoots} /></SubSection> : null}
          <SubSection title="Penalties (PEN)" note="−10 each">
            {guide.stagePenalties.length ? (
              <>
                <Text style={styles.groupLabel}>On this stage</Text>
                <Bullets lines={guide.stagePenalties} />
              </>
            ) : null}
            <Text style={styles.groupLabel}>On every stage</Text>
            <Bullets lines={guide.everyStage} />
          </SubSection>
          <SubSection title="Using the scorecard">
            <Bullets lines={['A fills itself in (rounds minus C, D and M); type in A to override', 'NS and PEN do not count toward the rounds', "A string's score never goes below zero (rule 9.5.6)"]} />
          </SubSection>
        </>
      ) : null}
    </Expandable>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 12 },
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  scoringText: { color: colors.text, fontSize: 15, lineHeight: 23 },
  header: { alignItems: 'center', flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingVertical: 16 },
  pressed: { backgroundColor: colors.surfaceRaised },
  headerText: { flex: 1, gap: 8 },
  title: { color: colors.text, fontSize: 18, fontWeight: '900' },
  body: { borderTopColor: colors.border, borderTopWidth: 1, gap: 8, paddingBottom: 16, paddingHorizontal: 16, paddingTop: 12 },
  groupLabel: { color: colors.muted, fontSize: 12, fontWeight: '900', letterSpacing: 0.8, marginTop: 8, textTransform: 'uppercase' },
  groupValue: { color: colors.text, fontSize: 15, fontWeight: '800' },
  targetsLine: { color: colors.text, fontSize: 15, fontWeight: '800', marginBottom: 4 },
  sub: { borderColor: colors.border, borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  subHeader: { alignItems: 'center', flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingVertical: 12 },
  subTitle: { color: colors.text, flex: 1, fontSize: 15, fontWeight: '800' },
  subNote: { color: colors.accent, fontSize: 12, fontWeight: '800' },
  subBody: { borderTopColor: colors.border, borderTopWidth: 1, gap: 8, paddingBottom: 12, paddingHorizontal: 12, paddingTop: 8 },
  bullets: { gap: 8 },
  bulletRow: { flexDirection: 'row', gap: 12 },
  bulletDot: { backgroundColor: colors.accent, borderRadius: 3, height: 6, marginTop: 8, width: 6 },
  bulletText: { color: colors.text, flex: 1, fontSize: 15, lineHeight: 21 },
});
