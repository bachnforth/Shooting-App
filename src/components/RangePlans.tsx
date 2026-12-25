// Range plans (user, 2026-11-30): build a list of entries in the order you want to shoot them, with how many runs of each; start it at
// the range and work down the list (each entry opens its usual page, where results are scored and saved); at the end the coaching looks
// at the day's results for trends and prescribes dry-fire homework for before the next range day.
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { formatMetric } from '../analytics';
import { coachRangeDay, resultsByItem } from '../coaching';
import { dryFireSafety } from '../data/dryFire';
import { Misfit, rangeMisfits, rangeNeeds } from '../data/rangeNeeds';
import { ReadyPlan, readyPlans } from '../data/readyPlans';
import { enoughForSkills, planRounds } from '../data/skillRounds';
import { isUnlogged } from '../data/skillSessions';
import { ShootingHand } from '../data/hitPatterns';
import { loadClassifierHhf } from '../storage';
import { colors, inputTextSize } from '../theme';
import { Drill, PlanRun, RangePlan, RangePlanItem, RangeSetup, SkillArea, skillAreaOrder, TrainingSession } from '../types';
import { Card, confirmThen, Dropdown, Eyebrow, Field, PrimaryButton, SecondaryButton, SectionTitle, SheetPage } from './Ui';

const sectionOf: Record<Drill['collection'], string> = { Drill: 'Drills', 'Cold Start': 'Drills', Standard: 'Standards', Assessment: 'Assessments', Classifier: 'Classifiers', 'Skill Builder': 'Skills' };
// the Train page order (user, 2026-12-05)
const sections = ['All', 'Skills', 'Drills', 'Assessments', 'Standards', 'Classifiers'] as const;
const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const dateLabel = (iso: string) => new Date(iso).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
// one run of a short drill is rarely enough; a Skills session (many reps) and long courses usually once
const defaultIterations = (drill: Drill) => (drill.collection === 'Drill' ? 3 : 1);
// A Skills entry is shot as whole sessions of many reps, so it counts in sessions and its rounds vary (user, 2026-12-05)
const isSkill = (drill?: Drill) => drill?.collection === 'Skill Builder';
const unitOf = (drill: Drill | undefined, count: number) => (isSkill(drill) ? (count === 1 ? 'session' : 'sessions') : (count === 1 ? 'run' : 'runs'));
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
// "2 runs · 1 session" for a list of entries and how many of each
function countLabel(items: Array<{ drill?: Drill; count: number }>, joiner = ' · ') {
  const runs = items.filter(({ drill }) => !isSkill(drill)).reduce((sum, { count }) => sum + count, 0);
  const sessions = items.filter(({ drill }) => isSkill(drill)).reduce((sum, { count }) => sum + count, 0);
  return [runs ? `${runs} ${runs === 1 ? 'run' : 'runs'}` : '', sessions ? `${sessions} ${sessions === 1 ? 'session' : 'sessions'}` : ''].filter(Boolean).join(joiner) || '0 runs';
}

// "18 rounds", "up to 96 rounds" (a practice Skill's share of your ammo), "about 48 rounds" (when the plan is over it)
type PlanRounds = ReturnType<typeof planRounds>;
const roundsText = (row: PlanRounds['each'][number], count: number) => (row?.rounds ? `${row.upTo ? 'up to ' : row.atLeast ? 'about ' : ''}${row.rounds * count} rounds` : '');
// " · 6 rounds a run", " · up to 96 rounds a session"
const eachText = (row: PlanRounds['each'][number], drill: Drill | undefined) => {
  const text = roundsText(row, 1);
  return text ? ` · ${text} a ${unitOf(drill, 1)}` : '';
};
// "3 runs · 3 sessions · up to 144 rounds"; with no limit, "3 runs · 3 sessions · 18 rounds plus your Skills reps"
function totalLabel(items: RangePlanItem[], drillMap: Map<string, Drill>, limit?: number) {
  const plan = planRounds(items, drillMap, limit);
  const rounds = limit === undefined
    ? (plan.fixed ? `${plan.fixed} rounds${plan.liveSkills ? ' plus your Skills reps' : ''}` : '')
    : plan.total ? `${plan.atLeast ? 'about ' : plan.upTo ? 'up to ' : ''}${plan.total} rounds` : '';
  return `${countLabel(items.map((item) => ({ drill: drillMap.get(item.drillId), count: item.iterations })))}${rounds ? ` · ${rounds}` : ''}`;
}

// Fit a plan to the rounds you have (user, 2026-12-15): take one run at a time off the entries shot more than once (the one with the most
// runs; the later one on a tie, so the day's first entries keep theirs) until the plan's rounds fit; never below one run. Skills count
// the least they need (src/data/skillRounds.ts) but are never cut (a session is already one), so a plan of Skills that is still over says so.
function fitToRounds(items: RangePlanItem[], drillMap: Map<string, Drill>, rounds?: number) {
  const next = items.map((item) => ({ ...item }));
  if (rounds !== undefined) {
    while (planRounds(next, drillMap, rounds).over) {
      let pick = -1;
      next.forEach((item, index) => {
        const drill = drillMap.get(item.drillId);
        if (item.iterations > 1 && drill && !isSkill(drill) && drill.rounds > 0 && (pick === -1 || item.iterations >= next[pick]!.iterations)) pick = index;
      });
      if (pick === -1) break;
      next[pick]!.iterations -= 1;
    }
  }
  return { items: next, cut: next.some((item, index) => item.iterations !== items[index]?.iterations) };
}

// A test plan on little ammo (user, 2026-12-22: "a couple drills/standards"): entries are left off the end until one run of each that
// is left fits, then runs are cut the usual way.
function trimToRounds(items: RangePlanItem[], drillMap: Map<string, Drill>, rounds: number | undefined) {
  let kept = items;
  while (kept.length && planRounds(kept.map((item) => ({ ...item, iterations: 1 })), drillMap, rounds).over) kept = kept.slice(0, -1);
  const fitted = fitToRounds(kept, drillMap, rounds);
  return { items: fitted.items, cut: fitted.cut || kept.length < items.length };
}

