# Practical Shooting Training: what the book says (working notes)

Source: *Practical Shooting Training*, Ben Stoeger & Joel Park. The user's page photos (190 of them, pp. 77-226, and Level 4 pp. 229-328 added 2026-12-14) are in
`assets/resources/Practical Shooting Training/`. Written 2026-12-08, after reading every page on file, at the user's request: "become an
expert in everything the book says. Use this information as much as possible, when considering design ideas and practical application
for the utility of this app." Everything here is in our own words, with page numbers. Short phrases in quotation marks are the book's.
Read this before designing coaching, hit reading, standards or any Skills feature, and cite the page in the code comment.

Other files that already hold parts of the book:
- `src/data/skillSessions.ts`: each Skills drill's mistakes and fixes (from Corrections/Cues).
- `SKILL_BUILDER_COACHING.md`: Cues, Corrections, Evolution and Tips for the drills reviewed so far.
- `src/data/practicalShootingStandards.ts`: the Level 2 and 3 standard drills and par times (pp. 79-80, 141-142).

Not on file: Level 1, the general information section (including how to scale drills for dry fire), the "Training Philosophy" section
the drills refer back to, and some Level 4 pages (see section 6). Ask the user for photos before relying on those.

## 1. How the book is built

- **Levels.** Level 2 aims at USPSA B class (p. 77); Level 3 at Master or Grand Master (p. 139). Each level repeats the same drills with
  harder goals: the Level 2 page comes first (pp. 81-133), the Level 3 version later (pp. 143-226).
- **Workload.** Level 2: regular dry fire plus occasional live practice; most people get the draw and reload standards within about a
  month of dry fire five days a week (pp. 78, 80). Level 3: daily or near-daily dry fire, regular live practice, about 20,000 rounds a
  year, for a few years (pp. 140, 142).
- **Mindset at Level 2** (p. 77): don't measure yourself against top shooters' best videos; hit the book's times instead. Learn that a
  "good enough" sight picture is often better than a perfect one, and start learning predictive shooting.
- **Standards tables** (pp. 79, 141): par times at 3, 7, 10, 15 and 25 yards for One Per Target, Pairs on One Target, 4 Aces, Bill
  Drill, Bill/Reload/Bill, Blake Drill, El Prez, Criss Cross, Strong Hand Only and Weak Hand Only, on three targets 1 yard apart.
  Pass = a clean repetition 9 times out of 10; one attempt means little. Red dot: take 5% off the times at 15 yards and over; major
  power factor: another 5% (an Open gun: 10%). Add time for a surrender start, facing uprange or an unloaded start.
- **Level 2 live goals** (p. 78): learn to control the gun at full trigger speed (about 0.2 s splits) and hold the A zone at 5 yards;
  El Prez in 7 seconds.
- **Every drill page** has the same parts: Purpose/Goal, setup, Instructions, Cues, Corrections, Evolution, Tips and a progress tracker
  with columns Date, Drill, Time, Hit Factor, Notes (so the book tracks hit factor on most drills).

## 2. Ideas the whole book rests on

- **You hit where you look.** Look at one exact spot, about the size of a coin, not the target's outline or colour (pp. 87, 151, 97,
  101). If the eyes go to the front sight or dot, hits climb, because the sights are not brought back down to the spot (p. 151).
- **Feel the hands.** The accuracy drills are grip drills first. Pay attention to how the gun feels in the hands rather than how the
  sight picture looks; once you feel a push happen, you stop doing it (pp. 81, 87, 151, 155).
- **Reactive vs predictive shooting.** Reactive: fire each shot when you see the sights return (Practical Accuracy: splits of about 0.3
  to 0.6 s; faster means you shot to a rhythm without seeing, slower means you over-confirmed, p. 151). Predictive: fire faster than
  you can consciously decide, on close and easy targets (Doubles: as fast as you can pull the trigger, p. 153). Don't shoot predictive
  while moving, off balance or in awkward positions (pp. 193, 197-198, 225).
- **Aiming schemes / confirmation** (pp. 125-127, 211-213, developed by Hwansik Kim): 1 = feel only, no look; 2 = fire when the colour
  of the sight crosses the aiming area; 2.5 = sight seen but a little misaligned; 3 = dot stopped and round, or front sight aligned in
  the notch. More confirmation takes longer and hits cleaner. Knowing how much sight picture you can trade for speed on each target is
  one of the most important skills (p. 213). Match the scheme to the target: fast on the close one, disciplined on the far one
  (Accelerator, pp. 105, 171-173); "take your time in a hurry" (Distance Changeup, p. 110).
