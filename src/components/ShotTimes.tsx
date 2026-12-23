// Shot times from the timer (user, 2026-12-16: "Start with 1", proposal 1 of PROFICIENCY_REVIEW.md): the note under the box on a
// Skills rep and a scorecard string, and the Your progress card (its look copied from SkillFaultTrend's "Your hits" card).
import { StyleSheet, Text, View } from 'react-native';

import { averageOf, parseShotTimes, readShotTimes, ShotKind, shotTimesTotal, startTimes, summarizeShots, timeText } from '../data/shotTimes';
import { colors } from '../theme';
import { Drill, TrainingSession } from '../types';
import { Card } from './Ui';

// The new time when the shot times change: their total, while the time box is empty or still holds the old shot times' total
export function timeAfterShots(time: string, oldShots: string, newShots: string) {
  const before = parseShotTimes(oldShots);
  const after = parseShotTimes(newShots);
  const untouched = !time.trim() || (before && Math.abs(Number(time) - shotTimesTotal(before)) < 0.005);
  return untouched ? (after ? shotTimesTotal(after).toFixed(2) : '') : time;
}

// under the box: how to type the times, then what was read from them, and a mismatch with the time
export function ShotTimesNote({ value, time }: { value: string; time: string }) {
  const times = parseShotTimes(value);
  if (!times) return <Text style={styles.muted}>Optional: each shot's time as your timer lists it, splits or running times (for example 1.32 .21 .19 .48).</Text>;
  const total = shotTimesTotal(times);
  const off = Number(time) > 0 && Math.abs(Number(time) - total) > 0.05;
  return (
    <Text style={styles.muted}>
      {times.length} {times.length === 1 ? 'shot' : 'shots'}: first {timeText(times[0]!)}{times.length > 1 ? `, then ${times.slice(1).map(timeText).join(' ')}` : ''}. Adds up to {total.toFixed(2)} s.
      {off ? <Text style={styles.warning}> Your time is {Number(time).toFixed(2)} s.</Text> : null}
    </Text>
  );
}

// The start tiles' First shot and Splits boxes: the time fills in only once every shot's time is there (a first shot alone is not the
// run's time), and only while the time box is empty or holds the old total
export function timeAfterStart(time: string, old: number[] | undefined, next: number[] | undefined, rounds: number) {
  const total = (times?: number[]) => (times?.length === rounds ? shotTimesTotal(times) : undefined);
  const before = total(old);
  const after = total(next);
  if (time.trim() && (before === undefined || Math.abs(Number(time) - before) >= 0.005)) return time;
  return after === undefined ? '' : after.toFixed(2);
}
export function StartTimesNote({ first, splits, time, rounds }: { first: string; splits: string; time: string; rounds: number }) {
  const times = startTimes(first, splits);
  const entered = Number(time);
  if (!times) {
    return splits.trim()
      ? <Text style={[styles.muted, styles.warning]}>Add the first shot too, or the splits are not saved.</Text>
      : <Text style={styles.muted}>First shot and splits are as your timer lists them. Enter all {rounds - 1} splits and the time fills in.</Text>;
  }
  const total = shotTimesTotal(times);
  const off = entered > 0 && (times.length === rounds ? Math.abs(entered - total) > 0.05 : total > entered + 0.05);
  return (
    <Text style={styles.muted}>
      {times.length > 1 ? `First shot and ${times.length - 1} ${times.length === 2 ? 'split' : 'splits'} add up to ${total.toFixed(2)} s.` : `Enter all ${rounds - 1} splits and the time fills in.`}
      {off ? <Text style={styles.warning}> Your time is {entered.toFixed(2)} s.</Text> : null}
    </Text>
  );
}

// each session's runs (a Skills session's reps, a scorecard's strings) that have shot times
const runsOf = (session: TrainingSession) => [...(session.reps ?? []).map((rep) => rep.shotTimes), ...(session.stageResults ?? []).map((row) => row.shotTimes)]
  .filter((times): times is number[] => Boolean(times?.length));

// Your progress: each kind of time by session (the last five sessions with shot times), then what the latest session's times say
const trendNames: Array<[ShotKind, string]> = [['first', 'First shot'], ['split', 'Average split'], ['transition', 'Average transition'], ['reload', 'Reload'], ['shot', 'Average time between shots']];
export function ShotTimesTrend({ drill, sessions }: { drill: Drill; sessions: TrainingSession[] }) {
  const recent = sessions.filter((session) => runsOf(session).length).sort((a, b) => a.completedAt.localeCompare(b.completedAt)).slice(-5);
  if (!recent.length) return null;
  const summaries = recent.map((session) => summarizeShots(drill.id, runsOf(session)));
  const latest = readShotTimes(drill.id, runsOf(recent[recent.length - 1]!));
  return (
    <Card style={styles.card}>
      <Text style={styles.title}>Your times</Text>
      <Text style={styles.muted}>From the shot times of your last {recent.length === 1 ? 'session' : `${recent.length} sessions`}.</Text>
      {trendNames.map(([kind, name]) => {
        const values = summaries.map((summary) => averageOf(summary[kind])).filter((value): value is number => value !== undefined);
        return values.length ? <Text key={kind} style={styles.line}>{name}, by session: {values.map(timeText).join(' → ')} s</Text> : null;
      })}
      {latest.length ? (
        <View style={styles.coaching}>
          <Text style={styles.heading}>What to try</Text>
          {latest.flatMap((reading) => reading.lines).map((line) => <Text key={line} style={styles.line}>• {line}</Text>)}
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12, marginTop: 12 },
  title: { color: colors.text, fontSize: 18, fontWeight: '900' },
  muted: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  warning: { color: colors.danger, fontWeight: '800' },
  line: { color: colors.text, fontSize: 12, lineHeight: 18 },
  coaching: { borderTopColor: colors.border, borderTopWidth: 1, gap: 3, paddingTop: 12 },
  heading: { color: colors.accent, fontSize: 12, fontWeight: '900', marginTop: 4, textTransform: 'uppercase' },
});
