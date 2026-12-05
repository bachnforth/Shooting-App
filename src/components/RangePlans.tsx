// Range plans (user, 2026-11-30): build a list of entries in the order you want to shoot them, with how many runs of each; start it at
// the range and work down the list (each entry opens its usual page, where results are scored and saved); at the end the coaching looks
// at the day's results for trends and prescribes dry-fire homework for before the next range day.
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { formatMetric } from '../analytics';
import { coachRangeDay, resultsByItem } from '../coaching';
import { dryFireSafety } from '../data/dryFire';
import { ShootingHand } from '../data/hitPatterns';
import { loadClassifierHhf } from '../storage';
import { colors } from '../theme';
import { Drill, PlanRun, RangePlan, RangePlanItem, TrainingSession } from '../types';
import { Card, Eyebrow, Field, Pill, PrimaryButton, SecondaryButton, SectionTitle, SheetPage } from './Ui';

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

// confirm on phones, plain confirm() on the web (Alert has no buttons there)
function confirmThen(title: string, message: string, action: string, onYes: () => void) {
  if (Platform.OS === 'web') { if (globalThis.confirm?.(`${title}\n\n${message}`)) onYes(); return; }
  Alert.alert(title, message, [{ text: 'Cancel', style: 'cancel' }, { text: action, style: 'destructive', onPress: onYes }]);
}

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
  const finished = runs.filter((run) => run.finishedAt).sort((a, b) => b.startedAt.localeCompare(a.startedAt));

  if (activeRun) {
    return <RangeDay run={activeRun} drills={drillMap} sessions={sessions} onOpenDrill={onOpenDrill} onFinish={() => { onFinish(activeRun); setReviewing(activeRun.id); }} onBack={onBack} />;
  }
  const review = finished.find((run) => run.id === reviewing);
  if (review) return <RangeDayCoaching run={review} drills={drillMap} sessions={sessions} onBack={() => setReviewing(undefined)} />;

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
      <Text style={styles.intro}>Plan your range day at home: pick skills, drills, assessments, standards or classifiers, put them in order and choose how many of each. At the range, start the plan and work down the list. When you finish, the coaching looks at the day's results and gives you dry-fire homework.</Text>
      <PrimaryButton label="Build a range plan" onPress={() => setEditing({ id: newId(), name: '', items: [], updatedAt: new Date().toISOString() })} />

      {plans.length ? <SectionTitle title="Your plans" /> : null}
      {plans.map((plan) => {
        const runCount = countLabel(plan.items.map((item) => ({ drill: drillMap.get(item.drillId), count: item.iterations })));
        return (
          <Card key={plan.id} style={styles.planCard}>
            <Text style={styles.planName}>{plan.name || 'Untitled plan'}</Text>
            <Text style={styles.muted}>{plan.items.length} {plan.items.length === 1 ? 'entry' : 'entries'} · {runCount}</Text>
            {plan.items.map((item, index) => (
              <Text key={`${item.drillId}-${index}`} style={styles.planLine}>{index + 1}. {drillMap.get(item.drillId)?.name ?? 'Removed entry'} × {item.iterations}</Text>
            ))}
            <PrimaryButton disabled={!plan.items.length} label="Start at the range" onPress={() => onStart(plan)} />
            <View style={styles.linkRow}>
              <Pressable onPress={() => setEditing(plan)}><Text style={styles.link}>Edit</Text></Pressable>
              <Pressable onPress={() => onSavePlans([...plans, { ...plan, id: newId(), name: `${plan.name || 'Untitled plan'} (copy)`, updatedAt: new Date().toISOString() }])}><Text style={styles.link}>Duplicate</Text></Pressable>
              <Pressable onPress={() => confirmThen('Delete plan?', 'Your saved results and past range days stay.', 'Delete', () => onSavePlans(plans.filter((item) => item.id !== plan.id)))}><Text style={styles.link}>Delete</Text></Pressable>
            </View>
          </Card>
        );
      })}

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

