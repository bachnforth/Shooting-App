// Hit patterns (user, 2026-11-25): after a skill-builder run the shooter taps where the C, D and M hits went, as seen on the
// target. The app counts the patterns over recent runs and shows common causes and things to try. The advice is written for a
// right-handed shooter; for a left-handed shooter the left / right directions are mirrored before it is looked up.

export type HitDirection = 'high-left' | 'high' | 'high-right' | 'left' | 'scattered' | 'right' | 'low-left' | 'low' | 'low-right';
export type ShootingHand = 'Right' | 'Left';

// The 3 x 3 grid as it appears on screen, read left to right, top to bottom.
export const hitGrid: HitDirection[] = ['high-left', 'high', 'high-right', 'left', 'scattered', 'right', 'low-left', 'low', 'low-right'];

export const hitLabels: Record<HitDirection, string> = {
  'high-left': 'High left', high: 'High', 'high-right': 'High right',
  left: 'Left', scattered: 'Scattered', right: 'Right',
  'low-left': 'Low left', low: 'Low', 'low-right': 'Low right',
};

export const mirrored: Record<HitDirection, HitDirection> = {
  'high-left': 'high-right', high: 'high', 'high-right': 'high-left',
  left: 'right', scattered: 'scattered', right: 'left',
  'low-left': 'low-right', low: 'low', 'low-right': 'low-left',
};

type Advice = { causes: string[]; tryThis: string[] };

// Common causes for a right-handed shooter, in plain words. They are clues, not proof (see hitAdviceNote).
const rightHanded: Record<HitDirection, Advice> = {
  'low-left': {
    causes: ['Jerking or slapping the trigger.', 'The whole firing hand tightens as the trigger is pressed.'],
    tryThis: ['Dry fire: press the trigger while the sights or dot stay perfectly still.', 'Keep the firing hand relaxed; let the support hand do most of the gripping.'],
  },
  low: {
    causes: ['Pushing the gun down just before the shot breaks (bracing for the recoil).', 'Firing the next shot before the sights have settled back on the target.'],
    tryThis: ['Have a friend load a dummy round at random: a dip when it clicks shows the push.', 'Watch the sights lift and come back before each follow-up shot.'],
  },
  'low-right': {
    causes: ['The support hand tightens or pushes as the shot breaks.', 'The wrists bend down during recoil.'],
    tryThis: ['Hold the same support-hand pressure before, during and after each shot.', 'Lock the wrists and check the grip pressure stays the same through the string.'],
  },
  left: {
    causes: ['Too much finger on the trigger, pulling the gun left.', 'Firing-hand pressure changes with the trigger press.'],
    tryThis: ['Put the pad of the finger on the trigger and press straight back.', 'Dry fire, watching only for a straight-back press.'],
  },
  right: {
    causes: ['Too little finger on the trigger; the fingertip pushes the gun right.', 'The thumbs press against the frame.'],
    tryThis: ['Put a little more finger on the trigger and press straight back.', 'Relax the thumbs; let them point forward without pressing.'],
  },
  high: {
    causes: ['Breaking the shot while the gun is still rising from the last one.', 'Looking over the sights at the target, especially on far targets.'],
    tryThis: ['Keep your eyes on the sights or dot until the shot breaks.', 'Let the sights settle back before the next shot.'],
  },
  'high-right': {
    causes: ['The heel of the hand pushes the gun up in expectation of the recoil.', 'The firing hand does too much of the gripping.'],
    tryThis: ['Use the dummy-round drill to reveal the push.', 'Move grip pressure to the support hand.'],
  },
  'high-left': {
    causes: ['The grip shifts during the string.', 'The support hand pulls as the trigger is pressed.'],
    tryThis: ['Check the grip is the same on every draw; practise it in dry fire.', 'Keep the support-hand pressure steady.'],
  },
  scattered: {
    causes: ['Shooting faster than you can see the sights or dot settle.', 'The same aiming effort on easy and hard targets.'],
    tryThis: ['Call every shot: say where it went before you look.', 'Slow down on the hard targets until the hits come back, then speed up.'],
  },
};

