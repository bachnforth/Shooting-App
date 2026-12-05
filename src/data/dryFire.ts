// Dry-fire homework for range plans (user, 2026-11-30): after a range day the coaching picks the drills below that match what the
// day's results showed, to practise at home before the next live-fire session. Written in our own words from common practice
// (trigger, grip, vision, draw, reload and transition work); none is quoted from a book.

// What a finding points at; each dry-fire drill lists the focuses it trains.
export type CoachFocus =
  | 'trigger' | 'anticipation' | 'grip' | 'sights' | 'calling' | 'draw' | 'reload' | 'transitions' | 'tension' | 'precision'
  | 'consistency' | 'cold' | 'movement';

export type DryFireDrill = {
  id: string;
  name: string;
  focus: CoachFocus[];
  // one line: what it fixes
  why: string;
  steps: string[];
  // how much, how often
  dose: string;
};

export const dryFireSafety = 'Dry-fire safety: unload the gun and every magazine, put all live ammunition in another room, check the chamber twice, and aim only at a safe backstop. When you stop, say "done", and do not reload until the session is over.';

export const dryFireDrills: DryFireDrill[] = [
  {
    id: 'wall-press', name: 'Wall presses', focus: ['trigger'],
    why: 'Teaches a straight-back press that does not move the sights.',
    steps: ['Aim at a small mark on a blank wall, about 3 steps away.', 'Press the trigger slowly while watching the front sight or dot. It must not move when the hammer or striker falls.', 'Once 5 in a row stay still, press at normal speed, then fast. Slow down again as soon as the sights move.'],
    dose: '3 sets of 10 presses, 5 days a week.',
  },
  {
    id: 'still-sights', name: 'Still-sight presses', focus: ['anticipation', 'trigger'],
    why: 'Removes the push or flinch before the shot by making the press boring and predictable.',
    steps: ['Get a perfect sight picture on a small mark.', 'Press and watch for any dip or push in the sights at the click. Call it out loud: "still" or "dipped".', 'Add speed only while every rep is "still". Finish each set with 5 slow, perfect presses.'],
    dose: '2 sets of 20 presses, every dry-fire session for 2 weeks.',
  },
  {
    id: 'grip-check', name: 'Grip-and-press checks', focus: ['grip', 'tension'],
    why: 'Builds the same grip every time, with the support hand doing most of the work.',
    steps: ['Take your grip from the holster or the low ready, then freeze and check it: high on the backstrap, thumbs forward, support hand filling the gap.', 'Squeeze mostly with the support hand; keep the firing hand firm but loose enough for the trigger finger to move on its own.', 'Press once without the sights moving, then let go and take the grip again.'],
    dose: '20 grips with a press each, 5 days a week.',
  },
  {
    id: 'sight-confirm', name: 'Sight-confirmation reps', focus: ['sights', 'precision'],
    why: 'Trains you to see the sights or dot settled on the spot before you press.',
    steps: ['Raise the gun to a small mark, eyes on the exact spot.', 'Wait until the sights or dot are settled where you want the hit, then press.', 'At the click, say where the sights were. If you cannot say, the press came too early.'],
    dose: '3 sets of 10, mixing a close mark and a small far mark.',
  },
  {
    id: 'call-shots', name: 'Calling every shot', focus: ['calling', 'precision'],
    why: 'Matches your speed to what you can see, so hits stop scattering.',
    steps: ['Do sets of 2 presses on one mark, gun reset between presses.', 'After each click, say where the sights were ("A", "low left", "high").', 'Do one slow set, then one fast set; the fast set is only fast enough that you can still call each press.'],
    dose: '4 sets of 10, alternating slow and fast.',
  },
  {
    id: 'draw-par', name: 'Draw to first shot on a par time', focus: ['draw', 'cold'],
    why: 'Makes the draw fast and repeatable, including the very first rep of the day.',
    steps: ['Set a shot timer\'s par time about half a second slower than your current draw.', 'On the beep, draw to a full grip and a clear sight picture, and press before the second beep.', 'After 3 clean reps in a row, take 0.1 s off the par. If the sight picture gets sloppy, add it back.'],
    dose: '20 draws, 5 days a week. Make the first draw of every session your best one.',
  },
  {
    id: 'reload-par', name: 'Reload reps', focus: ['reload'],
    why: 'Smooth, fast reloads with the eyes staying on the target.',
    steps: ['Start with the gun up on target and an empty magazine in the gun; spare (empty) magazines on the belt.', 'Drop the magazine, seat a spare, and get the sights back on the target.', 'Work with a par time; keep the gun high and the eyes on the target, not on the reload.'],
    dose: '3 sets of 10 reloads, 3 days a week.',
  },
  {
    id: 'spot-to-spot', name: 'Spot-to-spot transitions', focus: ['transitions', 'sights'],
    why: 'The eyes lead and the gun stops exactly on the spot, without over- or under-swinging.',
    steps: ['Put 3 small marks on a wall, an arm\'s length apart.', 'Press on the first mark, move your eyes to the exact centre of the next one, and let the gun follow and stop there.', 'Press only when the sights have stopped where you are looking. Change the order and the spacing every set.'],
    dose: '5 sets of 6 transitions.',
  },
  {
    id: 'relaxed-press', name: 'Relaxed shoulders', focus: ['tension', 'transitions'],
    why: 'Tension in the shoulders makes the gun overswing and the sights shake.',
    steps: ['Before each rep breathe out and let your shoulders drop.', 'Run spot-to-spot transitions or presses at a normal pace, checking your shoulders between reps.', 'If they creep up, slow down until they stay relaxed.'],
    dose: '10 minutes, added to the start of every dry-fire session.',
  },
  {
    id: 'short-sets', name: 'Short, focused sets', focus: ['consistency'],
    why: 'Keeps quality the same from the first rep to the last, so results do not fade over a session.',
    steps: ['Pick one skill per set (draw, reload or transitions).', 'Do 10 reps with full focus, then rest a minute.', 'Stop the session as soon as quality drops; three good sets beat ten sloppy ones.'],
    dose: '15 minutes total, 5 days a week.',
  },
  {
    id: 'entries-exits', name: 'Position entries and exits', focus: ['movement'],
    why: 'Faster stage movement: leave a position aggressively and arrive ready to shoot.',
    steps: ['Mark two positions a few steps apart, each with a mark on the wall.', 'Press on the first mark, move to the second, and have the sights on its mark as your feet settle.', 'Count steps and cut any extra; keep the gun up on short moves.'],
    dose: '3 sets of 6 moves, 3 days a week.',
  },
];