// Stage Skills plans pick classifiers that fit your range (user, 2026-12-15: "identify classifiers that will match the amount of targets
// the user selects as available"): a classifier your range cannot shoot (too many targets, or anything else it lacks) is swapped for one
// that fits, with the same movement (Dynamic or Static), no more steel than the plan's own and not already in the plan; the most paper
// targets you have first (so the stage uses them), then the newest. When none fits, the plan keeps its own and says what it needs.
const stageYear = (drill: Drill) => { const year = Number(drill.id.match(/(\d\d)-\d\d$/)?.[1] ?? 0); return year > 50 ? 1900 + year : 2000 + year; };
const stageNumber = (drill: Drill) => stageYear(drill) * 100 + Number(drill.id.slice(-2));
function fitClassifiers(items: RangePlanItem[], drills: Drill[], drillMap: Map<string, Drill>, setup: RangeSetup) {
  const next = items.map((item) => ({ ...item }));
  next.forEach((item, index) => {
    const drill = drillMap.get(item.drillId);
    if (!drill || drill.collection !== 'Classifier' || !rangeMisfits(drill, setup).length) return;
    const pick = drills
      .filter((other) => other.collection === 'Classifier' && other.classifierMovement === drill.classifierMovement && (rangeNeeds[other.id]?.steel ?? 0) <= (rangeNeeds[drill.id]?.steel ?? 0) && !next.some((used) => used.drillId === other.id) && !rangeMisfits(other, setup).length)
      .sort((a, b) => (rangeNeeds[b.id]?.targets ?? 0) - (rangeNeeds[a.id]?.targets ?? 0) || stageNumber(b) - stageNumber(a))[0];
    if (pick) next[index] = { ...item, drillId: pick.id };
  });
  return { items: next, swapped: next.some((item, index) => item.drillId !== items[index]?.drillId) };
}

// The range setup a new plan starts from when no plan has one yet: nothing hidden (user, 2026-12-05).
const openRange: RangeSetup = { firearm: 'Pistol', draws: true, movement: true, barriers: true };
const firearmLabel: Record<RangeSetup['firearm'], string> = { Pistol: 'Pistol', Rifle: 'Rifle or PCC', Both: 'Both' };
// "Pistol · 4 targets · 300 rounds · up to 15 yd · no movement · focus: Vision"
function setupSummary(setup: RangeSetup) {
  const count = (value: number | undefined, one: string, many: string) => (value === undefined ? '' : value === 0 ? `no ${many}` : `${value} ${value === 1 ? one : many}`);
  return [
    setup.firearm === 'Both' ? 'Pistol and rifle or PCC' : firearmLabel[setup.firearm],
    count(setup.targets, 'target', 'targets'), count(setup.noShoots, 'no-shoot', 'no-shoots'), count(setup.steel, 'steel', 'steel'),
    count(setup.rounds, 'round', 'rounds'), setup.yards === undefined ? '' : `up to ${setup.yards} yd`,
    setup.firearm === 'Rifle' ? '' : setup.draws ? 'draws' : 'no draws', setup.movement ? 'movement' : 'no movement', setup.barriers ? 'walls' : 'no walls',
    setup.focus ? `focus: ${setup.focus}` : '',
  ].filter(Boolean).join(' · ');
}
// why entries are hidden, most common first: "walls or barricades, movement or more steel"
const misfitWords: Record<Misfit['kind'], string> = { firearm: 'another firearm', targets: 'more targets', noShoots: 'more no-shoots', steel: 'more steel', yards: 'a longer distance', rounds: 'more rounds', draws: 'draws', movement: 'movement', barriers: 'walls or barricades' };
function misfitReasons(lists: Misfit[][], last = 'or') {
  const counts = new Map<Misfit['kind'], number>();
  lists.flat().forEach(({ kind }) => counts.set(kind, (counts.get(kind) ?? 0) + 1));
  const words = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([kind]) => misfitWords[kind]);
  return words.length > 1 ? `${words.slice(0, -1).join(', ')} ${last} ${words[words.length - 1]}` : words[0] ?? '';
}
// the suggested order of a range day (user, 2026-12-05): a cold start, then skills and drills, then assessments, standards and classifiers
const phaseOf = (drill: Drill) => (drill.drillType === 'Cold Start' || drill.collection === 'Cold Start' ? 0 : drill.collection === 'Skill Builder' || drill.collection === 'Drill' ? 1 : 2);


