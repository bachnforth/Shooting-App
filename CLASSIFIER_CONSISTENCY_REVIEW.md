# Classifier consistency review (2026-11-23)

A full pass over the Classifiers section at the user's request: every rebuilt stage (52 of 63) compared with its brief, the
wording compared across all stages, and the section used as a brand-new user would (find a stage, set it up, shoot it, score it,
save it, look at History).

## What was checked, and how
- **Text against the briefs (all 52 rebuilt stages):** rounds, points, scoring method, best hits per target, target counts,
  start positions (handgun and PCC), stage procedure, setup notes and loadouts, compared line by line with each brief's text. Three
  briefs (21-01, 23-01, 23-02) are scanned pictures; their pages were read as images.
- **Scorecards:** every stage's string count, rounds per string, total rounds and maximum points match its brief. All 63 stages
  have preloaded HHFs for all eight divisions (the HHF values themselves were not re-checked against uspsa.org).
- **Target counts of the 11 not-yet-rebuilt 99-series stages:** all match their briefs.
- **Drawings:** all 52 drawing scripts were re-run; every one reproduces the picture in the app exactly and passes the
  label-overlap check, so the caption text listed below is what the app shows. Drawings were spot-checked against the briefs for
  measurements missing from the text (03-07, 09-10, 13-02, 13-04, 13-05, 22-04, 22-06, 25-06, 25-08); all matched. The other
  drawings were not re-compared measurement by measurement (each was approved side by side earlier).
- **New-user walkthrough:** the web build in a phone-sized browser (not on a real phone).

No wrong number was found. The differences are wording that drifted between stages, and a few things a new user would trip on.

## Fixed in this pass (text only; no numbers, drawings or scoring maths changed)
- [x] Official stage names restored: Take 'em Down, Fluffy's Revenge 1 and 2, Life's Little Problems, Tick-Tock, Blues Don't
  Care, Surely You Can't Be Serious, It's All Porta the Plan, Payne's Pain, Bookout's Boogie, Fast'n Furious (search still
  ignores punctuation, so "take em" still finds 03-03).
