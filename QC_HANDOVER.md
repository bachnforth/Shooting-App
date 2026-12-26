# QC handover (2026-12-26, live copy v615, 137 approved, 3 in review)

## Paste this into the new chat

> Continue the Chuting Depot QC and approval work. Repository bachnforth/Shooting-App: start from `main` (it holds everything, live
> copy v615). Read `CLAUDE.md`, then `QC_HANDOVER.md` from the top, then load the chuting-depot-qc skill. Read `BOOK_NOTES.md` and
> `PROFICIENCY_REVIEW.md` before touching Skills, coaching, hit reading or goals. Live review copy:
> https://claude.ai/artifact/2yia1y4jFmQNxE7Gpd6GJc (version 615). The proficiency proposals are all built and
> approved, and so are the Special Challenges tiles, Gateway, the Billy Drill and Modern Samurai. Go on with the approvals queue, one item at
> a time: Bill Drill Run Down is reviewed and waits for the user's yes, then Velox and PSTG K.

## Where things stand

- `main` holds everything. Every Special Challenges tile is approved, Into and Out of Position last (2026-12-25; with it, at the user's
  request, the makeshift port and vision barrier line on the seven drills that have one, and range plans that count extra targets for
  them). Box Start was removed the same day at the user's request. **Now: the standards drafts. Gateway, the Billy Drill
  and Modern Samurai Black Belt are approved (2026-12-26); Bill Drill Run Down is reviewed and sent for approval again (v615: its time is
  required now, at the user's request); Velox and PSTG K are left.**
- Live review copy: v615, artifact version `1798311418-f4b5`, script `appjs/static/js/web/index-4852eba32860c56c6685dd7a926bd076.js`.
  The phone app (https://bachnforth.github.io/Shooting-App/) rebuilds itself from `main` and shows the same version.
- 137 approved and 3 in review: `[x]` and `[~]` in `QC_TRACKER.md`; the approved list is in `HANDOVER.md`.
- Proposals built and approved: #1 shot times, #2 the start tiles' Loaded and Empty table, #3 Measurement Drill, #4 Confirmation
  Drill's level table, #5 which string of a pass/fail standard keeps failing (with P1T Elite's wrong "Fail" corrected), #6 classifiers'
  Cold runs, #7 the movement Skills, #8 Special Challenges hit reading. #9 was built and taken back at the user's request (Mock Stage
  Training informs only). Built along the way and confirmed by the user: the app's own keypad, the First shot and splits drop-down, Hit patterns that name a direction only when the hits show one. The user's words and
  the checks are in the `QC_TRACKER.md` lines of 2026-12-16 to 12-24; the rules that came out of them are in the skill.

## Next, in this order

### 1. Proposal #7: the movement Skills: FINISHED 2026-12-25 (kept as the pattern for a Skill with a fixed setup)

One Skill at a time, in the table's order. Each gets a fixed setup (a drawing with every distance and spacing, a start position and a
round count) scored by hit factor, and, where its own pages say so, a reading of hits that trend in the direction of travel.

- **Copy:** Mounted Movement (approved 2026-12-24, v586, itself a copy of Unmounted Movement, approved 2026-12-16): session config
  `'skill-mounted-movement'` in `src/data/skillSessions.ts`, page in `src/data/skillBuilderDrills.ts`, drawing
  `python3 tools/setup-graphics/k_movement.py mounted`, range needs `src/data/rangeNeeds.ts`; the reasoning is in `QC_TRACKER.md`,
  2026-12-24, "Mounted Movement, live v586".
