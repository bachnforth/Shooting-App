# QC handover (2026-12-24, live copy v579, 122 approved, 19 in review)

## Paste this into the new chat

> Continue the Chuting Depot QC and approval work. Repository bachnforth/Shooting-App: start from `main` (it holds everything, live
> copy v579). Read `CLAUDE.md`, then `QC_HANDOVER.md` from the top, then load the chuting-depot-qc skill. Read `BOOK_NOTES.md` and
> `PROFICIENCY_REVIEW.md` before touching Skills, coaching, hit reading or goals. Live review copy:
> https://claude.ai/artifact/2yia1y4jFmQNxE7Gpd6GJc (version 579). Build the remaining proficiency proposals one at a time in the
> agreed order: #5 (pass/fail standards: which string keeps failing), #9 (Mock Stage Training notes), then #7 (the movement Skills);
> then go back to the approvals queue, starting with Seated Start.

## Where things stand

- `main` holds everything. Nothing is half built, and no question from the last chat is waiting for an answer.
- Live review copy: v579, artifact version `1798077062-8871`, script `appjs/static/js/web/index-f18244a68a4ee30c7b03e6e5c554e6b2.js`.
  The phone app (https://bachnforth.github.io/Shooting-App/) rebuilds itself from `main` and shows the same version.
- 122 approved and 19 in review: `[x]` and `[~]` in `QC_TRACKER.md`; the approved list is in `HANDOVER.md`.
- Proposals built and approved: #1 shot times, #2 the start tiles' Loaded and Empty table, #3 Measurement Drill, #4 Confirmation
  Drill's level table, #6 classifiers' Cold runs, #8 Special Challenges hit reading. Built along the way and confirmed by the user: the app's own
  keypad, the First shot and splits drop-down, Hit patterns that name a direction only when the hits show one. The user's words and
  the checks are in the `QC_TRACKER.md` lines of 2026-12-16 to 12-24; the rules that came out of them are in the skill.

## Next, in this order

### 1. Proposal #5: which string of a pass/fail standard keeps failing

In Your progress, one row per string under the run's own row (the proposal's example: "String 3 (reload): 2 of 5 passed"), and the
range day's review names that string instead of "Check which strings failed: time or misses." No new input.

- **Book, p. 79, exact words:** "The par times are set so you should be able to do a proper repetition 9/10 times to demonstrate
  proficiency. A single attempt does not mean much; you are looking for consistency." It says this of its own ten drills. Counting
  passes string by string is ours.
- **Copy:** the Cold runs rows, approved 2026-12-24 (`rowOf` and `summary` in `src/components/ProgressTrend.tsx`). These entries
  already use that table, with the columns Latest and Passes (last 5) and no chart.
- **The eight entries** (`parTimeStandards` in `src/components/FiftyRoundWorksheet.tsx`, line 1234; strings that must pass): J3 6 of
  6, P1T Elite 6 of 8 with at least one on each stage (4 stages, each run twice), Norstar Tier 1 5 of 5, Candle Challenge 8 of 8,
  Manzano Tactical Cold Standards 6 of 6, Modern Samurai 4 of 4 (a draft), Achilles Heel Man Card 5 of 5, Raven Wing 2 of 2.
- **Data already saved with every run:** `stageResults`, one row per string: `points` 1 passed or 0 failed, `m` misses, `timeSeconds`
  (written at line 1552). Skip a run that has none.
- **Count the same level only:** Norstar's tier, Manzano's level and Modern Samurai's belt change the par times. They are saved only as
  the first part of the run's `notes`, before " · ".
- **To decide with a picture:** all eight rows on a phone (Candle Challenge), or only the strings that failed; P1T's rows per stage or
  per run.
