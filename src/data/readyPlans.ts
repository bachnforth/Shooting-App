// Ready-made range plans (user, 2026-12-06: "plans based on training focus ... more than one each"). Two for each training focus:
// a practice plan (the focus's Skills, then drills) and a test plan (a cold start, then scored drills, standards or classifiers).
// Built only from entries already in the app, in the suggested order of the day. Runs: a cold start once (it is the day's first
// shots), drills 3 runs and Skills, standards and classifiers once (the app's usual amounts when you add an entry).
// Which drill trains which focus is an interpretation from each entry's own description (noted on each line); for the user to check.
// Refreshed 2026-12-15 (user approved the review's items 1 to 5 and 7): the book's standard drills (Bill Drill, Blake Drill, Strong and
// Weak Hand Only) and Skills added since 2026-12-06 (Measurement Drill, Target Transitions, Soft Stops, Spot to Spot Transitions).
// The Stage Skills plans' classifiers are swapped for ones that fit your targets when they need more (RangePlans.tsx fitClassifiers).
import { RangePlanItem, SkillArea } from '../types';

export type ReadyPlan = { id: string; name: string; focus: SkillArea; items: RangePlanItem[] };

const once = (drillId: string): RangePlanItem => ({ drillId, iterations: 1 });
const three = (drillId: string): RangePlanItem => ({ drillId, iterations: 3 });

export const readyPlans: ReadyPlan[] = [
  { id: 'ready-vision-practice', name: 'Vision practice', focus: 'Vision', items: [
    once('skill-spot-to-spot'), // dry, gun unloaded: a warm-up that uses no rounds (pp. 101-102, 167-168)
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
    once('skill-target-transitions'), // the book's main transitions drill (pp. 97-99, 159-164)
    once('skill-wide-transitions'),
    three('pst-blake-drill'), // a pair into each of three targets 1 yard apart (pp. 79, 141); was BAER Standard, mostly a reload drill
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
    once('skill-soft-stops'), // new at Level 4 (pp. 303-305): the middle position shot without fully stopping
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
    once('skill-measurement-drill'), // how much force returns the gun to the aim point (pp. 215-216)
    once('skill-doubles'),
    three('pst-bill-drill'), // six rounds into one target (pp. 79, 141); replaces Triple Ten and Mongolian, mostly reload and accuracy work
  ] },
  { id: 'ready-recoil-test', name: 'Recoil Control test', focus: 'Recoil Control', items: [
    once('imported-t1c-cold-start'),
    once('imported-spectrain-billy'), // six rounds into the A zone at 7, 15 and 25 yd; was Wilson 5x5 (draws, reloads, one hand)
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
    three('pst-strong-hand-only'), // the Trigger Control focus holds Single-handed Shooting; the book's one-handed standards (pp. 79, 141)
    three('pst-weak-hand-only'),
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
