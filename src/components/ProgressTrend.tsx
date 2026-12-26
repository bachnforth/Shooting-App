import { useState } from 'react';
import { Image, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatShortDate, resultKind, sessionDistance, sessionDivision, sessionMetric } from '../analytics';
import { classCutoffs, classFromPercent, classifierDivisions } from '../classification';
import { classifierHhf } from '../data/classifierHhf';
import { patternIn } from '../data/hitGroups';
import { hitLabels } from '../data/hitPatterns';
import { hitFactorAndClass, hitFactorStandards, partsOf, parTimeStandards, rankName, savedStrings, stringRank, tierOf } from '../data/parTimeStandards';
import { colors, seriesColors } from '../theme';
import { Drill, TrainingSession } from '../types';
import { Dropdown } from './Ui';

// "Your progress": a small table (latest, best, last-five average) and a line chart of the results over time.
// Classifiers plot percent of HHF, one line per division, with hairlines where each class starts; other entries
// plot their own measure. Drawn with plain views (no chart library), so it works the same on the web and the phone.

const MAX_RUNS = 15;
const CHART_HEIGHT = 210;
const PAD = { left: 38, right: 28, top: 10, bottom: 22 };

type Point = { session: TrainingSession; value: number; series: string; hhf?: number };
type Series = { name: string; color: string; points: Point[] };

// The HHF a classifier result was measured against: the one saved in its class note, else the preloaded value.
function hhfFor(session: TrainingSession, drill: Drill, division: string) {
  const saved = Number(session.notes.match(/HHF ([\d.]+)/)?.[1]);
  return saved > 0 ? saved : classifierHhf[drill.stageNumber ?? '']?.[division];
}

function buildSeries(drill: Drill, sessions: TrainingSession[]): Series[] {
  const isClassifier = drill.collection === 'Classifier';
  const points: Point[] = [];
  sessions.forEach((session) => {
    const metric = sessionMetric(session, drill);
    // Skills sessions train one part each (Exit, Entry): one line per part (user, 2026-11-27)
    const part = drill.scoring === 'Reps' && session.reps?.length && session.reps.every((rep) => rep.variant === session.reps![0]!.variant) ? session.reps[0]!.variant : undefined;
    // drills shot at a distance you choose: one line per distance (user, 2026-12-06, the book drills)
    const distance = drill.distanceChoices ? sessionDistance(session) : undefined;
    if (!isClassifier) { points.push({ session, value: metric, series: part ?? distance ?? drill.name }); return; }
    const division = sessionDivision(session);
    const hhf = division ? hhfFor(session, drill, division) : undefined;
    if (division && hhf && session.timeSeconds) points.push({ session, value: (metric / hhf) * 100, series: division, hhf });
  });
  const order = (name: string) => {
    if (drill.distanceChoices) { const index = drill.distanceChoices.indexOf(name); return index < 0 ? 999 : index; } // in the drill's order
    const index = (classifierDivisions as readonly string[]).indexOf(name); return index < 0 ? 99 : index;
  };
  const names = [...new Set(points.map((point) => point.series))].sort((a, b) => order(a) - order(b));
  return names.map((name, index) => ({ name, color: seriesColors[index % seriesColors.length]!, points: points.filter((point) => point.series === name) }));
}

// A classifier is shot over and over ("Shoot the classifier stage the desired number of times", pp. 133, 321), but at a match you get it once, so
// its cold runs have a row of their own ("your goal is to shoot 100% on your "cold" run", p. 321; proficiency proposal #6). Cold is the first
// run of it each day, in whatever division: our reading, the one the range day's review already uses (src/coaching.ts, "first (cold) run").
function coldRuns(sessions: TrainingSession[]) {
  const firstOf = new Map<string, TrainingSession>();
  sessions.forEach((session) => {
    const day = new Date(session.completedAt).toDateString(); // as History groups its days
    const first = firstOf.get(day);
    if (!first || session.completedAt < first.completedAt) firstOf.set(day, session);
  });
  return new Set([...firstOf.values()].map((session) => session.id));
}