- **Recoil control takes little force.** The muzzle only rises a little; the usual fault is over-correcting it (Measurement Drill,
  pp. 215-216). Let the gun "quiet down" between pairs (p. 91).
- **Relax.** Tension in the firing hand causes trigger freeze (pp. 93, 155, 180); tense or raised shoulders cause over-swung
  transitions with hits trending to one side (pp. 99, 163, 113, 222).
- **Process, not outcome.** Shoot with your eyes, not your ears (p. 173). Recall what you saw as each shot broke (p. 164). Even with a
  great target, ask whether you could have fired sooner (p. 151; "Could I have been shooting sooner?", p. 163).
- **Movement.** Gun up and sights in view as you enter a position (pp. 117, 189); stop on soft, short steps, feet wide, knees bent,
  weight 50/50, ready to move again (pp. 118, 190, 206); move athletically, enough to get winded (pp. 117, 190); the "laser" rule for
  the muzzle (p. 118); "the movement serves the shooting" (p. 194); video yourself if no partner (pp. 191, 207).

## 3. Reading the hits

The book's correction pictures (pp. 88, 92, 150) show a main group with a tail of hits leaving it one way. What each tail usually
means (right-handed shooter; mirror left and right for a left-handed one):

| What the hits do | Usual cause | Pages |
| --- | --- | --- |
| Tail low and left | The firing hand moves (pushes) the gun as it fires; pushing into the expected recoil | 82, 88, 92, 95, 144, 148, 150, 157 |
| Tail high | Too little support-hand pressure, or the eyes moved onto the sights | 88, 92, 150 |
| String from low left to high right | The grip changes during the string: pushing as it fires and losing support-hand pressure. "Quite common" at Level 2 | 92 |
| Whole group a little to one side | Small changes to grip pressure and trigger-finger placement | 150 |
| Small group in the wrong place | Sights or zero; have a friend shoot the gun to check | 82 |
| Hits trend to one side after transitions | Over-swinging: relax the shoulders | 99, 163 |
| Hits pattern in the direction of a wide transition | Over-driving: brake earlier; stop tracking the sight | 166 |
| Hits trend in the direction you are moving | Sight-focused instead of target-focused | 186, 197-198, 288, 296 |
| Hits dragged onto the edge (between targets, edge D, C, A perforation) | Firing before the gun arrives: see the sights on the target first | 161, 172 |
| Hits dragged off | Eyes left the target before the last shot | 98, 172 |
| Widely scattered, no pattern | Use a more precise aiming scheme; on movement, wait for the sight picture | 163, 206 |
| Swinging target hit low | The eyes follow its slower lower part | 115, 184 |
| Sporadic hits near barriers | Look through the barrier, not at it | 202 |

Rules for reading: flyers "can, and will, still happen"; judge by where most hits go and look for patterns, then connect them to how
the hands felt as each shot broke (pp. 89, 152, 155). Patterns are clues, not proof.

## 4. Distance and what to expect

- **Groups open concentrically with distance** (pictures at 7, 15 and 25 yards, pp. 89, 93, 152, 155): a tight cluster at 7, wider at
  15, wider again at 25, still centred, with a stray or two.
- **Group Shooting**: all A's at 25 yards with no time limit; 100% on a reduced target such as a USPSA head box also matters (pp. 81,
  143). At least a five-shot group tests consistency.
- **Practical Accuracy**: draw and six shots, all A's at 15 yards in under 4 s (Level 2, p. 87) or under 3 s (Level 3, p. 149); then
  from any distance (p. 151).
- **Doubles**: hold the A zone at 7 yards at splits under 0.25 s (Level 2, p. 91); as fast as you can pull the trigger at 7 yards, and
  predictive pace out to 15 yards (Level 3, p. 153). Farther back, accept some dropped points and learn how scoring should change your
  aiming (pp. 93, 155).
- **Level 2 control**: hold the A zone at 5 yards at about 0.2 s splits (p. 78).
- **The user's standard (2026-12-08)**: on Practical Accuracy and Doubles, a group about the size of a fist (about 4 in) at 7 yards;
  at about 25 yards, all A's.
