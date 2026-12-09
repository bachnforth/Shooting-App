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
3. Get an appropriate sight picture and fire 1 round.

Scoring: • Tap Train Exit or Train Entry below to start a session
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 10, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [
      { magazines: [{ label: 'Magazine', rounds: 1 }] },
      { magazines: [{ label: 'Magazine', rounds: 1 }] },
    ],
  },
  {
    // Moved from Drills (hit factor) to Skills as a session (user, 2026-11-30); text from pp. 109-110
    id: 'skill-distance-changeup', name: 'Distance Changeup', category: 'Accuracy', skillArea: 'Accuracy',
    description: 'Get used to "changing gears" between different target types.',
    courseOfFire: `String 1:
1. Start with the handgun holstered.
2. On the signal, draw and fire 2 rounds at each target.
3. Change the target order between reps: left to right, right to left, near to far, or far to near.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 15, rounds: 6, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 6 }] }],
  },
  {
    // Rebuilt as a session from pp. 115-116 (2026-12-06); Level 3 goal from p. 183
    id: 'skill-moving-targets', name: 'Moving Targets', category: 'Accuracy', skillArea: 'Vision',
    description: 'Learn to shoot moving targets. For Master and Grandmaster, also learn to sequence them so you spend as little time as possible waiting on them.',
    courseOfFire: `String 1:
1. On the signal, engage each target in your scenario.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }], note: 'Round count varies with your scenario.' }],
  },
  {
    // Rebuilt as a session from pp. 85-86 (2026-12-06)
    id: 'skill-trigger-control-speed', name: 'Trigger Control at Speed', category: 'Speed', skillArea: 'Trigger Control',
    description: 'Train how to break shots aggressively without disrupting your sight picture.',
    courseOfFire: `String 1:
1. Start with the gun mounted and a perfect sight picture on the target, your trigger finger just off the trigger.
2. On the signal, fire 1 round in under 0.25 seconds.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 0, rounds: 1, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    // "any desired distance" (p. 85): picked from the same choices, with the same hit goal for each, measured over the session's
    // reps (one shot each; user, 2026-12-08: "Did you include trigger control at speed for the distance drop downs and the group sizes?")
    distanceChoices: hitGoalDistances,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 1 }] }],
  },
  {
    // New from pp. 81-83 (2026-12-06)
    id: 'skill-group-shooting', name: 'Group Shooting', category: 'Accuracy', skillArea: 'Accuracy',
    description: 'Shoot A-zone hits with no time pressure. Goal: all A\'s at 25 yards; for Master and Grandmaster, also every hit on a small area, such as a USPSA head box.',
    courseOfFire: `String 1:
1. With no time limit, fire a group of 5 rounds at the target.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 25, rounds: 5, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    // shot at a distance you choose, with a hit goal for each (src/data/hitGoals.ts; user, 2026-12-08)
    distanceChoices: hitGoalDistances,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 5 }], note: 'As many rounds as you like; a group of at least 5 is a good test of consistency.' }],
  },
  {
    // New from pp. 95-96 (2026-12-06); Trigger Control is our reading (its main mistake is pushing down as the trigger is pressed)
    id: 'skill-single-handed', name: 'Single-handed Shooting', category: 'Accuracy', skillArea: 'Trigger Control',
    description: 'Make your shots with only one hand on the gun. Train both your strong (dominant) hand and your weak (non-dominant) hand. For Master and Grandmaster, shoot exactly at the pace of your sights (reactive shooting).',
    courseOfFire: `String 1 - Strong hand:
1. Start with the handgun holstered.
2. On the signal, draw and engage the targets with your strong hand only.

String 2 - Weak hand:
1. Start with the handgun holstered.
2. On the signal, draw, move the gun to your weak hand and engage the targets with that hand only.

Scoring: • Tap Train Strong hand or Train Weak hand below to start a session
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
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
    description: 'Shoot with acceptable accuracy at a practical pace, and learn to grip the gun properly. Goal: all A\'s at 15 yards, consistently, in under four seconds for B class or under three seconds for Master and Grandmaster. Push the pace to the point of failure, so you can see where your shooting fundamentals break down.',
    courseOfFire: `String 1:
1. Start with the handgun holstered.
2. On the signal, draw and fire 6 rounds at the center of the A zone.
3. Fire each follow-up shot as soon as the sights recover. There is no time limit.

Scoring: • Tap Start a session below; six reps at a time is recommended
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 15, rounds: 6, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    // shot at a distance you choose, with a hit goal for each (src/data/hitGoals.ts; user, 2026-12-08)
    distanceChoices: hitGoalDistances,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 6 }] }],
  },
  {
    // New from pp. 91-93 (2026-12-06); Recoil Control (user, 2026-12-05: "Doubles and Bill Drills are perfect for training recoil control").
    // The push-to-failure sentence: the user's addition (2026-12-08), as on Practical Accuracy
    id: 'skill-doubles', name: 'Doubles', category: 'Speed', skillArea: 'Recoil Control',
    description: 'Refine your grip and marksmanship, and learn predictive shooting. Goal for B class: hold the A zone at 7 yards at a practical pace, with splits under 0.25 seconds. For Master and Grandmaster: hold it while firing as fast as you can press the trigger, and shoot at a predictive pace out to 15 yards. Push the pace to the point of failure, so you can see where your shooting fundamentals break down.',
    courseOfFire: `String 1:
1. On the signal, fire 4 pairs at the target, each pair as fast as you can press the trigger.
2. Let the gun settle completely from recoil before each new pair.
3. Relax your trigger finger between pairs.

Scoring: • Tap Start a session below; run several reps
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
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
1. Point the handgun in a safe direction into the backstop. Use no target, and do not aim at any particular spot.
2. Fire, watching the sights closely.
3. Assess how the sights moved.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  {
    // New from pp. 125-127 (2026-12-06); Vision is our reading (it compares aiming schemes: how much you confirm with your eyes)
    id: 'skill-confirmation', name: 'Confirmation Drill', category: 'Accuracy', skillArea: 'Vision',
    description: 'Learn how different levels of confirmation (aiming schemes) change your time and your hits.',
    courseOfFire: `String 1 - Confirmation 1:
1. Start with a two-handed grip on the gun, aimed at the bottom of T1's stand.
2. On the signal, fire 1 round at the very center of T1's A zone by feel only: when your arms feel pointed at the right place, shoot. No visual confirmation.

String 2 - Confirmation 2:
1. Start with a two-handed grip on the gun, aimed at the bottom of T2's stand.
2. On the signal, fire 1 round at the very center of T2's A zone as soon as you see the color of your dot or front sight cross that spot.

String 3 - Confirmation 3:
1. Start with a two-handed grip on the gun, aimed at the bottom of T3's stand.
2. On the signal, fire 1 round at the very center of T3's A zone once your dot is stopped and steady there (a dot, not a streak), or with iron sights, once the front sight is stopped in the rear notch.

Scoring: • Tap Train Confirmation 1, Train Confirmation 2 or Train Confirmation 3 below to start a session; for example, 10 reps of each
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 5, rounds: 1, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [
      { magazines: [{ label: 'Magazine', rounds: 1 }] },
      { magazines: [{ label: 'Magazine', rounds: 1 }] },
      { magazines: [{ label: 'Magazine', rounds: 1 }] },
    ],
  },
  {
    // Rebuilt from p. 165 (2026-12-06; Level 3 pages, the first pages on file for this drill)
    id: 'skill-wide-transitions', name: 'Wide Transitions', category: 'Speed', skillArea: 'Transitions',
    description: 'Learn proper wide transition technique.',
    courseOfFire: `String 1:
1. On the signal, engage all the targets in both arrays.
2. Pay particular attention to the transition time between the two arrays.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }], note: 'Round count varies with your targets.' }],
  },
  {
    // Rebuilt as a session from pp. 189-191 (2026-12-06; Level 3 pages, the first pages on file for this drill)
    id: 'skill-unmounted-movement', name: 'Unmounted Movement', category: 'Movement', skillArea: 'Movement',
    description: 'Learn proper technique to move into and out of shooting positions. The positions are far enough apart that it makes sense to take the gun down completely and run aggressively.',
    courseOfFire: `String 1:
1. On the signal, engage the targets from position 1.
2. Move to position 2 and engage its targets.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }], note: 'Round count varies with your targets.' }],
  },
  {
    // Rebuilt as a session from pp. 193-194 (2026-12-06; Level 3 pages, the first pages on file for this drill)
    id: 'skill-mounted-movement', name: 'Mounted Movement', category: 'Movement', skillArea: 'Movement',
    description: 'Make short movements with the gun mounted and ready to fire. Shoot as the sights dictate.',
    courseOfFire: `String 1:
1. Start in either position.
2. On the signal, engage each target from its position.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }], note: 'Round count varies with your targets.' }],
  },
  {
    // Rebuilt as a session from pp. 195-196 (2026-12-06; Level 3 pages, the first pages on file for this drill)
    id: 'skill-hitting-the-spot', name: 'Hitting the Spot', category: 'Movement', skillArea: 'Stage Skills',
    description: 'Learn to move precisely through complicated target and position sequences.',
    courseOfFire: `String 1:
1. Start in position 1. On the signal, engage its target.
2. Move to position 2 and engage its targets through the opening.
3. Move back to position 1 and engage its target again.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }], note: 'Round count varies with your targets.' }],
  },
  {
    // Rebuilt as a session from pp. 197-198 (2026-12-06; Level 3 pages, the first pages on file for this drill)
    id: 'skill-shooting-on-move', name: 'Shooting on the Move', category: 'Movement', skillArea: 'Movement',
    description: 'Learn to shoot accurately while you move from one location to another.',
    courseOfFire: `String 1:
1. On the signal, engage the target at position 1, then start moving to position 2.
2. While you move, engage the targets in the free-fire zone as effectively as you can.
3. Engage the target at position 2 when you arrive.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }], note: 'Round count varies with your targets.' }],
  },
  {
    // Rebuilt as a session from pp. 205-207 (2026-12-06; Level 3 pages, the first pages on file for this drill)
    id: 'skill-go-stop', name: 'Go / Stop', category: 'Movement', skillArea: 'Movement',
    description: 'Ingrain the ability to stay low and ready to move. Developed by Hwansik Kim.',
    courseOfFire: `String 1:
1. Start at position 1. On the signal, engage its target.
2. Move to position 2 and engage its target, then move back to position 1 and engage its target again.
3. Continue in the order 1-2-1-3-1-4-1, finishing back at position 1.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }], note: 'Round count varies with your targets.' }],
  },
  {
    // Brought back as a session from pp. 101-102 (Level 2) and 167-168 (Level 3, the same text) (user, 2026-12-06)
    id: 'skill-spot-to-spot', name: 'Spot to Spot Transitions', category: 'Dry Fire', skillArea: 'Vision',
    description: 'Accurate and precise transitions: move your eyes to the exact spot you want to hit on each target.',
    courseOfFire: `String 1:
1. Use whatever targets you are training on. Do not fire; this is done with your eyes only.
2. Move your vision to exactly where you want the rounds to go on each target, in sequence.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [], note: 'No rounds: a dry drill done with your eyes during training.' }],
  },
  {
    // Brought back as a session from pp. 215-216 (Special Drills; the undated pages hold the same text) (user, 2026-12-06)
    id: 'skill-measurement-drill', name: 'Measurement Drill', category: 'Accuracy', skillArea: 'Recoil Control',
    description: 'Learn how much energy it takes to return your pistol to the point of aim after a shot. Five yards is a good distance. Developed by Hwansik Kim.',
    courseOfFire: `String 1 - Measure:
1. Grip the pistol properly.
2. Fire 1 carefully aimed shot at the very center of the A zone.
3. Do not push the gun back down: fire a second shot where the gun recoiled to, without re-aiming.
4. The distance between the two hits shows how far the muzzle rises. Repeat until you have a good sense of it.

String 2 - Return:
1. Grip the pistol properly.
2. Fire 1 carefully aimed shot at the very center of the A zone.
3. Return the muzzle to the original point of aim and fire a second shot.
4. Start slowly (1 or 2 seconds between shots) and build up until you are shooting as fast as you can pull the trigger.

Scoring: • Tap Train Measure or Train Return below to start a session
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 5, rounds: 2, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [
      { magazines: [{ label: 'Magazine', rounds: 2 }] },
      { magazines: [{ label: 'Magazine', rounds: 2 }] },
    ],
  },
  {
    // Brought back as a session from pp. 185-186 (Level 3) (user, 2026-12-06)
    id: 'skill-bar-hop', name: 'Bar Hop', category: 'Movement', skillArea: 'Movement',
    description: 'Disconnect the shooting from your lower body and movement.',
    courseOfFire: `String 1:
1. Start in a proper shooting stance on one side of the stick.
2. On the signal, fire 2 rounds at each target.
3. Move to the other side of the stick and fire 2 more rounds at each target.
4. Finish in a proper shooting stance, balanced and ready to move.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 0, rounds: 8, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 8 }] }],
  },
  {
    // Brought back as a session from pp. 121-122 (Level 2) and 209-210 (Level 3) (user, 2026-12-06)
    id: 'skill-mock-stage', name: 'Mock Stage Training', category: 'Movement', skillArea: 'Stage Skills',
    description: 'Learn to smoothly navigate a stage.',
    courseOfFire: `String 1:
1. Build a stage with several shooting positions and targets, and decide which targets you shoot from each position and in what order.
2. On the signal, shoot the stage to the best of your ability, accurate and disciplined, without needing to think about the next step.
3. For Master and Grandmaster: after each run, change the position or target order for the next run.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }], note: 'Round count varies with your stage.' }],
  },
  {
    // Built as a draft session from pp. 97-99 (Level 2) and 159-164 (Level 3) (user, 2026-12-06: build everything there is enough information for)
    id: 'skill-target-transitions', name: 'Target Transitions', category: 'Speed', skillArea: 'Transitions',
    description: 'Move the gun smoothly and precisely from one target to the next, and learn to change between reactive and predictive shooting. For Master and Grandmaster, also learn the best aiming scheme for each type of target and use it.',
    courseOfFire: `String 1:
1. Set up targets of mixed distance and shot difficulty (steel plates or poppers are optional), a plain cross-section of what you expect at matches, and choose an order.
2. On the signal, engage each target in that order.
3. Keep the same order for a few reps. Start at your practical match pace and go faster as you feel comfortable.
4. Restore the targets after you assess them; change the order for the next set if you wish.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }], note: 'Round count varies with your targets.' }],
  },
  {
    // Built as a draft session from pp. 181-182 (Level 3) (user, 2026-12-06)
    id: 'skill-designated-target', name: 'Designated Target', category: 'Speed', skillArea: 'Transitions',
    description: 'Develop target transitions in a complex scenario. Developed by Hwansik Kim.',
    courseOfFire: `String 1:
1. Set up at least three targets (five recommended) of different distance and difficulty, and designate one of them for the set of runs.
2. On the signal, shoot the designated target, then another target.
3. Return to the designated target and shoot it again, then a target you have not shot yet. Continue until every target is shot.
4. Finish by shooting the designated target again. Reload as needed.
Example with five targets, T3 designated and 10-round magazines: 3 1 3 2 3, reload, 4 3 5 3.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 0, rounds: 18, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ title: 'Five-target example', note: 'Two rounds per engagement; more targets use more rounds.', magazines: [{ label: 'Magazine 1', rounds: 10 }, { label: 'Magazine 2', rounds: 8 }] }],
  },
  {
    // Built as a draft session from pp. 221-223 (Special Drills) (user, 2026-12-06)
    id: 'skill-rhythm-drill', name: 'Rhythm Drill', category: 'Speed', skillArea: 'Transitions',
    description: '"Flip the script" on target transitions: shoot to a set rhythm to better understand the technique. A training exercise only; never do this in a match.',
    courseOfFire: `String 1:
1. Choose a rhythm: every split and every transition takes the same time (for example .50 seconds). Start slowly.
2. On the signal, draw and shoot the targets to that rhythm, every shot evenly spaced, whatever you see.
3. Speed up the rhythm until you reach your breaking point, then back off a little: that is your training zone.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 7, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }] }],
  },
  {
    // Built as a draft session from pp. 117-119 (Level 2), no longer set aside (user, 2026-12-06)
    id: 'skill-movement', name: 'Movement', category: 'Movement', skillArea: 'Movement',
    description: 'Move around a stage while keeping the gun pointed in a safe direction: move as aggressively as possible, set up ready to move again, and be ready to shoot when you arrive.',
    courseOfFire: `String 1:
1. On the signal, engage the required targets from position 1.
2. Move to position 2 and engage the required targets.

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }], note: 'Round count varies with your targets.' }],
  },
  {
    // Built as a draft session from pp. 225-226 (Special Drills) (user, 2026-12-06)
    id: 'skill-special-challenges', name: 'Special Challenges', category: 'Accuracy', skillArea: 'Stage Skills',
    description: 'Become comfortable with non-standard scenarios you may see in matches, such as off-body starts, awkward positions or shooting one-handed.',
    courseOfFire: `String 1:
1. Build a small, simple, focused challenge you expect to see in matches: a lean, a crouch, kneeling, prone, one-handed or an off-body start.
2. On the signal, engage the targets while keeping to the special condition you set (for example, kneeling if you are working on kneeling).

Scoring: • Tap Start a session below
• Mark each rep Clean or Not clean; for a rep that was not clean, select the applicable mistake(s) if you know them
• Tap Get coaching for advice based on the session's reps`,
    distanceYards: 0, rounds: 0, scoring: 'Reps', builtIn: true, collection: 'Skill Builder', source,
    loadout: [{ magazines: [{ label: 'Magazine', rounds: 'Full' }], note: 'Round count varies with your targets.' }],
  },
];

export const skillBuilderDrills: Drill[] = catalog.map((drill) => ({ ...drill, targetFormat: 'USPSA/IPSC' }));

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

Scoring: HIT FACTOR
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

Scoring: HIT FACTOR
• Hit factor: total points divided by raw time`,
    distanceYards: 12, rounds: 8, scoring: 'Hit Factor', builtIn: true, collection: 'Drill', source,
    loadout: [{ title: 'Course loadout', magazines: [{ label: 'Magazine', rounds: 8 }] }],
  },
  {
    id: 'skill-track-a-zone', name: 'Track the A Zone', category: 'Movement',
    description: 'Learn to "track" the A zone around and through vision barriers while moving efficiently.',
    courseOfFire: `String 1:
1. Start with the handgun holstered.
2. On the signal, draw and fire 2 rounds at each target, in any order you choose.
3. Shoot target 1 from position 1, targets 2 and 3 from position 2, and target 4 from position 3.

Scoring: HIT FACTOR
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
