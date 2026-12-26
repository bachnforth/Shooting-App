// Ready-made range plans (user, 2026-12-06: "plans based on training focus ... more than one each"). For each training focus,
// practice plans (the focus's Skills, then drills) and test plans (a cold start, then scored drills, standards or classifiers).
// Three of each since 2026-12-15 (user: "it would be nice to have more that 1 option for 'practice' and 'test' for each training
// focus ... Please ensure they make logical sense based on the focus that was selected"); the first of each is the original plan.
// Built only from entries already in the app, in the suggested order of the day. Runs: a cold start once (it is the day's first
// shots), drills 3 runs and Skills, standards and classifiers once (the app's usual amounts when you add an entry).
// Which drill trains which focus is an interpretation from each entry's own description (noted on each line); for the user to check.
// Refreshed 2026-12-15 (user approved the review's items 1 to 5 and 7): the book's standard drills (Bill Drill, Blake Drill, Strong and
// Weak Hand Only) and Skills added since 2026-12-06 (Measurement Drill, Target Transitions, Soft Stops, Spot to Spot Transitions).
// The Stage Skills plans' classifiers are swapped for ones that fit your targets when they need more (RangePlans.tsx fitClassifiers).
import { RangePlanItem, SkillArea } from '../types';

export type ReadyPlan = { id: string; name: string; focus: SkillArea; kind: 'Practice' | 'Test'; items: RangePlanItem[] };

const once = (drillId: string): RangePlanItem => ({ drillId, iterations: 1 });
const three = (drillId: string): RangePlanItem => ({ drillId, iterations: 3 });
const classifier = (number: string) => once(`uspsa-classifier-${number}`);