// Build or edit a plan: its name, the entries in order (move up or down, remove) and how many runs of each.
function PlanEditor({ plan, drills, drillMap, onCancel, onSave }: { plan: RangePlan; drills: Drill[]; drillMap: Map<string, Drill>; onCancel: () => void; onSave: (plan: RangePlan) => void }) {
  const [name, setName] = useState(plan.name);
  const [items, setItems] = useState<RangePlanItem[]>(plan.items);
  const [picking, setPicking] = useState(false);
  const move = (index: number, by: number) => setItems((current) => {
    const next = [...current]; const [item] = next.splice(index, 1); next.splice(index + by, 0, item!); return next;
  });
  const setIterations = (index: number, value: number) => setItems((current) => current.map((item, i) => (i === index ? { ...item, iterations: Math.max(1, Math.min(20, value)) } : item)));

  return (
    <SheetPage eyebrow="Range plan" title={plan.name ? 'Edit plan' : 'Build a range plan'} onClose={onCancel}>
      <View style={styles.sheetBody}>
        <Field label="Plan name" placeholder="e.g. Saturday: draws and transitions" value={name} onChangeText={setName} />
        <SectionTitle title="Order of the day" />
        {!items.length ? <Card><Text style={styles.emptyText}>No entries yet. Add the skills, drills, assessments, standards or classifiers you want to shoot, then put them in order.</Text></Card> : null}
        {items.map((item, index) => {
          const drill = drillMap.get(item.drillId);
          return (
            <Card key={`${item.drillId}-${index}`} style={styles.itemCard}>
              <View style={styles.itemTop}>
                <Text style={styles.itemNumber}>{index + 1}</Text>
                <View style={styles.flexOne}>
                  <Text style={styles.itemName}>{drill?.name ?? 'Removed entry'}</Text>
                  {drill ? <Text style={styles.muted}>{sectionOf[drill.collection]}{drill.rounds && !isSkill(drill) ? ` · ${drill.rounds} rounds a run` : ''}</Text> : null}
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
                {drill?.rounds && !isSkill(drill) ? <Text style={styles.muted}>{drill.rounds * item.iterations} rounds</Text> : null}
              </View>
            </Card>
          );
        })}
        <SecondaryButton label="Add entries" onPress={() => setPicking(true)} />
        {items.length ? <Text style={styles.totalLine}>Total: {countLabel(items.map((item) => ({ drill: drillMap.get(item.drillId), count: item.iterations })))}{(() => {
          const rounds = items.reduce((sum, item) => { const drill = drillMap.get(item.drillId); return sum + (drill && !isSkill(drill) ? drill.rounds * item.iterations : 0); }, 0);
          const skills = items.some((item) => isSkill(drillMap.get(item.drillId)));
          return rounds ? ` · about ${rounds} rounds${skills ? ' plus Skills' : ''}` : '';
        })()}</Text> : null}
        <PrimaryButton disabled={!items.length} label="Save plan" onPress={() => onSave({ ...plan, name: name.trim(), items, updatedAt: new Date().toISOString() })} />
      </View>
      {picking ? <EntryPicker drills={drills} onClose={() => setPicking(false)} onAdd={(drill) => setItems((current) => [...current, { drillId: drill.id, iterations: defaultIterations(drill) }])} chosen={items.map((item) => item.drillId)} /> : null}
    </SheetPage>
  );
}

