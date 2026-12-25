import AsyncStorage from '@react-native-async-storage/async-storage';

import { Drill, PlanRun, RangePlan, TrainingSession } from './types';

const SESSION_KEY = '@shooting-progress/sessions-v1';
const CUSTOM_DRILL_KEY = '@shooting-progress/custom-drills-v1';
const CLASSIFIER_HHF_KEY = '@shooting-progress/classifier-hhf-v1';
const PLAN_KEY = '@shooting-progress/range-plans-v1';
const PLAN_RUN_KEY = '@shooting-progress/plan-runs-v1';
// work not yet saved, kept on the phone so a reload or a locked phone does not lose it (first-time user review item 2, user 2026-12-13:
// "Yes, go ahead and build item 2 as you planned it"): the scorecards' boxes, and the reps of a Skills session in progress
const SCORECARD_DRAFT_KEY = '@shooting-progress/scorecard-drafts-v1';
const SKILL_DRAFT_KEY = '@shooting-progress/skill-drafts-v1';

// powerFactor is remembered per division (e.g. Limited major, Carry Optics minor).
export type ClassifierHhfStore = { division?: string; hhf: Record<string, string>; powerFactor?: Record<string, 'Major' | 'Minor'>; skillPowerFactor?: 'Major' | 'Minor'; shootingHand?: 'Right' | 'Left';
  // each Skills drill's last session set-up (Distance, Mover, Tap hits, Times), offered again on the next session (user, 2026-12-09)
  skillSetup?: Record<string, { distance?: string; mover?: string; tapHits?: string; times?: string; part?: string; targetOrder?: 'Left to right' | 'Right to left' }>;
  // each entry's last saved run set-up (Distance, Standard, Holster, Reloads, Tier, How do you want to score?), offered again on the next
  // run, as the Skills keep theirs (app review I3)
  entrySetup?: Record<string, Record<string, string | number>>;
  // one-time tips already closed with "Got it" (first-time user review item 10), so each shows once
  tipsSeen?: string[] };

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const stored = await AsyncStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const loadSessions = () => readJson<TrainingSession[]>(SESSION_KEY, []);
export const loadCustomDrills = () => readJson<Drill[]>(CUSTOM_DRILL_KEY, []);
export const saveSessions = (sessions: TrainingSession[]) =>
  AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sessions));
export const saveCustomDrills = (drills: Drill[]) =>
  AsyncStorage.setItem(CUSTOM_DRILL_KEY, JSON.stringify(drills));
export const loadClassifierHhf = () => readJson<ClassifierHhfStore>(CLASSIFIER_HHF_KEY, { hhf: {} });
export const loadEntrySetup = (drillId: string) => loadClassifierHhf().then((store) => store.entrySetup?.[drillId]);
export const keepEntrySetup = (drillId: string, setup: Record<string, string | number>) =>
  loadClassifierHhf().then((store) => saveClassifierHhf({ ...store, entrySetup: { ...store.entrySetup, [drillId]: setup } }));
export const saveClassifierHhf = (store: ClassifierHhfStore) =>
  AsyncStorage.setItem(CLASSIFIER_HHF_KEY, JSON.stringify(store)).catch(() => undefined);
export const loadPlans = () => readJson<RangePlan[]>(PLAN_KEY, []);
export const savePlans = (plans: RangePlan[]) => AsyncStorage.setItem(PLAN_KEY, JSON.stringify(plans)).catch(() => undefined);
export const loadPlanRuns = () => readJson<PlanRun[]>(PLAN_RUN_KEY, []);
export const savePlanRuns = (runs: PlanRun[]) => AsyncStorage.setItem(PLAN_RUN_KEY, JSON.stringify(runs)).catch(() => undefined);

// a draft is kept until it is saved, or until the next day (today = the phone's date)
export const today = () => new Date().toDateString();
export type ScorecardDrafts = { values: Record<string, unknown>; touched: Record<string, string> };
export const loadScorecardDrafts = () => readJson<ScorecardDrafts>(SCORECARD_DRAFT_KEY, { values: {}, touched: {} });
export const saveScorecardDrafts = (drafts: ScorecardDrafts) => AsyncStorage.setItem(SCORECARD_DRAFT_KEY, JSON.stringify(drafts)).catch(() => undefined);
export const loadSkillDrafts = <T,>() => readJson<Record<string, T>>(SKILL_DRAFT_KEY, {});
export const saveSkillDrafts = <T,>(drafts: Record<string, T>) => AsyncStorage.setItem(SKILL_DRAFT_KEY, JSON.stringify(drafts)).catch(() => undefined);
