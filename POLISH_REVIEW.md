# Polish review (started 2026-12-23, live copy v570, 121 approved, 20 in review)

The user's goal: the app should feel like one person designed it (the same wording, buttons and graphics everywhere), and a shooter
at the range should record what matters in as few taps as possible. Three parts, in order: 1. house rules and uniformity; 2. the
book and what we measure (45 entries); 3. classifiers, standards, assessments and the other drills (96 entries). Findings of one
part are finished before the next part starts. **Nothing in the app is changed during a review.**

Status key: `[ ]` open, `[~]` shown, awaiting the user, `[x]` done, `[-]` keep as is (the user's call, with their words).

**Where things stand:** Part 1 reviewed 2026-12-23: 36 findings, which are 12 rule breaks or wrong results (R), 20 differences (S)
and 4 ideas (I); plus 14 rules that contradict each other (Q) and 3 things to check on the iPhone (P). R1 is the first one shown.
"Order to show them" is at the end of Part 1.

# Part 1: house rules and uniformity

## 0. The rules file (`.claude/skills/chuting-depot-qc/SKILL.md`)

- Repaired 2026-12-23: the three rules cut in half (a list row's distance, S14; the Scoring card's order, S15; "Your progress",
  S17). Lines moved back together, checked against the file's versions of 2026-12-12; no word changed.
- Rules that contradict each other: section 6.

## 1. What was checked, and how

- **Build:** typecheck passed, web export built, served locally and driven by Playwright (a library that runs a browser by script)
  at 390 x 844 (iPhone 14 size) and 375 x 667 (small iPhone).
- **Every entry (141: 63 classifiers, 14 standards, 8 assessments, 24 drills, 32 Skills), at both sizes:** the page as it opens, the
  page with every folding card open, every scoring page (each string, Results, the Score a run form), and for each Skill the New
  session page and the first rep. 663 screens a size. No page errors, no text past the edge or cut off.
- **Every other screen:** Home, Train and its search, every list and category, Special Challenges, History (empty, filled, a row
  open), Resources and its categories, the file viewer, Range plans (ready-made, build, add entries, a range day, coaching), Create
  a drill and your own drill's page, and the messages (delete, start over, discard, finish the day).
- **Names in History:** one result of every entry (141) loaded at once and each name measured.
- **Side by side:** all entries of a kind next to each other, and all 109 drawings and target pictures the entries show.
- **Saved results:** 21 kinds of result saved through the real pages, then read back in History, Personal bests, the lists and Your
  progress. A run with misses on every scored drill, standard and assessment (46), its Results page compared with History: 45 saved
  and compared; T.REX ARMS 50-Round Carbine was not (my own entry over-filled a string). Scoring worked out by hand is Part 3's job,
  except for the entries in R1.
- **Scans:** every text for words, units, spelling and repeated facts; text sizes, colors, corner rounding, contrast, tap size,
  spacing; the rounds of every scorecard (90) against that string's magazines; every drawing for shape, sharpness, label size and
  lines through labels. All drawing scripts re-run in a scratch copy: the pictures in use come out unchanged.
- **Passed, no finding:** all six text colors come from the theme; contrast is at least 4.6:1 everywhere (the guideline is 4.5:1);
  no page off the text-size scale except the compact Train tiles the user approved; single choices all use the shared Dropdown;
  pills are tags only; drawings keep their shape and are sharp.

**Not checked:** nothing was seen on a real iPhone (section 5 is for the user). Numbers were not compared with the source files
(Part 3), except where the app's own pages disagreed (R2). Wording was not compared with the book (Part 2). VoiceOver (the iPhone's
screen reader) was not run.

## 2. Rule breaks and wrong results

