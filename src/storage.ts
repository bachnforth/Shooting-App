import AsyncStorage from '@react-native-async-storage/async-storage';

import { Drill, TrainingSession } from './types';

const SESSION_KEY = '@shooting-progress/sessions-v1';
const CUSTOM_DRILL_KEY = '@shooting-progress/custom-drills-v1';
const CLASSIFIER_HHF_KEY = '@shooting-progress/classifier-hhf-v1';

// powerFactor is remembered per division (e.g. Limited major, Carry Optics minor).
export type ClassifierHhfStore = { division?: string; hhf: Record<string, string>; powerFactor?: Record<string, 'Major' | 'Minor'>; skillPowerFactor?: 'Major' | 'Minor'; shootingHand?: 'Right' | 'Left' };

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
export const saveClassifierHhf = (store: ClassifierHhfStore) =>
  AsyncStorage.setItem(CLASSIFIER_HHF_KEY, JSON.stringify(store)).catch(() => undefined);
