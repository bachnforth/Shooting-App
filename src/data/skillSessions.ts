// Skills (user, 2026-11-27): fundamentals drills are logged as a session of several reps. Each rep is either clean or marked with the
// mistakes the shooter saw; the app counts them and shows the book's correction for the most common one. The mistakes and coaching are
// written in our own words from Practical Shooting Training (Stoeger & Park); page photos in assets/resources/Practical Shooting Training/.

export type SkillFault = {
  id: string;
  label: string;
  // only offered for these variants (e.g. Exit or Entry); every variant when left out
  variants?: string[];
  // what the book says to do about it
  tryThis: string[];
};

export type SkillSessionConfig = {
  // rep types the drill alternates between; `timed` asks for an optional time with that label
  variants?: Array<{ name: string; timed?: string }>;
  faults: SkillFault[];
};

export const skillSessionConfigs: Record<string, SkillSessionConfig> = {
  // pp. 103-104 (cues and corrections); "Shot dragged" from the transition corrections on p. 98
  'skill-transition-entry-exit': {
    variants: [{ name: 'Exit' }, { name: 'Entry', timed: 'Signal to shot (seconds, optional)' }],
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
        id: 'early', label: 'Shot before arriving', variants: ['Entry'],
        tryThis: ['Let the gun arrive where you are looking and get a good sight picture before you press.', 'Pressing early drags the hit onto the target, anywhere from between the targets to just outside the A zone.'],
      },
      {
        id: 'sight', label: 'Eyes on the sight',
        tryThis: ['Focus on the target while you transition, never the sight: get your vision out to the target.', 'A very bright fiber or dot makes this hard; turn it down.'],
      },
      {
        id: 'tense', label: 'Tense shoulders',
        tryThis: ['Relax your back and shoulders as much as you can; it makes the transitions more exact.'],
      },
    ],
  },
};
