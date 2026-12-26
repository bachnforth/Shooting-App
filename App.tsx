import { Ionicons } from '@expo/vector-icons';
import { Asset } from 'expo-asset';
import * as Sharing from 'expo-sharing';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { DocumentViewerHost, showDocument } from './src/components/DocumentViewer';
import { alikeRuns, bestsByDivision, formatMetric, formatShortDate, hitFactor, netPoints, personalBest, resultKind, sessionDistance, sessionMetric, skillReading } from './src/analytics';
import { Card, confirmThen, Dropdown, Eyebrow, Field, notice, Pill, PrimaryButton, SecondaryButton, SectionTitle, SheetPage } from './src/components/Ui';
import { ScoringCard, ScoringTextCard, SetupNotesCard } from './src/components/ClassifierInfo';
import { HitPatternTrend, TargetPhotoField } from './src/components/HitPatterns';
import { ShotTimesTrend, StartTimesDrop } from './src/components/ShotTimes';
import { useTyping } from './src/components/NumberPad';
import { watchPhoneKeyboard } from './src/components/keyboardRoom';
import { hasSkillSession, hydrateSkillDrafts, sessionButtonLabel, SkillFaultTrend, SkillSessionModal, WatchForSection } from './src/components/SkillSession';
import { isNoteDrill, isNotesSession, isUnlogged, isUnscored, readsOwnHits, rescored, sessionNotes, skillSessionConfigs, skillSessionRounds } from './src/data/skillSessions';
import { startText, startTimes } from './src/data/shotTimes';
import { ProgressTrend } from './src/components/ProgressTrend';
import { hasSetupDiagram, SetupDiagram, setupDiagramTitle } from './src/components/SetupDiagram';
import { clearScorecard, discardRun, hasUnsavedRun, UnsavedRunNote, hydrateScorecardDrafts, enteredStrings, FiftyRoundWorksheet, prefillScorecard, userNotes, loadoutForLevel, hasCustomScorecard, hasPointsDownScorecard, parTimeUnit, ScoreFocus, scoreGroupsFor, InlineFiftyRoundWorksheet, InlineParTimeWorksheet, InlinePointsDownWorksheet, SavedNote, stringsAsNow } from './src/components/FiftyRoundWorksheet';
import { CompactMagazineLoadout, MagazineLoadout } from './src/components/MagazineLoadout';
import { classifiers } from './src/data/classifiers';
import { importedDrills } from './src/data/importedDrills';
import { practicalShootingStandards } from './src/data/practicalShootingStandards';
import { hitFactorStandards, parTimeStandards, savedStrings, stringRank } from './src/data/parTimeStandards';
import { patternIn } from './src/data/hitGroups';
import { hitLabels } from './src/data/hitPatterns';
import { RangePlans } from './src/components/RangePlans';
import { entryGroups, miniStageDrills, skillBookPages, skillBuilderDrills } from './src/data/skillBuilderDrills';
import { classifierResources } from './src/data/classifierResources';
import { trainingResources } from './src/data/resources';
import { hideLoadingScreen } from './src/loadingScreen';
import { keepEntrySetup, loadCustomDrills, loadEntrySetup, loadSessions, saveCustomDrills, saveSessions, loadPlanRuns, loadPlans, savePlanRuns, savePlans } from './src/storage';
import { colors } from './src/theme';
import { Drill, DrillCategory, NewSession, SkillArea, skillAreaOrder, TargetFormat, TrainingResource, TrainingSession, PlanRun, RangePlan } from './src/types';

type Tab = 'Home' | 'Train' | 'Resources' | 'History';
type TrainingSection = 'Drills' | 'Standards' | 'Assessments' | 'Skills' | 'Classifiers' | 'Range plans';
const categories: Array<'All' | DrillCategory> = ['All', 'Accuracy', 'Speed', 'Draw', 'Reload', 'Movement', 'Dry Fire'];
const skillAreas: Array<'All' | SkillArea> = ['All', ...skillAreaOrder];
const targetFormats: Array<'All targets' | TargetFormat> = ['All targets', 'Printable 8.5×11', 'USPSA/IPSC', 'IDPA'];
const classifierTargetTypes = ['All targets', 'Paper only', 'Includes steel'] as const;
const classifierMovementTypes = ['All movement', 'Dynamic', 'Static'] as const;
const classifierGroupings = ['Series', 'Movement', 'Target count'] as const;
const interactiveTrexAssessments = [
  // the book's ten standard drills (user, 2026-12-06: "let's use HF scoring")
  ...practicalShootingStandards.map((drill) => drill.id),
  // cold starts scored string by string against par times (user, 2026-12-08), on the standards' par-time scorecard
  'imported-manzano-cold-standards',
  'imported-aht-man-card',
  // skill builders use the shared hit-factor scorecard (user, 2026-11-25)
  'skill-accelerator',
  'skill-mxad',
  'skill-track-a-zone',
  'imported-xa-cqb',
  'uspsa-classifier-03-03',
  'uspsa-classifier-03-05',
  'uspsa-classifier-03-07',
  'uspsa-classifier-03-08',
  'uspsa-classifier-03-18',
  'uspsa-classifier-06-03',
  'uspsa-classifier-06-04',
  'uspsa-classifier-06-05',
  'uspsa-classifier-06-10',
  'uspsa-classifier-08-02',
  'uspsa-classifier-08-03',
  'uspsa-classifier-09-10',
  'uspsa-classifier-13-02',
  'uspsa-classifier-13-05',
  'uspsa-classifier-13-06',
  'uspsa-classifier-18-03',
  'uspsa-classifier-18-05',
  'uspsa-classifier-18-07',
  'uspsa-classifier-18-08',
  'uspsa-classifier-18-09',
  'uspsa-classifier-19-01',
  'uspsa-classifier-19-02',
  'uspsa-classifier-19-04',
  'uspsa-classifier-20-01',
  'uspsa-classifier-20-02',
  'uspsa-classifier-20-03',
  'uspsa-classifier-21-01',
  'uspsa-classifier-22-01',
  'uspsa-classifier-22-02',
  'uspsa-classifier-22-04',
  'uspsa-classifier-22-06',
  'uspsa-classifier-22-07',
  'uspsa-classifier-23-01',
  'uspsa-classifier-23-02',
  'uspsa-classifier-24-01',
  'uspsa-classifier-24-02',
  'uspsa-classifier-24-04',
  'uspsa-classifier-24-06',
  'uspsa-classifier-24-08',
  'uspsa-classifier-24-09',
  'uspsa-classifier-99-10',
  'uspsa-classifier-99-08',
  'uspsa-classifier-99-11',
  'uspsa-classifier-99-12',
  'uspsa-classifier-99-13',
  'uspsa-classifier-99-19',
  'uspsa-classifier-99-28',
  'uspsa-classifier-99-42',
  'uspsa-classifier-99-46',
  'uspsa-classifier-99-53',
  'uspsa-classifier-99-57',
  'uspsa-classifier-99-62',
  'uspsa-classifier-03-09',
  'uspsa-classifier-13-04',
  'uspsa-classifier-25-02',
  'uspsa-classifier-25-03',
  'uspsa-classifier-25-04',
  'uspsa-classifier-25-08',
  'uspsa-classifier-25-01',
  'uspsa-classifier-25-05',
  'uspsa-classifier-25-06',
  'uspsa-classifier-25-07',
  'uspsa-classifier-25-09',
  'imported-ap-standards',
  'imported-j3-standard',
  'imported-p1t-elite',
  'imported-raven-wing',
  'imported-norstar-tier-one',
  'imported-candle-challenge',
  'imported-ibx-standard',
  'imported-wilson-5x5',
  'imported-gateway-standards',
  'imported-spectrain-billy',
  'imported-msp-black-belt',
  'imported-xa-bill-drill-run-down',
  'imported-velox-pistol-standards',
  'imported-pstg-k-standards',
  'imported-trex-50-pistol',
  'imported-trex-50-carbine',
  'imported-trex-carry-pistol',
  'imported-trex-close-quarters-rifle',
  'imported-trex-scrambler',
  'imported-trex-secondary-pistol',
  'imported-trex-intermediate-carbine',
];
// the entries scored on the shared hit-factor scorecard: the list above, and your own hit-factor and points drills (review item 4)
const usesSharedScorecard = (drill: Drill) => interactiveTrexAssessments.includes(drill.id) || hasCustomScorecard(drill);

// Your own hit-factor and points drills are laid out as the book's drills are (review item 4, user 2026-12-13): the course of fire as
// one string, a magazine of the drill's rounds and the folded Scoring card, so the drill page and Score a run match theirs.
function scoredCustomDrill(drill: Drill): Drill {
  if (!hasCustomScorecard(drill)) return drill;
  const scoring = drill.scoring === 'Points' ? '• Points: total points from the scored hits; time is optional' : '• Hit factor: total points divided by raw time';
  return {
    ...drill,
    courseOfFire: `String 1:\n${drill.courseOfFire.replace(/\n\s*\n/g, '\n')}\n\nScoring: FORMAT\n${scoring}`,
    loadout: [{ title: 'Course loadout', magazines: [{ label: 'Magazine', rounds: drill.rounds }] }],
  };
}

export default function App() {
  const [tab, setTab] = useState<Tab>('Home');
  // the bottom buttons go to a tab's top page (user, 2026-12-08: "if I'm in train -> drills -> cold starts and i select 'train' at the
  // bottom, i want to be routed back to the top level train page"); every press gives the tab a new key, so it opens fresh
  const [visit, setVisit] = useState(0);
  const goTo = (next: Tab) => { setTab(next); setVisit((count) => count + 1); };
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [customDrills, setCustomDrills] = useState<Drill[]>([]);
  const [selectedDrill, setSelectedDrill] = useState<Drill>();
  const [loggingDrill, setLoggingDrill] = useState<Drill>();
  const [creatingDrill, setCreatingDrill] = useState(false);
  // your own drill open in the Create a drill form to change it (review item 4)
  const [changingDrill, setChangingDrill] = useState<Drill>();
  const [ready, setReady] = useState(false);
  // range plans and range days (user, 2026-11-30); the range day without a finish time is the one in progress
  const [plans, setPlans] = useState<RangePlan[]>([]);
  const [planRuns, setPlanRuns] = useState<PlanRun[]>([]);
  const activeRun = planRuns.find((run) => !run.finishedAt);

  const drills = useMemo(() => [...importedDrills, ...practicalShootingStandards, ...miniStageDrills, ...skillBuilderDrills, ...classifiers, ...customDrills.map(scoredCustomDrill)], [customDrills]);
  const drillMap = useMemo(() => new Map(drills.map((drill) => [drill.id, drill])), [drills]);
  // a result whose entry was taken out of the app (Box Start, 2026-12-25) stays on the phone but shows and counts nowhere, as a deleted
  // drill's results do
  const shownSessions = useMemo(() => sessions.filter((session) => drillMap.has(session.drillId)), [sessions, drillMap]);

  useEffect(() => {
    // work not yet saved comes back first (first-time user review item 2): half-scored runs and Skills sessions in progress
    Promise.all([loadSessions(), loadCustomDrills(), loadPlans(), loadPlanRuns(), hydrateScorecardDrafts(), hydrateSkillDrafts()]).then(([savedSessions, savedDrills, savedPlans, savedRuns]) => {
      setSessions(savedSessions.map(rescored).map(stringsAsNow));
      setCustomDrills(savedDrills);
      setPlans(savedPlans);
      setPlanRuns(savedRuns);
      setReady(true);
    });
  }, []);
  // the web app's loading screen stays until the first page is drawn (user, 2026-12-12: the target loading screen)
  useEffect(() => { if (ready) hideLoadingScreen(); }, [ready]);
  // the phone's keyboard never hides the box being typed in (user, 2026-12-24)
  useEffect(() => watchPhoneKeyboard(), []);

  // app review I5: the result being edited (from History's Edit), its entry open on its own score screen
  const [editing, setEditing] = useState<TrainingSession>();
  const editSessionOf = (session: TrainingSession) => { const drill = drillMap.get(session.drillId); if (!drill) return; setEditing(session); setSelectedDrill(drill); };
  const stopEditing = () => { if (editing) clearScorecard(editing.drillId); setEditing(undefined); };
  const addSession = async (input: NewSession) => {
    if (editing && editing.drillId === input.drillId) {
      // Save replaces the edited result: same id, date and range day; hits tapped before stay unless new ones were tapped
      const replaced: TrainingSession = { ...input, id: editing.id, completedAt: editing.completedAt, ...(editing.planRunId ? { planRunId: editing.planRunId } : {}),
        ...(input.tapHits ? {} : editing.tapHits ? { tapHits: editing.tapHits, ...(editing.hitPattern ? { hitPattern: editing.hitPattern } : {}) } : {}) };
      const next = sessions.map((item) => (item.id === editing.id ? replaced : item));
      setSessions(next);
      await saveSessions(next);
      stopEditing();
      setLoggingDrill(undefined);
      return;
    }
    const next: TrainingSession[] = [
      // a result saved during a range day, for an entry of its plan, counts toward that day
      { ...input, ...(activeRun?.items.some((item) => item.drillId === input.drillId) ? { planRunId: activeRun.id } : {}), id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, completedAt: new Date().toISOString() },
      ...sessions,
    ];
    setSessions(next);
    await saveSessions(next);
    setLoggingDrill(undefined);
  };

  // a new drill, or your changes to one (Edit); either way its page opens
  const addDrill = async (drill: Drill) => {
    const next = customDrills.some((item) => item.id === drill.id) ? customDrills.map((item) => (item.id === drill.id ? drill : item)) : [...customDrills, drill];
    setCustomDrills(next);
    await saveCustomDrills(next);
    if (changingDrill) clearScorecard(drill.id);
    setCreatingDrill(false);
    setChangingDrill(undefined);
    setSelectedDrill(scoredCustomDrill(drill));
  };
  // Edit, Duplicate and Delete on your own drills, copied from your range plans' links (review item 4, user 2026-12-13)
  const storedDrill = (drill: Drill) => customDrills.find((item) => item.id === drill.id) ?? drill;
  const changeDrill = (drill: Drill) => { setSelectedDrill(undefined); setChangingDrill(storedDrill(drill)); };
  const duplicateDrill = (drill: Drill) => addDrill({ ...storedDrill(drill), id: `custom-${Date.now()}`, name: `${drill.name} (copy)` });
  // a deleted drill's results go with it, as nothing could list them; the warning says how many
  const deleteDrill = (drill: Drill) => {
    const results = sessions.filter((session) => session.drillId === drill.id).length;
    confirmThen('Delete drill?', results ? `This removes the drill and its ${results} saved ${results === 1 ? 'result' : 'results'} from your history and progress charts.` : 'This removes the drill.', 'Delete', async () => {
      const nextDrills = customDrills.filter((item) => item.id !== drill.id);
      const nextSessions = sessions.filter((session) => session.drillId !== drill.id);
      setCustomDrills(nextDrills); setSessions(nextSessions); setSelectedDrill(undefined); clearScorecard(drill.id);
      await saveCustomDrills(nextDrills); await saveSessions(nextSessions);
    });
  };

  const updatePlans = (next: RangePlan[]) => { setPlans(next); savePlans(next); };
  const updateRuns = (next: PlanRun[]) => { setPlanRuns(next); savePlanRuns(next); };
  const startRun = (plan: RangePlan) => updateRuns([...planRuns, { id: `run-${Date.now()}`, planId: plan.id, planName: plan.name, items: plan.items, startedAt: new Date().toISOString(), ...(plan.setup?.rounds !== undefined ? { rounds: plan.setup.rounds } : {}) }]);
  const finishRun = (run: PlanRun) => updateRuns(planRuns.map((item) => (item.id === run.id ? { ...item, finishedAt: new Date().toISOString() } : item)));

  // a Delete button on every History result (user, 2026-12-07: remove a test result); the confirm works on the web too
  const deleteSession = (session: TrainingSession) => {
    confirmThen('Delete result?', 'This removes the result from your history and progress charts.', 'Delete', async () => {
      const next = sessions.filter((item) => item.id !== session.id);
      setSessions(next);
      await saveSessions(next);
    });
  };

  return (
    // the bottom bar's colour runs down to the screen's bottom edge, under the iPhone's swipe-up line, like Apple's own apps: the
    // page drops its bottom padding and the bar takes it as its own (iPhone check P1, user 2026-12-13: "Yes")
    <SafeAreaView style={[styles.safeArea, Platform.OS === 'web' && ready && tab !== 'Home' && styles.safeAreaWebTabs]}>
      <StatusBar style="light" />
      {Platform.OS === 'web' ? <DocumentViewerHost /> : null}
      {!ready ? (
        <View style={styles.loading}>
          <Ionicons color={colors.accent} name="locate-outline" size={34} />
          <Text style={styles.loadingText}>Preparing your training log…</Text>
        </View>
      ) : (
        <>
          <View style={styles.appShell}>
            {tab === 'Home' ? (
              <HomeHub onNavigate={goTo} />
            ) : null}
            {tab === 'Train' ? (
              <TrainHub
                key={visit}
                drills={drills}
                sessions={shownSessions}
                plans={plans}
                planRuns={planRuns}
                activeRun={activeRun}
                onSavePlans={updatePlans}
                onStartRun={startRun}
                onFinishRun={finishRun}
                onOpen={setSelectedDrill}
                onCreate={() => setCreatingDrill(true)}
              />
            ) : null}
            {tab === 'History' ? (
              <History key={visit} drills={drillMap} sessions={shownSessions} onDelete={deleteSession} onEdit={editSessionOf} onBrowse={() => goTo('Train')} onOpen={setSelectedDrill} />
            ) : null}
            {tab === 'Resources' ? <ResourceLibrary key={visit} resources={trainingResources} drills={drills} /> : null}
          </View>
          {tab !== 'Home' ? <TabBar active={tab} onChange={goTo} /> : null}
        </>
      )}

      <DrillDetail
        drill={selectedDrill}
        sessions={shownSessions}
        rangeNote={(() => {
          if (!activeRun || !selectedDrill || isUnlogged(selectedDrill.id)) return undefined;
          const planned = activeRun.items.filter((item) => item.drillId === selectedDrill.id).reduce((sum, item) => sum + item.iterations, 0);
          if (!planned) return undefined;
          const logged = sessions.filter((session) => session.planRunId === activeRun.id && session.drillId === selectedDrill.id).length;
          // a Skills entry is counted in sessions (user, 2026-12-05)
          const [one, many] = selectedDrill.collection === 'Skill Builder' ? ['session', 'sessions'] : ['run', 'runs'];
          return logged >= planned ? `Range day: all ${planned} ${planned === 1 ? one : many} logged. Extras count too.` : `Range day: ${one} ${logged + 1} of ${planned}.`;
        })()}
        onSave={addSession}
        onEditDrill={changeDrill}
        onDuplicateDrill={duplicateDrill}
        onDeleteDrill={deleteDrill}
        editSession={editing}
        onClose={() => { setSelectedDrill(undefined); stopEditing(); }}
        onLog={(drill) => {
          setSelectedDrill(undefined);
          setLoggingDrill(drill);
        }}
      />
      {loggingDrill && usesSharedScorecard(loggingDrill) ? (
        <FiftyRoundWorksheet drill={loggingDrill} onClose={() => setLoggingDrill(undefined)} onSave={addSession} />
      ) : (
        <LogResultModal drill={loggingDrill} editSession={editing} onClose={() => { setLoggingDrill(undefined); stopEditing(); }} onSave={addSession} />
      )}
      <CreateDrillModal visible={creatingDrill || Boolean(changingDrill)} editDrill={changingDrill} onSave={addDrill}
        onClose={() => { if (changingDrill) setSelectedDrill(scoredCustomDrill(changingDrill)); setCreatingDrill(false); setChangingDrill(undefined); }} />
    </SafeAreaView>
  );
}