// What the book says a trend leaving the main group usually means (user, 2026-12-08: put "the book's meaning beside each oval"), for a
// right-handed shooter (mirrored for a left-handed one, like the advice above). From the correction pictures and Corrections sections;
// see BOOK_NOTES.md section 3. meaning and tryThis: the View hit pattern trends tile; pages: for us, never shown in the app.
export type BookReading = { meaning: string; tryThis: string[]; pages: string };
const bookReadings: Partial<Record<HitDirection, BookReading>> = {
  'low-left': {
    pages: 'pp. 82, 88, 148, 150-151',
    meaning: 'The firing hand moves the gun as the shot breaks, pushing down into the recoil you expect.',
    tryThis: ['Hold the firing hand still and press the trigger straight back.', 'Isolate the trigger finger. More attention on the sights will not help.', 'Notice how the gun feels in your hands. Once you feel the push, you stop doing it.'],
  },
  high: {
    pages: 'pp. 88, 92, 150-151',
    meaning: 'Too little support-hand pressure, or your eyes moved off the target onto the sights.',
    tryThis: ['Grip harder with the support hand.', 'Keep your eyes on a coin-sized spot on the target. When they go to the sights, the hits climb.'],
  },
};

// low left and high right together: the book's "quite common" Level 2 target (p. 92)
export const gripChangedReading: BookReading = {
  pages: 'p. 92',
  meaning: 'Your grip changes during the string: you push on the gun as it fires and let the support-hand pressure go.',
  tryThis: ['Set your grip before the signal and hold the same pressure through the whole string.'],
};

// a direction the book has no picture for: its general advice for hits leaning one way (p. 150)
export const otherDirectionNote = 'For hits leaning one way, try small changes to grip pressure and to where the trigger finger sits until you find what works.';

// the book's rule for reading hits (pp. 89, 152)
export const readingNote = 'Flyers will happen: judge by where most hits go, and compare the pattern with how your hands felt as each shot broke.';

export function bookReading(direction: HitDirection, hand: ShootingHand) {
  return bookReadings[hand === 'Left' ? mirrored[direction] : direction];
}

// low left and high right (high left and low right for a left-handed shooter) both present
export function gripChanged(directions: HitDirection[], hand: ShootingHand) {
  const own = directions.map((direction) => (hand === 'Left' ? mirrored[direction] : direction));
  return own.includes('low-left') && own.includes('high-right');
}

// Hit trends the app reads as the grip, for a right-handed shooter (mirrored for a left-handed one), where Sight Tracking is suggested
// (user, 2026-12-12; our reading): high (too little support-hand pressure, pp. 88, 92), high right, high left and low right (the grip, in
// the hit advice above). High right also covers the grip changing during the string (with low left, p. 92).
const gripDirections: HitDirection[] = ['high', 'high-right', 'high-left', 'low-right'];
export function gripTrend(directions: HitDirection[], hand: ShootingHand) {
  return directions.some((direction) => gripDirections.includes(hand === 'Left' ? mirrored[direction] : direction));
}

// Which drills get the grip and trigger reading of their hits (user, 2026-12-16, on a Table Start: Empty Gun session's "Low left",
// "Right" and "Away from your aim point" rows: "This feedback is not really applicable outside of skills like trigger control at speed,
// practical accuracy, etc. the focus of this drill is quickly loading a gun from the table and firing. Please do another sweep across the
// app to make sure the coaching being given is applicable to the skill being trained"). The book reads hits against the aim point only
// on its marksmanship pages, each one target shot from one spot: Group Shooting (pp. 82, 144), Trigger Control at Speed (p. 148),
// Practical Accuracy (pp. 88, 150), Doubles (p. 92) and Single-handed Shooting (pp. 95, 157; no tap targets yet). The book's one-target
// standard drills are shot the same way, a draw and shots on one target with no transition or movement (p. 79: Pairs on One Target,
// 4 Aces, Bill Drill, Bill / Reload / Bill), so they get it too (our reading). On every other entry the hits are still scored and drawn
// and their trend still named, but with no grip or trigger advice: the transition Skills read their hits for transitions
// (transitionHits.ts), and the rest give the book's own things to watch for.
const gripCoached = new Set([
  'skill-group-shooting', 'skill-trigger-control-speed', 'skill-practical-accuracy', 'skill-doubles', 'skill-single-handed',
  'pst-pairs-one-target', 'pst-four-aces', 'pst-bill-drill', 'pst-bill-reload-bill',
]);
export const coachesGrip = (drillId: string) => gripCoached.has(drillId);

export const hitAdviceNote = 'A pattern is a clue, not proof. If you saw the sights where the hit landed, check your aiming before your trigger.';

export function hitAdvice(direction: HitDirection, hand: ShootingHand): Advice {
  return rightHanded[hand === 'Left' ? mirrored[direction] : direction];
}
