// Shot times from the timer (user, 2026-12-16: "Start with 1", proposal 1 of PROFICIENCY_REVIEW.md: "an optional "Shot times" box
// beside the time. You type the times your timer lists ... The app uses the course of fire to split them into the first shot, the
// splits, the transitions and the reload, and shows those on the Results page. It coaches only where the drill's own page gives a
// number"). The book reads its corrections off the timer shot by shot: Accelerator's draw, reload and transitions over .5 s (p. 106),
// MXAD's one long split among short ones (p. 114, a timer readout), Practical Accuracy's splits of about .3 to .6 (p. 151).
import { skillSessionConfigs } from './skillSessions';

// what each shot's time measures: the first shot (from the start signal: the draw or the start), a split on the same target, a
// transition to the next target, a reload; 'shot' where the course does not say which (the time since the shot before)
export type ShotKind = 'first' | 'split' | 'transition' | 'reload' | 'shot';

// The times as typed: numbers in any order of spaces and commas, each shot's own time (the timer's split column) or the running
// times (its time column; read as such when every number is larger than the one before). Returns each shot's own time.
export function parseShotTimes(text: string): number[] | undefined {
  const values = (text.match(/\d*\.?\d+/g) ?? []).map(Number).filter((value) => value > 0);
  if (!values.length) return undefined;
  const running = values.length > 1 && values.every((value, index) => !index || value > values[index - 1]!);
  return running ? values.map((value, index) => Number((index ? value - values[index - 1]! : value).toFixed(2))) : values;
}
// The start tiles' two boxes (user, 2026-12-23: "The main thing we care about for these drills is the time of the first shot. Let's make
// two option entries: first shot and splits"), kept as the shot times are: the first shot, then each split. Splits are always read as
// splits, never running times; without a first shot there is nothing to keep, as the first time stored is always the first shot.
const numbersIn = (text: string) => (text.match(/\d*\.?\d+/g) ?? []).map(Number).filter((value) => value > 0);
export function startTimes(first: string, splits: string): number[] | undefined {
  const start = numbersIn(first)[0];
  return start === undefined ? undefined : [start, ...numbersIn(splits)];
}
// back to the box's text, and a time as the timer shows it (.21, 1.32)
export const shotTimesText = (times: number[]) => times.map(timeText).join(' ');
export const timeText = (seconds: number) => (seconds < 1 ? seconds.toFixed(2).replace(/^0/, '') : seconds.toFixed(2));
export const shotTimesTotal = (times: number[]) => Number(times.reduce((sum, value) => sum + value, 0).toFixed(2));

// the courses whose shots the app can tell apart: their order of fire (the rest read first shot, then the time between shots)
// the start tiles: 2 rounds at each of 3 targets
const start: ShotKind[] = ['first', 'split', 'transition', 'split', 'transition', 'split'];
const plans: Record<string, ShotKind[]> = {
  'skill-special-table-loaded': start,
  'skill-special-table-empty': start,
  'skill-special-seated': start,
  'skill-special-box': start,
  // draw and six shots on one target (pp. 87, 149)
  'skill-practical-accuracy': ['first', 'split', 'split', 'split', 'split', 'split'],
  // draw, 2 on each of 3 targets, reload, 2 more on each (pp. 105, 171)
  'skill-accelerator': ['first', 'split', 'transition', 'split', 'transition', 'split', 'reload', 'split', 'transition', 'split', 'transition', 'split'],
  // 6 on the 5-yard target, then 2 on the 12-yard target (pp. 113, 179)
  'skill-mxad': ['first', 'split', 'split', 'split', 'split', 'split', 'transition', 'split'],
};
export const shotPlan = (drillId: string, count: number): ShotKind[] => {
  const plan = plans[drillId];
  return Array.from({ length: count }, (_, index) => (!index ? 'first' : plan && plan.length === count ? plan[index]! : 'shot'));
};