// a result against the average of the last 5 earlier runs of the same entry: 'up' is better (a lower time, a higher score); none on
// pass/fail or notes drills, a session that only counted its reps, or a first run (app review I1); a Skills session only against ones that
// count the same thing
function trendArrow(sessions: TrainingSession[], session: TrainingSession, drill: Drill): 'up' | 'down' | undefined {
  if (resultKind(drill) === 'Pass/Fail' || isNoteDrill(drill.id) || isNotesSession(session) || skillReading(session, drill) === 'reps') return undefined;
  const earlier = sessions.filter((other) => other.drillId === session.drillId && !isNotesSession(other) && skillReading(other, drill) === skillReading(session, drill) && other.completedAt < session.completedAt).slice(0, 5);
  if (!earlier.length) return undefined;
  const avg = earlier.reduce((sum, other) => sum + sessionMetric(other, drill), 0) / earlier.length;
  const now = sessionMetric(session, drill);
  if (!avg || now === avg) return undefined;
  return (drill.scoring === 'Time' ? now < avg : now > avg) ? 'up' : 'down';
}

// one result as a line: the entry's tile, name, a second line, the result and its trend arrow (History and Home)
function ResultLine({ drill, session, detail, arrow, onPress, label }: { drill: Drill; session: TrainingSession; detail: string; arrow?: 'up' | 'down'; onPress: () => void; label: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.historyRow}>
      <EntryTile drill={drill} />
      <View style={styles.flexOne}>
        <Text numberOfLines={1} style={styles.cardTitle}>{drill.name}</Text>
        <Text style={styles.resultDate}>{detail}</Text>
      </View>
      <Text style={styles.historyMetric}>{formatMetric(session, drill)}</Text>
      {arrow ? <Ionicons accessibilityLabel={arrow === 'up' ? 'better than your last 5' : 'below your last 5'} color={arrow === 'up' ? colors.success : colors.danger} name={arrow === 'up' ? 'arrow-up' : 'arrow-down'} size={15} /> : <View style={{ width: 15 }} />}
    </Pressable>
  );
}

