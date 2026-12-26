import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Linking, Modal, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { classCutoffs, classFromPercent, classifierDivisions, classifierPercent, majorDivisions, PowerFactor, powerFactorPoints } from '../classification';
import { classifierHhf, classifierHhfSource, classifierHhfSourceByStage } from '../data/classifierHhf';
import { keepEntrySetup, loadClassifierHhf, loadEntrySetup, loadScorecardDrafts, saveClassifierHhf, saveScorecardDrafts, today } from '../storage';
import { colors, inputTextSize } from '../theme';
import { Drill, NewSession, TrainingSession } from '../types';
import { patternOf } from '../data/hitGroups';
import { handicapOf, hitFactorAndClass, hitFactorShown, hitFactorStandards, meetsPassMark, parTimeStandards, rankName, runRank, stagesFor, stringClassOf, stringRank, tierOf } from '../data/parTimeStandards';
import { isOverPar, minorPoints, OVERTIME, pointsPars, ZonePoints, zonePointsOf, zoneSecondsOf } from '../data/zonePoints';
import { aimedTaps, countZones, Tap, TapZone, zonesByPart } from '../data/uspsaTarget';
import { comstockTapLine } from './ClassifierInfo';
import { TargetPhotoField, TargetTapPad } from './HitPatterns';
import { startText, startTimes } from '../data/shotTimes';
import { NumberInput, OnTyping, useTyping } from './NumberPad';
import { StartText, StartTimesDrop, YourTimes } from './ShotTimes';
import { CompactMagazineLoadout } from './MagazineLoadout';
import { practicalShootingStandards } from '../data/practicalShootingStandards';
import { Card, Dropdown, FooterButtons, Pill, PrimaryButton, SecondaryButton, selectAllOnWeb, SheetFooter } from './Ui';

const pistolStages = [
  { stage: 1, rounds: 2, label: '5 m · Compressed ready · Left head box' },
  { stage: 2, rounds: 2, label: '5 m · Holstered · Center head box' },
  { stage: 3, rounds: 2, label: '5 m · Holstered · Right head box · One hand' },
  { stage: 4, rounds: 10, label: '10 m · 1 center, 2 left, 3 right, 4 center' },
  { stage: 5, rounds: 10, label: '10 m · 180° turn · 5 left · Reload · 5 right' },
  { stage: 6, rounds: 4, label: '10 to 20 m · 2 left · Move · 2 right' },
  { stage: 7, rounds: 8, label: '20 m lateral · 2 each · Reload/move · 2 each' },
  { stage: 8, rounds: 12, label: '20 to 5 m · 4 on each target' },
];

const carbineStages = [
  { stage: 1, rounds: 1, label: '5 m · Low ready · Center head box' },
  { stage: 2, rounds: 1, label: '5 m · High ready · Center head box' },
  { stage: 3, rounds: 10, label: '10 m · 1 center, 2 left, 3 right, 4 center' },
  { stage: 4, rounds: 10, label: '10 m · 180° turn · 5 left · Reload · 5 right' },
  { stage: 5, rounds: 4, label: '10 to 25 m · 2 left head · Move · 2 right head' },
  { stage: 6, rounds: 12, label: '25 m lateral · 2 each · Move · 2 each' },
  { stage: 7, rounds: 12, label: '25 to 5 m · 4 on each target' },
];

const carryPistolStages = [
  { stage: 1, rounds: 10, label: '5 yd · 5 rounds on each target' },
  { stage: 2, rounds: 6, label: '7 yd · Strong hand · 3 right head, 3 left torso' },
  { stage: 3, rounds: 6, label: '7 yd · Support hand · 3 left head, 3 right torso' },
  { stage: 4, rounds: 8, label: '10 yd · 180° turn · 4 left · Reload · 4 right' },
  { stage: 5, rounds: 12, label: '15 yd lateral · 3 left · Move · 3 right · Reload · Repeat' },
  { stage: 6, rounds: 10, label: '15 to 25 yd · 3 each · Retreat · 2 each' },
  { stage: 7, rounds: 8, label: '25 to 5 yd · 3 each · Sprint · 1 each head box' },
];

const closeQuartersRifleStages = [
  { stage: 1, rounds: 6, label: '5 yd · Box drill on both center targets' },
  { stage: 2, rounds: 8, label: '10 yd · Go Stop · Center, left, right, center' },
  { stage: 3, rounds: 12, label: '15 yd · 180° turn · Center pair · Reload · Outside pair' },
  { stage: 4, rounds: 8, label: '25 yd lateral · Outside heads · Moving center torsos' },
  { stage: 5, rounds: 16, label: '50 to 25 yd · Standing, prone, sprint, kneeling' },
  { stage: 6, rounds: 10, label: '25 to 10 yd · Advance · 5 on each outside target' },
];

const scramblerStages = [
  { stage: 1, rounds: 14, label: '20 to 10 m · A → B → D → C' },
  { stage: 2, rounds: 14, label: '20 to 10 m · B → A → C → D' },
];

const secondaryPistolStages = [
  { stage: 1, rounds: 10, label: '25 yd · Rifle 2 · Transition · Pistol 4 left, 4 right' },
  { stage: 2, rounds: 8, label: '25 to 15 yd · Rifle 2 · Sprint/transition · Pistol 3 each' },
  { stage: 3, rounds: 8, label: '15 to 5 yd · Rifle 2 · Advance/transition · Pistol 3 each' },
  { stage: 4, rounds: 8, label: '10 yd lateral · Rifle 2 · Transition · Pistol 3 each' },
  { stage: 5, rounds: 8, label: '7 yd · Rifle 2 · Transition · Pistol box drill' },
  { stage: 6, rounds: 12, label: '7 yd · Pistol 6 left · Reload · 6 right' },
  { stage: 7, rounds: 4, label: '5 yd · Pistol 2 to each head box' },
];

const intermediateCarbineStages = [
  { stage: 1, rounds: 6, label: '50 yd · Standing bill drill' },
  { stage: 2, rounds: 6, label: '100 yd · Kneeling 4 · Reload · Prone head 2' },
  { stage: 3, rounds: 6, label: '200 yd · Sprint in · Prone bill drill' },
  { stage: 4, rounds: 12, label: '50–200 yd · Supported-kneeling accelerator' },
  { stage: 5, rounds: 10, label: '300 yd · Prone and three supported positions' },
];

const apStandardsStages = [
  { stage: 1, rounds: 12, heads: 6, label: '10 yd · Body/head · Reload · Head/body' },
  { stage: 2, rounds: 12, heads: 6, label: '25 to 10 yd · Moving body · Reload · Static head box' },
];

const ibxPistolStandardStages = [
  { stage: 1, rounds: 9, label: '7–15 yd · Retreat · Reload · Lateral movement' },
];

type AssessmentConfig = {
  title: string;
  firearmPlaceholder: string;
  // heads: how many of the string's shots are for a head box, on a course that scores head and body apart: a head shot that lands in the
  // body is a miss (Gateway, AP Standards, Velox; found 2026-12-25: tapped on the body, it scored there). highBodyScores: a body shot that
  // lands in the head box scores there (Velox); without it that is a miss too
  stages: Array<{ stage: number; rounds: number; label: string; par?: number; heads?: number }>;
  highBodyScores?: boolean;
  totalRounds: number;
  maxPoints: number;
  // Points-only courses (Xray Alpha CQB): no hit factor; each string has a par time (shots after it count as misses), and the course passes
  // on total points.
  pointsOnly?: { passPoints?: number; goodPoints?: number };
  cLabel?: string;
  noShootPenalty?: number;
  pointValues?: ZonePoints;
  passHitFactor?: number;
  missIsAutomaticFailure?: boolean;
  classifier?: boolean;
  proceduralPenalty?: number;
  // Overtime shots scored the USPSA way (Ben Stoeger standards, 2026-12-14; USPSA Competition Rules 9.4.6.2): each shot fired more than
  // 0.30 s after the par is entered in its own OT box, its hit still scores, and each takes the stated penalty. Uses the PEN box's slot
  // (proceduralPenalty is the penalty per shot), relabeled OT.
  overtimeBox?: boolean;
  countLabel?: string;
  // Skill builders (user, 2026-11-25): the classifier scorecard without division, HHF or par time (the point is tracking progress),
  // with a Minor / Major switch remembered between skill builders and points never below zero.
  skill?: boolean;
  // One overall passing hit factor that depends on the holster (Velox, 2026-12-14: OWB 5.0, IWB 4.5): a Holster dropdown, worded like the
  // par-time standards' Holster dropdown, picks it; the first option is the default.
  holsterPassHitFactors?: Array<{ label: string; hitFactor: number }>;
};