- **Range day:** the finding is at `src/coaching.ts` line 92.
- **A fault to settle with it: P1T Elite shows a pass as a fail.** Confirmed on v579 by scoring a run with taps (2026-12-24): 7 of 8
  runs passed; Results says PASS, Your progress "Fail, 0 of 1", History "Fail". Results uses the standard's own pass mark
  (`minimumPasses`, `requiredGroups`); `sessionMetric` in `src/analytics.ts` and line 93 of `src/coaching.ts` want every run passed.
  The run itself is saved right, so mending the reading also mends old runs. P1T Elite is the only one of the eight with this fault.
  It is finding R1 of the Polish review chat (below), which was waiting for the user's answer on it. Ask the user once whether to fix
  it here with #5: string rows under a wrong "Fail" would contradict each other.

### 2. Proposal #9: a note on each Mock Stage Training run

An optional note per run, with the latest notes in Your progress. Never mistake buttons (removed from every Skill, 2026-12-15).

- **Book, pp. 121-122:** quoted in `PROFICIENCY_REVIEW.md` #9.
- **Copy:** Sight Tracking's `note: { label, placeholder }` (`src/data/skillSessions.ts` line 360) and its "Latest notes"
  (`src/components/SkillSession.tsx` line 761).
- **Careful:** `note` makes a Skill notes-only (`isNoteDrill`: History says "N reps", and bests, trend arrows and coaching skip it).
  Mock Stage Training (`skill-mock-stage`, `skillSessions.ts` line 722) also has an optional time, so it needs an option of its own.
- It is still in review, so end with "Is Mock Stage Training approved as it is now?".

### 3. Proposal #7: the movement Skills, each with its own approval

One Skill at a time, in the table's order. Each gets a fixed setup (a drawing with every distance and spacing, a start position and a
round count) scored by hit factor, and, where its own pages say so, a reading of hits that trend in the direction of travel.

- **Copy:** Unmounted Movement, approved 2026-12-16: session config `src/data/skillSessions.ts` line 431, page
  `src/data/skillBuilderDrills.ts` line 176, drawing `python3 tools/setup-graphics/k_movement.py unmounted`, range needs
  `src/data/rangeNeeds.ts` line 135; the reasoning is in `QC_TRACKER.md`, 2026-12-16, "Unmounted Movement made a fixed setup".
- **Book:** hits trending in the direction you move, pp. 186 and 197-198; hits scattered widely while moving, p. 206.
- Numbers the book does not print are ours: log each one, and show the book's words beside ours when presenting.
- The captions "An example. Set up ..." on these drawings go with the fixed setups (Polish review, Q2).

| Skill | Book pages (Level 3; Level 4) | Drawing script | Ours on the page today |
|---|---|---|---|
| Mounted Movement | 193-194; 287-288 | `k_movement.py mounted` | "Start in either position" for "any desired position" |
| Hitting the Spot | 195-196; 291-292 | `k_hitting_the_spot.py` | "Stance too tall or narrow" |
| Shooting on the Move | 197-198; 295-296 | `k_movement.py on-move` | Distance shown as variable: the printed 10 yd is between positions |
| Go / Stop | 205-207; 307-309 | `k_movement.py go-stop` | "Position" for the book's "cone" |
| Moving Targets | 115-116 (Level 2), 183-184; 277-278 | `k_moving_targets.py` | Start cone drawn as the firing line; nothing links the popper to the drop turner; "Left the planned order". The user set it aside "for later" on 2026-12-08 |
| Movement | 117-119 (Level 2) | `k_movement.py movement` | Two positions, five targets; "Unsafe muzzle or finger", "Not at full speed", "Gun mounted late" |
| Soft Stops | 303-305 (Level 4 only) | `k_movement.py soft-stops` | log 2026-12-14 |

### 4. The approvals queue

