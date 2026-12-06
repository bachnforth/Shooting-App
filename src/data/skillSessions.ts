// Skills (user, 2026-11-27): fundamentals drills are logged as a session of several reps. Each rep is either clean or marked with the
// mistakes the shooter saw; the app counts them and shows the book's correction for the most common one. The mistakes and coaching are
// written in our own words from Practical Shooting Training (Stoeger & Park); page photos in assets/resources/Practical Shooting Training/.

export type SkillFault = {
  id: string;
  // full name, used in the rep list and Common mistakes
  label: string;
  // shorter name on its button when it sits under a group heading
  chip?: string;
  // the target (or part of the drill) it applies to; buttons are grouped under it (user, 2026-11-30: offer mistakes only where they apply)
  group?: string;
  // only offered for these variants (e.g. Exit or Entry); every variant when left out
  variants?: string[];
  // what the book says to do about it
  tryThis: string[];
};

// A target whose hits can be tapped on each rep (user, 2026-12-05): its name when the drill has several, the rounds fired at it in one
// rep, and whether a no-shoot hangs over it (Distance Changeup's far target).
export type SkillTapTarget = { name?: string; rounds: number; noShoot?: boolean };

export type SkillSessionConfig = {
  // rep types the drill alternates between; `timed` asks for an optional time with that label; `targets` as below, for that rep type
  variants?: Array<{ name: string; timed?: string; targets?: SkillTapTarget[] }>;
  // the targets whose hits can be tapped on each rep, in the order they stand (left to right)
  targets?: SkillTapTarget[];
  // a drill without parts can ask for an optional time on every rep, with this label
  timed?: string;
  faults: SkillFault[];
  // what to try when reps were not clean and no mistake was picked (the drill's general correction, when the book gives one)
  unexplained?: string[];
};

// A rep's result: the shooter's Clean / Not clean call, or, for reps saved before that switch existed, no mistake picked.
export const repIsClean = (rep: { clean?: boolean; faults: string[] }) => rep.clean ?? rep.faults.length === 0;

