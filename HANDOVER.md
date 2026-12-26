# Shooting Repository App Handover

Updated: 2026-10-22

## Objective

Continue building and quality-checking the offline-first shooting training app one drill, standard, or assessment at a time. Do not mark an item complete until the user explicitly approves it. Record every material revision and approval in `QC_TRACKER.md`.

The next major design objective is to standardize range setup graphics across the entire app. Every drill, standard, and course of fire should ultimately have a setup presentation that resembles the approved assessment graphics described below.

## Next session (start here)

**2026-12-24: read `QC_HANDOVER.md` first.** Its top has the current state and the order of the remaining work. This file is the list of
what is approved ("Current QC status", below); its other text is older background.


The classifier work goes in series order. Done: 03, 06, 08, 09, 13, 18, 19, 20, 21, 22, 23 and 25 (22-series approved 2026-11-02 to 11-11; 23-series 2026-11-11 to 11-12). 24-01 Can You Strong and Weak Hand approved 2026-11-12; 24-02 approved 2026-11-12 (same layout as 22-01). 24-04 approved 2026-11-14; 24-06 approved 2026-11-18; 24-08 approved 2026-11-22; 24-09 approved 2026-11-22 (24-08 approved 2026-11-22 after corrections; 24-series complete). 99-10 Times Two approved 2026-11-22. Next: then the 99 stages. Wall stages use the shortened-depth view from 21-01 (see the skill file). For each stage: merge the branch into `main` (fast-forward) when the user says so, read the brief (`assets/resources/USPSA/NN-NN.pdf`, all pages: plan views and target/no-shoot detail pages often hold the measurements), build the drawing in `tools/setup-graphics/gNNNN_*.py`, add the `seriesDetails` entry, the scorecard config, the `SetupDiagram` entry and the `interactiveTrexAssessments` id, run the checks, publish the live copy, log in `QC_TRACKER.md`, and send the brief with the update. Read `.claude/skills/chuting-depot-qc/SKILL.md` first: it holds every rule the user has set (overlap check, notes only say what the drawing cannot, no-shoot wedges in briefs, measurements to stand legs or base bars, "target edge", and more).

## Classifier consistency review (2026-11-23)

`CLASSIFIER_CONSISTENCY_REVIEW.md`: every rebuilt classifier checked against its brief (no wrong number found), wording made
uniform across stages (logged in `QC_TRACKER.md`), and 16 open decisions (D1 to D16) from a new-user walkthrough.

## Dotted aim-line cleanup

In progress (`DOTTED_LINES_REVIEW.md`). The user decided to KEEP the dotted aim lines on the 25-series stages (they are useful there) and use
this pass to tidy each stage: captions that repeat the drawing removed, caption wording "Dotted line(s) show(s) where ... point(s).", labels
kept inside their shapes, turned targets drawn with the canted art. Done: 25-01, 25-02, 25-05, 25-06 (and 18-09, whose dotted lines were
removed). Next: 25-07, then 25-08, 25-09. After that, resume the mirrored-stage review at 20-01.

## Mirrored-stage review

Approved mirrored stages are being shown to the user one at a time against the new mirrored-stage rule; progress is in `MIRRORED_REVIEW.md`. Resume with the first `[ ]` or `[~]` item there (next: 20-01), after the dotted aim-line cleanup.

## Current QC status