function HomeHub({ onNavigate }: { onNavigate: (tab: Tab) => void }) {
  const destinations: Array<{ tab: Exclude<Tab, 'Home'>; icon: keyof typeof Ionicons.glyphMap; description: string }> = [
    { tab: 'Train', icon: 'locate-outline', description: 'Range plans, skills, drills, assessments, standards, classifiers.' }, // user, 2026-12-05: the Train page's order
    { tab: 'History', icon: 'stats-chart-outline', description: 'Saved results and progress.' }, // app review I2 (user, 2026-12-12): Train, History, then Resources
    { tab: 'Resources', icon: 'folder-open-outline', description: 'Targets, scorecards and source files.' },
  ];

  return (
    <ScrollView contentContainerStyle={styles.homeHubContent} showsVerticalScrollIndicator={false}>
      <View style={styles.homeHubInner}>
        <View style={styles.homeMark}>
          <Ionicons color={colors.background} name="locate" size={31} />
        </View>
        <Eyebrow>Marksmanship training</Eyebrow>
        <Text style={styles.pageTitle}>Chuting Depot</Text>
        {(
          <View style={styles.homeGrid}>
            {destinations.map((destination) => (
              <Pressable
                key={destination.tab}
                onPress={() => onNavigate(destination.tab)}
                style={({ pressed }) => [styles.homeDestinationPressable, pressed && styles.homeDestinationPressed]}
              >
                <Card style={styles.homeDestinationCard}>
                  <View style={styles.homeDestinationIcon}>
                    <Ionicons color={colors.accent} name={destination.icon} size={25} />
                  </View>
                  <Text style={styles.homeDestinationTitle}>{destination.tab}</Text>
                  <Text style={styles.homeDestinationText}>{destination.description}</Text>
                  <Ionicons color={colors.muted} name="arrow-forward" size={17} style={styles.homeDestinationArrow} />
                </Card>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function TrainHub({
  drills,
  sessions,
  plans,
  planRuns,
  activeRun,
  onSavePlans,
  onStartRun,
  onFinishRun,
  onOpen,
  onCreate,
}: {
  drills: Drill[];
  sessions: TrainingSession[];
  plans: RangePlan[];
  planRuns: PlanRun[];
  activeRun?: PlanRun;
  onSavePlans: (plans: RangePlan[]) => void;
  onStartRun: (plan: RangePlan) => void;
  onFinishRun: (run: PlanRun) => void;
  onOpen: (drill: Drill) => void;
  onCreate: () => void;
}) {
  const [section, setSection] = useState<TrainingSection>();
  // app review I6: one search above the tiles for every Train entry, by name, stage number or source (as the Resource library's search)
  const [search, setSearch] = useState('');
  const query = squash(search);
  // Train page order (user, 2026-12-05): Range plans (its own card above), Skills, Drills, Assessments, Standards, Classifiers
  const sections: Array<{ name: TrainingSection; collection: Drill['collection']; icon: keyof typeof Ionicons.glyphMap; description: string }> = [
    { name: 'Skills', collection: 'Skill Builder', icon: 'school-outline', description: 'Vision, movement, recoil, transitions, stage skills.' },
    { name: 'Drills', collection: 'Drill', icon: 'flash-outline', description: 'Printable targets, cold starts, hit-factor drills.' },
    { name: 'Assessments', collection: 'Assessment', icon: 'clipboard-outline', description: 'Long courses that test overall skill.' },
    { name: 'Standards', collection: 'Standard', icon: 'ribbon-outline', description: 'Repeatable tests with set standards.' },
    { name: 'Classifiers', collection: 'Classifier', icon: 'list-outline', description: 'Official USPSA classifier stages.' },
  ];

  if (section === 'Range plans') {
    return (
      <RangePlans drills={drills} sessions={sessions} plans={plans} runs={planRuns} activeRun={activeRun} onSavePlans={onSavePlans}
        onStart={onStartRun} onFinish={onFinishRun} onOpenDrill={onOpen} onBack={() => setSection(undefined)} />
    );
  }
  if (section) {
    const selected = sections.find((item) => item.name === section)!;
    const isSkills = section === 'Skills';
    if (section === 'Classifiers') {
      return (
        <ClassifierLibrary
          drills={drills.filter((drill) => drill.collection === 'Classifier')}
          sessions={sessions}
          onOpen={onOpen}
          onBack={() => setSection(undefined)}
        />
      );
    }
    return (
      <DrillLibrary
        drills={trainOrder(drills.filter((drill) => drill.collection === selected.collection))}
        eyebrow="Train"
        // every section page is titled as its Train tile (user, 2026-12-05: Skills, was "Skill Builders")
        title={section}
        sessions={sessions}
        onOpen={onOpen}
        onCreate={section === 'Drills' ? onCreate : undefined}
        onBack={() => setSection(undefined)}
        // Only Skills keep a focus filter (user, 2026-11-26: every drill trains speed and accuracy, so those are no search criteria)
        filters={isSkills ? skillAreas : undefined}
        filterValue={isSkills ? (drill) => drill.skillArea ?? drill.category : undefined}
        typeFilter={!isSkills}
        groupBy={section === 'Drills' ? drillGroup : undefined}
        // Skills sit under one heading per training focus (user, 2026-12-16: option 1, focus then source)
        headingBy={isSkills ? skillHeading : undefined}
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.screenContent} showsVerticalScrollIndicator={false}>
      <Eyebrow>Choose what to train</Eyebrow>
      <Text style={styles.pageTitle}>Train</Text>
      <View style={styles.searchWrap}>
        <Field label="Search" placeholder="Name, stage number or source" value={search} onChangeText={setSearch} autoCapitalize="none" autoCorrect={false} />
      </View>
      {query ? (() => {
        const found = sections.map((item) => ({ name: item.name, items: trainOrder(drills).filter((drill) => drill.collection === item.collection
          && (squash(drill.name).includes(query) || squash(drill.stageNumber ?? '').includes(query) || squash(drill.source ?? '').includes(query))) }))
          .filter((group) => group.items.length);
        const total = found.reduce((sum, group) => sum + group.items.length, 0);
        return (
          <>
            <Text style={styles.resultCount}>{total} {total === 1 ? 'entry' : 'entries'}</Text>
            {total === 0 ? <Text style={styles.libraryIntro}>No entries match.</Text> : null}
            {found.map((group) => (
              <View key={group.name}>
                <Text style={styles.groupHeader}>{group.name} · {group.items.length}</Text>
                <View style={styles.cardList}>
                  {group.items.map((drill) => <DrillRow key={drill.id} drill={drill} sessions={sessions} onOpen={onOpen} />)}
                </View>
              </View>
            ))}
          </>
        );
      })() : (
      <View style={styles.trainingSectionGrid}>
        {/* Range plans (user, 2026-11-30): plan the day at home, run it at the range, get coaching and dry-fire homework after */}
        <SectionTile icon="map-outline" title={activeRun ? 'Range day in progress' : 'Range plans'}
          description={activeRun ? `${activeRun.planName || 'Range plan'}: tap to continue.` : 'Plan at home, shoot in order, get coaching.'}
          count={activeRun ? undefined : `${plans.length} ${plans.length === 1 ? 'plan' : 'plans'}`} highlight={Boolean(activeRun)} onPress={() => setSection('Range plans')} />
        {sections.map((item) => {
          const count = drills.filter((drill) => drill.collection === item.collection).length;
          return <SectionTile key={item.name} icon={item.icon} title={item.name} description={item.description} count={`${count} ${count === 1 ? 'entry' : 'entries'}`} onPress={() => setSection(item.name)} />;
        })}
      </View>
      )}
    </ScrollView>
  );
}

function DrillLibrary({
  drills,
  eyebrow,
  title,
  sessions,
  onOpen,
  onCreate,
  onBack,
  filters,
  filterValue = (drill) => drill.category,
  typeFilter = true,
  groupBy,
  headingBy,
}: {
  drills: Drill[];
  eyebrow: string;
  title: string;
  sessions: TrainingSession[];
  onOpen: (drill: Drill) => void;
  onCreate?: () => void;
  onBack?: () => void;
  filters?: readonly string[];
  filterValue?: (drill: Drill) => string;
  // the Type row (Cold starts, HF scoring); Skills has none (user, 2026-12-05: its HF scoring only found drills not built yet)
  typeFilter?: boolean;
  // categories in place of the Target format and Type rows (Drills: printable targets, cold starts, hit-factor drills): the page
  // opens on one tile per category (user, 2026-12-08: "let's add tiles to select the desired category"); a search lists matches
  groupBy?: (drill: Drill) => Category;
  // headings inside the list with no category tiles (Skills: one heading per training focus)
  headingBy?: (drill: Drill) => Category;
}) {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const query = squash(search);
  const [openGroup, setOpenGroup] = useState<string>();
  // a group opened from the middle of a long list (Skills' Special Challenges tile) opens at its top, and Back returns to the tile
  const scrollRef = useRef<ScrollView>(null);
  const scrollY = useRef(0);
  const listY = useRef(0);
  const openTile = (label: string) => { listY.current = scrollY.current; setOpenGroup(label); };
  useEffect(() => {
    const y = openGroup ? 0 : listY.current;
    const timer = setTimeout(() => scrollRef.current?.scrollTo({ y, animated: false }), 0);
    return () => clearTimeout(timer);
  }, [openGroup]);
  const [targetFormat, setTargetFormat] = useState<(typeof targetFormats)[number]>('All targets');
  // Sub-categories inside a section (Drills: cold starts), offered only when the section has them
  const [drillType, setDrillType] = useState<'All' | 'Cold starts' | 'HF scoring'>('All');
  // Type row (user, 2026-11-27): cold starts, and every drill scored by hit factor; offer only the types this section has
  const isType = (drill: Drill, item: 'Cold starts' | 'HF scoring') => item === 'Cold starts' ? drill.drillType === 'Cold Start' : drill.scoring === 'Hit Factor';
  const types = (['Cold starts', 'HF scoring'] as const).filter((item) => drills.some((drill) => isType(drill, item)));
  const hasTypes = !groupBy && typeFilter && types.length > 0;
  // Offer only the target formats this section has; with one format there is nothing to choose (user, 2026-11-26)
  const sectionFormats = groupBy ? [] : targetFormats.filter((format) => format !== 'All targets' && drills.some((drill) => (drill.targetFormat ?? 'Printable 8.5×11') === format));
  // with categories: tiles until one is opened or something is searched; an open category lists only its own entries
  const showTiles = Boolean(groupBy) && !openGroup && !query;
  // an entry's group: its category tile (groupBy), or the tile its section's list shows it under (Drill.group: Special Challenges)
  const groupOf = (drill: Drill) => (groupBy ? groupBy(drill).label : drill.group);
  const visible = drills.filter((drill) =>
    (!openGroup || groupOf(drill) === openGroup)
    && (!query || squash(drill.name).includes(query) || squash(drill.source ?? '').includes(query))
    && (!filters || openGroup || category === 'All' || filterValue(drill) === category)
    && (drillType === 'All' || isType(drill, drillType))
    && (targetFormat === 'All targets' || (drill.targetFormat ?? 'Printable 8.5×11') === targetFormat)
  );
  // with groupBy, the list sits under headings in the order given; without it, one group with no heading
  const headingOf = groupBy ?? headingBy;
  const groups = groupItems(visible, (drill) => (headingOf && !openGroup ? headingOf(drill) : { label: '', order: 0 }));
  const tiles = groupItems(drills, (drill) => groupBy?.(drill) ?? { label: '', order: 0 });

  return (
    <ScrollView ref={scrollRef} onScroll={(event) => { scrollY.current = event.nativeEvent.contentOffset.y; }} scrollEventThrottle={64} contentContainerStyle={styles.screenContent} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <View style={styles.headerTitleGroup}>
          {onBack ? (
            <Pressable onPress={openGroup ? () => setOpenGroup(undefined) : onBack} style={styles.backButton}>
              <Ionicons color={colors.text} name="chevron-back" size={24} />
            </Pressable>
          ) : null}
          <View style={styles.headerTitleText}>
            <Eyebrow>{openGroup ? title : eyebrow}</Eyebrow>
            <Text style={styles.pageTitle}>{openGroup ?? title}</Text>
          </View>
        </View>
        {onCreate && !openGroup ? (
          <Pressable onPress={onCreate} style={styles.roundButton}>
            <Ionicons color={colors.background} name="add" size={25} />
          </Pressable>
        ) : null}
      </View>
      {openGroup ? null : (
        <View style={styles.searchWrap}>
          <Field label="Search" placeholder="Name or source" value={search} onChangeText={setSearch} autoCapitalize="none" autoCorrect={false} />
        </View>
      )}
      {/* filters are drop-downs, the app's one way to choose an option (user, 2026-12-08) */}
      {sectionFormats.length > 1 ? (
        <Dropdown label="Target format" value={targetFormat} options={['All targets', ...sectionFormats]} onChange={(item) => setTargetFormat(item as typeof targetFormat)} />
      ) : null}
      {hasTypes ? <Dropdown label="Type" value={drillType} options={['All', ...types]} onChange={(item) => setDrillType(item as typeof drillType)} /> : null}
      {filters && !openGroup ? <Dropdown label="Training focus" value={category} options={filters} onChange={setCategory} /> : null}
      {showTiles ? (
        <View style={[styles.trainingSectionGrid, styles.categoryGrid]}>
          {tiles.map((group) => (
            <SectionTile key={group.label} icon={group.icon ?? 'folder-outline'} title={group.label} description={group.description ?? ''}
              count={`${group.items.length} ${group.items.length === 1 ? 'entry' : 'entries'}`} onPress={() => setOpenGroup(group.label)} />
          ))}
        </View>
      ) : null}
      {showTiles ? null : <Text style={styles.resultCount}>{visible.length} {visible.length === 1 ? 'entry' : 'entries'}</Text>}
      {showTiles ? null : groups.map((group) => (
        <View key={group.label || 'all'}>
          {group.label ? <Text style={styles.groupHeader}>{group.label} · {group.items.length}</Text> : null}
          <View style={styles.cardList}>
            {group.items.map((drill, index) => {
              // entries that share a group show as one tile in the list, copied from the Drills categories' tiles (user, 2026-12-16:
              // "under special challenges we could have a tile for table starts, seated starts, leaving positions, etc."); the tile
              // opens the group's entries
              const tile = !groupBy && !openGroup && !query ? drill.group : undefined;
              if (!tile) return <DrillRow key={drill.id} drill={drill} sessions={sessions} onOpen={onOpen} showType={!groupBy} />;
              if (group.items.findIndex((item) => item.group === tile) !== index) return null;
              const count = drills.filter((item) => item.group === tile).length;
              return <SectionTile key={tile} icon={(entryGroups[tile]?.icon ?? 'folder-outline') as keyof typeof Ionicons.glyphMap} title={tile} description={entryGroups[tile]?.description ?? ''}
                count={`${count} ${count === 1 ? 'entry' : 'entries'}`} onPress={() => openTile(tile)} />;
            })}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

// one entry's row in a Train list (the section lists and Train's search, app review I6)
function DrillRow({ drill, sessions, onOpen, showType = true }: { drill: Drill; sessions: TrainingSession[]; onOpen: (drill: Drill) => void; showType?: boolean }) {
  if (drill.collection === 'Classifier') return <ClassifierRow drill={drill} sessions={sessions} onOpen={onOpen} />;
  const best = personalBest(sessions, drill);
  return (
    <Pressable onPress={() => onOpen(drill)}>
      <Card style={styles.drillCard}>
        <EntryTile drill={drill} />
        <View style={styles.flexOne}>
          <View style={styles.inlineTitleRow}>
            <Text style={styles.cardTitle}>{drill.name}</Text>
            {!drill.builtIn ? <Pill>Custom</Pill> : null}
          </View>
          <Text numberOfLines={2} style={styles.bodyText}>{drill.description}</Text>
          <View style={styles.metadataRow}>
            {drill.drillType && showType ? <Meta icon={drillIcon(drill)} text={drillTypeLabel(drill)!} /> : null}
            <Meta icon="document-outline" text={drill.targetFormat ?? 'Printable 8.5×11'} />
            <Meta icon="navigate-outline" text={distanceLabel(drill)} />
            {/* no round count on a Skill: its reps go on until something is learned (user, 2026-12-22); a dry one still says so */}
            {drill.collection === 'Skill Builder' && drill.category !== 'Dry Fire' ? null : <Meta icon="disc-outline" text={roundsLabel(drill)} />}
            {best ? <Meta icon="trophy-outline" text={`Best ${formatMetric(best, drill)}`} accent /> : null}
          </View>
        </View>
        <Ionicons color={colors.muted} name="chevron-forward" size={20} />
      </Card>
    </Pressable>
  );
}

function ClassifierRow({ drill, sessions, onOpen }: { drill: Drill; sessions: TrainingSession[]; onOpen: (drill: Drill) => void }) {
  const bests = bestsByDivision(sessions, drill);
  return (
    <Pressable onPress={() => onOpen(drill)}>
      <Card style={styles.drillCard}>
        <View style={styles.classifierIcon}>
          <Text style={styles.classifierStage}>{drill.stageNumber}</Text>
        </View>
        <View style={styles.flexOne}>
          <Text style={styles.cardTitle}>{drill.name}</Text>
          <View style={styles.metadataRow}>
            <Meta icon="swap-horizontal-outline" text={drill.classifierMovement ?? 'Unclassified'} />
            <Meta icon="layers-outline" text={`${drill.paperTargets ?? 0} paper · ${drill.steelTargets ?? 0} steel · ${drill.totalTargets ?? 0} total`} />
            {bests.length ? <Meta icon="trophy-outline" text={`Best: ${bests.map(({ division, session }) => `${division} ${formatMetric(session, drill)}`).join(' · ')}`} accent /> : null}
          </View>
        </View>
        <Ionicons color={colors.muted} name="chevron-forward" size={20} />
      </Card>
    </Pressable>
  );
}

function ClassifierLibrary({
  drills,
  sessions,
  onOpen,
  onBack,
}: {
  drills: Drill[];
  sessions: TrainingSession[];
  onOpen: (drill: Drill) => void;
  onBack: () => void;
}) {
  const [targetType, setTargetType] = useState<(typeof classifierTargetTypes)[number]>('All targets');
  const [movement, setMovement] = useState<(typeof classifierMovementTypes)[number]>('All movement');
  const [grouping, setGrouping] = useState<(typeof classifierGroupings)[number]>('Series');
  const [search, setSearch] = useState('');
  const query = squash(search);
  const matches = (drill: Drill) => !query || squash(drill.name).includes(query) || squash(drill.stageNumber ?? '').includes(query);
  const byStage = (a: Drill, b: Drill) => (a.stageNumber ?? '').localeCompare(b.stageNumber ?? '');
  const visible = drills
    .filter((drill) => targetType === 'All targets' || drill.classifierTargetType === targetType)
    .filter((drill) => movement === 'All movement' || drill.classifierMovement === movement)
    .filter(matches)
    .slice()
    .sort(byStage);
  // Suggestions under the search box: stage numbers that start with what was typed first, then names that do, then any other match.
  const rank = (drill: Drill) => squash(drill.stageNumber ?? '').startsWith(query) ? 0 : squash(drill.name).startsWith(query) ? 1 : 2;
  const suggestions = query ? drills.filter(matches).sort((a, b) => rank(a) - rank(b) || byStage(a, b)).slice(0, 6) : [];
  const groupOf = (drill: Drill): { key: string; label: string; order: number } => {
    if (grouping === 'Movement') {
      const movementName = drill.classifierMovement ?? 'Unclassified';
      return { key: movementName, label: `${movementName} stages`, order: movementName === 'Dynamic' ? 0 : 1 };
    }
    if (grouping === 'Target count') {
      const total = drill.totalTargets ?? 0;
      return { key: String(total), label: `${total} targets`, order: total };
    }
    const prefix = (drill.stageNumber ?? '00').slice(0, 2);
    const year = prefix === '99' ? 1999 : 2000 + Number(prefix);
    return { key: prefix, label: `${year} stages (${prefix}-xx)`, order: -year };
  };
  const groups = visible.reduce<{ key: string; label: string; order: number; items: Drill[] }[]>((list, drill) => {
    const group = groupOf(drill);
    const existing = list.find((item) => item.key === group.key);
    if (existing) existing.items.push(drill);
    else list.push({ ...group, items: [drill] });
    return list;
  }, []).sort((x, y) => x.order - y.order);

  return (
    <ScrollView contentContainerStyle={styles.screenContent} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <View style={styles.headerTitleGroup}>
          <Pressable onPress={onBack} style={styles.backButton}>
            <Ionicons color={colors.text} name="chevron-back" size={24} />
          </Pressable>
          <View style={styles.headerTitleText}>
            <Eyebrow>USPSA stages</Eyebrow>
            <Text style={styles.pageTitle}>Classifiers</Text>
          </View>
        </View>
      </View>
      {/* no count line under the title, and the search sits as in the other lists; no "Full scorecard" tag (app review R7, user 2026-12-12: "Yes, fix it") */}
      <View style={styles.searchWrap}>
        <Field label="Search" placeholder="Name or stage number, e.g. 25-04" value={search} onChangeText={setSearch} autoCapitalize="none" autoCorrect={false} />
      </View>
      {query ? (
        <View style={styles.suggestionList}>
          {suggestions.length ? suggestions.map((drill, index) => (
            <Pressable
              key={drill.id}
              onPress={() => onOpen(drill)}
              style={({ pressed }) => [styles.suggestionRow, index > 0 && styles.suggestionDivider, pressed && styles.suggestionPressed]}
            >
              <Text style={styles.suggestionStage}>{drill.stageNumber}</Text>
              <Text numberOfLines={1} style={styles.suggestionName}>{drill.name}</Text>
              <Ionicons color={colors.muted} name="chevron-forward" size={16} />
            </Pressable>
          )) : <Text style={styles.suggestionEmpty}>No classifier matches "{search.trim()}".</Text>}
        </View>
      ) : null}
      <View style={styles.filterGap}>
        <Dropdown label="Group by" value={grouping} options={classifierGroupings} onChange={(item) => setGrouping(item as typeof grouping)} />
        <Dropdown label="Targets" value={targetType} options={classifierTargetTypes} onChange={(item) => setTargetType(item as typeof targetType)} />
        <Dropdown label="Movement" value={movement} options={classifierMovementTypes} onChange={(item) => setMovement(item as typeof movement)} />
      </View>
      <Text style={styles.resultCount}>{visible.length} classifiers</Text>
      {groups.map((group) => (
        <View key={group.key}>
          <Text style={styles.groupHeader}>{group.label} · {group.items.length}</Text>
          <View style={styles.cardList}>
            {group.items.map((drill) => <ClassifierRow key={drill.id} drill={drill} sessions={sessions} onOpen={onOpen} />)}
          </View>
        </View>
      ))}
      {visible.length === 0 ? <Text style={styles.libraryIntro}>No classifiers match.</Text> : null}
    </ScrollView>
  );
}

// a result's count line in History: a Skills session's A hits (clean reps on one saved with a call), strings or stages passed of a
// par-time standard (its hits / shots count those) or of one passed at each string's own hit factor, or hits; none where only the reps were
// counted, as the line above already says so
const countLine = (session: TrainingSession, drill: Drill) => {
  const unit = parTimeUnit(session.drillId);
  // a Skills drill logged as notes (Sight Tracking, 2026-12-12), or a session whose reps carry some (an old Mock Stage Training one)
  const noted = session.reps?.filter((rep) => rep.note).length ?? 0;
  if (session.reps && (isNoteDrill(session.drillId) || noted)) return `notes on ${noted} of ${session.reps.length} reps`;
  if (skillReading(session, drill) === 'reps') return undefined;
  if (session.reps) return `${session.hits}/${session.shots} ${skillReading(session, drill) === 'clean' ? 'clean reps' : 'A hits'}`;
  // the level each string's time earned (Modern Samurai's belts): the lowest is the run's
  const levels = parTimeStandards[drill.id]?.earnedLevels; const strings = levels || hitFactorStandards[drill.id] ? savedStrings(session) : undefined;
  if (strings && levels) return `Strings: ${strings.map((string, index) => levels[stringRank(levels, index, string) - 1]?.short ?? 'Fail').join(', ')}`;
  if (strings) return `${strings.filter((string) => string.passed).length}/${strings.length} strings passed`;
  return unit ? `${session.hits}/${session.shots} ${unit}s passed` : `${session.hits}/${session.shots} hits`;
};
// a result's notes in History; the reps' too on an entry that no longer saves anything, as no other page shows them
const notesText = (session: TrainingSession) => {
  const notes = isUnlogged(session.drillId) ? sessionNotes(session) : [];
  return notes.length > 1 ? notes.map((note) => `• ${note}`).join('\n') : notes[0] ?? session.notes;
};

function History({
  drills,
  sessions,
  onDelete,
  onEdit,
  onBrowse,
  onOpen,
}: {
  drills: Map<string, Drill>;
  sessions: TrainingSession[];
  onDelete: (session: TrainingSession) => void;
  onEdit: (session: TrainingSession) => void;
  onBrowse: () => void;
  onOpen: (drill: Drill) => void;
}) {
  const uniqueDrills = new Set(sessions.map((session) => session.drillId)).size;
  // rounds fired: a par-time standard's shots count its strings or stages, so the entry's round count is used (user, 2026-12-09: J3 was
  // counted as 6 rounds, not 18); a Skills session's shots count its reps, so its rounds come from each rep's (user, 2026-12-09: "Yes",
  // a six-rep Practical Accuracy session counted 6 rounds, not 36)
  const roundsOf = (session: TrainingSession) => {
    const drill = drills.get(session.drillId);
    const config = skillSessionConfigs[session.drillId];
    if (session.reps && config) return drill?.category === 'Dry Fire' || isNotesSession(session) || isUnscored(session) ? 0 : skillSessionRounds(config, session.reps, drill?.rounds ?? 0);
    return parTimeUnit(session.drillId) ? drill?.rounds ?? 0 : session.shots;
  };
  const liveRounds = sessions.reduce((sum, session) => sum + roundsOf(session), 0);

  // app review I1 (user, 2026-12-12: "Yes"): this week first, then the results grouped by day, one line each (name, distance, the number, a trend arrow against the
  // last five runs of the same entry); a tap opens the line's details, where Delete lives
  const [open, setOpen] = useState<string>();
  const weekStart = new Date(); weekStart.setHours(0, 0, 0, 0); weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const thisWeek = sessions.filter((session) => new Date(session.completedAt) >= weekStart);
  const dayKey = (iso: string) => new Date(iso).toDateString();
  const days: Array<{ key: string; items: TrainingSession[] }> = [];
  sessions.forEach((session) => { const key = dayKey(session.completedAt); const last = days[days.length - 1]; if (last?.key === key) last.items.push(session); else days.push({ key, items: [session] }); });
  const today = new Date().toDateString(); const yesterday = new Date(Date.now() - 86400000).toDateString();
  const dayTitle = (key: string) => key === today ? 'Today' : key === yesterday ? 'Yesterday' : new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(key));
  const trend = (session: TrainingSession, drill: Drill) => trendArrow(sessions, session, drill);

  // app review I2 (user, 2026-12-12: "the continue tiles, etc. should only appear after the history tile is selected", then "Yes"): under the week, where you
  // left off (the last entry, one tap back to it) and the bests of the three entries trained most; Home keeps only its tiles, Train, History, Resources
  // not an entry that no longer saves anything: there is nothing on its page to go on with
  const last = sessions.find((session) => !isUnlogged(session.drillId));
  const counts = new Map<string, number>(); sessions.forEach((session) => counts.set(session.drillId, (counts.get(session.drillId) ?? 0) + 1));
  const bests = [...counts.entries()].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([id]) => drills.get(id)!).filter((drill) => !isNoteDrill(drill.id))
    .map((drill) => ({ drill, best: personalBest(sessions, drill) })).filter((item): item is { drill: Drill; best: TrainingSession } => Boolean(item.best));
  const when = (iso: string) => formatShortDate(iso);

  return (
    <ScrollView contentContainerStyle={styles.screenContent} showsVerticalScrollIndicator={false}>
      <Eyebrow>Every rep counts</Eyebrow>
      <Text style={styles.pageTitle}>Training history</Text>
      <View style={styles.historySummary}>
        <View><Text style={styles.summaryValue}>{thisWeek.length}</Text><Text style={styles.summaryLabel}>sessions this week</Text></View>
        <View style={styles.summaryDivider} />
        <View><Text style={styles.summaryValue}>{thisWeek.reduce((sum, session) => sum + roundsOf(session), 0)}</Text><Text style={styles.summaryLabel}>rounds this week</Text></View>
        <View style={styles.summaryDivider} />
        <View><Text style={styles.summaryValue}>{liveRounds}</Text><Text style={styles.summaryLabel}>rounds in all</Text></View>
      </View>
      {last ? (
        <>
          <SectionTitle title="Continue" />
          <Pressable accessibilityRole="button" accessibilityLabel={`Continue ${drills.get(last.drillId)!.name}`} onPress={() => onOpen(drills.get(last.drillId)!)} style={({ pressed }) => [pressed && styles.homeDestinationPressed]}>
            <Card>
              <View style={styles.historyRow}>
                <EntryTile drill={drills.get(last.drillId)!} />
                <View style={styles.flexOne}>
                  <Text numberOfLines={1} style={styles.cardTitle}>{drills.get(last.drillId)!.name}</Text>
                  <Text style={styles.resultDate}>Last run {when(last.completedAt)} · {formatMetric(last, drills.get(last.drillId)!)}</Text>
                </View>
                <Ionicons color={colors.accent} name="arrow-forward" size={18} />
              </View>
            </Card>
          </Pressable>
          {bests.length ? (
            <>
              <SectionTitle title="Personal bests" />
              <Card>
                {bests.map(({ drill, best }, index) => (
                  <View key={drill.id} style={index ? styles.historyRowDivider : undefined}>
                    <ResultLine drill={drill} session={best} label={`Open ${drill.name}`} onPress={() => onOpen(drill)} detail={`${when(best.completedAt)} · ${counts.get(drill.id)} ${counts.get(drill.id) === 1 ? 'run' : 'runs'}`} />
                  </View>
                ))}
              </Card>
            </>
          ) : null}
        </>
      ) : null}
      {sessions.length ? days.map((day) => (
        <View key={day.key}>
          <SectionTitle title={`${dayTitle(day.key)} · ${day.items.length} ${day.items.length === 1 ? 'result' : 'results'} · ${day.items.reduce((sum, session) => sum + roundsOf(session), 0)} rounds`} />
          <Card>
            {day.items.map((session, index) => {
              const drill = drills.get(session.drillId);
              if (!drill) return null;
              const arrow = trend(session, drill);
              const isOpen = open === session.id;
              return (
                <View key={session.id} style={index ? styles.historyRowDivider : undefined}>
                  <ResultLine drill={drill} session={session} arrow={arrow} label={`${drill.name} details`} onPress={() => setOpen(isOpen ? undefined : session.id)}
                    detail={[new Intl.DateTimeFormat(undefined, { timeStyle: 'short' }).format(new Date(session.completedAt)), sessionDistance(session), session.mover].filter(Boolean).join(' · ')} />
                  {isOpen ? (
                    <View style={styles.historyDetails}>
                      <View style={styles.resultDetails}>
                        {isNotesSession(session) || !countLine(session, drill) ? null : <Meta icon="radio-button-on-outline" text={countLine(session, drill)!} />}
                        {session.zoneHits ? <Text style={styles.zoneSummary}>A {session.zoneHits.a} · C {session.zoneHits.c} · D {session.zoneHits.d} · M {session.zoneHits.m}</Text> : null}
                        {patternIn(session).length ? <Text style={styles.zoneSummary}>Pattern: {patternIn(session).map((direction) => hitLabels[direction]).join(', ')}</Text> : null}
                        {session.firearm ? <Meta icon="construct-outline" text={session.firearm} /> : null}
                        {session.penalties ? <Meta icon="warning-outline" text={penaltyText(session)} /> : null}
                      </View>
                      {notesText(session) ? <Text style={styles.historyNotes}>{notesText(session)}</Text> : null}
                      {session.photoUri ? <Image source={{ uri: session.photoUri }} style={styles.targetThumb} /> : null}
                      <View style={styles.resultActions}>
                        {/* app review I5: Edit opens the entry's own score screen filled in with this result; Save replaces it (none on an
                            entry that no longer saves anything: its score screen is gone) */}
                        {isUnlogged(drill.id) ? null : (
                          <Pressable accessibilityLabel={`Edit ${drill.name} result`} accessibilityRole="button" onPress={() => onEdit(session)} style={styles.resultDelete}>
                            <Ionicons color={colors.accent} name="create-outline" size={15} />
                            <Text style={styles.resultEditText}>Edit</Text>
                          </Pressable>
                        )}
                        <Pressable accessibilityLabel={`Delete ${drill.name} result`} accessibilityRole="button" onPress={() => onDelete(session)} style={styles.resultDelete}>
                          <Ionicons color={colors.danger} name="trash-outline" size={15} />
                          <Text style={styles.resultDeleteText}>Delete</Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </Card>
        </View>
      )) : (
        <EmptyState
          icon="time-outline"
          title="No sessions yet"
          text="Saved results appear here, even offline."
          button="Log your first drill"
          onPress={onBrowse}
        />
      )}
    </ScrollView>
  );
}

// "1 NS · 1 PEN (−20 pts)" (overtime shots read OT on the Ben Stoeger standards); results saved before the counts were kept show only the points.
function penaltyText(session: TrainingSession) {
  const counts = session.penaltyCounts;
  const parts = counts ? [counts.ns ? `${counts.ns} NS` : '', counts.pen ? `${counts.pen} ${session.drillId === 'imported-pstg-k-standards' ? 'OT' : 'PEN'}` : ''].filter(Boolean) : [];
  return parts.length ? `${parts.join(' · ')} (−${session.penalties} pts)` : `−${session.penalties} pts in penalties`;
}

function DrillDetail({
  drill,
  sessions,
  rangeNote,
  editSession,
  onClose,
  onLog,
  onSave,
  onEditDrill,
  onDuplicateDrill,
  onDeleteDrill,
}: {
  drill?: Drill;
  editSession?: TrainingSession;
  rangeNote?: string;
  sessions: TrainingSession[];
  onClose: () => void;
  onLog: (drill: Drill) => void;
  onSave: (session: NewSession) => void;
  onEditDrill: (drill: Drill) => void;
  onDuplicateDrill: (drill: Drill) => void;
  onDeleteDrill: (drill: Drill) => void;
}) {
  // the part of a Skills drill being trained in the session log (its Train button), or '' for a drill without parts
  const [training, setTraining] = useState<string>();
  // the Score a run page ('all'), or on a standard one string's page (its index) or the results page (user, 2026-11-28)
  const [scoreView, setScoreView] = useState<ScoreFocus | number[] | 'all'>();
  const scrollRef = useRef<ScrollView>(null);
  // the score page scrolls back to the top when Next string, Back or See results opens another page in it (user, 2026-12-13: "When I
  // select next string can you make it so that the next screen loads to the top of the page?")
  const sheetScrollRef = useRef<ScrollView>(null);
  useEffect(() => { sheetScrollRef.current?.scrollTo({ y: 0, animated: false }); }, [String(scoreView)]);
  // Save on a Skills session closes it and shows "Saved" under the button it was started from (user, 2026-12-05)
  const [skillSaved, setSkillSaved] = useState<string>();
  // Save on the Results page, or on a single-run Score a run page, returns to the drill page, which says "Saved to History." where
  // Results and save or Score a run was (user, 2026-12-09: the page stayed open and reset to 0 / 6 and Pending, "Yes" to the same for
  // Score a run; copied from the Skills session's Save, 2026-12-05)
  const [runSaved, setRunSaved] = useState(false);
  // a score page opened on a run that is not saved yet says so, with Discard (user, 2026-12-14); discards remounts the scorecard blank
  const [openedUnsaved, setOpenedUnsaved] = useState(false);
  const [discards, setDiscards] = useState(0);
  const [mover, setMover] = useState<string>(); // the kind of mover picked on one of Your progress's cards (Moving Targets)
  const sheetOpen = scoreView !== undefined;
  useEffect(() => { setOpenedUnsaved(Boolean(sheetOpen && drill && !(editSession?.drillId === drill.id) && hasUnsavedRun(drill.id))); }, [sheetOpen, drill?.id]);
  useEffect(() => { if (!runSaved) return undefined; const timer = setTimeout(() => setRunSaved(false), 6000); return () => clearTimeout(timer); }, [runSaved]);
  useEffect(() => { if (skillSaved === undefined) return undefined; const timer = setTimeout(() => setSkillSaved(undefined), 6000); return () => clearTimeout(timer); }, [skillSaved]);
  useEffect(() => { setTraining(undefined); setScoreView(undefined); setSkillSaved(undefined); setRunSaved(false); setMover(undefined); }, [drill?.id]);
  // app review I5: an edited result opens on its own score screen, filled in: a Skills session on its Results page, a scorecard on its
  // Results and save page (or Score a run for one string), any other entry on the Score a run form
  useEffect(() => {
    if (!drill || !editSession || editSession.drillId !== drill.id) return;
    if (hasSkillSession(drill.id)) { setTraining(''); return; }
    const paired = pairCourseStringsWithLoadouts(drill);
    if (!paired || !(hasPointsDownScorecard(drill.id) || usesSharedScorecard(drill))) { onLog(drill); return; }
    prefillScorecard(drill, editSession);
    setScoreView(drill.collection === 'Standard' || drill.collection === 'Assessment' || paired.strings.length > 1 ? 'results' : 'all');
  }, [drill?.id, editSession?.id]);
  if (!drill) return null;
  const history = sessions.filter((session) => session.drillId === drill.id).slice().reverse();
  // Moving Targets: every card of Your progress shows one kind of mover, the latest session's until another is picked on one of them (the
  // drop-down copied from the Hit patterns card's Distance)
  const movers = drill.moverChoices ? alikeRuns(drill, history, mover) : undefined;
  const progress = movers?.runs ?? history;
  const moverPick = movers && movers.choices.length > 1 ? <Dropdown compact label={movers.label} value={movers.choice} options={movers.choices} onChange={setMover} /> : null;
  // an entry that saves nothing has no session to start and no Your progress: its page says what to watch for instead
  const unlogged = isUnlogged(drill.id);
  const sessionConfig = unlogged ? undefined : skillSessionConfigs[drill.id];
  const isClassifier = drill.collection === 'Classifier';
  const resource = [...trainingResources, ...classifierResources].find((item) => item.id === drill.resourceId);
  // spreadsheets get no button on an entry page (house rule); the 50-round T.REX scorecard XLSX stays linked so Resources lists it under them
  const extraResources = (drill.extraResourceIds ?? []).map((id) => trainingResources.find((item) => item.id === id)).filter((item): item is TrainingResource => Boolean(item) && item!.fileType !== 'XLSX');
  const pairedCourse = pairCourseStringsWithLoadouts(drill);
  const displayedLoadout: NonNullable<Drill['loadout']> = drill.loadout ?? [{
    magazines: [{
      label: drill.category === 'Dry Fire' ? 'Training mag' : 'Magazine',
      rounds: drill.category === 'Dry Fire' ? 'Empty' : drill.rounds || 'Full',
    }],
    note: drill.rounds ? undefined : drill.category === 'Dry Fire'
      ? 'Dry practice only. Verify the firearm and magazine are unloaded and remove live ammunition from the training area.'
      : 'Round count varies with your course setup.',
  }];

  // Score a run (user, 2026-11-28: one button on every scored page): the entry's own scorecard on a full-screen page, or the Log a
  // result form for entries without one. Standards and assessments keep each string's score boxes inside its card on that page.
  const parTime = ['imported-j3-standard', 'imported-p1t-elite', 'imported-raven-wing', 'imported-norstar-tier-one', 'imported-candle-challenge', 'imported-manzano-cold-standards', 'imported-aht-man-card', 'imported-msp-black-belt'].includes(drill.id);
  const hasScorecard = Boolean(pairedCourse) && (hasPointsDownScorecard(drill.id) || usesSharedScorecard(drill));
  // standards and assessments: each string is a mini stage scored on its own page (user, 2026-11-28: "Score string N" under each string)
  const stringCount = pairedCourse?.strings.length ?? 0;
  // classifiers with more than one string score the same way (user, 2026-11-30), and so does every other scored entry with more than
  // one string (user, 2026-12-08: "Reference the way that multiple strings are scored under standards"; the Cold starts' Manzano Cold
  // Standards and Man Card); a single-string entry keeps Score a run
  const perString = hasScorecard && (drill.collection === 'Standard' || drill.collection === 'Assessment' || stringCount > 1);
  // the units scored one page at a time: a string each, or a stage of several runs (P1T)
  const stageGroups = perString ? scoreGroupsFor(drill.id) : undefined;
  const units = !perString || !pairedCourse ? [] : stageGroups ?? pairedCourse.strings.map((string, index) => ({ title: string.title, strings: [index] }));
  const unitWord = stageGroups ? 'stage' : 'string';
  const entered = perString ? enteredStrings(drill.id, stringCount) : [];
  const unitDone = units.map((unit) => unit.strings.every((index) => entered[index]));
  const nextUnit = unitDone.findIndex((done) => !done);
  const allEntered = units.length > 0 && nextUnit === -1;
  // Next on a string page (guided scorecards, copied from the Skills rep page): the next string still to enter opens straight away, the
  // results once every string is entered; Back opens the one before (from the results, the last)
  const unitFocus = (unit: { strings: number[] }) => (stageGroups ? unit.strings : unit.strings[0]!);
  const afterEnter = (everyStringEntered: boolean) => {
    const nowEntered = enteredStrings(drill.id, stringCount);
    // every string entered: the results, which say what is still missing if a string is incomplete
    if (everyStringEntered || nowEntered.every(Boolean)) { setScoreView('results'); return; }
    const current = units.findIndex((unit) => unit.strings.includes(Array.isArray(scoreView) ? scoreView[0]! : (scoreView as number)));
    const order = [...units.keys()].slice(current + 1).concat([...units.keys()].slice(0, current + 1));
    const next = order.find((index) => !units[index]!.strings.every((string) => nowEntered[string]));
    if (next !== undefined) { setScoreView(unitFocus(units[next]!)); return; }
    setScoreView(undefined);
  };
  const goBack = () => {
    if (scoreView === 'results') { if (units.length) setScoreView(unitFocus(units[units.length - 1]!)); return; }
    const current = units.findIndex((unit) => unit.strings.includes(Array.isArray(scoreView) ? scoreView[0]! : (scoreView as number)));
    if (current > 0) setScoreView(unitFocus(units[current - 1]!));
  };
  const saveRun = (session: NewSession) => { onSave(session); setRunSaved(true); setScoreView(undefined); };
  const renderScorecard = (focus?: ScoreFocus | number[]) => !pairedCourse ? null
    : interactiveTrexAssessments.includes(drill.id) && parTime ? <InlineParTimeWorksheet drill={drill} strings={pairedCourse.strings} onSave={saveRun} focus={focus} onDone={afterEnter} onBack={perString ? goBack : undefined} />
    : hasPointsDownScorecard(drill.id) ? <InlinePointsDownWorksheet drill={drill} strings={pairedCourse.strings} onSave={saveRun} withCourse={scoreInsideStrings(drill)} focus={Array.isArray(focus) ? focus[0] : focus} onDone={afterEnter} onBack={perString ? goBack : undefined} />
    : <InlineFiftyRoundWorksheet drill={drill} strings={pairedCourse.strings} onSave={saveRun} withCourse={scoreInsideStrings(drill)} focus={Array.isArray(focus) ? focus[0] : focus} onDone={afterEnter} onBack={perString ? goBack : undefined} />;
  const editingHere = editSession?.drillId === drill.id;
  const pageUnit = perString && stringCount > 1 && pairedCourse && scoreView !== undefined && scoreView !== 'all' && scoreView !== 'results'
    ? pairedCourse.strings[Array.isArray(scoreView) ? scoreView[0]! : scoreView] : undefined;
  const sheetTitle = editingHere && (scoreView === 'all' || scoreView === 'results') ? 'Edit result'
    : scoreView === undefined || scoreView === 'all' ? 'Score a run' : scoreView === 'results' ? 'Results'
    : Array.isArray(scoreView) ? `Score ${units.find((unit) => unit.strings[0] === scoreView[0])?.title.toLowerCase() ?? 'stage'}`
    : stringCount === 1 ? 'Score a run' : `Score string ${scoreView + 1}`;
  // Discard an unsaved run (user, 2026-12-14), asking first; an open score page starts again on its first page, blank
  const discard = () => confirmThen('Discard this run?', 'What you entered for this run will be cleared. Your saved results stay.', 'Discard', () => {
    discardRun(drill.id); setOpenedUnsaved(false); setDiscards((count) => count + 1);
    if (scoreView !== undefined) setScoreView(perString && units.length && stringCount > 1 ? unitFocus(units[0]!) : 'all');
  });
  const unsavedNote = hasScorecard && !editingHere && scoreView === undefined && hasUnsavedRun(drill.id) ? <UnsavedRunNote onDiscard={discard} /> : null;
  const scoreButton = hasSkillSession(drill.id) || perString ? null : (
    <View style={styles.scoringCardGap}><PrimaryButton label="Score a run" onPress={() => hasScorecard ? setScoreView('all') : onLog(drill)} />{runSaved ? <SavedNote /> : null}{unsavedNote}</View>
  );
  // a picture of each file above its buttons, tapping one opens that file: Drills since 2026-11-26 ("provide a preview of the pdf above
  // the button"), then every entry with a file (user, 2026-12-08: "search for other places to preview the png"; Candle Challenge, Norstar)
  const previewFiles = isClassifier ? [] : [...(resource && resource.fileType !== 'XLSX' ? [resource] : []), ...extraResources].filter((item) => item.preview);
  const previewRow = previewFiles.length ? (
    <View style={styles.previewRow}>
      {previewFiles.map((item, index, all) => {
        // a fixed height and the page's own shape for the width, so the pictures sit side by side without stretching
        const height = all.length > 1 ? 150 : 210;
        return (
          <Pressable key={item.id} onPress={() => openTrainingResource(item)}>
            <Image resizeMode="contain" source={item.preview!} style={[styles.previewImage, { height, width: Math.round(height * (item.previewAspect ?? 1.29)) }]} />
          </Pressable>
        );
      })}
    </View>
  ) : null;
  const sourceBlock = (resource && resource.fileType !== 'XLSX' ? (
            <View style={styles.resourceAction}>
              {previewRow}
              {/* every file's button names the file: Drills since 2026-11-26, Standards and Assessments since 2026-12-08 (user: "Yes", to
                  naming their files like the Drills) */}
              <SecondaryButton label={isClassifier ? 'Open the official stage brief (PDF)' : `Open ${resource.title} (${resource.fileType})`} onPress={() => openTrainingResource(resource)} />
              {extraResources.map((extra) => (
                <SecondaryButton key={extra.id} label={`Open ${extra.title} (${extra.fileType})`} onPress={() => openTrainingResource(extra)} />
              ))}
              <Text style={styles.sourceText}>Source: {resource.publisher}</Text>
            </View>
          ) : drill.sourceUrl ? (
            <View style={styles.resourceAction}>
              {previewRow}
              <SecondaryButton label={isClassifier ? 'Open official USPSA diagram & briefing' : 'Open the source web page'} onPress={() => Linking.openURL(drill.sourceUrl!)} />
              {/* printable scoring zones (user, 2026-11-30) sit with the source on standards that link a web page */}
              {extraResources.map((extra) => (
                <SecondaryButton key={extra.id} label={`Open ${extra.title} (${extra.fileType})`} onPress={() => openTrainingResource(extra)} />
              ))}
              {!isClassifier && drill.source ? <Text style={styles.sourceText}>Source: {drill.source}</Text> : null}
            </View>
          ) : drill.source ? <Text style={styles.detailSourceText}>Source: {drill.source}</Text> : null
  );
  return (
    <Modal animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet" visible>
      <SafeAreaView style={styles.modalPage}>
        <ScrollView contentContainerStyle={styles.modalContent} ref={scrollRef} showsVerticalScrollIndicator={false}>
          <View style={styles.modalHeader}>
            <Pressable accessibilityLabel="Close" onPress={onClose} style={styles.closeButton}><Ionicons color={colors.text} name="close" size={24} /></Pressable>
          </View>
          {/* the info tiles were removed (user, 2026-11-27: every fact is on the page already); a classifier keeps its stage number here */}
          {/* during a range day: which run of the plan the next saved result counts as */}
          {editSession?.drillId === drill.id ? <View style={styles.rangeNote}><Ionicons color={colors.accent} name="create-outline" size={16} /><Text style={styles.rangeNoteText}>Editing your {formatShortDate(editSession.completedAt)} result. Save replaces it.</Text></View> : null}
          {rangeNote ? <View style={styles.rangeNote}><Ionicons color={colors.accent} name="map-outline" size={16} /><Text style={styles.rangeNoteText}>{rangeNote}</Text></View> : null}
          {isClassifier && drill.stageNumber ? <Eyebrow>Classifier {drill.stageNumber}</Eyebrow> : null}
          <Text style={styles.detailTitle}>{drill.name}</Text>
          {/* a classifier's stage number is in the line above the title, so the description does not repeat it */}
          <Text style={styles.detailDescription}>{isClassifier && drill.stageNumber ? drill.description.replace(/^USPSA classifier \d\d-\d\d\.\s*/, '') : drill.description}</Text>
          {/* your own drills: Edit, Duplicate and Delete, the links under your range plans (review item 4, user 2026-12-13) */}
          {!drill.builtIn ? (
            <View style={styles.drillLinkRow}>
              {[{ label: 'Edit', onPress: () => onEditDrill(drill) }, { label: 'Duplicate', onPress: () => onDuplicateDrill(drill) }, { label: 'Delete', onPress: () => onDeleteDrill(drill) }].map((link) => (
                <Pressable accessibilityRole="button" key={link.label} onPress={link.onPress}><Text style={styles.drillLink}>{link.label}</Text></Pressable>
              ))}
            </View>
          ) : null}
          {/* the setup drawing (or target picture) stays above the course (user, 2026-12-14: "I want to keep the setup drawing where
              it's at. A user will need to setup the stage before he can score it") */}
          {hasSetupDiagram(drill.id) ? (
            <>
              <SectionTitle title={setupDiagramTitle(drill.id)} />
              <SetupDiagram drillId={drill.id} />
            </>
          ) : null}
          {isClassifier ? (
            <>
              {drill.setupNotes ? <View style={styles.classifierInfo}><SetupNotesCard drill={drill} /></View> : null}
              {/* Scoring sits above the course of fire on every entry page, so it is read before the first string (user, 2026-12-14:
                  "I want the scoring dropdown above the course of fire. Otherwise once a user starts a course of fire they may never
                  notice the scoring rules") */}
              <View style={styles.scoringDropdown}><ScoringCard drill={drill} /></View>
              <SectionTitle title={pairedCourse ? 'Stage procedure & loadout' : 'Stage procedure'} />
              {/* Start position and course of fire share one tile; the scorecard follows below the Scoring card. */}
              <View>
              <Card style={styles.procedureCard}>
                {drill.startPosition ? (
                  <View style={styles.stringCourseContent}>
                    <Text style={styles.stringTitle}>Start position</Text>
                    <Text style={styles.courseText}>{drill.startPosition}</Text>
                  </View>
                ) : null}
                {pairedCourse ? pairedCourse.strings.map((string, index) => {
                  // multi-string classifiers (user, 2026-11-30): each string has its own Score string N button, Entered / Next as on standards
                  const done = perString && entered[index];
                  const isNext = perString && index === nextUnit;
                  return (
                    <View key={`${string.title}-${index}`} style={[styles.procedureStringBlock, (index > 0 || drill.startPosition) && styles.procedureDivider]}>
                      <View style={styles.procedureString}>
                        <View style={styles.stringCourseContent}>
                          <View style={styles.unitTitleRow}>
                            {string.title === 'Course of fire' ? null : <Text style={styles.stringTitle}>{string.title}</Text>}
                            {done ? <Text style={styles.enteredTag}>✓ Entered</Text> : isNext ? <Text style={styles.nextTag}>Next</Text> : null}
                          </View>
                          <Text style={styles.courseText}>{string.instructions}</Text>
                        </View>
                        <CompactMagazineLoadout group={string.loadout} />
                      </View>
                      {perString ? (done ? <SecondaryButton label={`Edit string ${index + 1}`} onPress={() => setScoreView(index)} /> : <PrimaryButton label={`Score string ${index + 1}`} onPress={() => setScoreView(index)} />) : null}
                    </View>
                  );
                }) : <Text style={styles.courseText}>{drill.courseOfFire}</Text>}
              </Card>
              </View>
              {perString && allEntered ? <View style={styles.scoringCardGap}><PrimaryButton label="Results and save" onPress={() => setScoreView('results')} /></View> : null}
              {perString && runSaved ? <SavedNote /> : null}
              {perString ? unsavedNote : null}
              {/* the scorecard and classification open from a button (user, 2026-11-28) */}
              {scoreButton}
            </>
          ) : pairedCourse ? (
            <>
              {/* Scoring folds open like the classifiers' (user, 2026-11-28) and sits above the course of fire (user, 2026-12-14). Skills
                  drills have no How to log card since the guided session pages say what to do at each step (user, 2026-12-09) */}
              {pairedCourse.outro && !plainHitFactor(pairedCourse.outro) ? <View style={styles.scoringDropdown}><ScoringTextCard text={pairedCourse.outro} /></View> : null}
              <SectionTitle title="Course of fire & loadout" />
              {perString ? units.map((unit, unitIndex) => {
                  // Standards and assessments: one card per string (or per stage of several runs), each with its Score button; a scored one
                  // says Entered and offers Edit, and the next one to shoot is marked Next (user, 2026-11-28)
                  const first = pairedCourse.strings[unit.strings[0]!]!;
                  const done = unitDone[unitIndex];
                  const isNext = stringCount > 1 && unitIndex === nextUnit;
                  const label = stringCount === 1 ? 'Score a run' : `${done ? 'Edit' : 'Score'} ${unitWord} ${unitIndex + 1}`;
                  const open = () => setScoreView(stageGroups ? unit.strings : unit.strings[0]!);
                  return (
                    <View key={`${unit.title}-${unitIndex}`}>
                      <Card style={[styles.trainCard, isNext && styles.nextCard]}>
                        <View style={styles.trainCardRow}>
                          <View style={styles.stringCourseContent}>
                            <View style={styles.unitTitleRow}>
                              {!stageGroups && first.title === 'Course of fire' ? null : <Text style={styles.stringTitle}>{stageGroups ? unit.title : first.title}</Text>}
                              {stringCount > 1 && done ? <Text style={styles.enteredTag}>✓ Entered</Text> : isNext ? <Text style={styles.nextTag}>Next</Text> : null}
                            </View>
                            <Text style={styles.courseText}>{first.instructions}</Text>
                            {stageGroups && unit.strings.length > 1 ? <Text style={styles.runsNote}>Shoot this stage {unit.strings.length === 2 ? 'twice' : `${unit.strings.length} times`}: Run 2 right after Run 1.</Text> : null}
                          </View>
                          <CompactMagazineLoadout group={loadoutForLevel(drill.id, first.loadout)} />
                        </View>
                        {done ? <SecondaryButton label={label} onPress={open} /> : <PrimaryButton label={label} onPress={open} />}
                        {stringCount === 1 && runSaved ? <SavedNote /> : null}
                      </Card>
                    </View>
                  );
                }) : pairedCourse.strings.map((string, index) => {
                  // Skills drills: each part's card has its own session button, labelled "Start a session" like the one-part Skills (app review S8, user 2026-12-12: "Yes")
                  // a drill without parts has one session button, inside its course card like the Train buttons (user, 2026-11-30)
                  const single = Boolean(sessionConfig && !sessionConfig.variants && pairedCourse.strings.length === 1);
                  const trainable = single || sessionConfig?.variants?.some((item) => item.name === string.title);
                  const content = (
                    <>
                      <View style={styles.stringCourseContent}>
                        {string.title === 'Course of fire' ? null : <Text style={styles.stringTitle}>{string.title}</Text>}
                        <Text style={styles.courseText}>{string.instructions}</Text>
                      </View>
                      <CompactMagazineLoadout group={string.loadout} />
                    </>
                  );
                  return trainable ? (
                    <Card key={`${string.title}-${index}`} style={styles.trainCard}>
                      <View style={styles.trainCardRow}>{content}</View>
                      <PrimaryButton label={sessionButtonLabel(drill.id, single ? undefined : string.title)} onPress={() => setTraining(single ? '' : string.title)} />
                      {skillSaved === (single ? '' : string.title) ? <SavedNote /> : null}
                    </Card>
                  ) : <Card key={`${string.title}-${index}`} style={styles.stringCombinedCard}>{content}</Card>;
                })}
              {/* only needed when the Results page was closed without saving a complete run */}
              {perString && stringCount > 1 && allEntered ? <View style={styles.scoringCardGap}><PrimaryButton label="Results and save" onPress={() => setScoreView('results')} /></View> : null}
              {perString && stringCount > 1 && runSaved ? <SavedNote /> : null}
              {perString ? unsavedNote : null}
              {sessionConfig && !sessionConfig.variants && pairedCourse.strings.length > 1 ? <PrimaryButton label={sessionButtonLabel(drill.id)} onPress={() => setTraining('')} /> : null}
              {sessionConfig && !sessionConfig.variants && pairedCourse.strings.length > 1 && skillSaved === '' ? <SavedNote /> : null}
              {scoreButton}
            </>
          ) : (
            <>
              <SectionTitle title="Loadout" />
              <MagazineLoadout loadout={displayedLoadout} />
              <SectionTitle title="Course of fire" />
              <Card><Text style={styles.courseText}>{drill.courseOfFire}</Text></Card>
              {scoreButton}
            </>
          )}
          {scoreView !== undefined && hasScorecard ? (
            <SheetPage eyebrow={isClassifier && drill.stageNumber ? `Classifier ${drill.stageNumber}` : drill.name} title={sheetTitle} onClose={() => setScoreView(undefined)} scrollRef={sheetScrollRef}>
              {/* key: a fresh page for each string, with the entries kept in the scorecard's drafts */}
              {/* guided scorecards: the string's course and loadout on top of its page, so it is read before it is shot (the drill page's
                  string card, without the title the page already shows) */}
              {pageUnit ? (
                <Card style={styles.trainCard}>
                  <View style={styles.trainCardRow}>
                    <View style={styles.stringCourseContent}><Text style={styles.courseText}>{pageUnit.instructions}</Text></View>
                    <CompactMagazineLoadout group={isClassifier ? pageUnit.loadout : loadoutForLevel(drill.id, pageUnit.loadout)} />
                  </View>
                </Card>
              ) : null}
              {openedUnsaved ? <UnsavedRunNote onDiscard={discard} /> : null}
              <View key={`${String(scoreView)}-${discards}`}>{renderScorecard(scoreView === 'all' ? undefined : scoreView)}</View>
            </SheetPage>
          ) : null}
          {unlogged ? <WatchForSection drillId={drill.id} /> : null}
          {/* the source, just above Your progress on every page (user, 2026-11-27/28; Drills too since 2026-12-07: "I thought we were
              putting that towards the bottom") */}
          {sourceBlock}
          {/* every page ends with "Your progress"; on Skills drills it holds Hit patterns and Common mistakes (no progress chart, user
              2026-12-05), and "What to work on" is the Results page's list only (app review S17) */}
          {unlogged ? null : <SectionTitle title="Your progress" />}
          {unlogged ? null : history.length ? (
            <>
              {/* Skills sessions: no progress chart (user, 2026-12-05: "remove the progress tracker from the skills category"); their
                  Hit patterns and Common mistakes stay */}
              {sessionConfig ? null : <ProgressTrend drill={drill} sessions={history} />}
              {readsOwnHits(drill.id) ? null : <HitPatternTrend drill={drill} sessions={progress} pick={moverPick} />}
              <SkillFaultTrend drill={drill} sessions={progress} allSessions={sessions} pick={moverPick} />
              {/* the timer's shot times, by session (user, 2026-12-16; src/components/ShotTimes.tsx) */}
              <ShotTimesTrend drill={drill} sessions={progress} pick={moverPick} />
            </>
          ) : (
            <Card><Text style={styles.emptyInline}>{isClassifier ? 'Save 2 results to see a trend.' : sessionConfig ? (sessionConfig.hitsOnly || sessionConfig.targets || sessionConfig.targetChoices || sessionConfig.variants?.some((part) => part.targets) ? 'Save a session to see your hits.' : sessionConfig.note ? 'Save a session to see your notes.' : 'Save a session to see your results.') : 'Save 2 results to see a trend.'}</Text></Card>
          )}
          <SafetyNote compact />
        </ScrollView>
        {training !== undefined ? <SkillSessionModal drill={drill} variant={training || undefined} sessions={history} allSessions={sessions} editSession={editSession?.drillId === drill.id ? editSession : undefined} onClose={() => setTraining(undefined)} onSave={(session) => { onSave(session); setSkillSaved(training); setTraining(undefined); }} /> : null}
      </SafeAreaView>
    </Modal>
  );
}

// Standards and assessments show each string's score boxes inside that string's card (the J3 / P1T layout; user, 2026-11-26 for the
// standards, 2026-11-27 for the assessments). Classifiers keep their stage-procedure tile with the scorecard below.
// No Scoring card where it would only say "Hit factor: total points divided by raw time" (user, 2026-12-14: "Please remove the scoring
// tile for anything that is simply hit factor"): the book's hit-factor drills and your own hit-factor drills. The scorecard's own
// "Points: A 5 · C 3 · D 1 · M −10" line still gives the points. Cards that say more (penalties, par times, standards, rules) stay.
const plainHitFactor = (outro: string) => outro.replace(/^FORMAT\s*/, '').trim() === '• Hit factor: total points divided by raw time';

function scoreInsideStrings(drill: Drill) {
  return drill.collection === 'Standard' || drill.collection === 'Assessment';
}

// A course starts at its first string: nothing stands above it, the description names the target (user, 2026-12-26: 'The "target" tile seems
// kind of oddly placed as well.')
function pairCourseStringsWithLoadouts(drill: Drill) {
  if (!drill.loadout) return undefined;
  const paragraphs = drill.courseOfFire.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
  const numberedStrings = paragraphs.filter((paragraph) => /^String \d+\b/i.test(paragraph));
  if (!numberedStrings.length || numberedStrings.length !== drill.loadout.length) return undefined;

  const lastStringIndex = paragraphs.findLastIndex((paragraph) => /^String \d+\b/i.test(paragraph));
  return {
    strings: numberedStrings.map((paragraph, index) => {
      const separator = paragraph.indexOf(':');
      return {
        // A classifier, standard, drill or skill builder fired as one string is headed "Course of fire" rather than "String 1".
        // The cards leave that title out, as the section heading already says "Course of fire & loadout" (app review S10, user 2026-12-12: "Yes").
        // Skills drills name their parts without "String N" (user, 2026-11-27: "String 1 - Exit" shows as "Exit")
        title: (drill.collection === 'Classifier' || drill.collection === 'Standard' || drill.collection === 'Drill' || drill.collection === 'Skill Builder') && numberedStrings.length === 1 ? 'Course of fire'
          : separator >= 0 ? (drill.collection === 'Skill Builder' ? paragraph.slice(0, separator).replace(/^String \d+\s*-\s*/, '') : paragraph.slice(0, separator)) : `String ${index + 1}`,
        instructions: separator >= 0 ? paragraph.slice(separator + 1).trim() : paragraph,
        loadout: drill.loadout![index] as NonNullable<Drill['loadout']>[number],
      };
    }),
    outro: paragraphs.slice(lastStringIndex + 1).join('\n\n').replace(/^Scoring:\s*/i, ''),
  };
}

// a printed time standard as its drop-down shows it ("From concealment (6.00 s)")
const standardLabel = (option: { label: string; seconds: number }) => `${option.label} (${option.seconds.toFixed(2)}\u00A0s)`;

// editSession (app review I5): the saved result's boxes filled in, and Save replaces it
function LogResultModal({ drill, editSession, onClose, onSave }: { drill?: Drill; editSession?: TrainingSession; onClose: () => void; onSave: (session: NewSession) => void }) {
  const [time, setTime] = useState('');
  const [start, setStart] = useState({ first: '', splits: '' });
  const [points, setPoints] = useState('');
  const [aHits, setAHits] = useState('');
  const [cHits, setCHits] = useState('');
  const [dHits, setDHits] = useState('');
  const [misses, setMisses] = useState('');
  const [penalties, setPenalties] = useState('');
  const [hits, setHits] = useState('');
  const [shots, setShots] = useState('');
  const [firearm, setFirearm] = useState('');
  const [notes, setNotes] = useState('');
  const [photoUri, setPhotoUri] = useState<string>();
  const [drillMisses, setDrillMisses] = useState('');
  const [standardIndex, setStandardIndex] = useState(0);
  const [distanceIndex, setDistanceIndex] = useState(0);
  const [typingAt, typing] = useTyping();

  useEffect(() => {
    if (drill) {
      setDrillMisses(''); setStandardIndex(0); setDistanceIndex(0);
      setTime(''); setStart({ first: '', splits: '' }); setPoints(''); setAHits(drill.rounds ? String(drill.rounds) : ''); setCHits(''); setDHits(''); setMisses('');
      setPenalties(''); setHits(drill.rounds ? String(drill.rounds) : ''); setShots(drill.rounds ? String(drill.rounds) : '');
      setFirearm(''); setNotes(''); setPhotoUri(undefined);
      if (editSession) {
        const missCount = Math.max(0, editSession.shots - editSession.hits);
        const raw = editSession.notes.match(/\(raw ([\d.]+) s\)/)?.[1];
        const parts = editSession.notes.split(' · ');
        setDistanceIndex(Math.max(0, drill.distanceChoices?.indexOf(editSession.distance ?? '') ?? 0));
        setStandardIndex(Math.max(0, drill.timeStandards?.findIndex((item) => parts.some((part) => part.includes(`(${item.label.toLowerCase()} `))) ?? 0));
        setStart(startText(editSession.shotTimes));
        setTime(raw ?? (editSession.timeSeconds !== undefined ? String(editSession.timeSeconds) : ''));
        setDrillMisses(drill.collection === 'Drill' && missCount ? String(missCount) : '');
        setPoints(editSession.points !== undefined ? String(editSession.points) : '');
        if (editSession.zoneHits) { setAHits(String(editSession.zoneHits.a)); setCHits(String(editSession.zoneHits.c || '')); setDHits(String(editSession.zoneHits.d || '')); setMisses(String(editSession.zoneHits.m || '')); }
        setPenalties(editSession.penalties ? String(editSession.penalties) : ''); setHits(String(editSession.hits)); setShots(String(editSession.shots));
        setFirearm(editSession.firearm ?? ''); setNotes(drill.collection === 'Drill' ? userNotes(editSession.notes) : editSession.notes); setPhotoUri(editSession.photoUri);
        return;
      }
      // the last saved run's Distance and Standard (app review I3, as the Skills keep theirs)
      loadEntrySetup(drill.id).then((kept) => {
        if (typeof kept?.distance === 'number' && kept.distance < (drill.distanceChoices?.length ?? 0)) setDistanceIndex(kept.distance);
        if (typeof kept?.standard === 'number' && kept.standard < (drill.timeStandards?.length ?? 0)) setStandardIndex(kept.standard);
      });
    }
  }, [drill, editSession]);

  if (!drill) return null;
  // Drills (user, 2026-11-26): total time and misses only, judged against the drill's printed time standard when it has one.
  const isDrill = drill.collection === 'Drill';
  const missCount = Math.max(0, Math.floor(Number(drillMisses) || 0));
  const standard = drill.timeStandards?.[standardIndex];
  // a drill shot at a distance you choose (the book drills, 2026-12-06; BAER Standard, 2026-12-08): the run keeps the distance
  const distance = drill.distanceChoices?.[distanceIndex];
  const drillTime = Number(time) || 0;
  const drillPassed = standard && drillTime > 0 ? (standard.under ? drillTime < standard.seconds : drillTime <= standard.seconds) && missCount === 0 : undefined;
  const standardText = standard ? `${standard.under ? 'under' : 'within'} ${standard.seconds.toFixed(2)} s with no misses` : '';
  // time-band drills (Triple Ten): misses add time, and the final time places the run in a level
  const finalTime = drillTime > 0 ? Math.round((drillTime + missCount * (drill.missPenaltySeconds ?? 0)) * 100) / 100 : 0;
  const level = drill.timeLevels && finalTime > 0 ? drill.timeLevels.find((band) => (band.under === undefined && band.atMost === undefined) || (band.under !== undefined && finalTime < band.under) || (band.atMost !== undefined && finalTime <= band.atMost)) : undefined;
  // what the page says of a time: nothing while it is still being typed (useTyping, as on the scorecards); what is saved never waits
  const typed = typingAt === undefined;
  const shownPass = typed ? drillPassed : undefined;
  // the first shot and splits under the time, as on the scorecards
  const shotTimes = startTimes(start.first, start.splits);
  const startDrop = <StartTimesDrop small {...start} onTyping={typing(0)} rounds={drill.rounds || undefined} time={time} onChange={({ time: next, ...text }) => { setTime(next); setStart(text); }} />;
  // (a time standard needs the time too: your own Pass/Fail drill was kept as a Fail without one, until 2026-12-26)
  const timeRequired = drill.scoring === 'Time' || drill.scoring === 'Hit Factor' || Boolean(drill.timeStandards);
  const pointsRequired = drill.scoring === 'Points';
  const usesZones = drill.scoring === 'Hit Factor';
  const zones = { a: Number(aHits) || 0, c: Number(cHits) || 0, d: Number(dHits) || 0, m: Number(misses) || 0 };
  const zoneShots = zones.a + zones.c + zones.d + zones.m;
  const zoneScoredHits = zones.a + zones.c + zones.d;
  const previewSession: TrainingSession = {
    id: 'preview', drillId: drill.id, completedAt: new Date().toISOString(), timeSeconds: (typed && Number(time)) || undefined,
    penalties: Number(penalties) || 0, hits: zoneScoredHits, shots: zoneShots, firearm: '', notes: '', zoneHits: zones,
  };
  const valid = (!timeRequired || Number(time) > 0 || (editSession !== undefined && !editSession.timeSeconds))
    && (!pointsRequired || points.trim() !== '')
    && (!usesZones || zoneShots > 0)
    && Number(hits) >= 0
    && Number(shots) >= 0;


  return (
    <Modal animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet" visible>
      <SafeAreaView style={styles.modalPage}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flexOne}>
          <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderText}><Eyebrow>{drill.name}</Eyebrow><Text style={styles.modalTitle}>{editSession ? 'Edit result' : 'Score a run'}</Text></View>
              <Pressable accessibilityLabel="Close" onPress={onClose} style={styles.closeButton}><Ionicons color={colors.text} name="close" size={24} /></Pressable>
            </View>
            {/* one Scorecard card, small capital labels and a Target photo card, as on the scorecards (app review S3, user 2026-12-12: "Yes, fix it") */}
            <Card style={styles.formCard}>
            <Text style={styles.formCardTitle}>Scorecard</Text>
            {isDrill ? (
              <>
                {/* the same Distance drop-down as the scorecards, first, as the scorecards put their choices first (user, 2026-12-08) */}
                {drill.distanceChoices && drill.distanceChoices.length > 1 && distance ? (
                  <Dropdown compact label="Distance" value={distance} options={drill.distanceChoices} onChange={(option: string) => setDistanceIndex(Math.max(0, drill.distanceChoices!.indexOf(option)))} />
                ) : null}
                <Field small keyboardType="decimal-pad" label={drill.missPenaltySeconds ? 'Raw time (seconds)' : 'Time (seconds)'} onChangeText={setTime} onTyping={typing(0)} placeholder="0.00" value={time} />
                {startDrop}
                <Field small keyboardType="number-pad" label="Misses (hits outside the required zone)" onChangeText={setDrillMisses} placeholder="0" value={drillMisses} />
                {drill.timeStandards && drill.timeStandards.length > 1 ? (
                  <Dropdown compact label="Standard" value={standardLabel(drill.timeStandards[standardIndex]!)} options={drill.timeStandards.map(standardLabel)}
                    onChange={(option) => setStandardIndex(Math.max(0, drill.timeStandards!.findIndex((item) => standardLabel(item) === option)))} />
                ) : null}
                {standard ? (
                  <Card style={styles.scorePreview}>
                    <View><Text style={styles.previewLabel}>Standard</Text><Text style={styles.drillStandardText}>{standardText}</Text></View>
                    <View><Text style={styles.previewLabel}>Result</Text><Text style={[styles.previewValue, shownPass === true && styles.drillPass, shownPass === false && styles.drillFail]}>{shownPass === undefined ? '—' : shownPass ? 'PASS' : 'FAIL'}</Text></View>
                  </Card>
                ) : null}
                {drill.timeLevels ? (
                  <Card style={styles.scorePreview}>
                    <View><Text style={styles.previewLabel}>{drill.missPenaltySeconds ? 'Final time' : 'Time'}</Text><Text style={styles.previewValue}>{typed && finalTime ? `${finalTime.toFixed(2)} s` : '—'}</Text></View>
                    <View><Text style={styles.previewLabel}>Level</Text><Text style={styles.previewValue}>{(typed && level?.label) || '—'}</Text></View>
                  </Card>
                ) : null}
                {drill.missPenaltySeconds ? <Text style={styles.drillFormHint}>Each miss adds {drill.missPenaltySeconds.toFixed(2)} seconds to the final time.</Text> : null}
              </>
            ) : null}
            {!isDrill && timeRequired ? <Field small keyboardType="decimal-pad" label="Time (seconds)" onChangeText={setTime} onTyping={typing(0)} placeholder="4.82" value={time} /> : null}
            {!isDrill && timeRequired ? startDrop : null}
            {!isDrill && pointsRequired ? <Field small keyboardType="decimal-pad" label="Points" onChangeText={setPoints} placeholder="28" value={points} /> : null}
            {isDrill ? null : usesZones ? (
              <>
                <Text style={styles.choiceLabel}>Scoring-zone hits</Text>
                <View style={styles.zoneGrid}>
                  <View style={styles.flexOne}><Field small keyboardType="number-pad" label="A" onChangeText={setAHits} value={aHits} /></View>
                  <View style={styles.flexOne}><Field small keyboardType="number-pad" label="C" onChangeText={setCHits} placeholder="0" value={cHits} /></View>
                  <View style={styles.flexOne}><Field small keyboardType="number-pad" label="D" onChangeText={setDHits} placeholder="0" value={dHits} /></View>
                  <View style={styles.flexOne}><Field small keyboardType="number-pad" label="M" onChangeText={setMisses} placeholder="0" value={misses} /></View>
                </View>
                <Card style={styles.scorePreview}>
                  <View><Text style={styles.previewLabel}>Points</Text><Text style={styles.previewValue}>{netPoints(previewSession)}</Text></View>
                  <View><Text style={styles.previewLabel}>Recorded shots</Text><Text style={styles.previewValue}>{zoneShots}{drill.rounds ? ` / ${drill.rounds}` : ''}</Text></View>
                  <View><Text style={styles.previewLabel}>Hit factor</Text><Text style={styles.previewValue}>{hitFactor(previewSession).toFixed(2)}</Text></View>
                </Card>
                {drill.rounds > 0 && zoneShots !== drill.rounds ? <Text style={styles.roundWarning}>Expected {drill.rounds} scored shots for this drill.</Text> : null}
              </>
            ) : (
              <View style={styles.formRow}>
                <View style={styles.flexOne}><Field small keyboardType="number-pad" label="Hits" onChangeText={setHits} value={hits} /></View>
                <View style={styles.flexOne}><Field small keyboardType="number-pad" label="Shots fired" onChangeText={setShots} value={shots} /></View>
              </View>
            )}
            {isDrill ? null : <Field small keyboardType="number-pad" label="Penalty points" onChangeText={setPenalties} placeholder="0" value={penalties} />}
            </Card>
            {/* the same photo buttons as the skill-builder scorecard: take one at the range or choose one; kept on the phone */}
            <Card style={styles.formCard}>
              <Text style={styles.formCardTitle}>Target photo</Text>
              <TargetPhotoField uri={photoUri} onChange={setPhotoUri} />
            </Card>
            <View style={styles.formFields}>
              <Field small autoCapitalize="words" label="Firearm (optional)" onChangeText={setFirearm} placeholder="e.g. Glock 19" value={firearm} />
              <Field small label="Notes (optional)" multiline onChangeText={setNotes} placeholder="What felt good? What should change next time?" value={notes} />
            </View>
            <View style={styles.formSubmit}>
              <PrimaryButton
                disabled={!valid}
                label="Save result"
                onPress={() => { if (isDrill) keepEntrySetup(drill.id, { distance: distanceIndex, standard: standardIndex }); onSave(isDrill ? {
                  drillId: drill.id,
                  timeSeconds: (drill.missPenaltySeconds ? finalTime : drillTime) || undefined,
                  penalties: 0,
                  hits: Math.max(0, drill.rounds - missCount),
                  shots: drill.rounds,
                  firearm: firearm.trim(),
                  distance,
                  notes: [distance ?? '', standard ? `${drillPassed ? 'Pass' : 'Fail'} (${standard.label.toLowerCase()} ${standardText})` : '', level ? `${level.label} (raw ${drillTime.toFixed(2)} s)` : '', missCount ? `${missCount} miss${missCount === 1 ? '' : 'es'}` : '', notes.trim()].filter(Boolean).join(' · '),
                  photoUri, shotTimes,
                } : {
                  drillId: drill.id,
                  timeSeconds: time ? Number(time) : undefined,
                  points: points ? Number(points) : undefined,
                  zoneHits: usesZones ? zones : undefined,
                  penalties: Number(penalties) || 0,
                  hits: usesZones ? zoneScoredHits : Number(hits) || 0,
                  shots: usesZones ? zoneShots : Number(shots) || 0,
                  firearm: firearm.trim(),
                  notes: notes.trim(),
                  photoUri, shotTimes: timeRequired ? shotTimes : undefined,
                }); }}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

// editDrill (first-time user review item 4, user 2026-12-13): one of your own drills, its answers filled in; Save changes keeps its id,
// so its saved results stay with it. Pass/Fail asks for a par time, kept as the drill's time standard: Log a result then shows the
// Standard card (PASS within the par time with no misses), as on Three Sevens.
function CreateDrillModal({ visible, editDrill, onClose, onSave }: { visible: boolean; editDrill?: Drill; onClose: () => void; onSave: (drill: Drill) => void }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [course, setCourse] = useState('');
  const [distance, setDistance] = useState('7');
  const [rounds, setRounds] = useState('6');
  const [category, setCategory] = useState<DrillCategory>('Accuracy');
  const [scoring, setScoring] = useState<Drill['scoring']>('Time');
  const [targetFormat, setTargetFormat] = useState<TargetFormat>('Printable 8.5×11');
  const [par, setPar] = useState('');

  useEffect(() => {
    if (visible && editDrill) {
      setName(editDrill.name); setDescription(editDrill.description); setCourse(editDrill.courseOfFire); setDistance(String(editDrill.distanceYards));
      setRounds(String(editDrill.rounds)); setCategory(editDrill.category); setScoring(editDrill.scoring); setTargetFormat(editDrill.targetFormat ?? 'Printable 8.5×11');
      setPar(editDrill.timeStandards?.[0] ? String(editDrill.timeStandards[0].seconds) : '');
    } else if (visible) {
      setName(''); setDescription(''); setCourse(''); setDistance('7'); setRounds('6'); setCategory('Accuracy'); setScoring('Time'); setTargetFormat('Printable 8.5×11'); setPar('');
    }
  }, [visible, editDrill]);
  const parSeconds = Number(par) || 0;

  return (
    <Modal animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet" visible={visible}>
      <SafeAreaView style={styles.modalPage}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flexOne}>
          <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
            <View style={styles.modalHeader}>
              <View><Eyebrow>Make it yours</Eyebrow><Text style={styles.modalTitle}>{editDrill ? 'Edit drill' : 'Create a drill'}</Text></View>
              <Pressable accessibilityLabel="Close" onPress={onClose} style={styles.closeButton}><Ionicons color={colors.text} name="close" size={24} /></Pressable>
            </View>
            <Field autoFocus label="Drill name" onChangeText={setName} placeholder="My accuracy standard" value={name} />
            <Field label="Short description" multiline onChangeText={setDescription} placeholder="What skill does this drill develop?" value={description} />
            <Field label="Course of fire" multiline onChangeText={setCourse} placeholder="Starting position, target, sequence, and success criteria" value={course} />
            <Dropdown label="Category" value={category} options={categories.slice(1)} onChange={(item) => setCategory(item as DrillCategory)} />
            <Dropdown label="Scoring" value={scoring} options={['Time', 'Points', 'Hit Factor', 'Pass/Fail']} onChange={(item) => setScoring(item as Drill['scoring'])} />
            {scoring === 'Pass/Fail' ? <Field keyboardType="decimal-pad" label="Par time (seconds)" onChangeText={setPar} placeholder="0.00" value={par} /> : null}
            <Dropdown label="Target format" value={targetFormat} options={['Printable 8.5×11', 'USPSA/IPSC']} onChange={(item) => setTargetFormat(item as TargetFormat)} />
            <View style={styles.formRow}>
              <View style={styles.flexOne}><Field keyboardType="number-pad" label="Distance (yards)" onChangeText={setDistance} value={distance} /></View>
              <View style={styles.flexOne}><Field keyboardType="number-pad" label="Round count" onChangeText={setRounds} value={rounds} /></View>
            </View>
            <PrimaryButton
              disabled={!name.trim() || !description.trim() || !course.trim() || (scoring === 'Pass/Fail' && parSeconds <= 0)}
              label={editDrill ? 'Save changes' : 'Create drill'}
              onPress={() => onSave({
                id: editDrill?.id ?? `custom-${Date.now()}`,
                name: name.trim(),
                description: description.trim(),
                courseOfFire: course.trim(),
                category,
                scoring,
                distanceYards: Number(distance) || 0,
                rounds: Number(rounds) || 0,
                builtIn: false,
                collection: 'Drill',
                targetFormat,
                ...(scoring === 'Pass/Fail' ? { timeStandards: [{ label: 'Standard', seconds: parSeconds }] } : {}),
              })}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

function TabBar({ active, onChange }: { active: Tab; onChange: (tab: Tab) => void }) {
  const tabs: Array<{ label: Tab; icon: keyof typeof Ionicons.glyphMap }> = [
    { label: 'Home', icon: 'grid-outline' },
    { label: 'Train', icon: 'locate-outline' },
    { label: 'History', icon: 'stats-chart-outline' },
    { label: 'Resources', icon: 'folder-open-outline' },
  ];
  return (
    <View style={styles.tabBar}>
      {tabs.map((tab) => {
        const selected = tab.label === active;
        return (
          <Pressable key={tab.label} onPress={() => onChange(tab.label)} style={styles.tabItem}>
            <Ionicons color={selected ? colors.accent : colors.muted} name={tab.icon} size={22} />
            <Text style={[styles.tabLabel, selected && styles.tabLabelActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Resources arranged like Train (user approved, 2026-12-08): the rulebook first, then each file under the section of the entry that
// uses it, named "For <entry>"; zeroing targets and files with no entry in the app after them. Classifier briefs stay on their
// classifier pages. The page opens on one tile per category (user, 2026-12-08: "let's add tiles to select the desired category").
function ResourceLibrary({ resources, drills }: { resources: TrainingResource[]; drills: Drill[] }) {
  const [search, setSearch] = useState('');
  const [openGroup, setOpenGroup] = useState<string>();
  const query = squash(search);
  const sectionOf: Partial<Record<Drill['collection'], Category>> = {
    Drill: { label: 'Drills', order: 0, icon: 'flash-outline', description: 'Targets for the drills in Train.' },
    Standard: { label: 'Standards', order: 1, icon: 'ribbon-outline', description: 'Briefs, targets and scoring cards for the standards.' },
    Assessment: { label: 'Assessments', order: 2, icon: 'clipboard-outline', description: 'Scorecards and briefs for the assessments.' },
  };
  const drillOrder = (drill: Drill) => drill.collection === 'Drill' ? drillGroup(drill).order * 1000 + drills.indexOf(drill) : drills.indexOf(drill);
  const all = resources.map((resource) => {
    const users = drills.filter((drill) => drill.resourceId === resource.id || drill.extraResourceIds?.includes(resource.id));
    const first = users[0];
    const group: Category = resource.kind === 'Rules' ? { label: 'Rules', order: -1, icon: 'book-outline', description: 'The USPSA rulebook.' }
      : first && sectionOf[first.collection] ? sectionOf[first.collection]!
        : resource.id.startsWith('zero-') ? { label: 'Zeroing targets', order: 3, icon: 'scan-outline', description: 'Targets for zeroing a red dot.' }
          : { label: 'Other drills and targets', order: 4, icon: 'folder-outline', description: 'More drills and targets to print.' };
    const subtitle = users.length ? `For ${users.map((drill) => drill.name).join(' and ')}` : resource.publisher;
    return { resource, group, subtitle, order: first ? drillOrder(first) : 0 };
  });
  const sortGroups = (list: ReturnType<typeof groupItems<(typeof all)[number]>>) => {
    list.forEach((group) => group.items.sort((x, y) => x.order - y.order));
    return list;
  };
  const tiles = groupItems(all, (item) => item.group);
  const items = all.filter((item) => (!openGroup || item.group.label === openGroup)
    && (!query || squash(`${item.resource.title} ${item.resource.publisher} ${item.subtitle}`).includes(query)));
  const groups = sortGroups(groupItems(items, (item) => (openGroup ? { label: '', order: 0 } : item.group)));
  const showTiles = !openGroup && !query;

  return (
    <ScrollView contentContainerStyle={styles.screenContent} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <View style={styles.headerTitleGroup}>
          {openGroup ? (
            <Pressable onPress={() => setOpenGroup(undefined)} style={styles.backButton}>
              <Ionicons color={colors.text} name="chevron-back" size={24} />
            </Pressable>
          ) : null}
          <View style={styles.headerTitleText}>
            <Eyebrow>{openGroup ? 'Resource library' : 'Print and train'}</Eyebrow>
            <Text style={styles.pageTitle}>{openGroup ?? 'Resource library'}</Text>
          </View>
        </View>
      </View>
      {openGroup ? null : (
        <View style={styles.searchWrap}>
          <Field label="Search" placeholder="File, drill or publisher" value={search} onChangeText={setSearch} autoCapitalize="none" autoCorrect={false} />
        </View>
      )}
      {showTiles ? (
        <View style={[styles.trainingSectionGrid, styles.categoryGrid]}>
          {tiles.map((group) => (
            <SectionTile key={group.label} icon={group.icon ?? 'folder-outline'} title={group.label} description={group.description ?? ''}
              count={`${group.items.length} ${group.items.length === 1 ? 'file' : 'files'}`} onPress={() => setOpenGroup(group.label)} />
          ))}
        </View>
      ) : (
        <>
          <Text style={styles.resultCount}>{items.length} {items.length === 1 ? 'file' : 'files'}</Text>
          {groups.map((group) => (
            <View key={group.label || 'all'}>
              {group.label ? <Text style={styles.groupHeader}>{group.label} · {group.items.length}</Text> : null}
              <View style={styles.cardList}>
                {group.items.map(({ resource, subtitle }) => (
                  <Pressable key={resource.id} onPress={() => openTrainingResource(resource)}>
                    <Card style={styles.resourceCard}>
                      {/* a small picture of the file, drawn like the entry pages' file pictures (app review I7) */}
                      {resource.preview ? (
                        <View style={styles.fileThumbSlot}>
                          <Image resizeMode="contain" source={resource.preview} style={[styles.previewImage, { height: 56, width: Math.min(72, Math.round(56 * (resource.previewAspect ?? 1.29))) }]} />
                        </View>
                      ) : <View style={styles.fileThumbSlot}><View style={styles.fileIcon}><Text style={styles.fileType}>{resource.fileType}</Text></View></View>}
                      <View style={styles.flexOne}>
                        <Text style={styles.cardTitle}>{resource.title}</Text>
                        <Text style={styles.resourcePublisher}>{subtitle}</Text>
                        {resource.preview ? <Text style={styles.fileTypeLine}>{resource.fileType}</Text> : null}
                      </View>
                      <Ionicons color={colors.accent} name="open-outline" size={20} />
                    </Card>
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}

async function openTrainingResource(resource: TrainingResource) {
  try {
    const asset = Asset.fromModule(resource.asset);
    await asset.downloadAsync();
    const uri = asset.localUri ?? asset.uri;
    // the phone's home-screen app has no back button, so files open in the app's own viewer (user, 2026-12-06)
    if (Platform.OS === 'web') {
      showDocument(resource, uri);
      return;
    }
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { dialogTitle: resource.title, mimeType: resourceMimeType(resource.fileType) });
      return;
    }
    await Linking.openURL(uri);
  } catch {
    notice('Unable to open file', 'This file could not be opened. Try again.');
  }
}

function resourceMimeType(type: TrainingResource['fileType']) {
  if (type === 'PDF') return 'application/pdf';
  if (type === 'DOCX') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (type === 'XLSX') return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  return 'image/png';
}

function Meta({ icon, text, accent = false }: { icon: keyof typeof Ionicons.glyphMap; text: string; accent?: boolean }) {
  return <View style={styles.meta}><Ionicons color={accent ? colors.accent : colors.muted} name={icon} size={12} /><Text style={[styles.metaText, accent && styles.metaAccent]}>{text}</Text></View>;
}

function ResultRow({ drill, session }: { drill: Drill; session: TrainingSession }) {
  return (
    <Card style={styles.resultRow}>
      <View style={styles.resultIcon}><Ionicons color={colors.success} name="checkmark" size={18} /></View>
      <View style={styles.flexOne}><Text style={styles.cardTitle}>{drill.name}</Text><Text style={styles.resultDate}>{[formatShortDate(session.completedAt), countLine(session, drill)].filter(Boolean).join(' · ')}</Text></View>
      <Text style={styles.resultMetric}>{formatMetric(session, drill)}</Text>
    </Card>
  );
}

function EmptyState({ icon, title, text, button, onPress }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string; button: string; onPress: () => void }) {
  return (
    <Card style={styles.emptyCard}>
      <View style={styles.emptyIcon}><Ionicons color={colors.accent} name={icon} size={27} /></View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{text}</Text>
      <SecondaryButton label={button} onPress={onPress} />
    </Card>
  );
}

function SafetyNote({ compact = false }: { compact?: boolean }) {
  return (
    <View style={[styles.safetyNote, compact && styles.safetyCompact]}>
      <Ionicons color={colors.muted} name="shield-checkmark-outline" size={20} />
      <Text style={styles.safetyText}>Follow all range rules. Dry fire: unload, and keep live ammunition out of the room.</Text>
    </View>
  );
}

function categoryIcon(category: DrillCategory): keyof typeof Ionicons.glyphMap {
  if (category === 'Accuracy') return 'locate-outline';
  if (category === 'Speed') return 'flash-outline';
  if (category === 'Draw') return 'arrow-up-circle-outline';
  if (category === 'Reload') return 'reload-outline';
  if (category === 'Movement') return 'footsteps-outline';
  return 'home-outline';
}

// Search ignores case, spaces and punctuation, so "0308", "03 08" and "take em" all match.
function squash(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '');
}

// A category of a list: its tile (icon, name, a short description) and its place in the order.
type Category = { label: string; order: number; icon?: keyof typeof Ionicons.glyphMap; description?: string };

// Puts items into their categories, in the categories' order (items keep their own order inside each).
function groupItems<T>(items: T[], categoryOf: (item: T) => Category) {
  return items.reduce<Array<Category & { items: T[] }>>((list, item) => {
    const category = categoryOf(item);
    const existing = list.find((group) => group.label === category.label);
    if (existing) existing.items.push(item);
    else list.push({ ...category, items: [item] });
    return list;
  }, []).sort((x, y) => x.order - y.order);
}

// Train's list order (user, 2026-12-16: "Proceed with option 1", focus then source). Skills run in the training-focus order of the
// focus filter and the range plans, and in the book's page order inside each focus (skillBookPages). Drills, Assessments and
// Standards run by source A to Z (each row's source logo), then by name; Practical Shooting Training's entries keep the book's order
// (the order they are listed in), and entries with no source (your own drills) come last. Classifiers keep their stage-number order.
// Train list order: Skills by training focus, then the book's page order; every other list A to Z by the name on its row, your own
// entries last (user, 2026-12-16: "Proceed with option 1", then "It doesn't appear that the alphabetical order code pushed": the rows
// show no source, so a source-first order read as no order)
function trainOrder(items: Drill[]): Drill[] {
  const focusRank = (drill: Drill) => (drill.skillArea ? skillAreaOrder.indexOf(drill.skillArea) : skillAreaOrder.length);
  const page = (drill: Drill) => skillBookPages[drill.id] ?? 999;
  return items.slice().sort((a, b) => {
    if (a.collection === 'Skill Builder' && b.collection === 'Skill Builder') return focusRank(a) - focusRank(b) || page(a) - page(b);
    if (a.builtIn !== b.builtIn) return a.builtIn ? -1 : 1;
    return a.name.localeCompare(b.name, 'en', { numeric: true, sensitivity: 'base' });
  });
}

// The Skills list's headings: one per training focus, in the focus filter's order
function skillHeading(drill: Drill): Category {
  const area = drill.skillArea ?? 'Stage Skills';
  return { label: area, order: skillAreaOrder.indexOf(area) };
}

// The Drills categories, as the Drills tile describes the section: printable targets, cold starts, hit-factor drills
function drillGroup(drill: Drill): Category {
  if (!drill.builtIn) return { label: 'Your drills', order: 3, icon: 'create-outline', description: 'Drills you made with the + button.' };
  if (drill.drillType === 'Cold Start') return { label: 'Cold starts', order: 1, icon: 'snow-outline', description: 'Tests shot once, cold.' };
  if (drill.scoring === 'Hit Factor') return { label: 'Hit-factor drills', order: 2, icon: 'flash-outline', description: 'Practical Shooting Training drills on USPSA targets.' };
  return { label: 'Printable targets', order: 0, icon: 'print-outline', description: 'Print the target sheet; timed runs.' };
}

// One tile of a page of categories (Train, Drills, Resources): icon, name, description and how many entries it holds.
// Train's tiles fit on one iPhone screen without scrolling (user, 2026-12-14: "make the tiles under the Train tile fit on one screen"):
// a smaller icon beside the text, the count on the title's line, no fixed tall height. Shared by Train, the Drills categories and Resources.
function SectionTile({ icon, title, description, count, highlight = false, onPress }: { icon: keyof typeof Ionicons.glyphMap; title: string; description: string; count?: string; highlight?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.trainingSectionPressable, pressed && styles.homeDestinationPressed]}>
      <Card style={[styles.trainingSectionCard, highlight && styles.activePlanCard]}>
        <View style={styles.trainingSectionIcon}><Ionicons color={colors.accent} name={icon} size={22} /></View>
        <View style={styles.flexOne}>
          <View style={styles.trainingSectionTitleRow}>
            <Text style={styles.trainingSectionTitle}>{title}</Text>
            {count ? <Text style={styles.trainingSectionCount}>{count}</Text> : null}
          </View>
          <Text style={styles.trainingSectionText}>{description}</Text>
        </View>
        <Ionicons color={colors.muted} name="chevron-forward" size={20} />
      </Card>
    </Pressable>
  );
}

function drillTypeLabel(drill: Drill) {
  return drill.drillType === 'Cold Start' ? 'Cold start' : undefined;
}

function drillIcon(drill: Drill): keyof typeof Ionicons.glyphMap {
  if (drill.drillType === 'Cold Start') return 'snow-outline';
  return categoryIcon(drill.category);
}

// The list row's distance: the nearest to the farthest the entry is shot from, in the source's own unit ("3–25 m", "5–25 yd"), read
// from the strings' titles ("String 6 - 10 to 20 meters"), their start steps ("1. Start at 5 meters."), the places they then move to
// ("3. Move to 10 yards", "4. At the 3-yard line", "closer than 3 yards") or the Distance drop-down; one distance shows alone, and a
// yard entry's own yardage counts as its farthest (app review S14).
// A source's own mark on its list rows, in place of the category icon (app review S14): cut from the logos the user sent (P1T from
// its own site; the Candle Challenge's cartoon patch is too detailed, so a plain candle) and redrawn in the accent gold on the usual
// icon tile; 90 px, which is 3 px per point of the 30-point mark. Originals are in tools/source-logos.
// an entry's tile: its source's mark, else its category icon (lists and History)
function EntryTile({ drill }: { drill: Drill }) {
  return drill.source && sourceLogos[drill.source] ? (
    <View style={styles.drillIcon}>
      <Image accessibilityLabel={`${drill.source} logo`} resizeMode="contain" source={sourceLogos[drill.source]} style={styles.sourceLogo} />
    </View>
  ) : (
    <View style={styles.drillIcon}>
      <Ionicons color={colors.accent} name={drillIcon(drill)} size={22} />
    </View>
  );
}

const sourceLogos: Record<string, number> = {
  'T.REX ARMS': require('./assets/ui/source-logos/trex-arms.png'),
  'Xray Alpha': require('./assets/ui/source-logos/xray-alpha.png'),
  'P1T': require('./assets/ui/source-logos/p1t.png'),
  'J3 Tactical': require('./assets/ui/source-logos/j3-tactical.png'),
  'Atrium Performance': require('./assets/ui/source-logos/atrium-performance.png'),
  'Bill Wilson': require('./assets/ui/source-logos/wilson-combat.png'),
  'IBX Tactical': require('./assets/ui/source-logos/ibx-tactical.png'),
  'Norstar Kinetics': require('./assets/ui/source-logos/norstar-kinetics.png'),
  'Candle Ghostshooter': require('./assets/ui/source-logos/candle-ghostshooter.png'),
  'Raven Wing': require('./assets/ui/source-logos/raven-wing.png'),
  'Achilles Heel Tactical': require('./assets/ui/source-logos/achilles-heel-tactical.png'),
  'Manzano Tactical': require('./assets/ui/source-logos/manzano-tactical.png'),
  'Tier 1 Concealed': require('./assets/ui/source-logos/tier-1-concealed.png'),
  'Monsoon Tactical': require('./assets/ui/source-logos/monsoon-tactical.png'),
  'BAER Solutions': require('./assets/ui/source-logos/baer-solutions.png'),
  // user's logos, 2026-12-14 (tools/source-logos/make_marks.py); the PSTG K Standards credit Ben Stoeger, whose group PSTG is
  'Gateway Defense': require('./assets/ui/source-logos/gateway-defense.png'),
  'Velox Training Group': require('./assets/ui/source-logos/velox-training-group.png'),
  'SpecTrain': require('./assets/ui/source-logos/spectrain.png'),
  'Modern Samurai Project': require('./assets/ui/source-logos/modern-samurai-project.png'),
  'Ben Stoeger': require('./assets/ui/source-logos/pstg.png'),
};

function distanceSpan(drill: Drill) {
  const found: Array<{ value: number; unit: 'yd' | 'm' }> = [];
  const add = (value: string | undefined, unit: string | undefined) => found.push({ value: Number(value), unit: /^m/.test(unit ?? '') ? 'm' : 'yd' });
  for (const m of drill.courseOfFire.matchAll(/^String \d+\s*-\s*(\d+)(?: to (\d+))? (yards|meters)\b/gm)) { add(m[1], m[3]); if (m[2]) add(m[2], m[3]); }
  for (const m of drill.courseOfFire.matchAll(/^\d+\. Start (?:standing )?at (\d+) (yards|meters)\b/gm)) add(m[1], m[2]);
  for (const m of drill.courseOfFire.matchAll(/(?:^\d+\. (?:Move to|At) (?:the )?|\bcloser than )(\d+)[ -](yard|meter)/gm)) add(m[1], m[2]);
  for (const choice of drill.distanceChoices ?? []) { const m = choice.match(/(\d+) (yd|m)\b/); if (m) add(m[1], m[2]); }
  if (!found.length) return undefined;
  const unit = found[0]!.unit; const values = found.filter((item) => item.unit === unit).map((item) => item.value);
  // The entry's own yardage is its farthest target (Raven Wing starts at 5 yd, shoots out to 25); a metric entry's is converted, so skipped.
  if (unit === 'yd' && drill.distanceYards) values.push(drill.distanceYards);
  const low = Math.min(...values), high = Math.max(...values);
  return low === high ? `${low} ${unit}` : `${low}–${high} ${unit}`;
}

function distanceLabel(drill: Drill) {
  const span = distanceSpan(drill);
  if (span) return span;
  if (drill.distanceYards) return `${drill.distanceYards} yd`;
  // a dry Skills drill is done at the range during training (Spot to Spot Transitions), not at home
  return drill.category === 'Dry Fire' && drill.collection !== 'Skill Builder' ? 'At home' : 'Variable distance';
}

function roundsLabel(drill: Drill) {
  if (drill.rounds) return `${drill.rounds} ${drill.rounds === 1 ? 'round' : 'rounds'}`;
  return drill.category === 'Dry Fire' ? 'Dry fire' : 'Variable rounds';
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: colors.background, flex: 1 },
  safeAreaWebTabs: { paddingBottom: 0 },
  appShell: { flex: 1 },
  flexOne: { flex: 1 },
  loading: { alignItems: 'center', flex: 1, gap: 16, justifyContent: 'center' },
  loadingText: { color: colors.muted, fontSize: 15 },
  screenContent: { paddingBottom: 32, paddingHorizontal: 20, paddingTop: 24 },
  activePlanCard: { borderColor: colors.accent, borderWidth: 1.5 },
  procedureStringBlock: { gap: 12 },
  rangeNote: { alignItems: 'center', backgroundColor: colors.accentSoft, borderColor: colors.accent, borderRadius: 8, borderWidth: 1, flexDirection: 'row', gap: 8, marginBottom: 12, paddingHorizontal: 12, paddingVertical: 8 },
  rangeNoteText: { color: colors.accent, flex: 1, fontSize: 12, fontWeight: '800' },
  headerRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  headerTitleGroup: { alignItems: 'center', flexDirection: 'row', flexShrink: 1, gap: 12 },
  headerTitleText: { flexShrink: 1 }, // a long title wraps instead of running off the page (app review I4)
  backButton: { alignItems: 'center', backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 22, borderWidth: 1, height: 44, justifyContent: 'center', width: 44 },
  pageTitle: { color: colors.text, fontSize: 29, fontWeight: '900', letterSpacing: -0.8, marginTop: 4 },
  roundButton: { alignItems: 'center', backgroundColor: colors.accent, borderRadius: 22, height: 44, justifyContent: 'center', width: 44 },
  homeHubContent: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  homeHubInner: { alignSelf: 'center', maxWidth: 540, width: '100%' },
  homeMark: { alignItems: 'center', backgroundColor: colors.accent, borderRadius: 24, height: 48, justifyContent: 'center', marginBottom: 20, width: 48 },
  homeSubtitle: { color: colors.muted, fontSize: 15, marginTop: 8 },
  homeGrid: { gap: 12, marginTop: 28, width: '100%' },
  homeDestinationPressable: { width: '100%' },
  homeDestinationPressed: { opacity: 0.72 },
  homeDestinationCard: { minHeight: 142, position: 'relative' },
  homeDestinationIcon: { alignItems: 'center', backgroundColor: colors.accentSoft, borderRadius: 14, height: 44, justifyContent: 'center', marginBottom: 12, width: 44 },
  homeDestinationTitle: { color: colors.text, fontSize: 18, fontWeight: '900' },
  homeDestinationText: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 4, paddingRight: 20 },
  homeDestinationArrow: { position: 'absolute', right: 14, top: 16 },
  trainingSectionGrid: { gap: 8, marginTop: 4 },
  categoryGrid: { marginTop: 20 },
  trainingSectionPressable: { width: '100%' },
  trainingSectionCard: { alignItems: 'center', flexDirection: 'row', gap: 12, minHeight: 68, paddingVertical: 10 },
  trainingSectionIcon: { alignItems: 'center', backgroundColor: colors.accentSoft, borderRadius: 12, height: 40, justifyContent: 'center', width: 40 },
  trainingSectionTitleRow: { alignItems: 'baseline', flexDirection: 'row', gap: 8, justifyContent: 'space-between' },
  trainingSectionTitle: { color: colors.text, flexShrink: 1, fontSize: 17, fontWeight: '900' },
  trainingSectionText: { color: colors.muted, fontSize: 12, lineHeight: 16, marginTop: 2 },
  trainingSectionCount: { color: colors.accent, flexShrink: 0, fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
  bodyText: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  formCard: { gap: 12, marginBottom: 12 },
  formCardTitle: { color: colors.text, fontSize: 18, fontWeight: '900' },
  formFields: { gap: 12 },
  libraryIntro: { color: colors.muted, fontSize: 15, lineHeight: 22, marginBottom: 20, marginTop: 8 },
  metadataRow: { alignItems: 'center', columnGap: 8, flexDirection: 'row', flexWrap: 'wrap', marginTop: 4, rowGap: 4 },
  meta: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  metaText: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  metaAccent: { color: colors.accent },
  cardList: { gap: 12 },
  resultRow: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  resultIcon: { alignItems: 'center', backgroundColor: colors.successSoft, borderRadius: 15, height: 30, justifyContent: 'center', width: 30 },
  cardTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  resultDate: { color: colors.muted, fontSize: 12, marginTop: 4 },
  resultMetric: { color: colors.accent, fontSize: 18, fontWeight: '900' },
  historyMetric: { color: colors.accent, fontSize: 15, fontWeight: '900' },
  historyRow: { alignItems: 'center', flexDirection: 'row', gap: 8, minHeight: 56 },
  historyRowDivider: { borderTopColor: colors.border, borderTopWidth: 1, marginTop: 12, paddingTop: 12 },
  historyDetails: { marginTop: 4 },
  safetyNote: { alignItems: 'flex-start', flexDirection: 'row', gap: 12, marginHorizontal: 4, marginTop: 32 },
  safetyCompact: { marginBottom: 16 },
  safetyText: { color: colors.muted, flex: 1, fontSize: 12, lineHeight: 19 },
  filterRow: { gap: 8, paddingRight: 20 },
  filterGap: { marginTop: 20 },
  filterLabel: { color: colors.muted, fontSize: 12, fontWeight: '900', letterSpacing: 1.1, marginBottom: 8, marginTop: 20, textTransform: 'uppercase' },
  searchWrap: { marginTop: 16 },
  groupHeader: { color: colors.text, fontSize: 13, fontWeight: '900', letterSpacing: 0.8, marginBottom: 12, marginTop: 24, textTransform: 'uppercase' },
  resultCount: { color: colors.muted, fontSize: 12, fontWeight: '700', marginBottom: 12, marginTop: 20, textTransform: 'uppercase' },
  drillCard: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  drillIcon: { alignItems: 'center', backgroundColor: colors.accentSoft, borderRadius: 14, height: 46, justifyContent: 'center', width: 46 },
  sourceLogo: { height: 30, width: 30 },
  classifierIcon: { alignItems: 'center', backgroundColor: colors.accentSoft, borderRadius: 14, height: 46, justifyContent: 'center', width: 58 },
  classifierStage: { color: colors.accent, fontSize: 12, fontWeight: '900' },
  inlineTitleRow: { alignItems: 'center', flexDirection: 'row', gap: 8, justifyContent: 'space-between' },
  historySummary: { alignItems: 'center', backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 14, borderWidth: 1, flexDirection: 'row', justifyContent: 'space-around', marginTop: 24, paddingVertical: 20 },
  summaryValue: { color: colors.text, fontSize: 22, fontWeight: '900', textAlign: 'center' },
  summaryLabel: { color: colors.muted, fontSize: 12, marginTop: 2, textAlign: 'center' },
  summaryDivider: { backgroundColor: colors.border, height: 32, width: 1 },
  resultTopRow: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  resultDetails: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 16 },
  zoneSummary: { color: colors.accent, fontSize: 12, fontWeight: '800' },
  historyNotes: { borderTopColor: colors.border, borderTopWidth: 1, color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 16, paddingTop: 12 },
  targetThumb: { borderRadius: 8, height: 120, marginTop: 12, width: '100%' },
  resultActions: { flexDirection: 'row', gap: 8, justifyContent: 'flex-end', marginTop: 12 },
  resultEditText: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  resultDelete: { alignItems: 'center', borderColor: colors.border, borderRadius: 999, borderWidth: 1, flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingVertical: 8 },
  resultDeleteText: { color: colors.danger, fontSize: 13, fontWeight: '700' },
  emptyCard: { alignItems: 'center', padding: 24 },
  emptyIcon: { alignItems: 'center', backgroundColor: colors.accentSoft, borderRadius: 24, height: 48, justifyContent: 'center', marginBottom: 16, width: 48 },
  emptyTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  emptyText: { color: colors.muted, fontSize: 13, lineHeight: 19, marginBottom: 20, marginTop: 8, textAlign: 'center' },
  tabBar: { backgroundColor: colors.surface, borderTopColor: colors.border, borderTopWidth: 1, flexDirection: 'row', paddingBottom: Platform.OS === 'android' ? 8 : Platform.OS === 'web' ? 'calc(4px + env(safe-area-inset-bottom))' as unknown as number : 4, paddingTop: 12 },
  // at least 44 x 44 for every tap target (app review S13, user 2026-12-12: "Yes")
  tabItem: { alignItems: 'center', flex: 1, gap: 3, justifyContent: 'center', minHeight: 48 },
  tabLabel: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  tabLabelActive: { color: colors.accent },
  previewRow: { alignItems: 'flex-start', flexDirection: 'row', gap: 12, justifyContent: 'center' },
  previewImage: { backgroundColor: colors.white, borderColor: colors.border, borderRadius: 6, borderWidth: 1 },
  resourceAction: { gap: 8, marginTop: 12 },
  sourceText: { color: colors.muted, fontSize: 12, textAlign: 'center' },
  // centred and small like the credit under file buttons (app review S9, user 2026-12-12: "Yes")
  detailSourceText: { color: colors.muted, fontSize: 12, textAlign: 'center', marginTop: 12 },
  resourceCard: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  fileIcon: { alignItems: 'center', backgroundColor: colors.accentSoft, borderRadius: 14, height: 42, justifyContent: 'center', width: 48 },
  fileType: { color: colors.accent, fontSize: 12, fontWeight: '900' },
  fileThumbSlot: { alignItems: 'center', width: 72 },
  fileTypeLine: { color: colors.accent, fontSize: 12, fontWeight: '900', marginTop: 4 },
  resourcePublisher: { color: colors.muted, fontSize: 12, marginTop: 4 },
  modalPage: { backgroundColor: colors.background, flex: 1 },
  modalContent: { paddingBottom: 36, paddingHorizontal: 20, paddingTop: 20 },
  modalHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  detailPills: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'flex-end' },
  closeButton: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: 22, height: 44, justifyContent: 'center', width: 44 },
  modalTitle: { color: colors.text, fontSize: 22, fontWeight: '900', marginTop: 3 },
  modalHeaderText: { flex: 1, paddingRight: 12 },
  detailTitle: { color: colors.text, fontSize: 29, fontWeight: '900', letterSpacing: -1 },
  detailDescription: { color: colors.muted, fontSize: 15, lineHeight: 22, marginTop: 8 },
  // the links under your range plans (RangePlans.tsx linkRow / link), on your own drills' pages
  drillLinkRow: { flexDirection: 'row', gap: 20, justifyContent: 'center', marginTop: 12 },
  drillLink: { color: colors.accent, fontSize: 13, fontWeight: '800' },
  courseText: { color: colors.text, fontSize: 15, lineHeight: 23 },
  classifierInfo: { marginTop: 20 },
  suggestionList: { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 14, borderWidth: 1, marginTop: -4, overflow: 'hidden' },
  suggestionRow: { alignItems: 'center', flexDirection: 'row', gap: 12, minHeight: 46, paddingHorizontal: 16, paddingVertical: 12 },
  suggestionDivider: { borderTopColor: colors.border, borderTopWidth: 1 },
  suggestionPressed: { backgroundColor: colors.surface },
  suggestionStage: { color: colors.accent, fontSize: 13, fontVariant: ['tabular-nums'], fontWeight: '900', width: 44 },
  suggestionName: { color: colors.text, flex: 1, fontSize: 15, fontWeight: '700' },
  suggestionEmpty: { color: colors.muted, fontSize: 15, padding: 16 },
  classifierDetailRow: { borderBottomColor: colors.border, borderBottomWidth: 1, gap: 4, paddingVertical: 12 },
  classifierDetailLabel: { color: colors.muted, fontSize: 12, fontWeight: '900', letterSpacing: 0.8, textTransform: 'uppercase' },
  classifierDetailValue: { color: colors.text, fontSize: 15, fontWeight: '800' },
  classifierSetupNote: { color: colors.muted, fontSize: 12, lineHeight: 18, paddingTop: 12 },
  stringCombinedCard: { alignItems: 'stretch', flexDirection: 'row', gap: 12, marginBottom: 8 },
  trainCard: { gap: 16, marginBottom: 8 },
  nextCard: { borderColor: colors.accent, borderWidth: 2 },
  unitTitleRow: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  enteredTag: { color: colors.success, fontSize: 12, fontWeight: '900' },
  nextTag: { backgroundColor: colors.accent, borderRadius: 8, color: colors.background, fontSize: 12, fontWeight: '900', overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 2, textTransform: 'uppercase' },
  runsNote: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  trainCardRow: { alignItems: 'stretch', flexDirection: 'row', gap: 12 },
  procedureCard: { gap: 16 },
  procedureString: { alignItems: 'stretch', flexDirection: 'row', gap: 12 },
  procedureDivider: { borderTopColor: colors.border, borderTopWidth: 1, paddingTop: 16 },
  scoringCardGap: { marginBottom: 12, marginTop: 12 },
  scoringDropdown: { marginTop: 28 },
  stringCourseContent: { flex: 1, gap: 8 },
  stringTitle: { color: colors.accent, fontSize: 15, fontWeight: '900' },
  emptyInline: { color: colors.muted, fontSize: 13, textAlign: 'center' },
  stickyAction: { backgroundColor: colors.background, borderTopColor: colors.border, borderTopWidth: 1, padding: 16 },
  formRow: { flexDirection: 'row', gap: 12 },
  zoneGrid: { flexDirection: 'row', gap: 8 },
  scorePreview: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 12 },
  previewLabel: { color: colors.muted, fontSize: 12, textAlign: 'center', textTransform: 'uppercase' },
  previewValue: { color: colors.accent, fontSize: 18, fontWeight: '900', marginTop: 3, textAlign: 'center' },
  drillStandardText: { color: colors.text, fontSize: 13, fontWeight: '700', marginTop: 4, maxWidth: 170, textAlign: 'center' },
  drillPass: { color: colors.success },
  drillFormHint: { color: colors.muted, fontSize: 12 },
  drillFail: { color: colors.danger },
  roundWarning: { color: colors.danger, fontSize: 12, marginBottom: 16, textAlign: 'center' },
  formSubmit: { marginTop: 24 },
  choiceLabel: { color: colors.muted, fontSize: 12, fontWeight: '700', marginBottom: 8 },
  choiceWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
});
