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

// Setup notes and scoring for a classifier, each folded into a card the reader opens with a tap.
export function ClassifierInfo({ drill }: { drill: Drill }) {
  const [headline, ...rest] = (drill.scoringDetails ?? drill.scoring).split('\n');
  const chips = (headline ?? '').split(' · ').filter(Boolean);
  const rules = toBullets(rest.join(' '));
  return (
    <View style={styles.stack}>
      {drill.setupNotes ? (
        <Expandable title="Setup notes">
          <Bullets lines={toBullets(drill.setupNotes)} />
        </Expandable>
      ) : null}
      <Expandable
        title="Scoring"
        summary={
          <View style={styles.chips}>
            {chips.map((chip) => (
              <View key={chip} style={styles.chip}><Text style={styles.chipText}>{chip}</Text></View>
            ))}
          </View>
        }
      >
        <Text style={styles.groupLabel}>Targets</Text>
        <Text style={styles.groupValue}>
          {[drill.paperTargets ? `${drill.paperTargets} paper` : '', drill.steelTargets ? `${drill.steelTargets} steel` : ''].filter(Boolean).join(' · ')}
        </Text>
        {rules.length ? (
          <>
            <Text style={styles.groupLabel}>Rules</Text>
            <Bullets lines={rules} />
          </>
        ) : null}
        {drill.rounds > 0 ? (
          <>
            <Text style={styles.groupLabel}>On the scorecard</Text>
            <Bullets lines={[
              'Choose your division and power factor under Classification: major scores C 4 and D 2, minor C 3 and D 1',
              "A fills itself in: the string's rounds minus C, D and M. Type a number in A to set it yourself; clear it to go back",
              'NS is each hit on a no-shoot and PEN each procedural penalty, −10 each. Neither counts toward the rounds',
            ]} />
          </>
        ) : null}
      </Expandable>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 10 },
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  header: { alignItems: 'center', flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  pressed: { backgroundColor: colors.surfaceRaised },
  headerText: { flex: 1, gap: 8 },
  title: { color: colors.text, fontSize: 17, fontWeight: '900' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { backgroundColor: colors.accentSoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  chipText: { color: colors.accent, fontSize: 12, fontWeight: '800' },
  body: { borderTopColor: colors.border, borderTopWidth: 1, gap: 6, paddingBottom: 16, paddingHorizontal: 16, paddingTop: 12 },
  groupLabel: { color: colors.muted, fontSize: 10, fontWeight: '900', letterSpacing: 0.8, marginTop: 6, textTransform: 'uppercase' },
  groupValue: { color: colors.text, fontSize: 15, fontWeight: '800' },
  bullets: { gap: 8 },
  bulletRow: { flexDirection: 'row', gap: 10 },
  bulletDot: { backgroundColor: colors.accent, borderRadius: 3, height: 6, marginTop: 7, width: 6 },
  bulletText: { color: colors.text, flex: 1, fontSize: 14, lineHeight: 20 },
});