// a points-only course's strings with their par times (src/data/zonePoints.ts, where the range day's review reads them too)
const withPars = (drillId: string, stages: AssessmentConfig['stages']) => stages.map((stage, index) => ({ ...stage, par: pointsPars[drillId]!.pars[index]! }));
const xrayCqbConfig: AssessmentConfig = {
  title: 'CQB Assessment', firearmPlaceholder: 'e.g. AR-15 and Glock 19', totalRounds: 48, maxPoints: 240,
  pointValues: zonePointsOf('imported-xa-cqb'), cLabel: 'B/C', pointsOnly: { passPoints: 204 },
  stages: withPars('imported-xa-cqb', [
    { stage: 1, rounds: 8, label: '40 m · Standing and prone' },
    { stage: 2, rounds: 8, label: '40 m to 20 m' },
    { stage: 3, rounds: 8, label: '20 m to 10 m' },
    { stage: 4, rounds: 12, label: '10 m · Rifle, transition, pistol' },
    { stage: 5, rounds: 6, label: '7 m · Empty rifle, transition, pistol' },
    { stage: 6, rounds: 6, label: '7 m · Magazine change, rifle' },
  ]),
};
// Bill Drill Run Down (2026-12-14): copied from the CQB's points-only scoring, one 18-round string with a 15-second time standard,
// passed at 72 points and "Good" at 81
const billDrillRunDownConfig: AssessmentConfig = {
  title: 'Bill Drill Run Down', firearmPlaceholder: 'e.g. Glock 17', totalRounds: 18, maxPoints: 90,
  pointValues: zonePointsOf('imported-xa-bill-drill-run-down'), pointsOnly: { passPoints: 72, goodPoints: 81 },
  stages: withPars('imported-xa-bill-drill-run-down', [{ stage: 1, rounds: 18, label: '25, 10 and 5 yd · 6 rounds each' }]),
};
// PSTG K Standards (2026-12-14): the shortened Ben Stoeger Training Group Standards, copied from the Bill Drill Run Down and the CQB
// (points only, a par time per string; overtime shots per the USPSA rulebook: an OT box, -10 each as the full card says), a miss at -10
// and a pass at 180 of 200 points (90%, as the full version; confirmed by the user)
const pstgKStandardsConfig: AssessmentConfig = {
  title: 'PSTG K Standards', firearmPlaceholder: 'e.g. Glock 34', totalRounds: 40, maxPoints: 200,
  pointsOnly: { passPoints: 180 }, proceduralPenalty: 10, overtimeBox: true,
  stages: withPars('imported-pstg-k-standards', [
    { stage: 1, rounds: 10, label: '15 yd · M L M R M' },
    { stage: 2, rounds: 6, label: '15 yd · Strong hand only · 2 each' },
    { stage: 3, rounds: 6, label: '15 to 7 yd · M · Run · L R' },
    { stage: 4, rounds: 6, label: '7 yd · Weak hand only · 2 each' },
    { stage: 5, rounds: 12, label: '7 yd · 2 each · Reload · 2 each' },
  ]),
};
const pistolConfig: AssessmentConfig = { title: '50-Round Pistol COF', firearmPlaceholder: 'e.g. Glock 17', stages: pistolStages, totalRounds: 50, maxPoints: 250 };
const carbineConfig: AssessmentConfig = { title: '50-Round Carbine COF', firearmPlaceholder: 'e.g. AR-15', stages: carbineStages, totalRounds: 50, maxPoints: 250 };
const carryPistolConfig: AssessmentConfig = { title: 'Carry Pistol Assessment', firearmPlaceholder: 'e.g. Glock 19', stages: carryPistolStages, totalRounds: 60, maxPoints: 300, noShootPenalty: 20 };
const closeQuartersRifleConfig: AssessmentConfig = { title: 'Close Quarters Rifle Assessment', firearmPlaceholder: 'e.g. AR-15', stages: closeQuartersRifleStages, totalRounds: 60, maxPoints: 300, noShootPenalty: 20 };
const scramblerConfig: AssessmentConfig = { title: 'Scrambler Assessment', firearmPlaceholder: 'e.g. Glock 17 or AR-15', stages: scramblerStages, totalRounds: 28, maxPoints: 140 };
const secondaryPistolConfig: AssessmentConfig = { title: 'Secondary Pistol Assessment', firearmPlaceholder: 'e.g. AR-15 / Glock 19', stages: secondaryPistolStages, totalRounds: 58, maxPoints: 290, noShootPenalty: 20 };
const intermediateCarbineConfig: AssessmentConfig = { title: 'Intermediate Carbine Assessment', firearmPlaceholder: 'e.g. AR-15', stages: intermediateCarbineStages, totalRounds: 40, maxPoints: 400, pointValues: zonePointsOf('imported-trex-intermediate-carbine') };
// Velox Pistol Standards (2026-12-14): copied from AP Standards (one overall passing hit factor, Virginia count, mandatory reloads), with
// the passing hit factor chosen by holster
const veloxPistolConfig: AssessmentConfig = {
  title: 'Velox Pistol Standards', firearmPlaceholder: 'e.g. Glock 19', totalRounds: 18, maxPoints: 90,
  stages: [
    { stage: 1, rounds: 6, label: '25 yd · Bill drill' },
    { stage: 2, rounds: 6, heads: 2, label: '20 to 10 yd · 4 body · Reload · 2 head' },
    { stage: 3, rounds: 6, heads: 4, label: '10 yd · Head · Reload · Strong-hand head · Weak-hand body' },
  ],
  highBodyScores: true,
  holsterPassHitFactors: [{ label: 'OWB (outside the waistband)', hitFactor: 5.0 }, { label: 'IWB (inside the waistband, concealed)', hitFactor: 4.5 }],
};
const apStandardsConfig: AssessmentConfig = { title: 'AP Standards', firearmPlaceholder: 'e.g. Glock 17', stages: apStandardsStages, totalRounds: 24, maxPoints: 120, passHitFactor: 6, missIsAutomaticFailure: true };
const classifier0309Config: AssessmentConfig = { title: 'On the Move', firearmPlaceholder: 'e.g. Glock 34', stages: [{ stage: 1, rounds: 8, label: '' }, { stage: 2, rounds: 8, label: '' }], totalRounds: 16, maxPoints: 80, noShootPenalty: 10, classifier: true, proceduralPenalty: 10 };
const classifier1304Config: AssessmentConfig = { title: 'The Roscoe Rattle', firearmPlaceholder: 'e.g. Glock 34', stages: [{ stage: 1, rounds: 6, label: '' }, { stage: 2, rounds: 12, label: '' }], totalRounds: 18, maxPoints: 90, noShootPenalty: 10, classifier: true, proceduralPenalty: 10 };
const classifier2502Config: AssessmentConfig = { title: 'Look at Me I Am the Captain Now', firearmPlaceholder: 'e.g. Glock 34', stages: [{ stage: 1, rounds: 10, label: '' }], totalRounds: 10, maxPoints: 50, noShootPenalty: 10, classifier: true, proceduralPenalty: 10, countLabel: 'scored hits' };
const classifier2506Config: AssessmentConfig = { ...classifier2502Config, title: 'They All Count', stages: [{ stage: 1, rounds: 14, label: '' }], totalRounds: 14, maxPoints: 70 };
const classifier2507Config: AssessmentConfig = { ...classifier2506Config, title: 'Absolute Cinema' };
const classifier2505Config: AssessmentConfig = { ...classifier2502Config, title: 'It\'s All Porta the Plan', stages: [{ stage: 1, rounds: 16, label: '' }], totalRounds: 16, maxPoints: 80 };
const classifier0303Config: AssessmentConfig = { ...classifier2502Config, title: 'Take \'em Down', stages: [{ stage: 1, rounds: 11, label: '' }], totalRounds: 11, maxPoints: 55 };
const classifier0305Config: AssessmentConfig = { ...classifier2502Config, title: 'Paper Poppers', stages: [{ stage: 1, rounds: 10, label: '' }], totalRounds: 10, maxPoints: 50 };
const classifier0307Config: AssessmentConfig = { title: 'Riverdale Standards', firearmPlaceholder: 'e.g. Glock 34', stages: [{ stage: 1, rounds: 8, label: '' }, { stage: 2, rounds: 8, label: '' }, { stage: 3, rounds: 4, label: '' }], totalRounds: 20, maxPoints: 100, noShootPenalty: 10, classifier: true, proceduralPenalty: 10 };
const classifier1302Config: AssessmentConfig = { ...classifier0307Config, title: 'Down The Middle', stages: [{ stage: 1, rounds: 8, label: '' }], totalRounds: 8, maxPoints: 40 };
const classifier1305Config: AssessmentConfig = { ...classifier0307Config, title: 'Tick-Tock', stages: [{ stage: 1, rounds: 16, label: '' }], totalRounds: 16, maxPoints: 80 };
const classifier1306Config: AssessmentConfig = { ...classifier0307Config, title: 'Too Close For Comfort', stages: [{ stage: 1, rounds: 10, label: '' }], totalRounds: 10, maxPoints: 50 };
const classifier1803Config: AssessmentConfig = { ...classifier0307Config, title: 'We Play Games', stages: [{ stage: 1, rounds: 12, label: '' }, { stage: 2, rounds: 12, label: '' }], totalRounds: 24, maxPoints: 120 };
const classifier1808Config: AssessmentConfig = { ...classifier0307Config, title: 'The Condor', stages: [{ stage: 1, rounds: 8, label: '' }, { stage: 2, rounds: 8, label: '' }], totalRounds: 16, maxPoints: 80 };
const classifier1809Config: AssessmentConfig = { ...classifier0307Config, title: 'I Miss That Kind of Clarity', stages: [{ stage: 1, rounds: 12, label: '' }, { stage: 2, rounds: 12, label: '' }], totalRounds: 24, maxPoints: 120 };
const classifier0802Config: AssessmentConfig = { title: 'Steeler Standards', firearmPlaceholder: 'e.g. Glock 34', stages: [{ stage: 1, rounds: 8, label: '' }, { stage: 2, rounds: 8, label: '' }, { stage: 3, rounds: 4, label: '' }], totalRounds: 20, maxPoints: 100, noShootPenalty: 10, classifier: true, proceduralPenalty: 10 };
const classifier0308Config: AssessmentConfig = { title: 'Madness', firearmPlaceholder: 'e.g. Glock 34', stages: [{ stage: 1, rounds: 14, label: '' }], totalRounds: 14, maxPoints: 70, noShootPenalty: 10, classifier: true, proceduralPenalty: 10 };
const classifier0318Config: AssessmentConfig = { title: 'High Standards', firearmPlaceholder: 'e.g. Glock 34', stages: [{ stage: 1, rounds: 12, label: '' }, { stage: 2, rounds: 12, label: '' }], totalRounds: 24, maxPoints: 120, noShootPenalty: 10, classifier: true, proceduralPenalty: 10 };
const classifier0603Config: AssessmentConfig = { title: 'Can You Count', firearmPlaceholder: 'e.g. Glock 34', stages: [{ stage: 1, rounds: 10, label: '' }, { stage: 2, rounds: 10, label: '' }], totalRounds: 20, maxPoints: 100, noShootPenalty: 10, classifier: true, proceduralPenalty: 10 };
const classifier0604Config: AssessmentConfig = { ...classifier2502Config, title: 'Fluffy\'s Revenge 1', stages: [{ stage: 1, rounds: 8, label: '' }], totalRounds: 8, maxPoints: 40 };
const classifier0605Config: AssessmentConfig = { ...classifier2502Config, title: 'Fluffy\'s Revenge 2', stages: [{ stage: 1, rounds: 8, label: '' }], totalRounds: 8, maxPoints: 40 };
const classifier0610Config: AssessmentConfig = { ...classifier2502Config, title: 'Steely Speed VII', stages: [{ stage: 1, rounds: 6, label: '' }], totalRounds: 6, maxPoints: 30 };
const classifier0803Config: AssessmentConfig = { ...classifier2502Config, title: 'Six', stages: [{ stage: 1, rounds: 6, label: '' }], totalRounds: 6, maxPoints: 30 };
const classifier1901Config: AssessmentConfig = { ...classifier2502Config, title: 'HI Jinx', stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier1902Config: AssessmentConfig = { ...classifier2502Config, title: 'HI Way Robbery', stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier9908Config: AssessmentConfig = { ...classifier0307Config, title: 'Melody Line', stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier9911Config: AssessmentConfig = { ...classifier0307Config, title: 'El Presidente', stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier9912Config: AssessmentConfig = { ...classifier2502Config, title: 'Take Your Choice', stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier9913Config: AssessmentConfig = { ...classifier0307Config, title: 'Quicky II', stages: [{ stage: 1, rounds: 12, label: '' }, { stage: 2, rounds: 12, label: '' }], totalRounds: 24, maxPoints: 120 };
const classifier9919Config: AssessmentConfig = { ...classifier0307Config, title: "Payne's Pain", stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier9928Config: AssessmentConfig = { ...classifier2502Config, title: 'Hillbillton Drill', stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier9942Config: AssessmentConfig = { ...classifier2502Config, title: "Fast'n Furious", stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier9946Config: AssessmentConfig = { ...classifier0307Config, title: 'Close Quarter Standards', stages: [{ stage: 1, rounds: 12, label: '' }, { stage: 2, rounds: 6, label: '' }, { stage: 3, rounds: 6, label: '' }], totalRounds: 24, maxPoints: 120 };
const classifier9953Config: AssessmentConfig = { ...classifier2502Config, title: 'Triple Play', stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier9957Config: AssessmentConfig = { ...classifier2502Config, title: "Bookout's Boogie", stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier9962Config: AssessmentConfig = { ...classifier2502Config, title: 'Bang and Clang', stages: [{ stage: 1, rounds: 6, label: '' }], totalRounds: 6, maxPoints: 30 };
const classifier9910Config: AssessmentConfig = { ...classifier2502Config, title: 'Times Two', stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier2409Config: AssessmentConfig = { ...classifier2502Config, title: 'Tres Cajas', stages: [{ stage: 1, rounds: 18, label: '' }], totalRounds: 18, maxPoints: 90 };
const classifier2408Config: AssessmentConfig = { ...classifier2502Config, title: 'And Now for Something Completely Different', stages: [{ stage: 1, rounds: 24, label: '' }], totalRounds: 24, maxPoints: 120 };
const classifier2406Config: AssessmentConfig = { ...classifier2502Config, title: 'Surely You Can\'t Be Serious', stages: [{ stage: 1, rounds: 18, label: '' }], totalRounds: 18, maxPoints: 90 };
const classifier2404Config: AssessmentConfig = { ...classifier0307Config, title: 'The Thrill of the Bill Drill', stages: [{ stage: 1, rounds: 6, label: '' }, { stage: 2, rounds: 6, label: '' }, { stage: 3, rounds: 6, label: '' }], totalRounds: 18, maxPoints: 90 };
const classifier2402Config: AssessmentConfig = { ...classifier2502Config, title: 'This Is More Better Now', stages: [{ stage: 1, rounds: 18, label: '' }], totalRounds: 18, maxPoints: 90 };
const classifier2401Config: AssessmentConfig = { ...classifier0307Config, title: 'Can You Strong and Weak Hand', stages: [{ stage: 1, rounds: 12, label: '' }, { stage: 2, rounds: 12, label: '' }], totalRounds: 24, maxPoints: 120 };
const classifier2302Config: AssessmentConfig = { ...classifier2502Config, title: 'This Could Be the Greatest Night of Our Lives', stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier2301Config: AssessmentConfig = { ...classifier2502Config, title: 'THS Short Course', stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier2207Config: AssessmentConfig = { ...classifier2502Config, title: 'Cross Road Blues', stages: [{ stage: 1, rounds: 14, label: '' }], totalRounds: 14, maxPoints: 70 };
const classifier2206Config: AssessmentConfig = { ...classifier2502Config, title: 'Blues Don\'t Care', stages: [{ stage: 1, rounds: 7, label: '' }], totalRounds: 7, maxPoints: 35 };
const classifier2204Config: AssessmentConfig = { ...classifier0307Config, title: 'Calm Before the Storm', stages: [{ stage: 1, rounds: 16, label: '' }], totalRounds: 16, maxPoints: 80 };
const classifier2202Config: AssessmentConfig = { ...classifier2502Config, title: 'Lefty Loosey', stages: [{ stage: 1, rounds: 18, label: '' }], totalRounds: 18, maxPoints: 90 };
const classifier2201Config: AssessmentConfig = { ...classifier2502Config, title: 'Righty Tighty', stages: [{ stage: 1, rounds: 18, label: '' }], totalRounds: 18, maxPoints: 90 };
const classifier2101Config: AssessmentConfig = { ...classifier2502Config, title: '8 x 3 Trigger Freeze', stages: [{ stage: 1, rounds: 24, label: '' }], totalRounds: 24, maxPoints: 120 };
const classifier2003Config: AssessmentConfig = { ...classifier2502Config, title: 'Deja Vu All Over Again', stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier2002Config: AssessmentConfig = { ...classifier2502Config, title: 'Deja Vu', stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier2001Config: AssessmentConfig = { ...classifier2502Config, title: 'Wish You Were Here', stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier1904Config: AssessmentConfig = { ...classifier2502Config, title: 'HI Cost of Living', stages: [{ stage: 1, rounds: 14, label: '' }], totalRounds: 14, maxPoints: 70 };
const classifier1805Config: AssessmentConfig = { ...classifier2502Config, title: 'No Need To Believe In Either Side', stages: [{ stage: 1, rounds: 16, label: '' }], totalRounds: 16, maxPoints: 80 };
const classifier1807Config: AssessmentConfig = { ...classifier2502Config, title: 'Someone Is Always Willing To Pay', stages: [{ stage: 1, rounds: 8, label: '' }], totalRounds: 8, maxPoints: 40 };
const classifier0910Config: AssessmentConfig = { ...classifier2502Config, title: 'Life\'s Little Problems', stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60 };
const classifier2501Config: AssessmentConfig = { ...classifier2502Config, title: 'Return to Monke', stages: [{ stage: 1, rounds: 19, label: '' }], totalRounds: 19, maxPoints: 95 };
const classifier2503Config: AssessmentConfig = { ...classifier2502Config, title: 'Let Him Cook' };
const classifier2508Config: AssessmentConfig = { ...classifier2502Config, title: 'We Lost Hero or Zero' };
const classifier2509Config: AssessmentConfig = { title: 'Descent Into Madness', firearmPlaceholder: 'e.g. Glock 34', stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60, noShootPenalty: 10, classifier: true, proceduralPenalty: 10 };
const classifier2504Config: AssessmentConfig = { ...classifier2502Config, title: 'We Did Our Homework' };
const skillAcceleratorConfig: AssessmentConfig = { title: 'Accelerator', firearmPlaceholder: 'e.g. Glock 34', stages: [{ stage: 1, rounds: 12, label: '' }], totalRounds: 12, maxPoints: 60, skill: true };
const skillMxadConfig: AssessmentConfig = { ...skillAcceleratorConfig, title: 'MXAD', stages: [{ stage: 1, rounds: 8, label: '' }], totalRounds: 8, maxPoints: 40 };
const skillTrackAZoneConfig: AssessmentConfig = { ...skillAcceleratorConfig, title: 'Track the A Zone', stages: [{ stage: 1, rounds: 8, label: '' }], totalRounds: 8, maxPoints: 40 };
// Gateway (2026-12-13): each string's hit factor against its own class thresholds (hitFactorStandards), string by string only, with no hit
// factor of the whole run. Strings 2 and 3 fire 4 of their 12 rounds at the head boxes.
const gatewayStandardsConfig: AssessmentConfig = {
  title: 'Gateway Performance Standards', firearmPlaceholder: 'e.g. Glock 19', totalRounds: 36, maxPoints: 180,
  stages: hitFactorStandards['imported-gateway-standards']!.stages.map(({ label }, index) => ({ stage: index + 1, rounds: 12, label, heads: index ? 4 : 0 })),
};
const ibxPistolStandardConfig: AssessmentConfig = { title: 'IBX Pistol Standard', firearmPlaceholder: 'e.g. Glock 19', stages: ibxPistolStandardStages, totalRounds: 9, maxPoints: 45 };

// The book's ten standard drills (user, 2026-12-06: "let's use HF scoring"): the skill builders' scorecard, one string of the drill's rounds.
const bookDrillConfigs: Record<string, AssessmentConfig> = Object.fromEntries(practicalShootingStandards.map((drill) => [drill.id, {
  ...skillAcceleratorConfig, title: drill.name, stages: [{ stage: 1, rounds: drill.rounds, label: '' }], totalRounds: drill.rounds, maxPoints: drill.rounds * 5,
}]));

// Your own drills (first-time user review item 4, user 2026-12-13: "Yes, build it"): a hit-factor drill uses the book drills' scorecard,
// one string of its rounds; a points drill the same with Xray Alpha CQB's points-only totals, with no pass mark, and no par time, so its
// time stays optional.
export const hasCustomScorecard = (drill: Drill) => !drill.builtIn && drill.rounds > 0 && (drill.scoring === 'Hit Factor' || drill.scoring === 'Points');
const customDrillConfig = (drill: Drill): AssessmentConfig => ({
  ...skillAcceleratorConfig, title: drill.name, stages: [{ stage: 1, rounds: drill.rounds, label: '' }], totalRounds: drill.rounds, maxPoints: drill.rounds * 5,
  ...(drill.scoring === 'Points' ? { pointsOnly: {} } : {}),
});

function configFor(drill?: Drill) {
  if (drill && bookDrillConfigs[drill.id]) return bookDrillConfigs[drill.id]!;
  if (drill && hasCustomScorecard(drill)) return customDrillConfig(drill);
  if (drill?.id === 'skill-accelerator') return skillAcceleratorConfig;
  if (drill?.id === 'skill-mxad') return skillMxadConfig;
  if (drill?.id === 'skill-track-a-zone') return skillTrackAZoneConfig;
  if (drill?.id === 'imported-xa-cqb') return xrayCqbConfig;
  if (drill?.id === 'imported-xa-bill-drill-run-down') return billDrillRunDownConfig;
  if (drill?.id === 'imported-pstg-k-standards') return pstgKStandardsConfig;
  if (drill?.id === 'uspsa-classifier-03-09') return classifier0309Config;
  if (drill?.id === 'uspsa-classifier-13-04') return classifier1304Config;
  if (drill?.id === 'uspsa-classifier-03-03') return classifier0303Config;
  if (drill?.id === 'uspsa-classifier-03-05') return classifier0305Config;
  if (drill?.id === 'uspsa-classifier-03-07') return classifier0307Config;
  if (drill?.id === 'uspsa-classifier-03-08') return classifier0308Config;
  if (drill?.id === 'uspsa-classifier-03-18') return classifier0318Config;
  if (drill?.id === 'uspsa-classifier-06-03') return classifier0603Config;
  if (drill?.id === 'uspsa-classifier-06-04') return classifier0604Config;
  if (drill?.id === 'uspsa-classifier-06-05') return classifier0605Config;
  if (drill?.id === 'uspsa-classifier-06-10') return classifier0610Config;
  if (drill?.id === 'uspsa-classifier-08-02') return classifier0802Config;
  if (drill?.id === 'uspsa-classifier-08-03') return classifier0803Config;
  if (drill?.id === 'uspsa-classifier-09-10') return classifier0910Config;
  if (drill?.id === 'uspsa-classifier-13-02') return classifier1302Config;
  if (drill?.id === 'uspsa-classifier-13-05') return classifier1305Config;
  if (drill?.id === 'uspsa-classifier-13-06') return classifier1306Config;
  if (drill?.id === 'uspsa-classifier-18-03') return classifier1803Config;
  if (drill?.id === 'uspsa-classifier-99-08') return classifier9908Config;
  if (drill?.id === 'uspsa-classifier-99-11') return classifier9911Config;
  if (drill?.id === 'uspsa-classifier-99-12') return classifier9912Config;
  if (drill?.id === 'uspsa-classifier-99-13') return classifier9913Config;
  if (drill?.id === 'uspsa-classifier-99-19') return classifier9919Config;
  if (drill?.id === 'uspsa-classifier-99-28') return classifier9928Config;
  if (drill?.id === 'uspsa-classifier-99-42') return classifier9942Config;
  if (drill?.id === 'uspsa-classifier-99-46') return classifier9946Config;
  if (drill?.id === 'uspsa-classifier-99-53') return classifier9953Config;
  if (drill?.id === 'uspsa-classifier-99-57') return classifier9957Config;
  if (drill?.id === 'uspsa-classifier-99-62') return classifier9962Config;
  if (drill?.id === 'uspsa-classifier-99-10') return classifier9910Config;
  if (drill?.id === 'uspsa-classifier-24-09') return classifier2409Config;
  if (drill?.id === 'uspsa-classifier-24-08') return classifier2408Config;
  if (drill?.id === 'uspsa-classifier-24-06') return classifier2406Config;
  if (drill?.id === 'uspsa-classifier-24-04') return classifier2404Config;
  if (drill?.id === 'uspsa-classifier-24-02') return classifier2402Config;
  if (drill?.id === 'uspsa-classifier-24-01') return classifier2401Config;
  if (drill?.id === 'uspsa-classifier-23-02') return classifier2302Config;
  if (drill?.id === 'uspsa-classifier-23-01') return classifier2301Config;
  if (drill?.id === 'uspsa-classifier-22-07') return classifier2207Config;
  if (drill?.id === 'uspsa-classifier-22-06') return classifier2206Config;
  if (drill?.id === 'uspsa-classifier-22-04') return classifier2204Config;
  if (drill?.id === 'uspsa-classifier-22-02') return classifier2202Config;
  if (drill?.id === 'uspsa-classifier-22-01') return classifier2201Config;
  if (drill?.id === 'uspsa-classifier-21-01') return classifier2101Config;
  if (drill?.id === 'uspsa-classifier-20-03') return classifier2003Config;
  if (drill?.id === 'uspsa-classifier-20-02') return classifier2002Config;
  if (drill?.id === 'uspsa-classifier-20-01') return classifier2001Config;
  if (drill?.id === 'uspsa-classifier-19-04') return classifier1904Config;
  if (drill?.id === 'uspsa-classifier-19-02') return classifier1902Config;
  if (drill?.id === 'uspsa-classifier-19-01') return classifier1901Config;
  if (drill?.id === 'uspsa-classifier-18-05') return classifier1805Config;
  if (drill?.id === 'uspsa-classifier-18-07') return classifier1807Config;
  if (drill?.id === 'uspsa-classifier-18-08') return classifier1808Config;
  if (drill?.id === 'uspsa-classifier-18-09') return classifier1809Config;
  if (drill?.id === 'uspsa-classifier-25-02') return classifier2502Config;
  if (drill?.id === 'uspsa-classifier-25-01') return classifier2501Config;
  if (drill?.id === 'uspsa-classifier-25-05') return classifier2505Config;
  if (drill?.id === 'uspsa-classifier-25-06') return classifier2506Config;
  if (drill?.id === 'uspsa-classifier-25-07') return classifier2507Config;
  if (drill?.id === 'uspsa-classifier-25-03') return classifier2503Config;
  if (drill?.id === 'uspsa-classifier-25-04') return classifier2504Config;
  if (drill?.id === 'uspsa-classifier-25-08') return classifier2508Config;
  if (drill?.id === 'uspsa-classifier-25-09') return classifier2509Config;
  if (drill?.id === 'imported-ap-standards') return apStandardsConfig;
  if (drill?.id === 'imported-velox-pistol-standards') return veloxPistolConfig;
  if (drill?.id === 'imported-ibx-standard') return ibxPistolStandardConfig;
  if (drill?.id === 'imported-gateway-standards') return gatewayStandardsConfig;
  if (drill?.id === 'imported-trex-50-carbine') return carbineConfig;
  if (drill?.id === 'imported-trex-carry-pistol') return carryPistolConfig;
  if (drill?.id === 'imported-trex-close-quarters-rifle') return closeQuartersRifleConfig;
  if (drill?.id === 'imported-trex-scrambler') return scramblerConfig;
  if (drill?.id === 'imported-trex-secondary-pistol') return secondaryPistolConfig;
  if (drill?.id === 'imported-trex-intermediate-carbine') return intermediateCarbineConfig;
  return pistolConfig;
}

// the hit-factor drills from Practical Shooting Training (Accelerator, Distance Changeup, MXAD, Track the A Zone)
export const hasSkillScorecard = (drill: Drill) => Boolean(configFor(drill).skill);

// Entries typed on a scorecard are kept while you move between its pages (user, 2026-11-28: a "Score string N" page per string on
// standards), until the run is saved. Kept in memory for the app session, keyed by entry and field.
// Every scorecard's boxes and choices, by `<entry id>|<name>`. Kept on the phone as they change (first-time user review item 2), so a
// reload or a locked phone does not lose a half-scored run; read back when the app starts (hydrateScorecardDrafts), dropped the next
// day. A result being edited from History is not kept (editingDrill): after a reload it would come back as a new run.
let editingDrill: string | undefined;
const touched: Record<string, string> = {};
let persistTimer: ReturnType<typeof setTimeout> | undefined;
const persistDrafts = () => {
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    const values: Record<string, unknown> = {};
    drafts.forEach((value, key) => { if (!editingDrill || !key.startsWith(`${editingDrill}|`)) values[key] = value; });
    const ids = new Set(Object.keys(values).map((key) => key.split('|')[0]!));
    saveScorecardDrafts({ values, touched: Object.fromEntries(Object.entries(touched).filter(([id]) => ids.has(id))) });
  }, 300);
};
class KeptMap extends Map<string, unknown> {
  set(key: string, value: unknown) { super.set(key, value); touched[key.split('|')[0]!] = today(); persistDrafts(); return this; }
  delete(key: string) { const had = super.delete(key); if (had) persistDrafts(); return had; }
}
const drafts = new KeptMap();
export async function hydrateScorecardDrafts() {
  const stored = await loadScorecardDrafts();
  const day = today();
  Object.entries(stored.values ?? {}).forEach(([key, value]) => {
    const id = key.split('|')[0]!;
    if (stored.touched?.[id] !== day) return;
    Map.prototype.set.call(drafts, key, value);
    touched[id] = day;
  });
}
function useDraft<T>(key: string, init: () => T) {
  const [value, setValue] = useState<T>(() => (drafts.has(key) ? (drafts.get(key) as T) : init()));
  useEffect(() => { drafts.set(key, value); }, [key, value]);
  return [value, setValue] as const;
}

// A scorecard's choices start on the last saved run's (app review I3, user 2026-12-12: "Yes"; as the Skills keep theirs): read once when the entry is first
// opened in this visit (a choice already made in this visit wins), and kept again when a run is saved. fields: name -> [value, set, ok?]
type KeptField = readonly [string | number, (value: any) => void, ((value: string | number) => boolean)?];
function useKeptSetup(drillId: string, fields: Record<string, KeptField>) {
  const fresh = useRef(Object.keys(fields).every((name) => !drafts.has(`${drillId}|${name}`)));
  useEffect(() => {
    if (!fresh.current) return;
    loadEntrySetup(drillId).then((kept) => {
      if (!kept) return;
      Object.entries(fields).forEach(([name, [, set, ok]]) => { const value = kept[name]; if (value !== undefined && (!ok || ok(value))) set(value); });
    });
  }, [drillId]);
  return () => { keepEntrySetup(drillId, Object.fromEntries(Object.entries(fields).map(([name, [value]]) => [name, value]))); };
}

// Edit a saved result (app review I5, user 2026-12-12: "Yes"): the scorecard's boxes are filled in from the result, every string counts as entered, and the
// page opens on Results and save. The words the app wrote into the notes (distance, class, level, misses, holster ...) are taken back
// out so only your own notes show. clearScorecard empties the boxes again when the edit is closed without saving.
const generatedNote = (part: string) => /^(Pass|Fail) \(|\(raw [\d.]+ s|^\d+ miss(es)?$|^Class .+ HHF|^reloads |^Second chance: |^(Pistol|Rifle) \d+ m$|^\d+ yd$/.test(part);
export function userNotes(notes: string, labels: string[] = []) {
  return notes.split(' · ').filter((part) => part && !generatedNote(part) && !labels.includes(part)).join(' · ');
}
export function clearScorecard(drillId: string) {
  if (editingDrill === drillId) editingDrill = undefined;
  [...drafts.keys()].filter((key) => key.startsWith(`${drillId}|`)).forEach((key) => drafts.delete(key));
}
// A saved result's tapped hits, back on the strings they were tapped on (each string's row says how many are its own; until 2026-12-26 Edit left
// them out, and a string tapped again took the other strings' hits out of the result). One saved before then does not say so: its hits go
// back where every shot was tapped
function tapsBack({ tapHits = [], stageResults = [], scoringMode }: TrainingSession, rounds: number[]): Record<string, Tap[]> | undefined {
  const hits = tapHits.map(({ aim: _aim, ...tap }): Tap => tap);
  const told = stageResults.some((row) => row.taps);
  if (!hits.length) return undefined;
  if (scoringMode === 'End of course' && !told) return { end: hits };
  const counts = told ? stageResults.map((row) => row.taps ?? 0) : rounds.length === 1 ? [hits.length] : rounds;
  if (counts.reduce((sum, count) => sum + count, 0) !== hits.length) return undefined;
  let from = 0;
  return Object.fromEntries(counts.map((count, index) => { from += count; return [String(index), hits.slice(from - count, from)] as const; }).filter(([, own]) => own.length));
}
// The hits of a time-plus run scored at the end of the course. One saved before 2026-12-26 kept its times and how many hits and misses it had,
// not the zones (and Edit gave it all A's): its hits outside the middle go in the nearest boxes that give the score it had
function endHits(standard: PointsDownStandard, { zoneHits, downHits, hits, shots, stageResults = [], timeSeconds = 0 }: TrainingSession) {
  if (zoneHits) return { zero: zoneHits.a, one: zoneHits.c, three: zoneHits.d, miss: zoneHits.m };
  if (downHits) return downHits;
  const [oneDown, threeDown, missDown] = standard.zones?.down ?? idpaDown;
  const miss = shots - hits;
  const added = timeSeconds - stageResults.reduce((sum, row) => sum + row.timeSeconds, 0);
  const ones = (three: number) => Math.round((added / standard.secondsPerPointDown - miss * missDown - three * threeDown) / oneDown);
  let three = 0;
  while (ones(three) + three > hits) three += 1;
  return { zero: hits - ones(three) - three, one: ones(three), three, miss };
}
export function prefillScorecard(drill: Drill, session: TrainingSession) {
  clearScorecard(drill.id);
  editingDrill = drill.id;
  const set = (name: string, value: unknown) => drafts.set(`${drill.id}|${name}`, value);
  const setTaps = (rounds: number[]) => {
    const taps = tapsBack(session, rounds);
    if (!taps) return;
    set('taps', taps);
    set('tapOpen', Object.fromEntries(Object.keys(taps).map((key) => [key, true]))); // the target stays open when its hits are cleared to tap them again
    set('tapsBack', true);
  };
  const rows = session.stageResults ?? [];
  const text = (value?: number) => (value ? String(value) : '');
  set('firearm', session.firearm ?? '');
  if (session.photoUri) set('photo', session.photoUri);
  const par = parTimeStandards[drill.id];
  if (par) {
    const labels = [...(par.tiers ?? []).map((item) => item.label), ...(par.handicaps?.holsters ?? []).map((item) => item.label)];
    const parts = session.notes.split(' · ');
    const tierIndex = (par.tiers ?? []).findIndex((item) => item === tierOf(session));
    const holsterIndex = (par.handicaps?.holsters ?? []).findIndex((item) => parts.includes(item.label));
    const reloadIndex = (par.handicaps?.reloads ?? []).findIndex((item) => parts.includes(`reloads ${item.label.toLowerCase()}`));
    const [holster, reload] = [Math.max(0, holsterIndex), Math.max(0, reloadIndex)];
    set('tier', Math.max(0, tierIndex)); set('holster', holster); set('reload', reload);
    const second = parts.find((part) => part.startsWith('Second chance: '));
    const retried = second ? (second.match(/\d+/g) ?? []).map((value) => Number(value) - 1) : [];
    // a saved time is the adjusted one and the box holds the raw one: until 2026-12-26 every edit added the holster's and reload's seconds again
    set('times', par.stages.map((_, index) => text(rows[index] && Math.round((rows[index]!.timeSeconds - handicapOf(par, holster, reload, index)) * 100) / 100)));
    set('starts', par.stages.map((_, index) => startText(rows[index]?.shotTimes)));
    set('misses', par.stages.map((_, index) => text(rows[index]?.m)));
    set('retries', par.stages.map((_, index) => retried.includes(index)));
    set('notes', userNotes(session.notes, labels));
    set('entered', par.stages.map(() => true));
    return;
  }
  const pd = pointsDownStandards[drill.id];
  if (pd) {
    // (runs saved before 2026-12-26 do not say how they were scored)
    const endOfCourse = session.scoringMode ? session.scoringMode === 'End of course' : rows.length > 0 && rows.every((row) => !row.a && !row.c && !row.d && !row.m) && session.hits > 0;
    set('mode', endOfCourse ? 'End of course' : 'String by string');
    if (endOfCourse) {
      const { zero, one, three, miss } = endHits(pd, session);
      set('end', { time: '', zero: String(zero), one: text(one), three: text(three), miss: text(miss) });
    }
    setTaps(pd.strings);
    set('entries', pd.strings.map((_, index) => ({ time: text(rows[index]?.timeSeconds), zero: endOfCourse ? '' : String(rows[index]?.a ?? ''), one: endOfCourse ? '' : text(rows[index]?.c), three: endOfCourse ? '' : text(rows[index]?.d), miss: endOfCourse ? '' : text(rows[index]?.m), ...startText(rows[index]?.shotTimes) })));
    set('notes', userNotes(session.notes));
    set('entered', pd.strings.map(() => true));
    return;
  }
  const config = configFor(drill);
  const endOfCourse = session.scoringMode === 'End of course';
  set('mode', session.scoringMode ?? 'String by string');
  set('entries', config.stages.map((_, index) => {
    const row = rows[index];
    return endOfCourse || !row ? { time: text(row?.timeSeconds), a: '', c: '', d: '', m: '', ns: '', pen: '', ...startText(row?.shotTimes) }
      : { time: text(row.timeSeconds), a: String(row.a), c: text(row.c), d: text(row.d), m: text(row.m), ns: text(row.ns), pen: text(row.pen), ...startText(row.shotTimes) };
  }));
  if (rows.some((row) => !row.timeSeconds)) set('untimed', true);
  if (endOfCourse) {
    const zones = session.zoneHits ?? { a: 0, c: 0, d: 0, m: 0 };
    set('end', { time: '', a: String(zones.a), c: text(zones.c), d: text(zones.d), m: text(zones.m), ns: text(session.penaltyCounts?.ns), pen: text(session.penaltyCounts?.pen) });
  }
  setTaps(config.stages.map((stage) => stage.rounds));
  if (session.distance) set('distance', session.distance);
  if (session.division) set('division', session.division);
  if (session.powerFactor) set('powerFactor', session.powerFactor);
  set('notes', userNotes(session.notes));
  set('entered', config.stages.map(() => true));
}

// How a multi-string scorecard is filled in, chosen from a drop-down
type ScoreMode = 'String by string' | 'End of course';
const scoreModes: ScoreMode[] = ['String by string', 'End of course'];

// Which part of a scorecard a page shows: one string (its index) or the results and Save; undefined shows the whole scorecard.
export type ScoreFocus = number | 'results';

// In the page's fixed bar (guided scorecards, copied from the Skills rep page's Next rep bar; app review follow-up, 2026-12-13):
// "Next string →" keeps the entries and opens the next string's page; on the last string still to enter it reads "See results" and
// opens the overall results. Back opens the string before (none on the first).
function EnterButton({ drillId, count, focus, complete, onDone, onBack }: { drillId: string; count: number; focus: number | number[]; complete: boolean; onDone?: (allEntered: boolean) => void; onBack?: () => void }) {
  const key = `${drillId}|entered`;
  const marked = Array.isArray(focus) ? focus : [focus];
  const after = ((drafts.get(key) as boolean[] | undefined) ?? Array.from({ length: count }, () => false)).map((value, index) => value || marked.includes(index));
  const last = after.every(Boolean);
  const first = marked.includes(0);
  return (
    <SheetFooter>
      <FooterButtons
        left={!first && onBack ? { label: 'Back', onPress: onBack } : null}
        right={{ label: last ? 'See results' : `Next ${Array.isArray(focus) ? 'stage' : 'string'} →`, onPress: () => {
          // every string must have been entered (Next tapped on its page), not only filled in: an A box can look complete
          drafts.set(key, after);
          onDone?.(complete && after.every(Boolean));
        } }}
      />
    </SheetFooter>
  );
}
// The Results page's Save result sits in the same bar, with Back to the last string; elsewhere (Score a run) it stays on the page
function SaveButton({ focus, onBack, disabled, onPress }: { focus?: ScoreFocus | number[]; onBack?: () => void; disabled: boolean; onPress: () => void }) {
  if (focus !== 'results') return <PrimaryButton disabled={disabled} label="Save result" onPress={onPress} />;
  return <SheetFooter><FooterButtons left={onBack ? { label: 'Back', onPress: onBack } : null} right={{ label: 'Save result', onPress, disabled }} /></SheetFooter>;
}
const clearEntered = (drillId: string) => drafts.delete(`${drillId}|entered`);
// After Save result, the run's boxes are dropped from the kept copy straight away. Resetting the boxes' state alone is not enough:
// saving closes the score page in the same moment, so the reset never reached the kept copy, and Score a run reopened with the saved
// run still filled in (user, 2026-12-14, on Bill Drill). Choices that carry over (distance, division, power factor, level) stay.
const clearRun = (drillId: string, names: string[]) => { names.forEach((name) => drafts.delete(`${drillId}|${name}`)); clearEntered(drillId); };

// Discard an unsaved run (user, 2026-12-14: "Add a “discard” option for an unsaved run"): a run's boxes, tapped hits, photo,
// firearm and notes count as entered once anything is typed, tapped or marked entered. The edit of a saved result is not an unsaved run.
// Choices that carry over (distance, division, power factor, level, holster, reloads) stay, as after Save result.
const RUN_KEYS = ['entries', 'end', 'firearm', 'notes', 'photo', 'taps', 'times', 'misses', 'retries', 'entered'];
const filledIn = (value: unknown): boolean => typeof value === 'string' ? value.trim() !== '' : typeof value === 'boolean' ? value
  : Array.isArray(value) ? value.some(filledIn) : value !== null && typeof value === 'object' ? Object.values(value).some(filledIn) : false;
export const hasUnsavedRun = (drillId: string) => editingDrill !== drillId && RUN_KEYS.some((name) => filledIn(drafts.get(`${drillId}|${name}`)));
export const discardRun = (drillId: string) => clearRun(drillId, [...RUN_KEYS, 'tapOpen']);

// For the drill page: which strings have been entered in the current run (cleared when the run is saved)
export const enteredStrings = (drillId: string, count: number): boolean[] =>
  ((drafts.get(`${drillId}|entered`) as boolean[] | undefined) ?? []).concat(Array.from({ length: count }, () => false)).slice(0, count);

// strings that are scored together on one page (P1T stages), or undefined
export const scoreGroupsFor = (drillId: string) => parTimeStandards[drillId]?.scoreGroups;
// what a saved par-time run's hits / shots count: its strings or stages passed, of all of them (undefined for other entries). History
// says "4/6 strings passed", like the Results page's "Strings passed 4 / 6" (user, 2026-12-09: it said "4/6 hits" on J3).
export const parTimeUnit = (drillId: string) => (parTimeStandards[drillId] ? parTimeStandards[drillId]!.unit ?? 'stage' : undefined);

const valuesFor = (config: AssessmentConfig) => config.pointValues ?? minorPoints;

// first, splits: the first shot and splits as typed (src/data/shotTimes.ts), optional
type Entry = { time: string; a: string; c: string; d: string; m: string; ns: string; pen: string } & Partial<StartText>;

const initialEntries = (stages: AssessmentConfig['stages']): Entry[] => stages.map((stage) => ({ time: '', a: String(stage.rounds), c: '', d: '', m: '', ns: '', pen: '' }));
const numberOf = (value: string) => Math.max(0, Number(value) || 0);

const timesOf = (entry: Partial<StartText>) => startTimes(entry.first ?? '', entry.splits ?? '');

export function FiftyRoundWorksheet({ drill, onClose, onSave }: { drill?: Drill; onClose: () => void; onSave: (session: NewSession) => void }) {
  const config = configFor(drill);
  const [entries, setEntries] = useState<Entry[]>(() => initialEntries(config.stages));
  const [firearm, setFirearm] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (drill) {
      setEntries(initialEntries(config.stages));
      setFirearm('');
      setNotes('');
    }
  }, [drill, config]);

  const calculated = useMemo(() => entries.map((entry, index) => {
    const a = numberOf(entry.a); const c = numberOf(entry.c); const d = numberOf(entry.d); const m = numberOf(entry.m); const ns = numberOf(entry.ns);
    const time = numberOf(entry.time);
    const shots = a + c + d + m;
    const values = valuesFor(config);
    const points = a * values.a + c * values.c + d * values.d + m * values.m - ns * (config.noShootPenalty ?? 0);
    const shotTimes = timesOf(entry);
    return { stage: index + 1, a, c, d, m, ns, timeSeconds: time, shots, points, hitFactor: time ? points / time : 0, ...(shotTimes ? { shotTimes } : {}) };
  }), [entries]);

  if (!drill) return null;

  const totals = calculated.reduce((sum, row) => ({
    time: sum.time + row.timeSeconds,
    a: sum.a + row.a,
    c: sum.c + row.c,
    d: sum.d + row.d,
    m: sum.m + row.m,
    points: sum.points + row.points,
    ns: sum.ns + row.ns,
    shots: sum.shots + row.shots,
  }), { time: 0, a: 0, c: 0, d: 0, m: 0, ns: 0, points: 0, shots: 0 });
  const overallHitFactor = totals.time ? totals.points / totals.time : 0;
  const complete = calculated.every((row, index) => row.timeSeconds > 0 && row.shots === config.stages[index]!.rounds);

  const update = (index: number, key: keyof Entry, value: string) => {
    setEntries((current) => current.map((entry, entryIndex) => entryIndex === index ? { ...entry, [key]: value } : entry));
  };

  return (
    <Modal animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet" visible>
      <SafeAreaView style={styles.page}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>Interactive scorecard</Text>
              <Text style={styles.title}>{config.title}</Text>
            </View>
            <Pressable onPress={onClose} style={styles.close}><Ionicons color={colors.text} name="close" size={23} /></Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={styles.summaryGrid}>
              <Summary label="Total time" value={totals.time ? `${totals.time.toFixed(2)} s` : '—'} />
              <Summary label="Total points" value={String(totals.points)} />
              <Summary label="Hit factor" value={totals.time ? overallHitFactor.toFixed(3) : '—'} accent />
              <Summary label="Shots" value={`${totals.shots}/${config.totalRounds}`} warning={totals.shots !== config.totalRounds} />
            </View>
            <Text style={styles.scoring}>A = {valuesFor(config).a} · C = {valuesFor(config).c} · D = {valuesFor(config).d} · M = {valuesFor(config).m}{config.noShootPenalty ? ` · NS = -${config.noShootPenalty}` : ''}</Text>

            {config.stages.map((stage, index) => {
              const row = calculated[index]!;
              const entry = entries[index]!;
              const roundMismatch = row.shots !== stage.rounds;
              return (
                <Card key={stage.stage} style={styles.stageCard}>
                  <View style={styles.stageHeader}>
                    <View style={styles.stageNumber}><Text style={styles.stageNumberText}>{stage.stage}</Text></View>
                    <View style={styles.flex}><Text style={styles.stageTitle}>String {stage.stage} · {stage.rounds} {stage.rounds === 1 ? 'round' : 'rounds'}</Text><Text style={styles.stageDescription}>{stage.label}</Text></View>
                  </View>
                  <WorksheetField label="Time (seconds)" placeholder="0.00" value={entry.time} onChangeText={(value) => update(index, 'time', value)} />
                  <StartTimesDrop small first={entry.first ?? ''} onChange={(next) => setEntries((current) => current.map((item, i) => (i === index ? { ...item, ...next } : item)))} rounds={stage.rounds} splits={entry.splits ?? ''} time={entry.time} />
                  <View style={styles.zoneRow}>
                    {(['a', 'c', 'd', 'm'] as const).map((zone) => (
                      <WorksheetField compact key={zone} label={zone.toUpperCase()} placeholder="0" value={entry[zone]} onChangeText={(value) => update(index, zone, value)} />
                    ))}
                    {config.noShootPenalty ? <WorksheetField compact label="NS" placeholder="0" value={entry.ns} onChangeText={(value) => update(index, 'ns', value)} /> : null}
                  </View>
                  <View style={styles.stageMetrics}>
                    <Text style={[styles.stageMetric, roundMismatch && styles.warning]}>{row.shots}/{stage.rounds} {config.countLabel ?? (config.classifier ? 'scored hits' : 'shots')}</Text>
                    <Text style={styles.stageMetric}>{row.points} pts</Text>
                    <Text style={styles.stageMetric}>HF {row.timeSeconds ? row.hitFactor.toFixed(3) : '—'}</Text>
                  </View>
                  {roundMismatch ? <Text style={styles.warningText}>Zone entries must total {stage.rounds} rounds.</Text> : null}
                </Card>
              );
            })}

            <Card style={styles.totalsCard}>
              <Text style={styles.totalsTitle}>Assessment totals</Text>
              <View style={styles.totalZones}>
                <ZoneTotal label="A" value={totals.a} /><ZoneTotal label="C" value={totals.c} /><ZoneTotal label="D" value={totals.d} /><ZoneTotal label="M" value={totals.m} />{config.noShootPenalty ? <ZoneTotal label="NS" value={totals.ns} /> : null}
              </View>
              <View style={styles.totalLine}><Text style={styles.totalLabel}>Total time</Text><Text style={styles.totalValue}>{totals.time.toFixed(2)} s</Text></View>
              <View style={styles.totalLine}><Text style={styles.totalLabel}>Total points</Text><Text style={styles.totalValue}>{totals.points} / {config.maxPoints}</Text></View>
              <View style={styles.totalLine}><Text style={styles.totalLabel}>Overall hit factor</Text><Text style={styles.totalAccent}>{totals.time ? overallHitFactor.toFixed(3) : '—'}</Text></View>
            </Card>

            <WorksheetField label="Firearm (optional)" placeholder={config.firearmPlaceholder} value={firearm} onChangeText={setFirearm} textKeyboard />
            <WorksheetField label="Notes (optional)" placeholder="What should change next time?" value={notes} onChangeText={setNotes} textKeyboard />
            <Text style={styles.safety}>Check every string before saving. Keep the muzzle safe while moving and reloading.</Text>
          </ScrollView>

          <View style={styles.footer}>
            {!complete ? <Text style={styles.footerHint}>Enter each string's time and hits.</Text> : null}
            <PrimaryButton disabled={!complete} label="Save assessment" onPress={() => onSave({
              drillId: drill.id,
              timeSeconds: totals.time,
              points: totals.points,
              penalties: totals.ns * (config.noShootPenalty ?? 0),
              penaltyCounts: { ns: totals.ns, pen: 0 },
              hits: totals.a + totals.c + totals.d,
              shots: totals.shots,
              firearm,
              notes,
              zoneHits: { a: totals.a, c: totals.c, d: totals.d, m: totals.m },
              stageResults: calculated.map(({ shots: _shots, ...row }) => row),
            })} />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

type InlineString = {
  title: string;
  instructions: string;
  loadout: NonNullable<Drill['loadout']>[number];
};

const assessmentGuidance: Record<string, {
  day: string[];
  night: string[];
  easy: string;
  hard: string;
}> = {
  'imported-trex-carry-pistol': {
    day: ['Minuteman: 5.0+ HF', 'Militiaman: 3.0–4.9 HF', 'Prepared Citizen: 1.5–2.9 HF'],
    night: ['Minuteman: 4.5+ HF', 'Militiaman: 2.5–4.4 HF', 'Prepared Citizen: 1.0–2.4 HF'],
    easy: 'Replace all head-box shots with regular torso hits and replace all single-hand shooting with a standard two-handed grip.',
    hard: 'Add one no-shoot target to each target. One covers one third of the center A\u00A0zone, and the other covers half of either the left or right target’s C\u00A0zone.',
  },
  'imported-trex-close-quarters-rifle': {
    day: ['Minuteman: 4.0+ HF', 'Militiaman: 2.5–3.9 HF', 'Prepared Citizen: 1.0–2.4 HF'],
    night: ['Minuteman: 3.5+ HF', 'Militiaman: 2.0–3.4 HF', 'Prepared Citizen: 1.0–1.9 HF'],
    easy: 'Replace all head-box shots with regular torso hits.',
    hard: 'Add one no-shoot target covering one third of the center A\u00A0zone on either center target, and one no-shoot target covering half of the C\u00A0zone on either outside target.',
  },
  'imported-trex-secondary-pistol': {
    day: ['Minuteman: 5.5+ HF', 'Militiaman: 3.5–5.4 HF', 'Prepared Citizen: 2.0–3.4 HF'],
    night: ['Minuteman: 5.0+ HF', 'Militiaman: 3.0–4.9 HF', 'Prepared Citizen: 1.5–2.9 HF'],
    easy: 'Replace the tuxedo target with a standard USPSA/IPSC target and replace all head-box shots with regular torso hits.',
    hard: 'Add two no-shoot targets to the center target covering the left and right sides of the C and D\u00A0zones, plus one no-shoot target covering half of the center A\u00A0zone on either outside target.',
  },
  'imported-trex-intermediate-carbine': {
    day: ['Minuteman: 4.0+ HF', 'Militiaman: 2.5–3.9 HF', 'Prepared Citizen: 1.0–2.4 HF'],
    night: ['Minuteman: 3.5+ HF', 'Militiaman: 2.0–3.4 HF', 'Prepared Citizen: 1.0–1.9 HF'],
    easy: 'Replace all head-box standards with regular torso hits and perform the 300-yard drills on the 200-yard target.',
    hard: 'Use four redacted D-zone USPSA/IPSC targets. Hits in the D\u00A0zone are considered hard-cover hits and score as misses.',
  },
};

// Tapped hits on a scorecard with A, C, D and M boxes (user, 2026-11-30), hit factor or time plus: string by string ('0', '1', ...) or for the
// whole course ('end'), in cm on the USPSA target. heads: how many of a string's shots are for a head box, where its hits are read by part.
function useTappedHits(drill: Drill, strings: Array<{ rounds: number; heads?: number }>, atEnd: boolean, highScores?: boolean) {
  const [taps, setTaps] = useDraft<Record<string, Tap[]>>(`${drill.id}|taps`, () => ({}));
  const [open, setOpen] = useDraft<Record<string, boolean>>(`${drill.id}|tapOpen`, () => ({}));
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
  const course = { rounds: sum(strings.map(({ rounds }) => rounds)), heads: sum(strings.map(({ heads = 0 }) => heads)) };
  const aimed = (key: string, rounds: number, heads = 0) => (course.heads ? aimedTaps(taps[key] ?? [], rounds, { heads }) : taps[key] ?? []);
  // a course scored at the end keeps the hits tapped there, or the ones tapped on its strings before
  const whole = atEnd ? aimed('end', course.rounds, course.heads) : [];
  const own = strings.map(({ rounds, heads }, index) => (whole.length ? [] : aimed(String(index), rounds, heads)));
  return {
    course,
    // the button over the boxes and the target it opens: what the hits score fills the boxes in
    pad: (key: string, { rounds, heads }: { rounds: number; heads?: number }, fill: (zone: TapZone, value: string) => void) => {
      const headShots = heads ? { heads, highScores } : undefined;
      return open[key] || taps[key]?.length ? (
        <TargetTapPad prompt={comstockTapLine(drill)} headShots={headShots} rounds={rounds} taps={taps[key] ?? []} onChange={(next) => {
          setTaps((current) => ({ ...current, [key]: next }));
          const counts = headShots ? zonesByPart(next, rounds, headShots) : countZones(next);
          (['a', 'c', 'd', 'm'] as const).forEach((zone) => fill(zone, next.length ? String(counts[zone]) : ''));
        }} />
      ) : <SecondaryButton label="Tap hits on the target" onPress={() => setOpen((current) => ({ ...current, [key]: true }))} />;
    },
    // what a result keeps: every tapped hit, all strings together, and the pattern worked out from them (an edited one whose hits were all taken
    // back keeps none); and on a string's row, how many are its own
    kept: () => {
      const all = whole.length ? whole : own.flat();
      const pattern = patternOf(all);
      return all.length || drafts.has(`${drill.id}|tapsBack`) ? { tapHits: all, ...(pattern.length ? { hitPattern: pattern } : {}) } : {};
    },
    keptOn: (index: number) => (own[index]!.length ? { taps: own[index]!.length } : {}),
    clearEnd: () => setTaps(({ end: _end, ...rest }) => rest),
    clear: () => { setTaps({}); setOpen({}); },
  };
}

// withCourse (user, 2026-11-26: "I prefer the structure of P1T and J3"): each string's score boxes sit inside that string's card, under its
// steps and loadout, as on the par-time standards; the options (points, scoring mode) go in one card above the strings.
export function InlineFiftyRoundWorksheet({ drill, strings, onSave, withCourse = false, focus, onDone, onBack }: { drill: Drill; strings: InlineString[]; onSave: (session: NewSession) => void; withCourse?: boolean; focus?: ScoreFocus; onDone?: (allEntered: boolean) => void; onBack?: () => void }) {
  const config = configFor(drill);
  const guidance = assessmentGuidance[drill.id];
  // One scorecard for every hit-factor entry (user, 2026-11-26): an empty A box fills itself in as the rounds minus C, D and M. NS and
  // PEN never count toward the rounds. Division, power factor and the HHF card are for USPSA classifiers only.
  const startEntries = () => initialEntries(config.stages).map((entry) => ({ ...entry, a: '' }));
  const startEnd = (): Entry => ({ time: '', a: '', c: '', d: '', m: '', ns: '', pen: '' });
  const autoA = (entry: Entry, rounds: number) => Math.max(0, rounds - numberOf(entry.c) - numberOf(entry.d) - numberOf(entry.m));
  const isAuto = (entry: Entry) => entry.a.trim() === '';
  const aOf = (entry: Entry, rounds: number) => isAuto(entry) ? autoA(entry, rounds) : numberOf(entry.a);
  const shownZone = (entry: Entry, zone: 'a' | 'c' | 'd' | 'm', rounds: number) => zone === 'a' && isAuto(entry) ? String(autoA(entry, rounds)) : entry[zone];
  const [entries, setEntries] = useDraft<Entry[]>(`${drill.id}|entries`, startEntries);
  const penLabel = config.overtimeBox ? 'OT' : 'PEN';
  const overtimeGrace = config.overtimeBox ? OVERTIME : 0;
  const [chosenMode, setScoreMode] = useDraft<ScoreMode>(`${drill.id}|mode`, () => 'String by string');
  const byString = hitFactorStandards[drill.id]; // passed string by string, each at its own hit factor (Gateway)
  const scoreMode: ScoreMode = byString ? 'String by string' : chosenMode;
  const [endScore, setEndScore] = useDraft<Entry>(`${drill.id}|end`, startEnd);
  const [firearm, setFirearm] = useDraft(`${drill.id}|firearm`, () => '');
  const [notes, setNotes] = useDraft(`${drill.id}|notes`, () => '');
  // an edited result keeps its own division and power factor (app review I5)
  const [division, setDivision] = useState<string>(() => (drafts.get(`${drill.id}|division`) as string | undefined) ?? 'Limited');
  const editedPowerFactor = drafts.get(`${drill.id}|powerFactor`) as PowerFactor | undefined;
  const [saved, setSaved] = useSavedNote();
  const [hhfs, setHhfs] = useState<Record<string, string>>({});
  const [powerFactors, setPowerFactors] = useState<Record<string, PowerFactor>>({});
  const [skillPowerFactor, setSkillPowerFactor] = useState<PowerFactor>('Minor');
  // a drill shot at a distance you choose (the book drills): kept for the next run, saved with the result
  const [distanceText, setDistanceText] = useDraft<string>(`${drill.id}|distance`, () => drill.distanceChoices?.[0] ?? '');
  const [holsterText, setHolsterText] = useDraft<string>(`${drill.id}|holster`, () => config.holsterPassHitFactors?.[0]?.label ?? '');
  const keepSetup = useKeptSetup(drill.id, { mode: [scoreMode, setScoreMode, (value) => scoreModes.includes(value as ScoreMode)], distance: [distanceText, setDistanceText, (value) => Boolean(drill.distanceChoices?.includes(String(value)))], holster: [holsterText, setHolsterText, (value) => Boolean(config.holsterPassHitFactors?.some((option) => option.label === value))] });
  const holsterChoice = config.holsterPassHitFactors?.find((option) => option.label === holsterText) ?? config.holsterPassHitFactors?.[0];
  const passHitFactor = holsterChoice?.hitFactor ?? config.passHitFactor;
  const distance = drill.distanceChoices?.includes(distanceText) ? distanceText : undefined;
  const [photoUri, setPhotoUri] = useDraft<string | undefined>(`${drill.id}|photo`, () => undefined);
  const [typingAt, typing] = useTyping();
  const tapped = useTappedHits(drill, config.stages, scoreMode === 'End of course', config.highBodyScores);
  // tap scoring needs a USPSA target's A / C / D / M zones ("Every hit, auto-scored" on "All USPSA scorecards", user, 2026-11-30): not a card with
  // a B zone (Xray Alpha CQB), nor your own points drill on another target (its Target format)
  const canTap = (config.cLabel ?? 'C') === 'C' && (!config.pointsOnly || drill.targetFormat === 'USPSA/IPSC');
  // "The minimum score for a course of fire or string will be zero" (rule 9.5.6); Gateway's strings are "structured ... like traditional
  // USPSA classifier stages"
  const floorAtZero = Boolean(config.classifier || config.skill || byString);

  useEffect(() => {
    if (!config.skill) return;
    if (editedPowerFactor) { setSkillPowerFactor(editedPowerFactor); return; }
    loadClassifierHhf().then((store) => { if (store.skillPowerFactor) setSkillPowerFactor(store.skillPowerFactor); });
  }, [config.skill]);
  const chooseSkillPowerFactor = (option: PowerFactor) => {
    setSkillPowerFactor(option);
    loadClassifierHhf().then((store) => saveClassifierHhf({ ...store, skillPowerFactor: option }));
  };

  useEffect(() => {
    if (!config.classifier) return;
    loadClassifierHhf().then((store) => {
      const edited = drafts.get(`${drill.id}|division`) as string | undefined;
      if (store.division && !edited) setDivision(store.division);
      setHhfs(store.hhf ?? {});
      setPowerFactors(edited && editedPowerFactor ? { ...store.powerFactor, [edited]: editedPowerFactor } : store.powerFactor ?? {});
    });
  }, [config.classifier]);

  const hhfKey = `${drill.id}|${division}`;
  const defaultHhf = classifierHhf[drill.stageNumber ?? '']?.[division];
  const customHhf = hhfs[hhfKey];
  const hhfText = customHhf ?? (defaultHhf ? String(defaultHhf) : '');
  const usingDefault = customHhf === undefined && defaultHhf !== undefined;
  const updateClassifierSettings = (nextDivision: string, nextHhfs: Record<string, string>, nextPowerFactors: Record<string, PowerFactor> = powerFactors) => {
    setDivision(nextDivision);
    setHhfs(nextHhfs);
    setPowerFactors(nextPowerFactors);
    saveClassifierHhf({ division: nextDivision, hhf: nextHhfs, powerFactor: nextPowerFactors });
  };
  // Classifiers score C and D by power factor; divisions that cannot shoot major always score minor.
  const majorAllowed = majorDivisions.includes(division);
  const powerFactor: PowerFactor = config.skill ? skillPowerFactor : majorAllowed ? (powerFactors[division] ?? 'Minor') : 'Minor';
  const values = config.classifier || config.skill ? { ...valuesFor(config), ...powerFactorPoints[powerFactor] } : valuesFor(config);


  const calculated = useMemo(() => entries.map((entry, index) => {
    const a = aOf(entry, config.stages[index]!.rounds); const c = numberOf(entry.c); const d = numberOf(entry.d); const m = numberOf(entry.m); const ns = numberOf(entry.ns); const pen = numberOf(entry.pen);
    const time = numberOf(entry.time);
    const shots = a + c + d + m;
    const raw = a * values.a + c * values.c + d * values.d + m * values.m - ns * (config.noShootPenalty ?? 0) - pen * (config.proceduralPenalty ?? 0);
    // USPSA rule 9.5.6: a string or course of fire never scores below zero.
    const points = floorAtZero ? Math.max(0, raw) : raw;
    const shotTimes = timesOf(entry);
    return { stage: index + 1, a, c, d, m, ns, pen, timeSeconds: time, shots, points, hitFactor: time ? points / time : 0, ...(shotTimes ? { shotTimes } : {}) };
  }), [entries, values.a, values.c, values.d, values.m]);

  const stringTotals = calculated.reduce((sum, row) => ({
    time: sum.time + row.timeSeconds,
    a: sum.a + row.a,
    c: sum.c + row.c,
    d: sum.d + row.d,
    m: sum.m + row.m,
    points: sum.points + row.points,
    ns: sum.ns + row.ns,
    pen: sum.pen + row.pen,
    shots: sum.shots + row.shots,
  }), { time: 0, a: 0, c: 0, d: 0, m: 0, ns: 0, pen: 0, points: 0, shots: 0 });
  const endA = aOf(endScore, config.totalRounds); const endC = numberOf(endScore.c); const endD = numberOf(endScore.d); const endM = numberOf(endScore.m); const endNs = numberOf(endScore.ns); const endPen = numberOf(endScore.pen);
  const endShots = endA + endC + endD + endM;
  const totals = scoreMode === 'String by string' ? stringTotals : {
    ...stringTotals,
    a: endA,
    c: endC,
    d: endD,
    m: endM,
    ns: endNs,
    pen: endPen,
    points: (floorAtZero ? (raw: number) => Math.max(0, raw) : (raw: number) => raw)(endA * values.a + endC * values.c + endD * values.d + endM * values.m - endNs * (config.noShootPenalty ?? 0) - endPen * (config.proceduralPenalty ?? 0)),
    shots: endShots,
  };
  const overallHitFactor = totals.time ? totals.points / totals.time : 0;
  const ibxClassification = drill.id !== 'imported-ibx-standard' || !totals.time ? undefined
    : overallHitFactor >= 5.5 ? 'Expert'
      : overallHitFactor >= 4.5 ? 'Advanced'
        : overallHitFactor >= 3 ? 'Intermediate'
          : 'Novice';
  const highHitFactor = Number(hhfText);
  const percent = config.classifier && totals.time && highHitFactor > 0 ? classifierPercent(overallHitFactor, highHitFactor) : undefined;
  const achievedClass = percent === undefined ? undefined : classFromPercent(percent);
  // A time limit cannot be checked without the time (user, 2026-12-26, on Bill Drill Run Down: "Why is time listed as optional? I feel like that
  // should be a requirement"), so it is optional only on a points drill of your own, which has none. A run saved without its times before
  // then can still be edited, and shows no total time
  const timeOptional = Boolean(config.pointsOnly) && !config.stages.some((stage) => stage.par);
  const untimed = Boolean(drafts.get(`${drill.id}|untimed`));
  const withoutTime = timeOptional || untimed;
  const timesComplete = withoutTime || calculated.every((row) => row.timeSeconds > 0);
  const cLabel = config.cLabel ?? 'C';
  const passedPoints = config.pointsOnly?.passPoints !== undefined ? totals.points >= config.pointsOnly.passPoints : false;
  // what the page calls the course in its totals and save button: a standard or an assessment
  const kind = drill.collection === 'Standard' ? 'Standard' : 'Assessment';
  const stringClasses = byString ? calculated.map((row, index) => row.timeSeconds ? stringClassOf(byString, index, row.hitFactor) : undefined) : [];
  const everyStringPassed = stringClasses.every(Boolean);
  const scoresComplete = scoreMode === 'String by string'
    ? calculated.every((row, index) => row.shots === config.stages[index]!.rounds)
    : endShots === config.totalRounds;
  // Points only: A fills itself in, so with an optional time a page with nothing entered was a perfect run, kept by one tap on Save result
  // (found 2026-12-26). Something of the run has to be entered first
  const nothingIn = (rows: Entry[]) => Boolean(config.pointsOnly) && !filledIn(scoreMode === 'String by string' ? rows : [endScore, rows.map(({ time, first, splits }) => [time, first, splits])]);
  const nothingEntered = nothingIn(entries);
  // and the time is its last shot's, so a string over its par has at least one late shot: a run at 16.40 s was GOOD with 18 A's. Its late
  // shots have to be counted first (as misses, or in OT where the card has that box)
  const overPar = calculated.filter((row, index) => isOverPar(drill.id, index, row.timeSeconds));
  const lateIn = ({ m, pen }: { m: number; pen: number }) => (config.overtimeBox ? pen : m);
  const lateToCount = scoreMode === 'String by string' ? overPar.filter((row) => !lateIn(row)) : lateIn(totals) < overPar.length ? overPar : [];
  const complete = timesComplete && scoresComplete && !nothingEntered && !lateToCount.length;
  const late = lateToCount.map((row) => row.stage);
  const lateShotsLine = `${config.stages.length < 2 ? 'Over par' : late.length < 2 ? `String ${late[0]} is over par` : `Strings ${late.slice(0, -1).join(', ')} and ${late[late.length - 1]} are over par`}: ${config.overtimeBox ? 'enter' : 'count'} ${config.stages.length < 2 ? 'the' : late.length < 2 ? 'its' : 'their'} late shots ${config.overtimeBox ? 'in OT' : 'as misses (M)'}.`;
  // what the results say of a one-string course, whose time box is on the same page: as with that box empty while its time is still being
  // typed (useTyping)
  const nothingYet = typingAt === undefined ? nothingEntered : nothingIn(entries.map((entry, index) => (index === typingAt ? { ...entry, time: '' } : entry)));
  const shown = typingAt === undefined ? { complete, timed: totals.time > 0, percent, achievedClass, ibxClassification }
    : { complete: withoutTime && scoresComplete && !nothingYet, timed: false };
  const missing = complete || saved ? '' : !timesComplete ? 'Enter a time for every string.' : nothingEntered ? 'Enter a time or your hits.'
    : lateToCount.length && scoresComplete ? (typingAt === undefined ? lateShotsLine : '')
      : scoreMode === 'String by string' ? 'Enter the required number of scored shots for every string.' : `End-of-course zone entries must total ${config.totalRounds} rounds.`;

  const update = (index: number, key: keyof Entry, value: string) => {
    setSaved(false);
    setEntries((current) => current.map((entry, entryIndex) => entryIndex === index ? { ...entry, [key]: value } : entry));
  };
  const updateStart = (index: number, next: StartText & { time: string }) => {
    setSaved(false);
    setEntries((current) => current.map((entry, entryIndex) => entryIndex === index ? { ...entry, ...next } : entry));
  };
  // the strings' shot times, read as on a Skills Results page (src/data/shotTimes.ts)
  const shotRuns = calculated.map((row) => row.shotTimes).filter((times): times is number[] => Boolean(times?.length));

  // what the strings hold goes along to the end of the course; with nothing entered on them, what was entered there stays (until 2026-12-26
  // picking the same choice again emptied it)
  const chooseScoreMode = (mode: ScoreMode) => {
    if (mode === scoreMode) return;
    if (mode === 'End of course' && entries.some(({ a, c, d, m, ns, pen }) => filledIn([a, c, d, m, ns, pen]))) {
      tapped.clearEnd();
      setEndScore({ time: '', a: '', c: stringTotals.c ? String(stringTotals.c) : '', d: stringTotals.d ? String(stringTotals.d) : '', m: stringTotals.m ? String(stringTotals.m) : '', ns: stringTotals.ns ? String(stringTotals.ns) : '', pen: stringTotals.pen ? String(stringTotals.pen) : '' });
    }
    setScoreMode(mode);
  };

  const resultCards = (
    <>
      <Card style={styles.totalsCard}>
        <Text style={styles.totalsTitle}>Totals</Text>
        <View style={styles.totalZones}>
          <ZoneTotal label="A" value={totals.a} /><ZoneTotal label={cLabel} value={totals.c} /><ZoneTotal label="D" value={totals.d} /><ZoneTotal label="M" value={totals.m} />{config.noShootPenalty ? <ZoneTotal label="NS" value={totals.ns} /> : null}{config.proceduralPenalty ? <ZoneTotal label={penLabel} value={totals.pen} /> : null}
        </View>
        {timeOptional || (untimed && !totals.time) ? null : <View style={styles.totalLine}><Text style={styles.totalLabel}>Total time</Text><Text style={styles.totalValue}>{totals.time.toFixed(2)} s</Text></View>}
        <View style={styles.totalLine}><Text style={styles.totalLabel}>Total points</Text><Text style={styles.totalValue}>{totals.points} / {config.maxPoints}</Text></View>
        {config.pointsOnly ? (
          <>
            <View style={styles.totalLine}><Text style={styles.totalLabel}>Score</Text><Text style={styles.totalAccent}>{nothingYet ? '—' : `${(totals.points / config.maxPoints * 100).toFixed(1)}%`}</Text></View>
            {config.pointsOnly.passPoints !== undefined ? <View style={styles.totalLine}><Text style={styles.totalLabel}>{kind} result</Text><Text style={!shown.complete ? styles.totalValue : passedPoints ? styles.passResult : styles.failResult}>{!shown.complete ? 'Pending' : passedPoints && config.pointsOnly.goodPoints && totals.points >= config.pointsOnly.goodPoints ? 'GOOD' : passedPoints ? 'PASS' : 'FAIL'}</Text></View> : null}
          </>
        ) : byString ? (
          <>
            {calculated.map((row, index) => (
              <View key={row.stage} style={styles.totalLine}>
                <Text style={styles.totalLabel}>String {row.stage}</Text>
                <Text style={stringClasses[index] ? styles.totalValue : row.timeSeconds ? styles.failResult : styles.totalValue}>{row.timeSeconds ? `${hitFactorShown(byString, index, row.hitFactor, 3)} HF · ${stringClasses[index] ? `${stringClasses[index]} class` : 'below A'}` : '—'}</Text>
              </View>
            ))}
            <View style={styles.totalLine}>
              <Text style={styles.totalLabel}>{kind} result</Text>
              <Text style={!complete ? styles.totalValue : everyStringPassed ? styles.passResult : styles.failResult}>{!complete ? 'Pending' : everyStringPassed ? 'PASS' : 'FAIL'}</Text>
            </View>
          </>
        ) : <View style={styles.totalLine}><Text style={styles.totalLabel}>Overall hit factor</Text><Text style={styles.totalAccent}>{shown.timed ? overallHitFactor.toFixed(3) : '—'}</Text></View>}
        {passHitFactor ? (
          <View style={styles.totalLine}>
            <Text style={styles.totalLabel}>{kind} result</Text>
            <Text style={!shown.complete ? styles.totalValue : overallHitFactor >= passHitFactor && (!config.missIsAutomaticFailure || totals.m === 0) ? styles.passResult : styles.failResult}>
              {!shown.complete ? 'Pending' : overallHitFactor >= passHitFactor && (!config.missIsAutomaticFailure || totals.m === 0) ? 'PASS' : 'FAIL'}
            </Text>
          </View>
        ) : null}
      </Card>
      <YourTimes drillId={drill.id} runs={shotRuns} />
      {config.classifier ? (
        <Card style={styles.guidanceCard}>
          <Text style={styles.totalsTitle}>Classification</Text>
          <Text style={styles.scoreModeHint}>Class: your hit factor as a percentage of the stage’s High Hit Factor (HHF) for your division.</Text>
          <WorksheetField label={`${division} HHF for this stage`} placeholder="e.g. 9.8835" value={hhfText} onChangeText={(value) => updateClassifierSettings(division, { ...hhfs, [hhfKey]: value })} />
          <Text style={styles.scoreModeHint}>{usingDefault ? `Preloaded: ${classifierHhfSourceByStage[drill.stageNumber ?? ''] ?? classifierHhfSource}. Change it if USPSA updates it.` : defaultHhf === undefined ? 'No preloaded HHF. Enter it from uspsa.org/classifiers.' : 'Using your entered HHF.'}</Text>
          {customHhf !== undefined && defaultHhf !== undefined ? (
            <Pressable onPress={() => { const next = { ...hhfs }; delete next[hhfKey]; updateClassifierSettings(division, next); }}><Text style={styles.linkText}>Reset to the preloaded {defaultHhf}</Text></Pressable>
          ) : null}
          <Pressable onPress={() => Linking.openURL('https://uspsa.org/classifiers')}><Text style={styles.linkText}>Check the current HHF on uspsa.org/classifiers</Text></Pressable>
          <View style={styles.totalLine}><Text style={styles.totalLabel}>Percent of HHF</Text><Text style={styles.totalValue}>{shown.percent === undefined ? '—' : `${shown.percent.toFixed(2)}%`}</Text></View>
          <View style={styles.totalLine}><Text style={styles.totalLabel}>Class</Text><Text style={shown.achievedClass ? styles.totalAccent : styles.totalValue}>{shown.achievedClass ? `${shown.achievedClass.label} · ${shown.achievedClass.name}` : highHitFactor > 0 ? 'Enter a raw time' : 'Enter the HHF'}</Text></View>
          {classCutoffs.map((cutoff) => <Text key={cutoff.label} style={[styles.guidanceText, shown.achievedClass?.label === cutoff.label && styles.activeClass]}>{cutoff.label}: {cutoff.range}</Text>)}
          {/* no training-goal line (app review R1, user 2026-12-12: "Just remove the training goals. The class percentages are already
              provided for each classifier.") */}
        </Card>
      ) : null}
      {drill.id === 'imported-ibx-standard' ? (
        <Card style={styles.guidanceCard}>
          <Text style={styles.totalsTitle}>Performance classification</Text>
          <View style={styles.totalLine}><Text style={styles.totalLabel}>Current result</Text><Text style={shown.ibxClassification ? styles.passResult : styles.totalValue}>{shown.ibxClassification ?? 'Pending'}</Text></View>
          <Text style={styles.guidanceText}>Expert: 5.50+ hit factor</Text>
          <Text style={styles.guidanceText}>Advanced: 4.50–5.49 hit factor</Text>
          <Text style={styles.guidanceText}>Intermediate: 3.00–4.49 hit factor</Text>
          <Text style={styles.guidanceText}>Novice: below 3.00 hit factor</Text>
        </Card>
      ) : null}
      {byString ? (
        <Card style={styles.guidanceCard}>
          <Text style={styles.totalsTitle}>Passing standard</Text>
          {byString.stages.map(({ classes }, index) => <Text key={index} style={styles.guidanceText}>String {index + 1}: {classes[0]!.hitFactor % 1 ? classes[0]!.hitFactor : classes[0]!.hitFactor.toFixed(1)} hit factor or higher</Text>)}
        </Card>
      ) : null}
      {passHitFactor ? (
        <Card style={styles.guidanceCard}>
          <Text style={styles.totalsTitle}>{kind === 'Standard' ? 'Passing standard' : 'Assessment standard'}</Text>
          <Text style={styles.guidanceText}>Pass: {passHitFactor.toFixed(1)} hit factor or higher{holsterChoice ? ` (${holsterChoice.label.split(' ')[0]})` : ''}</Text>
          {config.missIsAutomaticFailure ? <Text style={styles.guidanceText}>Any miss fails.</Text> : null}
        </Card>
      ) : null}
      {config.pointsOnly?.passPoints !== undefined ? (
        <Card style={styles.guidanceCard}>
          <Text style={styles.totalsTitle}>Passing standard</Text>
          <Text style={styles.guidanceText}>Pass: {config.pointsOnly.passPoints} points or more</Text>
          {config.pointsOnly.goodPoints !== undefined ? <Text style={styles.guidanceText}>Good: {config.pointsOnly.goodPoints} points or more</Text> : null}
        </Card>
      ) : null}
      {guidance ? (
        <>
          <Card style={styles.guidanceCard}>
            <Text style={styles.totalsTitle}>Performance classifications</Text>
            <Text style={styles.guidanceHeading}>Day standards</Text>
            {guidance.day.map((standard) => <Text key={standard} style={styles.guidanceText}>{standard}</Text>)}
            <Text style={styles.guidanceHeading}>Night standards</Text>
            {guidance.night.map((standard) => <Text key={standard} style={styles.guidanceText}>{standard}</Text>)}
          </Card>
          <Card style={styles.guidanceCard}>
            <Text style={styles.totalsTitle}>Course options</Text>
            <Text style={styles.guidanceHeading}>Easy mode</Text>
            <Text style={styles.guidanceText}>{guidance.easy}</Text>
            <Text style={styles.guidanceHeading}>Hard mode</Text>
            <Text style={styles.guidanceText}>{guidance.hard}</Text>
          </Card>
        </>
      ) : null}
      {config.skill ? (
        // Skill builders (user, 2026-11-25): a target photo; the hit pattern now comes from the taps (2026-11-30).
        <Card style={[styles.guidanceCard, styles.photoCard]}>
          <Text style={styles.totalsTitle}>Target photo</Text>
          <TargetPhotoField uri={photoUri} onChange={setPhotoUri} />
        </Card>
      ) : null}
      <WorksheetField label="Firearm (optional)" placeholder={config.firearmPlaceholder} value={firearm} onChangeText={setFirearm} textKeyboard />
      <WorksheetField label="Notes (optional)" placeholder="What should change next time?" value={notes} onChangeText={setNotes} textKeyboard />
      {missing ? <Text style={styles.footerHint}>{missing}</Text> : null}
      <SaveButton focus={focus} onBack={onBack} disabled={!complete} onPress={() => { keepSetup(); onSave({
        drillId: drill.id,
        timeSeconds: totals.time,
        points: totals.points,
        penalties: totals.ns * (config.noShootPenalty ?? 0) + totals.pen * (config.proceduralPenalty ?? 0),
        penaltyCounts: { ns: totals.ns, pen: totals.pen },
        hits: totals.a + totals.c + totals.d,
        shots: totals.shots,
        firearm,
        notes: [distance ?? '', holsterChoice ? `${holsterChoice.label.split(' ')[0]} holster · ${complete && overallHitFactor >= holsterChoice.hitFactor ? 'Pass' : 'Fail'} (${holsterChoice.hitFactor.toFixed(1)} HF needed)` : '', byString ? `${everyStringPassed ? 'Pass' : 'Fail'} (${calculated.map((row, index) => Object.values(hitFactorAndClass(byString, index, row.hitFactor)).join(' ')).join(', ')})` : '', achievedClass && percent !== undefined ? `Class ${achievedClass.label} (${percent.toFixed(2)}% of ${division} HHF ${highHitFactor}, ${powerFactor.toLowerCase()})` : '', notes].filter(Boolean).join(' · '),
        ...(distance ? { distance } : {}),
        scoringMode: scoreMode,
        ...(config.classifier ? { division, powerFactor } : config.skill ? {
          powerFactor,
          ...(photoUri ? { photoUri } : {}),
        } : {}),
        ...tapped.kept(),
        zoneHits: { a: totals.a, c: totals.c, d: totals.d, m: totals.m },
        stageResults: calculated.map(({ shots: _shots, ...row }, index) => ({ ...row, ...(scoreMode === 'String by string' ? {} : { a: 0, c: 0, d: 0, m: 0, ns: 0, pen: 0, points: 0, hitFactor: 0 }), ...tapped.keptOn(index) })),
      });
      // Clear the boxes for the next run (division, power factor and HHF stay) and confirm the save.
      setEntries(startEntries()); setEndScore(startEnd()); setFirearm(''); setNotes(''); setPhotoUri(undefined); tapped.clear(); clearRun(drill.id, ['entries', 'end', 'firearm', 'notes', 'photo', 'taps', 'tapOpen']); setSaved(true);
      }} />
      {saved ? <SavedNote /> : null}
    </>
  );

  // Boxes for one string, or for the whole course in end-of-course scoring (heads: its shots for a head box, where the course has some).
  const zoneBoxes = (entry: Entry, rounds: number, change: (key: keyof Entry, value: string) => void, tapKey: string, heads?: number) => (
    <>
    {canTap ? tapped.pad(tapKey, { rounds, heads }, (zone, value) => { setSaved(false); change(zone, value); }) : null}
    <View style={styles.zoneRow}>
      {(['a', 'c', 'd', 'm'] as const).map((zone) => (
        <WorksheetField compact key={zone} label={zone === 'c' ? cLabel : zone.toUpperCase()} placeholder="0" value={shownZone(entry, zone, rounds)} onChangeText={(value) => change(zone, value)} />
      ))}
      {config.noShootPenalty ? <WorksheetField compact label="NS" placeholder="0" value={entry.ns} onChangeText={(value) => change('ns', value)} /> : null}
      {config.proceduralPenalty ? <WorksheetField compact label={penLabel} placeholder="0" value={entry.pen} onChangeText={(value) => change('pen', value)} /> : null}
    </View>
    </>
  );
  const multiString = config.stages.length > 1;

  const pointsLine = `${config.classifier && !majorAllowed ? `${division} scores minor only. ` : ''}Points: A ${values.a} · ${config.cLabel ?? 'C'} ${values.c} · D ${values.d} · M ${values.m < 0 ? `−${-values.m}` : values.m}${config.noShootPenalty ? ` · NS −${config.noShootPenalty}` : ''}${config.proceduralPenalty ? ` · ${penLabel} −${config.proceduralPenalty}` : ''}. A fills itself in.`;
  const options = (
    <>
      {config.classifier ? (
        <View style={styles.dropdownRow}>
          <Dropdown compact style={styles.flexOne} label="Division" value={division} options={[...classifierDivisions]} onChange={(option) => updateClassifierSettings(option, hhfs)} />
          <Dropdown compact style={styles.flexOne} label="Power factor" value={powerFactor} options={majorAllowed ? ['Major', 'Minor'] : ['Minor']} onChange={(option) => updateClassifierSettings(division, hhfs, { ...powerFactors, [division]: option as PowerFactor })} />
        </View>
      ) : config.skill ? (
        <View style={styles.dropdownRow}>
          {/* Distance first (app review R4, user 2026-12-12: "Yes, make the swap") */}
          {drill.distanceChoices ? <Dropdown compact style={styles.flexOne} label="Distance" value={distanceText} options={drill.distanceChoices} onChange={setDistanceText} /> : null}
          <Dropdown compact style={styles.flexOne} label="Power factor" value={powerFactor} options={['Minor', 'Major']} onChange={(option) => chooseSkillPowerFactor(option as PowerFactor)} />
        </View>
      ) : config.holsterPassHitFactors ? (
        <Dropdown compact label="Holster" value={holsterChoice!.label} options={config.holsterPassHitFactors.map((option) => `${option.label}`)} onChange={(option) => { setHolsterText(option); setSaved(false); }} />
      ) : null}
      <Text style={styles.scoreModeHint}>{pointsLine}</Text>
      {multiString && !byString ? (
        <>
          <Dropdown compact label="How do you want to score?" value={scoreMode} options={scoreModes} onChange={(mode) => chooseScoreMode(mode as ScoreMode)} />
          <Text style={styles.scoreModeHint}>Enter each string's time in either mode.</Text>
        </>
      ) : null}
    </>
  );
  // one string's time and score boxes
  const stringScore = (index: number) => {
    const stage = config.stages[index]!;
    // a time still being typed is not judged yet (useTyping)
    const row = index === typingAt ? { ...calculated[index]!, timeSeconds: 0 } : calculated[index]!;
    const entry = entries[index]!;
    const roundMismatch = row.shots !== stage.rounds;
    return (
      <>
        <WorksheetField label={timeOptional ? 'Time (seconds, optional)' : 'Time (seconds)'} placeholder="0.00" value={entry.time} onChangeText={(value) => update(index, 'time', value)} onTyping={typing(index)} />
        <StartTimesDrop small first={entry.first ?? ''} onChange={(next) => updateStart(index, next)} onTyping={typing(index)} rounds={stage.rounds} splits={entry.splits ?? ''} time={entry.time} />
        {stage.par ? (
          <View style={styles.stageMetrics}>
            <Text style={styles.stageMetric}>PAR {stage.par.toFixed(2)} s</Text>
            {isOverPar(drill.id, index, row.timeSeconds) ? <Text style={styles.failResult}>OVER PAR</Text> : null}
          </View>
        ) : null}
        {stage.par && isOverPar(drill.id, index, row.timeSeconds) ? <Text style={styles.warningText}>{config.overtimeBox ? `Enter each shot fired after ${(stage.par + overtimeGrace).toFixed(2)} seconds in OT. Its hit still scores.` : `Count every shot fired after ${stage.par} seconds as a miss (M).`}</Text> : null}
        {scoreMode === 'String by string' ? (
          <>
            {zoneBoxes(entry, stage.rounds, (key, value) => update(index, key, value), String(index), stage.heads)}
            <View style={styles.stageMetrics}>
              <Text style={[styles.stageMetric, roundMismatch && styles.warning]}>{row.shots}/{stage.rounds} {config.countLabel ?? (config.classifier ? 'scored hits' : 'shots')}</Text>
              <Text style={styles.stageMetric}>{row.points} pts</Text>
              {config.pointsOnly ? null : <Text style={styles.stageMetric}>HF {row.timeSeconds ? byString ? hitFactorShown(byString, index, row.hitFactor, 3) : row.hitFactor.toFixed(3) : '—'}</Text>}
              {byString && row.timeSeconds && !roundMismatch ? <Text style={stringClasses[index] ? styles.passResult : styles.failResult}>{stringClasses[index] ? `${stringClasses[index]} CLASS` : 'BELOW A'}</Text> : null}
            </View>
            {roundMismatch ? <Text style={styles.warningText}>A, {cLabel}, D and M must total {stage.rounds} {config.countLabel || config.classifier ? 'scored hits (count missing hits as M)' : 'rounds'}.</Text> : null}
          </>
        ) : <Text style={styles.timeOnlyHint}>Score hits after the whole course.</Text>}
      </>
    );
  };
  const endOfCourseScore = scoreMode === 'End of course' ? (
    <>
      <Text style={styles.inlineStringTitle}>All {config.totalRounds} rounds</Text>
      <Text style={styles.scoreModeHint}>Totals from all strings.</Text>
      {zoneBoxes(endScore, config.totalRounds, (key, value) => setEndScore((current) => ({ ...current, [key]: value })), 'end', tapped.course.heads)}
      <View style={styles.stageMetrics}>
        <Text style={[styles.stageMetric, endShots !== config.totalRounds && styles.warning]}>{endShots}/{config.totalRounds} {config.countLabel ?? (config.classifier ? 'scored hits' : 'shots')}</Text>
        <Text style={styles.stageMetric}>{totals.points} pts</Text>
        {config.pointsOnly ? null : <Text style={styles.stageMetric}>HF {totals.time ? overallHitFactor.toFixed(3) : '—'}</Text>}
      </View>
      {endShots !== config.totalRounds ? <Text style={styles.warningText}>A, {cLabel}, D and M must total {config.totalRounds} {config.countLabel || config.classifier ? 'scored hits (count missing hits as M)' : 'rounds'}.</Text> : null}
    </>
  ) : null;

  // one page per string (standards; user, 2026-11-28): the options, that string's boxes without its steps (they are on the drill page),
  // then the next string or the results; a single-string course shows its results on the same page
  if (focus !== undefined) {
    if (focus === 'results') {
      return (
        <View style={styles.inlineWorksheet}>
          {endOfCourseScore ? <Card style={styles.inlineStageCard}><View style={styles.inlineScoreArea}>{endOfCourseScore}</View></Card> : null}
          {resultCards}
        </View>
      );
    }
    return (
      <View style={styles.inlineWorksheet}>
        {focus === 0 ? (
          <Card style={styles.scoreModeCard}>
            <Text style={styles.scoreModeTitle}>Scorecard</Text>
            {options}
          </Card>
        ) : null /* no scoring line on later strings (user, 2026-12-13: "remove the blurb about scoring from between the two tiles") */}
        <Card style={styles.inlineStageCard}><View style={styles.inlineScoreArea}>{stringScore(focus)}</View></Card>
        {strings.length === 1 ? (
          <>
            {endOfCourseScore ? <Card style={styles.inlineStageCard}><View style={styles.inlineScoreArea}>{endOfCourseScore}</View></Card> : null}
            {resultCards}
          </>
        ) : <EnterButton drillId={drill.id} count={strings.length} focus={focus} complete={timesComplete && (scoreMode === 'End of course' || calculated.every((row, index) => row.shots === config.stages[index]!.rounds))} onDone={onDone} onBack={onBack} />}
      </View>
    );
  }
  if (withCourse) {
    return (
      <View style={styles.inlineWorksheet}>
        <Card style={styles.scoreModeCard}>
          <Text style={styles.scoreModeTitle}>Scorecard</Text>
          {options}
        </Card>
        {strings.map((string, index) => (
          <CourseScoreCard key={`${string.title}-${index}`} string={string}>{stringScore(index)}</CourseScoreCard>
        ))}
        {endOfCourseScore ? <Card style={styles.inlineStageCard}><View style={styles.inlineScoreArea}>{endOfCourseScore}</View></Card> : null}
        {resultCards}
      </View>
    );
  }
  return (
    <View style={styles.inlineWorksheet}>
      <Card style={styles.scorecardCard}>
        <Text style={styles.totalsTitle}>Scorecard</Text>
        {options}
        {strings.map((string, index) => (
          <View key={`${string.title}-${index}`} style={styles.scorecardString}>
            {multiString ? <Text style={styles.inlineStringTitle}>{string.title} · {config.stages[index]!.rounds} {config.stages[index]!.rounds === 1 ? 'round' : 'rounds'}</Text> : null}
            {stringScore(index)}
          </View>
        ))}
        {endOfCourseScore ? <View style={styles.scorecardString}>{endOfCourseScore}</View> : null}
      </Card>
      {resultCards}
    </View>
  );
}

// A string's card on a standard: its title, steps and loadout, then its score boxes (the par-time standards' layout).
function CourseScoreCard({ string, children }: { string: InlineString; children: React.ReactNode }) {
  return (
    <Card style={styles.inlineStageCard}>
      <View style={styles.inlineCourseRow}>
        <View style={styles.inlineCourseContent}>
          {string.title === 'Course of fire' ? null : <Text style={styles.inlineStringTitle}>{string.title}</Text>}
          <Text style={styles.inlineInstructions}>{string.instructions}</Text>
        </View>
        <CompactMagazineLoadout group={string.loadout} />
      </View>
      <View style={styles.inlineScoreArea}>{children}</View>
    </Card>
  );
}

// A string's loadout with the chosen level's magazines (Manzano's Rifle levels draw rifle magazines; user, 2026-12-08), for the drill
// page's string cards and the scorecard: the level is the one last chosen on the scorecard (its draft), else the first.
export function loadoutForLevel(drillId: string, group: InlineString['loadout']) {
  const standard = parTimeStandards[drillId];
  const tier = standard?.tiers?.[(drafts.get(`${drillId}|tier`) as number | undefined) ?? 0];
  return tier?.firearm ? { ...group, magazines: group.magazines.map((item) => ({ ...item, firearm: tier.firearm })) } : group;
}

// an option with the time it adds, as its drop-down shows it ("OWB, no retention (+0.20s)")
// (a space before "s", app review S5; a minus sign for time taken off)
const handicapLabel = (option: { label: string; add: number }, digits: number) => option.add ? `${option.label} (${option.add > 0 ? '+' : '−'}${Math.abs(option.add).toFixed(digits)}\u00A0s)` : option.label;

export function InlineParTimeWorksheet({ drill, strings, onSave, focus, onDone, onBack }: { drill: Drill; strings: InlineString[]; onSave: (session: NewSession) => void; focus?: ScoreFocus | number[]; onDone?: (allEntered: boolean) => void; onBack?: () => void }) {
  const standard = parTimeStandards[drill.id] ?? { stages: [], shots: [], tests: [], minimumPasses: 0, requirement: '' };
  const [tierIndex, setTierIndex] = useDraft(`${drill.id}|tier`, () => 0);
  const tier = standard.tiers?.[tierIndex];
  // a tier that adds time (Norstar), as opposed to a level with its own par times (Manzano)
  const addTier = tier && !tier.pars ? tier : undefined;
  const [holsterIndex, setHolsterIndex] = useDraft(`${drill.id}|holster`, () => 0);
  const [reloadIndex, setReloadIndex] = useDraft(`${drill.id}|reload`, () => 0);
  const keepSetup = useKeptSetup(drill.id, { tier: [tierIndex, setTierIndex, (value) => typeof value === 'number' && value >= 0], holster: [holsterIndex, setHolsterIndex, (value) => typeof value === 'number' && value >= 0], reload: [reloadIndex, setReloadIndex, (value) => typeof value === 'number' && value >= 0] });
  const handicaps = standard.handicaps;
  const holster = handicaps?.holsters[holsterIndex];
  const reload = handicaps?.reloads?.[reloadIndex];
  // the handicap added to one stage's raw time
  const handicapFor = (index: number) => handicapOf(standard, holsterIndex, reloadIndex, index);
  const stages = stagesFor(standard, tier);
  const [times, setTimes] = useDraft<string[]>(`${drill.id}|times`, () => stages.map(() => ''));
  const [misses, setMisses] = useDraft<string[]>(`${drill.id}|misses`, () => stages.map(() => ''));
  const countMisses = !!standard.countMisses;
  const [starts, setStarts] = useDraft<StartText[]>(`${drill.id}|starts`, () => stages.map(() => ({ first: '', splits: '' })));
  const startRuns = stages.map((_, index) => timesOf(starts[index] ?? {}));
  const [retries, setRetries] = useDraft<boolean[]>(`${drill.id}|retries`, () => stages.map(() => false));
  const retryStrings = stages.map((_, index) => index).filter((index) => standard.secondChance && retries[index]);
  const unit = standard.unit ?? 'stage';
  const Unit = unit === 'string' ? 'String' : 'Stage';
  const [firearm, setFirearm] = useDraft(`${drill.id}|firearm`, () => '');
  const [notes, setNotes] = useDraft(`${drill.id}|notes`, () => '');
  const [saved, setSaved] = useSavedNote();
  const [typingAt, typing] = useTyping();

  const rawTimes = times.map(numberOf);
  // raw time plus the stage's handicap (rounded to hundredths); with no handicaps this is the entered time
  const numericTimes = rawTimes.map((time, index) => time > 0 ? Math.round((time + handicapFor(index)) * 100) / 100 : 0);
  // misses per stage (an empty box counts as none)
  const missCounts = misses.map((value) => countMisses ? Math.max(0, Math.floor(numberOf(value))) : 0);
  const totalMisses = missCounts.reduce((sum, count) => sum + count, 0);
  const complete = numericTimes.length === stages.length && numericTimes.every((time) => time > 0);
  // a stage passes when it is within par and (when misses are counted) clean
  const stagePassed = (index: number) => numericTimes[index]! > 0 && numericTimes[index]! <= stages[index]!.par && !missCounts[index];
  const passedStages = stages.filter((_, index) => stagePassed(index)).length;
  const overallPassed = complete && meetsPassMark(standard, stages.map((_, index) => stagePassed(index)));
  // the levels the times earn (Modern Samurai's belts), each string's and the run's
  const levels = standard.earnedLevels;
  const scored = stages.map((_, index) => ({ timeSeconds: numericTimes[index]!, m: missCounts[index]! }));
  const levelName = (index: number) => rankName(levels ?? [], stringRank(levels ?? [], index, scored[index]!));
  const totalTime = numericTimes.reduce((sum, time) => sum + time, 0);

  const updateMisses = (index: number, value: string) => {
    setSaved(false);
    setMisses((current) => current.map((miss, missIndex) => missIndex === index ? value : miss));
  };

  const toggleRetry = (index: number) => {
    setSaved(false);
    setRetries((current) => stages.map((_, retryIndex) => retryIndex === index ? !current[retryIndex] : !!current[retryIndex]));
  };

  const updateTime = (index: number, value: string) => {
    setSaved(false);
    setTimes((current) => current.map((time, timeIndex) => timeIndex === index ? value : time));
  };

  const ptOptions = (
      <Card style={styles.scoreModeCard}>
        <Text style={styles.scoreModeTitle}>Scorecard</Text>
        {handicaps ? (
          // stacked, not side by side: the holster and reload labels are long and were cut off in two columns
          <View style={styles.dropdownStack}>
            <Dropdown compact label="Holster" value={handicapLabel(holster!, 2)} options={handicaps.holsters.map((option) => handicapLabel(option, 2))}
              onChange={(option) => { setHolsterIndex(handicaps.holsters.findIndex((item) => handicapLabel(item, 2) === option)); setSaved(false); }} />
            {handicaps.reloads && reload ? (
              <Dropdown compact label="Reloads" value={handicapLabel(reload, 2)} options={handicaps.reloads.map((option) => handicapLabel(option, 2))}
                onChange={(option) => { setReloadIndex(handicaps.reloads!.findIndex((item) => handicapLabel(item, 2) === option)); setSaved(false); }} />
            ) : null}
          </View>
        ) : null}
        {standard.tiers && tier ? (
          <Dropdown compact label={standard.tierLabel ?? 'Tier'} value={handicapLabel(tier, 1)} options={standard.tiers.map((option) => handicapLabel(option, 1))}
            onChange={(option) => { setTierIndex(standard.tiers!.findIndex((item) => handicapLabel(item, 1) === option)); setSaved(false); }} />
        ) : null}
        <Text style={styles.scoreModeHint}>{tier && !addTier ? `Par times below are the selected ${(standard.tierLabel ?? 'Level').toLowerCase()}'s. ${countMisses ? `A ${unit} with a miss fails.` : 'Every shot must hit its target.'}` : tier ? `Par times below include the selected tier's added time. ${countMisses ? 'A string with a miss fails.' : 'Every shot must hit its target.'}` : handicaps ? `${handicaps.reloads ? `The app adds the holster time to every ${unit} and the reload time to ${handicaps.reloadWhere ?? `${unit}s ${(handicaps.reloadStages ?? []).map((i) => i + 1).join(' and ')}`}.` : `The app adjusts every ${unit}'s time for your holster.`} ${countMisses ? `A ${unit} with a miss fails.` : 'Every required hit must be in its scoring area.'}` : countMisses ? `A ${unit} with a miss fails.${standard.secondChance ? ` If one fails, shoot it again, turn on Second chance used and enter that try.` : ''}` : 'Every required hit must be in its scoring area.'}</Text>
        <Text style={styles.guidanceText}>{standard.requirement}</Text>
      </Card>
  );
  // one stage's time (and misses) boxes with its par and result
  const ptScore = (index: number, withLabel = false) => {
    const stage = stages[index]!;
    // a time still being typed is not judged yet (useTyping)
    const time = index === typingAt ? 0 : numericTimes[index] ?? 0;
    const passed = stagePassed(index);
    const missed = (missCounts[index] ?? 0) > 0;
    return (
            <View style={styles.inlineScoreArea}>
              {withLabel ? <Text style={styles.stageDescription}>{stage.label}</Text> : null}
              <WorksheetField label={addTier || handicaps ? 'Raw time (seconds)' : 'Time (seconds)'} placeholder="0.00" value={times[index] ?? ''} onChangeText={(value) => updateTime(index, value)} onTyping={typing(index)} />
              <StartTimesDrop small first={starts[index]?.first ?? ''} onTyping={typing(index)} rounds={standard.shots[index]} splits={starts[index]?.splits ?? ''} time={times[index] ?? ''}
                onChange={({ time: next, ...start }) => { updateTime(index, next); setStarts((current) => stages.map((_, i) => (i === index ? start : current[i] ?? { first: '', splits: '' }))); }} />
              {countMisses ? <WorksheetField whole label={`Misses (hits outside the ${tier?.missZones?.[index] ?? standard.missZone ?? 'required zone'})`} placeholder="0" value={misses[index] ?? ''} onChangeText={(value) => updateMisses(index, value)} /> : null}
              {standard.secondChance ? (
                <View style={styles.scoreModeRow}>
                  <Pressable onPress={() => toggleRetry(index)}><Pill active={!!retries[index]}>{retries[index] ? '✓ Second chance used' : 'Second chance used'}</Pill></Pressable>
                </View>
              ) : null}
              {levels ? <Text style={styles.stageMetric}>{`PAR ${levels.map(({ short, pars }) => `${short}\u00A0${pars[index]!.toFixed(2)}`).join(' · ')}\u00A0s`}</Text> : null}
              <View style={styles.stageMetrics}>
                {levels ? null : <Text style={styles.stageMetric}>PAR {stage.par.toFixed(2)} s</Text>}
                {/* with no par in this row, an empty first place keeps the result at the right */}
                {handicaps && time > 0 && handicapFor(index) !== 0 ? <Text style={styles.stageMetric}>ADJUSTED {time.toFixed(2)} s</Text> : levels ? <View /> : null}
                <Text style={!time ? styles.stageMetric : passed ? styles.passResult : styles.failResult}>{!time ? 'PENDING' : passed ? levels ? levelName(index).toUpperCase() : 'PASS' : missed && time <= stage.par ? 'MISS' : missed ? 'OVER PAR · MISS' : 'OVER PAR'}</Text>
              </View>
            </View>
    );
  };
  const ptResults = (
    <>
      <Card style={styles.totalsCard}>
        <Text style={styles.totalsTitle}>Standard results</Text>
        {levels ? stages.map((stage, index) => {
          const time = numericTimes[index]!; const missed = missCounts[index]! > 0;
          return (
            <View key={index} style={styles.totalLine}>
              <Text style={styles.totalLabel}>{Unit} {index + 1}</Text>
              <Text style={time && !stagePassed(index) ? styles.failResult : styles.totalValue}>{time ? [`${time.toFixed(2)} s`, stagePassed(index) ? levelName(index) : [time > stage.par ? 'over par' : '', missed ? 'miss' : ''].filter(Boolean).join(' · ')].join(' · ') : '—'}</Text>
            </View>
          );
        }) : <View style={styles.totalLine}><Text style={styles.totalLabel}>{Unit}s passed</Text><Text style={styles.totalValue}>{passedStages} / {stages.length}</Text></View>}
        {standard.secondChance ? <View style={styles.totalLine}><Text style={styles.totalLabel}>Second chances used</Text><Text style={styles.totalValue}>{retryStrings.length ? `${retryStrings.length} (${unit}${retryStrings.length > 1 ? 's' : ''} ${retryStrings.map((index) => index + 1).join(', ')})` : 'None'}</Text></View> : null}
        {countMisses ? <View style={styles.totalLine}><Text style={styles.totalLabel}>Misses</Text><Text style={styles.totalValue}>{totalMisses}</Text></View> : null}
        <View style={styles.totalLine}><Text style={styles.totalLabel}>{addTier ? 'Combined raw time' : handicaps ? 'Combined adjusted time' : 'Combined time'}</Text><Text style={styles.totalValue}>{totalTime.toFixed(2)} s</Text></View>
        <View style={styles.totalLine}><Text style={styles.totalLabel}>Overall result</Text><Text style={!complete ? styles.totalValue : overallPassed ? styles.passResult : styles.failResult}>{!complete ? 'Pending' : overallPassed ? levels ? rankName(levels, runRank(levels, scored)).toUpperCase() : 'PASS' : 'FAIL'}</Text></View>
      </Card>
      <YourTimes drillId={drill.id} runs={startRuns.filter((run): run is number[] => Boolean(run))} />
      <WorksheetField label="Firearm (optional)" placeholder="e.g. Glock 19" value={firearm} onChangeText={setFirearm} textKeyboard />
      <WorksheetField label="Notes (optional)" placeholder="What should change next time?" value={notes} onChangeText={setNotes} textKeyboard />
      {!complete && !saved ? <Text style={styles.footerHint}>{addTier ? 'Enter a raw time for every string.' : handicaps ? `Enter a raw time for every ${unit}.` : `Enter a time for every ${unit}.`}</Text> : null}
      <SaveButton focus={focus} onBack={onBack} disabled={!complete} onPress={() => { keepSetup(); onSave({
        drillId: drill.id,
        timeSeconds: totalTime,
        points: passedStages,
        penalties: 0,
        hits: passedStages,
        shots: stages.length,
        firearm,
        notes: tier ? [tier.label, handicaps ? holster?.label : '', notes].filter(Boolean).join(' · ') : handicaps ? [holster?.label, reload ? `reloads ${reload.label.toLowerCase()}` : '', notes].filter(Boolean).join(' · ')
          : retryStrings.length ? [`Second chance: ${unit}${retryStrings.length > 1 ? 's' : ''} ${retryStrings.map((index) => index + 1).join(', ')}`, notes].filter(Boolean).join(' · ') : notes,
        stageResults: stages.map((_, index) => ({ stage: index + 1, timeSeconds: numericTimes[index] ?? 0, a: 0, c: 0, d: 0, m: missCounts[index] ?? 0, points: stagePassed(index) ? 1 : 0, hitFactor: 0, ...(startRuns[index] ? { shotTimes: startRuns[index] } : {}) })),
      });
      setTimes(stages.map(() => '')); setStarts(stages.map(() => ({ first: '', splits: '' }))); setMisses(stages.map(() => '')); setRetries(stages.map(() => false)); setFirearm(''); setNotes(''); clearRun(drill.id, ['times', 'starts', 'misses', 'retries', 'firearm', 'notes']); setSaved(true);
      }} />
      {saved ? <SavedNote /> : null}
    </>
  );

  if (focus === 'results') return <View style={styles.inlineWorksheet}>{ptResults}</View>;
  if (Array.isArray(focus)) {
    // a stage run several times: every run's boxes on one page, one Enter; the options belong to the first stage
    return (
      <View style={styles.inlineWorksheet}>
        {focus.includes(0) ? ptOptions : null}
        {focus.map((index) => <Card key={index} style={styles.inlineStageCard}>{ptScore(index, true)}</Card>)}
        <EnterButton drillId={drill.id} count={strings.length} focus={focus} complete={complete} onDone={onDone} onBack={onBack} />
      </View>
    );
  }
  if (focus !== undefined) {
    return (
      <View style={styles.inlineWorksheet}>
        {/* the options belong to string 1; later strings show no line about them (user, 2026-12-14, first-time user review: the
            holster and reload line comes off the later strings, as the scoring line did on 2026-12-13) */}
        {focus === 0 ? ptOptions : null}
        <Card style={styles.inlineStageCard}>{ptScore(focus, true)}</Card>
        {strings.length === 1 ? ptResults : <EnterButton drillId={drill.id} count={strings.length} focus={focus} complete={complete} onDone={onDone} onBack={onBack} />}
      </View>
    );
  }
  return (
    <View style={styles.inlineWorksheet}>
      {ptOptions}
      {strings.map((string, index) => (
        <Card key={`${string.title}-${index}`} style={styles.inlineStageCard}>
          <View style={styles.inlineCourseRow}>
            <View style={styles.inlineCourseContent}>
              {string.title === 'Course of fire' ? null : <Text style={styles.inlineStringTitle}>{string.title}</Text>}
              <Text style={styles.stageDescription}>{stages[index]!.label}</Text>
              <Text style={styles.inlineInstructions}>{string.instructions}</Text>
            </View>
            <CompactMagazineLoadout group={tier?.firearm ? { ...string.loadout, magazines: string.loadout.magazines.map((item) => ({ ...item, firearm: tier.firearm })) } : string.loadout} />
          </View>
          {ptScore(index)}
        </Card>
      ))}
      {ptResults}
    </View>
  );
}

// IDPA-style "time plus points down" scorecard (Wilson 5x5, user 2026-11-26). Each string: raw time and the hits in the -1 and -3 zones and
// misses; the -0 count fills itself in. Final score = total time + secondsPerPointDown x points down (-1 hit 1, -3 hit 3, miss 5).
type PointsDownStandard = {
  strings: number[]; secondsPerPointDown: number; levels: Array<{ label: string; range: string; atMost?: number }>;
  // USPSA zones in place of IDPA's (Billy Drill, 2026-12-13): the four boxes' labels and the points down for the second, third and
  // fourth (the first fills itself in), one for each second they add; the run shows seconds added, passes or fails on the first level and
  // takes tapped hits, as every USPSA scorecard does
  zones?: { labels: [string, string, string, string]; down: [number, number, number] };
  passFail?: boolean;
  // how far each string is shot from, saved with the run (stringsAsNow)
  yards?: number[];
};
const idpaDown: [number, number, number] = [1, 3, 5];
const billySeconds = zoneSecondsOf('imported-spectrain-billy')!;

const pointsDownStandards: Record<string, PointsDownStandard> = {
  // SpecTrain Billy Drill: raw time plus 0.50 s per C, 1 s per D, 5 s per miss; the patch at 10 s
  'imported-spectrain-billy': {
    strings: [6, 6, 6],
    yards: [25, 15, 7],
    secondsPerPointDown: 1,
    zones: { labels: ['A', 'C', 'D', 'M'], down: [billySeconds.c, billySeconds.d, billySeconds.m] },
    passFail: true,
    levels: [{ label: 'Pass', range: '10 seconds or less', atMost: 10 }, { label: 'Fail', range: 'more than 10 seconds' }],
  },
  'imported-wilson-5x5': {
    strings: [5, 5, 10, 5],
    secondsPerPointDown: 0.5,
    levels: [
      { label: 'Grand Master', range: '15 seconds or less', atMost: 15 },
      { label: 'Master', range: '15.01–20 seconds', atMost: 20 },
      { label: 'Expert', range: '20.01–25 seconds', atMost: 25 },
      { label: 'Sharpshooter', range: '25.01–32 seconds', atMost: 32 },
      { label: 'Marksman', range: '32.01–41 seconds', atMost: 41 },
      { label: 'Novice', range: '41.01–50 seconds', atMost: 50 },
      { label: 'Needs work', range: 'more than 50 seconds' },
    ],
  },
};

export const hasPointsDownScorecard = (drillId: string) => drillId in pointsDownStandards;

// A run saved before its entry's scoring changed is read as it is scored now, as the app opens. A Modern Samurai run saved before 2026-12-26
// starts its notes with the belt picked for it, and counted the strings that met that one: the belt comes from its times now.
// A Billy Drill saved before 2026-12-26, when its strings ran 7, 15 and 25 yards, is turned round, so each time and its hits stay at the
// distance they were shot from. A run saved since keeps its strings' distances, which tells the two apart
export function stringsAsNow(session: TrainingSession): TrainingSession {
  const levels = parTimeStandards[session.drillId]?.earnedLevels;
  if (levels) {
    const [picked, ...notes] = session.notes.split(' · ');
    if (!levels.some(({ label }) => label === picked)) return session;
    const strings = (session.stageResults ?? []).map((row, index) => ({ ...row, points: stringRank(levels, index, row) ? 1 : 0 }));
    const passed = strings.filter((row) => row.points).length;
    return { ...session, notes: notes.join(' · '), hits: passed, points: passed, stageResults: strings };
  }
  const yards = pointsDownStandards[session.drillId]?.yards;
  const { stageResults: rows = [], tapHits = [] } = session;
  if (!yards || rows.length !== yards.length || rows.some((row) => row.yards)) return session;
  let from = 0;
  const hits = rows.map((row) => { from += row.taps ?? 0; return tapHits.slice(from - (row.taps ?? 0), from); });
  return {
    ...session,
    ...(from > 0 && from === tapHits.length ? { tapHits: hits.reverse().flat() } : {}),
    stageResults: [...rows].reverse().map((row, index) => ({ ...row, stage: index + 1, yards: yards[index]! })),
  };
}

type PdEntry = { time: string; zero: string; one: string; three: string; miss: string } & Partial<StartText>;

export function InlinePointsDownWorksheet({ drill, strings, onSave, withCourse = false, focus, onDone, onBack }: { drill: Drill; strings: InlineString[]; onSave: (session: NewSession) => void; withCourse?: boolean; focus?: ScoreFocus; onDone?: (allEntered: boolean) => void; onBack?: () => void }) {
  const standard = pointsDownStandards[drill.id]!;
  const blank = () => standard.strings.map((): PdEntry => ({ time: '', zero: '', one: '', three: '', miss: '' }));
  const [entries, setEntries] = useDraft<PdEntry[]>(`${drill.id}|entries`, blank);
  // String by string, or one set of zone boxes for the whole course (times are still entered per string), as on the USPSA scorecard
  const [scoreMode, setScoreMode] = useDraft<ScoreMode>(`${drill.id}|mode`, () => 'String by string');
  const keepSetup = useKeptSetup(drill.id, { mode: [scoreMode, setScoreMode, (value) => scoreModes.includes(value as ScoreMode)] });
  const [endEntry, setEndEntry] = useDraft<PdEntry>(`${drill.id}|end`, () => ({ time: '', zero: '', one: '', three: '', miss: '' }));
  const [firearm, setFirearm] = useDraft(`${drill.id}|firearm`, () => '');
  const [notes, setNotes] = useDraft(`${drill.id}|notes`, () => '');
  const [saved, setSaved] = useSavedNote();
  const tapped = useTappedHits(drill, standard.strings.map((rounds) => ({ rounds })), scoreMode === 'End of course');

  const score = (entry: PdEntry, rounds: number) => {
    const one = numberOf(entry.one); const three = numberOf(entry.three); const miss = numberOf(entry.miss);
    const zero = entry.zero.trim() === '' ? Math.max(0, rounds - one - three - miss) : numberOf(entry.zero);
    const [oneDown, threeDown, missDown] = standard.zones?.down ?? idpaDown;
    return { zero, one, three, miss, shots: zero + one + three + miss, down: one * oneDown + three * threeDown + miss * missDown };
  };
  const rows = entries.map((entry, index) => {
    const rounds = standard.strings[index]!;
    return { rounds, time: numberOf(entry.time), shotTimes: timesOf(entry), ...score(entry, rounds) };
  });
  const totalRounds = standard.strings.reduce((sum, rounds) => sum + rounds, 0);
  const endRow = score(endEntry, totalRounds);
  const endOfCourse = scoreMode === 'End of course';
  const totalTime = rows.reduce((sum, row) => sum + row.time, 0);
  const stringHits = rows.reduce((sum, row) => ({ zero: sum.zero + row.zero, one: sum.one + row.one, three: sum.three + row.three, miss: sum.miss + row.miss, down: sum.down + row.down }), { zero: 0, one: 0, three: 0, miss: 0, down: 0 });
  const { down: pointsDown, zero, one, three, miss } = endOfCourse ? endRow : stringHits;
  const penalty = pointsDown * standard.secondsPerPointDown;
  const finalScore = Math.round((totalTime + penalty) * 100) / 100;
  const complete = rows.every((row) => row.time > 0) && (endOfCourse ? endRow.shots === totalRounds : rows.every((row) => row.shots === row.rounds));
  const level = complete ? standard.levels.find((band) => band.atMost === undefined || finalScore <= band.atMost) : undefined;
  const update = (index: number, key: keyof PdEntry, value: string) => {
    setSaved(false);
    setEntries((current) => current.map((entry, entryIndex) => entryIndex === index ? { ...entry, [key]: value } : entry));
  };
  // as on the hit-factor scorecards
  const chooseScoreMode = (mode: ScoreMode) => {
    if (mode === scoreMode) return;
    setSaved(false);
    if (mode === 'End of course' && entries.some((entry) => filledIn([entry.zero, entry.one, entry.three, entry.miss]))) {
      const text = (value: number) => (value ? String(value) : '');
      tapped.clearEnd();
      setEndEntry({ time: '', zero: '', one: text(stringHits.one), three: text(stringHits.three), miss: text(stringHits.miss) });
    }
    setScoreMode(mode);
  };
  const [zeroLabel, oneLabel, threeLabel, missLabel] = standard.zones?.labels ?? ['−0', '−1', '−3', 'Miss'];
  const zonesTotal = standard.zones ? `${zeroLabel}, ${oneLabel}, ${threeLabel} and ${missLabel}` : '−0, −1, −3 and misses';
  // what a string or the run adds: points down (IDPA) or seconds (USPSA zones)
  const added = (down: number) => standard.zones ? `+${(down * standard.secondsPerPointDown).toFixed(2)} s` : `${down} down`;
  const zoneBoxes = (entry: PdEntry, rounds: number, change: (key: keyof PdEntry, value: string) => void, tapKey: string) => (
    <>
      {standard.zones ? tapped.pad(tapKey, { rounds }, (zone, value) => change(({ a: 'zero', c: 'one', d: 'three', m: 'miss' } as const)[zone], value)) : null}
      <View style={styles.zoneRow}>
        <WorksheetField compact label={zeroLabel} placeholder="0" value={entry.zero.trim() === '' ? String(score(entry, rounds).zero) : entry.zero} onChangeText={(value) => change('zero', value)} />
        <WorksheetField compact label={oneLabel} placeholder="0" value={entry.one} onChangeText={(value) => change('one', value)} />
        <WorksheetField compact label={threeLabel} placeholder="0" value={entry.three} onChangeText={(value) => change('three', value)} />
        <WorksheetField compact label={missLabel} placeholder="0" value={entry.miss} onChangeText={(value) => change('miss', value)} />
      </View>
    </>
  );

  const pdOptions = (
    <>
      <Text style={styles.scoreModeHint}>{standard.zones
        ? `Each ${oneLabel} adds ${(standard.zones.down[0] * standard.secondsPerPointDown).toFixed(2)} s · ${threeLabel} ${(standard.zones.down[1] * standard.secondsPerPointDown).toFixed(2)} s · ${missLabel} ${(standard.zones.down[2] * standard.secondsPerPointDown).toFixed(2)} s. ${zeroLabel} fills itself in.`
        : `Points down: −1 zone hit 1 · −3 zone hit 3 · miss 5. Each point down adds ${standard.secondsPerPointDown.toFixed(2)} s. −0 fills itself in.`}</Text>
      <Dropdown compact label="How do you want to score?" value={scoreMode} options={scoreModes} onChange={(mode) => chooseScoreMode(mode as ScoreMode)} />
      <Text style={styles.scoreModeHint}>Enter each string's time in either mode.</Text>
    </>
  );
  const pdStringScore = (index: number) => {
    const row = rows[index]!;
    const entry = entries[index]!;
    return (
      <>
        <WorksheetField label="Raw time (seconds)" placeholder="0.00" value={entry.time} onChangeText={(value) => update(index, 'time', value)} />
        <StartTimesDrop small first={entry.first ?? ''} rounds={row.rounds} splits={entry.splits ?? ''} time={entry.time}
          onChange={(next) => { setSaved(false); setEntries((current) => current.map((item, i) => (i === index ? { ...item, ...next } : item))); }} />
        {endOfCourse ? <Text style={styles.timeOnlyHint}>Score hits after the whole course.</Text> : (
          <>
            {zoneBoxes(entry, row.rounds, (key, value) => update(index, key, value), String(index))}
            <View style={styles.stageMetrics}>
              <Text style={[styles.stageMetric, row.shots !== row.rounds && styles.warning]}>{row.shots}/{row.rounds} shots</Text>
              <Text style={styles.stageMetric}>{added(row.down)}</Text>
            </View>
            {row.shots !== row.rounds ? <Text style={styles.warningText}>{zonesTotal} must total {row.rounds} rounds.</Text> : null}
          </>
        )}
      </>
    );
  };
  const pdEndScore = endOfCourse ? (
    <>
      <Text style={styles.inlineStringTitle}>All {totalRounds} rounds</Text>
      <Text style={styles.scoreModeHint}>Totals from all strings.</Text>
      {zoneBoxes(endEntry, totalRounds, (key, value) => { setSaved(false); setEndEntry((current) => ({ ...current, [key]: value })); }, 'end')}
      <View style={styles.stageMetrics}>
        <Text style={[styles.stageMetric, endRow.shots !== totalRounds && styles.warning]}>{endRow.shots}/{totalRounds} shots</Text>
        <Text style={styles.stageMetric}>{added(endRow.down)}</Text>
      </View>
      {endRow.shots !== totalRounds ? <Text style={styles.warningText}>{zonesTotal} must total {totalRounds} rounds.</Text> : null}
    </>
  ) : null;

  const pdResults = (
    <>
      <Card style={styles.totalsCard}>
        <Text style={styles.totalsTitle}>Results</Text>
        <View style={styles.totalLine}><Text style={styles.totalLabel}>Total raw time</Text><Text style={styles.totalValue}>{totalTime.toFixed(2)} s</Text></View>
        <View style={styles.totalLine}><Text style={styles.totalLabel}>{standard.zones ? 'Penalties' : 'Points down'}</Text><Text style={styles.totalValue}>{standard.zones ? `+${penalty.toFixed(2)} s` : `${pointsDown} (+${penalty.toFixed(2)} s)`}</Text></View>
        <View style={styles.totalLine}><Text style={styles.totalLabel}>Final score</Text><Text style={styles.totalAccent}>{totalTime ? `${finalScore.toFixed(2)} s` : '—'}</Text></View>
        {standard.passFail ? (
          <View style={styles.totalLine}><Text style={styles.totalLabel}>Standard result</Text><Text style={!level ? styles.totalValue : level === standard.levels[0] ? styles.passResult : styles.failResult}>{level ? level.label.toUpperCase() : 'Pending'}</Text></View>
        ) : <View style={styles.totalLine}><Text style={styles.totalLabel}>Classification</Text><Text style={level ? styles.totalAccent : styles.totalValue}>{level?.label ?? 'Pending'}</Text></View>}
      </Card>
      <YourTimes drillId={drill.id} runs={rows.flatMap((row) => (row.shotTimes ? [row.shotTimes] : []))} />
      <Card style={styles.guidanceCard}>
        {standard.passFail ? (
          <>
            <Text style={styles.totalsTitle}>Passing standard</Text>
            <Text style={styles.guidanceText}>Pass: {standard.levels[0]!.range}</Text>
          </>
        ) : (
          <>
            <Text style={styles.totalsTitle}>Classification</Text>
            {standard.levels.map((band) => <Text key={band.label} style={[styles.guidanceText, level?.label === band.label && styles.activeClass]}>{band.label}: {band.range}</Text>)}
          </>
        )}
      </Card>
      <WorksheetField label="Firearm (optional)" placeholder="e.g. Glock 19" value={firearm} onChangeText={setFirearm} textKeyboard />
      <WorksheetField label="Notes (optional)" placeholder="What should change next time?" value={notes} onChangeText={setNotes} textKeyboard />
      {!complete && !saved ? <Text style={styles.footerHint}>Enter a raw time for every string; each string's {standard.zones ? zonesTotal : 'hits and misses'} must total its rounds.</Text> : null}
      <SaveButton focus={focus} onBack={onBack} disabled={!complete} onPress={() => { keepSetup(); onSave({
        drillId: drill.id,
        timeSeconds: finalScore,
        points: pointsDown,
        penalties: 0,
        hits: zero + one + three,
        shots: totalRounds,
        firearm,
        notes: [level ? `${level.label} (raw ${totalTime.toFixed(2)} s, ${standard.zones ? `+${penalty.toFixed(2)} s` : `${pointsDown} down`})` : '', notes].filter(Boolean).join(' · '),
        scoringMode: scoreMode,
        // the run's hits by zone, and the tapped ones; IDPA's zones are not A, C and D, and its strings' rows hold them but at the end of the course
        ...(standard.zones ? { ...tapped.kept(), zoneHits: { a: zero, c: one, d: three, m: miss } } : endOfCourse ? { downHits: { zero, one, three, miss } } : {}),
        stageResults: rows.map((row, index) => ({ stage: index + 1, timeSeconds: row.time, a: endOfCourse ? 0 : row.zero, c: endOfCourse ? 0 : row.one, d: endOfCourse ? 0 : row.three, m: endOfCourse ? 0 : row.miss, points: endOfCourse ? 0 : row.down, hitFactor: 0, ...(row.shotTimes ? { shotTimes: row.shotTimes } : {}), ...tapped.keptOn(index), ...(standard.yards ? { yards: standard.yards[index]! } : {}) })),
      });
      setEntries(blank()); setEndEntry({ time: '', zero: '', one: '', three: '', miss: '' }); setFirearm(''); setNotes(''); tapped.clear(); clearRun(drill.id, ['entries', 'end', 'firearm', 'notes', 'taps', 'tapOpen']); setSaved(true);
      }} />
      {saved ? <SavedNote /> : null}
    </>
  );
  if (focus === 'results') {
    return (
      <View style={styles.inlineWorksheet}>
        {pdEndScore ? <Card style={styles.inlineStageCard}><View style={styles.inlineScoreArea}>{pdEndScore}</View></Card> : null}
        {pdResults}
      </View>
    );
  }
  if (focus !== undefined) {
    return (
      <View style={styles.inlineWorksheet}>
        {focus === 0 ? (
          <Card style={styles.scoreModeCard}>
            <Text style={styles.scoreModeTitle}>Scorecard</Text>
            {pdOptions}
          </Card>
        ) : null}
        <Card style={styles.inlineStageCard}><View style={styles.inlineScoreArea}>{pdStringScore(focus)}</View></Card>
        {strings.length === 1 ? pdResults : <EnterButton drillId={drill.id} count={strings.length} focus={focus} complete={rows.every((row) => row.time > 0) && (endOfCourse || rows.every((row) => row.shots === row.rounds))} onDone={onDone} onBack={onBack} />}
      </View>
    );
  }

  return (
    <View style={styles.inlineWorksheet}>
      {withCourse ? (
        <>
          <Card style={styles.scoreModeCard}>
            <Text style={styles.scoreModeTitle}>Scorecard</Text>
            {pdOptions}
          </Card>
          {strings.map((string, index) => (
            <CourseScoreCard key={`${string.title}-${index}`} string={string}>{pdStringScore(index)}</CourseScoreCard>
          ))}
          {pdEndScore ? <Card style={styles.inlineStageCard}><View style={styles.inlineScoreArea}>{pdEndScore}</View></Card> : null}
        </>
      ) : (
        <Card style={styles.scorecardCard}>
          <Text style={styles.totalsTitle}>Scorecard</Text>
          {pdOptions}
          {strings.map((string, index) => (
            <View key={`${string.title}-${index}`} style={styles.scorecardString}>
              <Text style={styles.inlineStringTitle}>{string.title} · {rows[index]!.rounds} rounds</Text>
              {pdStringScore(index)}
            </View>
          ))}
          {pdEndScore ? <View style={styles.scorecardString}>{pdEndScore}</View> : null}
        </Card>
      )}
      {pdResults}
    </View>
  );
}

// Shown under the save button right after a result is saved; it hides itself after a few seconds.
export function useSavedNote() {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 6000);
    return () => clearTimeout(timer);
  }, [saved]);
  return [saved, setSaved] as const;
}

export function SavedNote() {
  return (
    <View style={styles.savedNote}>
      <Ionicons color={colors.accent} name="checkmark-circle" size={18} />
      <Text style={styles.savedText}>Saved to History.</Text>
    </View>
  );
}

// "This run isn't saved yet." with Discard, on the drill page and at the top of a score page opened on an unsaved run. The row is
// copied from Saved to History.; the link from the Skills session's Start over.
export function UnsavedRunNote({ onDiscard }: { onDiscard: () => void }) {
  return (
    <View style={styles.unsavedNote}>
      <Ionicons color={colors.muted} name="time-outline" size={18} />
      <Text style={styles.unsavedText}>This run isn't saved yet.</Text>
      <Pressable accessibilityRole="button" hitSlop={8} onPress={onDiscard} style={({ pressed }) => [styles.discardLink, pressed && styles.discardPressed]}>
        <Text style={styles.discardText}>Discard</Text>
      </Pressable>
    </View>
  );
}

// whole: a count (the small side-by-side boxes are all counts); otherwise a number with a point
function WorksheetField({ label, compact = false, textKeyboard = false, whole = compact, ...props }: { label: string; compact?: boolean; textKeyboard?: boolean; whole?: boolean; placeholder?: string; value: string; onChangeText: (value: string) => void; onTyping?: OnTyping }) {
  return <View style={compact ? styles.compactField : styles.field}><Text style={styles.fieldLabel}>{label}</Text>{textKeyboard
    ? <TextInput selectTextOnFocus onFocus={selectAllOnWeb} placeholderTextColor={colors.muted} selectionColor={colors.accent} style={styles.input} {...props} />
    : <NumberInput keys={whole ? 'whole' : 'decimal'} selectTextOnFocus onFocus={selectAllOnWeb} placeholderTextColor={colors.muted} selectionColor={colors.accent} style={styles.input} {...props} />}</View>;
}

function Summary({ label, value, accent = false, warning = false }: { label: string; value: string; accent?: boolean; warning?: boolean }) {
  return <View style={styles.summary}><Text style={styles.summaryLabel}>{label}</Text><Text style={[styles.summaryValue, accent && styles.accent, warning && styles.warning]}>{value}</Text></View>;
}

function ZoneTotal({ label, value }: { label: string; value: number }) {
  return <View style={styles.zoneTotal}><Text style={styles.zoneTotalLabel}>{label}</Text><Text style={styles.zoneTotalValue}>{value}</Text></View>;
}

const styles = StyleSheet.create({
  page: { backgroundColor: colors.background, flex: 1 }, flex: { flex: 1 },
  header: { alignItems: 'center', borderBottomColor: colors.border, borderBottomWidth: 1, flexDirection: 'row', justifyContent: 'space-between', padding: 20 },
  eyebrow: { color: colors.accent, fontSize: 12, fontWeight: '900', letterSpacing: 1.4, textTransform: 'uppercase' },
  title: { color: colors.text, fontSize: 22, fontWeight: '900', marginTop: 3 },
  close: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: 22, height: 44, justifyContent: 'center', width: 44 },
  content: { gap: 12, padding: 16, paddingBottom: 28 },
  guidanceCard: { gap: 4 },
  photoCard: { gap: 12 },
  guidanceHeading: { color: colors.accent, fontSize: 12, fontWeight: '900', marginTop: 8, textTransform: 'uppercase' },
  guidanceText: { color: colors.text, fontSize: 12, lineHeight: 18 },
  activeClass: { color: colors.accent, fontWeight: '900' },
  linkText: { color: colors.accent, fontSize: 12, fontWeight: '800', textDecorationLine: 'underline' },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  summary: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 14, borderWidth: 1, minWidth: '47%', padding: 12, flex: 1 },
  summaryLabel: { color: colors.muted, fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  summaryValue: { color: colors.text, fontSize: 18, fontWeight: '900', marginTop: 3 }, accent: { color: colors.accent }, warning: { color: colors.danger },
  scoring: { color: colors.muted, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  stageCard: { gap: 12 }, stageHeader: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  inlineWorksheet: { gap: 12 },
  scorecardCard: { gap: 12 },
  savedNote: { alignItems: 'center', flexDirection: 'row', gap: 8, justifyContent: 'center', paddingVertical: 4 },
  savedText: { color: colors.accent, fontSize: 13, fontWeight: '800' },
  unsavedNote: { alignItems: 'center', flexDirection: 'row', gap: 8, paddingLeft: 4 },
  unsavedText: { color: colors.muted, flex: 1, fontSize: 13 },
  discardLink: { alignItems: 'center', justifyContent: 'center', minHeight: 44, minWidth: 64, paddingHorizontal: 8 },
  discardPressed: { opacity: 0.6 },
  discardText: { color: colors.accent, fontSize: 13, fontWeight: '800' },
  scorecardString: { borderTopColor: colors.border, borderTopWidth: 1, gap: 12, marginTop: 4, paddingTop: 12 },
  dropdownRow: { alignItems: 'flex-start', flexDirection: 'row', gap: 12 },
  dropdownStack: { gap: 12 },
  flexOne: { flex: 1 },
  inlineStageCard: { gap: 0, padding: 0, overflow: 'hidden' },
  inlineCourseRow: { alignItems: 'stretch', flexDirection: 'row', gap: 12, padding: 16 },
  inlineCourseContent: { flex: 1, gap: 8 },
  inlineStringTitle: { color: colors.accent, fontSize: 15, fontWeight: '900' },
  inlineInstructions: { color: colors.text, fontSize: 15, lineHeight: 22 },
  inlineScoreArea: { borderTopColor: colors.border, borderTopWidth: 1, gap: 12, padding: 16 },
  scoreModeCard: { gap: 12 },
  scoreModeTitle: { color: colors.text, fontSize: 15, fontWeight: '900' },
  scoreModeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  scoreModeHint: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  timeOnlyHint: { color: colors.muted, fontSize: 12, fontStyle: 'italic' },
  endScoreCard: { backgroundColor: colors.surfaceRaised, gap: 12 },
  stageNumber: { alignItems: 'center', backgroundColor: colors.accentSoft, borderRadius: 15, height: 30, justifyContent: 'center', width: 30 },
  stageNumberText: { color: colors.accent, fontSize: 15, fontWeight: '900' }, stageTitle: { color: colors.text, fontSize: 15, fontWeight: '900' },
  stageDescription: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 2 },
  field: { gap: 4 }, compactField: { flex: 1, gap: 4 }, fieldLabel: { color: colors.muted, fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  input: { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 8, borderWidth: 1, color: colors.text, fontSize: inputTextSize, minHeight: 44, paddingHorizontal: 12, paddingVertical: 8 },
  zoneRow: { flexDirection: 'row', gap: 8 }, stageMetrics: { flexDirection: 'row', justifyContent: 'space-between' }, stageMetric: { color: colors.accent, fontSize: 12, fontWeight: '900' },
  warningText: { color: colors.danger, fontSize: 12, textAlign: 'center' },
  totalsCard: { backgroundColor: colors.surfaceRaised, gap: 12 }, totalsTitle: { color: colors.text, fontSize: 18, fontWeight: '900' },
  totalZones: { flexDirection: 'row', gap: 8 }, zoneTotal: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: 8, flex: 1, paddingVertical: 8 },
  zoneTotalLabel: { color: colors.muted, fontSize: 12, fontWeight: '900' }, zoneTotalValue: { color: colors.text, fontSize: 18, fontWeight: '900', marginTop: 2 },
  totalLine: { alignItems: 'center', borderTopColor: colors.border, borderTopWidth: 1, flexDirection: 'row', justifyContent: 'space-between', paddingTop: 8 },
  totalLabel: { color: colors.muted, fontSize: 12 }, totalValue: { color: colors.text, fontSize: 15, fontWeight: '900' }, totalAccent: { color: colors.accent, fontSize: 18, fontWeight: '900' },
  passResult: { color: colors.success, fontSize: 15, fontWeight: '900' }, failResult: { color: colors.danger, fontSize: 15, fontWeight: '900' },
  safety: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  footer: { backgroundColor: colors.background, borderTopColor: colors.border, borderTopWidth: 1, padding: 12 }, footerHint: { color: colors.muted, fontSize: 12, marginBottom: 8, textAlign: 'center' },
});