One hundred and thirty-seven items are approved and complete: seventy-four non-classifier items (the latest: Modern Samurai Black Belt Standards, Billy Drill Standards and Gateway Performance Standards on 2026-12-26, the Into and Out of Position, Low Port, Barrel Lean and Seated Start Special Challenges tiles and the Soft Stops, Movement and Moving Targets Skills sessions on 2026-12-25, the Go / Stop, Shooting on the Move, Hitting the Spot and Mounted Movement Skills sessions and Mock Stage Training on 2026-12-24, the Table Start: Empty Gun Special Challenges tile on 2026-12-23, the Measurement Drill Skills session on 2026-12-22, the Table Start: Loaded Gun Special Challenges tile and the Unmounted Movement Skills session on 2026-12-16, the Rhythm Drill and Designated Target Skills sessions on 2026-12-15, the Target Transitions, Bar Hop, Spot to Spot Transitions, Wide Transitions and Confirmation Drill Skills session on 2026-12-14, the Single-handed Shooting, Group Shooting and Sight Tracking Skills sessions and the Doubles Skills session on 2026-12-12, the Practical Accuracy Skills session on 2026-12-11 and the Trigger Control at Speed Skills session on 2026-12-10; before them Achilles Heel Man Card Drill and Manzano Tactical Cold Standards on 2026-12-08, all ten of the book's standard drills, Weak Hand Only, Strong Hand Only, Criss Cross, El Prez, Blake Drill and Bill / Reload / Bill on 2026-12-08, Bill Drill, 4 Aces, Pairs on One Target and One Per Target on 2026-12-07; before them the Distance Changeup Skills session, 2026-12-05, and the Candle Challenge standard and the Transition Exit / Entry Skills session, 2026-11-30) plus 08-02, 08-03, 09-10, 13-02, 13-05, 13-06, the whole 18-series (18-03, 18-05, 18-07, 18-08, 18-09), the whole 03-series (03-03, 03-05, 03-07, 03-08, 03-09, 03-18), the whole 06-series (06-03, 06-04, 06-05, 06-10), 13-04, the whole 19-series (19-01, 19-02, 19-04), the whole 20-series (20-01, 20-02, 20-03), 21-01, the whole 22-series (22-01, 22-02, 22-04, 22-06, 22-07), the whole 23-series (23-01, 23-02), 24-01, 24-02, 24-04, 24-06, 24-08, 24-09, 99-08, 99-10, 99-11, 99-12, 99-13, 99-19, 99-28, 99-42, 99-46, 99-53, 99-57, 99-62 and the whole 25-series (25-01 to 25-09, approved 2026-10-09 to 10-14). the 03-series was finished 2026-10-15 and the 06-series finished 2026-10-17; 08-02 Steeler Standards was approved 2026-10-18 and 08-03 Six on 2026-10-18; 09-10 on 2026-10-20; 13-02 on 2026-10-20; 13-05 on 2026-10-20; 13-06 on 2026-10-20; 18-03 on 2026-10-21; 18-05 on 2026-10-21; 18-07 on 2026-10-21; 18-08 on 2026-10-21; 18-09 on 2026-10-22; 19-01 on 2026-10-22; 19-02 on 2026-10-28; 19-04 on 2026-10-29; 20-01 on 2026-10-29; 20-02 on 2026-10-29; 20-03 on 2026-10-30; 21-01 on 2026-11-02; 22-01 and 22-02 on 2026-11-02; 22-04, 22-06 and 22-07 on 2026-11-11; 23-01 on 2026-11-11; 23-02 on 2026-11-12; 24-01 and 24-02 on 2026-11-12; 24-04 on 2026-11-14; 24-06 on 2026-11-18; 24-08, 24-09 and 99-10 on 2026-11-22; 99-08 and 99-11 on 2026-11-24; 99-12, 99-13, 99-19, 99-28, 99-42, 99-46, 99-53 and 99-57 on 2026-11-25; 99-62 on 2026-11-26 (all 63 classifiers now built and approved); the Wilson 5x5 Skill Test is in Standards as a placeholder (source and text in place; setup drawing and timed scorecard to build); the classifiers are finished (all 63 built and approved); the next work is the non-classifier items still in review. (The user retracted approval of the classifiers on 2026-10-09 and then re-approved them one at a time. Setup-diagram rules live in `.claude/skills/chuting-depot-qc/SKILL.md`: 6 ft barrier proportion when the brief gives no height, no heights stated in the app, and send the stage brief with every update.)

- T.REX ARMS 50-Round Pistol COF
- T.REX ARMS 50-Round Carbine COF
- T.REX ARMS Carry Pistol Assessment
- T.REX ARMS Close Quarters Rifle Assessment
- T.REX ARMS Scrambler Assessment
- T.REX ARMS Secondary Pistol Assessment
- T.REX ARMS Intermediate Carbine Assessment
- Xray Alpha CQB Assessment
- IBX Tactical Cold Start
- P1T Pistol Cold Standard
- P1T Pistol Cold Standard V2
- T1C Cold Start
- AP Standards (approved 2026-11-26)
- J3 Tactical Pistol Standards (approved 2026-11-26)
- P1T Elite Performance Standards (approved 2026-11-26)
- Raven Wing Limited Patch Standards (approved 2026-11-26)
- Norstar Tier 1 Challenge (re-approved 2026-11-26)
- IBX Pistol Standard (approved 2026-11-26)
- Manzano Tactical 7-7-14 Drill (approved 2026-11-26)
- Monsoon Tactical Mongolian Drill (approved 2026-11-26)
- Three Sevens (approved 2026-11-26)
- Triple Ten Drill (approved 2026-11-26)
- BAER Standard (approved 2026-11-26; in the Drills section)
- Wilson 5x5 Skill Test (approved 2026-11-26)
- Candle Challenge (approved 2026-11-30)
- Gateway Performance Standards (approved 2026-12-26; three strings each passed at their own hit factor, read string by string everywhere; a head shot that drops into the body is a miss)
- Billy Drill Standards (approved 2026-12-26; three 6-round strings at 25, 15 and 7 yards, 25 first; hits by taps, each outside the A zone adds its seconds; pass at 10 seconds or less)
- Modern Samurai Black Belt Standards (approved 2026-12-26; four drills at 3, 7, 7 and 25 yards from concealment; each string earns a belt by its time, and the run the lowest of the four; a miss, or a time over the Blue belt par, fails)
- Transition Exit / Entry Skills session (approved 2026-11-30; the model for other Skills drills)
- Distance Changeup Skills session (approved 2026-12-05; tap hits per rep, no-shoot on the far target)
- Trigger Control at Speed Skills session (approved 2026-12-10; guided rep logging and Hit patterns card approved the same day)
- Practical Accuracy Skills session (approved 2026-12-11)
- Doubles Skills session (approved 2026-12-12; goal line with the 0.25 s split goal at 7 yd, redesigned Results page)
- Sight Tracking Skills session (approved 2026-12-12; a note per rep instead of clean or not clean, no target photo, tips before rep 1; coaching suggests it when results point to grip)
- Group Shooting Skills session (approved 2026-12-12; mistakes Pushed the gun, Jerked the trigger, Group in the wrong spot, Under-confirmed)
- Single-handed Shooting Skills session (approved 2026-12-12; Strong hand and Weak hand parts)
- Confirmation Drill Skills session (approved 2026-12-14; no mistakes to log, What to watch for card, Your results comparing the three levels)
- Wide Transitions Skills session (approved 2026-12-14; four mistakes: Overswing, Not target focused, Shot dragged, Broke shot early; shots dragged on or off need at least two clear hits, approved 2026-12-23)
- Spot to Spot Transitions Skills session (approved 2026-12-14; one part, done with the unloaded gun; six mistakes)
- Bar Hop Skills session (approved 2026-12-14; course step 3 asks for one fluid run; the description asks for moving in depth as well as laterally)
- Target Transitions Skills session (approved 2026-12-14; caption "An example."; seven mistakes, each said once; logged as hits only since 2026-12-15; shots dragged on or off need at least two clear hits, approved 2026-12-23)
- Rhythm Drill Skills session (approved 2026-12-15; three tap targets of 2 rounds, hits read for transitions, target split asked every rep and carried over, fastest split on Results; no call; shots dragged on or off need at least two clear hits, approved 2026-12-23)
- Designated Target Skills session (approved 2026-12-15; Targets asked 3 to 6; logged as hits only, coaching read from the hit pattern; two full magazines; shots dragged on or off need at least two clear hits, approved 2026-12-23)
- Unmounted Movement Skills session (approved 2026-12-16; fixed setup scored by hit factor, steel popper or a paper one, Watch for first on Results)
- Measurement Drill Skills session (approved 2026-12-22; Measure taps shot 1 then shot 2 for the muzzle rise; Return is one notes box)
- Table Start: Loaded Gun Special Challenges tile (approved 2026-12-16; pick up and fire, 2 at each of 3 targets, scored by hit factor; the redrawn folding table; its dragged and scattered hit reading approved 2026-12-23)
- Table Start: Empty Gun Special Challenges tile (approved 2026-12-23; pick up, load and fire, 2 at each of 3 targets, scored by hit factor; compared with Table Start: Loaded Gun; shots dragged on or off read with the Target order, approved 2026-12-23)
- Seated Start Special Challenges tile (approved 2026-12-25; stand up from a chair, draw and fire, 2 at each of 3 targets, scored by hit factor; the chair in the table's finished look)
- Barrel Lean Special Challenges tile (approved 2026-12-25; lean out past a barrel stack, then two partial targets from position 2, scored by hit factor; poor hits read position by position, a hit on a line scored as the higher zone)
- Low Port Special Challenges tile (approved 2026-12-25; draw, kneel and shoot two targets through a low port, scored by hit factor; the average first shot leads Results)
- Into and Out of Position Special Challenges tile (approved 2026-12-25; one target standing, down to a low port for two, and back up to the first, scored by hit factor; poor hits read position by position; with it, the makeshift port and vision barrier line on every drill that has one)
- Mock Stage Training (approved 2026-12-24; informs only: nothing is saved, What to watch for sits on its own page, a step with nothing to log on a range day)
- Mounted Movement Skills session (approved 2026-12-24; fixed setup scored by hit factor; the first with the movement hit reading and "As you improve")
- Hitting the Spot Skills session (approved 2026-12-24; fixed setup scored by hit factor, an 18 in opening 2 yd past the fault line, poor hits read position by position)
- Shooting on the Move Skills session (approved 2026-12-24; fixed setup scored by hit factor, the hits fired on the move read against those fired standing still; the make-up shots every Skill scored by hit factor takes)
- Go / Stop Skills session (approved 2026-12-24; four positions in the order 1 2 1 3 1 4 1, 14 rounds, scored by hit factor; the description and the "What to work on" line in the user's words)
- Moving Targets Skills session (approved 2026-12-25; fixed setup scored by hit factor, the popper counted as down on every rep, the kind of mover and one target order chosen for each session)
- Movement Skills session (approved 2026-12-25; fixed setup scored by hit factor, the pages' own advice, no mistake read from the hits)
- Soft Stops Skills session (approved 2026-12-25; fixed setup scored by hit factor, the hits fired at position 2 read against those fired stopped)
- One Per Target (approved 2026-12-07; the book's standard drills: hit-factor scoring with a distance choice, setup drawing, no par times)
- Pairs on One Target (approved 2026-12-07; one target, no drawing)
- 4 Aces (approved 2026-12-07; reload from slide lock, as on the other reload drills)
- Bill Drill (approved 2026-12-07)
- Bill / Reload / Bill (approved 2026-12-08)
- Blake Drill (approved 2026-12-08)
- El Prez (approved 2026-12-08)
- Criss Cross (approved 2026-12-08)
- Strong Hand Only (approved 2026-12-08)
- Weak Hand Only (approved 2026-12-08; the last of the book's ten standard drills)
- Manzano Tactical Cold Standards (approved 2026-12-08; Cold starts)
- Achilles Heel Man Card Drill (approved 2026-12-08; Cold starts)
- Accelerator skill builder (approved 2026-11-25; hit-factor scorecard, target photos and hit patterns)
- MXAD skill builder (approved 2026-11-25)
- Track the A Zone skill builder (approved 2026-11-25)
- USPSA classifier 03-03 Take 'em Down
- USPSA classifier 03-05 Paper Poppers
- USPSA classifier 03-07 Riverdale Standards
- USPSA classifier 03-08 Madness
- USPSA classifier 03-09 On the Move
- USPSA classifier 03-18 High Standards
- USPSA classifier 06-03 Can You Count
- USPSA classifier 06-04 Fluffy's Revenge 1
- USPSA classifier 06-05 Fluffy's Revenge 2
- USPSA classifier 06-10 Steely Speed VII
- USPSA classifier 13-04 The Roscoe Rattle
- USPSA classifier 25-01 Return to Monke
- USPSA classifier 25-02 Look at Me I Am the Captain Now
- USPSA classifier 25-03 Let Him Cook
- USPSA classifier 25-04 We Did Our Homework
- USPSA classifier 25-05 It's All Porta the Plan
- USPSA classifier 25-06 They All Count
- USPSA classifier 25-07 Absolute Cinema
- USPSA classifier 25-08 We Lost Hero or Zero
- USPSA classifier 25-09 Descent Into Madness
- USPSA classifier 08-02 Steeler Standards
- USPSA classifier 08-03 Six
- USPSA classifier 09-10 Life's Little Problems
- USPSA classifier 13-02 Down The Middle
- USPSA classifier 13-05 Tick-Tock
- USPSA classifier 13-06 Too Close For Comfort
- USPSA classifier 18-03 We Play Games
- USPSA classifier 18-05 No Need To Believe In Either Side
- USPSA classifier 18-07 Someone Is Always Willing To Pay
- USPSA classifier 18-08 The Condor
- USPSA classifier 18-09 I Miss That Kind of Clarity
- USPSA classifier 19-01 HI Jinx
- USPSA classifier 19-02 HI Way Robbery
- USPSA classifier 19-04 HI Cost of Living
- USPSA classifier 20-01 Wish You Were Here
- USPSA classifier 20-02 Deja Vu
- USPSA classifier 20-03 Deja Vu All Over Again
- USPSA classifier 21-01 8 x 3 Trigger Freeze
- USPSA classifier 22-01 Righty Tighty
- USPSA classifier 22-02 Lefty Loosey
- USPSA classifier 22-04 Calm Before the Storm
- USPSA classifier 22-06 Blues Don't Care
- USPSA classifier 22-07 Cross Road Blues
- USPSA classifier 23-01 THS Short Course
- USPSA classifier 23-02 This Could Be the Greatest Night of Our Lives
- USPSA classifier 24-01 Can You Strong and Weak Hand
- USPSA classifier 24-02 This Is More Better Now
- USPSA classifier 24-04 The Thrill of the Bill Drill
- USPSA classifier 24-06 Surely You Can't Be Serious
- USPSA classifier 24-08 And Now for Something Completely Different
- USPSA classifier 24-09 Tres Cajas
- USPSA classifier 99-08 Melody Line
- USPSA classifier 99-10 Times Two
- USPSA classifier 99-11 El Presidente
- USPSA classifier 99-12 Take Your Choice
- USPSA classifier 99-13 Quicky II
- USPSA classifier 99-19 Payne's Pain
- USPSA classifier 99-28 Hillbillton Drill
- USPSA classifier 99-42 Fast'n Furious
- USPSA classifier 99-46 Close Quarter Standards
- USPSA classifier 99-53 Triple Play
- USPSA classifier 99-57 Bookout's Boogie
- USPSA classifier 99-62 Bang and Clang

P1T Elite Performance Standards, Raven Wing Limited Patch Standards, and IBX Pistol Standard have now been revised and are in review alongside Monsoon Tactical Mongolian Drill, AP Standards, and J3 Tactical Pistol Standards. Manzano Tactical 7-7-14 Drill remains in review while the user adds page 2 to its reference PDF. Do not mark any in-review item complete without explicit user approval. The Secondary Pistol source says 60 rounds in its header, but its written strings total 58. The user explicitly approved the app's written-string-based 58-round implementation; retain the discrepancy note for provenance.

The three newly revised USPSA-style standards follow the assessment page pattern:

- P1T Elite uses eight par-time entries, requires 6 of 8 passing runs and at least one passing run for every stage, and includes the source equipment-time adjustments.
- Raven Wing uses separate par-time entries for Unkindness and Treachery.
- IBX uses an interactive 9-round hit-factor calculator and reports the source's Novice, Intermediate, Advanced, and Expert classifications.

Their setup assets are `assets/ui/raven-wing-limited-setup.png` and `assets/ui/ibx-pistol-standard-setup.png` (P1T's and J3's one-target drawings were removed 2026-12-08). AP also uses the shared T.REX target artwork through its setup PNG.

`Hold-Off Transition` is deferred and removed from the drill catalog; its PDF remains in Resources. Norstar Tier 1 Challenge was approved 2026-10-03 (par-time worksheet with tier selector; its one-target setup drawing was removed 2026-12-08). PMM Warm-Up was removed from the app on 2026-11-26 at the user's request. Do not mark an in-review drill complete without the user's explicit approval; Manzano Tactical 7-7-14 was removed on 2026-11-26 and restored the same day to the Drills section at the user's request; not yet reviewed.

## Approved range-setup graphic standard

Treat the completed assessment setup graphics as the app-wide source of truth for visual style. Reuse or adapt these assets before inventing a new visual system:

- `assets/ui/trex-50-pistol-setup.png`
- `assets/ui/trex-50-carbine-setup.png`
- `assets/ui/trex-carry-pistol-setup.png`
- `assets/ui/trex-close-quarters-rifle-setup.png`
- `assets/ui/trex-scrambler-setup.png`
- `assets/ui/trex-secondary-pistol-setup.png`
- `assets/ui/trex-intermediate-carbine-setup.png`
- `assets/ui/xray-alpha-cqb-setup-v2.png`

The T.REX Close Quarters Rifle graphic is the most useful general-purpose master because it already contains the target stands, dashed range guides, firing markers, and distance labels. Adapt it by removing unneeded elements and changing target count, spacing, and distances.

Visual requirements:

- For every USPSA/IPSC setup, reuse the shared target-and-stand artwork in `assets/ui/uspsa-target-trex-standard.png`. This asset is extracted from the approved T.REX assessment graphics. Do not redraw or approximate the USPSA silhouette when this asset can be placed directly.
- Add only course-specific overlays to the shared target, such as a 4×4-inch P1T head-box zone or a 3×5-inch J3 zone. Preserve the underlying target proportions, layered cardboard, stand, edge highlights, and shading.
- Dark green-black textured background matching the app.
- Cardboard-brown USPSA/IPSC targets (since 2026-12-08; `tools/setup-graphics/cardboard.py`) on gray stands with restrained light edge highlights.
- Amber dashed guides and amber distance labels.
- Gray horizontal firing-position markers.
- Clean landscape composition with generous but purposeful spacing.
- Distances should be approximately proportional whenever practical. Nearby distances such as 7m and 10m should appear close together; larger intervals should have visibly larger gaps.
- Show only elements required to understand the setup. Remove irrelevant targets, sticks, lateral lines, positions, labels, and decorative details.
- Use exact source units and distances. Do not convert meters to yards or vice versa unless the user asks.
- Keep graphics readable and compact on mobile; avoid large empty areas above or below the useful diagram.
- Use the same visual treatment for drills, standards, and assessments so they feel like one product.
- If no authoritative setup exists, make a conservative diagram from confirmed course requirements and leave uncertain details out.

Setup graphics are registered in `src/components/SetupDiagram.tsx`. Raster assessment diagrams live in `assets/ui/` and are mapped through `imageDiagrams` with an accurate aspect ratio and short note.

## Approved assessment page pattern

Use these conventions when applicable:

0. Source document button (and "Source:" line) directly below the stat tiles, above Setup. This applies to every entry.
1. Setup graphic directly below the assessment metadata and source button.
2. Scoring section directly below Setup.
3. Keep the upper Scoring card concise and scan-friendly. Use labeled groups or short point-value lines instead of dense paragraphs.
4. Course of Fire & Loadout follows Scoring.
5. Do not include a second text-only setup box beneath Course of Fire & Loadout when the setup graphic already communicates it.
6. Combine each string's instructions and compact magazine loadout in one card/row.
7. Do not repeat a total round count in a string heading or closing sentence when the adjacent loadout already shows it.
8. Retain operationally necessary round instructions inside the course text, such as “fire 2 rounds per target.”
9. Place raw-time and scoring inputs below each string.
10. When applicable, allow String by string or End of course scoring. Raw time remains required for every string.
11. Calculate points, total time, and hit factor automatically.
12. Put Assessment totals after the strings.
13. If the source provides performance classifications, place them below Assessment totals.
14. If the source provides Easy/Hard modes, place them below the classifications under Course options.
15. Do not invent classifications, difficulty modes, penalties, missing strings, or unresolved round counts.
16. Do not show the old XLSX action button on these assessment pages.

The interactive assessment implementation is in `src/components/FiftyRoundWorksheet.tsx`. Assessment source data and string loadouts are in `src/data/importedDrills.ts`.

## Approved tap-on-target hit logging (approved 2026-12-05)

Use this on every scorecard that scores A, C, D and M hits, and for optional per-rep hits in Skills sessions:

1. A "Tap hits on the target" button opens the shared tap target (`TargetTapPad` in `src/components/HitPatterns.tsx`); one pad per target.
2. Zones follow the USPSA Competition Rules (September 2026), Appendix B1, p. 87, stored in `src/data/uspsaTargetZones.json` (cm); the
   picture is drawn from the same numbers by `tools/setup-graphics/uspsa_tap_target.py`. Head outside its A box scores C. A
   hit scores the highest zone its hole touches (user, 2026-12-25, rule 9.5.2; `scoreOf` in `src/data/uspsaTarget.ts`): the 9 mm hole
   touching a line takes the higher zone, and one touching the target's outer scoring line still scores (D, or C on the head); wholly on
   the 0.5 cm non-scoring border, which lies outside the 45 x 75 cm of scoring lines, or off the target it is a miss (red dot). A no-shoot hung over a target (`noShoot`)
   counts NS (dark dot), and scores too where the hit also touches the target (9.5.3). Hard cover on both sides (`hardCover`, 2026-12-24,
   Shooting on the Move) is black up to the A zone; a hit wholly on it is a miss (rule 9.1.6.1).
3. Quick tap places a numbered dot; press and hold (0.3 s) shows the magnifier (what the hit scores, the 9 mm hole to scale) to place or move a shot; a swipe
   still scrolls. The tip on it shows once, on the first tap target opened.
4. "n of N marked · A · C · D · M" under the target; amber outline "Undo last" and "Clear all" buttons side by side.
5. The A, C, D, M boxes fill in from the taps and can still be typed. Saved runs keep `tapHits`; the drill page's Hit patterns card draws
   the last 5 tapped runs and gives advice (pattern rules and advice text are the app's own, marked as clues, not proof).

## Magazine artwork standard

- Pistol magazines use `assets/ui/magazine-loaded-card-v2.png` and `assets/ui/magazine-empty-card-v2.png`.
- Rifle magazines use `assets/ui/rifle-magazine-card-mirrored.png`.
- Both now use a graphite-gray family. The loaded pistol magazine retains the amber/orange cartridge cue.
- `src/components/MagazineLoadout.tsx` renders the same versioned pistol assets on web and mobile.
- Keep compact loadout artwork small enough that the course instructions remain the visual priority.

## Navigation and organization

- The Classifiers list has a search box with live suggestions under it (up to six matches; punctuation and spaces ignored), a Group by choice (Series by year, Movement, Targets), section headers with counts, the existing Targets and Movement filters, and a "Full scorecard" marker driven by `interactiveTrexAssessments` in `App.tsx`. Add each newly rebuilt classifier id to that list and it gets the marker.

- Home contains three vertically stacked cards: Train, Resources, History.
- Train contains Drills, Cold Starts, Standards, Assessments, and Skills.
- Cold Starts contains IBX Tactical Cold Start, P1T Pistol Cold Standard, P1T Pistol Cold Standard V2, and T1C Cold Start. The original P1T standard appears immediately before V2. Cold Start and Assessment list entries omit leading icon tiles; their Train collection cards retain the snowflake and clipboard icons. Cold Start entries are not duplicated under Drills or Standards.
- Content is further separated by target format where applicable.
- Assessment list cards use `clipboard-outline`, not the Movement footprints icon.

## Key files

- `App.tsx` — navigation, lists, detail modal, scoring placement, and page layout.
- `src/data/importedDrills.ts` — imported drills, standards, assessments, instructions, and loadouts.
- `src/data/skillBuilderDrills.ts` — skill-builder material.
- `src/components/FiftyRoundWorksheet.tsx` — interactive multi-string assessment scoring.
- `src/data/parTimeStandards.ts` — the pass/fail standards: each string's par time and shots, the levels and the pass marks.
- `src/components/MagazineLoadout.tsx` — full and compact loadout artwork.
- `src/components/SetupDiagram.tsx` — setup-graphic registry and code-drawn legacy diagrams.
- `src/data/resources.ts` — source documents and printable resources.
- `QC_TRACKER.md` — authoritative QC checklist and dated change log.

## Validation commands

Run after meaningful changes:

```powershell
npm run typecheck
npx expo export --platform web
```

To serve the app on the local network:

```powershell
npx expo start --web --lan --port 8081
```

Then determine the computer's current Wi-Fi IPv4 address and open `http://<wifi-ip>:8081` on the mobile device. The address changes when the network changes.

## Workflow for the next chat

1. Read this file and `QC_TRACKER.md` before editing.
2. Ask which pending item the user wants to QC, or begin with AP Standards.
3. Compare the app entry with its supplied source resource.
4. Bring its setup graphic and page structure into alignment with the approved assessment standard.
5. Preserve all confirmed course and scoring information; flag uncertain source details instead of guessing.
6. Run type checking and a web export.
7. Let the user inspect it on mobile/web.
8. Mark the item `[x]` only after explicit user approval.
9. After an item is approved and marked complete, commit its updates and push them to the active Git workflow branch.

Suggested opening prompt for a new chat:

> Continue the Shooting Repository app QC workflow. Read `HANDOVER.md` and `QC_TRACKER.md` first. Use the approved T.REX assessment setup graphics as the app-wide visual standard for every drill, standard, and COF. Continue one pending item at a time and only check it off after I explicitly approve it.

## Input standard (tap to type)

Every single-line input uses the shared `Field` (`src/components/Ui.tsx`) or `WorksheetField` (`FiftyRoundWorksheet.tsx`), both of which select the existing value on tap through `selectAllOnWeb`. Never store a typed zero as a default: leave zero-valued boxes empty with a `placeholder="0"`. Any new input must use one of these two components.

## Classifiers

All 63 official USPSA stage briefs are bundled in `assets/resources/USPSA/` and registered in `src/data/classifierResources.ts`. 03-09 is the reference implementation: the interactive scorecard config lives in `FiftyRoundWorksheet.tsx` (`classifier0309Config`), the setup graphic generator pattern is described in the tracker, and class (GM 95, M 85, A 75, B 60, C 40, D below) uses `src/classification.ts` with preloaded HHFs from `src/data/classifierHhf.ts` (primarily the 2025 recommended values; CM 25-03 has its later published division HHFs). Add a config, a setup graphic, and a detailed entry in `src/data/classifiers.ts` for each further classifier.

Scoring by string (approved 2026-12-05): a classifier with more than one string (13: 03-07, 03-09, 03-18, 06-03, 08-02, 13-04, 18-03, 18-08, 18-09, 24-01, 24-04, 99-13, 99-46) has a "Score string N" button under each string in the Stage procedure & loadout tile, as on standards and assessments: division, power factor and scoring mode on the string 1 page, Enter back to the page ("✓ Entered", "Edit string N", NEXT on the next string), Results with stage totals and Classification after the last string, "Results and save" if Results was closed unsaved. A single-string classifier keeps "Score a run". A new multi-string classifier follows this.

## Stages with walls or vision barriers (newest guidance: build every wall stage on `tools/setup-graphics/scene.py` (one oblique drawing: dimensions on the slanted lines, faint 4-ft floor grid and ground shadows; NO person silhouette and NO blocked-view shading, since the user rejected both because they could imply a required start position; see `g2504_we_did_our_homework.py`); the user calls 03-09 the mark to meet)

A top-down plan alone makes vision barriers hard to read. For every stage that has walls or barriers, the setup graphic puts the to-scale plan first, then the enlarged target row where the target area is crowded, then an angled view that draws walls as tall panels (use `render_oblique` in `tools/setup-graphics/angled.py`, as in `g2503_let_him_cook.py`; the parallel-projection look is much cleaner than the perspective `render_angled`), followed by the to-scale plan and, where the target area is crowded, an enlarged panel with numbered measurements and a plain-language key. Setup graphics are generated by the scripts in `tools/setup-graphics/`.


## Continuing the classifier workflow in a new chat (written 2026-10-14)

How each classifier is done, one at a time (full rules in `.claude/skills/chuting-depot-qc/SKILL.md`; read it first):
1. Read the stage brief PDF in `assets/resources/USPSA/NN-NN.pdf` (render pages with `pdftoppm`); work out positions from the build diagram (fit a homography to the red floor outline, keep every printed number as printed, flag every interpretation).
2. Draw the setup picture with a script in `tools/setup-graphics/` built on `scene.py` (see `g2501_return_to_monke.py` for the newest, most complete example: whole-stage view plus enlarged views, covers, poppers, no-shoots). Targets are always full width; no barrier heights are stated; no person silhouette; no mention of "the brief" in app text.
3. Add the stage to `seriesDetails` in `src/data/classifiers.ts` (or a hand-written branch for unusual ones), a config in `src/components/FiftyRoundWorksheet.tsx`, an entry in `src/components/SetupDiagram.tsx` (with the picture's aspect ratio) and the id in `interactiveTrexAssessments` in `App.tsx`.
4. Run `npm run typecheck` and `npx expo export --platform web`, publish the live review copy (steps in the skill), and send the user the stage's brief pages and PDF with every update.
5. Log the work in `QC_TRACKER.md` as `[~]` (in review); mark `[x]` only after the user's explicit approval.
Target art available in `scene.py`: hard covers `left`, `rside`, `lowx`, `highx`, `diag`, `sides`; stacked no-shoot stack; side no-shoots `nsR`/`nsL`; inverted target with white no-shoot; poppers (full and mini, drawn from a photo); barrel stacks. Not yet built: mini-popper plates other than the ones above, plate racks, swingers or other steel.

## Changes made 2026-10-15 (apply to every new classifier)
- Popper art redrawn from the user's photo (shared `Scene.popper`); stand-less no-shoot over two targets is `Scene.ns_face` (full target size).
- Classifier pages: Setup notes and Scoring are tap-to-open cards with bullet points (`src/components/ClassifierInfo.tsx`), Setup notes first; the section is "Stage procedure & loadout"; a single string is labelled "Course of fire".
- No fact appears twice on a page; captions carry only what the drawing cannot show.