export const skillSessionConfigs: Record<string, SkillSessionConfig> = {
  // pp. 103-104 (cues and corrections); "Shot dragged" from the transition corrections on p. 98
  'skill-transition-entry-exit': {
    // one round per rep: Exit at the first target, Entry at the second
    variants: [{ name: 'Exit', targets: [{ rounds: 1 }] }, { name: 'Entry', timed: 'Entry time (seconds, optional)', targets: [{ rounds: 1 }] }],
    faults: [
      {
        id: 'overswing', label: 'Overswing',
        tryThis: ['Look exactly where you want the gun to stop, and let it go there smoothly.', 'Be extremely critical of any extra movement you see.', 'Relax your back and shoulders: tension pushes the gun past the spot.'],
      },
      {
        id: 'underswing', label: 'Underswing',
        tryThis: ['Look exactly where you want the gun to go before it moves; your vision drives everything.', 'Let the gun travel all the way to that spot instead of stopping short and correcting.'],
      },
      {
        id: 'dragged', label: 'Shot dragged', variants: ['Exit'],
        tryThis: ['Keep your eyes on the first target until the shot has broken; moving them early drags the hit off the target.', 'The gun follows your eyes, so leave only when you are done shooting.'],
      },
      {
        id: 'early', label: 'Broke shot early', variants: ['Entry'],
        tryThis: ['Let the gun arrive where you are looking and get an appropriate sight picture before you press.', 'Pressing early drags the hit onto the target, anywhere from between the targets to just outside the A zone.'],
      },
      {
        id: 'sight', label: 'Not target focused',
        tryThis: ['Focus on the target while you transition, never the sight: get your vision out to the target.', 'A very bright fiber or dot makes this hard; turn it down.'],
      },
      {
        id: 'tense', label: 'Tense shoulders',
        tryThis: ['Relax your back and shoulders as much as you can; it makes the transitions more exact.'],
      },
    ],
  },  // pp. 109-110 (cues, corrections and tips)
  'skill-distance-changeup': {
    timed: 'Time (seconds, optional)',
    targets: [{ name: 'Left close target (5 yd)', rounds: 2 }, { name: 'Far target (15 yd)', rounds: 2, noShoot: true }, { name: 'Right close target (5 yd)', rounds: 2 }],
    // "Hits off" was a result, not a mistake (user, 2026-12-03); the book's general correction now answers not-clean reps with no mistake picked
    unexplained: ['Watch your sights on the far target. Discipline on that target is the main point of the drill.', 'Take your time in a hurry: shoot quickly, but do not rush; aim carefully, but do not waste time.'],
    faults: [
      {
        id: 'far-rushed', label: 'Rushed the far shots', chip: 'Rushed the shots', group: 'Far target (15 yd)',
        tryThis: ['Get two distinct sight pictures on the far target, one for each shot.', 'Confirm each shot before you fire the next one.'],
      },
      {
        id: 'far-pushed', label: 'Pushed the gun off the far target', chip: 'Pushed the gun off', group: 'Far target (15 yd)',
        tryThis: ['Switch your attention to your firing hand so it does not push the gun off the target as you press.'],
      },
      {
        // "Not target focused", as on Transition Exit / Entry (user, 2026-12-03; was "Eyes stuck on the dot / fiber"); id kept for saved sessions
        id: 'far-dot', label: 'Not target focused on the far target', chip: 'Not target focused', group: 'Far target (15 yd)',
        tryThis: ['Keep your focus on the far target, not on the dot or fiber.', 'Turn down the brightness of your dot or fiber until it no longer pulls your focus off the far target.'],
      },
      // Dragging split by what the gun did, under "Transitions" (user, 2026-12-03; was one "Dragged on/off" under "Any target"). Same names
      // and ids as Transition Exit / Entry. Shot dragged: p. 109 ("done shooting them when you transition off"); Broke shot early: from the
      // transition pages (p. 98, pp. 103-104), an interpretation, since pp. 109-110 only say "dragging on/off".
      {
        id: 'dragged', label: 'Shot dragged', group: 'Transitions',
        tryThis: ['You hit where you look: keep your attention in the center of each target until you are done shooting it.', 'Leave the target only after the last shot on it has broken. The close targets tempt this most.'],
      },
      {
        id: 'early', label: 'Broke shot early', group: 'Transitions',
        tryThis: ['Let the gun arrive where you are looking and get an appropriate sight picture before you press.', 'Pressing early drags the hit onto the target, anywhere from between the targets to just outside the A zone.'],
      },
    ],
  },
  // pp. 87-89 (cues, corrections and tips), and the Level 3 pages 149-152. Mistakes named for what the shooter did, not where the hits went (user, 2026-12-03);
  // "Pushed the gun" and "Rushed the shots" as on Distance Changeup, "Not target focused" as on every Skill.
  'skill-practical-accuracy': {
    timed: 'Time (seconds, optional)',
    targets: [{ rounds: 6 }],
    unexplained: ['Treat this as a grip exercise first: focus on your hands, not on how the sight picture looks.', 'Compare where the hits went with how your hands felt as each shot broke. Connecting the two is how the errors go away.'],
    faults: [
      {
        id: 'pushed', label: 'Pushed the gun',
        tryThis: ['Hits low and left (low and right for a left-handed shooter) almost always mean the firing hand moved the gun as you fired.', 'Pay close attention to how the gun feels in your hands. Once you feel the push, it becomes much easier to stop.'],
      },
      {
        id: 'support', label: 'Too little support-hand pressure',
        tryThis: ['High hits usually come from too little support-hand pressure: grip harder with the support hand.'],
      },
      {
        id: 'sight', label: 'Not target focused',
        tryThis: ['Look at one small spot on the target, about the size of a coin, not its outline or its color.', 'If your focus moves to the front sight or dot, the hits climb, because you stop bringing the sights back down to the spot.'],
      },
      {
        id: 'rushed', label: 'Rushed the shots',
        tryThis: ['Follow-up shots much faster than about 0.3 seconds usually mean you fired to a rhythm without seeing the sights return.', 'Control the pace: shoot each shot on its own sight picture.'],
      },
      {
        id: 'over-confirmed', label: 'Over-confirmed',
        tryThis: ['Follow-up shots of about 0.6 seconds or more usually mean you sat on the sight picture.', 'When the sights come back, shoot. Waiting longer does not help.'],
      },
      {
        // Level 3 page (p. 150)
        id: 'grip-finger', label: 'Grip pressure or finger placement off',
        tryThis: ['Hits that drift a little to one side can often be fixed with small changes to your grip pressure and where your trigger finger sits.', 'Experiment to find what works best.'],
      },
    ],
  },
  // pp. 91-93 (cues, corrections and tips). "Pushed the gun" and "Too little support-hand pressure" as on Practical Accuracy.
  'skill-doubles': {
    timed: 'Slowest split (seconds, optional)',
    targets: [{ rounds: 8 }],
    unexplained: ['Treat this as a grip exercise first: focus on your hands, not on how the sight picture looks.', 'Watch how the sights move in recoil, and compare where the hits went with how your hands felt.'],
    faults: [
      {
        id: 'pushed', label: 'Pushed the gun',
        tryThis: ['Hits low and left (low and right for a left-handed shooter) almost always mean the firing hand moved the gun as you fired.', 'Pay close attention to how the gun feels in your hands. Once you feel the push, it becomes much easier to stop.'],
      },
      {
        id: 'support', label: 'Too little support-hand pressure',
        tryThis: ['High hits usually come from too little support-hand pressure: grip harder with the support hand.'],
      },
      {
        id: 'grip-changed', label: 'Changed grip while shooting',
        tryThis: ['Hits strung from low left to high right usually mean your grip changed as you fired: you pushed on the gun and let the support-hand pressure go.', 'Set your grip before the signal and hold it the same through all four pairs.'],
      },
      {
        id: 'freeze', label: 'Trigger freeze',
        tryThis: ['If the trigger would not reset for the second shot (one split far slower than the rest), your firing hand is usually too tense.', 'Isolate the trigger finger, and make sure the other fingers of your firing hand are not curling.'],
      },
    ],
  },
  // p. 131 (cues and corrections). No target, so no tap target and no time.
  'skill-sight-tracking': {
    unexplained: ['Pay attention to your hands, and notice how the sights move differently as you change your hand pressure.'],
    faults: [
      {
        id: 'unseen', label: 'Did not see the sights move',
        tryThis: ['Keep your eyes open. If you are not sure what you just saw, you did not see enough.', 'The gun tells a story as it moves in recoil; keep your eyes open to follow it.'],
      },
    ],
  },
  // pp. 85-86 (cues and corrections). "Pushed the gun" as on Practical Accuracy and Doubles.
  'skill-trigger-control-speed': {
    timed: 'Time (seconds, optional)',
    targets: [{ rounds: 1 }],
    unexplained: ['Pay attention to your hands: tension or movement in them tells you why the shot missed where you aimed.'],
    faults: [
      {
        id: 'pushed', label: 'Pushed the gun',
        tryThis: ['Shots pressed low and left (low and right for a left-handed shooter) are the most common miss: hold your hand still.', 'Isolate your trigger finger. Putting more attention on the sights will not help.'],
      },
      {
        id: 'tense', label: 'Tense firing hand',
        tryThis: ['If your firing hand tenses up as you fire, the shot will not land exactly where you aimed. Keep the hand still and move only the trigger finger.'],
      },
      {
        id: 'sympathetic', label: 'Other fingers moved',
        tryThis: ['Other fingers moving along with the trigger finger (sympathetic movement) push the shot off where you aimed.', 'Isolate the trigger finger: only it should move.'],
      },
    ],
  },
  // p. 165-166 (cues and corrections). "Overswing" as on Transition Exit / Entry, "Not target focused" as on every Skill.
  'skill-wide-transitions': {
    timed: 'Transition time (seconds, optional)',
    unexplained: ['Fast then slow: drive the gun hard from one array to the other and slow it down at the end of the transition, so it stops perfectly still and correctly aimed.'],
    faults: [
      {
        id: 'overswing', label: 'Overswing',
        tryThis: ['Hits that pattern in the direction of the transition usually mean you overdrove the gun.', 'Start braking during the transition, before the gun gets to the target. Relaxing your shoulders helps you not slam the gun into position.'],
      },
      {
        id: 'sight', label: 'Not target focused',
        tryThis: ['You may be watching the sight the whole way through the transition.', 'Actively move your attention off the sight and into the center of the next target you intend to shoot.'],
      },
    ],
  },
  // p. 115 (cue and correction), and the Level 3 pages 183-184 (sequencing cue, distraction correction). Rounds vary with the scenario, so no tap target.
  'skill-moving-targets': {
    timed: 'Time (seconds, optional)',
    unexplained: ['Track the target: keep your vision and attention on the spot you want to hit, and the gun will follow it.', 'Plan your engagement sequence to keep waiting to a minimum: usually activate the mover, shoot some other targets, then engage the mover. Try different orders to learn sequencing.'],
    faults: [
      {
        id: 'spot', label: 'Did not track the spot',
        tryThis: ['Keep your vision on the exact spot on the target you want to hit. Your gun tracks that spot as long as your vision and attention stay there.'],
      },
      {
        id: 'swinger-low', label: 'Eyes drifted low on a swinger',
        tryThis: ['Swingers are very often hit low: the low part moves slower and pulls your eyes to it.', 'You hit where you look, so lock your vision on the part of the target you want to hit.'],
      },
      { // Level 3 page (p. 184)
        id: 'order', label: 'Left the planned order',
        tryThis: ['A mover seen out of the corner of your eye can pull your vision off the target you are shooting. It happens at matches too.', 'Stick to the order you planned, whatever you see while you shoot the sequence.'],
      },
    ],
  },
  // pp. 81-83 (cue, corrections and tips). "Pushed the gun" as on Practical Accuracy, Doubles and Trigger Control at Speed.
  'skill-group-shooting': {
    targets: [{ rounds: 5 }],
    unexplained: ['Focus on the feel of your firing hand rather than on how the sights look; it usually gives better groups.', 'A small group in the wrong spot may mean your sights need adjusting. If you are not sure whether it is you or the sights, have a friend shoot your gun to confirm the zero.'],
    faults: [
      {
        id: 'pushed', label: 'Pushed the gun',
        tryThis: ['Hits low and left (low and right for a left-handed shooter) are the classic sign of pushing down into the recoil you expect.', 'Hold your firing hand still while you press the trigger straight.'],
      },
      {
        id: 'all-at-once', label: 'Pressed all at once',
        tryThis: ['Pressing the whole trigger the moment the sights look right often moves them off the target. It usually comes with pushing down into the recoil.', 'Press slowly and continually until the shot breaks, adding pressure in one smooth motion. Accept a little wobble in the sight picture.'],
      },
    ],
  },
  // pp. 95-96 (cue, correction and tips). "Pushed the gun" and "Rushed the shots" as on the other Skills.
  'skill-single-handed': {
    variants: [{ name: 'Strong hand', timed: 'Time (seconds, optional)' }, { name: 'Weak hand', timed: 'Time (seconds, optional)' }],
    unexplained: ['Pay attention to your firing hand all through the drill.', 'Do lots of one-handed dry-fire repetitions, above all with a dot sight: your weak hand needs its own index to bring the sight exactly where it must be.'],
    faults: [
      {
        id: 'pushed', label: 'Pushed the gun',
        tryThis: ['Shots low and left with the right hand (low and right with the left hand) are very common, especially as you speed up: you are pushing down on the gun as you press the trigger.', 'This is the main mistake to get rid of. Pay attention to your firing hand all through the drill.'],
      },
      {
        id: 'rushed', label: 'Rushed the shots',
        tryThis: ['Aiming with one hand feels slow. Keep the discipline to aim and press the trigger properly, however long it feels like it is taking.'],
      },
      {
        id: 'tilted', label: 'Tilted the gun',
        // the second line from the Level 3 tips (p. 158), which allow a cant
        tryThis: ['Hold the gun upright when you can. Tilting it sideways (canting) shifts where the shots land, especially at longer distances.', 'Some shooters tilt the gun on purpose so the sight lines up with their dominant eye. That is fine; just learn where it hits at distance.'],
      },
    ],
  },
  // pp. 125-127 (cue, correction and tips). The drill builds no technique; its only mistake is not using the chosen confirmation.
  'skill-confirmation': {
    variants: [1, 2, 3].map((n) => ({ name: `Confirmation ${n}`, timed: 'Time (seconds, optional)', targets: [{ rounds: 1 }] })),
    unexplained: ['This drill builds no technique: compare the times and the hits of each level. Higher levels take longer, but the hits are much cleaner.'],
    faults: [
      {
        id: 'wrong-level', label: 'Did not use the intended confirmation',
        tryThis: ['Your only job is to fire every shot with the confirmation you chose. Enforce it strictly: you are collecting honest data, not chasing a good hit.'],
      },
    ],
  },
};