export function RangePlans({ drills, sessions, plans, runs, activeRun, onSavePlans, onStart, onFinish, onOpenDrill, onBack }: {
  drills: Drill[];
  sessions: TrainingSession[];
  plans: RangePlan[];
  runs: PlanRun[];
  activeRun?: PlanRun;
  onSavePlans: (plans: RangePlan[]) => void;
  onStart: (plan: RangePlan) => void;
  onFinish: (run: PlanRun) => void;
  onOpenDrill: (drill: Drill) => void;
  onBack: () => void;
}) {
  const drillMap = useMemo(() => new Map(drills.map((drill) => [drill.id, drill])), [drills]);
  const [editing, setEditing] = useState<RangePlan>();
  const [reviewing, setReviewing] = useState<string>(); // a finished range day's id
  // the range you described last, and its training focus (the first focus when none)
  const lastSetup = [...plans].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).find((plan) => plan.setup)?.setup;
  const [focus, setFocus] = useState<SkillArea>(lastSetup?.focus ?? readyFocuses[0]!);
  // three practice and three test plans for each focus (user, 2026-12-15): one kind shown at a time
  const [kind, setKind] = useState<ReadyPlan['kind']>('Practice');
  // rounds of ammo and paper targets you have (user, 2026-12-15), starting from the range you described last; empty is no limit
  const [rounds, setRounds] = useState<number | undefined>(lastSetup?.rounds);
  const [targets, setTargets] = useState<number | undefined>(lastSetup?.targets);
  const readySetup: RangeSetup = { ...(lastSetup ?? openRange), rounds, targets };
  // the focus's ready-made plans fitted to your rounds, the ones your range can shoot first
  const fitReady = (of: ReadyPlan['kind']) => readyPlans.filter((ready) => ready.focus === focus && ready.kind === of).map((ready) => {
    const stage = ready.focus === 'Stage Skills' ? fitClassifiers(ready.items, drills, drillMap, readySetup) : { items: ready.items, swapped: false };
    const fitted = (of === 'Test' ? trimToRounds : fitToRounds)(stage.items, drillMap, rounds);
    const plan: RangePlan = { id: ready.id, name: ready.name, items: fitted.items, updatedAt: '', setup: readySetup };
    const enough = !planRounds(plan.items, drillMap, rounds).over;
    const fits = enough
      && plan.items.every((item) => { const drill = drillMap.get(item.drillId); return !drill || !rangeMisfits(drill, readySetup).length; });
    const note = [stage.swapped ? `Classifiers picked to fit your ${targets === undefined ? 'range' : `${targets} targets`}.` : '', fitted.cut ? `Cut to fit your ${rounds} rounds.` : ''].filter(Boolean).join(' ');
    return { ready, plan, note, fits, enough };
  }).filter(({ plan, enough }) => enough && (of === 'Test' ? plan.items.length > 1 : enoughForSkills(rounds))).sort((a, b) => Number(b.fits) - Number(a.fits));
  // Skills are suggested only when your rounds make them useful (user, 2026-12-22; they can still be practiced on fewer, so the app never
  // says you cannot); if not, an assessment (the longest that fits your
  // rounds and range) and the focus's test plans, which are drills, standards and classifiers
  const chosen = fitReady(kind);
  const instead = kind === 'Practice' && !chosen.length;
  const suggestions = instead ? fitReady('Test') : chosen;
  const assessment = instead || !enoughForSkills(rounds)
    ? drills.filter((drill) => drill.collection === 'Assessment' && drill.rounds <= (rounds ?? Infinity) && !rangeMisfits(drill, readySetup).length).sort((a, b) => b.rounds - a.rounds)[0] : undefined;
  if (assessment) {
    const plan: RangePlan = { id: `ready-${assessment.id}`, name: `Assessment: ${assessment.name}`, items: [{ drillId: assessment.id, iterations: 1 }], updatedAt: '', setup: readySetup };
    suggestions.unshift({ ready: { id: plan.id, name: plan.name, focus, kind: 'Test', items: plan.items }, plan, note: '', fits: true, enough: true });
  }
  const finished = runs.filter((run) => run.finishedAt).sort((a, b) => b.startedAt.localeCompare(a.startedAt));

  if (activeRun) {
    return <RangeDay run={activeRun} drills={drillMap} sessions={sessions} onOpenDrill={onOpenDrill} onFinish={() => { onFinish(activeRun); setReviewing(activeRun.id); }} onBack={onBack} />;
  }
  const review = finished.find((run) => run.id === reviewing);
  if (review) return <RangeDayCoaching run={review} drills={drillMap} sessions={sessions} onOpenDrill={onOpenDrill} onBack={() => setReviewing(undefined)} />;

  const savePlan = (plan: RangePlan) => {
    const next = plans.some((item) => item.id === plan.id) ? plans.map((item) => (item.id === plan.id ? plan : item)) : [...plans, plan];
    onSavePlans(next);
    setEditing(undefined);
  };

  return (
    <ScrollView contentContainerStyle={styles.screen} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <Pressable accessibilityLabel="Back" onPress={onBack} style={styles.backButton}><Ionicons color={colors.text} name="chevron-back" size={24} /></Pressable>
        <View>
          <Eyebrow>Train</Eyebrow>
          <Text style={styles.pageTitle}>Range plans</Text>
        </View>
      </View>
      <Text style={styles.intro}>Plan at home, shoot in order, get coaching.</Text>

      {/* ready-made plans for each training focus (user, 2026-12-06), several practice and test plans each (user, 2026-12-15) */}
      <SectionTitle title="Ready-made plans" />
      <Dropdown label="Training focus" value={focus} options={readyFocuses} onChange={(area) => setFocus(area as SkillArea)} />
      <Dropdown label="Plan type" value={kind} options={readyKinds} onChange={(option) => setKind(option as ReadyPlan['kind'])} />
      {/* rounds and targets for the day (user, 2026-12-15): the number boxes of the Your range page */}
      <View style={styles.boxRow}>
        <NumberBox label="Rounds of ammo" value={rounds} onChange={setRounds} />
        <NumberBox label="Paper targets" value={targets} onChange={setTargets} />
      </View>
      <Text style={styles.muted}>Leave a box empty for no limit.</Text>
      {instead && suggestions.length ? <Text style={styles.muted}>Skills practice is more useful with more rounds. Test yourself instead:</Text> : null}
      {!suggestions.length ? <Text style={styles.emptyText}>No ready-made plan fits your rounds.</Text> : null}
      {suggestions.map(({ ready, plan, note }) => (
        <PlanCard key={ready.id} plan={plan} drillMap={drillMap} setup={readySetup} note={note || undefined} onStart={() => onStart(plan)}
          links={[{ label: 'Copy and edit', onPress: () => setEditing({ ...plan, id: newId(), name: `${ready.name} (copy)`, updatedAt: new Date().toISOString(), setup: readySetup }) }]} />
      ))}

      <SectionTitle title="Your plans" />
      <PrimaryButton label="Build a custom plan" onPress={() => {
        // a new plan starts from the range you described last time
        setEditing({ id: newId(), name: '', items: [], updatedAt: new Date().toISOString(), setup: readySetup });
      }} />
      {!plans.length ? <Text style={styles.emptyText}>Plans you build or copy are saved here.</Text> : null}
      {plans.map((plan) => (
        <PlanCard key={plan.id} plan={plan} drillMap={drillMap} setup={plan.setup} onStart={() => onStart(plan)} links={[
          { label: 'Edit', onPress: () => setEditing(plan) },
          { label: 'Duplicate', onPress: () => onSavePlans([...plans, { ...plan, id: newId(), name: `${plan.name || 'Untitled plan'} (copy)`, updatedAt: new Date().toISOString() }]) },
          { label: 'Delete', onPress: () => confirmThen('Delete plan?', 'Your saved results and past range days stay.', 'Delete', () => onSavePlans(plans.filter((item) => item.id !== plan.id))) },
        ]} />
      ))}

      {finished.length ? <SectionTitle title="Past range days" /> : null}
      {finished.map((run) => {
        const count = sessions.filter((session) => session.planRunId === run.id).length;
        return (
          <Pressable key={run.id} onPress={() => setReviewing(run.id)}>
            <Card style={styles.pastCard}>
              <View style={styles.flexOne}>
                <Text style={styles.planName}>{run.planName || 'Range day'}</Text>
                <Text style={styles.muted}>{dateLabel(run.startedAt)} · {count} {count === 1 ? 'result' : 'results'}</Text>
              </View>
              <Text style={styles.link}>Coaching</Text>
              <Ionicons color={colors.muted} name="chevron-forward" size={18} />
            </Card>
          </Pressable>
        );
      })}

      {editing ? <PlanEditor plan={editing} drills={drills} drillMap={drillMap} onCancel={() => setEditing(undefined)} onSave={savePlan} /> : null}
    </ScrollView>
  );
}