// Choose entries from every section; tapping one adds it to the end of the plan (it can be added more than once).
function EntryPicker({ drills, chosen, onAdd, onClose }: { drills: Drill[]; chosen: string[]; onAdd: (drill: Drill) => void; onClose: () => void }) {
  const [section, setSection] = useState<(typeof sections)[number]>('All');
  const [query, setQuery] = useState('');
  const visible = drills.filter((drill) => (section === 'All' || sectionOf[drill.collection] === section)
    && (!query.trim() || `${drill.name} ${drill.stageNumber ?? ''}`.toLowerCase().includes(query.trim().toLowerCase())));
  return (
    <SheetPage eyebrow="Range plan" title="Add entries" onClose={onClose}>
      <View style={styles.sheetBody}>
        <TextInput placeholder="Search by name or classifier number" placeholderTextColor={colors.muted} style={styles.search} value={query} onChangeText={setQuery} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillRow}>
          {sections.map((item) => <Pressable key={item} onPress={() => setSection(item)}><Pill active={section === item}>{item}</Pill></Pressable>)}
        </ScrollView>
        <Text style={styles.muted}>Tap an entry to add it to the end of the plan.</Text>
        {visible.map((drill) => {
          const count = chosen.filter((id) => id === drill.id).length;
          return (
            <Pressable key={drill.id} onPress={() => onAdd(drill)} style={({ pressed }) => [styles.pickRow, pressed && styles.pressed]}>
              <View style={styles.flexOne}>
                <Text style={styles.itemName}>{drill.stageNumber ? `${drill.stageNumber} · ` : ''}{drill.name}</Text>
                <Text style={styles.muted}>{sectionOf[drill.collection]} · {drill.scoring}{drill.rounds ? ` · ${drill.rounds} rounds` : ''}</Text>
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

// At the range: the plan's entries in order with each one's runs logged; the next one is marked. Each entry opens its own page.
function RangeDay({ run, drills, sessions, onOpenDrill, onFinish, onBack }: { run: PlanRun; drills: Map<string, Drill>; sessions: TrainingSession[]; onOpenDrill: (drill: Drill) => void; onFinish: () => void; onBack: () => void }) {
  const rows = resultsByItem(run, sessions);
  const nextIndex = rows.findIndex((row) => row.results.length < row.item.iterations);
  const done = rows.reduce((sum, row) => sum + row.results.length, 0);
  const total = rows.reduce((sum, row) => sum + row.item.iterations, 0);
  return (
    <ScrollView contentContainerStyle={styles.screen} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <Pressable accessibilityLabel="Back" onPress={onBack} style={styles.backButton}><Ionicons color={colors.text} name="chevron-back" size={24} /></Pressable>
        <View style={styles.flexOne}>
          <Eyebrow>Range day · {dateLabel(run.startedAt)}</Eyebrow>
          <Text style={styles.pageTitle}>{run.planName || 'Range plan'}</Text>
        </View>
      </View>
      <View style={styles.progressTrack}><View style={[styles.progressBar, { width: `${total ? (done / total) * 100 : 0}%` }]} /></View>
      <Text style={styles.muted}>{done} of {total} logged. Open an entry, shoot it, and save each result as usual: it counts here.</Text>
      {rows.map(({ item, results }, index) => {
        const drill = drills.get(item.drillId);
        const complete = results.length >= item.iterations;
        const isNext = index === nextIndex;
        return (
          <Card key={`${item.drillId}-${index}`} style={[styles.dayCard, isNext && styles.nextCard, complete && styles.doneCard]}>
            <View style={styles.itemTop}>
              <Text style={[styles.itemNumber, complete && styles.doneNumber]}>{complete ? '✓' : index + 1}</Text>
              <View style={styles.flexOne}>
                <Text style={styles.itemName}>{drill?.name ?? 'Removed entry'}</Text>
                <Text style={styles.muted}>{capital(unitOf(drill, 1))} {Math.min(results.length + (complete ? 0 : 1), item.iterations)} of {item.iterations}{drill ? ` · ${sectionOf[drill.collection]}` : ''}</Text>
              </View>
              {isNext ? <Text style={styles.nextTag}>Next</Text> : null}
            </View>
            <View style={styles.dots}>
              {Array.from({ length: item.iterations }, (_, i) => <View key={i} style={[styles.dot, i < results.length && styles.dotDone]} />)}
            </View>
            {results.length && drill ? <Text style={styles.resultLine}>{results.map((result) => formatMetric(result, drill)).join('  ·  ')}</Text> : null}
            {drill ? (isNext ? <PrimaryButton label={results.length ? `Open for ${unitOf(drill, 1)} ${results.length + 1}` : 'Open'} onPress={() => onOpenDrill(drill)} /> : <SecondaryButton label={complete ? `Open (extra ${unitOf(drill, 2)} count too)` : 'Open'} onPress={() => onOpenDrill(drill)} />) : null}
          </Card>
        );
      })}
      <PrimaryButton label={nextIndex === -1 ? 'Finish and get coaching' : 'Finish early and get coaching'} onPress={() => (nextIndex === -1 ? onFinish() : confirmThen('Finish the range day?', `Not logged yet: ${countLabel(rows.map(({ item, results }) => ({ drill: drills.get(item.drillId), count: Math.max(0, item.iterations - results.length) })), ' and ')}. The coaching uses what you saved.`, 'Finish', onFinish))} />
    </ScrollView>
  );
}

// After the range day: the results, what they show, and the dry-fire homework for before the next one.
export function RangeDayCoaching({ run, drills, sessions, onBack }: { run: PlanRun; drills: Map<string, Drill>; sessions: TrainingSession[]; onBack: () => void }) {
  const [hand, setHand] = useState<ShootingHand>('Right');
  useEffect(() => { loadClassifierHhf().then((store) => { if (store.shootingHand) setHand(store.shootingHand); }); }, []);
  const { findings, homework, resultCount } = coachRangeDay(run, sessions, drills, hand);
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
              <Text style={styles.muted}>{results.length ? results.map((result) => (drill ? formatMetric(result, drill) : '')).join('  ·  ') : 'Not shot'}{results.length < item.iterations ? `  (${results.length} of ${item.iterations} ${unitOf(drill, item.iterations)})` : ''}</Text>
            </View>
          );
        })}
      </Card>

      <SectionTitle title="What the results show" />
      {!resultCount ? <Card><Text style={styles.emptyText}>No results were saved during this range day, so there is nothing to coach yet.</Text></Card> : null}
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
      {resultCount && !findings.length ? <Card><Text style={styles.body}>No clear trend yet. Log a few more runs of the same entries (3 or more per range day) so patterns can show.</Text></Card> : null}

      {resultCount ? (
        <>
          <SectionTitle title="Dry-fire homework" />
          <Text style={styles.muted}>Before your next range day, work on these at home.</Text>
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
          <Text style={styles.muted}>Patterns are clues, not proof. If something keeps showing up, a coach watching you shoot will see the cause fastest.</Text>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { gap: 12, paddingBottom: 32, paddingHorizontal: 18, paddingTop: 24 },
  headerRow: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  backButton: { alignItems: 'center', backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 18, borderWidth: 1, height: 36, justifyContent: 'center', width: 36 },
  pageTitle: { color: colors.text, fontSize: 29, fontWeight: '900', letterSpacing: -0.8, marginTop: 5 },
  intro: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  muted: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  flexOne: { flex: 1 },
  planCard: { gap: 6 },
  planName: { color: colors.text, fontSize: 17, fontWeight: '900' },
  planLine: { color: colors.text, fontSize: 13, lineHeight: 19 },
  linkRow: { flexDirection: 'row', gap: 18, justifyContent: 'center', marginTop: 4 },
  link: { color: colors.accent, fontSize: 13, fontWeight: '800' },
  pastCard: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  sheetBody: { gap: 12 },
  emptyText: { color: colors.muted, fontSize: 13, lineHeight: 19, textAlign: 'center' },
  itemCard: { gap: 10 },
  itemTop: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  itemNumber: { backgroundColor: colors.accentSoft, borderRadius: 13, color: colors.accent, fontSize: 13, fontWeight: '900', height: 26, lineHeight: 26, textAlign: 'center', width: 26 },
  itemName: { color: colors.text, fontSize: 14, fontWeight: '800', lineHeight: 19 },
  orderButtons: { flexDirection: 'row', gap: 6 },
  iconButton: { alignItems: 'center', backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 10, borderWidth: 1, height: 34, justifyContent: 'center', width: 34 },
  disabled: { opacity: 0.35 },
  stepperRow: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  stepperLabel: { color: colors.muted, fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  stepButton: { alignItems: 'center', backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 10, borderWidth: 1, height: 36, justifyContent: 'center', width: 40 },
  stepValue: { color: colors.text, fontSize: 18, fontWeight: '900', minWidth: 24, textAlign: 'center' },
  totalLine: { color: colors.text, fontSize: 13, fontWeight: '800', textAlign: 'center' },
  search: { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 12, borderWidth: 1, color: colors.text, fontSize: 15, minHeight: 46, paddingHorizontal: 14 },
  pillRow: { gap: 8 },
  pickRow: { alignItems: 'center', backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 12, borderWidth: 1, flexDirection: 'row', gap: 10, minHeight: 56, paddingHorizontal: 14, paddingVertical: 10 },
  pressed: { opacity: 0.7 },
  addedTag: { color: colors.accent, fontSize: 12, fontWeight: '900' },
  progressTrack: { backgroundColor: colors.surfaceRaised, borderRadius: 4, height: 8, overflow: 'hidden' },
  progressBar: { backgroundColor: colors.accent, height: 8 },
  dayCard: { gap: 10 },
  nextCard: { borderColor: colors.accent, borderWidth: 1.5 },
  doneCard: { opacity: 0.75 },
  doneNumber: { backgroundColor: colors.success, color: colors.background },
  nextTag: { backgroundColor: colors.accent, borderRadius: 8, color: colors.background, fontSize: 11, fontWeight: '900', overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 3, textTransform: 'uppercase' },
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  dot: { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 6, borderWidth: 1, height: 12, width: 12 },
  dotDone: { backgroundColor: colors.accent, borderColor: colors.accent },
  resultLine: { color: colors.text, fontSize: 13, fontWeight: '700' },
  block: { gap: 6 },
  resultRow: { gap: 2, paddingVertical: 4 },
  workCard: { borderLeftColor: colors.accent, borderLeftWidth: 3 },
  goodCard: { borderLeftColor: colors.success, borderLeftWidth: 3 },
  findingTitle: { color: colors.accent, fontSize: 14, fontWeight: '900' },
  findingTitleGood: { color: colors.success, fontSize: 14, fontWeight: '900' },
  body: { color: colors.text, fontSize: 13, lineHeight: 19 },
  homeworkTitle: { color: colors.text, fontSize: 16, fontWeight: '900' },
  because: { color: colors.accent, fontSize: 12, fontWeight: '700', lineHeight: 17 },
  dose: { color: colors.muted, fontSize: 12, fontStyle: 'italic', lineHeight: 17 },
  safety: { color: colors.danger, fontSize: 12, lineHeight: 17 },
});