// A standard passed or failed string by string shows which string keeps failing: a row for each under the run's own (proficiency proposal
// #5), with its course as the scorecard writes it. "A single attempt does not mean much; you are looking for consistency." (p. 79, said of
// the book's own ten drills; counting each string's passes is ours). The same last five runs as the run's own row; one saved without its
// strings is left out. A string passed at its own hit factor shows its latest one with its class, as a classifier's percent does (Gateway).
// Where the times earn a level (Modern Samurai's belts), each string shows its latest and its best one, as the run's own row does: the
// lowest is the one that holds the run back.
function stringRows(drill: Drill, sessions: TrainingSession[]) {
  const levels = parTimeStandards[drill.id]?.earnedLevels;
  if (levels) {
    const runs = sessions.flatMap((session) => { const strings = savedStrings(session); return strings ? [strings.map((string, index) => stringRank(levels, index, string))] : []; });
    return !runs.length ? [] : partsOf(drill).map(({ name, label, strings: [index] }) => (
      { name, label, latest: rankName(levels, runs[runs.length - 1]![index!]!), level: undefined, record: rankName(levels, Math.max(...runs.map((run) => run[index!]!))) }));
  }
  const lastFive = sessions.slice(-5);
  const saved = lastFive.map(savedStrings);
  const runs = saved.map((strings) => strings?.map((string) => string.passed));
  if (!runs.some(Boolean)) return [];
  const byHitFactor = hitFactorStandards[drill.id]; const last = saved[saved.length - 1];
  const count = (tries: boolean[]) => (tries.length ? `${tries.filter(Boolean).length} of ${tries.length}` : '–');
  return partsOf(drill, tierOf(lastFive[0]!)).map(({ name, label, strings }) => {
    const triesOf = (run?: boolean[]) => (run ? strings.map((index) => run[index]!) : []);
    const latest = triesOf(runs[runs.length - 1]);
    const scored = byHitFactor && last ? hitFactorAndClass(byHitFactor, strings[0]!, last[strings[0]!]!.hitFactor) : undefined;
    return { name, label, latest: scored?.hitFactor ?? (latest.length === 1 ? (latest[0] ? 'Pass' : 'Fail') : count(latest)), level: scored?.level, record: count(runs.flatMap(triesOf)) };
  });
}

