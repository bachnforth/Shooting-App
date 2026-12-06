// Ready-made range plans (user, 2026-12-06: "plans based on training focus ... more than one each"). Two for each training focus:
// a practice plan (the focus's Skills, then drills) and a test plan (a cold start, then scored drills, standards or classifiers).
// Built only from entries already in the app, in the suggested order of the day. Runs: a cold start once (it is the day's first
// shots), drills 3 runs and Skills, standards and classifiers once (the app's usual amounts when you add an entry).
// Which drill trains which focus is an interpretation from each entry's own description (noted on each line); for the user to check.
import { RangePlanItem, SkillArea } from '../types';

export type ReadyPlan = { id: string; name: string; focus: SkillArea; items: RangePlanItem[] };

const once = (drillId: string): RangePlanItem => ({ drillId, iterations: 1 });
const three = (drillId: string): RangePlanItem => ({ drillId, iterations: 3 });

export const readyPlans: ReadyPlan[] = [
  { id: 'ready-vision-practice', name: 'Vision practice', focus: 'Vision', items: [
    once('skill-confirmation'),
    once('skill-moving-targets'),
    three('skill-track-a-zone'), // "track the A zone around and through vision barriers"
  ] },
  { id: 'ready-vision-test', name: 'Vision test', focus: 'Vision', items: [
    once('imported-ibx-cold-start'),
    three('skill-accelerator'), // "a different aiming scheme for each distance"
    three('skill-mxad'), // "all A-zone hits, fast, on a close target and a farther one almost in line"
  ] },
  { id: 'ready-transitions-practice', name: 'Transitions practice', focus: 'Transitions', items: [
    once('skill-transition-entry-exit'),
    once('skill-wide-transitions'),
    three('imported-baer-standard'), // "draw, transition and slide-lock reload"
  ] },
  { id: 'ready-transitions-test', name: 'Transitions test', focus: 'Transitions', items: [
    once('imported-ibx-cold-start'),
    three('imported-manzano-7714'), // "a transition from body zones to head boxes"
    once('imported-raven-wing'), // "rapid transitions across 7-, 15- and 25-yard targets"
    once('uspsa-classifier-99-11'), // El Presidente: turn, draw, two rounds per target, reload, two more per target
  ] },
  { id: 'ready-movement-practice', name: 'Movement practice', focus: 'Movement', items: [
    once('skill-unmounted-movement'),
    once('skill-mounted-movement'),
    once('skill-shooting-on-move'),
    once('skill-go-stop'),
  ] },
  { id: 'ready-movement-test', name: 'Movement test', focus: 'Movement', items: [
    once('imported-p1t-cold'), // "a forward-movement test"
    once('imported-ap-standards'), // "movement between 25 and 10 yards"
    once('imported-ibx-standard'), // "retreat, reload, lateral movement and cover use"
    once('uspsa-classifier-03-09'), // On the Move: "fired while moving across a shooting area"
  ] },
  { id: 'ready-recoil-practice', name: 'Recoil Control practice', focus: 'Recoil Control', items: [
    once('skill-sight-tracking'), // first: learn to watch the sights, then use it in Doubles
    once('skill-doubles'),
    three('imported-triple-ten'), // "10 into each of three circles" at 7 yd
    three('imported-mongolian'), // "15-round draw-and-reload drill on the target circle"
  ] },
  { id: 'ready-recoil-test', name: 'Recoil Control test', focus: 'Recoil Control', items: [
    once('imported-t1c-cold-start'),
    once('imported-wilson-5x5'), // four timed strings at 10 yd, time plus a half second per point down
    once('uspsa-classifier-24-04'), // The Thrill of the Bill Drill: "engage T1 with only six rounds"
  ] },
  { id: 'ready-accuracy-practice', name: 'Accuracy practice', focus: 'Accuracy', items: [
    once('skill-group-shooting'), // no time pressure first, then at a practical pace
    once('skill-practical-accuracy'),
    once('skill-distance-changeup'),
  ] },
  { id: 'ready-accuracy-test', name: 'Accuracy test', focus: 'Accuracy', items: [
    once('imported-ibx-cold-start'),
    once('imported-norstar-tier-one'), // 3 to 25 m, "one miss fails the standard"
    once('imported-p1t-elite'), // "distance accuracy, head-box precision"
  ] },
  { id: 'ready-trigger-practice', name: 'Trigger Control practice', focus: 'Trigger Control', items: [
    once('skill-trigger-control-speed'),
    once('skill-single-handed'),
    three('imported-three-sevens'), // 1-, 2- and 3-inch circles at 7 yd
  ] },
  { id: 'ready-trigger-test', name: 'Trigger Control test', focus: 'Trigger Control', items: [
    once('imported-ibx-cold-start'),
    once('imported-candle-challenge'), // A6, A5 and A4 sheets; "one miss fails a string"
  ] },
  { id: 'ready-stage-practice', name: 'Stage Skills practice', focus: 'Stage Skills', items: [
    once('skill-hitting-the-spot'),
    once('uspsa-classifier-21-01'), // a field course: twelve targets beside three walls
    once('uspsa-classifier-25-04'), // a shooting area with walls and five targets
  ] },
  { id: 'ready-stage-test', name: 'Stage Skills test', focus: 'Stage Skills', items: [
    once('imported-t1c-cold-start'),
    once('uspsa-classifier-25-02'), // three current (2025) classifiers: two with movement, one standing
    once('uspsa-classifier-25-06'),
    once('uspsa-classifier-25-09'),
  ] },
];