**Five Special Challenges tiles, in this order:** Seated Start, Box Start, Barrel Lean, Low Port, Into and Out of Position (book pp.
225-226, 327-328). The setups and numbers are ours (log 2026-12-16). They are built like the two approved Table Start tiles, and their
hit reading is approved (#8).

**Then six standards drafts.** Show the page and its source side by side and list the readings the user confirmed (log 2026-12-13 and
12-14).

| Draft | Source |
|---|---|
| Gateway Performance Standards | `research/sources/gateway-performance-standards.md` |
| Billy Drill Standards (SpecTrain) | `research/sources/spectrain-billy-drill.md` |
| Modern Samurai Black Belt Standards | `research/sources/msp-black-belt.md` and the two `msp-` screenshots there |
| Bill Drill Run Down (Xray Alpha) | `assets/resources/Xray Alpha/Bill-Drill-Run-Down.png` |
| Velox Pistol Standards | `research/sources/velox-pistol-standards-summary-screenshot.jpg` |
| PSTG K Standards | `research/sources/stoeger-training-group-standards-card.png`, `pstg-standards-safariland.md` |

**For each one:** labelled phone screenshots (`SendUserFile`), the book's or source's exact words beside every line based on them, our
own content marked, then the one question "Is <name> approved as it is now?". Mark `[x]` only on a clear yes, log it with the running
count, and keep the count and list in `HANDOVER.md` the same.

**Check first; the user has sent pages back for these:** the set-up belongs in the Setup caption, never in the course of fire; nothing
is said twice on a page; the number of targets is asked, never assumed (`targetChoices`); no Clean / Not clean and no mistake buttons;
"Full" magazines where the round count varies; no author credits in descriptions. A mistake shared by several Skills keeps one name
(Not target focused, Pushed the gun, Rushed the shots, Not ready to move, Over-confirmed, Under-confirmed, Overswing, Shot dragged,
Broke shot early, Rough stop, Tense shoulders); names the book does not print are ours, so say so.

## Another chat is reviewing the app

The **Polish review** (started 2026-12-23) works on branch `claude/laughing-faraday-dvwln2`, not merged into `main`. Its
`POLISH_REVIEW.md` lists 36 findings, 14 rules that contradict each other and 3 checks for the iPhone; it changes documents only.
Leave its findings to that chat unless the user brings one up here. It touches this work in three places: R1 (P1T Elite, above;
also Xray Alpha CQB and Bill Drill Run Down, where History takes 10 points off per miss), R3 (a failed run can be the "best"; needs
the user's choice) and Q2 (captions, with #7). Its repair of three cut-off rules in the skill is already in `main`; when it merges, only
`QC_TRACKER.md` clashes: keep the lines of both sides.

Other chats push to `main`: run `git fetch origin main` before every update and merge it first if it moved.

## Working with the user

- One item per reply, short, in plain words, with any term explained. Say which build you copied. One question at most, at the end.
- Answer from the book's photos (`assets/resources/Practical Shooting Training/`, indexed in `SKILL_BUILDER_COACHING.md`) and from the
  code, never from memory. Say so when the book does not cover something.
- Say what was checked and what was not. No chat can see the real iPhone app: only the user can.
- The skill holds the rest. The newest rules, from this last chat, are in its "Workflow" part: true lines, realistic examples, answer
  the fault the user is simulating first, look up why something was removed before proposing it again, label pictures.

## Updating the live copy (these steps were used for v578 and v579)

1. `git fetch origin main`; merge it if it moved. If `node_modules` is missing: `pnpm install --frozen-lockfile`.
2. `npx tsc --noEmit` (finds typing mistakes), then `npx expo export --platform web --output-dir <scratchpad>/new` (builds the web
   version). "Refused" lines for cdp.expo.dev are harmless.
3. Check it at phone size: `tools/phone-checks/README.md`. `compare.js` shows which pages a change touched, in about a minute.
4. Take `index.html` from the live copy itself (`list_files`, then `read_file`) and change only the script's name. Never write it from
   scratch: it also holds the loading screen (`#cd-loading`, its styles and script).
5. Copy `<scratchpad>/new/_expo/static/js/web/index-<hash>.js` to `appjs/static/js/web/` in a folder of its own, through
   `sed 's#"/assets/#"assets/#g'`.
6. Pictures: compare the files under `<scratchpad>/new/assets` with the build before the change. Upload each new or changed one at the
   path the script names (`assets/assets/...`), and remove one it replaces. After a package change compare the icon font too
   (`find <scratchpad>/new/assets -name 'Ionicons*'`): if its path moved and it is not uploaded, every icon is an empty box.
7. Test exactly those files (serve the folder with `kit.js`), then `get_artifact` for the live version and `publish_files` with that
   `base_version`, `index.html`, the new script and any pictures, `remove` for the old script, and a label "v580 what changed".
8. Add a dated line to `QC_TRACKER.md`, commit, push the branch and `git push origin HEAD:main`. Then check that the "Publish phone app"
   run for that commit went green: `gh api "repos/bachnforth/Shooting-App/actions/runs?head_sha=<commit>"`.

## Smaller open items (offer one when it fits, never in a bundle)

- Reading shots dragged on and off targets on Distance Changeup and Unmounted Movement too, as on the transition Skills.
- Hit patterns calls the book's two "high" example targets (pp. 88, 92) "High right".
- Whether to build the 14-string long Man Card (the Word file's "Rifle OWB").
- Resources, "Other drills and targets": 13 files with no entry. Build each as an entry or remove it. One is Hold-Off Transition, which
  the user put off.
- The rest of the 29 candidate standards in `research/STANDARDS_DIRECTORY.md` (unchecked: read each standard's own page first).
- Built at the user's request but never marked approved as a whole: range plans (readings to confirm: the holster is left out where no
  start position is given, Manzano counted as 3 sheets, P1T Cold V2 at 3 yd), the printable scoring zones (J3, P1T, Norstar), J3's
  centered target picture.
- On hold until the user brings them up: D8 and D18 in `CLASSIFIER_CONSISTENCY_REVIEW.md`.
- `App.tsx.orig` in the main folder is an old copy that nothing uses: ask the user before deleting it.
- Book pages not on file, wanted only if a question depends on them: 170, 214, 218-220, 224, the Level 4 gaps listed in
  `BOOK_NOTES.md`, and the page number of the Level 3 Classifier Training photo.

## Settled, do not ask again

- "Left out on purpose" at the end of `PROFICIENCY_REVIEW.md`: par times and class goals on the book's drills, pass or fail on Skills
  goals, mistake buttons, and the others there.
- The book's ten standard drills: hit factor with a Distance drop-down (3, 7, 10, 15 or 25 yd; up to 15 for Criss Cross, Strong Hand
  Only and Weak Hand Only), one progress line per distance, no par times, no dry-fire choice, no cone, reloads from slide lock, a
  drawing only on the six three-target drills.
- The single target on Hit patterns stays (it "consolidates trends so that they are easy to visualize").

## Where things live

- Skills: page text `src/data/skillBuilderDrills.ts`; sessions, mistakes and coaching `src/data/skillSessions.ts`; session pages
  `src/components/SkillSession.tsx`. Hit reading: `src/data/hitPatterns.ts`, `src/data/transitionHits.ts`.
- Other entries: `src/data/importedDrills.ts`, `src/data/practicalShootingStandards.ts` (the book's drills), `src/data/classifiers.ts`.
  Scorecards: `src/components/FiftyRoundWorksheet.tsx`. Your progress: `src/components/ProgressTrend.tsx`.
- Range plans: `src/components/RangePlans.tsx`, `src/data/rangeNeeds.ts`, `src/data/readyPlans.ts`, `src/data/skillRounds.ts`; the range
  day's review `src/coaching.ts`.
- Drawings: `tools/setup-graphics/` (one script each), shown through `src/components/SetupDiagram.tsx`.

## Older notes

Until 2026-12-24 this file also held the notes of every chat since 2026-12-06. What they record is in the dated lines of
`QC_TRACKER.md`; the old file is kept in the project's history: `git show cd88a01:QC_HANDOVER.md`.