const readyFocuses = skillAreaOrder.filter((area) => readyPlans.some((ready) => ready.focus === area));
const readyKinds: ReadyPlan['kind'][] = ['Practice', 'Test'];

// A number box that is empty for no limit (the Your range page's boxes)
function NumberBox({ label, value, onChange }: { label: string; value?: number; onChange: (value: number | undefined) => void }) {
  return (
    <View style={styles.flexOne}>
      <Field keyboardType="number-pad" label={label} placeholder="No limit" value={value === undefined ? '' : String(value)}
        onChangeText={(text) => { const digits = text.replace(/[^0-9]/g, ''); onChange(digits ? Number(digits) : undefined); }} />
    </View>
  );
}

// A plan with its entries in order, its totals, what it needs that your range lacks, a Start button and links (Edit, Copy and edit…).
function PlanCard({ plan, drillMap, setup, note, onStart, links }: { plan: RangePlan; drillMap: Map<string, Drill>; setup?: RangeSetup; note?: string; onStart: () => void; links: Array<{ label: string; onPress: () => void }> }) {
  const misfits = setup ? plan.items.map((item) => { const drill = drillMap.get(item.drillId); return drill ? rangeMisfits(drill, setup) : []; }) : [];
  const needs = misfitReasons(misfits, 'and'); // a plan needs all of them
  const shares = planRounds(plan.items, drillMap, setup?.rounds);
  return (
    <Card style={styles.planCard}>
      <Text style={styles.planName}>{plan.name || 'Untitled plan'}</Text>
      <Text style={styles.muted}>{plan.items.length} {plan.items.length === 1 ? 'entry' : 'entries'} · {totalLabel(plan.items, drillMap, setup?.rounds)}</Text>
      {plan.items.map((item, index) => {
        const drill = drillMap.get(item.drillId);
        const share = roundsText(shares.each[index], item.iterations);
        return <Text key={`${item.drillId}-${index}`} style={styles.planLine}>{index + 1}. {drill?.name ?? 'Removed entry'} × {item.iterations}{share ? <Text style={styles.muted}> · {share}</Text> : null}</Text>;
      })}
      {note ? <Text style={styles.muted}>{note}</Text> : null}
      {needs ? <Text style={styles.misfit}>Needs {needs}.</Text> : null}
      {setup?.rounds !== undefined && shares.fixedOver && !misfits.flat().some((misfit) => misfit.kind === 'rounds') ? <Text style={styles.misfit}>More than your {setup.rounds} rounds.</Text> : null}
      {shares.over && !shares.fixedOver ? <Text style={styles.muted}>Skills practice is more useful with more rounds.</Text> : null}
      <PrimaryButton disabled={!plan.items.length} label="Start at the range" onPress={onStart} />
      <View style={styles.linkRow}>
        {links.map((link) => <Pressable key={link.label} onPress={link.onPress}><Text style={styles.link}>{link.label}</Text></Pressable>)}
      </View>
    </Card>
  );
}

