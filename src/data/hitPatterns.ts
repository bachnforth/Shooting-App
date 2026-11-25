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

const mirrored: Record<HitDirection, HitDirection> = {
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

export const hitAdviceNote = 'A pattern is a clue, not proof. If you saw the sights where the hit landed, check your aiming before your trigger.';

export function hitAdvice(direction: HitDirection, hand: ShootingHand): Advice {
  return rightHanded[hand === 'Left' ? mirrored[direction] : direction];
}