- **In the app (built 2026-12-08, `src/data/hitGoals.ts`)**: Practical Accuracy, Doubles, Group Shooting and Trigger Control at Speed
  ask for the distance (7, 10, 15 or 25 yd). Goals, never pass or fail (user: "The purpose is simply to identify trends and short falls
  in technique"): 7 yd a group about the size of a fist (4 in); 10 yd an open hand print, about 7 in (user: all A's at 10 yd was "a little
  under zealous. The zone is pretty large vertically"; the A zone is about 6 in wide but 11 in tall. Scaling the fist by 10/7, as groups
  open in proportion to distance, gives 5.7 in; the user asked for a size people can picture: "Something like and open hand print makes
  more sense"); 15 and 25 yd every hit an A. The same scaling would give 8.6 in at 15 yd and 14.3 in at 25 yd, so all A's
  there is tighter side to side than a scaled fist (and at 25 yd tighter both ways). The hit-reading table above (section 3) is what the
  ovals' lines and the "View hit pattern trends" tile say (`bookReading` in `src/data/hitPatterns.ts`).
- **Read from the aim point (user, 2026-12-09)**: the shooter aims center mass, so the app reads each group of hits from the A zone's
  middle (the book: "you hit where you look", one exact coin-sized spot, pp. 87, 151), not from the tightest cluster. The amber goal
  ring is placed round as many hits as it holds (consistency). Most hits away from the aim point points to the fundamentals: grip
  pressure and trigger-finger placement (p. 150); a small group always in the same wrong place, the sights or zero (p. 82). The
  book gives no size for "on the aim point"; the app uses about an inch (our reading). It gives no number of hits for a trend either,
  only "Be looking at where the majority of the hits are going" and "Flyers can, and will, still happen" (pp. 89, 152): since 2026-12-23
  the app names a direction only from 3 hits up that chance does not explain (our reading, `src/data/hitGroups.ts`). On photos of 12 of
  its targets that agrees with the book's words except on three: the two "high" ones (pp. 88, 92) read high right, and the 25 yard
  group on p. 93, about 1.6 in low, reads low. The book has no picture for a straight-low group (only low left), so the app says so
  there.

## 5. The drills on file, in one line each

Pages are Level 2 / Level 3. Times and setups the app uses are in `src/data/skillBuilderDrills.ts`.

- Group Shooting (81-83 / 143-144): untimed groups. Press slowly and continuously until the shot breaks, accepting some wobble (p. 83).
- Trigger Control at Speed (85-86 / 147-148): gun mounted, finger off the trigger, shot under 0.25 s. Fix the hand and the trigger
  finger; more attention on the sights won't help (p. 148).
- Practical Accuracy (87-89 / 149-152): draw, six reactive shots. Grip drill first.
- Doubles (91-93 / 153-155): four pairs at full trigger speed, finger relaxed between pairs; watch the sights in recoil.
- Single-handed Shooting (95-96 / 157-158): both hands; push-down is the main fault; aim with discipline though it feels slow; hold the
  gun upright (canting moves the point of impact at distance); lots of one-handed dry fire, above all with a dot.
- Target Transitions (97-99 / 159-164): mixed targets; lead with the eyes; pick the most aggressive scheme that still works.
- Spot to Spot Transitions (101-102 / 167-168): dry, eyes only, spot to spot, then with the gun.
- Transition Exit / Entry (103-104 / 169): two targets 3 yards apart at 10 yards; exit then entry.
- Accelerator (105-106 / 171-173): near and far targets, 2 each, reload, 2 each; par 8 s, then 6 s; transitions over about 0.5 s
  (0.4 s at Level 3) usually mean late eye exits.
- Distance Changeup (109-110 / 175-177): two near targets and a partial farther back; par 5 s, then 3.5 s.
- MXAD (113-114 / 179-180): 6 on the 5-yard target, 2 on the 12-yard one; all A's under 4 s, then 2.75 s (+0.5 s far-first).
- Moving Targets (115-116 / 183-184): track the spot you want to hit; sequence movers to avoid waiting.
- Movement, Mock Stage Training (117-122 / 209-210): see section 2; in mock stages, look for the big-picture trends and ask which
  mistakes repeat and which drills would fix them. Page 210 adds that the point is to observe your abilities under varied circumstances
  and find weak points in technique or mindset to train, and to keep changing the stage: a new order every run, other start positions,
  other styles (one-handed, kneeling, prone).
- Confirmation Drill (125-127 / 211-213): single shots at 5 yards from a low start, ten reps per confirmation level; it measures, it
  does not train.
- Sight Tracking (131 / 217): no target; watch the sights in recoil while changing hand pressure.
- Classifier Training (133): repeat a classifier; aim for over 60% of the national high hit factor with no penalties.
- Wide Transitions (165-166), Designated Target (181-182), Bar Hop (185-186), Unmounted / Mounted Movement (189-194), Hitting the Spot
  (195-196), Shooting on the Move (197-198), Track the A Zone (201-203), Go / Stop (205-207), Measurement Drill (215-216), Rhythm Drill
  (221-223: El Prez array 1 yard apart, 7 yards at most, even rhythm, training only), Special Challenges (225-226: don't shoot
  predictive in awkward positions; don't over-return the gun; the sample, drawn again on p. 327: position 1 right behind a barrel stack
  with an open target beyond it, position 2 with two targets, the left with hard cover on both sides, the right behind a no-shoot).

## 6. Level 4 (pp. 229-328, photos saved 2026-12-14)

Level 4's goal is "Achieve Competitive Excellence" (p. 229): someone already near the top who trains every day and wants to be
consistent. Each drill repeats with a harder goal, as at Level 3. Notes below are only what is new or different from Levels 2 and 3.

- **Workload** (pp. 230, 232): daily or near-daily dry fire, frequent live fire, about 50,000 rounds a year, five days a week for years.
  Dry-fire draw about 0.7-0.8 s, reload under 1 s. Live: about 0.2 s splits with control, hold the A zone at 10 yards, confident
  predictive pairs at 15 yards and beyond, El Prez in about 5 s.
- **Standards tables** (pp. 231-232): the same ten drills, three targets 1 yard apart, 9 clean runs out of 10. The same red dot, major
  and Open adjustments as Level 3. Not used in the app (no par times, user 2026-12-06). The dry-fire table's rows are printed out of line
  in places (Strong Hand Only is slower dry than live at 7 and 10 yards), so read it with care.
- **Marksmanship** (pp. 233-248): Group Shooting adds a head box and occasional groups out to 50 yards; Trigger Control at Speed stays
  under 0.25 s; Practical Accuracy wants all A's at 25 yards under 3 s and adds partial targets (hard cover each side of the A zone) and
  one-handed strings; Doubles wants A's at 7 yards at full speed and A's or close C's at 20 yards shot predictively, and adds doubles
  while leaning, kneeling or crouching; Single-handed Shooting adds predictive shooting at 7 yards and in, and "gun on a table" starts.
- **Transitions** (pp. 251-276): Target Transitions adds vertical changes inside arrays and the most aggressive scheme that still works
  ("paint the A zone", then "react to colour"), with dry aiming before and between live sets; Wide Transitions (90 degrees or more:
  "fast then slow"); Accelerator par 5 s, hit factor 10 or more, targets at 7, 15 and 25 yards; Distance Changeup par 3 s (2.75 s with a
  dot); MXAD all A's under 2.3 s; Designated Target suggests 3 to 5 targets (developed by Hwansik Kim).
- **Movement** (pp. 277-309): Moving Targets adds sequencing complex movers (swingers hit low); Bar Hop should "sound like" four targets
  at 10 yards or less; Unmounted Movement positions at least 5 steps apart, out of breath after 4-5 reps; Mounted Movement 1-4 steps
  apart, blend positions, switch to reactive shooting while off balance; Shooting on the Move (pp. 295-296) adds changing how fast you
  move from rep to rep and comparing hit factors over a number of runs to see how fast still gives acceptable hits. **Soft Stops** (pp. 303-305) is new at Level 4: three
  positions, the middle one shot without fully stopping; the feet stop for a moment while the body (the shoulders, on video) keeps
  moving; shoot target-focused and reactive there. Track the A Zone (pp. 299-301) and Go / Stop (pp. 307-309) read much as at Level 3; Go / Stop adds
  "false" steps, ones that only turn your body around instead of taking you where you are going, to be cut out (pp. 307-308).
- **Full Stage Training** (p. 312; Level 4's name for Mock Stage Training; pp. 310-311, its start, not on file): change the order every
  run until you can pick an order, see it and shoot it without hesitating; alternate start positions and styles (one-handed, kneeling,
  prone); alternate an aggressive run, your match pace and a safe run. The point is to spot the big-picture patterns.
- **Special Drills** (pp. 313-328): Confirmation Drill (313-315), Sight Tracking (319), Measurement Drill (317-318) and Rhythm Drill
  (323-325) are the same text as pp. 211-223. Classifier Training (p. 321): over 95% of the national high hit factor with no penalties,
  and 100% on a cold run as a stretch goal ("For those seeking a real challenge, your goal is to shoot 100% on your "cold" run."; it does not
  say what makes a run cold). Special Challenges (pp. 327-328) changes one thing from p. 225: Level 4 says to optimise
  predictive shooting for each scenario and not to be afraid to try it, where Level 3 warned against it in awkward positions.
- **Not on file for Level 4:** pp. 236, 246, 249-250, 257-258, 264, 268, 272, 282, 286, 289-290, 293-294, 297-298, 302, 306,
  310-311, 316, 320, 322, 326. From the pages around them, most look like progress trackers or blank pages; those whose text matters are 264 (the end of Transition Exit /
  Entry, also missing at Level 3 as p. 170) and 310-311 (the start of Full Stage Training).