// Build or edit a plan: what you have at the range, its name, the entries in order (move up or down, remove) and how many runs of each.
// A new plan asks about the range first (user, 2026-12-05).
function PlanEditor({ plan, drills, drillMap, onCancel, onSave }: { plan: RangePlan; drills: Drill[]; drillMap: Map<string, Drill>; onCancel: () => void; onSave: (plan: RangePlan) => void }) {
  const [name, setName] = useState(plan.name);
  const [items, setItems] = useState<RangePlanItem[]>(plan.items);
  const [setup, setSetup] = useState<RangeSetup | undefined>(plan.setup);
  const [askRange, setAskRange] = useState(false);
  // opened once this page is there, as editing a result opens its score page (App.tsx): when two pages opened in the same instant, the
  // one behind could keep the cursor, and no number could be typed on the range page (2026-12-24)
  useEffect(() => { if (!plan.items.length) setAskRange(true); }, []);
  const [picking, setPicking] = useState(false);
  const shares = planRounds(items, drillMap, setup?.rounds);
  // a new entry goes after the last one of its part of the day or an earlier part; it can be moved anywhere after
  const add = (drill: Drill) => setItems((current) => {
    let at = 0;
    current.forEach((item, index) => { const other = drillMap.get(item.drillId); if (other && phaseOf(other) <= phaseOf(drill)) at = index + 1; });
    return [...current.slice(0, at), { drillId: drill.id, iterations: defaultIterations(drill) }, ...current.slice(at)];
  });
  const move = (index: number, by: number) => setItems((current) => {
    const next = [...current]; const [item] = next.splice(index, 1); next.splice(index + by, 0, item!); return next;
  });
  const setIterations = (index: number, value: number) => setItems((current) => current.map((item, i) => (i === index ? { ...item, iterations: Math.max(1, Math.min(20, value)) } : item)));

  return (
    <SheetPage eyebrow="Range plan" title={plan.name ? 'Edit plan' : 'Build a custom plan'} onClose={onCancel}>
      <View style={styles.sheetBody}>
        <Field label="Plan name" placeholder="e.g. Saturday: draws and transitions" value={name} onChangeText={setName} />
        <SectionTitle title="Your range" action={setup ? 'Change' : 'Set'} onAction={() => setAskRange(true)} />
        <Card><Text style={styles.body}>{setup ? setupSummary(setup) : 'Not set: nothing hidden.'}</Text></Card>
        <SectionTitle title="Order of the day" />
        <Text style={styles.muted}>Suggested order: cold start, skills and drills, then assessments, standards and classifiers.</Text>
        {!items.length ? <Card><Text style={styles.emptyText}>No entries yet.</Text></Card> : null}
        {items.map((item, index) => {
          const drill = drillMap.get(item.drillId);
          const misfits = drill && setup ? rangeMisfits(drill, setup) : [];
          return (
            <Card key={`${item.drillId}-${index}`} style={styles.itemCard}>
              <View style={styles.itemTop}>
                <Text style={styles.itemNumber}>{index + 1}</Text>
                <View style={styles.flexOne}>
                  <Text style={styles.itemName}>{drill?.name ?? 'Removed entry'}</Text>
                  {drill ? <Text style={styles.muted}>{sectionOf[drill.collection]}{eachText(shares.each[index], drill)}</Text> : null}
                  {misfits.length ? <Text style={styles.misfit}>Needs {misfits.map((misfit) => misfit.text).join(', ')}</Text> : null}
                </View>
                <View style={styles.orderButtons}>
                  <Pressable accessibilityLabel="Move up" disabled={index === 0} onPress={() => move(index, -1)} style={[styles.iconButton, index === 0 && styles.disabled]}><Ionicons color={colors.text} name="chevron-up" size={18} /></Pressable>
                  <Pressable accessibilityLabel="Move down" disabled={index === items.length - 1} onPress={() => move(index, 1)} style={[styles.iconButton, index === items.length - 1 && styles.disabled]}><Ionicons color={colors.text} name="chevron-down" size={18} /></Pressable>
                  <Pressable accessibilityLabel="Remove" onPress={() => setItems((current) => current.filter((_, i) => i !== index))} style={styles.iconButton}><Ionicons color={colors.danger} name="trash-outline" size={17} /></Pressable>
                </View>
              </View>
              <View style={styles.stepperRow}>
                <Text style={styles.stepperLabel}>{unitOf(drill, 2)}</Text>
                <Pressable accessibilityLabel={`Fewer ${unitOf(drill, 2)}`} onPress={() => setIterations(index, item.iterations - 1)} style={styles.stepButton}><Ionicons color={colors.text} name="remove" size={18} /></Pressable>
                <Text style={styles.stepValue}>{item.iterations}</Text>
                <Pressable accessibilityLabel={`More ${unitOf(drill, 2)}`} onPress={() => setIterations(index, item.iterations + 1)} style={styles.stepButton}><Ionicons color={colors.text} name="add" size={18} /></Pressable>
                <Text style={styles.muted}>{roundsText(shares.each[index], item.iterations)}</Text>
              </View>
            </Card>
          );
        })}
        <SecondaryButton label="Add entries" onPress={() => setPicking(true)} />
        {items.length ? <Text style={styles.totalLine}>Total: {totalLabel(items, drillMap, setup?.rounds)}</Text> : null}
        {setup?.rounds !== undefined && shares.fixedOver ? <Text style={styles.overLine}>More than your {setup.rounds} rounds.</Text> : null}
        {shares.over && !shares.fixedOver ? <Text style={styles.muted}>Skills practice is more useful with more rounds.</Text> : null}
        <PrimaryButton disabled={!items.length} label="Save plan" onPress={() => onSave({ ...plan, name: name.trim(), items, ...(setup ? { setup } : {}), updatedAt: new Date().toISOString() })} />
      </View>
      {picking ? <EntryPicker drills={drills} setup={setup} onClose={() => setPicking(false)} onAdd={add} onChangeRange={() => { setPicking(false); setAskRange(true); }} chosen={items.map((item) => item.drillId)} /> : null}
      {askRange ? <RangeSetupPage drills={drills} setup={setup ?? openRange} fresh={!items.length} onClose={() => setAskRange(false)} onDone={(next) => { setSetup(next); setAskRange(false); if (!items.length) setPicking(true); }} /> : null}
    </SheetPage>
  );
}

// Choose entries from every section; tapping one adds it to the plan (it can be added more than once). Entries that need more than the
// range has are hidden, with a count; Skills for the training focus come first (user, 2026-12-05).
function EntryPicker({ drills, chosen, setup, onAdd, onClose, onChangeRange }: { drills: Drill[]; chosen: string[]; setup?: RangeSetup; onAdd: (drill: Drill) => void; onClose: () => void; onChangeRange: () => void }) {
  const [section, setSection] = useState<(typeof sections)[number]>('All');
  const [query, setQuery] = useState('');
  const matches = drills.filter((drill) => (section === 'All' || sectionOf[drill.collection] === section)
    && (!query.trim() || `${drill.name} ${drill.stageNumber ?? ''}`.toLowerCase().includes(query.trim().toLowerCase())));
  const misfits = new Map(matches.map((drill) => [drill.id, setup ? rangeMisfits(drill, setup) : []]));
  const fits = matches.filter((drill) => !misfits.get(drill.id)?.length);
  const hidden = matches.length - fits.length;
  const isFocus = (drill: Drill) => Boolean(setup?.focus) && enoughForSkills(setup?.rounds) && isSkill(drill) && drill.skillArea === setup?.focus;
  const visible = [...fits.filter(isFocus), ...fits.filter((drill) => !isFocus(drill))];
  return (
    <SheetPage eyebrow="Range plan" title="Add entries" onClose={onClose}>
      <View style={styles.sheetBody}>
        <TextInput placeholder="Search by name or classifier number" placeholderTextColor={colors.muted} style={styles.search} value={query} onChangeText={setQuery} />
        <Dropdown label="Section" value={section} options={sections} onChange={(item) => setSection(item as typeof section)} />
                {hidden ? <Text style={styles.muted}>{hidden} hidden: {hidden === 1 ? 'needs' : 'they need'} {misfitReasons([...misfits.values()])}. <Text onPress={onChangeRange} style={styles.link}>Change your range</Text></Text> : null}
        {visible.map((drill) => {
          const count = chosen.filter((id) => id === drill.id).length;
          return (
            <Pressable key={drill.id} onPress={() => onAdd(drill)} style={({ pressed }) => [styles.pickRow, pressed && styles.pressed]}>
              <View style={styles.flexOne}>
                <Text style={styles.itemName}>{drill.stageNumber ? `${drill.stageNumber} · ` : ''}{drill.name}</Text>
                <Text style={styles.muted}>{sectionOf[drill.collection]} · {drill.scoring}{drill.rounds && !isSkill(drill) ? ` · ${drill.rounds} rounds` : ''}{isFocus(drill) ? <Text style={styles.focusTag}> · Your focus</Text> : null}</Text>
              </View>
              {count ? <Text style={styles.addedTag}>Added{count > 1 ? ` ×${count}` : ''}</Text> : <Ionicons color={colors.accent} name="add-circle-outline" size={22} />}
            </Pressable>
          );
        })}
        <PrimaryButton label="Done" onPress={onClose} />
      </View>
    </SheetPage>
  );
}

