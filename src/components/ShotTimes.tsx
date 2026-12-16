// Shot times from the timer (user, 2026-12-16: "Start with 1", proposal 1 of PROFICIENCY_REVIEW.md): the note under the box on a
// Skills rep and a scorecard string, and the Your progress card (its look copied from SkillFaultTrend's "Your hits" card).
import { StyleSheet, Text, View } from 'react-native';

import { averageOf, parseShotTimes, readShotTimes, ShotKind, shotTimesTotal, summarizeShots, timeText } from '../data/shotTimes';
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