export const readyPlans: ReadyPlan[] = [
  // Vision
  { id: 'ready-vision-practice', name: 'Vision practice: confirmation', focus: 'Vision', kind: 'Practice', items: [
    once('skill-spot-to-spot'), // dry, gun unloaded: a warm-up that uses no rounds (pp. 101-102, 167-168)
    once('skill-confirmation'),
    once('skill-moving-targets'),
    three('skill-track-a-zone'), // "track the A zone around and through vision barriers"
  ] },
  { id: 'ready-vision-practice-schemes', name: 'Vision practice: aiming schemes', focus: 'Vision', kind: 'Practice', items: [
    once('skill-confirmation'), // levels of confirmation (aiming schemes)
    once('skill-distance-changeup'), // "changing gears" between target types
    three('skill-accelerator'), // "a different aiming scheme for each distance"
    three('skill-mxad'), // a close target and a farther one almost in line
  ] },
  { id: 'ready-vision-practice-eyes', name: 'Vision practice: eyes first', focus: 'Vision', kind: 'Practice', items: [
    once('skill-spot-to-spot'), // the eyes go to the exact spot on each target (dry)
    once('skill-rhythm-drill'), // its hit reading "Looked at the wrong spot": the gun goes where you look
    three('pst-one-per-target'), // one round each: see each hit before moving on
  ] },
  { id: 'ready-vision-test', name: 'Vision test: aiming schemes', focus: 'Vision', kind: 'Test', items: [
    once('imported-ibx-cold-start'),
    three('skill-accelerator'),
    three('skill-mxad'), // "all A-zone hits, fast, on a close target and a farther one almost in line"
  ] },
  { id: 'ready-vision-test-classifiers', name: 'Vision test: classifiers', focus: 'Vision', kind: 'Test', items: [
    once('imported-t1c-cold-start'),
    classifier('13-02'), // Down The Middle: targets one behind another
    classifier('99-19'), // Payne's Pain: through a port in a barricade
    classifier('13-06'), // Too Close For Comfort: three rows, one head-only target
  ] },
  { id: 'ready-vision-test-distance', name: 'Vision test: near and far', focus: 'Vision', kind: 'Test', items: [
    once('imported-p1t-cold'),
    once('imported-velox-pistol-standards'), // a 25-yard Bill drill, body and head shots from 20 to 10 yards
    once('imported-msp-black-belt'), // 3 to 25 yards on one target, par times
  ] },
  // Transitions
  { id: 'ready-transitions-practice', name: 'Transitions practice: the basics', focus: 'Transitions', kind: 'Practice', items: [
    once('skill-transition-entry-exit'),
    once('skill-target-transitions'), // the book's main transitions drill (pp. 97-99, 159-164)
    once('skill-wide-transitions'),
    three('pst-blake-drill'), // a pair into each of three targets 1 yard apart (pp. 79, 141); was BAER Standard, mostly a reload drill
  ] },
  { id: 'ready-transitions-practice-complex', name: 'Transitions practice: complex arrays', focus: 'Transitions', kind: 'Practice', items: [
    once('skill-target-transitions'),
    once('skill-designated-target'), // "target transitions in a complex scenario"
    three('pst-criss-cross'), // the six A zones of three targets in a criss-cross
  ] },
  { id: 'ready-transitions-practice-rhythm', name: 'Transitions practice: rhythm', focus: 'Transitions', kind: 'Practice', items: [
    once('skill-rhythm-drill'), // shoot to a set rhythm to understand the technique
    three('pst-one-per-target'),
    three('pst-el-prez'), // a pair into each of three targets, reload, another pair each
  ] },
  { id: 'ready-transitions-test', name: 'Transitions test: standards', focus: 'Transitions', kind: 'Test', items: [
    once('imported-ibx-cold-start'),
    three('imported-manzano-7714'), // "a transition from body zones to head boxes"
    once('imported-raven-wing'), // "rapid transitions across 7-, 15- and 25-yard targets"
    classifier('99-11'), // El Presidente: turn, draw, two rounds per target, reload, two more per target
  ] },
  // named for what its three share (it was "the book's drills": app text never says "the book")
  { id: 'ready-transitions-test-book', name: 'Transitions test: with a reload', focus: 'Transitions', kind: 'Test', items: [
    once('imported-p1t-cold-v2'), // a cold start with target transitions and a slide-lock reload
    three('pst-el-prez'),
    three('pst-criss-cross'),
  ] },
  { id: 'ready-transitions-test-rows', name: 'Transitions test: rows of targets', focus: 'Transitions', kind: 'Test', items: [
    once('imported-t1c-cold-start'),
    classifier('99-08'), // Melody Line: a row of six targets
    classifier('99-10'), // Times Two: three targets from each of two boxes
    classifier('03-08'), // Madness: a row of seven with no-shoots between
  ] },
  // Movement
  { id: 'ready-movement-practice', name: 'Movement practice: on the move', focus: 'Movement', kind: 'Practice', items: [
    once('skill-unmounted-movement'),
    once('skill-mounted-movement'),
    once('skill-shooting-on-move'),
    once('skill-soft-stops'), // new at Level 4 (pp. 303-305): the middle position shot without fully stopping
    once('skill-go-stop'),
  ] },
  { id: 'ready-movement-practice-positions', name: 'Movement practice: in and out of positions', focus: 'Movement', kind: 'Practice', items: [
    once('skill-movement'), // move aggressively, set up ready to move again
    once('skill-unmounted-movement'),
    once('skill-bar-hop'), // shooting disconnected from the lower body
    once('skill-go-stop'),
  ] },
  { id: 'ready-movement-practice-shooting', name: 'Movement practice: shooting while moving', focus: 'Movement', kind: 'Practice', items: [
    once('skill-mounted-movement'),
    once('skill-shooting-on-move'),
    once('skill-soft-stops'),
    three('skill-track-a-zone'), // tracking the A zone "while moving efficiently"
  ] },
  { id: 'ready-movement-test', name: 'Movement test: standards', focus: 'Movement', kind: 'Test', items: [
    once('imported-p1t-cold'), // "a forward-movement test"
    once('imported-ap-standards'), // "movement between 25 and 10 yards"
    once('imported-ibx-standard'), // "retreat, reload, lateral movement and cover use"
    classifier('03-09'), // On the Move: "fired while moving across a shooting area"
  ] },
  { id: 'ready-movement-test-rundown', name: 'Movement test: run downs', focus: 'Movement', kind: 'Test', items: [
    once('imported-p1t-cold-v2'), // "a backward-and-forward movement standard"
    once('imported-xa-bill-drill-run-down'), // 6 rounds each at 25, 10 and 5 yards in one string
    once('imported-gateway-standards'), // its third string runs 25 to 10 yards, partly on the move
  ] },
  { id: 'ready-movement-test-positions', name: 'Movement test: positions', focus: 'Movement', kind: 'Test', items: [
    once('imported-t1c-cold-start'), // a reload on the move
    once('imported-trex-scrambler'), // "continuous movement through four positions"
    classifier('18-08'), // The Condor: two arrays, each shot from its own box
  ] },
  // Recoil Control
  { id: 'ready-recoil-practice', name: 'Recoil Control practice: sights and grip', focus: 'Recoil Control', kind: 'Practice', items: [
    once('skill-sight-tracking'), // first: learn to watch the sights, then use it in Doubles
    once('skill-measurement-drill'), // how much force returns the gun to the aim point (pp. 215-216)
    once('skill-doubles'),
    three('pst-bill-drill'), // six rounds into one target (pp. 79, 141); replaces Triple Ten and Mongolian, mostly reload and accuracy work
  ] },
  { id: 'ready-recoil-practice-pairs', name: 'Recoil Control practice: pairs', focus: 'Recoil Control', kind: 'Practice', items: [
    once('skill-measurement-drill'),
    once('skill-doubles'),
    three('pst-pairs-one-target'),
    three('pst-four-aces'), // a pair, reload, another pair
  ] },
  { id: 'ready-recoil-practice-strings', name: 'Recoil Control practice: long strings', focus: 'Recoil Control', kind: 'Practice', items: [
    once('skill-sight-tracking'),
    three('pst-bill-drill'),
    three('pst-bill-reload-bill'), // six, reload, six more
  ] },
  { id: 'ready-recoil-test', name: 'Recoil Control test: Bill drills', focus: 'Recoil Control', kind: 'Test', items: [
    once('imported-t1c-cold-start'),
    once('imported-spectrain-billy'), // six rounds into the A zone at 25, 15 and 7 yd; was Wilson 5x5 (draws, reloads, one hand)
    classifier('24-04'), // The Thrill of the Bill Drill: "engage T1 with only six rounds"
  ] },
  { id: 'ready-recoil-test-distance', name: 'Recoil Control test: at distance', focus: 'Recoil Control', kind: 'Test', items: [
    once('imported-ibx-cold-start'),
    once('imported-xa-bill-drill-run-down'), // 6 rounds each at 25, 10 and 5 yards
    once('imported-velox-pistol-standards'), // opens with a 25-yard Bill drill
  ] },
  { id: 'ready-recoil-test-classifiers', name: 'Recoil Control test: many rounds per target', focus: 'Recoil Control', kind: 'Test', items: [
    once('imported-p1t-cold'),
    classifier('13-04'), // The Roscoe Rattle: 18 rounds on three targets from a box
    three('pst-bill-reload-bill'),
  ] },
  // Accuracy
  { id: 'ready-accuracy-practice', name: 'Accuracy practice: the basics', focus: 'Accuracy', kind: 'Practice', items: [
    once('skill-group-shooting'), // no time pressure first, then at a practical pace
    once('skill-practical-accuracy'),
    once('skill-distance-changeup'),
  ] },
  { id: 'ready-accuracy-practice-small', name: 'Accuracy practice: small targets', focus: 'Accuracy', kind: 'Practice', items: [
    once('skill-practical-accuracy'),
    three('imported-triple-ten'), // 10 into each of three circles; each miss adds half a second
    three('skill-mxad'), // all A-zone hits
  ] },
  { id: 'ready-accuracy-practice-distance', name: 'Accuracy practice: distance', focus: 'Accuracy', kind: 'Practice', items: [
    once('skill-group-shooting'), // start at 7 yards and move back
    once('skill-distance-changeup'),
    three('skill-accelerator'), // targets out to 25 yards
  ] },
  { id: 'ready-accuracy-test', name: 'Accuracy test: one miss fails', focus: 'Accuracy', kind: 'Test', items: [
    once('imported-ibx-cold-start'),
    once('imported-norstar-tier-one'), // 3 to 25 m, "one miss fails the standard"
    once('imported-p1t-elite'), // "distance accuracy, head-box precision"
  ] },
  { id: 'ready-accuracy-test-points', name: 'Accuracy test: points down', focus: 'Accuracy', kind: 'Test', items: [
    once('imported-manzano-cold-standards'), // a cold start at 5, 10 and 25 yards
    once('imported-wilson-5x5'), // half a second per point down
    once('imported-msp-black-belt'),
  ] },
  { id: 'ready-accuracy-test-classifiers', name: 'Accuracy test: classifiers', focus: 'Accuracy', kind: 'Test', items: [
    once('imported-t1c-cold-start'),
    classifier('13-06'), // Too Close For Comfort: a head-only target
    classifier('99-12'), // Take Your Choice: no-shoots between the targets
    classifier('03-07'), // Riverdale Standards: diagonal hard covers
  ] },
  // Trigger Control
  { id: 'ready-trigger-practice', name: 'Trigger Control practice: the basics', focus: 'Trigger Control', kind: 'Practice', items: [
    once('skill-trigger-control-speed'),
    once('skill-single-handed'),
    three('imported-three-sevens'), // 1-, 2- and 3-inch circles at 7 yd
  ] },
  { id: 'ready-trigger-practice-one-hand', name: 'Trigger Control practice: one hand', focus: 'Trigger Control', kind: 'Practice', items: [
    once('skill-single-handed'),
    three('pst-strong-hand-only'),
    three('pst-weak-hand-only'),
  ] },
  { id: 'ready-trigger-practice-speed', name: 'Trigger Control practice: speed', focus: 'Trigger Control', kind: 'Practice', items: [
    once('skill-trigger-control-speed'), // break shots aggressively without disturbing the sight picture
    three('pst-pairs-one-target'),
    three('imported-triple-ten'), // small circles against the clock
  ] },
  { id: 'ready-trigger-test', name: 'Trigger Control test: one hand', focus: 'Trigger Control', kind: 'Test', items: [
    once('imported-ibx-cold-start'),
    three('pst-strong-hand-only'), // the Trigger Control focus holds Single-handed Shooting; the book's one-handed standards (pp. 79, 141)
    three('pst-weak-hand-only'),
    once('imported-candle-challenge'), // A6, A5 and A4 sheets; "one miss fails a string"
  ] },
  { id: 'ready-trigger-test-classifiers', name: 'Trigger Control test: classifiers', focus: 'Trigger Control', kind: 'Test', items: [
    once('imported-t1c-cold-start'), // one-handed shots
    classifier('03-18'), // High Standards: strong hand only and weak hand only strings
    classifier('24-01'), // Can You Strong and Weak Hand
  ] },
  { id: 'ready-trigger-test-precision', name: 'Trigger Control test: precision', focus: 'Trigger Control', kind: 'Test', items: [
    once('imported-p1t-cold'),
    three('imported-three-sevens'),
    once('imported-wilson-5x5'), // half a second per point down, one-handed strings
  ] },
  // Stage Skills: the classifiers are swapped for ones that fit your targets when needed (RangePlans.tsx fitClassifiers)
  { id: 'ready-stage-practice', name: 'Stage Skills practice: field courses', focus: 'Stage Skills', kind: 'Practice', items: [
    once('skill-hitting-the-spot'),
    classifier('21-01'), // a field course: twelve targets beside three walls
    classifier('25-04'), // a shooting area with walls and five targets
  ] },
  { id: 'ready-stage-practice-mock', name: 'Stage Skills practice: mock stage', focus: 'Stage Skills', kind: 'Practice', items: [
    once('skill-mock-stage'), // smoothly navigate a stage
    once('skill-special-in-out'), // Special Challenges: Into and Out of Position (p. 226's example; the single Special Challenges entry became seven tiles 2026-12-16)
    classifier('25-03'), // Let Him Cook: an L-shaped shooting area, five targets
  ] },
  { id: 'ready-stage-practice-boxes', name: 'Stage Skills practice: boxes', focus: 'Stage Skills', kind: 'Practice', items: [
    once('skill-movement'),
    once('skill-hitting-the-spot'),
    classifier('18-03'), // We Play Games: three boxes, strong hand and weak hand strings
  ] },
  { id: 'ready-stage-test', name: 'Stage Skills test: current classifiers', focus: 'Stage Skills', kind: 'Test', items: [
    once('imported-t1c-cold-start'),
    classifier('25-02'), // three current (2025) classifiers: two with movement, one standing
    classifier('25-06'),
    classifier('25-09'),
  ] },
  { id: 'ready-stage-test-starts', name: 'Stage Skills test: special starts', focus: 'Stage Skills', kind: 'Test', items: [
    once('imported-ibx-cold-start'),
    classifier('13-05'), // Tick-Tock: unloaded gun on a table
    classifier('22-04'), // Calm Before the Storm: seated, gun on a table
    classifier('99-08'), // Melody Line: facing uprange
  ] },
  { id: 'ready-stage-test-field', name: 'Stage Skills test: field courses', focus: 'Stage Skills', kind: 'Test', items: [
    once('imported-p1t-cold'),
    classifier('22-07'), // Cross Road Blues: seven targets around four walls
    classifier('24-06'), // Surely You Can't Be Serious: nine targets behind angled walls
    classifier('19-04'), // HI Cost of Living: seven targets, one set low below another
  ] },
];
