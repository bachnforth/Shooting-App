import { hitGoalDistances } from './hitGoals';
import { Drill } from '../types';

const source = 'Practical Shooting Training (Ben Stoeger & Joel Park)';

const catalog: Drill[] = [
  {
    id: 'skill-transition-entry-exit', name: 'Transition Exit / Entry', category: 'Speed', skillArea: 'Transitions',
    description: 'Break the target transition into its two basic parts: leaving one target and arriving on the next.',
    courseOfFire: `String 1 - Exit:
1. Start with the handgun aimed at one target, eyes on that target.
2. On the signal, fire 1 round at that target.
3. Move the gun to the other target and get an appropriate sight picture. Do not fire.

String 2 - Entry:
1. Start with the handgun aimed at one target, eyes on that target.
2. On the signal, move the gun to the other target.
3. Get an appropriate sight picture and fire 1 round.`,
    distanceYards: 10, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    // a full magazine, one rep's rounds in the note: the reps are repeated, so one rep's count read as the whole loadout (user, 2026-12-22,
    // on the Measurement Drill: the 2 rounds "seems like it would contradict #4 under the COF"; "Yes, apply it to all four")
    loadout: [
      { magazines: [{ label: 'Magazine', rounds: 'Full' }], note: '1 round per rep.', perRep: 1 },
      { magazines: [{ label: 'Magazine', rounds: 'Full' }], note: '1 round per rep.', perRep: 1 },
    ],
  },
  {
    // Moved from Drills (hit factor) to Skills as a session (user, 2026-11-30); text from pp. 109-110
    id: 'skill-distance-changeup', name: 'Distance Changeup', category: 'Accuracy', skillArea: 'Accuracy',
    description: 'Get used to "changing gears" between different target types.',
    courseOfFire: `String 1:
1. Start with the handgun holstered.
2. On the signal, draw and fire 2 rounds at each target.
3. Change the target order between reps: left to right, right to left, near to far, or far to near.`,
    distanceYards: 15, rounds: 6, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 6 }] }],
  },
  {
    // Rebuilt as a session from pp. 115-116 (2026-12-06); Level 3 goal from p. 183
    id: 'skill-moving-targets', name: 'Moving Targets', category: 'Accuracy', skillArea: 'Vision',
    // class labels left out, as on Practical Accuracy and Doubles (house rule: class goals stay out of Skills descriptions); the sequencing goal is p. 183's
    description: 'Learn to shoot moving targets, and to sequence them so you spend as little time as possible waiting on them.',
    // A fixed setup scored by hit factor since 2026-12-24, copied from Go / Stop below: the book's sample targets (pp. 115, 183 and 277), our
    // distances, round counts and start; the order is chosen first, as on Target Transitions; the book's Drill Progress Tracker (p. 184)
    // records Drill Time and Hit Factor.
    courseOfFire: `String 1:
1. Choose an order for the targets, the same for every rep of the session.
2. Start standing with the handgun holstered.
3. On the signal, draw and shoot the targets in that order. Fire 2 rounds each at the paper target and the mover, and knock down the popper.

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 10, rounds: 5, scoring: 'Hit Factor', builtIn: true, collection: 'Skill Builder', source,
    // the pages' own list (pp. 115, 183 and 277): "Utilize swingers, drop turners, max traps, windmills, or any other activated target type
    // you want to use."
    moverChoices: ['Swinger', 'Drop turner', 'Max trap', 'Windmill', 'Other mover'],
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  {
    // Rebuilt as a session from pp. 85-86 (2026-12-06)
    id: 'skill-trigger-control-speed', name: 'Trigger Control at Speed', category: 'Speed', skillArea: 'Trigger Control',
    // no Target: line; the description says to move back (app review R3, user 2026-12-12: "Instead of the target line, just include a blurb in the description that as proficiency increases at closer ranges the shooter should continue to increase range")
    description: 'Train how to break shots aggressively without disrupting your sight picture. Start at 7 yards, and move back as you become proficient at closer ranges, out to 25 yards.',
    courseOfFire: `String 1:
1. Start with the gun mounted and a perfect sight picture on the target, your trigger finger just off the trigger.
2. On the signal, fire 1 round in under 0.25 seconds.`,
    distanceYards: 0, rounds: 1, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    // "any desired distance" (p. 85): picked from the same choices, with the same hit goal for each, measured over the session's
    // reps (one shot each; user, 2026-12-08: "Did you include trigger control at speed for the distance drop downs and the group sizes?")
    distanceChoices: hitGoalDistances,
    // a full magazine, one rep's rounds in the note: the reps are repeated, so one rep's count read as the whole loadout (user, 2026-12-22,
    // on the Measurement Drill: the 2 rounds "seems like it would contradict #4 under the COF"; "Yes, apply it to all four")
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }], note: '1 round per rep.', perRep: 1 }],
  },
  {
    // New from pp. 81-83 (2026-12-06); the move-back sentence as on the other distance-choice Skills (app review S2, user 2026-12-12)
    id: 'skill-group-shooting', name: 'Group Shooting', category: 'Accuracy', skillArea: 'Accuracy',
    // the book's class goals (all A's at 25 yards; a head box for Master and Grandmaster, pp. 81, 143) left out, as on Practical Accuracy and Doubles: the set-up page shows each distance's goal
    description: 'Shoot A-zone hits with no time pressure. Start at 7 yards, and move back as you become proficient at closer ranges, out to 25 yards.',
    courseOfFire: `String 1:
1. With no time limit, fire a group of 5 rounds at the target.`,
    distanceYards: 25, rounds: 5, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    // shot at a distance you choose, with a hit goal for each (src/data/hitGoals.ts; user, 2026-12-08)
    distanceChoices: hitGoalDistances,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 5 }], note: 'As many rounds as you like; a group of at least 5 is a good test of consistency.' }],
  },
  {
    // New from pp. 95-96 (2026-12-06); Trigger Control is our reading (its main mistake is pushing down as the trigger is pressed)
    id: 'skill-single-handed', name: 'Single-handed Shooting', category: 'Accuracy', skillArea: 'Trigger Control',
    // class label left out (house rule: class goals stay out of Skills descriptions); the reactive-shooting goal is p. 157's
    description: 'Make your shots with only one hand on the gun. Train both your strong (dominant) hand and your weak (non-dominant) hand, and shoot exactly at the pace of your sights (reactive shooting).',
    courseOfFire: `String 1 - Strong hand:
1. Start with the handgun holstered.
2. On the signal, draw and engage the targets with your strong hand only.

String 2 - Weak hand:
1. Start with the handgun holstered.
2. On the signal, draw, move the gun to your weak hand and engage the targets with that hand only.`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [
      { magazines: [{ label: 'Magazine', rounds: 'Full' }], note: 'Round count varies with your targets.' },
      { magazines: [{ label: 'Magazine', rounds: 'Full' }], note: 'Round count varies with your targets.' },
    ],
  },
  {
    // Rebuilt as a session from pp. 87-89 (2026-12-06); the goal was wrongly "under 3 seconds" (the book: under four seconds).
    // "Push ... to the point of failure": the user's addition (2026-12-08), in line with the book (p. 151: always ask whether you could
    // have shot sooner; p. 164: push yourself faster until mistakes show, then correct them)
    id: 'skill-practical-accuracy', name: 'Practical Accuracy', category: 'Accuracy', skillArea: 'Accuracy',
    // the book's class times and 15-yard goal left out (user, 2026-12-10: "Yes", to dropping them; the class levels are only the book's
    // progression targets, and the New session page shows each distance's goal)
    // no Target: line; the description says to move back (app review R3, user 2026-12-12: "Instead of the target line, just include a blurb in the description that as proficiency increases at closer ranges the shooter should continue to increase range")
    description: 'Shoot with acceptable accuracy at a practical pace, and learn to grip the gun properly. Push the pace to the point of failure, so you can see where your shooting fundamentals break down. Start at 7 yards, and move back as you become proficient at closer ranges, out to 25 yards.',
    courseOfFire: `String 1:
1. Start with the handgun holstered.
2. On the signal, draw and fire 6 rounds at the center of the A\u00A0zone.
3. Fire each follow-up shot as soon as the sights recover. There is no time limit.`,
    distanceYards: 15, rounds: 6, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    // shot at a distance you choose, with a hit goal for each (src/data/hitGoals.ts; user, 2026-12-08)
    distanceChoices: hitGoalDistances,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 6 }] }],
  },
  {
    // New from pp. 91-93 (2026-12-06); Recoil Control (user, 2026-12-05: "Doubles and Bill Drills are perfect for training recoil control").
    // The push-to-failure sentence: the user's addition (2026-12-08), as on Practical Accuracy
    id: 'skill-doubles', name: 'Doubles', category: 'Speed', skillArea: 'Recoil Control',
    // the book's B class and Master/Grandmaster goals left out, as on Practical Accuracy (user, 2026-12-11: "Yes"); the split goal moved
    // to the New session page (skillSessions.ts, timeGoal)
    // no Target: line; the description says to move back (app review R3, user 2026-12-12: "Instead of the target line, just include a blurb in the description that as proficiency increases at closer ranges the shooter should continue to increase range")
    description: 'Refine your grip and marksmanship, and learn predictive shooting. Push the pace to the point of failure, so you can see where your shooting fundamentals break down. Start at 7 yards, and move back as you become proficient at closer ranges, out to 25 yards.',
    courseOfFire: `String 1:
1. On the signal, fire 4 pairs at the target, each pair as fast as you can press the trigger.
2. Let the gun settle completely from recoil before each new pair.
3. Relax your trigger finger between pairs.`,
    distanceYards: 7, rounds: 8, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    // shot at a distance you choose, with a hit goal for each (src/data/hitGoals.ts; user, 2026-12-08)
    distanceChoices: hitGoalDistances,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 8 }] }],
  },
  {
    // New from p. 131 (2026-12-06); Recoil Control is our reading (the book: watch the sights, test how the grip changes their movement)
    id: 'skill-sight-tracking', name: 'Sight Tracking', category: 'Accuracy', skillArea: 'Recoil Control',
    description: 'Learn to watch your sights, and test how your grip changes the way they move.',
    courseOfFire: `String 1:
1. Point the handgun at a backstop, with no target or aim point.
2. Fire, watching the sights closely.
3. Assess how the sights moved.`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  {
    // New from pp. 125-127 (2026-12-06); Vision is our reading (it compares aiming schemes: how much you confirm with your eyes)
    id: 'skill-confirmation', name: 'Confirmation Drill', category: 'Accuracy', skillArea: 'Vision',
    description: 'Learn how different levels of confirmation (aiming schemes) change your time and your hits.',
    courseOfFire: `String 1 - Confirmation 1:
1. Start with a two-handed grip on the gun, aimed at the bottom of T1's stand.
2. On the signal, fire 1 round at the very center of T1's A\u00A0zone by feel only: when your arms feel pointed at the right place, shoot. No visual confirmation.

String 2 - Confirmation 2:
1. Start with a two-handed grip on the gun, aimed at the bottom of T2's stand.
2. On the signal, fire 1 round at the very center of T2's A\u00A0zone as soon as you see the color of your dot or front sight cross that spot.

String 3 - Confirmation 3:
1. Start with a two-handed grip on the gun, aimed at the bottom of T3's stand.
2. On the signal, fire 1 round at the very center of T3's A\u00A0zone once your dot is stopped and steady there (a dot, not a streak), or with iron sights, once the front sight is stopped in the rear notch.`,
    distanceYards: 5, rounds: 1, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    // a full magazine, one rep's rounds in the note: the reps are repeated, so one rep's count read as the whole loadout (user, 2026-12-22,
    // on the Measurement Drill: the 2 rounds "seems like it would contradict #4 under the COF"; "Yes, apply it to all four")
    loadout: [
      { magazines: [{ label: 'Magazine', rounds: 'Full' }], note: '1 round per rep.', perRep: 1 },
      { magazines: [{ label: 'Magazine', rounds: 'Full' }], note: '1 round per rep.', perRep: 1 },
      { magazines: [{ label: 'Magazine', rounds: 'Full' }], note: '1 round per rep.', perRep: 1 },
    ],
  },
  {
    // Rebuilt from p. 165 (2026-12-06; Level 3 pages, the first pages on file for this drill)
    id: 'skill-wide-transitions', name: 'Wide Transitions', category: 'Speed', skillArea: 'Transitions',
    description: 'Learn proper wide transition technique.',
    courseOfFire: `String 1:
1. On the signal, engage all the targets in both arrays.
2. Pay particular attention to the transition time between the two arrays.`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }], note: 'Round count varies with your targets.' }],
  },
  {
    // Rebuilt as a session from pp. 189-191 (2026-12-06; Level 3 pages, the first pages on file for this drill)
    id: 'skill-unmounted-movement', name: 'Unmounted Movement', category: 'Movement', skillArea: 'Movement',
    description: 'Learn proper technique to move into and out of shooting positions. The positions are far enough apart that it makes sense to take the gun down completely and run aggressively.',
    // A fixed setup scored by hit factor since 2026-12-16 (user: "we need to provide a specific setup for the user"; "make sure we're
    // providing a specific range setup for each variation"): the book's sample targets (p. 189), our distances and round counts; the
    // book's Drill Progress Tracker (p. 191) records Drill Time and Hit Factor.
    courseOfFire: `String 1:
1. Start standing at position 1 with the handgun holstered.
2. On the signal, draw and fire 2 rounds at each of position 1's targets.
3. Move to position 2, fire 2 rounds at each of its paper targets, then knock down the popper (or hit its paper stand-in once).

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 10, rounds: 9, scoring: 'Hit Factor', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  {
    // Rebuilt as a session from pp. 193-194 (2026-12-06; Level 3 pages, the first pages on file for this drill)
    id: 'skill-mounted-movement', name: 'Mounted Movement', category: 'Movement', skillArea: 'Movement',
    // p. 193's purpose, in its own words
    description: 'Perform short movements with the gun mounted and ready to fire. Shoot as the sights dictate.',
    // A fixed setup scored by hit factor since 2026-12-24, copied from Unmounted Movement above: the book's sample targets (pp. 193 and
    // 287), our distances, round counts and start; the book's Drill Progress Tracker (p. 194) records Drill Time and Hit Factor.
    courseOfFire: `String 1:
1. Start standing at position 1 with the handgun holstered.
2. On the signal, draw and fire 2 rounds at each of position 1's targets.
3. Keep the gun up as you move to position 2. Fire 2 rounds at each of its paper targets and knock down the popper (or hit its paper stand-in once).

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 10, rounds: 9, scoring: 'Hit Factor', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  {
    // Rebuilt as a session from pp. 195-196 (2026-12-06; Level 3 pages, the first pages on file for this drill)
    id: 'skill-hitting-the-spot', name: 'Hitting the Spot', category: 'Movement', skillArea: 'Stage Skills',
    // p. 195's purpose, in its own words
    description: 'Learn to navigate with precision through complicated target/positioning sequences.',
    // A fixed setup scored by hit factor since 2026-12-24, copied from Mounted Movement above: the book's sample targets and order (pp. 195
    // and 291), our distances, opening, round counts and start; the book's Drill Progress Tracker (p. 196) records Drill Time and Hit Factor.
    courseOfFire: `String 1:
1. Start standing at position 1 with the handgun holstered.
2. On the signal, draw and fire 2 rounds at position 1's target.
3. Move to position 2, behind the fault line. Fire 2 rounds at each of its paper targets and knock down the popper (or hit its paper stand-in once), every shot through the opening.
4. Move back to position 1 and fire 2 more rounds at its target.

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 10, rounds: 11, scoring: 'Hit Factor', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  {
    // Rebuilt as a session from pp. 197-198 (2026-12-06; Level 3 pages, the first pages on file for this drill)
    id: 'skill-shooting-on-move', name: 'Shooting on the Move', category: 'Movement', skillArea: 'Movement',
    // p. 197's purpose ("Ability to shoot accurately while you move from one location to another")
    description: 'Learn to shoot accurately while you move from one location to another.',
    // A fixed setup scored by hit factor since 2026-12-24, copied from Mounted Movement above: the book's sample targets, positions about 10
    // yards apart and instructions (pp. 197 and 295), our distances, round counts and start; p. 296 says to compare runs by hit factor.
    courseOfFire: `String 1:
1. Start standing at position 1 with the handgun holstered.
2. On the signal, draw and fire 2 rounds at position 1's target.
3. Start moving to position 2. Fire 2 rounds at each target in the "free fire zone" as effectively as possible while you move.
4. Fire 2 rounds at position 2's target from position 2 when you arrive.

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 10, rounds: 10, scoring: 'Hit Factor', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  {
    // Rebuilt as a session from pp. 205-207 (2026-12-06; Level 3 pages, the first pages on file for this drill)
    id: 'skill-go-stop', name: 'Go / Stop', category: 'Movement', skillArea: 'Movement',
    // the purposes of pp. 205 and 307 in one line, the end in the user's words (2026-12-24: 'The description is a little clunky. Maybe just
    // say "..and try to eliminate "false" or extra steps.'); "Developed by Hwansik Kim" removed (user, 2026-12-15)
    description: 'Ingrain the ability to stay low and ready to move, and try to eliminate "false" or extra steps.',
    // A fixed setup scored by hit factor since 2026-12-24, copied from Shooting on the Move above: the book's four positions, sample
    // targets and order (pp. 205 and 307), our distances, round counts and start; the book's Drill Progress Tracker (p. 207) records Drill
    // Time and Hit Factor.
    courseOfFire: `String 1:
1. Start standing at position 1 with the handgun holstered.
2. On the signal, draw and fire 2 rounds at position 1's target.
3. Move to position 2 and fire 2 rounds at its target, then move back to position 1 and fire 2 rounds at its target.
4. Continue the same way with positions 3 and 4, finishing after returning to position 1. The full order is 1,\u00A02,\u00A01,\u00A03,\u00A01,\u00A04,\u00A01.

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 10, rounds: 14, scoring: 'Hit Factor', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  {
    // New from pp. 303-305 (Level 4, 2026-12-14; first seen at Level 4, user picked it to draft: "Soft Stops")
    id: 'skill-soft-stops', name: 'Soft Stops', category: 'Movement', skillArea: 'Movement',
    // p. 303's purpose, in its own words
    description: 'Learn to come into a shooting position, engage targets, and then leave without fully stopping.',
    // A fixed setup scored by hit factor since 2026-12-25, copied from Shooting on the Move above: the book's three positions, sample
    // targets and instructions (p. 303), our distances, round counts and start; the book's Drill Progress Tracker (p. 305) records Drill
    // Time and Hit Factor.
    courseOfFire: `String 1:
1. Start standing at position 1 with the handgun holstered.
2. On the signal, draw and fire 2 rounds at position 1's target.
3. Move to position 2 and fire 2 rounds at each of its targets. Attempt to slow your movement down so you can get good hits, but your center of gravity never quite stops moving.
4. Move to position 3 and fire 2 rounds at each of its targets.

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 10, rounds: 10, scoring: 'Hit Factor', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  {
    // Brought back as a session from pp. 101-102 (Level 2) and 167-168 (Level 3, the same text) (user, 2026-12-06)
    id: 'skill-spot-to-spot', name: 'Spot to Spot Transitions', category: 'Dry Fire', skillArea: 'Vision',
    description: 'Accurate and precise transitions: move your eyes to the exact spot you want to hit on each target.',
    // The book's eyes-only drill (p. 101) done with the gun, as its Evolution says: "After you master the sequence, work in dry gun
    // movement from spot to spot" (user, 2026-12-14: "Doing this without a gun is not something a user would do at the range. Remove
    // the eyes on tile"); the Evolution's "apply the correct aiming scheme" left out (no hits to judge it)
    courseOfFire: `String 1:
1. Move the gun from spot to spot, leading with your eyes to exactly where you want the rounds to go on each target, in sequence. Do not fire.`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [], note: 'No rounds: the gun is unloaded.' }],
  },
  {
    // Brought back as a session from pp. 215-216 (Special Drills; the undated pages hold the same text) (user, 2026-12-06)
    id: 'skill-measurement-drill', name: 'Measurement Drill', category: 'Accuracy', skillArea: 'Recoil Control',
    description: 'Learn how much energy it takes to return your pistol to the point of aim after a shot. Five yards is a good distance.', // "Developed by Hwansik Kim" removed (user, 2026-12-15)
    courseOfFire: `String 1 - Measure:
1. Grip the pistol properly.
2. Fire 1 carefully aimed shot at the very center of the A\u00A0zone.
3. Do not push the gun back down: fire a second shot where the gun recoiled to, without re-aiming.
4. The distance between the two hits shows how far the muzzle rises. Repeat until you have a good sense of it.

String 2 - Return:
1. Grip the pistol properly.
2. Fire 1 carefully aimed shot at the very center of the A\u00A0zone.
3. Return the muzzle to the original point of aim and fire a second shot.
4. Start slowly (1 or 2 seconds between shots) and build up until you are shooting as fast as you can pull the trigger.`,
    distanceYards: 5, rounds: 2, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    // a full magazine, one rep's rounds in the note: the reps are repeated, so one rep's count read as the whole loadout (user, 2026-12-22,
    // on the Measurement Drill: the 2 rounds "seems like it would contradict #4 under the COF"; "Yes, apply it to all four")
    loadout: [
      { magazines: [{ label: 'Magazine', rounds: 'Full' }], note: '2 rounds per rep.', perRep: 2 },
      { magazines: [{ label: 'Magazine', rounds: 'Full' }], note: '2 rounds per rep.', perRep: 2 },
    ],
  },
  {
    // Brought back as a session from pp. 185-186 (Level 3) (user, 2026-12-06)
    // Step 3's last sentence (user, 2026-12-14: "articulate that the bar hop should be one fluid movement"): from p. 185 ("blend" the
    // two shooting positions; shoot continuously, not shoot-move-shoot) and p. 186 (gun up and ready; feet on the correct side of the stick)
    id: 'skill-bar-hop', name: 'Bar Hop', category: 'Movement', skillArea: 'Movement',
    // second sentence (user, 2026-12-14: "add a blurb that encourages practicing bar hop in depth in addition to lateral movement"), in
    // line with the Evolution, p. 186 ("varying ... direction of movement"); placed in the description like the distance blurbs
    description: 'Disconnect the shooting from your lower body and movement. Practice moving in depth as well as laterally: lay the stick pointing downrange to step side to side, and across the range to step toward or away from the targets.',
    courseOfFire: `String 1:
1. Start in a proper shooting stance on one side of the stick.
2. On the signal, fire 2 rounds at each target.
3. Move to the other side of the stick and fire 2 more rounds at each target. Blend the two positions into one fluid run: keep the gun up and start shooting as soon as your feet are across, rather than shoot, move, then shoot.
4. Finish in a proper shooting stance, balanced and ready to move.`,
    distanceYards: 0, rounds: 8, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 8 }] }],
  },
  {
    // Brought back as a session from pp. 121-122 (Level 2) and 209-210 (Level 3) (user, 2026-12-06)
    id: 'skill-mock-stage', name: 'Mock Stage Training', category: 'Movement', skillArea: 'Stage Skills',
    description: 'Learn to smoothly navigate a stage.',
    courseOfFire: `String 1:
1. Decide which targets you shoot from each position, and in what order.
2. On the signal, shoot the stage to the best of your ability, accurate and disciplined, without needing to think about the next step.
3. After each run, change the position or target order for the next run.`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }], note: 'Round count varies with your stage.' }],
  },
  {
    // Built as a draft session from pp. 97-99 (Level 2) and 159-164 (Level 3) (user, 2026-12-06: build everything there is enough information for)
    id: 'skill-target-transitions', name: 'Target Transitions', category: 'Speed', skillArea: 'Transitions',
    // class label left out (house rule: class goals stay out of Skills descriptions); the aiming-scheme goal is p. 159's
    description: 'Move the gun smoothly and precisely from one target to the next, learn to change between reactive and predictive shooting, and use the best aiming scheme for each type of target.',
    courseOfFire: `String 1:
1. Choose an order for the targets.
2. On the signal, engage each target in that order.
3. Keep the same order for a few reps. Start at your practical match pace and go faster as you feel comfortable.
4. Restore the targets after you assess them; change the order for the next set if you wish.`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }], note: 'Round count varies with your targets.' }],
  },
  {
    // Built as a draft session from pp. 181-182 (Level 3) (user, 2026-12-06)
    id: 'skill-designated-target', name: 'Designated Target', category: 'Speed', skillArea: 'Transitions',
    description: 'Develop target transitions in a complex scenario.', // "Developed by Hwansik Kim" removed (user, 2026-12-15)
    courseOfFire: `String 1:
1. Designate one target for the set of runs.
2. On the signal, shoot the designated target, then another target.
3. Return to the designated target and shoot it again, then a target you have not shot yet. Continue until every target is shot.
4. Finish by shooting the designated target again. Reload as needed.
Example with five targets, T3 designated: 3 1 3 2 3, reload, 4 3 5 3.`,
    // two full magazines (user, 2026-12-15); the round count depends on the targets chosen, so none is printed (as on Rhythm Drill)
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine 1', rounds: 'Full' }, { label: 'Magazine 2', rounds: 'Full' }] }],
  },
  {
    // Built as a draft session from pp. 221-223 (Special Drills) (user, 2026-12-06)
    id: 'skill-rhythm-drill', name: 'Rhythm Drill', category: 'Speed', skillArea: 'Transitions',
    description: '"Flip the script" on target transitions: shoot to a set rhythm to better understand the technique. A training exercise only; never do this in a match.',
    courseOfFire: `String 1:
1. Choose a rhythm: every split and every transition takes the same time (for example .50 seconds). Start slowly.
2. On the signal, draw and shoot the targets to that rhythm, every shot evenly spaced, whatever you see.
3. Speed up the rhythm until you reach your breaking point, then back off a little: that is your training zone.`,
    distanceYards: 7, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  {
    // Built as a draft session from pp. 117-119 (Level 2), no longer set aside (user, 2026-12-06)
    id: 'skill-movement', name: 'Movement', category: 'Movement', skillArea: 'Movement',
    // p. 117's purpose, nearly in its own words ("a stage/scenario" is "a stage", and an "and" before the last part)
    description: 'Move around a stage while keeping the gun pointed in a safe direction. Move as aggressively as possible, set up ready to move again, and be ready to shoot when you arrive in position.',
    // A fixed setup scored by hit factor since 2026-12-25, copied from Unmounted Movement above: the book's five sample targets (p. 117), our
    // distances, round counts and start; the book's Drill Progress Tracker (p. 119) records Drill Time and Hit Factor.
    courseOfFire: `String 1:
1. Start standing at position 1 with the handgun holstered.
2. On the signal, draw and fire 2 rounds at each of position 1's targets.
3. Move to position 2 and fire 2 rounds at each of its targets.

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 10, rounds: 10, scoring: 'Hit Factor', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  // Special Challenges (pp. 225-226, Special Drills) as tiles, each a fixed setup scored by hit factor (user, 2026-12-16: "under
  // special challenges we could have a tile for table starts, seated starts, leaving positions, etc. we can probably leave single hand
  // shooting out, since that is already covered"; "make sure we're providing a specific range setup for each variation. Make the setup
  // appropriate for the specific skill/challenge being trained"). The book names off-body starts and awkward positions, draws the
  // barrel sample and gives the into-and-out example; every number is ours. Drawings: tools/setup-graphics/k_special_challenges.py.
  {
    id: 'skill-special-table-loaded', name: 'Table Start: Loaded Gun', category: 'Draw', skillArea: 'Stage Skills', group: 'Special Challenges',
    description: 'Pick a loaded handgun up off a table and get to the first shot quickly.',
    courseOfFire: `String 1:
1. Start standing at the position behind the table, hands relaxed at your sides. The handgun lies on the table, loaded with a round in the chamber, muzzle pointed downrange.
2. On the signal, pick up the handgun and fire 2 rounds at each target.

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 7, rounds: 6, scoring: 'Hit Factor', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  {
    id: 'skill-special-table-empty', name: 'Table Start: Empty Gun', category: 'Draw', skillArea: 'Stage Skills', group: 'Special Challenges',
    description: 'Pick an empty handgun and a magazine up off a table, load, and get to the first shot quickly.',
    courseOfFire: `String 1:
1. Start standing at the position behind the table, hands relaxed at your sides. The handgun lies on the table with no magazine, the chamber empty and the slide forward, muzzle pointed downrange. A loaded magazine lies beside it.
2. On the signal, pick up the handgun, load it and fire 2 rounds at each target.

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 7, rounds: 6, scoring: 'Hit Factor', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine (on the table)', rounds: 'Full' }] }],
  },
  {
    id: 'skill-special-seated', name: 'Seated Start', category: 'Draw', skillArea: 'Stage Skills', group: 'Special Challenges',
    description: 'Get up out of a chair, draw and get to the first shot quickly.',
    courseOfFire: `String 1:
1. Start seated in the chair with the handgun holstered, hands on your knees.
2. On the signal, stand up, draw and fire 2 rounds at each target.

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 7, rounds: 6, scoring: 'Hit Factor', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  {
    id: 'skill-special-box', name: 'Box Start', category: 'Draw', skillArea: 'Stage Skills', group: 'Special Challenges',
    description: 'Take a loaded handgun out of an open box and get to the first shot quickly.',
    courseOfFire: `String 1:
1. Start standing at the position behind the table, hands relaxed at your sides. The handgun lies in the open box on the table, loaded with a round in the chamber, muzzle pointed downrange.
2. On the signal, take the handgun out of the box and fire 2 rounds at each target.

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 7, rounds: 6, scoring: 'Hit Factor', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  {
    id: 'skill-special-barrel-lean', name: 'Barrel Lean', category: 'Accuracy', skillArea: 'Stage Skills', group: 'Special Challenges',
    description: 'Lean out past a barrel stack to shoot a target you cannot see from your position, then shoot a partial target.',
    courseOfFire: `String 1:
1. Start standing at position 1, handgun holstered.
2. On the signal, draw and, keeping both feet at position 1, lean out past the barrels and fire 2 rounds at position 1's target.
3. Move to position 2 and fire 2 rounds at each of its targets.

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 10, rounds: 6, scoring: 'Hit Factor', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  {
    id: 'skill-special-low-port', name: 'Low Port', category: 'Accuracy', skillArea: 'Stage Skills', group: 'Special Challenges',
    description: 'Get down and shoot through a low port from a kneeling position.',
    courseOfFire: `String 1:
1. Start standing at the position, handgun holstered.
2. On the signal, draw, kneel and fire 2 rounds at each target through the port.

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 10, rounds: 4, scoring: 'Hit Factor', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  {
    id: 'skill-special-in-out', name: 'Into and Out of Position', category: 'Movement', skillArea: 'Stage Skills', group: 'Special Challenges',
    description: 'Get into an awkward position and back out of it at speed, as you would in a match.',
    courseOfFire: `String 1:
1. Start standing at position 1, handgun holstered.
2. On the signal, draw and fire 2 rounds at position 1's target.
3. Move to position 2, kneel and fire 2 rounds at each of its targets through the port.
4. Move back to position 1 and fire 2 more rounds at its target.

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 10, rounds: 8, scoring: 'Hit Factor', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
];

// Entries that share one row in their section's list (Drill.group) and open as tiles under it: the row's icon and words. Special
// Challenges' words are the book's purpose (p. 225: "Things such as off body start positions, shooting in awkward positions").
export const entryGroups: Record<string, { icon: string; description: string }> = {
  'Special Challenges': { icon: 'extension-puzzle-outline', description: 'Off-body starts and awkward positions.' },
};

export const skillBuilderDrills: Drill[] = catalog.map((drill) => ({ ...drill, targetFormat: 'USPSA/IPSC' }));

// The first page of each Skill in Practical Shooting Training (from the photo index in SKILL_BUILDER_COACHING.md): Level 2 is
// pp. 77-133, Level 3 pp. 139-210, its Special Drills pp. 211-226, Level 4 pp. 229-312. The Skills list runs in this order inside each
// training focus (user, 2026-12-16: "Proceed with option 1", focus then source). Measurement Drill's Level 2 pages show no number,
// so it goes by its Special Drills page.
export const skillBookPages: Record<string, number> = {
  'skill-group-shooting': 81,
  'skill-trigger-control-speed': 85,
  'skill-practical-accuracy': 87,
  'skill-doubles': 91,
  'skill-single-handed': 95,
  'skill-target-transitions': 97,
  'skill-spot-to-spot': 101,
  'skill-transition-entry-exit': 103,
  'skill-distance-changeup': 109,
  'skill-moving-targets': 115,
  'skill-movement': 117,
  'skill-mock-stage': 121,
  'skill-confirmation': 125,
  'skill-sight-tracking': 131,
  'skill-wide-transitions': 165,
  'skill-designated-target': 181,
  'skill-bar-hop': 185,
  'skill-unmounted-movement': 189,
  'skill-mounted-movement': 193,
  'skill-hitting-the-spot': 195,
  'skill-shooting-on-move': 197,
  'skill-go-stop': 205,
  'skill-measurement-drill': 215,
  'skill-rhythm-drill': 221,
  'skill-special-table-loaded': 225,
  'skill-special-table-empty': 225,
  'skill-special-seated': 225,
  'skill-special-box': 225,
  'skill-special-barrel-lean': 225,
  'skill-special-low-port': 225,
  'skill-special-in-out': 225,
  'skill-soft-stops': 303,
};

// Hit-factor drills (user, 2026-11-27): the approved skill builders that run and score in one go like a short USPSA stage live under
// Drills (found with the Type filter's "HF scoring"). Source: Practical Shooting Training; each keeps its hit-factor scorecard, drawing, photos and hit patterns.
const miniStageCatalog: Drill[] = [
  {
    id: 'skill-accelerator', name: 'Accelerator', category: 'Accuracy',
    description: 'Learn to use a different aiming scheme for each distance.',
    courseOfFire: `String 1:
1. Start with the handgun holstered.
2. On the signal, draw and fire 2 rounds at each target.
3. Reload.
4. Fire 2 more rounds at each target.

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 25, rounds: 12, scoring: 'Hit Factor', builtIn: true, collection: 'Drill', source,
    loadout: [{ title: 'Course loadout', magazines: [{ label: 'Magazine 1', rounds: 6 }, { label: 'Magazine 2', rounds: 6 }] }],
  },
  {
    id: 'skill-mxad', name: 'MXAD (Matt Xray Alpha Drill)', category: 'Speed',
    description: 'All A-zone hits, fast, on a close target and a farther one almost in line with it.',
    courseOfFire: `String 1:
1. Start with the handgun holstered.
2. On the signal, draw and fire 6 rounds at the 5-yard target.
3. Fire 2 rounds at the 12-yard target.

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 12, rounds: 8, scoring: 'Hit Factor', builtIn: true, collection: 'Drill', source,
    loadout: [{ title: 'Course loadout', magazines: [{ label: 'Magazine', rounds: 8 }] }],
  },
  {
    id: 'skill-track-a-zone', name: 'Track the A Zone', category: 'Movement',
    description: 'Learn to "track" the A\u00A0zone around and through vision barriers while moving efficiently.',
    courseOfFire: `String 1:
1. Start with the handgun holstered.
2. On the signal, draw and fire 2 rounds at each target, in any order you choose.
3. Shoot target 1 from position 1, targets 2 and 3 from position 2, and target 4 from position 3.

Scoring: FORMAT
• Hit factor: total points divided by raw time`,
    distanceYards: 7, rounds: 8, scoring: 'Hit Factor', builtIn: true, collection: 'Drill', source,
    loadout: [{ title: 'Course loadout', magazines: [{ label: 'Magazine', rounds: 8 }] }],
  },
];

export const miniStageDrills: Drill[] = miniStageCatalog.map((drill) => ({ ...drill, targetFormat: 'USPSA/IPSC' }));

// Set aside, not shown in the app (user, 2026-11-25). To bring one back as a Skills session: move it into the catalog above with
// scoring 'Reps', add its mistakes and coaching to src/data/skillSessions.ts and its setup drawing (as Transition Exit / Entry).
export const setAsideSkillBuilders: Drill[] = [
  // Nothing is set aside now: Bar Hop, Mock Stage Training, Measurement Drill and Spot to Spot Transitions came back as Skills sessions
  // on 2026-12-06, and Movement was rebuilt from pp. 117-119 as 'skill-movement' (user, 2026-12-06).
];