- [~] **R1. Three entries show a different result once they are saved.**
  - Where: P1T Elite Performance Standards when 6 or 7 of its 8 runs pass; Xray Alpha CQB Assessment and Bill Drill Run Down with any miss. The Results page
    is right; History, Personal bests, the lists and Your progress are wrong. P1T Elite with 6 of 8 runs passed: Results PASS,
    History "Fail". Xray Alpha with one miss: Results 235 of 240, History 225. Bill Drill Run Down with two misses: 80 of 90,
    History 60. The other 43 scored drills, standards and assessments agree.
  - The Results pages follow the sources: Xray Alpha "Miss = 0 points" (CQB-Warm-Up.pdf), Bill Drill Run Down "miss = 0", P1T Elite
    "6 out of the 8 runs must be clean & you must have at least one passing run on each stage".
  - Cause: History takes 10 points off for every miss (`src/analytics.ts` `netPoints`), as USPSA does, and wants every run passed
    (`sessionMetric`).
  - Fix: History and the rest read each entry by the same point values and pass mark as its Results page, as they already do for the
    other 43. Saved results are stored right, so old ones correct themselves.
  - Picture: `design/review/polish-R1-saved-result.png`.
- [ ] **R2. T.REX ARMS 50-Round Pistol COF: the page, the scorecard and T.REX's own sheet disagree on rounds.**
  - String 5: the sheet says 3 rounds each side (6), the page and the scorecard 5 and 5 (10). String 7: the sheet and the page say
    12 rounds, the scorecard takes 8, so four hits cannot be entered. The sheet's own hit counts add up to 50 only with 3 and 3.
  - Fix: string 5 becomes 3 rounds, slide-lock reload, 3 rounds; string 7's scorecard takes 12. Only this scorecard of 90 is off.
