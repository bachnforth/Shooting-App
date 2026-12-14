import { Drill, TargetFormat } from '../types';

const catalog: Drill[] = [
  {
    id: 'imported-ap-standards', name: 'AP Standards', category: 'Movement',
    description: 'A two-string handgun standard combining ordered engagements, a mandatory reload, and movement between 25 and 10 yards.',
    courseOfFire: `String 1:
1. Start standing at 10 yards with the handgun loaded and holstered and wrists below the belt.
2. On the signal, engage T1's body with 3 rounds, then its head box with 3 rounds.
3. Perform a mandatory reload.
4. Engage T1's head box with 3 rounds, then its body with 3 rounds. Maintain the prescribed engagement order.

String 2:
1. Start standing at 25 yards with the handgun loaded and holstered and wrists below the belt.
2. On the signal, engage T2's body with 6 rounds while moving toward the 10-yard line. All body shots must be fired while moving between the 25- and 10-yard lines.
3. At the 10-yard line, perform a mandatory reload.
4. From a static position at 10 yards, engage T2's head box with 6 rounds. Maintain the prescribed engagement order.

Scoring: FORMAT
• Hit Factor · Virginia Count
• 24 rounds · 120 points
• 2 USPSA targets, one per string (T1 for String 1, T2 for String 2); best 6 hits on each target's body and best 6 on its head box

STANDARD
• Pass: 6.0 hit factor or higher
• One miss fails the standard

PENALTIES
• Failure to perform a mandatory reload: penalty per shot
• Incorrect engagement order: penalty per shot
• Make-up shots: penalty per extra shot and extra hit
• String 2 body shots fired static or head-box shots fired while moving: penalty per shot`,
    distanceYards: 25, rounds: 24, scoring: 'Hit Factor', builtIn: true, collection: 'Standard', targetFormat: 'USPSA/IPSC', resourceId: 'ap-standards', source: 'Atrium Performance',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Magazine 1', rounds: 6 }, { label: 'Magazine 2', rounds: 6 }] },
      { title: 'String 2', magazines: [{ label: 'Magazine 1', rounds: 6 }, { label: 'Magazine 2', rounds: 6 }] },
    ],
  },
  {
    id: 'imported-baer-standard', name: 'BAER Standard', category: 'Reload',
    description: 'A short draw, transition and slide-lock reload drill for pistol or rifle: 5 rounds on each rectangle, reload, 3 on the circle.',
    courseOfFire: `String 1:
1. Pistol: start with the pistol holstered and your hands not touching it. Rifle: start at low or high ready.
2. On the signal, draw (pistol) or mount the rifle, and fire 5 rounds into each rectangle.
3. Perform a slide-lock (pistol) or bolt-lock (rifle) reload.
4. Fire 3 rounds into the circle.

Scoring: FORMAT
• Time: raw time; record any misses

DISTANCE
• Pistol: 3, 5 or 7 meters
• Rifle: 5, 7 or 10 meters`,
    distanceYards: 0, rounds: 13, scoring: 'Time', builtIn: true, collection: 'Drill', resourceId: 'baer-standards', source: 'BAER Solutions',
    // the sheet's distances, per firearm (user, 2026-12-08: "Add the distance choice to BAER standard")
    distanceChoices: ['Pistol 3 m', 'Pistol 5 m', 'Pistol 7 m', 'Rifle 5 m', 'Rifle 7 m', 'Rifle 10 m'],
    loadout: [{ title: 'Course loadout', magazines: [{ label: 'Magazine 1', rounds: 10 }, { label: 'Magazine 2', rounds: 3 }], note: 'Rifle: the same round counts in rifle magazines.' }],
  },
  {
    id: 'imported-wilson-5x5', name: 'Wilson 5x5 Skill Test', category: 'Draw',
    description: 'Bill Wilson\'s 25-round skill test at 10 yards on an IDPA target: four timed strings from the holster, scored by total time plus a half second per point down.',
    courseOfFire: `String 1:
1. Start at 10 yards with your hands at your sides.
2. On the signal, draw and fire 5 rounds into the body.

String 2:
1. Start at 10 yards with your hands at your sides.
2. On the signal, draw and fire 5 rounds into the body, strong hand only.

String 3:
1. Start at 10 yards with your hands at your sides.
2. On the signal, draw and fire 5 rounds into the body.
3. Perform a slide-lock reload, then fire 5 more rounds into the body.

String 4:
1. Start at 10 yards with your hands at your sides.
2. On the signal, draw and fire 4 rounds into the body and 1 round into the head.

Scoring: FORMAT
• Final score: the total time of all four strings plus 0.50 seconds for each point down on the target

COURSE RULES
• Concealment is optional`,
    distanceYards: 10, rounds: 25, scoring: 'Time', builtIn: true, collection: 'Standard', targetFormat: 'IDPA', resourceId: 'wilson-5x5', source: 'Bill Wilson',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Magazine', rounds: 5 }] },
      { title: 'String 2', magazines: [{ label: 'Magazine', rounds: 5 }] },
      { title: 'String 3', magazines: [{ label: 'Magazine 1', rounds: 5 }, { label: 'Magazine 2', rounds: 5 }] },
      { title: 'String 4', magazines: [{ label: 'Magazine', rounds: 5 }] },
    ],
  },
  {
    // Cold start from the Achilles Heel Tactical card (user, 2026-12-08: "add ... the man card to cold starts"): the five-string card,
    // titled "Man Card Drill" (the Word file's 14-stage "Rifle OWB" card is a longer version, not built). Manzano Tactical's
    // 25-Yard C-Zone target prints the same five strings and is scaled for 5 yards (its second button; the card comes first so the
    // source line names Achilles Heel Tactical).
    id: 'imported-aht-man-card', name: 'Achilles Heel Man Card Drill', category: 'Speed',
    description: 'Five one-round strings at 25 yards with pistol and rifle, ending in a rifle-to-pistol transition. Out of the C\u00A0zone or over par fails.',
    courseOfFire: `Target: the C\u00A0zone of a USPSA target at 25 yards, or the printable 25-Yard C-Zone target at 5 yards.

String 1:
1. Start with the pistol at compressed ready.
2. On the signal, fire 1 round.

String 2:
1. Start with the pistol holstered.
2. On the signal, draw and fire 1 round.

String 3:
1. Start with the rifle at low ready (45 degrees).
2. On the signal, fire 1 round.

String 4:
1. Start with the rifle at high ready.
2. On the signal, fire 1 round.

String 5:
1. Start with the rifle at low or high ready.
2. On the signal, fire 1 round with the rifle, transition to the pistol and fire 1 round.

Scoring: FORMAT
• Pass/Fail: out of the C\u00A0zone or over par = fail
• Shot cold: one attempt at each string

PAR TIMES
• String 1: 1.0 seconds
• String 2: 1.5 seconds
• String 3: 1.0 seconds
• String 4: 1.0 seconds
• String 5: 2.5 seconds`,
    distanceYards: 25, rounds: 6, scoring: 'Pass/Fail', builtIn: true, collection: 'Drill', drillType: 'Cold Start', resourceId: 'general-target-image', extraResourceIds: ['manzano-c-zone'], source: 'Achilles Heel Tactical',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Pistol mag', rounds: 3, firearm: 'Pistol' }] },
      { title: 'String 2', magazines: [{ label: 'Pistol mag', rounds: 2, firearm: 'Pistol' }] },
      { title: 'String 3', magazines: [{ label: 'Rifle mag', rounds: 3, firearm: 'Rifle' }] },
      { title: 'String 4', magazines: [{ label: 'Rifle mag', rounds: 2, firearm: 'Rifle' }] },
      { title: 'String 5', magazines: [{ label: 'Rifle mag', rounds: 1, firearm: 'Rifle' }, { label: 'Pistol mag', rounds: 1, firearm: 'Pistol' }] },
    ],
  },
  {
    id: 'imported-ibx-cold-start', name: 'IBX Tactical Cold Start', category: 'Reload',
    description: 'A 14-round cold-start standard combining body hits, a slide-lock reload, and one-handed precision.',
    courseOfFire: `String 1:
1. From the 5-yard line, fire 5 rounds into either large rectangle.
2. Perform a slide-lock reload with the 4-round magazine.
3. Fire 2 rounds into one 2-inch square using both hands.
4. Fire 2 rounds into the other 2-inch square using the strong hand only.
5. Reload and fire 5 rounds into the remaining large rectangle.

Scoring: FORMAT
• Time: raw time

STANDARD
• Expert: under 11.5 seconds
• Advanced: 11.5–14.5 seconds
• Novice: 14.5–17.5 seconds
• Beginner: 17.5 seconds or more`,
    distanceYards: 5, rounds: 14, scoring: 'Time', builtIn: true, collection: 'Drill', drillType: 'Cold Start', resourceId: 'ibx-cold-start', timeLevels: [{ label: 'Expert', under: 11.5 }, { label: 'Advanced', under: 14.5 }, { label: 'Novice', under: 17.5 }, { label: 'Beginner' }], source: 'IBX Tactical',
    loadout: [{ title: 'Course loadout', magazines: [{ label: 'Magazine 1', rounds: 5 }, { label: 'Magazine 2', rounds: 4 }, { label: 'Magazine 3', rounds: 5 }] }],
  },
  {
    id: 'imported-ibx-standard', name: 'IBX Pistol Standard', category: 'Movement',
    description: 'A retreat, reload, lateral-movement, and cover-use standard across three USPSA targets.',
    courseOfFire: `String 1:
1. Load the 3-round magazine first; the 6-round magazine is the reload.
2. Start at the start line and walk toward T1.
3. When you are about 1 to 1.5 arm lengths from T1, the timer is started.
4. Fire 3 rounds at T1 while retreating to the barricade of your choice.
5. Perform a slide-lock reload, then fire 3 rounds at T2 or T3.
6. Move laterally to the other barricade and fire the last 3 rounds at the remaining target.

Scoring: FORMAT
• Hit factor: total points divided by raw time
• A\u00A0=\u00A05, C\u00A0=\u00A03, D\u00A0=\u00A01, miss\u00A0=\u00A0-10
• Each target must have 3 rounds; no makeup shots
• The A\u00A0zone is extended for this drill to include the entire head box

COURSE RULES
• Engage T2 only from the outside (left) side of the left barricade, and T3 only from the outside (right) side of the right barricade`,
    distanceYards: 15, rounds: 9, scoring: 'Hit Factor', builtIn: true, collection: 'Standard', resourceId: 'ibx-standard', source: 'IBX Tactical',
    loadout: [{ title: 'Course loadout', magazines: [{ label: 'Magazine 1', rounds: 3 }, { label: 'Magazine 2', rounds: 6 }] }],
  },
  {
    id: 'imported-j3-standard', name: 'J3 Tactical Pistol Standards', category: 'Draw',
    description: 'Six concealment strings testing draws, movement, precision, and reloads from 3 to 15 yards.',
    courseOfFire: `String 1:
1. Start at 3 yards with the handgun concealed.
2. On the signal, draw from concealment.
3. Fire 3 shots into the USPSA A\u00A0zone and 2 shots into the 3×5-inch target.

String 2:
1. Start at 3 yards with the handgun concealed.
2. On the signal, draw from concealment and move backward while firing 2 shots into the USPSA A\u00A0zone.
3. Reload, then fire 1 shot into the 3×5-inch target. Keep moving backward until the reload is complete.

String 3:
1. Start at 5 yards with the handgun concealed.
2. On the signal, draw from concealment and fire 2 shots into the 3×5-inch target.

String 4:
1. Start at 5 yards with the handgun concealed.
2. On the signal, draw from concealment and fire 1 shot into the USPSA A\u00A0zone.

String 5:
1. Start at 7 yards with the handgun concealed.
2. On the signal, draw from concealment and fire 2 shots into the 3×5-inch target.
3. Reload, then fire 4 additional shots into the 3×5-inch target.

String 6:
1. Start at 15 yards with the handgun concealed.
2. On the signal, draw from concealment and fire 1 shot into the USPSA A\u00A0zone.

Scoring: FORMAT
• Pass/Fail: every string within its par time
• Enter the raw time for each string; the scorecard adds the holster and reload time you choose; all required hits must land in the specified scoring area

PAR TIMES
• String 1: 1.99 seconds
• String 2: 4.00 seconds
• String 3: 1.99 seconds
• String 4: 0.99 seconds
• String 5: 6.00 seconds
• String 6: 1.50 seconds

COURSE RULES
• Two mulligans are allowed on each string
• Two make-up attempts are allowed for the whole course

MAGAZINES
• Main magazine 13 rounds, spare magazine 5 rounds (18 rounds total)

EQUIPMENT ADJUSTMENTS
• The standards are shot from concealment; if you must shoot from an OWB holster, adjust your time:
• OWB holster without retention: add 0.20 seconds
• ALS-only holster: add 0.10 seconds
• ALS + SLS holster: no adjustment
• Reload not performed from concealment: add 0.20 seconds`,
    distanceYards: 15, rounds: 18, scoring: 'Pass/Fail', builtIn: true, collection: 'Standard', sourceUrl: 'https://www.jugoshinjujutsu.com/j3-tactical-pistol-standards.html', extraResourceIds: ['cd-3x5-card'], source: 'J3 Tactical',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Magazine', rounds: 5 }] },
      { title: 'String 2', magazines: [{ label: 'Magazine 1', rounds: 2 }, { label: 'Magazine 2', rounds: 1 }] },
      { title: 'String 3', magazines: [{ label: 'Magazine', rounds: 2 }] },
      { title: 'String 4', magazines: [{ label: 'Magazine', rounds: 1 }] },
      { title: 'String 5', magazines: [{ label: 'Magazine 1', rounds: 2 }, { label: 'Magazine 2', rounds: 4 }] },
      { title: 'String 6', magazines: [{ label: 'Magazine', rounds: 1 }] },
    ],
  },
  {
    id: 'imported-manzano-7714', name: 'Manzano Tactical 7-7-14 Drill', category: 'Reload',
    description: 'Fourteen rounds at 7 yards with a reload and a transition from body zones to head boxes.',
    courseOfFire: `Targets: two A-zone targets (left and right) and the head-zone sheet with its two head boxes (left and right).

String 1:
1. Start at 7 yards with the handgun concealed.
2. On the signal, draw from concealment and fire 5 rounds into the left A-zone target.
3. Fire 5 rounds into the right A-zone target.
4. Reload.
5. Fire 2 rounds into the right head-zone target.
6. Fire 2 rounds into the left head-zone target.

Scoring: FORMAT
• Time: raw time

STANDARD
• Finish in less than 7 seconds`,
    distanceYards: 7, rounds: 14, scoring: 'Time', builtIn: true, collection: 'Drill', resourceId: 'manzano-seven', extraResourceIds: ['manzano-a-zone'], timeStandards: [{ label: 'Standard', seconds: 7, under: true }], source: 'Manzano Tactical',
    loadout: [{
      title: 'Course loadout',
      note: '9 in the magazine plus 1 in the chamber; the reload holds at least 4.',
      magazines: [{ label: 'Magazine 1', rounds: 10 }, { label: 'Magazine 2', rounds: 4 }],
    }],
  },
  {
    // Cold start from Manzano Tactical's Cold Standards sheet (user, 2026-12-08: "add the manzano tactical cold standards ... to cold
    // starts"). The sheet gives each string as rounds / par / yards (3R3: 3 rounds, reload, 3 rounds) for Handgun and Rifle, each
    // with a harder Demi God row; it names no start position or target. Par times per level: parTimeStandards (FiftyRoundWorksheet).
    id: 'imported-manzano-cold-standards', name: 'Manzano Tactical Cold Standards', category: 'Speed',
    description: 'Six strings at 5, 10 and 25 yards for handgun or rifle, each within its par time, with a harder Demi God level for each.',
    courseOfFire: `String 1:
1. Start at 5 yards.
2. On the signal, fire 1 round.

String 2:
1. Start at 5 yards.
2. On the signal, fire 5 rounds.

String 3:
1. Start at 10 yards.
2. On the signal, fire 5 rounds.

String 4:
1. Start at 10 yards.
2. On the signal, fire 3 rounds, reload and fire 3 rounds.

String 5:
1. Start at 25 yards.
2. On the signal, fire 5 rounds.

String 6:
1. Start at 25 yards.
2. On the signal, fire 1 round (Rifle Demi God: into the head box).

Scoring: FORMAT
• Pass/Fail: every string must be within its par time
• One miss fails the string

PAR TIMES, STRINGS 1 TO 6 (SECONDS)
• Handgun: 1.5, 2.5, 5, 7, 7, 2.5
• Handgun Demi God: 0.85, 2, 2.5, 5, 5, 1.5
• Rifle: 0.85, 2, 2.5, 5, 5, 1.5
• Rifle Demi God: 0.43, 1, 1.25, 3.5, 3.5, 1.5`,
    distanceYards: 0, rounds: 23, scoring: 'Pass/Fail', builtIn: true, collection: 'Drill', drillType: 'Cold Start', resourceId: 'manzano-cold', source: 'Manzano Tactical',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Magazine', rounds: 1 }] },
      { title: 'String 2', magazines: [{ label: 'Magazine', rounds: 5 }] },
      { title: 'String 3', magazines: [{ label: 'Magazine', rounds: 5 }] },
      { title: 'String 4', magazines: [{ label: 'Magazine 1', rounds: 3 }, { label: 'Magazine 2', rounds: 3 }] },
      { title: 'String 5', magazines: [{ label: 'Magazine', rounds: 5 }] },
      { title: 'String 6', magazines: [{ label: 'Magazine', rounds: 1 }] },
    ],
  },
  {
    id: 'imported-mongolian', name: 'Monsoon Tactical Mongolian Drill', category: 'Reload',
    description: 'A 15-round draw-and-reload drill on the target circle at 10 yards.',
    courseOfFire: `String 1:
1. Start at 10 yards with the handgun holstered.
2. On the signal, draw and fire 5 rounds into the circle.
3. Perform a speed reload.
4. Fire 10 more rounds into the circle.

Scoring: FORMAT
• Time: raw time

STANDARD
• From concealment: 6.00 seconds
• From an OWB holster: 5.50 seconds`,
    distanceYards: 10, rounds: 15, scoring: 'Time', builtIn: true, collection: 'Drill', resourceId: 'mongolian', timeStandards: [{ label: 'From concealment', seconds: 6 }, { label: 'From OWB', seconds: 5.5 }], source: 'Monsoon Tactical',
    loadout: [{ title: 'Course loadout', magazines: [{ label: 'Magazine 1', rounds: 5 }, { label: 'Magazine 2', rounds: 10 }] }],
  },
  {
    id: 'imported-norstar-tier-one', name: 'Norstar Tier 1 Challenge', category: 'Accuracy',
    description: 'Five strings from 3 to 25 meters with a duty pistol and duty holster. One miss fails the standard.',
    courseOfFire: `String 1:
1. Start at 3 meters.
2. On the signal, draw and fire 1 round into the head (A6).

String 2:
1. Start at 3 meters.
2. On the signal, draw and fire 2 rounds into the body (A4) and 1 round into the head (A6).
3. After the string, perform a tactical reload: insert the empty magazine to prepare for String 3, and keep the partial magazine for the reload.

String 3:
1. Start at 5 meters.
2. On the signal, draw and fire 1 round into the body (A4).
3. Reload with the partial magazine, then fire 3 rounds into the body (A4).

String 4:
1. Start at 7 meters.
2. On the signal, draw and fire 6 rounds into the body (A4).

String 5:
1. Start at 25 meters.
2. On the signal, draw and fire 1 round into the body (A4).

Scoring: FORMAT
• Pass/Fail: every string must be within its par time
• One miss fails the string

PAR TIMES (TIER 1)
• String 1: 1.0 seconds
• String 2: 1.3 seconds
• String 3: 3.0 seconds
• String 4: 2.0 seconds
• String 5: 1.5 seconds

TIERS
• Tier 2: add 0.2 seconds to each par time
• Tier 3: add 0.5 seconds to each par time

COURSE RULES
• Duty pistol and duty holster; the holster must have 1 active safety, or the pistol must be completely concealed
• Start every string with your hands in front of your body, fingers touching`,
    distanceYards: 0, rounds: 15, scoring: 'Pass/Fail', builtIn: true, collection: 'Standard', resourceId: 'norstar-tier-one', extraResourceIds: ['cd-a6-a4-cards'], source: 'Norstar Kinetics',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Magazine 1', rounds: 15 }, { label: 'Magazine 2', rounds: 'Empty' }] },
      { title: 'String 2', magazines: [{ label: 'Magazine 1', rounds: 14 }, { label: 'Magazine 2', rounds: 'Empty' }] },
      { title: 'String 3', magazines: [{ label: 'Magazine 1', rounds: 1 }, { label: 'Magazine 2', rounds: 10 }] },
      { title: 'String 4', magazines: [{ label: 'Magazine', rounds: 7 }] },
      { title: 'String 5', magazines: [{ label: 'Magazine', rounds: 1 }] },
    ],
  },
  {
    id: 'imported-candle-challenge', name: 'Candle Challenge', category: 'Accuracy',
    description: 'Eight strings from the holster, 3 to 25 meters, on A6, A5 and A4 sheets with slide-lock reloads. Over par or one miss fails a string; each string gets a second chance.',
    courseOfFire: `String 1:
1. Start at 3 meters.
2. On the signal, draw and fire 3 rounds into the head (A6).
3. Reload from slide lock and fire 3 rounds into the head (A6).

String 2:
1. Start at 3 meters.
2. On the signal, draw and fire 2 rounds into the A5 and 1 round into the head (A6).

String 3:
1. Start at 7 meters.
2. On the signal, draw and fire 3 rounds into the A5 and 3 rounds into the head (A6).

String 4:
1. Start at 7 meters.
2. On the signal, draw and fire 1 round into the head (A6).

String 5:
1. Start at 7 meters.
2. On the signal, draw and fire 2 rounds into the head (A6).
3. Reload from slide lock and fire 2 rounds into the head (A6).

String 6:
1. Start at 15 meters.
2. On the signal, draw and fire 3 rounds into the A5.
3. Reload from slide lock and fire 1 round into the head (A6).

String 7:
1. Start at 15 meters.
2. On the signal, draw and fire 1 round into the A5.
3. Move to 5 meters and fire 1 round into the A5.
4. Move back to 15 meters and fire 1 round into the head (A6).

String 8:
1. Start at 25 meters.
2. On the signal, draw and fire 5 rounds into the A4.

Scoring: FORMAT
• Pass/Fail: every string must be within its par time
• One miss fails the string
• Second chance: a failed string may be shot once more

PAR TIMES
• String 1: 4.0 seconds
• String 2: 2.0 seconds
• String 3: 3.0 seconds
• String 4: 1.5 seconds
• String 5: 4.5 seconds
• String 6: 4.5 seconds
• String 7: 10.0 seconds
• String 8: 4.0 seconds`,
    distanceYards: 0, rounds: 32, scoring: 'Pass/Fail', builtIn: true, collection: 'Standard', resourceId: 'candle-challenge', source: 'Candle Ghostshooter',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Magazine 1', rounds: 3 }, { label: 'Magazine 2', rounds: 3 }] },
      { title: 'String 2', magazines: [{ label: 'Magazine', rounds: 3 }] },
      { title: 'String 3', magazines: [{ label: 'Magazine', rounds: 6 }] },
      { title: 'String 4', magazines: [{ label: 'Magazine', rounds: 1 }] },
      { title: 'String 5', magazines: [{ label: 'Magazine 1', rounds: 2 }, { label: 'Magazine 2', rounds: 2 }] },
      { title: 'String 6', magazines: [{ label: 'Magazine 1', rounds: 3 }, { label: 'Magazine 2', rounds: 1 }] },
      { title: 'String 7', magazines: [{ label: 'Magazine', rounds: 3 }] },
      { title: 'String 8', magazines: [{ label: 'Magazine', rounds: 5 }] },
    ],
  },
  {
    id: 'imported-p1t-cold', name: 'P1T Pistol Cold Standard', category: 'Movement',
    description: 'A twelve-round forward-movement test with a reload and transitions among multiple scoring shapes.',
    courseOfFire: `String 1:
1. Start at 7 yards.
2. On the signal, move forward while firing 3 rounds into each large number-3 shape, then perform a slide-lock reload.
3. Fire 1 round into any two of the four P1T logos.
4. Fire 2 rounds into the center number-2 box.
5. Fire 1 round into each of the two remaining P1T logos.
MOVEMENT LIMIT: Do not engage any shape closer than 3 yards. Once you reach 3 yards, stop moving and finish the course from a static position.

Scoring: FORMAT
• Time: raw time

STANDARD
• Expert: 8 seconds and under
• Pass: 11.5 seconds and under`,
    distanceYards: 7, rounds: 12, scoring: 'Time', builtIn: true, collection: 'Drill', drillType: 'Cold Start', resourceId: 'p1t-cold-final', timeLevels: [{ label: 'Expert', atMost: 8 }, { label: 'Pass', atMost: 11.5 }, { label: 'Not passed' }], source: 'P1T',
    loadout: [{ title: 'Course loadout', magazines: [{ label: 'Magazine 1', rounds: 6 }, { label: 'Magazine 2', rounds: 6 }] }],
  },
  {
    id: 'imported-p1t-cold-v2', name: 'P1T Pistol Cold Standard V2', category: 'Movement',
    description: 'A backward-and-forward movement standard with a slide-lock reload and target transitions.',
    courseOfFire: `String 1:
1. Start at 3 yards with hands at high thoracic.
2. On the signal, move backward while firing 6 rounds into the shaded center shape. After completing that engagement, stop moving and perform a slide-lock reload.
3. Fire 2 rounds into the bottom-left Howitzer logo and 2 rounds into the bottom-right Howitzer logo.
4. Move forward while firing 1 round into the top-left P1T logo and 1 round into the top-right P1T logo.

Scoring: FORMAT
• Time: raw time

STANDARD
• Expert: 8 seconds and under
• Pass: 11.5 seconds and under`,
    distanceYards: 3, rounds: 12, scoring: 'Time', builtIn: true, collection: 'Drill', drillType: 'Cold Start', resourceId: 'p1t-cold-v2', timeLevels: [{ label: 'Expert', atMost: 8 }, { label: 'Pass', atMost: 11.5 }, { label: 'Not passed' }], source: 'P1T',
    loadout: [{ title: 'Course loadout', magazines: [{ label: 'Magazine 1', rounds: 6 }, { label: 'Magazine 2', rounds: 'Full' }] }],
  },
  {
    id: 'imported-p1t-elite', name: 'P1T Elite Performance Standards', category: 'Draw',
    description: 'Four concealment stages run twice, testing distance accuracy, head-box precision, reloads, and backward movement.',
    courseOfFire: `String 1 · Stage 1, Run 1:
1. Start at 15 yards with the handgun concealed.
2. On the signal, draw from concealment and fire 5 rounds into the USPSA A\u00A0zone.

String 2 · Stage 1, Run 2:
1. Shoot Stage 1 again, right after Run 1.

String 3 · Stage 2, Run 1:
1. Start at 10 yards with the handgun concealed.
2. On the signal, draw from concealment and fire 2 rounds into the 4×4-inch head zone.

String 4 · Stage 2, Run 2:
1. Shoot Stage 2 again, right after Run 1.

String 5 · Stage 3, Run 1:
1. Start at 7 yards with the handgun concealed.
2. On the signal, draw from concealment and fire 2 rounds into the 4×4-inch head zone.
3. Reload, then fire 4 rounds into the 4×4-inch head zone.

String 6 · Stage 3, Run 2:
1. Shoot Stage 3 again, right after Run 1.

String 7 · Stage 4, Run 1:
1. Start at 3 yards with the handgun concealed and your hands high thoracic (held high at the chest).
2. On the signal, start walking backward, draw from concealment and fire 6 rounds into the USPSA A\u00A0zone.
3. Keep walking backward until the course of fire is complete: no pausing, rolling or leaning.

String 8 · Stage 4, Run 2:
1. Shoot Stage 4 again, right after Run 1.

Scoring: FORMAT
• Pass/Fail using each stage's par time
• Enter the raw time for each run; the scorecard adds the holster and reload time you choose
• A run passes only when it is within par and every hit lands in the required scoring area

STAGE PAR TIMES
• Stage 1: 2.60 seconds (draw 1.50, then 0.30, 0.30, 0.25, 0.25)
• Stage 2: 1.90 seconds (draw 1.50, then 0.40)
• Stage 3: 4.99 seconds (draw 1.50, then 0.40, reload 2.00, then 0.40, 0.35, 0.34)
• Stage 4: 1.99 seconds (draw 1.00, then 0.20, 0.20, 0.20, 0.20, 0.19)

COURSE RULES
• Each stage is shot twice, back to back: 8 runs, 38 rounds
• One mulligan is allowed at each stage
• Stages 1 to 3 start with your hands relaxed, at your sides or high thoracic
• Do not prep the cover garment

EQUIPMENT ADJUSTMENTS
• The standards are shot from concealment; if you must shoot from an OWB holster, adjust your time:
• OWB holster without retention: add 0.20 seconds
• OWB ALS holster: add 0.10 seconds
• OWB ALS + SLS holster: no adjustment
• Stage 3 reload not performed from concealment: add 0.20 seconds`,
    distanceYards: 15, rounds: 38, scoring: 'Pass/Fail', builtIn: true, collection: 'Standard', sourceUrl: 'https://point1tactics.com/elite-performance-pistol-standards/', extraResourceIds: ['cd-4x4-head-zone'], source: 'P1T',
    loadout: [
      { title: 'Stage 1 · Run 1', magazines: [{ label: 'Magazine', rounds: 5 }] },
      { title: 'Stage 1 · Run 2', magazines: [{ label: 'Magazine', rounds: 5 }] },
      { title: 'Stage 2 · Run 1', magazines: [{ label: 'Magazine', rounds: 2 }] },
      { title: 'Stage 2 · Run 2', magazines: [{ label: 'Magazine', rounds: 2 }] },
      { title: 'Stage 3 · Run 1', magazines: [{ label: 'Magazine 1', rounds: 2 }, { label: 'Magazine 2', rounds: 4 }] },
      { title: 'Stage 3 · Run 2', magazines: [{ label: 'Magazine 1', rounds: 2 }, { label: 'Magazine 2', rounds: 4 }] },
      { title: 'Stage 4 · Run 1', magazines: [{ label: 'Magazine', rounds: 6 }] },
      { title: 'Stage 4 · Run 2', magazines: [{ label: 'Magazine', rounds: 6 }] },
    ],
  },
  {
    id: 'imported-raven-wing', name: 'Raven Wing Limited Patch Standards', category: 'Reload',
    description: 'Two stages combining a close reload test and rapid transitions across 7-, 15-, and 25-yard targets.',
    courseOfFire: `String 1 · Unkindness:
1. Start at 5 yards with the handgun holstered.
2. On the signal, draw and fire 2 rounds into the body A\u00A0zone, then 2 rounds into the head A\u00A0zone.
3. Perform an in-battery or slide-lock reload.
4. Fire 2 rounds into the head A\u00A0zone, then 2 rounds into the body A\u00A0zone.

String 2 · Treachery:
1. Start at the firing position with the handgun holstered, and stay standing still for the whole string.
2. On the signal, draw and fire 2 rounds into the body A\u00A0zone of each target, in any order, but do not engage T1 first.

Scoring: FORMAT
• Pass/Fail using each stage's par time

STAGE PAR TIMES
• Unkindness: 4.50 seconds
• Treachery: 3.75 seconds

COURSE RULES
• To earn the patch, both standards must be shot in person and witnessed by at least one Raven Wing member; video submissions do not qualify`,
    distanceYards: 25, rounds: 14, scoring: 'Pass/Fail', builtIn: true, collection: 'Standard', sourceUrl: 'https://www.ravenwinglimited.com/standards', source: 'Raven Wing',
    loadout: [
      { title: 'Unkindness', magazines: [{ label: 'Magazine 1', rounds: 4 }, { label: 'Magazine 2', rounds: 4 }] },
      { title: 'Treachery', magazines: [{ label: 'Magazine', rounds: 6 }] },
    ],
  },
  {
    // Gateway Defense's web page (read 2026-12-13; draft, user 2026-12-13: "build drafts for ... gateway defense"). Each string is scored
    // on its own hit factor against its own class thresholds; the pass mark is the A class on every string.
    id: 'imported-gateway-standards', name: 'Gateway Performance Standards', category: 'Movement',
    description: 'Three 12-round hit-factor strings on two USPSA targets, each passed at its own A-class hit factor: a reload at 7 yards, head and body pairs in a set order at 10 yards, and a 25-to-10-yard string partly on the move.',
    courseOfFire: `String 1 - 7 yards:
1. Start standing behind the 7-yard line, both wrists below the belt, with the handgun loaded and holstered.
2. On the signal, draw and fire exactly 6 rounds at T1.
3. Perform a mandatory reload.
4. Fire exactly 6 more rounds at T1.

String 2 - 10 yards:
1. Start standing behind the 10-yard line, both wrists below the belt, with the handgun loaded and holstered.
2. On the signal, draw and fire 2 rounds each at T1's body, T2's head box, T2's body, T1's head box, T1's body and T2's body, in that order.

String 3 - 25 to 10 yards:
1. Start standing behind the 25-yard line, both wrists below the belt, with the handgun loaded and holstered.
2. On the signal, draw and fire 2 rounds at T1's body and 2 at T2's body, standing still.
3. Move to the 10-yard line and, from behind it, fire 2 rounds at T1's head box and 2 at T2's head box, standing still.
4. Fire 2 rounds at T1's body and 2 at T2's body while moving forward of the 10-yard line.

Scoring: FORMAT
• Hit factor: each string's points divided by its time, scored on its own
• A = 5, C = 3, D = 1, miss = -10
• 12 rounds · 60 points per string
• Strings 2 and 3: best 2 hits on each head box and best 4 on each body. Each head box is its own target: a shot at the head box that lands below it, or a shot at the body that lands in the head box, is a miss

STANDARD
• Pass: the A-class hit factor or higher on all three strings in a row

CLASS THRESHOLDS
• String 1: A 12.0 · M 13.6 · GM 15.2 · HHF 16.0
• String 2: A 10.87 · M 12.32 · GM 13.77 · HHF 14.5
• String 3: A 4.5 · M 5.1 · GM 5.7 · HHF 6.0

COURSE RULES
• Two attempts at each string, with one mulligan per attempt
• Pass String 1 before shooting String 2, and String 2 before String 3
• No make-up shots
• Static shots are fired from within 1 yard behind the line
• No allowances for holster, concealment or power factor`,
    distanceYards: 25, rounds: 36, scoring: 'Hit Factor', builtIn: true, collection: 'Standard', targetFormat: 'USPSA/IPSC', sourceUrl: 'https://www.gateway-defense.com/performance-standards', source: 'Gateway Defense',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Magazine 1', rounds: 6 }, { label: 'Magazine 2', rounds: 6 }] },
      { title: 'String 2', magazines: [{ label: 'Magazine', rounds: 12 }] },
      { title: 'String 3', magazines: [{ label: 'Magazine', rounds: 12 }] },
    ],
  },
  {
    // SpecTrain's Standards page (read 2026-12-13; draft, user 2026-12-13: "build drafts for the Billy drill ..."): a Bill drill at 7,
    // 15 and 25 yards on an open USPSA A zone, time-plus scoring. The page's "patch mark in class is 10" is read as the final score of
    // all three strings (the leaderboard's best runs are about 7 seconds); confirmed by the user, 2026-12-14: "you are correct".
    id: 'imported-spectrain-billy', name: 'Billy Drill Standards', category: 'Speed',
    description: 'Six rounds from the holster into the A zone at 7, 15 and 25 yards, scored by total time plus a penalty for every hit outside the A zone.',
    courseOfFire: `Target: one USPSA target.

String 1 - 7 yards:
1. Start at 7 yards with the handgun concealed.
2. On the signal, draw from concealment and fire 6 rounds into the A zone.

String 2 - 15 yards:
1. Start at 15 yards with the handgun holstered.
2. On the signal, draw and fire 6 rounds into the A zone.

String 3 - 25 yards:
1. Start at 25 yards with the handgun concealed.
2. On the signal, draw from concealment and fire 6 rounds into the A zone.

Scoring: FORMAT
• Time plus: the raw time of all three strings, plus 0.50 seconds for each C, 1 second for each D and 5 seconds for each miss

STANDARD
• Patch: 10 seconds or less

COURSE RULES
• For the patch, one attempt a day`,
    distanceYards: 25, rounds: 18, scoring: 'Time', builtIn: true, collection: 'Standard', targetFormat: 'USPSA/IPSC', sourceUrl: 'https://www.spectrain.us/standards', source: 'SpecTrain',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Magazine', rounds: 6 }] },
      { title: 'String 2', magazines: [{ label: 'Magazine', rounds: 6 }] },
      { title: 'String 3', magazines: [{ label: 'Magazine', rounds: 6 }] },
    ],
  },
  {
    // Modern Samurai Project's web page (read 2026-12-14; draft, user 2026-12-13/14): four drills, each with blue, purple and black belt
    // times in a belt picture beside it (blue 3.0 / 1.5 / 3.0 / 2.25, purple 2.5 / 1.3 / 2.5 / 2.0, black 2.0 / 1.0 / 2.0 / 1.5). Scored like
    // Manzano Cold Standards (a level drop-down with each level's own par times); the 3x5 card in the head box as on J3. Interpretations:
    // every hit in the body A zone (String 1's last 2 in the card), confirmed by the user 2026-12-14 ("Your guesses are correct"), with
    // "a failure of any string results in a failure of the standards". Concealment and the holster adjustments: the user's screenshot of
    // the Modern Samurai video (2026-12-14).
    id: 'imported-msp-black-belt', name: 'Modern Samurai Black Belt Standards', category: 'Speed',
    description: 'Four drills from 3 to 25 yards on one USPSA target, each within its par time, at four belt levels: blue, purple, brown and black.',
    courseOfFire: `String 1 · 3&2 Drill:
1. Start at 3 yards with the handgun concealed.
2. On the signal, draw from concealment and fire 3 rounds into the body A zone, then 2 rounds into the 3×5-inch card.

String 2 · 1 Shot Drill:
1. Start at 7 yards with the handgun concealed.
2. On the signal, draw from concealment and fire 1 round into the body A zone.

String 3 · Bill Drill:
1. Start at 7 yards with the handgun concealed.
2. On the signal, draw from concealment and fire 6 rounds into the body A zone.

String 4 · 1 Shot Drill:
1. Start at 25 yards with the handgun concealed.
2. On the signal, draw from concealment and fire 1 round into the body A zone.

Scoring: FORMAT
• Pass/Fail: every string must be within its par time
• One miss fails the string
• One failed string fails the standard

PAR TIMES, STRINGS 1 TO 4 (SECONDS)
• Blue belt: 3.0, 1.5, 3.0, 2.25
• Purple belt: 2.5, 1.3, 2.5, 2.0
• Brown belt: 2.15, 1.1, 2.15, 1.65
• Black belt: 2.0, 1.0, 2.0, 1.5

EQUIPMENT ADJUSTMENTS
• The standards are shot from concealment; if you shoot from an open holster, adjust your time:
• Open or competition holster with passive or no retention: add 0.20 seconds
• ALS and SLS holster: subtract 0.20 seconds`,
    distanceYards: 25, rounds: 13, scoring: 'Pass/Fail', builtIn: true, collection: 'Standard', targetFormat: 'USPSA/IPSC', sourceUrl: 'https://www.modernsamuraiproject.com/black-belt-standards/', extraResourceIds: ['cd-3x5-card'], source: 'Modern Samurai Project',
    loadout: [
      { title: '3&2 Drill', magazines: [{ label: 'Magazine', rounds: 5 }] },
      { title: '1 Shot Drill', magazines: [{ label: 'Magazine', rounds: 1 }] },
      { title: 'Bill Drill', magazines: [{ label: 'Magazine', rounds: 6 }] },
      { title: '1 Shot Drill', magazines: [{ label: 'Magazine', rounds: 1 }] },
    ],
  },
  {
    // The user's sheet "Bill Drill Run Down" (2026-12-14; the standards directory's "XRay Alpha Bill Drill Rundown"; the sheet does not
    // name its publisher; the user confirmed 2026-12-14 that it is Xray Alpha's and that a mandatory reload follows the 10-yard rounds). Scored like the Xray Alpha CQB Assessment: points only, a time standard after which every shot counts as a miss.
    id: 'imported-xa-bill-drill-run-down', name: 'Bill Drill Run Down', category: 'Movement',
    description: 'Eighteen rounds on one USPSA target in one continuous string, 6 each at 25, 10 and 5 yards with a mandatory reload after the 10-yard rounds, scored on points within a 15-second time standard.',
    courseOfFire: `Target: one USPSA target.

String 1:
1. Start at 25 yards with the handgun holstered.
2. On the signal, draw and fire 6 rounds.
3. Move to 10 yards and fire 6 rounds.
4. Perform a mandatory reload.
5. Move to 5 yards and fire 6 rounds.

Scoring: FORMAT
• Points: A = 5, C = 3, D = 1, miss = 0
• 18 rounds · 90 points
• Time standard: 15 seconds; every shot fired after it counts as a miss

STANDARD
• Pass: 72 points (80%)
• Good: 81 points (90%)`,
    distanceYards: 25, rounds: 18, scoring: 'Points', builtIn: true, collection: 'Standard', targetFormat: 'USPSA/IPSC', resourceId: 'xa-bill-drill-run-down', source: 'Xray Alpha',
    loadout: [{ title: 'Course loadout', magazines: [{ label: 'Magazine 1', rounds: 'Full' }, { label: 'Magazine 2', rounds: 'Full' }], note: 'Max-capacity pistol. Magazine 2 is for the mandatory reload after the 10-yard rounds.' }],
  },
  {
    // Velox Training Group pistol standard (2026-12-14) from the user's screenshot of a search summary
    // (research/sources/velox-pistol-standards-summary-screenshot.jpg) and the user's notes: passing hit factor OWB 5.0, IWB 4.5;
    // Virginia count; moving from the 20-yard line is not required; a head shot below the shoulder line counts as a miss. Built like
    // AP Standards. The user confirmed 2026-12-14: every string starts from the holster, and IWB means concealed (why its standard is lower).
    // The user also confirmed one USPSA target, String 2's first 4 rounds to the body, one hit factor over all three strings, a miss at
    // -10 and the magazine loads, and added that reloads need not be from slide lock.
    id: 'imported-velox-pistol-standards', name: 'Velox Pistol Standards', category: 'Reload',
    description: 'Three 6-round hit-factor strings on one USPSA target: a 25-yard Bill drill, body and head shots between 20 and 10 yards around a reload, and head and one-handed shots at 10 yards with a reload. Passing hit factor depends on the holster.',
    courseOfFire: `Target: one USPSA target.

String 1 - 25 yards:
1. Start standing behind the 25-yard line with the handgun loaded and holstered (concealed with an IWB holster).
2. On the signal, draw and fire 6 rounds at the body.

String 2 - 20 to 10 yards:
1. Start standing behind the 20-yard line with the handgun loaded and holstered (concealed with an IWB holster).
2. On the signal, draw and fire 4 rounds at the body from anywhere between the 20- and 10-yard lines. Moving forward is allowed but not required.
3. Perform a mandatory reload.
4. Fire 2 rounds at the head.

String 3 - 10 yards:
1. Start standing behind the 10-yard line with the handgun loaded and holstered (concealed with an IWB holster).
2. On the signal, draw and fire 2 rounds at the head, freestyle.
3. Perform a mandatory reload.
4. Fire 2 rounds at the head, strong hand only.
5. Switch hands and fire 2 rounds at the body, weak hand only.

Scoring: FORMAT
• Hit Factor · Virginia Count
• 18 rounds · 90 points
• Hit factor: the points of all three strings divided by their total time
• A\u00A0= 5, C = 3, D = 1, miss = -10
• Head shots: a hit below the shoulder line counts as a miss

STANDARD
• Pass with an OWB (outside-the-waistband) holster: 5.0 hit factor or higher
• Pass with a concealed IWB (inside-the-waistband) holster: 4.5 hit factor or higher

COURSE RULES
• Reloads do not need to be from slide lock`,
    distanceYards: 25, rounds: 18, scoring: 'Hit Factor', builtIn: true, collection: 'Standard', targetFormat: 'USPSA/IPSC', source: 'Velox Training Group',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Magazine', rounds: 6 }] },
      { title: 'String 2', magazines: [{ label: 'Magazine 1', rounds: 4 }, { label: 'Magazine 2', rounds: 2 }] },
      { title: 'String 3', magazines: [{ label: 'Magazine 1', rounds: 2 }, { label: 'Magazine 2', rounds: 4 }] },
    ],
  },
  {
    // The user's card "Ben Stoeger: Training Group Standards" (2026-12-14; layout from pistoldrillqrc.wordpress.com, REV 18.3, which
    // permits copying), checked against the Safariland article the user linked (research/sources/pstg-standards-safariland.md: PSTG is
    // Practical Shooting Training Group; kneel for M and stand for R; String 6 transfers the pistol to the support hand; String 7 loads
    // exactly 10 and 10 and reloads from slide lock). Scored like the Bill Drill Run Down and the Xray Alpha CQB Assessment: points only,
    // a par time per string. Overtime shots follow the USPSA rulebook (user, 2026-12-14): rule 9.4.6.2's 0.30-second allowance, the hit
    // still scores, with the card's 10-point penalty per shot. Still to check: the target spacing (card 1 yd, article 3 yd edge to edge).
    id: 'imported-stoeger-training-group', name: 'Ben Stoeger Training Group Standards', category: 'Movement',
    description: 'Sixty-eight rounds on three USPSA targets in seven strings from 25 to 7 yards, with kneeling, moving, one-handed and reload strings, each on a par time, passed at 90% of the points.',
    courseOfFire: `Targets: three USPSA targets, 1 yard apart: L (left), M (middle) and R (right).

String 1 - 25 yards:
1. Start standing with the handgun loaded and holstered and hands at your sides.
2. On the signal, draw and fire 2 rounds each at M, L, M, R and M, in that order.

String 2 - 25 yards:
1. Start standing with the handgun loaded and holstered and hands at your sides.
2. On the signal, draw and fire 2 rounds at L.
3. Kneel and fire 2 rounds at M.
4. Stand and fire 2 rounds at R.

String 3 - 25 to 15 yards:
1. Start standing with the handgun loaded and holstered and hands at your sides.
2. On the signal, draw and fire 2 rounds each at L and R.
3. Move to the 15-yard line and fire 2 rounds each at M, R and L.

String 4 - 15 yards:
1. Start standing with the handgun loaded and holstered and hands at your sides.
2. On the signal, draw and fire 2 rounds each at R, M and L, strong hand only.

String 5 - 15 to 7 yards:
1. Start standing with the handgun loaded and holstered and hands at your sides.
2. On the signal, draw and fire 2 rounds each at R and L.
3. Move to the 7-yard line and fire 2 rounds each at M, L and R.

String 6 - 7 yards:
1. Start standing with the handgun loaded and holstered and hands at your sides.
2. On the signal, draw, transfer the pistol to your support hand and fire 2 rounds each at L, M and R, support hand only.

String 7 - 7 yards:
1. Start standing with the handgun loaded and holstered and hands at your sides.
2. On the signal, draw and fire 2 rounds each at M, L, M, R and M, running the gun to slide lock.
3. Perform a slide-lock reload.
4. Fire 2 rounds each at M, L, M, R and M.

Scoring: FORMAT
• Points: A\u00A0= 5, C = 3, D = 1, miss = -10
• 68 rounds · 340 points
• Overtime shots: each shot fired more than 0.30 seconds after a string's par time takes a 10-point penalty, and its hit still scores (USPSA Competition Rules 9.4.6.2)

PAR TIMES
• String 1: 7.5 seconds
• String 2: 7.5 seconds
• String 3: 10 seconds
• String 4: 6 seconds
• String 5: 8 seconds
• String 6: 6 seconds
• String 7: 7.5 seconds

STANDARD
• Pass: 306 points (90%)`,
    distanceYards: 25, rounds: 68, scoring: 'Points', builtIn: true, collection: 'Standard', targetFormat: 'USPSA/IPSC', resourceId: 'stoeger-training-group', sourceUrl: 'https://inside.safariland.com/blog/the-pstg-standards-the-humbler/', source: 'Ben Stoeger',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Magazine', rounds: 10 }] },
      { title: 'String 2', magazines: [{ label: 'Magazine', rounds: 6 }] },
      { title: 'String 3', magazines: [{ label: 'Magazine', rounds: 10 }] },
      { title: 'String 4', magazines: [{ label: 'Magazine', rounds: 6 }] },
      { title: 'String 5', magazines: [{ label: 'Magazine', rounds: 10 }] },
      { title: 'String 6', magazines: [{ label: 'Magazine', rounds: 6 }] },
      { title: 'String 7', magazines: [{ label: 'Magazine 1', rounds: 10 }, { label: 'Magazine 2', rounds: 10 }], note: 'Exactly 10 rounds in each.' },
    ],
  },
  {
    id: 'imported-t1c-cold-start', name: 'T1C Cold Start', category: 'Movement',
    description: 'A ten-round concealment standard combining precision, a reload on the move, and one-handed shots.',
    courseOfFire: `String 1:
1. Start at 10 yards and draw from concealment on the signal.
2. Fire 1 round into each upper 3×3-inch box.
3. While moving toward the 3-yard line, perform a slide-lock reload and fire 6 rounds into the T1C logo area before reaching the line.
4. At the 3-yard line, fire 1 round into the left-hand-only triangle using the left hand and 1 round into the right-hand-only triangle using the right hand.

Scoring: FORMAT
• Time: raw time

STANDARD
• Expert: 10 seconds or less`,
    distanceYards: 10, rounds: 10, scoring: 'Time', builtIn: true, collection: 'Drill', drillType: 'Cold Start', resourceId: 't1c-cold-start', timeLevels: [{ label: 'Expert', atMost: 10 }, { label: 'Below expert' }], source: 'Tier 1 Concealed',
    loadout: [{ title: 'Course loadout', magazines: [{ label: 'Magazine 1', rounds: 2 }, { label: 'Magazine 2', rounds: 8 }] }],
  },
  {
    id: 'imported-three-sevens', name: 'Three Sevens', category: 'Reload',
    description: 'Seven shots at 7 yards in 7 seconds from concealment, on four circles in three sizes (1, 2 and 3 inches).',
    courseOfFire: `String 1:
1. Start at 7 yards with the handgun concealed.
2. On the signal, draw and fire 1 round into the upper-left 1-inch circle.
3. Fire 2 rounds into the upper-right 2-inch circle.
4. Perform a slide-lock reload.
5. Fire 3 rounds into the lower-left 3-inch circle.
6. Fire 1 round into the lower-right 1-inch circle.

Scoring: FORMAT
• Time: raw time

STANDARD
• 7 seconds, with every shot inside its circle
• A shot breaking the line counts as in`,
    distanceYards: 7, rounds: 7, scoring: 'Time', builtIn: true, collection: 'Drill', resourceId: 't1c-three-sevens', timeStandards: [{ label: 'Standard', seconds: 7 }], source: 'Tier 1 Concealed',
    loadout: [{ title: 'Course loadout', magazines: [{ label: 'Magazine 1', rounds: 3 }, { label: 'Magazine 2', rounds: 4 }] }],
  },
  {
    id: 'imported-triple-ten', name: 'Triple Ten Drill', category: 'Accuracy',
    description: 'Thirty rounds at 7 yards, 10 into each of three circles with two reloads; each miss adds half a second.',
    courseOfFire: `String 1:
1. Start at 7 yards with the handgun concealed.
2. On the signal, draw from concealment and fire 10 rounds into each circle, in any order, reloading as each magazine runs dry.

Scoring: FORMAT
• Time: raw time plus 0.50 seconds for each miss

STANDARD
• Level 3: under 13.00 seconds
• Level 2: 13.00 to 29.99 seconds
• Level 1: 30 seconds or more`,
    distanceYards: 7, rounds: 30, scoring: 'Time', builtIn: true, collection: 'Drill', resourceId: 'trex-triple-ten', missPenaltySeconds: 0.5, timeLevels: [{ label: 'Level 3', under: 13 }, { label: 'Level 2', under: 30 }, { label: 'Level 1' }], source: 'T.REX ARMS',
    loadout: [{ title: 'Course loadout', magazines: [{ label: 'Magazine 1', rounds: 10 }, { label: 'Magazine 2', rounds: 10 }, { label: 'Magazine 3', rounds: 10 }] }],
  },
  {
    id: 'imported-xa-cqb', name: 'Xray Alpha CQB Assessment', category: 'Movement',
    description: 'A six-string rifle/pistol assessment spanning 7 to 40 meters with movement, positions, transitions, and reloads.',
    courseOfFire: `String 1 - 40 meters:
1. From standing, fire 2 rifle rounds per target.
2. Move to prone and fire 2 rifle rounds per target.

String 2 - 40 to 20 meters:
1. At 40 meters, fire 2 rifle rounds per target from standing.
2. Move to the 20-meter line and fire 2 rifle rounds per target.

String 3 - 20 to 10 meters:
1. At 20 meters, fire 2 rifle rounds per target from standing.
2. Move to the 10-meter line and fire 2 rifle rounds per target.

String 4 - 10 meters:
1. From standing, fire 3 rifle rounds per target.
2. Transition to the pistol and fire 3 pistol rounds per target.

String 5 - 7 meters:
1. Start standing with an empty rifle aimed through the sights.
2. On the signal, transition to the pistol and fire 3 pistol rounds per target.

String 6 - 7 meters:
1. Start standing with a magazine inserted, bolt locked, rifle on fire, and sights aimed at the target.
2. On the signal, change magazines and fire 3 rifle rounds per target.

Scoring: FORMAT
• Points: each target receives 18 rifle and 6 pistol rounds

STANDARD
• Maximum score = 240 points
• Passing score = 85% or 204 points
• Any round fired after a string's par time counts as a miss.`,
    distanceYards: 44, rounds: 48, scoring: 'Points', builtIn: true, collection: 'Assessment', resourceId: 'xa-cqb', source: 'Xray Alpha',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Rifle mag', rounds: 8, firearm: 'Rifle' }] },
      { title: 'String 2', magazines: [{ label: 'Rifle mag', rounds: 8, firearm: 'Rifle' }] },
      { title: 'String 3', magazines: [{ label: 'Rifle mag', rounds: 8, firearm: 'Rifle' }] },
      { title: 'String 4', magazines: [{ label: 'Rifle mag', rounds: 6, firearm: 'Rifle' }, { label: 'Pistol mag', rounds: 6 }] },
      { title: 'String 5', magazines: [{ label: 'Rifle mag', rounds: 'Empty', firearm: 'Rifle' }, { label: 'Pistol mag', rounds: 6 }] },
      { title: 'String 6', magazines: [{ label: 'Magazine', rounds: 'Empty', firearm: 'Rifle' }, { label: 'Rifle reload', rounds: 6, firearm: 'Rifle' }] },
    ],
  },
  {
    id: 'imported-trex-50-pistol', name: 'T.REX ARMS 50-Round Pistol COF', category: 'Movement',
    description: 'An eight-string pistol assessment combining head-box accuracy, one-handed shooting, reloads, movement, and target transitions from 5 to 20 meters.',
    courseOfFire: `String 1 - 5 meters:
1. Start at compressed ready, standing in front of the left target.
2. On the signal, fire 2 rounds to the head box.

String 2 - 5 meters:
1. Start holstered, standing in front of the middle target.
2. On the signal, draw and fire 2 rounds to the head box.

String 3 - 5 meters:
1. Start holstered, standing in front of the right target.
2. On the signal, draw and fire 2 rounds to the head box using one hand.

String 4 - 10 meters:
1. Fire 1 round on the center target.
2. Fire 2 rounds on the left target.
3. Fire 3 rounds on the right target.
4. Fire 4 rounds on the center target.

String 5 - 10 meters:
1. Start facing uprange.
2. On the signal, turn 180 degrees and fire 5 rounds on the left target.
3. Perform a slide-lock reload.
4. Fire 5 rounds on the right target.

String 6 - 10 to 20 meters:
1. Fire 2 rounds on the left target.
2. Move to the 20-meter position.
3. Fire 2 rounds on the right target.

String 7 - 20 to 20 meters:
1. From the left or right position, fire 2 rounds on each target.
2. Move to the opposite position while reloading.
3. Fire 2 more rounds on each target.

String 8 - 20 to 5 meters:
1. Move toward the 5-meter line and fire 4 rounds on each target in any order.

Scoring: FORMAT
• Hit factor: total points divided by the total time of all strings
• A\u00A0=\u00A05, C\u00A0=\u00A03, D\u00A0=\u00A01, miss\u00A0=\u00A0-10
• 50 rounds · 250 points`,
    distanceYards: 0, rounds: 50, scoring: 'Hit Factor', builtIn: true, collection: 'Assessment', resourceId: 'trex-scorecard', source: 'T.REX ARMS',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Magazine', rounds: 2 }] },
      { title: 'String 2', magazines: [{ label: 'Magazine', rounds: 2 }] },
      { title: 'String 3', magazines: [{ label: 'Magazine', rounds: 2 }] },
      { title: 'String 4', magazines: [{ label: 'Magazine', rounds: 10 }] },
      { title: 'String 5', magazines: [{ label: 'Magazine 1', rounds: 5 }, { label: 'Magazine 2', rounds: 5 }] },
      { title: 'String 6', magazines: [{ label: 'Magazine', rounds: 4 }] },
      { title: 'String 7', magazines: [{ label: 'Magazine 1', rounds: 6 }, { label: 'Magazine 2', rounds: 6 }] },
      { title: 'String 8', magazines: [{ label: 'Magazine', rounds: 12 }] },
    ],
  },
  {
    id: 'imported-trex-50-carbine', name: 'T.REX ARMS 50-Round Carbine COF', category: 'Movement',
    description: 'A seven-string carbine assessment combining ready positions, head-box accuracy, reloads, movement, and target transitions from 5 to 25 meters.',
    courseOfFire: `String 1 - 5 meters:
1. Start at low ready, standing in front of the center target.
2. On the signal, fire 1 round to the head box.

String 2 - 5 meters:
1. Start at high ready, standing in front of the center target.
2. On the signal, fire 1 round to the head box.

String 3 - 10 meters:
1. Fire 1 round on the center target.
2. Fire 2 rounds on the left target.
3. Fire 3 rounds on the right target.
4. Fire 4 rounds on the center target.

String 4 - 10 meters:
1. Start facing uprange.
2. On the signal, turn 180 degrees and fire 5 rounds on the left target.
3. Perform a bolt-lock reload.
4. Fire 5 rounds on the right target.

String 5 - 10 to 25 meters:
1. Fire 2 rounds into the left target head box.
2. Move to the 25-meter position.
3. Fire 2 rounds into the right target head box.

String 6 - 25 to 25 meters:
1. From the left or right position, fire 2 rounds on each target.
2. Move to the opposite position.
3. Fire 2 more rounds on each target.

String 7 - 25 to 5 meters:
1. Move toward the 5-meter line and fire 4 rounds on each target in any order.

Scoring: FORMAT
• Hit factor: total points divided by the total time of all strings
• A\u00A0=\u00A05, C\u00A0=\u00A03, D\u00A0=\u00A01, miss\u00A0=\u00A0-10
• 50 rounds · 250 points`,
    distanceYards: 0, rounds: 50, scoring: 'Hit Factor', builtIn: true, collection: 'Assessment', resourceId: 'trex-scorecard', source: 'T.REX ARMS',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Rifle mag', rounds: 1, firearm: 'Rifle' }] },
      { title: 'String 2', magazines: [{ label: 'Rifle mag', rounds: 1, firearm: 'Rifle' }] },
      { title: 'String 3', magazines: [{ label: 'Rifle mag', rounds: 10, firearm: 'Rifle' }] },
      { title: 'String 4', magazines: [{ label: 'Rifle mag 1', rounds: 5, firearm: 'Rifle' }, { label: 'Rifle mag 2', rounds: 5, firearm: 'Rifle' }] },
      { title: 'String 5', magazines: [{ label: 'Rifle mag', rounds: 4, firearm: 'Rifle' }] },
      { title: 'String 6', magazines: [{ label: 'Rifle mag', rounds: 12, firearm: 'Rifle' }] },
      { title: 'String 7', magazines: [{ label: 'Rifle mag', rounds: 12, firearm: 'Rifle' }] },
    ],
  },
  {
    id: 'imported-trex-carry-pistol', name: 'T.REX ARMS Carry Pistol Assessment', category: 'Movement',
    description: 'A seven-string, 60-round carry-pistol assessment combining bilateral target engagement, one-handed shooting, reloads, turns, and movement from 5 to 25 yards.',
    courseOfFire: `String 1 - 5 yards:
1. Start holstered.
2. On the signal, draw and fire 5 rounds on each target.

String 2 - 7 yards:
1. Start holstered.
2. On the signal, draw using the strong hand only and fire 3 rounds to the right target head box.
3. Fire 3 rounds into the left target.

String 3 - 7 yards:
1. Start holstered.
2. On the signal, draw using the support hand only and fire 3 rounds to the left target head box.
3. Fire 3 rounds into the right target.

String 4 - 10 yards:
1. Start holstered, facing uprange.
2. On the signal, turn 180 degrees, draw and fire 4 rounds into the left target.
3. Perform a slide-lock reload.
4. Fire 4 rounds into the right target.

String 5 - 15 to 15 yards:
1. Start holstered at the left stick.
2. On the signal, draw and fire 3 rounds into the left target.
3. Move to the rightmost position and fire 3 rounds into the right target.
4. Perform a mandatory reload and fire 3 more rounds into the right target.
5. Return to the leftmost position and fire 3 rounds into the left target.

String 6 - 15 to 25 yards:
1. Start holstered.
2. On the signal, draw and fire 3 rounds into each target.
3. Retreat to the 25-yard line and fire 2 rounds into each target.

String 7 - 25 to 5 yards:
1. Start holstered.
2. On the signal, draw and fire 3 rounds into each target.
3. Sprint to the 5-yard line and fire 1 round into each head box.

Scoring: FORMAT
• Hit factor: total points divided by the total time of all strings
• A\u00A0=\u00A05, C\u00A0=\u00A03, D\u00A0=\u00A01, miss\u00A0=\u00A0-10, no-shoot\u00A0=\u00A0-20
• 60 rounds · 300 points

DAY STANDARDS
• Minuteman: 5.0+ HF
• Militiaman: 3.0–4.9 HF
• Prepared Citizen: 1.5–2.9 HF

NIGHT STANDARDS
• Minuteman: 4.5+ HF
• Militiaman: 2.5–4.4 HF
• Prepared Citizen: 1.0–2.4 HF`,
    distanceYards: 0, rounds: 60, scoring: 'Hit Factor', builtIn: true, collection: 'Assessment', targetFormat: 'USPSA/IPSC', resourceId: 'trex-carry-pistol', source: 'T.REX ARMS',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Magazine', rounds: 10 }] },
      { title: 'String 2', magazines: [{ label: 'Magazine', rounds: 6 }] },
      { title: 'String 3', magazines: [{ label: 'Magazine', rounds: 6 }] },
      { title: 'String 4', magazines: [{ label: 'Magazine 1', rounds: 4 }, { label: 'Magazine 2', rounds: 4 }] },
      { title: 'String 5', magazines: [{ label: 'Magazine 1', rounds: 6 }, { label: 'Magazine 2', rounds: 6 }] },
      { title: 'String 6', magazines: [{ label: 'Magazine', rounds: 10 }] },
      { title: 'String 7', magazines: [{ label: 'Magazine', rounds: 8 }] },
    ],
  },
  {
    id: 'imported-trex-close-quarters-rifle', name: 'T.REX ARMS Close Quarters Rifle Assessment', category: 'Movement',
    description: 'A six-string, 60-round rifle assessment combining ready positions, head-box work, a bolt-lock reload, lateral movement, prone and kneeling positions, and advancing fire from 5 to 50 yards.',
    courseOfFire: `String 1 - 5 yards:
1. Start at high ready.
2. On the signal, perform a box drill on the center-left and center-right targets: 2 torso rounds and 1 head-box round on each.

String 2 - 10 to 10 yards:
1. Start at low ready on the center 10-yard line.
2. On the signal, fire 2 rounds to the center-left head box.
3. Move to the left 10-yard position and fire 2 rounds to the far-left torso.
4. Move to the right 10-yard position and fire 2 rounds to the far-right torso.
5. Return to center and fire 2 rounds to the center-right head box.

String 3 - 15 yards:
1. Start at high ready, facing uprange.
2. On the signal, turn 180 degrees and fire 3 rounds to the center-left target and 3 to the center-right target.
3. Perform a bolt-lock reload.
4. Fire 3 rounds to the far-left target and 3 to the far-right target.

String 4 - 25 to 25 yards:
1. Start at low ready in the left position.
2. On the signal, fire 2 rounds to the far-left head box.
3. Move to the right position while firing 2 torso rounds into each center target.
4. From the right position, fire 2 rounds to the far-right head box.

String 5 - 50 to 25 yards:
1. Start at low ready at 50 yards.
2. On the signal, fire 2 torso rounds into each outside target.
3. Drop prone and fire 2 torso rounds into each center target.
4. Sprint to the 25-yard line and fire 2 torso rounds into each outside target.
5. Drop to kneeling and fire 2 torso rounds into each center target.

String 6 - 25 to 10 yards:
1. Start at high ready.
2. On the signal, advance toward the 10-yard line while firing 5 rounds into each outside target.

Scoring: FORMAT
• Hit factor: total points divided by the total time of all strings
• A\u00A0=\u00A05, C\u00A0=\u00A03, D\u00A0=\u00A01, miss\u00A0=\u00A0-10, no-shoot\u00A0=\u00A0-20
• 60 rounds · 300 points

DAY STANDARDS
• Minuteman: 4.0+ HF
• Militiaman: 2.5–3.9 HF
• Prepared Citizen: 1.0–2.4 HF

NIGHT STANDARDS
• Minuteman: 3.5+ HF
• Militiaman: 2.0–3.4 HF
• Prepared Citizen: 1.0–1.9 HF`,
    distanceYards: 0, rounds: 60, scoring: 'Hit Factor', builtIn: true, collection: 'Assessment', targetFormat: 'USPSA/IPSC', resourceId: 'trex-close-quarters-rifle', source: 'T.REX ARMS',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Rifle mag', rounds: 6, firearm: 'Rifle' }] },
      { title: 'String 2', magazines: [{ label: 'Rifle mag', rounds: 8, firearm: 'Rifle' }] },
      { title: 'String 3', magazines: [{ label: 'Rifle mag 1', rounds: 6, firearm: 'Rifle' }, { label: 'Rifle mag 2', rounds: 6, firearm: 'Rifle' }] },
      { title: 'String 4', magazines: [{ label: 'Rifle mag', rounds: 8, firearm: 'Rifle' }] },
      { title: 'String 5', magazines: [{ label: 'Rifle mag', rounds: 16, firearm: 'Rifle' }] },
      { title: 'String 6', magazines: [{ label: 'Rifle mag', rounds: 10, firearm: 'Rifle' }] },
    ],
  },
  {
    id: 'imported-trex-scrambler', name: 'T.REX ARMS Scrambler Assessment', category: 'Movement',
    description: 'A two-string, 28-round pistol-or-rifle assessment built around continuous movement through four positions and repeated engagements on three targets. No make-up shots are allowed.',
    courseOfFire: `String 1 - 10 meters:
1. Start at position A.
2. On the signal, fire 2 rounds into the target directly ahead.
3. Move toward B while firing 2 rounds into the center target.
4. At B, fire 2 rounds into the target directly ahead.
5. Move diagonally to D while firing 2 rounds into the center target.
6. At D, fire 2 rounds into the target directly ahead.
7. Move across to C while firing 2 rounds into the center target.
8. At C, fire 2 rounds into the target directly ahead.

String 2 - 10 meters:
1. Start at position B.
2. On the signal, fire 2 rounds into the target directly ahead.
3. Move toward A while firing 2 rounds into the center target.
4. At A, fire 2 rounds into the target directly ahead.
5. Move diagonally to C while firing 2 rounds into the center target.
6. At C, fire 2 rounds into the target directly ahead.
7. Move across to D while firing 2 rounds into the center target.
8. At D, fire 2 rounds into the target directly ahead.

Scoring: FORMAT
• Hit factor: total points divided by the total time of all strings
• A\u00A0=\u00A05, C\u00A0=\u00A03, D\u00A0=\u00A01, miss\u00A0=\u00A0-10
• 28 rounds · 140 points
• No make-up shots`,
    distanceYards: 0, rounds: 28, scoring: 'Hit Factor', builtIn: true, collection: 'Assessment', targetFormat: 'USPSA/IPSC', resourceId: 'trex-scrambler', source: 'T.REX ARMS',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Pistol / rifle mag', rounds: 14 }], note: 'Use a magazine appropriate for the firearm selected for this run.' },
      { title: 'String 2', magazines: [{ label: 'Pistol / rifle mag', rounds: 14 }], note: 'Use a magazine appropriate for the firearm selected for this run.' },
    ],
  },
  {
    id: 'imported-trex-secondary-pistol', name: 'T.REX ARMS Secondary Pistol Assessment', category: 'Movement',
    description: 'A seven-string rifle-to-pistol assessment combining transitions, movement, a pistol reload, box drills, and head-box work from 5 to 25 yards. Source discrepancy: the header declares 50 pistol and 10 rifle rounds, but the seven written strings total 48 pistol and 10 rifle rounds; the app continues to follow the written 58-round course without inventing shots.',
    courseOfFire: `String 1 - 25 yards:
1. Start with the rifle at low ready.
2. On the signal, fire 2 rounds into the center target.
3. Transition to the handgun and fire 4 rounds into the left target and 4 into the right target.

String 2 - 25 to 15 yards:
1. Start with the rifle at low ready.
2. On the signal, fire 2 rounds into the center target.
3. Sprint to the 15-yard line while transitioning to the handgun.
4. Fire 3 rounds into each outside target.

String 3 - 15 to 5 yards:
1. Start with the rifle at low ready.
2. On the signal, fire 2 rounds into the center target.
3. Advance toward the 5-yard line while transitioning to the handgun, and fire 3 rounds into each outside target while advancing.

String 4 - 10 to 10 yards:
1. Start with the rifle at low ready on the center 10-yard line.
2. On the signal, fire 2 rounds into the center target.
3. Transition to the handgun, move to the left position and fire 3 rounds into the left target.
4. Move to the right position and fire 3 rounds into the right target.

String 5 - 7 yards:
1. Start with the rifle at low ready.
2. On the signal, fire 2 rounds into the center target.
3. Transition to the handgun and perform a box drill on the left and right targets: 2 torso rounds and 1 head-box round on each.

String 6 - 7 yards:
1. Start with the rifle slung and the handgun at compressed ready.
2. On the signal, fire 6 rounds into the left target.
3. Perform a slide-lock reload.
4. Fire 6 rounds into the right target.

String 7 - 5 yards:
1. Start with the rifle slung and the handgun at compressed ready.
2. On the signal, fire 2 rounds into the left head box and 2 into the right head box.

Scoring: FORMAT
• Hit factor: total points divided by the total time of all strings
• A\u00A0=\u00A05, C\u00A0=\u00A03, D\u00A0=\u00A01, miss\u00A0=\u00A0-10, no-shoot\u00A0=\u00A0-20
• 58 rounds · 290 points

DAY STANDARDS
• Minuteman: 5.5+ HF
• Militiaman: 3.5–5.4 HF
• Prepared Citizen: 2.0–3.4 HF

NIGHT STANDARDS
• Minuteman: 5.0+ HF
• Militiaman: 3.0–4.9 HF
• Prepared Citizen: 1.5–2.9 HF`,
    distanceYards: 0, rounds: 58, scoring: 'Hit Factor', builtIn: true, collection: 'Assessment', targetFormat: 'USPSA/IPSC', resourceId: 'trex-secondary-pistol', source: 'T.REX ARMS',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Rifle mag', rounds: 2, firearm: 'Rifle' }, { label: 'Pistol mag', rounds: 8 }] },
      { title: 'String 2', magazines: [{ label: 'Rifle mag', rounds: 2, firearm: 'Rifle' }, { label: 'Pistol mag', rounds: 6 }] },
      { title: 'String 3', magazines: [{ label: 'Rifle mag', rounds: 2, firearm: 'Rifle' }, { label: 'Pistol mag', rounds: 6 }] },
      { title: 'String 4', magazines: [{ label: 'Rifle mag', rounds: 2, firearm: 'Rifle' }, { label: 'Pistol mag', rounds: 6 }] },
      { title: 'String 5', magazines: [{ label: 'Rifle mag', rounds: 2, firearm: 'Rifle' }, { label: 'Pistol mag', rounds: 6 }] },
      { title: 'String 6', magazines: [{ label: 'Pistol mag 1', rounds: 6 }, { label: 'Pistol mag 2', rounds: 6 }] },
      { title: 'String 7', magazines: [{ label: 'Pistol mag', rounds: 4 }] },
    ],
  },
  {
    id: 'imported-trex-intermediate-carbine', name: 'T.REX ARMS Intermediate Carbine Assessment', category: 'Accuracy',
    description: 'A five-string, 40-round carbine assessment testing supported and unsupported positions, reloads, movement, and target transitions from 50 to 300 yards. A barricade is required, and all shooting is performed from the firing line or barricade.',
    courseOfFire: `String 1 - 50 yards:
1. Start at high or low ready at the firing line.
2. On the signal, perform a six-round bill drill on the 50-yard target from standing.

String 2 - 100 yards:
1. Start at high or low ready at the firing line.
2. On the signal, fire 4 rounds into the 100-yard target from kneeling.
3. Reload and drop prone.
4. Fire 2 rounds into the 100-yard head box.

String 3 - 200 yards:
1. Start at the 5-yard start position.
2. On the signal, sprint to the firing line.
3. Perform a six-round bill drill on the 200-yard target from prone.

String 4 - 50 to 200 yards:
1. Start at the 5-yard start position.
2. On the signal, move to the barricade.
3. From supported kneeling, fire 2 rounds to the 50-yard torso, 2 to the 100-yard torso, 4 to the 200-yard torso, 2 to the 100-yard torso, and 2 to the 50-yard torso.

String 5 - 300 yards:
1. Start at the 5-yard start position.
2. On the signal, move to the firing line next to the barricade.
3. Fire 4 rounds into the 300-yard torso from prone.
4. Move to the barricade and fire 2 rounds supported standing, 2 rounds supported kneeling, and 2 rounds supported low kneeling.

Scoring: FORMAT
• Hit factor: total points divided by the total time of all strings
• A\u00A0=\u00A010, C\u00A0=\u00A06, D\u00A0=\u00A02, miss\u00A0=\u00A0-10
• 40 rounds · 400 points

DAY STANDARDS
• Minuteman: 4.0+ HF
• Militiaman: 2.5–3.9 HF
• Prepared Citizen: 1.0–2.4 HF

NIGHT STANDARDS
• Minuteman: 3.5+ HF
• Militiaman: 2.0–3.4 HF
• Prepared Citizen: 1.0–1.9 HF`,
    distanceYards: 0, rounds: 40, scoring: 'Hit Factor', builtIn: true, collection: 'Assessment', targetFormat: 'USPSA/IPSC', resourceId: 'trex-intermediate-carbine', source: 'T.REX ARMS',
    loadout: [
      { title: 'String 1', magazines: [{ label: 'Rifle mag', rounds: 6, firearm: 'Rifle' }] },
      { title: 'String 2', magazines: [{ label: 'Rifle mag 1', rounds: 4, firearm: 'Rifle' }, { label: 'Rifle mag 2', rounds: 2, firearm: 'Rifle' }] },
      { title: 'String 3', magazines: [{ label: 'Rifle mag', rounds: 6, firearm: 'Rifle' }] },
      { title: 'String 4', magazines: [{ label: 'Rifle mag', rounds: 12, firearm: 'Rifle' }] },
      { title: 'String 5', magazines: [{ label: 'Rifle mag', rounds: 10, firearm: 'Rifle' }] },
    ],
  },
];

const printableTargetIds = new Set([
  'imported-baer-standard',
  'imported-ibx-cold-start',
  'imported-manzano-7714',
  'imported-mongolian',
  'imported-p1t-cold-v2',
  'imported-p1t-cold',
  'imported-t1c-cold-start',
  'imported-three-sevens',
  'imported-triple-ten',
]);

export const importedDrills: Drill[] = catalog.map((drill) => ({
  ...drill,
  targetFormat: drill.targetFormat ?? ((printableTargetIds.has(drill.id) ? 'Printable 8.5×11' : 'USPSA/IPSC') as TargetFormat),
}));