- [x] Comstock Scoring card said the best-hits rule twice ("Best 2 hits score on each USPSA target" and "only the best 2 hits per
  target score"); the second is removed on every Comstock stage.
- [x] Scoring said "each USPSA target" on the six IPSC Classic stages (06-05, 08-02, 18-03, 19-02, 22-06, 23-01); they now say
  "each IPSC Classic target". 03-09 ("each paper target") and 13-04 ("each target") now match the rest ("each USPSA target").
- [x] 03-09's Virginia Count rule now lists "extra hits" like every other Virginia Count stage.
- [x] 03-09 and 13-04 descriptions now give their points (80 and 90) like every other stage.
- [x] "Comstock speed shoot" changed to "Comstock stage" on 19-01, 19-02, 20-01, 20-02, 20-03 and 21-01 (their briefs call them
  a short course or classifier course). Kept on 18-05, 18-07, 22-04 and 22-06, whose briefs say "Speed Shoot".
- [x] "Classic targets" changed to "IPSC Classic targets" in the 06-05 and 08-02 descriptions; the setup-note sentence "The paper
  targets are IPSC Classic targets." removed from both (it repeated the description).
- [x] "3-foot box(es)" changed to "3×3-foot box(es)" (22-06, 24-09, 99-10), as on every other box stage.
- [x] 18-05 description rewritten so it reads clearly ("at two arrays with a mandatory reload between them: two USPSA targets
  with hard cover and four mini-poppers, and four USPSA targets, two of them behind no-shoots").
- [x] Stages with steel now say "All paper targets are 5 feet high ..." (06-05, 18-05, 18-07, 19-02, 20-01, 20-03, 22-06, 25-01,
  25-05), as 03-03, 03-05 and 06-04 already did (poppers have no shoulders or head).
- [x] 18-05, 18-07, 18-08 and 18-09 (USPSA targets) now say "at the top of the head" like the other USPSA-target stages; "at the
  top" is kept for Classic targets, which have no head.
- [x] 03-09 setup notes: "Paper targets are ..." changed to "All targets are ..."; the no-shoot sentence shortened (the drawing
  shows where it stands).
- [x] The failure-to-reload rule now sits in the Scoring rules with one wording ("Failing to perform the mandatory reload costs
  one procedural penalty per shot fired.") on 03-08 (it was in the course text), 06-03 and 22-04.
- [x] "make a mandatory reload" changed to "perform a mandatory reload" (13-05, 13-06), as everywhere else; 13-05's course text
  no longer says "from the table" three times.
- [x] 13-04 course text now starts "On the audible start signal, from Area A only" like the other stages, and "(PCC: no turn)"
  moved from the PCC start position into the course text, as on 06-05 and 08-03.
- [x] Round counts written as words in course text (03-09, 13-04, 18-09, 25-09), as on the other stages.
- [x] "wrists below belt" changed to "wrists below the belt" (25-series), as on the other stages.
- [x] A string fired from one magazine is labelled "Magazine" (it was "Magazine 1" on 20 stages and "Magazine" on the rest).

## Decisions for the user
Status key: `[ ]` open, `[~]` shown, awaiting decision, `[x]` done, `[-]` keep as is.

### Scoring
- [~] **D1. Major and minor scoring.** (Built 2026-11-23, in review. Division and Power factor sit in the Classification card, the approved layout (a first version had moved Division to the top of the scorecard; moved back at the user's question). Major / Minor offered for Open, Limited, Single Stack and Revolver per the rulebook's Appendix D (Limited Optics is minor only), remembered per division; saved results and History use it.) Every classifier scorecard scores C = 3 and D = 1 (minor). Shooters in Open, Limited,
  Limited Optics, Single Stack and Revolver usually shoot major (C = 4, D = 2), and the briefs' own scoresheets have MAJOR and
  minor columns. A major shooter's hit factor and class percentage come out too low. Recommendation: a Major / Minor choice next
  to Division (shown only for divisions that allow major), saved like the division.
- [~] **D2a. Penalty boxes (user 2026-11-23, built, in review):** separate NS (no-shoot hits) and PEN (procedural penalties) boxes on every classifier scorecard, −10 each, neither counting toward a string's rounds (fixes the Virginia Count rule that a penalty counted as a round, which the rulebook's 9.4.2, 9.4.4 and 9.4.5 contradict).
- [~] **D2b. Page layout and penalty list (user 2026-11-23, built, in review):** start position and course of fire in one tile; the Scoring card moved right above a new Scorecard tile and now lists what to record as M, NS and PEN for that stage (USPSA Competition Rules, September 2026); Division and Power factor are drop-downs in the Scorecard tile; the separate reload line on 03-08, 06-03 and 22-04 replaced by the list (D4).
- [x] **D2. The PEN box is only explained on multi-string stages.** (Superseded by D2a and D2b.) (User 2026-11-23: add an explanation of every penalty that should be recorded. Waiting for the current USPSA rulebook PDF: uspsa.org is blocked from this environment.) The line "PEN is a penalty (−10 each) and counts as one of the
  string's rounds" sits in the "How do you want to score?" card, which only appears when a stage has two or more strings. The 41
  one-string stages (all Comstock stages and six Virginia Count stages) show a PEN box with no explanation, and Comstock stages
  only say "count missing hits as M" after the numbers fail to add up. Recommendation: one short line above the boxes on every
  stage (Comstock: "Enter your best hits on each target; count missing hits as M. PEN is a penalty, −10 each.").
- [~] **D3. The scorecard starts out showing a perfect score.** (Recommendation approved 2026-11-23 and built: on every classifier scorecard an empty A box fills itself in; in review.) A is pre-filled with every round, so before you enter anything it
  reads "19/19 scored hits, 95 pts, 100%". To record one C you must also lower A by hand. Recommendation: A fills itself in as
  "rounds minus C, D, M (and PEN on Virginia Count)" until you type in A yourself.
- [~] **D4. Failure-to-reload rule.** (Built with D2b, in review.) (Recommendation approved 2026-11-23: list it on all 18 mandatory-reload stages, in the rulebook's wording, as part of the D2 penalty list, and remove the separate Scoring line on 03-08, 06-03 and 22-04 so it is not said twice. Waiting on D2 and the rulebook.) It is now stated (one wording) on 03-08, 06-03 and 22-04. 22-04's brief does not state it
  (it is a USPSA rule, which is why it was added). The other 15 stages with a mandatory reload do not mention it. Options: state it
  on every mandatory-reload stage, or only where the brief does (remove it from 22-04).

### Saving and History
- [~] **D5. No confirmation after "Save stage result".** (Built 2026-11-23, in review: "Saved" message and cleared boxes.) Nothing on screen changes except the progress chart, and every box keeps
  its numbers, so it is easy to save the same run twice. Recommendation: a short "Saved" message and clear the boxes.
- [~] **D6. Personal best mixes divisions.** (Built 2026-11-23, in review: best shown for the division chosen on the scorecard.) "Best 3.61" on the list and the Personal best tile compare hit factors from any
  division. The class and division are saved, but only as text in the result's notes. Recommendation: store the division with each
  result and show the best per division.
- [~] **D7. Progress chart rounds hit factors to whole numbers** (Built 2026-11-23, in review: two decimals.) (3.61 shows as "4"). Recommendation: two decimals, as in History.
- [ ] **D8. Wording on classifier pages:** (2026-11-24: the source button and trend wording are already done; "drills trained" kept open by the user, who is questioning whether the History summary is worth keeping and asked for improvement ideas.) "Log this drill twice to begin seeing a trend.", History's "drills trained", and the
  source button "Open PDF target / instructions". Recommendation: "Save two results to see a trend.", "stages and drills", "Open
  the official stage brief (PDF)".

### Classifiers list
- [x] **D9. Two different "Targets" controls sit one above the other:** (Done 2026-11-23: renamed "Target count".) "Group by: Targets" groups by how many targets, the
  "Targets" filter picks paper only or steel. Recommendation: rename the group option "Target count".
- [-] **D10. The 11 stages not rebuilt yet** (User 2026-11-23: leave them as they are; the app will not go to new users until the design is finished.) (99-08, 99-11, 99-12, 99-13, 99-19, 99-28, 99-42, 99-46, 99-53, 99-57, 99-62)
  open to "Use the official USPSA stage diagram ...", "Scoring: Hit Factor" and a generic "Log a result" form with no round
  count. Recommendation: a "Not rebuilt yet: use the stage brief" line on those pages (and in the list) until each is rebuilt.
- [x] **D11. 18-09 is listed as Static** (Decided 2026-11-24 by the user after reading the brief: Dynamic; in the app, version 267.) although its two strings start at opposite fault lines of a long shooting area between
  walls. Question only: should it be Dynamic?

### Drawing captions (each needs the drawing regenerated and a side-by-side review)
- [x] **D12. 25-03 and 25-04** (user 2026-11-23: one at a time. 25-03 approved 2026-11-23 and in the app: "Gray panels are the vision barriers;" removed, T5's alignment moved to the setup notes, empty caption line trimmed. 25-04 approved 2026-11-23 and in the app: captions removed, T4-T5 dimension moved in front of the targets, hard cover and "center to center" in the setup notes, "either shooting area" in the start position.) still have captions the later rules removed elsewhere: "Gray panels are the vision barriers"
  (25-03, 25-04, also 25-08), "Start anywhere inside either shooting area." (25-04; repeats the start position), and 25-04's
  hard-cover caption "T1 hard cover starts at the bottom of the A-zone." (hard covers go in setup notes). Neither stage is on the
  dotted-line or mirrored checklist. (25-07, 25-08 and 25-09 captions are already queued on the dotted-line checklist.)
- [x] **D13. Hard cover or facing written on a drawing** (user 2026-11-24: setup notes win, hidden targets included. 24-08 and 24-09 done and in the app.) instead of in the setup notes: 24-08 ("T8, hidden behind W4, has a hard
  cover below a line from its left shoulder.") and 24-09 ("T2 and T5 face the shooting area on the opposite side."). Note: the
  2026-11-18 rule (24-08) said a hidden hard cover goes in the caption; the 2026-11-22 rule says hard covers go in the setup
  notes. Which wins for a target hidden behind a wall?
- [x] **D14. A fact shown twice on the page:** (Done 2026-11-24 per user: target types stay in the description, out of the captions (18-03, 18-05, 18-07, 19-02, 22-06); box sizes stay on the drawing, out of 19 descriptions; review copy versions 269-274.) 18-03's caption "Targets are IPSC Classic targets." repeats the description;
  "P1 to P4 are mini-poppers." (18-05, 19-02), "P1 and P2 are mini-poppers." (18-07) and "P1 is a mini-popper." (22-06) repeat
  the description where every popper is a mini-popper; the box size is in both the description ("3×3-foot box") and the caption
  ("Box A is 3 ft x 3 ft.") on most box stages. 08-03 puts its popper types in the setup notes instead of a caption.
- [x] **D15. Size captions use several wordings:** (Done 2026-11-23 on all 21 drawings that differed: one wording for boxes and walls.) "Box A is 3 ft x 3 ft." / "The box is 3 ft x 3 ft." / "The shooting box is 3 ft
  x 3 ft." / "Boxes are 3 ft x 3 ft." / "Boxes 3 ft square"; walls "8 ft wide" / "8 ft long" / "Each wall section is 8 ft long."
  / "All walls 8 ft wide." / "Wall widths: ...". Recommendation: one form for each ("Box A is 3 ft x 3 ft.", "Each wall is 8 ft
  wide.") applied as each stage is next regenerated.
- [x] **D16. 18-09 caption** (Done 2026-11-24 per user: "Each wall is 4 ft wide and at least 6 ft tall."; in the app, version 268.) says "Walls are 4 ft wide and 6 ft tall."; the brief's materials list says "4 ft x 6 ft or more
  walls". Recommendation: "Walls are 4 ft wide and at least 6 ft tall."

### Turned targets
- [x] **D17. When does a turned target get an aim line?** (Decided 2026-11-24: A, follow the brief, with no exception for 06-03. Applied stage by stage: 20-02, 24-08, 24-09, 06-03.) (opened 2026-11-24 after the user's second thoughts on 23-02.) The 25-series
  briefs draw and name their aim lines and 18-09's plan view draws dashed ones; 06-03, 20-02, 23-02, 24-01, 24-08 and 24-09 do not.
  Options (details and a stage-by-stage table in `SESSION_HANDOVER.md`): A, follow the brief (recommended; removes the user-picked lines on
  20-02, 24-08, 24-09, and maybe 06-03); B, keep what is approved and add no new ones; C, lines everywhere with a user-picked point.

### Category
- [ ] **D18. Remove the classifier "category"?** (Opened 2026-11-25 by the user while reviewing 99-28; on hold until the user comes back to it.) Each classifier entry carries a category (Speed, Accuracy or Movement; today 23 Speed, 22 Accuracy, 4 Movement, the rest defaulting to Movement). The user notes every classifier is really speed AND accuracy, so the label may be meaningless. Where it shows: the classifier page's pill shows Static/Dynamic instead, so the category mainly picks the list icon and the category filter on the general drill lists. Do not change anything until the user decides. New 99-series entries keep setting one (99-08 Accuracy, 99-11 Speed, 99-12 Accuracy, 99-13 Accuracy, 99-19 Accuracy, 99-28 Speed) so they match the rest until then.

## Not changed, noted for the record
- 25-06: the brief's page 5 caption says "T4 & T5 & T6 Stack with No Shoot" but its build diagram and prop list (8 targets: 7
  scoring plus 1 no-shoot) put hard covers on T5, T6 and T7 and one no-shoot on the T1/T2 stack. The app follows the diagram
  (already flagged 2026-10-12).
- 22-02: the brief says the first downrange target's "left-side edge ... is 2 ft over from right side wall" (a mirror-image slip
  of 22-01's wording); the app drawing was approved as the mirror of 22-01.
- 13-02 setup note "... and faces Box A, so no shot can pass through one target into another" explains the layout rather than
  quoting the brief; it was approved as written.
