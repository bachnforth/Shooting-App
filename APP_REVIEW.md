# App-wide review (2026-12-12, live copy v452, 108 approved)

One pass over every approved entry and the screens around them, looking for rule breaks, differences between builds that do
the same kind of thing, and ideas to make the app look better and easier to use. Done from `REVIEW_HANDOVER.md`. **Nothing in
the app was changed during the review.**

Status key: `[ ]` open, `[~]` shown, awaiting the user, `[x]` done, `[-]` keep as is (the user's call, with their words).

## 1. What was checked, and how

- **Build:** typecheck passed; web export built; served locally and driven by Playwright (a library that runs a browser by
  script) at 390 x 844 (iPhone 14 size) and 375 x 667 (small iPhone).
- **Every entry page (128: the 108 approved plus the 20 Skills in review, for the shared screens):** a full-page screenshot and
  the page text, once as it opens and once with every folding card opened (Scoring, Setup notes and their tiles).
- **Scoring pages opened on 12 entries,** one or more of every kind: Blake Drill, IBX Tactical Cold Start, Triple Ten, BAER,
  4 Aces, Accelerator, J3, Take 'em Down, Wilson 5x5, T.REX 50-Round Pistol, The Roscoe Rattle, IBX Pistol Standard, Achilles
  Heel Man Card, Doubles, Transition Exit / Entry, P1T Elite.
- **New-user walks done end to end:** Blake Drill at 10 yd twice, then Your progress (one 10 yd line, right numbers: 8.24 and
  8.39); J3 string by string, string 2 edited after Enter, Results, Save, "Saved to History.", History line and rounds (18);
  Doubles session, 3 reps tapped, one "Not clean" with a mistake, Results, Save; Riverdale Standards (03-07) at Open / Major,
  Results, class, History; IBX Tactical Cold Start logged; a result deleted (the confirm dialog works on the web). History's
  rounds count was right after each save (30, 54, 88). Opening a file from Resources showed the viewer (a PDF draws blank in a
  desktop browser, see P4).
- **Word scans** on the rendered text (not the code). Results:
  - "book", page numbers, "as drawn", "per the diagram", "plate edge", "crossed", "Metric target", a height without "high",
    "long" in a wall size, "String 1" on a one-string classifier, "Magazine 1" on a one-magazine string: **0**.
  - "brief": 63, all the classifiers' allowed button "Open the official stage brief (PDF)".
  - "set": 26, all the verb "to place" (no "set" meaning a string). "strip": 2 (25-07 and 25-01 hard covers "leave a strip the width of
    the A zone": a part of a target, not the shooting area). Not findings.
  - In Skills: "fail" words 3. Distance Changeup's "pass through" is not a verdict; Doubles' and Practical Accuracy's "Push the
    pace to the point of failure" are the user's own words (`QC_TRACKER.md` 2026-12-08). Not findings. Class goals only in Skills
    still in review (Group Shooting, Moving Targets, Single-handed, Target Transitions, Mock Stage).
  - Found: "Practical Shooting Training" named inside a coaching line (R1), "source-defined" (R2).
- **Terms and variants** (a table of every repeated label): S1 to S6.
- **Card order** of every approved page, grouped by kind: S7, S10 and the notes under them.
- **Controls:** every single choice seen was a `Dropdown`; pills only as tags (and the kept Clean / Not clean and mistake
  buttons). Every box seen was empty with a "0" or "0.00" hint (the classifier A box fills itself in, as approved).
- **Look** (code count): 22 font sizes (7 to 35), 19 corner roundings (1 to 24 and 999), 11 color codes outside
  `src/theme.ts` plus 4 see-through ones (S12).
- **Contrast:** gray text on the card 6.9:1, amber on dark 7.9 to 8.8:1, dark text on amber buttons 8.8:1: all pass WCAG (the web's
  accessibility guideline: at least 4.5:1). White on amber would fail (2.1:1) but is not used for text. The weak spot is size,
  not color: 7 to 9 px text (S12).
- **Tap size** (Apple asks for 44 x 44 points): the Close (X) and back buttons are 36 x 36, the tab bar items 39 tall, the
  boxes 42 tall (S13).
- **Wrapping at 375 wide:** no text runs off the screen on the 12 pages and scoring pages checked.
- **Pictures:** all 93 drawing scripts (plus `k_movement.py`'s five pictures) re-run in a scratch copy: every one rebuilt its picture byte for byte and passed the
  overlap check. The 8 `cardboard_masters.py` pictures (T.REX, Xray Alpha) were not re-run: the script reads an old commit that
  this shallow copy of the repository does not hold. 10 scripts still write pictures the app no longer uses (old one-target
  sketches); harmless. `aspectRatio` matched the file for 106 of 107 pictures (R5). Sharpness: S11.

**Not checked:** nothing was seen on a real phone (the P list is for you). Numbers were not re-checked against the sources (as
the handover says). Contact sheets compared all 128 pages by eye at small size, so a small difference on one page could be
missed. Ideas have no mockups yet: each mockup is made when its idea is shown.

## 2. Rule breaks

- [x] **R1. The book is named inside a coaching line (all 63 classifiers).** Line removed (user, 2026-12-12: "Just remove the 'training goals'. The class percentages are already provided for each classifier."); v454.
  - Where: every classifier's scoring page, Classification card, last line: "Training goal (Practical Shooting Training): shoot
    the classifier consistently without penalties, over 60% of the HHF for B class and over 85% for Master and Grandmaster."
    (`src/components/FiftyRoundWorksheet.tsx:678`).
  - Rule: "never 'the book', 'not from the book' or page numbers in app text" and "Never write 'the brief' or say where a number
    came from". The source credit at the foot of a page is the only place a source is named.
  - Book (p. 133, Level 2; Level 3 page): "You should be able to consistently execute the classifier without incurring penalties.
    Your goal is to consistently shoot over 60% of the national high hit factor." Level 3: "... over 85% of the national high hit
    factor." Ours alone: tying 60% to "B class" and 85% to "Master and Grandmaster" (the book ties them to its Levels 2 and 3).
  - Fix: "Training goal: shoot the classifier consistently without penalties, over 60% of the HHF (B class) and then over 85%
    (Master)." One line, no source.
  - Picture: `design/review/R1-classification-card.png`.
- [x] **R2. J3's Scoring card says where its par times came from.** Fixed as proposed (user, 2026-12-12: "Fix J3 as recommended"); v454.
  - "Pass/Fail using the source-defined par time for each string" (J3 only).
  - Rule: as R1 ("say where a number came from").
  - Fix: "Pass/Fail: every string within its par time" (Manzano Cold Standards' wording).
- [x] **R3. The three approved one-target Skills have no "Target:" line.** Done the user's way (2026-12-12: "Instead of the target line, just include a blurb in the description that as proficiency increases at closer ranges the shooter should continue to increase range"): each description ends "Start at 7 yards, and move back as you become proficient at closer ranges, out to 25 yards."; v455. Group Shooting (in review) to get the same.
  - Doubles, Practical Accuracy, Trigger Control at Speed (and Group Shooting, in review): the page never says what target or what
    distance; the distance is chosen on the session's set-up page.
  - Rule: "A one-target entry says its target in a 'Target:' line at the top of the course of fire (the Man Card Drill and book
    drill wording: 'Target: one USPSA target ...')", everywhere in the app.
  - Fix: copy the book drills' line: "Target: one USPSA target at 7, 10, 15 or 25 yards."
- [x] **R4. The ten book drills put Distance second on the scorecard.** Done (user 2026-12-12: "Yes, make the swap"); Distance now first; v456.
  - One Per Target, Pairs, 4 Aces, Bill Drill, Bill / Reload / Bill, Blake, El Prez, Criss Cross, Strong Hand, Weak Hand: Power
    factor first, Distance second. BAER's form and the Skills set-up page put Distance first.
  - Rule: "Picked with the shared Distance drop-down, first on the form".
  - Fix: swap the two drop-downs on the shared hit-factor scorecard when a drill has distance choices.
- [x] **R5. Xray Alpha CQB's drawing is cut off at top and bottom.** Done (user 2026-12-12: "Yes, fix it"); aspectRatio 1.423; v457.
  - `SetupDiagram.tsx` gives `aspectRatio: 1.5`; the file is 1496 x 1051 (1.42). The picture is drawn "cover", so about 5% of its
    height is cropped.
  - Rule: "After regenerating an image, recompute its aspectRatio".
  - Fix: `aspectRatio: 1.423`.
- [x] **R6. "Unable to open resource" never shows on the web or the home-screen app.** Done (user 2026-12-12: "Yes, make the fix"); shared `notice()`; v458.
  - `App.tsx:1449` uses the phone-only dialog (`Alert`), which shows nothing on the web, so a file that fails to open gives no
    message. Its text also says "Try sharing it from the resource library again", which is wrong when opened from an entry page.
  - Rule: one way to do a thing; `confirmThen` (`src/components/Ui.tsx`) already shows dialogs on the web.
  - Fix: a shared `notice()` beside `confirmThen` (plain `alert()` on the web); text "This file could not be opened. Try again."
  - Re-checked 2026-12-12: the phone app is the home-screen web app, so PDFs and pictures open in the in-app viewer, which already
    falls back to the browser's own display if drawing fails. This message runs only if the file itself cannot be loaded at all
    (rare: for example, offline before the file was ever saved). Low impact; the fix is a tidy-up.
- [x] **R7. Classifier list: a tag on every row that says nothing.** Done (user 2026-12-12: "Yes, fix it"); tag, suggestion check icon and intro line removed, search spacing as other lists; v459.
  - "Full scorecard" (a check mark tag) is on all 63 rows: it marked rebuilt stages, and every stage is rebuilt now. The page also
    says the count twice ("63 active classifiers." under the title and "63 CLASSIFIERS" above the list).
  - Rule: "Show only what applies to an entry (no unused filters, boxes, labels or notes)" and "each fact in one place".
  - Fix: drop the tag and the line under the title (the count above the list stays, as in the other lists).
- [x] **R8. Classifier Scoring card repeats the description.** Done (user 2026-12-12: "Yes, fix it"); folded card shows title only; v460.
  - All 63: the description says "A 16-round, 80-point, two-string Virginia Count stage ..." and the folded Scoring card shows
    the tags "Virginia Count · 16 rounds · 80 points" further down the page (checked: all 63 repeat all three facts).
  - Rule: "Never repeat a fact in two places on a page".
  - Fix: the Scoring card shows only its title when folded, like every other Scoring card.
- [x] **R9. Assessment captions repeat their drawings, and Xray Alpha says "IPSC targets".** Done (user 2026-12-12: "Yes, fix it"); captions removed, Secondary Pistol keeps "The center target is a tuxedo target."; v461.
  - All 8: a caption under the drawing restates the drawn labels ("Three targets spaced 5 meters apart, with firing markers at 5,
    10, and 20 meters and a 20-meter lateral boundary."). Xray Alpha: "Two scorable IPSC targets ..." for USPSA targets.
  - Rules: notes give "ONLY what cannot be read from the setup drawing"; "call it a 'USPSA target'".
  - Fix: remove each caption, or keep only what the drawing cannot show (a barricade is required, Intermediate Carbine).

## 3. Differences

- [x] **S1. The second magazine has five names.** Done (user 2026-12-12: "Yes, fix it"); one magazine "Magazine", more "Magazine 1/2/3" per string, place words in brackets; v462.
  - "Magazine 1 / Reload" (26 strings, classifiers); "Magazine 1 / Magazine 2" (19: Standards, book drills, Drills);
    "In gun / Reload" (Candle, Norstar); "Inserted / Reload" (P1T Cold, T1C); "In gun / On belt" (Triple Ten); plus "Rifle mag /
    Pistol mag" on carbine entries.
  - Recommend "Magazine 1 / Magazine 2" (and "Rifle mag 1 / 2", "Pistol mag") everywhere, keeping only the brief's place words in
    brackets ("(on the table)"). Most common outside classifiers, and it needs no rules knowledge.
- [x] **S2. The scoring pages name the same things differently.** Done (user 2026-12-12: "Yes"); Scorecard / Totals / Time / scored hits on classifiers / Save result; "Raw time" kept where seconds are added; v463. With it (user: "search the app for other places this target line appears and adjust it to be uniform with our fix earlier"): the four one-target book drills and Group Shooting say "Start at N yards, and move back ..." in the description and have no Target: line.
  - Card title: "Scorecard" / "String scoring" (J3, Man Card) / "Stage scoring" (P1T).
  - Totals: "Totals" (drills) / "Stage totals" (classifiers) / "Standard totals" (IBX Pistol).
  - Count line: "11/11 scored hits" (one-string classifiers) / "8/8 shots" (multi-string classifiers, everything else).
  - Time box: "RAW TIME (SECONDS)" / "TIME (SECONDS)" (Man Card) / "Total time (seconds)" (IBX Tactical) / "Raw time (seconds)"
    (Triple Ten).
  - Misses box: "(hits outside the required zone)" / "(hits outside the C-zone)".
  - Save button: "Save result" / "Save standard" / "Save stage result" / "Save session (3 reps)".
  - Recommend: "Scorecard", "Totals", "shots", "Raw time (seconds)", "Save result" ("Save session" on Skills).
- [x] **S3. Two looks for the same form.** Done (user 2026-12-12: "Yes, fix it"); Scorecard card, small capital labels, Target photo card; v464.
  - The time-and-misses form (printable drills, cold starts, BAER) uses large sentence-case labels; every scorecard uses small
    capital labels. Notes: "Notes (optional)" on Skills, "NOTES (OPTIONAL)" elsewhere. Photo: a "Target photo" card (hit-factor
    drills), two loose buttons (time drills, Skills), none (Standards, classifiers).
  - Recommend the scorecard look for all, and one "Target photo" card wherever a photo can be added.
- [x] **S4. Pass and fail have three words.** Done (user 2026-12-12: "Yes, use Fail everywhere"); v465. Results say "PASS" / "FAIL"; History and Your progress say "Pass" / "Needs
  work"; string cards say "PENDING". Recommend "Pass" / "Fail" in all three (or "Needs work" in all three; your call).
- [x] **S5. Units are written seven ways.** Done (user 2026-12-12: "Yes"); words in sentences, "m" / "yd" / "s" with a space where only numbers show; v466.
  - Lists "15 yd"; text "yards"; T.REX titles "5m" (no space) beside "meters" in their descriptions.
  - Time: "12.40s" (History, Your progress), "12.40 s" in the same History card, "0.00 sec" (totals), "PAR 1.99 SEC", "seconds"
    (Scoring cards).
  - Recommend: words in sentences ("7 yards", "4 seconds"); "yd", "m", "s" with a space where only numbers are shown.
- [x] **S6. "A-zone" or "A zone".** Done (user 2026-12-12: "Yes"); "A zone" as a noun with a non-breaking space, hyphen before a noun, "On the signal"; v467. Standards (J3, P1T, Raven Wing, IBX Pistol) and the Man Card write "the A-zone",
  "C-zone"; classifiers, book drills and Skills write "the A zone". Also Raven Wing's "On the timer's signal" (88 other pages:
  "On the signal"). Recommend "A zone" as a noun (hyphen only before another noun: "A-zone hits"), "On the signal".
- [x] **S7. Seven T.REX assessments have no Scoring card.** Xray Alpha has one, as does every Standard and Drill; a T.REX page
  never says how it is scored. Their strings are also prose, not numbered steps, titled "String 1 - 5m". Recommend a Scoring card
  (hit factor, best hits, penalties from each COF) and numbered steps, copied from Xray Alpha and the Standards.
  Done v468 (user, 2026-12-12: "Yes, fix it."): Scoring card (hit factor over the total time of all strings, point values, rounds and points, Day/Night standards where T.REX prints them, Scrambler "No make-up shots") on all seven T.REX assessments, from the T.REX scorecards; numbered steps on every string of the seven and Xray Alpha. "String by string" / "End of course" scoring unchanged. Open source question: T.REX's 50-Round spreadsheet gives D hits 0 points; the app keeps D = 1.
- [x] **S8. Skills start buttons.** "Start a session" (4 Skills) / "Train Exit", "Train Entry" (Transition Exit / Entry).
  Recommend "Start a session" on each part's card.
  Done v469 (user, 2026-12-12: "Yes"): every Skills session button reads "Start a session"; the rep page header still names the part ("Transition Exit / Entry · Entry").
- [x] **S9. The source credit moves.** Centred under the file buttons on pages with files; left-aligned on pages without
  (book drills, Skills). Recommend centred everywhere.
  Done v470 (user, 2026-12-12: "Yes"): the Source line is small and centred on every page, as under the file buttons.
- [x] **S10. "Course of fire & loadout", then "Course of fire" again.** Every one-string entry outside classifiers (Skills, book
  drills, printable drills, IBX Pistol): the heading and the card's first line say the same words. Classifiers avoid it ("Stage
  procedure & loadout"). Recommend leaving out the card's "Course of fire" title when there is only one string.
  Done v471 (user, 2026-12-12: "Yes"): one-string cards no longer repeat "Course of fire" under the "Course of fire & loadout" heading (page and score sheets); "String N" and Skills part names stay.
- [x] **S11. The five target pictures look soft on an iPhone.** Wilson, J3, P1T, Norstar, Candle: 530 px wide, shown about 326
  points wide (1.6 times; 2 is the minimum for a sharp iPhone picture, 3 is best). Every other picture is 2 times or more.
  Recommend re-running `s_standard_targets.py` at 1000 px wide.
  Done v472 (user, 2026-12-12: "I'm ok with you redrawing for the USPSA target artwork. Do the best job that you can. Can you make the IDPA target brown like all the others as well?"): the USPSA target redrawn as shapes 8x larger (uspsa_art.py, the traced art's colors), the five pictures drawn at 1060 px (3.3 px per point on a phone), the IDPA target in the same cardboard brown with the redrawn stand. Card sizes, placement and labels as approved.
- [x] **S12. The look has drifted (type, rounding, colors).** 22 font sizes, 19 roundings, 11 colors outside the theme, and
  text as small as 7 to 9 px (loadout labels "Magazine 1", "2 rds", "LOADOUT", the drawing disclaimer), hard to read outdoors.
  Recommend about 6 text sizes (12 smallest), 3 roundings (8, 14, 999), theme colors only. Before / after mockup when shown.
  Done v473 (user, 2026-12-12: "Yes"): text sizes 12, 13, 15, 18, 22, 29 only; corner rounding 8 / 14 / 999 (dots and circles kept); two stray greens are theme `successSoft`, `#101714` is `colors.background`; loadout column 136 wide with 60 px items and two-line labels; list detail row tightened (icon 12, gap 8). The unused code-drawn setup diagram (empty list) and its 7-8 px styles removed.
- [x] **S13. Some buttons are smaller than a fingertip.** Close (X) and back 36 x 36, tab bar items 39 tall, boxes 42 tall.
  Recommend 44 x 44 at least (gloves, sweat, sun).
  Done v475 (user, 2026-12-12: "Yes"): close, back, sheet close and the range-plan move / remove / step buttons 44 x 44; the round button 44; tab bar items 48 tall; compact boxes and score boxes 44 tall.
- [x] **S14. Lists show different facts per row.** Assessment rows have no icon (every other list has one). Distance: "15 yd"
  (the longest, J3), "Variable distance" (Norstar, 3 to 25 m), "44 yd" (Xray Alpha, its 40 m turned into yards). Recommend an
  icon on every row and a range ("3–25 m") where distances vary, in the source's units.
  Done (user, 2026-12-12: "Yes", after "I don't like the icon design. Can you create something like these instead?", "Can you make
  them fit the aesthetic of the app please?" and logo screenshots one by one; live v477): every sourced row shows its source's mark
  in the accent gold on the usual icon tile (15 sources; the Candle Challenge's cartoon patch was too detailed, so a plain gold
  candle); rows with no source keep the category icon. Distance reads nearest to farthest in the source's unit ("7–40 m").
- [x] **S15. Scoring card wording.** Headings "PERFORMANCE STANDARDS" / "PERFORMANCE STANDARD" / "ASSESSMENT STANDARD" /
  "LEVELS (final time = ...)" / "FORMAT"; miss rules "Any miss is an automatic failure" / "1 miss = fail" / "One miss fails the
  standard"; Blake's card says "HIT FACTOR • Hit factor: ..." (the word twice). Triple Ten lists "Lucas's time: 14.72 (13.72 + 1)",
  a person's run no other page shows. Recommend one heading set ("Format", "Standard", "Penalties") and one miss sentence.
  Done (user, 2026-12-12: "As long as it doesn't change the intent of the drill or the actual method of scoring you can change the
  wording for uniformity"; live v478): every Scoring card opens with FORMAT (how the run is scored: "Time: raw time", "Hit factor:
  total points divided by raw time"), then STANDARD (levels or pass mark), then PENALTIES where a source has them; source blocks
  (par times, day/night standards, tiers) kept. Misses: "One miss fails the string" (par-time standards, as the app scores them)
  or "One miss fails the standard" (AP). Lucas's time removed. Scoring unchanged.
- [-] **S16. J3's 3x5 card and P1T's 4x4 box sit from the old head value** (row 14 of the target art); Norstar uses the
  measured one (row 17). Offer to re-centre them (known open point).
  Closed, no change (user, 2026-12-12: "Yes, close it with no change"). Already fixed: since the S11 redraw, J3's card and P1T's box
  are centred on the head measured on the drawing. Tried the same for Norstar's and Candle's A6: it pushed the card up against the
  top of the head (design/review/S16.png), so they keep the fixed head height, which centres the near head-sized A6 better.
- [x] **S17. "What to work on" means two things on Skills.** The drill page's last card and the Results page's list share the
  title; on the drill page it also holds Hit patterns. Every other page ends with "Your progress". Recommend "Your progress" on
  the drill page (Hit patterns and the mistakes trend inside), "What to work on" on Results only.
  Done (user, 2026-12-12: "Yes"; live v480): the Skills drill page's last section is "Your progress" (same content: Hit patterns
  and Common mistakes, no chart); "What to work on" is the Results page's list only. Replaces the 2026-12-05 heading choice.

Noted, not findings: the Scoring card comes after the course on classifiers and before it elsewhere (both are the user's
layouts); Home has no tab bar (its three tiles are the tabs).

## 4. Ideas (biggest gain for the effort first; a phone-size before / after mockup is made when each is shown)

- [x] **I1. History that answers "how am I doing?" (D8).** Problem: one long list, newest first, a verdict word and a Delete on
  every card; the summary (sessions, drills trained, rounds) does not change what you do next; a Skills line drops its distance
  and says "67% clean" and "2/3 clean reps" (the same fact twice). Idea: group by day ("Today · 3 results · 54 rounds"), one line
  per result (name, distance, the number that matters, a trend arrow against the last 5), tap a line to open its details (where
  Delete and, later, Edit live); summary "This week: 4 sessions · 88 rounds". Borrowed from Strava's activity feed (grouped by day,
  one line each, detail on tap). Effort medium. Touches `History` in `App.tsx`, `formatMetric`.
  Done (user, 2026-12-12: "Yes"; live v481): History groups results by day ("Today · 3 results · 48 rounds"), one line each (the
  list's tile, name, time, distance, result, a green up / red down arrow against the last 5 runs of that entry; none on pass/fail or
  notes drills); a tap opens the details and Delete. Summary: sessions this week, rounds this week, rounds in all (week from Monday).
- [x] **I2. Home that starts where you left off.** Problem: Home's three tiles repeat the tab bar, and the app's name is not on
  it. Idea: "Chuting Depot" title, then "Continue" (the last entry, one tap to Score a run), the last three results and personal
  bests, then the three tiles smaller. Borrowed from MantisX and fitness apps' home (recent sessions first). Effort medium.
  Done 2026-12-12. User: "I like everything except for having the three main tiles on the bottom", then "the continue tiles, etc.
  should only appear after the history tile is selected. The order of the tiles on the home screen should be train, history then
  resources", then "Yes". Home: the title and the three big tiles, Train, History, Resources (the tab bar in the same order).
  History: Continue and Personal bests under the week's totals, above the days; "Recent results" left out (the days repeat it).
  Pictures: design/review/I2*.png. Live review copy v484.
- [x] **I3. Remember the last choices.** Blake opens on 3 yd every time; Division / Power factor and Holster / Reloads should
  start on your last pick for that entry (Skills already keep theirs, `skillSetup`). Effort small. To test first: which ones
  already remember.
  Done 2026-12-12 (user: "Yes"). Found: remembered already were Division, Power factor, Shooting hand and the Skills' Distance, Tap
  hits and Times; the book drills' Distance, Holster, Reloads, Tier and "How do you want to score?" lasted only while the app was
  open; Distance and Standard on drills like BAER and the Skills' Part never. Now every one starts on the last saved run's choice
  for that entry. Picture: design/review/I3.png. Live review copy v485.
- [x] **I4. A type and spacing scale** shared by every page (goes with S12). Effort large; touches every style sheet.
  Done 2026-12-12 (user: "Yes proceed, but check your work to make sure nothing weird happens to the layout anywhere on the
  app"). Type was already six sizes (S12). Spacing: 166 values in 11 files rounded to steps of 4 (most common: gap 10 -> 12, page
  edge 22 -> 24); 1-3 px nudges kept. Checked 65 screens before and after at 390 and 375 wide (every Train section and list,
  entries and score screens of each kind, Skills sessions and reps, tap target, range plan builder, create drill, History,
  Resources and a file): no text past the screen edge, no new cut-off text, no page errors. Two found and fixed: a long page
  title ("Other drills and targets") now wraps instead of running off the page (it already did at 375 wide), and History rows
  keep gap 8 so "P1T Pistol Cold Standard" is not cut. Pictures: design/review/I4*.png. Live review copy v487.
- [x] **I5. Edit a saved result** (known open point; History has only Delete). Effort medium.
  Done 2026-12-13 (user: "Yes" to Edit reopening the entry's own score screen, then "Yes"). History's opened result has Edit beside
  Delete; Edit opens the entry's own score screen filled in ("Edit result"): Score a run, the Score a run form, a standard's Results and
  save (with "Editing your <date> result. Save replaces it." on the entry page and Edit string N), a Skills session's Results. Save
  replaces the result (same id, date, range day; earlier taps kept unless new ones are tapped). The app's own words in the notes are
  taken out and written again on save. Limit: points-down End of course hit boxes come back empty (only totals were saved). Picture:
  design/review/I5.png. Live review copy v488.
- [x] **I6. One search for all of Train** above the section tiles, finding any entry by name, stage number or source. Borrowed
  from the Resource library's own search above its tiles. Effort small.
  Done 2026-12-13 (user: "Yes"). Train has a Search box under its title; typing replaces the tiles with "N entries" and the matches
  grouped by section ("Drills · 1"), each drawn with the section lists' own row (shared `DrillRow`/`ClassifierRow`); "No entries
  match." when none; clearing it brings the tiles back. Picture: design/review/I6.png. Live review copy v489.
- [x] **I7. File pictures in the Resource library's lists** (the entry pages already show them). Effort small.
  Done 2026-12-13 (user: "Yes"). Each list row with a file picture shows it (56 tall, drawn like the entry pages' file pictures,
  in a 72-wide column so titles line up) with the file type on its own line under the subtitle; the 20 files without a picture keep
  the file-type box. Picture: design/review/I7.png. Live review copy v490.

## 5. For you to check on the iPhone

- [x] **P1.** The home-screen app's bottom bar sits fully on screen on Home, Train, Resources and History, and on a scoring page.
  Passed 2026-12-13 (user's iPhone screenshots: Train, History, Resources, Home, Bill Drill Score a run, Single-handed Shooting Rep 1).
  The bar is fully on screen on Train, History and Resources; Home has no bar (since I2); Score a run fills the screen (its Save is at
  the end of the page); the rep page's Finish / Next rep bar is fully on screen. Seen: a dark strip under the bottom bar (the iPhone's
  swipe-up area), offered as a follow-up; user: "Yes": the bar's colour now runs to the bottom edge (the page drops its bottom
  padding when the bar shows and the bar takes it, web only). Live review copy v491; confirmed on the iPhone 2026-12-13 (user's Train screenshot).
- [x] **P2.** The home-screen icon is the cardboard target (not a letter).
  Passed 2026-12-13 (user's home-screen screenshot: the tan cardboard target with hits, named "Chuting Depot").
- [x] **P3.** The status bar (time, battery) is readable over the dark top of each page.
  Passed 2026-12-13 (user: "Yes", from their screenshots of Home, Train, History, Resources, Score a run and a Skills rep page:
  white time, signal and battery on the dark top, nothing of the app under them).
- [x] **P4.** A PDF opens and draws in the file viewer (from Resources and from an entry page); it draws blank in a desktop
  browser.
  Passed 2026-12-13 (user's screenshots, BAER Standard Target opened from Resources and from the entry page: the page draws in
  full under "Share or print" and "1 page. Pinch to zoom.").
- [x] **P5.** In sunlight: the loadout labels ("Magazine 1", "2 rds") and the drawing disclaimer can be read (S12).
  Passed 2026-12-13 (user: "I can read them").
- [x] **P6.** The Close (X) button and the tab bar can be hit first time with gloves (S13).
  Passed 2026-12-13 (user: "Yes mark it off"): the Close (X) button and the bottom bar work first tap with gloves.
- [x] **P7.** Take photo / Choose photo open the camera and the photo library.
  Passed 2026-12-13 (user: "They both work"): Take photo opens the camera, Choose photo the photo library, and the picture shows.
