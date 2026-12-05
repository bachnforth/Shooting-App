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
};