- [ ] **R3. A run that failed can be the "best".**
  - Three Sevens in 5.40 s with 2 misses (a fail) is the Personal best, with a green "better" arrow, over a clean 6.80 s. The same
    on Manzano 7-7-14 and Monsoon Mongolian (a miss fails) and on BAER, IBX Cold Start, P1T Cold, P1T Cold V2 and T1C (misses are
    only noted). J3 with no pass yet shows a trophy and "Best Fail" in its list row and in Personal bests.
  - Fix (needs the user's choice): only a clean or passing run can be a best; a standard not passed yet shows its most strings
    passed ("Best 4/6"), the way History already writes it.
- [ ] **R4. Bests and trend arrows compare runs that are not alike.**
  - A Bill Drill at 15 yards gets a red "worse" arrow against 3-yard runs, and the best (11.67 HF) does not say its distance. El
    Presidente in Production gets a red arrow against Limited. History rows name the distance but not the division.
  - Rule: like with like (user, 2026-12-06), as Your progress, range-day coaching and the Classifiers list already do.
  - Fix: arrows compare the same distance, division and power factor; Personal bests shows one line for each and names it, copied
    from the Classifiers list (`bestsByDivision`); a classifier's History row names its division, as a drill's names its distance.
- [ ] **R5. The 8 assessment drawings are in the old flat style** (7 T.REX, Xray Alpha CQB).
  - Amber dashed lines, no arrows, "5m" and "STICK" / "FIRING LINE" in capitals, each on a slightly different background, and distance
    numbers 8 to 17.5 points tall where the other drawings have 5 to 7.5.
  - Rules: gray guides, never amber dashes; redraw old flat drawings in the classifier style (2026-11-26); "5 m" with a space (S5).
  - Fix: redraw all 8 like AP Standards and Gateway (scripts in `tools/setup-graphics`), same distances.
- [ ] **R6. Label faults on 11 drawings.**
  - A panel's title line runs through a label on 5 classifiers: 18-05, 18-08 ("4 in"), 23-02 ("1 ft" three times, "T6"), 24-08 ("1
    ft" twice), 25-07 ("T5"). The overlap check does not look at title lines.
  - "... are enlarged below" on 5 (99-28, 99-42, 99-53, 99-57, 99-62): the panel's own title says it (rule, 2026-10-15).
  - Track the A Zone numbers its targets 1 to 4; on every other drawing with positions the number over a target is the position it
    is shot from. "T1" to "T4", as on AP, Gateway and Raven Wing.
  - Fix: redraw the 11, and teach the overlap check about title lines.
- [ ] **R7. Two texts talk about where things came from.**
  - T.REX ARMS Secondary Pistol's description ends "Source discrepancy: the header declares 50 pistol and 10 rifle rounds, but ...".
    A ready-made plan is named "Transitions test: the book's drills".
  - Rules: nothing about where a number came from (2026-10-13), never "the book" (2026-12-10).
  - Fix: remove the first (it stays in the tracker); rename the second "Transitions test: standard drills".
- [ ] **R8. Buttons and links smaller than a fingertip** (rule S13: 44 x 44).
  - HHF link on all 63 classifier score pages (15 tall), Undo and Start over (16), See reps (16), your own drill's Edit / Duplicate
    / Delete and the plan links (16), History's Edit and Delete (34), a row of the reps table (35), chart dots (12 x 12), "Second
    chance used" (31).
  - Fix: same look, a 44-point tap area.
- [ ] **R9. The same fact twice on a page.**
  - PSTG K: "1 yard apart" in the drawing, its caption and the Target line. Billy Drill: each string's distance in its title and
    again in step 1. T.REX ARMS Scrambler: "Use a magazine appropriate for the firearm selected for this run." more than once.
    Classifier Results: "B · Class B". J3's Your progress: "Latest result and passes in your last 5." repeats the column heads.
    One-string score pages repeat hits, points, time and hit factor in a Totals card under the same numbers (about 240 points more
    to scroll).
  - Fix: say each once; on one-string pages the Totals card goes.
- [ ] **R10. Two lists are not in the app's order.**
  - Train's search shows the 32 Skills jumbled (Bar Hop, Movement, Spot to Spot ...); the Skills page runs by training focus. Rule:
    "Train's search lists in the same order". Add entries in a range plan has no order at all: 141 rows, sections mixed.
  - Fix: both use the lists' order; Add entries gets the section headings Train's search has.
- [ ] **R11. Magazines named "Paper array" / "Steel array"** (03-05, 18-07, 99-28). Rule S1: "Magazine 1 (paper array)", "Magazine 2
  (steel array)", as 18-05 has.
- [ ] **R12. List rows that show only the farthest distance.** Rule S14: nearest to farthest ("7–15 yd", as PSTG K, AP and Raven
  Wing show it).
  - Accelerator "25 yd" (targets at 7, 15 and 25), MXAD "12 yd" (5 and 12), Distance Changeup "15 yd" (5 and 15), Bill Drill Run
    Down "25 yd" (25, 10 and 5), Barrel Lean, Into and Out of Position and Unmounted Movement "10 yd" (7 and 10), T1C "10 yd" (moves
    in to 3), P1T Cold "7 yd" (moves in to 3), IBX Pistol Standard "15 yd" (targets 7, 10 and 15 yards from its start line; T1 is
    shot closer while moving).
  - Fix: the row reads the drawing's distances where the course text has none.

## 3. Differences

- [ ] **S1. A button that will not work does not say why.**
  - Scorecards: Next string lets you go on with a string half filled; Results then will not save and names no string ("Enter a raw
    time for every string."), and Back goes only to the last one. "every string" also shows on one-string entries. Create drill
    stays dim without saying the description is missing. A Skills rep keeps Next rep dim until the rep is complete.
  - Recommend: Results names the string and opens it on a tap ("String 3 needs a time"); a dim button always has a line above it
    saying what is missing.
- [ ] **S2. The same button does different things.**
  - Finish on a Skills rep looks ready before the first rep but does nothing. Back on a Skills Results page opens a new empty rep;
    on a scorecard's Results it opens the last string. Save after an edit from History returns to History (time drills) or to the
    entry's page (everything else).
  - Recommend: Finish dim until a rep is in; Back opens the last rep; Save after an edit always returns to History.
- [ ] **S3. The main button sits in two places.** Inside the course card, 314 wide, on 69 entries (standards, assessments, Skills,
  multi-string drills and classifiers); below the card, 350 wide, on 72 (one-string drills and classifiers). Recommend inside the
  card everywhere, where the strings' buttons are.
- [ ] **S4. String titles are written four ways.** With the distance ("String 1 - 7 yards": 8 assessments, Billy, Gateway, PSTG K,
  Velox), plain ("String 1": AP, J3, Norstar, Candle, Wilson, Man Card, Manzano Cold, classifiers), with a name ("String 1 · 3&2
  Drill": Modern Samurai, Raven Wing), "Stage 1" (P1T). Six T.REX titles read "10 to 10 yards". Raven Wing says "stage" and "string"
  on one page. Recommend one form, "String 1 · name or distance" where there is one.
- [ ] **S5. The Scoring card has two designs.** Classifiers: gold dots and folding tiles. Everything else: typed "•" with capital
  headings. Recommend the classifiers' design for all.
- [ ] **S6. Results pages name the same things differently.** Card title "Totals" / "Standard results" / "Results"; time "Total
  time" / "Combined time" / "Combined raw time" / "Combined adjusted time" / "Total raw time"; the verdict "Standard result" /
  "Assessment result" / "Overall result" / "Current result"; class cards "Classification" (gold, your row marked) / "Performance
  classification" (IBX, green, no row marked). The points standards also say "Final score". T.REX's Results page lists Easy and Hard
  mode, which are choices to make before the run. Recommend "Totals", "Total time" (S2's word), "Result", and the classifiers' class
  card.
- [ ] **S7. Numbers are written differently from page to page.** Hit factor has 3 decimals on scorecards, Results and the reps
  table, 2 in History, the lists, bests and Your progress. Times under a second: ".24 s" / "0.98 s". Minus: "-7 pts" on scorecards,
  "−10" elsewhere. "1 rounds", "1 sessions this week". Your progress leaves out "HF" where it writes "s" and "pts". "Group 3 in" can
  break between the number and its unit. Recommend 2 decimals outside the scorecard and Results, a leading zero, the true minus
  sign, and singular words.
- [ ] **S8. A saved result's details differ.** Some standards give Pass / Fail (Gateway, Velox, Billy, Three Sevens, Manzano,
  Mongolian), others do not (AP, Xray Alpha CQB, Bill Drill Run Down, PSTG K, IBX Pistol Standard's level). "Expert (raw 2.10 s)"
  where nothing is added to the time. P1T Elite: "3/8 stages passed" (it has 4 stages, 8 runs). Recommend the verdict or level first
  on all.
- [ ] **S9. Small differences between scoring pages.** Notes: two lines and "What felt good? What should change next time?" on the
  time drills, one line and "What should change next time?" on scorecards, "What did you notice?" on Skills. Firearm hints: Glock 34
  / 19 / 17 / AR-15. "Scorecard" heading 15 px on standards, 18 elsewhere. Power factor lists Minor first on Skills and drills,
  Major first on classifiers. A rep page says "Tap your 8 hits", then "0 of 2 marked", and mixes small capital labels ("TARGET")
  with sentence ones ("Time (seconds)"). The New session page of a drill with parts does not name the part. Recommend one of each.
- [ ] **S10. Skills show the loadout four ways.** "Full" with "N rounds per rep." (4 Skills, the written rule); "Full" with "Round
  count varies with your ..."; "Full" alone; one rep's rounds as the whole loadout (Doubles 8, Distance Changeup 6, Bar Hop 8,
  Practical Accuracy 6, Group Shooting 5), which the rule forbids. Recommend "Full" with "N rounds per rep." wherever the count is
  fixed.
- [ ] **S11. Empty and nothing-found pages.** Your progress has four wordings ("Save 2 results to see a trend." / "Save a session to
  see your hits." / "... your results." / "... your notes."). A search with no match says "No entries match." (Train), "No
  classifiers match." or only "0 entries" / "0 files" (Skills, Drills, Standards, Assessments, Resources), and Add entries shows
  nothing at all. The file viewer says "Pinch to zoom." for PDFs, not for pictures.
- [ ] **S12. Range plans.** A plan with no name is "Untitled plan", "Range plan" and "Range day" on three pages. "Its Skills are
  listed first." shows with no focus chosen. Add entries has its own search box and rows, unlike every other list. Train's tile says
  "0 plans" though ready-made plans are there.
- [ ] **S13. Your own drills have an old page.** Loadout and course are two sections (one card everywhere else); the pass time you
  typed is not on the page; Create a drill starts with 7 yards and 6 rounds typed in (rule I3: typed values start empty).
- [ ] **S14. Time standards are worded six ways.** "8 seconds and under" / "10 seconds or less" / "under 11.5 seconds" / "Finish in
  less than 7 seconds" / "7 seconds, with ..." / "From concealment: 6.00 seconds"; "4.0+ HF" / "6.0 hit factor or higher"; "Passing
  score = 85% or 204 points" / "Pass: 180 points (90%)". Xray Alpha's Scoring card leaves out the point values, rounds and par
  times.
- [ ] **S15. First steps.** Rule S7: the start position, then "On the signal, ...". No signal on IBX Cold Start, IBX Pistol
  Standard, Xray Alpha strings 1 to 4 and eight T.REX 50-Round strings; no start position on Movement, Shooting on the Move, Moving
  Targets, Wide Transitions and Doubles; both in one step on T1C, Hitting the Spot, Go / Stop and Soft Stops. P1T Cold has a rule
  ("MOVEMENT LIMIT: ...") among its steps, where other entries keep rules in the Scoring card. (Where the source gives no start
  position, ask, do not guess.)
- [ ] **S16. Single words.** "centre stand" (Calm Before the Storm); "makeup shots" / "make-up"; "bill drill" / "Bill Drill";
  "support hand only" and "left hand" / "weak hand"; "transfer the pistol" / "handgun"; "10 yd line" / "10-yard fault line"; "high
  thoracic" explained on one P1T page, not the other; OWB and IWB explained on Velox only, ALS and SLS nowhere; Spot to Spot
  Transitions wears a house icon though it is done at the range; "USPSA stages" over Classifiers where the other lists say "Train",
  "63 classifiers" / "entries".
- [ ] **S17. Spacing and small looks.** No gap between the "Target:" line and the first string on 6 entries (8 points elsewhere). A
  one-string course card's first line starts 10 points under the LOADOUT line on classifiers, 2 on drills and Skills. Classifiers'
  filters sit 20 points lower than the other lists', and only its search box opens a list of suggestions. A note under a box sits
  nearer the next box than its own. Drop-downs are 99 points apart in Range plans, 87 in Create a drill. The totals and "No sessions
  yet" touch in an empty History. The small gold line over a page title has two letter spacings. File pictures have corners of 6 and
  tile icons of 12 (rule S12: 8 or 14). Tiles point on with "→" on Home and Continue, "›" on Train. In Your progress "LAST 5 AVG"
  and long dates wrap, and an "s" sits alone on a line in "Average split, by session".
- [ ] **S18. Close sits in two places.** An X at the left on entry pages and in the file viewer, in a row of its own above the
  title; at the right beside the title on score pages and forms. Lists have a back arrow at the left. Recommend the score pages'
  header for entry pages too: title left, X right. It also moves every entry page up by about 60 points.
- [ ] **S19. Names are cut off in History.** 41 of the 141 names end in "..." there, and two pairs look the same: T.REX ARMS
  50-Round Pistol and Carbine ("T.REX ARMS 50-Rou..."), P1T Pistol Cold Standard and its V2 ("P1T Pistol Cold Stand..."). Every list
  lets a long name run onto a second line. Recommend the same in History, Continue and Personal bests.
- [ ] **S20. Small differences between drawings.** Start marks are gold on 03-09, 06-10, 09-10, 13-05 and 25-03, white on 20-01 and
  22-07. The table is tan on 13-05 and 22-04, light gray on the Special Challenges. Moving Targets names its targets in amber, the
  color of distances. An aim line's dots touch "T4" on 25-01. Recommend one of each.

## 4. Ideas (biggest gain for the effort first; each gets a before / after mockup when shown)

- [ ] **I1. Give the steps more room on strings with two or three magazines** (58 entries). The loadout column is 3 points too
  narrow for two magazines side by side, so they stack in a column wide enough for two and the steps get four words a line. Idea:
  the one-magazine column (90 instead of 154) whenever magazines stack; the steps gain 64 points (about 40%) and the pages get
  shorter.
- [ ] **I2. Tap a setup drawing to enlarge it.** Distance numbers are 4 to 7.5 points tall on the phone (normal text is about 9),
  smallest on Mounted Movement and Moving Targets. File pictures already open in a viewer with pinch to zoom; drawings would open in
  the same one.
- [ ] **I3. Plan editor: move, remove and count buttons in one row under the name.** Beside three buttons, "J3 Tactical Pistol
  Standards" takes three lines.
- [ ] **I4. Names for VoiceOver** (the iPhone's screen reader). The back arrow and the + on the lists have no name, and folding
  cards do not say whether they are open.

## 5. For you to check on the iPhone

- [ ] **P1.** Shot times and Splits: tap the box on a rep. Which keyboard opens (letters or numbers), and after typing 1.32 and a
  space, does it stay on numbers? (The app asks for the ordinary keyboard there, because the number pad has no space key.)
- [ ] **P2.** The distance numbers on a setup drawing at arm's length outdoors: El Presidente, and Mounted Movement (goes with I2).
- [ ] **P3.** First shot and Splits on Table Start: Loaded Gun (waiting for approval with proposal #2).

## 6. Rules that contradict each other (the user decides which wins)

Two need a real choice:

- [ ] **Q1. Source credit size.** 10 px (S9, v470) against "12 is the smallest" (S12, v473, later the same day). The app draws 12.
  Recommend 12.
- [ ] **Q2. Captions of 13 Skills drawings.** "An example. Set up ..." (2026-12-15) against "never 'An example. Set a few targets
  ...'", every Skill gets a fixed setup (2026-12-16). Target Transitions, Spot to Spot, Designated Target, Wide Transitions,
  Single-handed, Moving Targets, Movement, Mounted Movement, Hitting the Spot, Shooting on the Move, Go / Stop, Soft Stops, Mock
  Stage. Decide in Part 2, with proposal #7 (fixed setups for the Movement Skills).

In the rest the app follows the newer decision; recommend correcting the older line in the rules file:

- [ ] **Q3.** Later strings show "… · set on string 1" (2026-11-28) / show no line (2026-12-13).
- [ ] **Q4.** Classifier page: Scoring after the procedure, scorecard on the page (2026-11-23) / Scoring above it (2026-12-14), a
  Score a run page (2026-11-28).
- [ ] **Q5.** Every page has a Scoring card (S7) / none where it would only say hit factor (2026-12-14, 13 drills).
- [ ] **Q6.** Your progress holds Common mistakes (S17) / no mistakes feature (2026-12-15).
- [ ] **Q7.** Text sizes and steps of 4 (S12, I4) / the compact Train tiles (17 and 11 px, 10 px padding; user, 2026-12-14).
- [ ] **Q8.** Drills say "Log a result" / the button says "Score a run".
- [ ] **Q9.** "Mark the legs with dots" / "No stand-leg dots" (2026-11-23).
- [ ] **Q10.** "Skills drills use Train buttons" / "Start a session" (S8).
- [ ] **Q11.** Skills Results: "each rep with Edit" (2026-12-09) / tap a row, no Edit links (2026-12-11).
- [ ] **Q12.** Results list hits first / Watch for first on Movement and Stage Skills (2026-12-16; an exception, to be written
  beside it).
- [ ] **Q13.** The Man Card shows its card only (2026-12-08) / the C-zone picture added beside it (2026-12-13).
- [ ] **Q14.** Setup notes: "3 ft downrange" (the example of 2026-11-22) / words in sentences (S5). 12 classifiers mix both on one
  card. The app does not settle this one; recommend words ("3 feet downrange"), short units only in size captions ("3 ft x 3 ft").

## Order to show them

R1, R2, R3, R4, S1, S19, I1, S2, R5, R8, S3, S18, R10, R9, Q1 with Q3 to Q14, R6, S6, S7, S8, S4, S5, S10, R12, S13, S12, I2, S9,
S11, S14, S15, S16 with R7 and R11, S20, S17, I3, I4. Q2 waits for Part 2.

# Notes kept for Parts 2 and 3

- Skills rep pages taller than the visible 759 points: Distance Changeup 776, Confirmation 844, Rhythm 943, Barrel Lean, Low Port
  and Into and Out of Position 1,088, Box, Seated and Table Start 1,187 (Bar Hop also a little).
- Start tiles ask First shot, Splits and Time; Barrel Lean, Low Port and Into and Out ask Time and Shot times (proposal #2). J3's
  Results do not say which strings failed (proposal #5).
- The Man Card's magazines hold 12, 6 are fired: compare with its card. Fractions of a foot are written "7.5 ft" on some drawings
  and "8 ft 3 in" on others: compare with the briefs. A run with a miss still gets a level ("Expert") on IBX Cold Start, P1T Cold,
  V2 and T1C (goes with R3).
- `App.tsx.orig` in the repo root is an old copy of the code that nothing uses. Ask the user before deleting it.
