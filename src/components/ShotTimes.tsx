// First shot and splits from the timer (user, 2026-12-16: "Start with 1", proposal 1 of PROFICIENCY_REVIEW.md; two boxes in a drop-down
// under every total time, user, 2026-12-23): the drop-down, and the Your progress card (its look copied from SkillFaultTrend's "Your hits" card).
import { Fragment, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { skillSessionConfigs } from '../data/skillSessions';
import { averageOf, readShotTimes, ShotKind, shotLines, shotTimesTotal, startTimes, summarizeShots, timeText } from '../data/shotTimes';
import { colors } from '../theme';
import { Drill, TrainingSession } from '../types';
import { SubSection } from './ClassifierInfo';
import { OnTyping, useTellTyping, useTyping } from './NumberPad';
import { Card, Field, TimesField } from './Ui';

// The time fills in only once every shot's time is there (a first shot alone is not the run's time), and only while the time box is
// empty or holds the old total. rounds: undefined where the shots are not known, and then it never fills in
function timeAfterStart(time: string, old: number[] | undefined, next: number[] | undefined, rounds?: number) {
  const total = (times?: number[]) => (rounds && times?.length === rounds ? shotTimesTotal(times) : undefined);
  const before = total(old);
  const after = total(next);
  if (time.trim() && (before === undefined || Math.abs(Number(time) - before) >= 0.005)) return time;
  return after === undefined ? '' : after.toFixed(2);
}

// The drop-down under a run's total time, on every timed entry of more than one shot (user, 2026-12-23: "Let's add the optional first
// shot/split box separation across the whole app. Total time should always appear first with the optional 1st shot/splits boxes
// available as a drop down"). small: the scorecards' look. onTyping: while the time they add up to waits for the last of them (useTyping)
export type StartText = { first: string; splits: string };
export function StartTimesDrop({ first, splits, time, rounds, small = false, onChange, onTyping }: StartText & { time: string; rounds?: number; small?: boolean; onChange: (next: StartText & { time: string }) => void; onTyping?: OnTyping }) {
  const [typingAt, typing] = useTyping();
  const times = startTimes(first, splits);
  const change = (part: Partial<StartText>) => {
    const next = { first, splits, ...part };
    onChange({ ...next, time: timeAfterStart(time, times, startTimes(next.first, next.splits), rounds) });
  };
  const entered = Number(time);
  const total = times ? shotTimesTotal(times) : 0;
  const all = rounds !== undefined && times?.length === rounds;
  useTellTyping(typingAt !== undefined && all && Math.abs(entered - total) < 0.005, onTyping);
  if (rounds === 1) return null;
  const off = times && entered > 0 && (all ? Math.abs(entered - total) > 0.05 : total > entered + 0.05);
  const fills = !time.trim() && rounds ? (rounds === 2 ? ' Enter both and the time fills in.' : ` Enter the first shot and all ${rounds - 1} splits and the time fills in.`) : '';
  return (
    <SubSection title="First shot and splits" note={times ? `${timeText(times[0]!)} s` : 'Optional'}>
      <Field small={small} keyboardType="decimal-pad" label="First shot (seconds)" onChangeText={(value) => change({ first: value })} onTyping={typing(0)} placeholder="0.00" value={first} />
      <TimesField small={small} label="Splits" onChangeText={(value) => change({ splits: value })} onTyping={typing(1)} placeholder=".21 .30 .19" value={splits} />
      {!times && splits.trim() ? <Text style={[styles.muted, styles.warning]}>Add the first shot too, or the splits are not saved.</Text> : (
        <Text style={styles.muted}>
          {times && times.length > 1 ? `First shot and ${times.length - 1} ${times.length === 2 ? 'split' : 'splits'} add up to ${total.toFixed(2)} s.` : `A split is the time between two shots.${fills}`}
          {off ? <Text style={styles.warning}> Your time is {entered.toFixed(2)} s.</Text> : null}
        </Text>
      )}
    </SubSection>
  );
}

// Results' card of the first shots and splits typed (user, 2026-12-16): each kind of time, then, on a scorecard, what the drill's own pages say
// about them. A Skills session has the same card (a row in What to work on until 2026-12-24, though times are not something to work on), and
// what they say is in What to work on. reps: a Skills session's reps, said when not every one had times
export function YourTimes({ drillId, runs, reps }: { drillId: string; runs: number[][]; reps?: number }) {
  if (!runs.length) return null;
  return (
    <Card style={styles.times}>
      <Text style={styles.title}>Your times</Text>
      {reps && runs.length < reps ? <Text style={styles.muted}>From {runs.length} of your {reps} reps.</Text> : null}
      {shotLines(summarizeShots(drillId, runs)).map((line) => <Text key={line} style={styles.line}>{line}</Text>)}
      {reps ? null : readShotTimes(drillId, runs).map((reading) => (
        <Fragment key={reading.title}>
          <Text style={[styles.heading, styles.timesHeading]}>{reading.title} · {reading.note}</Text>
          {reading.lines.map((line) => <Text key={line} style={styles.line}>{line}</Text>)}
        </Fragment>
      ))}
    </Card>
  );
}

// each session's runs (a Skills session's reps, a scorecard's strings, a run logged with one time) that have shot times
const runsOf = (session: TrainingSession) => [session.shotTimes, ...(session.reps ?? []).map((rep) => rep.shotTimes), ...(session.stageResults ?? []).map((row) => row.shotTimes)]
  .filter((times): times is number[] => Boolean(times?.length));

// Your progress: each kind of time by session (the last five sessions with shot times), then what the latest session's times say. Where the
// target orders are compared (Moving Targets), only sessions in the latest one's order. pick: as on the Hit patterns card
const trendNames: Array<[ShotKind, string]> = [['first', 'First shot'], ['split', 'Average split'], ['transition', 'Average transition'], ['reload', 'Reload'], ['shot', 'Average time between shots']];
export function ShotTimesTrend({ drill, sessions, pick }: { drill: Drill; sessions: TrainingSession[]; pick?: ReactNode }) {
  const timed = sessions.filter((session) => runsOf(session).length).sort((a, b) => a.completedAt.localeCompare(b.completedAt));
  if (!timed.length) return null;
  const orderOf = (session: TrainingSession) => (skillSessionConfigs[drill.id]?.compareParts === 'Order' ? session.reps?.[0]?.variant : undefined);
  const order = orderOf(timed[timed.length - 1]!);
  const recent = timed.filter((session) => orderOf(session) === order).slice(-5);
  const summaries = recent.map((session) => summarizeShots(drill.id, runsOf(session)));
  const latest = readShotTimes(drill.id, runsOf(recent[recent.length - 1]!));
  return (
    <Card style={styles.card}>
      <Text style={styles.title}>Your times</Text>
      {pick}
      <Text style={styles.muted}>From the shot times of your last {recent.length === 1 ? 'session' : `${recent.length} sessions`}{order ? ` in the order ${order}` : ''}.</Text>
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
  times: { gap: 4 },
  timesHeading: { marginTop: 8 },
  title: { color: colors.text, fontSize: 18, fontWeight: '900' },
  muted: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  warning: { color: colors.danger, fontWeight: '800' },
  line: { color: colors.text, fontSize: 12, lineHeight: 18 },
  coaching: { borderTopColor: colors.border, borderTopWidth: 1, gap: 3, paddingTop: 12 },
  heading: { color: colors.accent, fontSize: 12, fontWeight: '900', marginTop: 4, textTransform: 'uppercase' },
});