export function ProgressTrend({ drill, sessions: allSessions }: { drill: Drill; sessions: TrainingSession[] }) {
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState<string>();
  const [pickedTier, setPickedTier] = useState<string>();
  const isClassifier = drill.collection === 'Classifier';
  const lowerIsBetter = drill.scoring === 'Time';
  // a standard shot on levels with their own par times shows one level at a time, the latest run's first, with a drop-down when runs were
  // shot on more than one (copied from Hit patterns' Distance)
  const standard = parTimeStandards[drill.id];
  const tiers = (standard?.tiers ?? []).filter((item) => allSessions.some((session) => tierOf(session) === item));
  const tier = tiers.find((item) => item.label === pickedTier) ?? tierOf(allSessions[allSessions.length - 1]!);
  const sessions = tier ? allSessions.filter((session) => tierOf(session) === tier) : allSessions;
  const strings = stringRows(drill, sessions);
  const series = buildSeries(drill, sessions);
  const kind = resultKind(drill);
  const passFail = kind === 'Pass/Fail';
  const levels = standard?.earnedLevels;
  const format = (value: number) => levels ? rankName(levels, value) : isClassifier ? `${value.toFixed(1)}%` : kind === 'Time' ? `${value.toFixed(2)} s` : kind === 'Hit Factor' ? value.toFixed(2) : passFail ? (value === 1 ? 'Pass' : 'Fail') : kind === 'Reps' ? `${Math.round(value)}%` : `${Math.round(value)} pts`;
  const better = (a: number, b: number) => lowerIsBetter ? (a < b ? a : b) : (a > b ? a : b);

  const cold = isClassifier ? coldRuns(sessions) : new Set<string>();
  const rowOf = (line: Series, points: Point[], coldRow = false) => {
    const values = points.map((point) => point.value);
    const lastFive = values.slice(-5);
    return {
      line, coldRow,
      latest: values[values.length - 1]!,
      best: values.reduce(better),
      average: lastFive.reduce((sum, value) => sum + value, 0) / lastFive.length,
      passes: lastFive.filter((value) => value === 1).length,
      lastFiveCount: lastFive.length,
    };
  };
  // the cold runs under their division, only when it also has repeats: with none, the two rows would say the same
  const summary = series.flatMap((line) => {
    const first = line.points.filter((point) => cold.has(point.session.id));
    return [rowOf(line, line.points), ...(first.length && first.length < line.points.length ? [rowOf(line, first, true)] : [])];
  });
  const hasCold = summary.some((row) => row.coldRow);
  // name each line in the table and tooltip: classifier divisions, the parts of a Skills drill (Exit, Entry), or distances
  const named = isClassifier || series.length > 1 || Boolean(drill.distanceChoices);
  const classLetter = (percent: number) => isClassifier ? classFromPercent(percent).label : '';

  // Runs are spaced evenly in the order they were shot (dates are on the axis and in the tap box).
  const shown = series.flatMap((line) => line.points).sort((a, b) => a.session.completedAt.localeCompare(b.session.completedAt)).slice(-MAX_RUNS);
  const shownIds = new Set(shown.map((point) => point.session.id));
  const values = shown.map((point) => point.value);
  const plotWidth = Math.max(0, width - PAD.left - PAD.right);
  const plotHeight = CHART_HEIGHT - PAD.top - PAD.bottom;
  let low = Math.min(...values); let high = Math.max(...values);
  if (isClassifier) { low = Math.min(30, Math.floor(low / 10) * 10); high = Math.max(100, Math.ceil(high / 10) * 10); }
  else { const span = Math.max(high - low, Math.abs(high) * 0.1, 0.5); low = Math.max(0, low - span * 0.25); high += span * 0.25; }
  const xOf = (point: Point) => PAD.left + (shown.length > 1 ? (shown.indexOf(point) / (shown.length - 1)) * plotWidth : plotWidth / 2);
  const yOf = (value: number) => PAD.top + ((high - value) / (high - low)) * plotHeight;
  const ticks = isClassifier
    ? [...classCutoffs].filter((cutoff) => cutoff.minimum > 0).reverse().map((cutoff) => ({ value: cutoff.minimum, left: `${cutoff.minimum}%`, right: cutoff.label }))
    : [high - (high - low) * 0.2, (high + low) / 2, low + (high - low) * 0.2].map((value) => ({ value, left: drill.scoring === 'Time' ? value.toFixed(1) : drill.scoring === 'Hit Factor' ? value.toFixed(1) : drill.scoring === 'Reps' ? `${Math.round(value)}%` : String(Math.round(value)), right: '' }));
  const pick = shown.find((point) => point.session.id === selected);
  const pickLine = pick ? series.find((line) => line.name === pick.series) : undefined;

  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  return (
    <View style={styles.card}>
      {isClassifier ? <Text style={styles.eyebrow}>Percent of HHF</Text> : null}
      {tiers.length > 1 ? <Dropdown compact label={standard!.tierLabel ?? 'Tier'} value={tier!.label} options={tiers.map((item) => item.label)} onChange={setPickedTier} /> : null}
      <View style={styles.table}>
        <View style={styles.row}>
          {named ? <Text style={[styles.head, styles.nameCell]}>{isClassifier ? 'Division' : drill.distanceChoices ? 'Distance' : 'Part'}</Text> : strings.length ? <Text style={[styles.head, styles.stringName]}> </Text> : null}
          <Text style={styles.head}>Latest</Text>
          <Text style={styles.head}>{passFail && !levels ? 'Passes (last\u00A05)' : 'Best'}</Text>
          {passFail ? null : <Text style={styles.head}>Last 5 avg</Text>}
        </View>
        {summary.map(({ line, coldRow, latest, best, average, passes, lastFiveCount }) => (
          <View key={`${line.name}${coldRow ? ', cold runs' : ''}`} style={[styles.row, styles.rowLine]}>
            {named ? (
              <View style={[styles.nameCell, styles.nameRow]}>
                {/* the cold runs have no line of their own in the chart: no color key, the name in line with the division's */}
                <View style={[styles.key, coldRow ? undefined : { backgroundColor: line.color }]} />
                <Text style={styles.cellText}>{coldRow ? 'Cold runs' : line.name}</Text>
              </View>
            ) : strings.length ? <Text style={[styles.cellText, styles.stringName]}>Overall</Text> : null}
            <Text style={styles.cell}>{format(latest)}{isClassifier ? <Text style={styles.classText}> {classLetter(latest)}</Text> : null}</Text>
            <Text style={styles.cell}>{passFail && !levels ? `${passes} of ${lastFiveCount}` : format(best)}{isClassifier ? <Text style={styles.classText}> {classLetter(best)}</Text> : null}</Text>
            {passFail ? null : <Text style={styles.cell}>{format(average)}</Text>}
          </View>
        ))}
        {strings.map((string) => (
          <View key={string.name} style={[styles.stringRow, styles.rowLine]}>
            <View style={styles.stringLine}>
              <Text style={[styles.cellText, styles.stringName]}>{string.name}</Text>
              <Text style={styles.cell}>{string.latest}{string.level ? <Text style={styles.classText}> {string.level}</Text> : null}</Text>
              <Text style={styles.cell}>{string.record}</Text>
            </View>
            <Text style={styles.stringLabel}>{string.label}</Text>
          </View>
        ))}
      </View>

      {passFail ? null : (
        <View onLayout={onLayout} style={styles.chart}>
          {width > 0 ? (
            <>
              {ticks.map((tick) => (
                <View key={tick.left} pointerEvents="none" style={[styles.gridLine, { left: PAD.left, top: yOf(tick.value), width: plotWidth }]}>
                  <Text style={[styles.tick, styles.tickLeft]}>{tick.left}</Text>
                  {tick.right ? <Text style={[styles.tick, styles.tickRight]}>{tick.right}</Text> : null}
                </View>
              ))}
              <View pointerEvents="none" style={[styles.baseLine, { left: PAD.left, top: PAD.top + plotHeight, width: plotWidth }]} />
              <Text style={[styles.tick, { left: PAD.left - 10, top: PAD.top + plotHeight + 6 }]}>{formatShortDate(shown[0]!.session.completedAt)}</Text>
              {shown.length > 1 ? <Text style={[styles.tick, styles.dateRight, { right: PAD.right - 10, top: PAD.top + plotHeight + 6 }]}>{formatShortDate(shown[shown.length - 1]!.session.completedAt)}</Text> : null}
              {pick ? <View pointerEvents="none" style={[styles.guide, { left: xOf(pick), top: PAD.top, height: plotHeight }]} /> : null}
              {series.map((line) => {
                const points = line.points.filter((point) => shownIds.has(point.session.id)).map((point) => shown.find((item) => item.session.id === point.session.id)!);
                return points.slice(1).map((point, index) => {
                  const from = points[index]!;
                  const x1 = xOf(from); const y1 = yOf(from.value); const x2 = xOf(point); const y2 = yOf(point.value);
                  const length = Math.hypot(x2 - x1, y2 - y1);
                  return (
                    <View
                      key={`${line.name}-${point.session.id}`}
                      pointerEvents="none"
                      style={[styles.segment, { backgroundColor: line.color, left: (x1 + x2) / 2 - length / 2, top: (y1 + y2) / 2 - 1, width: length, transform: [{ rotate: `${Math.atan2(y2 - y1, x2 - x1)}rad` }] }]}
                    />
                  );
                });
              })}
              {series.map((line) => line.points.filter((point) => shownIds.has(point.session.id)).map((point) => {
                const shownPoint = shown.find((item) => item.session.id === point.session.id)!;
                const active = selected === point.session.id;
                return (
                  <Pressable
                    accessibilityLabel={`${formatShortDate(point.session.completedAt)}, ${named ? line.name + ', ' : ''}${format(point.value)}`}
                    accessibilityRole="button"
                    hitSlop={10}
                    key={point.session.id}
                    onPress={() => setSelected(active ? undefined : point.session.id)}
                    style={[styles.dot, { backgroundColor: line.color, left: xOf(shownPoint) - 6, top: yOf(point.value) - 6 }, active && styles.dotActive]}
                  />
                );
              }))}
              {pick && pickLine ? (
                <View pointerEvents="none" style={[styles.tip, { left: Math.min(Math.max(xOf(pick) - 80, 0), Math.max(0, width - 164)), top: Math.max(0, yOf(pick.value) - 92) }]}>
                  <Text style={styles.tipTitle}>{formatShortDate(pick.session.completedAt)}{named ? ` · ${pickLine.name}` : ''}</Text>
                  <Text style={styles.tipText}>{format(pick.value)}{isClassifier ? ` · Class ${classLetter(pick.value)}` : ''}</Text>
                  {isClassifier ? <Text style={styles.tipMuted}>HF {sessionMetric(pick.session, drill).toFixed(2)}{pick.session.timeSeconds ? ` · ${pick.session.timeSeconds.toFixed(2)} s` : ''}</Text> : null}
                </View>
              ) : null}
            </>
          ) : null}
        </View>
      )}

      {series.length > 1 ? (
        <View style={styles.legend}>
          {series.map((line) => (
            <View key={line.name} style={styles.nameRow}>
              <View style={[styles.key, { backgroundColor: line.color }]} />
              <Text style={styles.legendText}>{line.name}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {/* the tapped run's target photo and hit pattern, when it has them (user, 2026-11-25) */}
      {pick && (pick.session.photoUri || patternIn(pick.session).length) ? (
        <View style={styles.pickDetail}>
          {patternIn(pick.session).length ? <Text style={styles.pickText}>{formatShortDate(pick.session.completedAt)} · Pattern: {patternIn(pick.session).map((direction) => hitLabels[direction]).join(', ')}</Text> : null}
          {pick.session.photoUri ? <Image resizeMode="contain" source={{ uri: pick.session.photoUri }} style={styles.pickPhoto} /> : null}
        </View>
      ) : null}
      {passFail ? null : (
        <Text style={styles.caption}>
          {`${isClassifier ? 'Lines mark the class cutoffs. ' : lowerIsBetter ? 'Lower is better. ' : ''}Tap a dot for its run.${shown.length < sessions.length ? ` Last ${MAX_RUNS} runs.` : ''}${hasCold ? ' Cold runs are your first of the day on this classifier.' : ''}`}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 14, borderWidth: 1, padding: 16 },
  eyebrow: { color: colors.accent, fontSize: 12, fontWeight: '900', letterSpacing: 0.8, marginBottom: 8, textTransform: 'uppercase' },
  table: { gap: 0 },
  row: { alignItems: 'center', flexDirection: 'row', paddingVertical: 8 },
  rowLine: { borderTopColor: colors.border, borderTopWidth: 1 },
  head: { color: colors.muted, flex: 1, fontSize: 12, fontWeight: '800', letterSpacing: 0.6, textAlign: 'right', textTransform: 'uppercase' },
  nameCell: { flex: 1.2, textAlign: 'left' },
  nameRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  key: { borderRadius: 2, height: 3, width: 14 },
  cellText: { color: colors.text, fontSize: 13, fontWeight: '800' },
  cell: { color: colors.text, flex: 1, fontSize: 13, fontVariant: ['tabular-nums'], fontWeight: '800', textAlign: 'right' },
  classText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  stringRow: { gap: 2, paddingVertical: 8 },
  stringLine: { alignItems: 'center', flexDirection: 'row' },
  // room for "String 2 · 1 Shot Drill" on one line
  stringName: { flex: 1.6 },
  stringLabel: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  chart: { height: CHART_HEIGHT, marginTop: 12, position: 'relative' },
  gridLine: { backgroundColor: colors.border, height: 1, position: 'absolute' },
  baseLine: { backgroundColor: colors.border, height: 1, position: 'absolute' },
  tick: { color: colors.muted, fontSize: 12, position: 'absolute' },
  tickLeft: { right: '100%', marginRight: 8, top: -7 },
  tickRight: { left: '100%', marginLeft: 8, top: -7 },
  dateRight: { textAlign: 'right' },
  guide: { backgroundColor: colors.muted, opacity: 0.5, position: 'absolute', width: 1 },
  segment: { borderRadius: 1, height: 2, position: 'absolute' },
  dot: { borderColor: colors.surface, borderRadius: 6, borderWidth: 2, height: 12, position: 'absolute', width: 12 },
  dotActive: { borderColor: colors.text },
  tip: { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 8, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8, position: 'absolute', width: 160 },
  tipTitle: { color: colors.text, fontSize: 12, fontWeight: '800' },
  tipText: { color: colors.text, fontSize: 12, marginTop: 2 },
  tipMuted: { color: colors.muted, fontSize: 12, marginTop: 2 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 8 },
  pickDetail: { gap: 8, marginTop: 12 },
  pickText: { color: colors.text, fontSize: 12, fontWeight: '700' },
  pickPhoto: { backgroundColor: colors.surfaceRaised, borderRadius: 14, height: 300, width: '100%' },
  legendText: { color: colors.text, fontSize: 12 },
  caption: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 12 },
});