// one run's or rep's times, sorted by what they measure
export type ShotSummary = { first: number[]; split: number[]; transition: number[]; reload: number[]; shot: number[] };
export function summarizeShots(drillId: string, runs: number[][]): ShotSummary {
  const summary: ShotSummary = { first: [], split: [], transition: [], reload: [], shot: [] };
  runs.forEach((times) => shotPlan(drillId, times.length).forEach((kind, index) => summary[kind].push(times[index]!)));
  return summary;
}
export const averageOf = (values: number[]) => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : undefined);

// the lines under "Your times": each kind's average, and the slowest where there are several
const kindNames: Record<ShotKind, string> = { first: 'First shot', split: 'Splits', transition: 'Transitions', reload: 'Reload', shot: 'Time between shots' };
export function shotLines(summary: ShotSummary): string[] {
  return (Object.keys(kindNames) as ShotKind[]).flatMap((kind) => {
    const values = summary[kind];
    if (!values.length) return [];
    const average = timeText(averageOf(values)!);
    const slowest = values.length > 1 ? `, slowest ${timeText(Math.max(...values))} s` : '';
    return [`${kindNames[kind]}: ${values.length > 1 ? `${average} s average${slowest}` : `${average} s`}`];
  });
}

// What the times say, only where the drill's own pages give a number (never a pass or a fail)
export type ShotReading = { title: string; note: string; lines: string[] };
export function readShotTimes(drillId: string, runs: number[][]): ShotReading[] {
  const summary = summarizeShots(drillId, runs);
  const config = skillSessionConfigs[drillId];
  const faultLines = (id: string) => config?.faults.find((fault) => fault.id === id)?.tryThis ?? [];
  if (drillId === 'skill-practical-accuracy') {
    // p. 151: follow-up shots of about .3 to .6; faster is shooting to a rhythm, slower is sitting on the sight picture (the drill's own
    // mistakes, Rushed the shots and Over-confirmed)
    const average = averageOf(summary.split);
    if (average === undefined) return [];
    const note = `${timeText(average)} s average split`;
    if (average < 0.3) return [{ title: 'Rushed the shots', note, lines: faultLines('rushed') }];
    if (average >= 0.6) return [{ title: 'Over-confirmed', note, lines: faultLines('over-confirmed') }];
    return [];
  }
  if (drillId === 'skill-accelerator') {
    // p. 106: "If you are seeing transition times between the targets longer than .5 seconds this is a likely cause": delaying
    // moving the eyes off the target just finished
    const slow = summary.transition.filter((value) => value > 0.5);
    return slow.length ? [{
      title: 'Transitions over .5 s', note: `${slow.length} of ${summary.transition.length}`,
      lines: ['Your eyes are likely staying on a target after you finish shooting it, so the gun settles back down on a target you should be moving away from.', 'Move your eyes off each target as soon as its last shot breaks.'],
    }] : [];
  }
  if (drillId === 'skill-mxad') {
    // p. 114: a timer readout with one .43 split among .15 to .18, and "Relax your firing hand ... Death gripping the gun or over
    // tension will induce trigger freeze." Our reading of "long": twice the others' middle split, and at least .15 s longer
    const long = runs.flatMap((times) => {
      const kinds = shotPlan(drillId, times.length);
      const splits = times.filter((_, index) => kinds[index] === 'split');
      return splits.filter((value) => {
        const others = [...splits].sort((a, b) => a - b);
        others.splice(others.indexOf(value), 1);
        const middle = others[Math.floor(others.length / 2)];
        return middle !== undefined && value >= 2 * middle && value - middle >= 0.15;
      });
    });
    return long.length ? [{
      title: 'Trigger freeze', note: `${long.map(timeText).join(', ')} s among faster splits`,
      lines: ['Relax your firing hand. A long split among fast ones on the close target is the trigger freezing.', 'Gripping the gun too hard, or too much tension, brings it on.'],
    }] : [];
  }
  return [];
}