// What you have at the range (user, 2026-12-05): asked first when you build a plan, changed any time from the plan. A number box left
// empty is not a limit; entries that need more than this are hidden when you add entries.
type NumberKey = 'targets' | 'noShoots' | 'steel' | 'rounds' | 'yards';
function RangeSetupPage({ setup, drills, fresh, onClose, onDone }: { setup: RangeSetup; drills: Drill[]; fresh: boolean; onClose: () => void; onDone: (setup: RangeSetup) => void }) {
  const [draft, setDraft] = useState<RangeSetup>(setup);
  const set = (patch: Partial<RangeSetup>) => setDraft((current) => ({ ...current, ...patch }));
  const fitCount = drills.filter((drill) => !rangeMisfits(drill, draft).length).length;
  // only the fundamentals that have Skills to offer
  const focuses = skillAreaOrder.filter((area) => drills.some((drill) => isSkill(drill) && drill.skillArea === area));
  const numberBox = (key: NumberKey, label: string) => <NumberBox label={label} value={draft[key]} onChange={(value) => set({ [key]: value })} />;
  // every question is a drop-down, the app's one way to choose an option (user, 2026-12-08)
  const yesNo = (label: string, value: boolean, onChange: (value: boolean) => void) => (
    <Dropdown label={label} value={value ? 'Yes' : 'No'} options={['Yes', 'No']} onChange={(option) => onChange(option === 'Yes')} />
  );
  const firearms = ['Pistol', 'Rifle', 'Both'] as const;
  return (
    <SheetPage eyebrow="Range plan" title="Your range" onClose={onClose}>
      <View style={styles.sheetBody}>
        <Text style={styles.intro}>Entries that need more are hidden. Leave a box empty for no limit.</Text>
        <Card style={styles.block}>
          <Dropdown label="Firearm" value={firearmLabel[draft.firearm]} options={firearms.map((firearm) => firearmLabel[firearm])}
            onChange={(option) => set({ firearm: firearms.find((firearm) => firearmLabel[firearm] === option) ?? 'Pistol' })} />
          <Text style={styles.muted}>PCC: pistol-caliber carbine.</Text>
        </Card>
        <Card style={styles.block}>
          <Text style={styles.question}>Targets you have</Text>
          <View style={styles.boxRow}>{numberBox('targets', 'Paper')}{numberBox('noShoots', 'No-shoots')}{numberBox('steel', 'Steel')}</View>
          <Text style={styles.muted}>Paper: cardboard or printed. Steel: poppers or plates.</Text>
        </Card>
        <Card style={styles.block}>
          <View style={styles.boxRow}>{numberBox('rounds', 'Rounds of ammo')}{numberBox('yards', 'Farthest distance (yd)')}</View>
        </Card>
        <Card style={styles.block}>
          {draft.firearm !== 'Rifle' ? yesNo('Holster draws allowed', draft.draws, (draws) => set({ draws })) : null}
          {yesNo('Movement allowed', draft.movement, (movement) => set({ movement }))}
          {yesNo('Walls or barricades available', draft.barriers, (barriers) => set({ barriers }))}
        </Card>
        <Card style={styles.block}>
          <Dropdown label="Training focus" value={draft.focus ?? 'None'} options={['None', ...focuses]} onChange={(option) => set({ focus: option === 'None' ? undefined : option as SkillArea })} />
          {enoughForSkills(draft.rounds) ? <Text style={styles.muted}>Its Skills are listed first.</Text> : null}
        </Card>
        <Text style={styles.totalLine}>{fitCount} of {drills.length} entries fit your range.</Text>
        <PrimaryButton label={fresh ? 'Next: choose entries' : 'Done'} onPress={() => onDone(draft)} />
      </View>
    </SheetPage>
  );
}

// The runs still to log of each entry of a range day; none on an entry that saves nothing (Mock Stage Training) or was removed, so neither
// holds up the count or Finish
const logsNothing = (drillId: string, drills: Map<string, Drill>) => isUnlogged(drillId) || !drills.has(drillId);
const leftToLog = ({ item, results }: ReturnType<typeof resultsByItem>[number], drills: Map<string, Drill>) => (logsNothing(item.drillId, drills) ? 0 : item.iterations - results.length);