- **What it adds, ready for the others:** `hitReadings: { travel: [...], poor: [...] }` names the drill's own mistakes behind each row of
  the movement hit reading (`src/data/movementHits.ts`); `poor` turns the reading on (poor hits by target), and
  `moves: 'left' | 'right'` (the side the course moves toward) adds hits trending the way you moved, only where the pages name it.
  `conventional: true` on a tap target (Hitting the Spot) keeps an easy position's target out of the drill's own mistake; on a Skill with
  `moves` too (Shooting on the Move) it marks a target shot standing still, which the hits fired on the move are compared with. `allA` is
  what all A hits say; `evolution` is the row "As you improve". `noShoot: true` on a tap target covers its lower part, `hardCover: true`
  both sides up to the A zone (a hit wholly on the black is a miss; one that touches the open part scores it, as every line breaker does: the
  skill's "Line breakers"). Sessions saved before a Skill was scored stay as logged (`isUnscored`).
  `hitFactor: true` also takes make-up shots on every target (user, 2026-12-24; the skill's "Make-up shots"): nothing to add per Skill.
- Say every page of the Skill in the app, or say plainly why a part is left out (user, 2026-12-24: "Is there a reason that you didn't
  include the wording from pg. 210?"). Check each reading with made-up shooters, with and without the fault, before showing it.
- **Book:** hits trending in the direction you move, pp. 186 and 197-198; hits scattered widely while moving, p. 206.
- Numbers the book does not print are ours: log each one, and show the book's words beside ours when presenting.
- The captions "An example. Set up ..." on these drawings go with the fixed setups (Polish review, Q2).
- **Covered targets:** the book's samples have targets partly covered by a no-shoot (white over the lower part) or by hard cover on both
  sides; our drawings show them open. Draw them with the fixed setup: the no-shoot as on Mock Stage Training's T6 and Distance
  Changeup's far target (`o.ns_face(x, y, drop=5.2 * (23 - 5) / 207)`), the hard cover as on Mock Stage Training's T4, `noShoots` in
  the range needs, and an NS tap on that target. Compared with the photos 2026-12-24: Mounted Movement p. 193, position 2's third target
  (beside the popper), no-shoot; Hitting the Spot p. 195, position 2's last target, no-shoot; Shooting on the Move p. 197, position 1's
  target hard cover, position 2's no-shoot; Go / Stop p. 205, position 2's target, no-shoot; Movement p. 117, position 1's second
  target, no-shoot; Soft Stops p. 303, position 1's target hard cover, position 3's second a no-shoot; Moving Targets p. 115 has none.
- Run `sessions.js`, `rep-pages.js`, `edits.js` and `boxes.js` (`tools/phone-checks/README.md`) after each one.

| Skill | Book pages (Level 3; Level 4) | Drawing script | Ours on the page today |
|---|---|---|---|
| Mounted Movement | 193-194; 287-288 | `k_movement.py mounted` | **Approved 2026-12-24 (v586).** Ours: its numbers, the start at position 1, moving right |
| Hitting the Spot | 195-196; 291-292 | `k_hitting_the_spot.py` | **Approved 2026-12-24 (v587).** Ours: its numbers, the start holstered, "Leaned instead of stepping", "Stance too tall or narrow", the tests |
| Shooting on the Move | 197-198; 295-296 | `k_movement.py on-move` | **Approved 2026-12-24 (v589, with the make-up shots the user asked for).** Ours: every number but the 10 yd between positions, the start holstered, "Sights bouncing around", the tests |
| Go / Stop | 205-207; 307-309 | `k_movement.py go-stop` | **Approved 2026-12-24 (v592, after the user's changes to the description and to Results).** Ours: every number but the four positions and their order, the start holstered, "Position" for the book's "cone", the tests |
| Moving Targets | 115-116 (Level 2), 183-184; 277-278 | `k_moving_targets.py` | **Approved 2026-12-25 (v595, after the user's changes to the popper and the choice of mover).** Ours: every number, the popper starting the mover and counted as down on every rep, a miss costing 10 on every kind of mover, "Other mover", the start holstered, one order and one kind of mover per session, the four mistakes' names, the tests (log 2026-12-24 and 12-25) |
| Movement | 117-119 (Level 2) | `k_movement.py movement` | **Approved 2026-12-25 (v596).** Ours: every number, the start holstered, the four mistakes' names; hits are scored and not read for mistakes, because its pages say nothing of hits (log 2026-12-25) |
| Soft Stops | 303-305 (Level 4 only) | `k_movement.py soft-stops` | **Approved 2026-12-25 (v597).** Ours: every number, the start holstered, "Stopped fully at position 2", the tests; hits read as on Shooting on the Move (log 2026-12-25) |

### 2. The approvals queue

**The Special Challenges tiles are done** (all six approved, the last on 2026-12-25; the log of that day has each review).

**Now the standards drafts, three left (one of them waiting for the user's yes).** Show the page and its source side by side and list the readings the user confirmed (log 2026-12-13 and
12-14).

| Draft | Source |
|---|---|
| Gateway Performance Standards: **approved 2026-12-26** | `research/sources/gateway-performance-standards.md` |
| Billy Drill Standards (SpecTrain): **approved 2026-12-26** | `research/sources/spectrain-billy-drill.md` |
| Modern Samurai Black Belt Standards: **approved 2026-12-26** | `research/sources/msp-black-belt.md` and the two `msp-` screenshots there |
| Bill Drill Run Down (Xray Alpha): reviewed and sent for approval 2026-12-26 (v615) | `assets/resources/Xray Alpha/Bill-Drill-Run-Down.png`; what others say of it: `research/sources/xray-alpha-bill-drill-run-down.md` |
| Velox Pistol Standards | `research/sources/velox-pistol-standards-summary-screenshot.jpg` |
| PSTG K Standards | `research/sources/stoeger-training-group-standards-card.png`, `pstg-standards-safariland.md` |

**What the first four reviews found, to look for on the other two:** play whole runs, save them, open them with Edit, and read them back in
History, Your progress and a range day. The Scoring card can say one thing and the tap target do another (Gateway's head-box misses). A
standard whose strings pass one by one has no single result to show (`hitFactorStandards`, `parTimeStandards`). A start can say "concealed"
where the source says "from the draw" (a find-and-replace of 2026-12-14 for Modern Samurai, which is shot from concealment; undone on the
three entries it hit by accident). Velox already has Gateway's head-shot rule (its low head shots only). Try to save a page with nothing
entered, with hits but no time (`tools/phone-checks/empty.js` does both), and a run just over every time limit with no late shot counted (Bill
Drill Run Down kept all three as GOOD). A course with a time limit needs its time (user, 2026-12-26: "I feel like that should be a
requirement"). Its fixes are on PSTG K too, with tapped hits and the "Passing standard" card: play those there (its three targets are tapped
on one picture), and see whether the Single-handed Shooting Skill is better training than the draw for its strong- and weak-hand strings (`pointsPars` in
`src/data/zonePoints.ts`). All five descriptions were shortened with Gateway's (user, 2026-12-26). The strings' order must come from the source, never from a list of distances (the
Billy Drill ran the wrong way round; the other four were checked). The Target tile above String 1 is gone from the whole app. Edit a run made
with every choice that changes its time or score (Modern Samurai's open holster was counted twice, and J3's and P1T Elite's with it). Look at
the closed drop-downs with their longest choice picked.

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
Leave its findings to that chat unless the user brings one up here. It touches this work in four places: R1 (**done**: P1T
Elite since v581; Xray Alpha CQB and Bill Drill Run Down, where History took 10 points off per miss, since v607, met again on Gateway), R3 (a failed run can be the "best"; needs
the user's choice), R9 (J3's line under Your progress is gone since v580) and Q2 (captions, with #7). Its repair of three cut-off rules in the skill is already in `main`; when it merges, only
`QC_TRACKER.md` clashes: keep the lines of both sides.

Other chats push to `main`: run `git fetch origin main` before every update and merge it first if it moved.

## Working with the user

- One item per reply, short, in plain words, with any term explained. Say which build you copied. One question at most, at the end.
- Answer from the book's photos (`assets/resources/Practical Shooting Training/`, indexed in `SKILL_BUILDER_COACHING.md`) and from the
  code, never from memory. Say so when the book does not cover something.
- Say what was checked and what was not. No chat can see the real iPhone app: only the user can.
- The skill holds the rest. The newest rules, from this last chat, are in its "Workflow" part: true lines, realistic examples, answer
  the fault the user is simulating first, look up why something was removed before proposing it again, label pictures.

## Updating the live copy (these steps were used for v578 to v589)

1. `git fetch origin main`; merge it if it moved. If `node_modules` is missing: `pnpm install --frozen-lockfile`.
2. `npx tsc --noEmit` (finds typing mistakes), then `npx expo export --platform web --output-dir <scratchpad>/new` (builds the web
   version). "Refused" lines for cdp.expo.dev are harmless.
3. Check it at phone size: `tools/phone-checks/README.md`. `compare.js` shows which entry pages a change touched, `sessions.js` which
   Skills' sessions, each in about a minute; `rep-pages.js` whether anything moved on the pages where hits are entered; `edits.js` and
   `scorecards.js` that saved sessions and scorecard runs keep everything in Edit; `typing.js` that a time is judged only once it is typed;
   `empty.js` that no run is kept with nothing entered or without the time it needs;
   `boxes.js` and `keyboard.js` that number boxes and boxes for words still work. Build both sides of a comparison in the project folder
   itself: a build made in another folder names the icon font differently, and every page then differs by its icons.
4. Take `index.html` from the live copy itself (`list_files`, then `read_file`) and change only the script's name. Never write it from
   scratch: it also holds the loading screen (`#cd-loading`, its styles and script).
5. Copy `<scratchpad>/new/_expo/static/js/web/index-<hash>.js` to `appjs/static/js/web/` in a folder of its own, through
   `sed 's#"/assets/#"assets/#g'`.
6. Pictures: compare the files under `<scratchpad>/new/assets` with the build before the change. Upload each new or changed one at the
   path the script names (`assets/assets/...`), and remove one it replaces. After a package change compare the icon font too
   (`find <scratchpad>/new/assets -name 'Ionicons*'`): if its path moved and it is not uploaded, every icon is an empty box.
7. Test exactly those files (serve the folder with `kit.js`), then `get_artifact` for the live version and `publish_files` with that
   `base_version`, `index.html`, the new script and any pictures, `remove` for the old script, and a label "v597 what changed".
8. Add a dated line to `QC_TRACKER.md`, commit, push the branch and `git push origin HEAD:main`. Then check that the "Publish phone app"
   run for that commit went green: `gh api "repos/bachnforth/Shooting-App/actions/runs?head_sha=<commit>"`.
9. If the change shows on a screen that is in the demo videos (Home, Train, the classifier list, El Presidente's pages, J3 Tactical
   Pistol Standards' scorecard, Practical Accuracy's Results, Range plans and Your range, History, Resources), tell the user and offer
   to make the videos again: `tools/demo-video/README.md`.

## Smaller open items (offer one when it fits, never in a bundle)

- Norstar Tier 1 Challenge (approved 2026-11-26): naming the tier a run's times earn, as Modern Samurai names the belt since v612, instead of
  asking for it first; its tiers only add 0.2 or 0.5 seconds to the par times (`earnedLevels` in `src/data/parTimeStandards.ts`; its Edit adds
  no time then). Offered with v612. Manzano's level has to stay picked: it changes the firearm and one target zone. **Build it only if the
  user says yes.**
- Points below zero: a string on a classifier, a hit-factor drill or Gateway stops at 0 (rule 9.5.6); on AP Standards, Velox, IBX and the T.REX
  assessments (approved, Velox in review) many misses still give a score below zero. Offer to match them.
- The T.REX sheets ask for head and torso hits ("HITS NEEDED: 2 HEAD / 15 TORSO") and do not say what a head shot that drops into the body
  scores; the app scores it where it landed. Only the user can say; ask with one of their reviews, if at all.
- Whether the note box now stays above the keyboard on the user's iPhone: asked with v584. If not, ask for a screenshot and what was
  tapped just before; `src/components/keyboardRoom.ts` holds the whole fix.
- On Mounted Movement, Hitting the Spot and Shooting on the Move (approved) a C on the covered target's head is not counted toward "Poor
  hits", though the page's A count leaves it out; on Go / Stop it is since v591. Offer to match them.
- New session's points line says "NS −10" on every hit-factor Skill, also where no no-shoot stands (Unmounted Movement, the Special
  Challenges tiles, Moving Targets). The scorecards say it only where there is one. Offer to match them.
- A range day's review does not repeat what a movement or transition Skill's hits showed on Results: a session with "Low hits on the
  mover" can read "No clear trend yet" there. Offer to carry the reading over.
- The "Your hits" and "Your times" cards of the four Skills with a Distance choice (Practical Accuracy, Doubles, Group Shooting, Trigger
  Control at Speed) put sessions from every distance together; Moving Targets' cards show one kind of mover at a time. Offer to match
  them. The same for History's trend arrow, which compares an entry's runs across distances and movers.
- On the four transition Skills (approved) a shooter who pushes every shot to one side is told "Hits pulled to the side" (dragged shots)
  beside "Hits trending to one side" in 4 to 10 sessions of 10: the app does not know how those targets stand, so the check of 2026-12-25
  on the Special Challenges tiles cannot be used as it is. Offer to say only the second when the hits on every target go the same way.
- "As you improve" (p. 226) on the six Special Challenges tiles: left out as on the other Skills, offered with Seated Start.
- Showing the time of each move on its own (splits, transitions, moves) on the tiles and movement Skills whose order of fire is known:
  typed splits show there as "Time between shots", average and slowest (`plans` in `src/data/shotTimes.ts`).
- Unmounted Movement (approved): the only drawing left whose arrow between two positions (8 yd) runs between the marks' ends instead of
  from middle to middle. Mentioned with Into and Out of Position. Its committed picture differs from what the tool draws in one 2 x 2
  pixel spot: look at it before overwriting it.
- Trend row under Your progress when every hit goes one way (low left, say): Barrel Lean, Into and Out of Position and the movement Skills
  name the way, the start tiles and Low Port (approved) say "None". Mentioned with Into and Out of Position. Offer to match them.
- When hits lean one way on a Skill that does not coach grip (Go / Stop, say), the page draws the trend and says nothing of it: it could
  point to a Skill that does (Practical Accuracy).
- The book's Evolution ("As you improve") on the other Skills, as on Mock Stage Training and proposal #7's Skills: offered to the user,
  their choice of 2026-11-25 still leaves it out.
- Showing Sight Tracking's notes in its History details (offered with #9, no answer).
- Partly covered targets the book's samples show and our approved drawings do not (offered with #9): Single-handed Shooting p. 95 (a
  fifth target, left out; Target Transitions and Spot to Spot Transitions share the drawing), Wide Transitions p. 165 (the right
  pair's second target), Designated Target p. 181 (T5), Unmounted Movement p. 189 (position 1's second target; scored, so its NS too).
- Reading shots dragged on and off targets on Distance Changeup and Unmounted Movement too, as on the transition Skills.
- On a pass/fail entry the range day's "below your usual" line reads oddly: "Today's average pass rate was 0% passed, 100% off your last
  4 results (25% passed)."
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
  `src/components/SkillSession.tsx`. Hit reading: `src/data/hitPatterns.ts`, `src/data/transitionHits.ts`, `src/data/movementHits.ts`.
- Other entries: `src/data/importedDrills.ts`, `src/data/practicalShootingStandards.ts` (the book's drills), `src/data/classifiers.ts`.
  Scorecards: `src/components/FiftyRoundWorksheet.tsx`; the pass/fail standards they score: `src/data/parTimeStandards.ts`. Your
  progress: `src/components/ProgressTrend.tsx`.
- Range plans: `src/components/RangePlans.tsx`, `src/data/rangeNeeds.ts`, `src/data/readyPlans.ts`, `src/data/skillRounds.ts`; the range
  day's review `src/coaching.ts`.
- Drawings: `tools/setup-graphics/` (one script each), shown through `src/components/SetupDiagram.tsx`.

## Older notes

Until 2026-12-24 this file also held the notes of every chat since 2026-12-06. What they record is in the dated lines of
`QC_TRACKER.md`; the old file is kept in the project's history: `git show cd88a01:QC_HANDOVER.md`.