// At the range: the plan's entries in order with each one's runs logged; the next one is marked. Each entry opens its own page.
function RangeDay({ run, drills, sessions, onOpenDrill, onFinish, onBack }: { run: PlanRun; drills: Map<string, Drill>; sessions: TrainingSession[]; onOpenDrill: (drill: Drill) => void; onFinish: () => void; onBack: () => void }) {
  const rows = resultsByItem(run, sessions);
  const shares = planRounds(run.items, drills, run.rounds);
  const toLog = rows.filter((row) => !logsNothing(row.item.drillId, drills));
  const done = toLog.reduce((sum, row) => sum + row.results.length, 0);
  const total = toLog.reduce((sum, row) => sum + row.item.iterations, 0);
  // one with nothing to log is next until something after it is logged, as nothing else shows it was shot
  const nextIndex = rows.findIndex((row, index) => (isUnlogged(row.item.drillId) ? !rows.slice(index + 1).some((later) => later.results.length) : leftToLog(row, drills) > 0));
  return (
    <ScrollView contentContainerStyle={styles.screen} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <Pressable accessibilityLabel="Back" onPress={onBack} style={styles.backButton}><Ionicons color={colors.text} name="chevron-back" size={24} /></Pressable>
        <View style={styles.flexOne}>
          <Eyebrow>Range day · {dateLabel(run.startedAt)}</Eyebrow>
          <Text style={styles.pageTitle}>{run.planName || 'Range plan'}</Text>
        </View>
      </View>
      {total ? <View style={styles.progressTrack}><View style={[styles.progressBar, { width: `${(done / total) * 100}%` }]} /></View> : null}
      {total ? <Text style={styles.muted}>{done} of {total} logged. Results you save count here.</Text> : null}
      {rows.map(({ item, results }, index) => {
        const drill = drills.get(item.drillId);
        const unlogged = isUnlogged(item.drillId);
        const complete = !unlogged && results.length >= item.iterations;
        const isNext = index === nextIndex;
        return (
          <Card key={`${item.drillId}-${index}`} style={[styles.dayCard, isNext && styles.nextCard, complete && styles.doneCard]}>
            <View style={styles.itemTop}>
              <Text style={[styles.itemNumber, complete && styles.doneNumber]}>{complete ? '✓' : index + 1}</Text>
              <View style={styles.flexOne}>
                <Text style={styles.itemName}>{drill?.name ?? 'Removed entry'}</Text>
                {drill ? <Text style={styles.muted}>{unlogged ? 'Nothing to log' : `${capital(unitOf(drill, 1))} ${Math.min(results.length + (complete ? 0 : 1), item.iterations)} of ${item.iterations}`} · {sectionOf[drill.collection]}{eachText(shares.each[index], drill)}</Text> : null}
              </View>
              {isNext ? <Text style={styles.nextTag}>Next</Text> : null}
            </View>
            {unlogged || !drill ? null : (
              <View style={styles.dots}>
                {Array.from({ length: item.iterations }, (_, i) => <View key={i} style={[styles.dot, i < results.length && styles.dotDone]} />)}
              </View>
            )}
            {results.length && drill ? <Text style={styles.resultLine}>{results.map((result) => formatMetric(result, drill)).join('  ·  ')}</Text> : null}
            {drill ? (isNext ? <PrimaryButton label={results.length && !unlogged ? `Open for ${unitOf(drill, 1)} ${results.length + 1}` : 'Open'} onPress={() => onOpenDrill(drill)} /> : <SecondaryButton label={complete ? `Open (extra ${unitOf(drill, 2)} count too)` : 'Open'} onPress={() => onOpenDrill(drill)} />) : null}
          </Card>
        );
      })}
      <PrimaryButton label={done === total ? 'Finish and get coaching' : 'Finish early and get coaching'} onPress={() => (done === total ? onFinish() : confirmThen('Finish the range day?', `Not logged yet: ${countLabel(rows.map((row) => ({ drill: drills.get(row.item.drillId), count: leftToLog(row, drills) })), ' and ')}.`, 'Finish', onFinish))} />
    </ScrollView>
  );
}

// the first sentence of an entry's description, as the line under its name in Recommended training
const firstSentence = (text: string) => text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;

// After the range day: the results, what they show, the drills that isolate the weak areas, and the dry-fire homework for before the
// next one.
export function RangeDayCoaching({ run, drills, sessions, onOpenDrill, onBack }: { run: PlanRun; drills: Map<string, Drill>; sessions: TrainingSession[]; onOpenDrill: (drill: Drill) => void; onBack: () => void }) {
  const [hand, setHand] = useState<ShootingHand>('Right');
  useEffect(() => { loadClassifierHhf().then((store) => { if (store.shootingHand) setHand(store.shootingHand); }); }, []);
  const { findings, training, homework, resultCount } = coachRangeDay(run, sessions, drills, hand);
  const rows = resultsByItem(run, sessions);
  const good = findings.filter((finding) => finding.tone === 'good');
  const work = findings.filter((finding) => finding.tone === 'work');
  return (
    <ScrollView contentContainerStyle={styles.screen} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <Pressable accessibilityLabel="Back" onPress={onBack} style={styles.backButton}><Ionicons color={colors.text} name="chevron-back" size={24} /></Pressable>
        <View style={styles.flexOne}>
          <Eyebrow>Range day · {dateLabel(run.startedAt)}</Eyebrow>
          <Text style={styles.pageTitle}>Coaching</Text>
        </View>
      </View>
      <Text style={styles.intro}>{run.planName || 'Range plan'}: {resultCount} {resultCount === 1 ? 'result' : 'results'} saved.</Text>

      <SectionTitle title="Results" />
      <Card style={styles.block}>
        {rows.map(({ item, results }, index) => {
          const drill = drills.get(item.drillId);
          return (
            <View key={`${item.drillId}-${index}`} style={styles.resultRow}>
              <Text style={styles.itemName}>{index + 1}. {drill?.name ?? 'Removed entry'}</Text>
              {drill ? <Text style={styles.muted}>{results.length ? results.map((result) => formatMetric(result, drill)).join('  ·  ') : isUnlogged(item.drillId) ? 'Nothing to log' : 'Not shot'}{leftToLog({ item, results }, drills) ? `  (${results.length} of ${item.iterations} ${unitOf(drill, item.iterations)})` : ''}</Text> : null}
            </View>
          );
        })}
      </Card>

      <SectionTitle title="What the results show" />
      {!resultCount ? <Card><Text style={styles.emptyText}>No results saved, so nothing to coach yet.</Text></Card> : null}
      {work.map((finding) => (
        <Card key={finding.title} style={[styles.block, styles.workCard]}>
          <Text style={styles.findingTitle}>{finding.title}</Text>
          <Text style={styles.body}>{finding.detail}</Text>
        </Card>
      ))}
      {good.map((finding) => (
        <Card key={finding.title} style={[styles.block, styles.goodCard]}>
          <Text style={styles.findingTitleGood}>{finding.title}</Text>
          <Text style={styles.body}>{finding.detail}</Text>
        </Card>
      ))}
      {resultCount && !findings.length ? <Card><Text style={styles.body}>No clear trend yet. Log 3 or more runs of an entry.</Text></Card> : null}

      {/* Recommended training (user, 2026-12-15): live-fire drills from the app, each on one weak area the day showed; the card copies
          the dry-fire homework's, with the range day's Open button */}
      {resultCount ? (
        <>
          <SectionTitle title="Recommended training" />
          {training.length ? <Text style={styles.muted}>Live-fire drills that each work on one thing today showed.</Text>
            : <Card><Text style={styles.emptyText}>Nothing today pointed to one weak area to train on its own.</Text></Card>}
          {training.map(({ drill, because }) => (
            <Card key={drill.id} style={styles.block}>
              <Text style={styles.homeworkTitle}>{drill.name}</Text>
              <Text style={styles.body}>{firstSentence(drill.description)}</Text>
              <Text style={styles.because}>For: {because.join('; ')}</Text>
              <SecondaryButton label="Open" onPress={() => onOpenDrill(drill)} />
            </Card>
          ))}
        </>
      ) : null}

      {resultCount ? (
        <>
          <SectionTitle title="Dry-fire homework" />
          <Text style={styles.muted}>Do these at home before your next range day.</Text>
          {homework.map(({ drill, because }) => (
            <Card key={drill.id} style={styles.block}>
              <Text style={styles.homeworkTitle}>{drill.name}</Text>
              <Text style={styles.body}>{drill.why}</Text>
              <Text style={styles.because}>For: {because.join('; ')}</Text>
              {drill.steps.map((step, stepIndex) => <Text key={step} style={styles.body}>{stepIndex + 1}. {step}</Text>)}
              <Text style={styles.dose}>{drill.dose}</Text>
            </Card>
          ))}
          <Text style={styles.safety}>{dryFireSafety}</Text>
          <Text style={styles.muted}>Patterns are clues, not proof. A coach watching you shoot finds causes fastest.</Text>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { gap: 12, paddingBottom: 32, paddingHorizontal: 20, paddingTop: 24 },
  headerRow: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  backButton: { alignItems: 'center', backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 22, borderWidth: 1, height: 44, justifyContent: 'center', width: 44 },
  pageTitle: { color: colors.text, fontSize: 29, fontWeight: '900', letterSpacing: -0.8, marginTop: 4 },
  intro: { color: colors.muted, fontSize: 15, lineHeight: 22 },
  muted: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  flexOne: { flex: 1 },
  planCard: { gap: 8 },
  planName: { color: colors.text, fontSize: 18, fontWeight: '900' },
  planLine: { color: colors.text, fontSize: 13, lineHeight: 19 },
  linkRow: { flexDirection: 'row', gap: 20, justifyContent: 'center', marginTop: 4 },
  link: { color: colors.accent, fontSize: 13, fontWeight: '800' },
  pastCard: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  sheetBody: { gap: 12 },
  emptyText: { color: colors.muted, fontSize: 13, lineHeight: 19, textAlign: 'center' },
  itemCard: { gap: 12 },
  itemTop: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  itemNumber: { backgroundColor: colors.accentSoft, borderRadius: 13, color: colors.accent, fontSize: 13, fontWeight: '900', height: 26, lineHeight: 26, textAlign: 'center', width: 26 },
  itemName: { color: colors.text, fontSize: 15, fontWeight: '800', lineHeight: 20 },
  orderButtons: { flexDirection: 'row', gap: 8 },
  iconButton: { alignItems: 'center', backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 8, borderWidth: 1, height: 44, justifyContent: 'center', width: 44 },
  disabled: { opacity: 0.35 },
  stepperRow: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  stepperLabel: { color: colors.muted, fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  stepButton: { alignItems: 'center', backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 8, borderWidth: 1, height: 44, justifyContent: 'center', width: 44 },
  stepValue: { color: colors.text, fontSize: 18, fontWeight: '900', minWidth: 24, textAlign: 'center' },
  totalLine: { color: colors.text, fontSize: 13, fontWeight: '800', textAlign: 'center' },
  search: { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 14, borderWidth: 1, color: colors.text, fontSize: inputTextSize, minHeight: 46, paddingHorizontal: 16 },
  pillRow: { gap: 8 },
  pickRow: { alignItems: 'center', backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 14, borderWidth: 1, flexDirection: 'row', gap: 12, minHeight: 56, paddingHorizontal: 16, paddingVertical: 12 },
  pressed: { opacity: 0.7 },
  addedTag: { color: colors.accent, fontSize: 12, fontWeight: '900' },
  progressTrack: { backgroundColor: colors.surfaceRaised, borderRadius: 4, height: 8, overflow: 'hidden' },
  progressBar: { backgroundColor: colors.accent, height: 8 },
  dayCard: { gap: 12 },
  nextCard: { borderColor: colors.accent, borderWidth: 1.5 },
  doneCard: { opacity: 0.75 },
  doneNumber: { backgroundColor: colors.success, color: colors.background },
  nextTag: { backgroundColor: colors.accent, borderRadius: 8, color: colors.background, fontSize: 12, fontWeight: '900', overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 3, textTransform: 'uppercase' },
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dot: { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 6, borderWidth: 1, height: 12, width: 12 },
  dotDone: { backgroundColor: colors.accent, borderColor: colors.accent },
  resultLine: { color: colors.text, fontSize: 13, fontWeight: '700' },
  block: { gap: 8 },
  resultRow: { gap: 2, paddingVertical: 4 },
  workCard: { borderLeftColor: colors.accent, borderLeftWidth: 3 },
  goodCard: { borderLeftColor: colors.success, borderLeftWidth: 3 },
  findingTitle: { color: colors.accent, fontSize: 15, fontWeight: '900' },
  findingTitleGood: { color: colors.success, fontSize: 15, fontWeight: '900' },
  body: { color: colors.text, fontSize: 13, lineHeight: 19 },
  homeworkTitle: { color: colors.text, fontSize: 15, fontWeight: '900' },
  because: { color: colors.accent, fontSize: 12, fontWeight: '700', lineHeight: 17 },
  dose: { color: colors.muted, fontSize: 12, fontStyle: 'italic', lineHeight: 17 },
  safety: { color: colors.danger, fontSize: 12, lineHeight: 17 },
  question: { color: colors.text, fontSize: 15, fontWeight: '900' },
  choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  boxRow: { flexDirection: 'row', gap: 12, marginBottom: -16 },
  yesNoRow: { alignItems: 'center', flexDirection: 'row', gap: 8, minHeight: 44 },
  misfit: { color: colors.danger, fontSize: 12, lineHeight: 17, marginTop: 2 },
  overLine: { color: colors.danger, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  focusTag: { color: colors.accent, fontWeight: '800' },
});
