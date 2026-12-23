# QC handover: everything still open (2026-12-17, live copy v577, 122 approved; Skills, the six standards drafts and the proficiency proposals in review)

## Paste this into the new chat (updated 2026-12-17)

> Continue the Chuting Depot QC and approval work. Repository bachnforth/Shooting-App: start from `main` (it holds everything,
> live copy v577). Read `CLAUDE.md`, then `QC_HANDOVER.md` (start at "Start here: the proficiency proposals"), then load the
> chuting-depot-qc skill. Read `BOOK_NOTES.md` and `PROFICIENCY_REVIEW.md` before touching Skills, coaching, hit reading or goals.
> Live review copy: https://claude.ai/artifact/2yia1y4jFmQNxE7Gpd6GJc (version 577). Build the proficiency proposals one at a time
> in the agreed order (#3, #4, #2 and #8 are approved), starting with the Hit patterns item under them, then #6; then go back to the approvals queue.

## Start here: the proficiency proposals (user, 2026-12-17)

`PROFICIENCY_REVIEW.md` holds nine proposals for better inputs and coaching, each with the book's wording, pages, what is ours and
the build it copies. #1 Shot times is built and approved (2026-12-17, live v555; rule in SKILL.md, "Shot times"). Agreed next
(proposed 2026-12-17; the user then asked to move to a new chat, so confirm the order once at the start): build one at a time, show
phone screenshots and ask "Is <name> approved as it is now?" before the next:

1. **#3 Measurement Drill: built, changed and approved 2026-12-22** (v566): Measure reads the muzzle rise; Return is one notes box.
2. **#4 Confirmation Drill level table: built and approved 2026-12-23** (v567; Hit patterns by level v568).
3. **#2 Start tiles: Loaded and Empty table built and approved 2026-12-23** (v569; First shot and splits drop-down across the app v574).
4. **#8 Special Challenges hit reading** built and approved 2026-12-23 (v577): scattered hits (p. 225) and, at the user's request, shots dragged on and off the targets, with a Target order drop-down; the four transition Skills got the same drag test.
   - **Next, before #6: Hit patterns names directions from chance.** Drafted, tested and proposed to the user 2026-12-23; NOT live, it changes approved pages and waits for their yes. The code is `design/hit-patterns-false-trends.patch` (`git apply` it on v577), the picture `design/hit-patterns-false-trends-proposal.png`, numbers and limits in the last QC_TRACKER.md entry. After a yes: apply, typecheck, compare every Skill with the live build, then ship as v578.
5. **#6 Classifiers: cold runs** (first run of a day; ours) as a row in the chart's table.
6. **#5 Pass/fail standards: "By string"** passes in the last five, and range-day coaching naming the string.
7. **#9 Mock Stage Training: optional note per run** (copies Sight Tracking's note; NOT mistake buttons).
8. **#7 Movement Skills**: fixed setups scored by hit factor plus the direction-of-travel reading, done inside each movement Skill's approval.

Then the approvals queue below. **Table Start: Empty Gun approved 2026-12-23.** Before that it was shown on
2026-12-16 and the user answered with the coaching sweep, not an approval.

## What the 2026-12-16 / 12-17 chat changed (read first)

- **Coaching fits the skill trained** (SKILL.md rule): grip and trigger hit advice only on `coachesGrip` entries
  (`src/data/hitPatterns.ts`); transition Skills read hits in their own drill's words (`hitReadings` in `src/data/skillSessions.ts`:
  Wide Transitions p. 166, Designated Target p. 182, Rhythm Drill pp. 221-222 with a `clustered` reading). Live v554.
- **Shot times** (SKILL.md rule): `src/data/shotTimes.ts`, `src/components/ShotTimes.tsx`; box on Skills reps and hit-factor strings,
  "Your times" on Results and Your progress; readings only for Practical Accuracy, Accelerator, MXAD. Live v555, approved.
- Publishing flow unchanged: commit on the branch, merge `origin/claude/combined-review` into a temporary branch (conflicts in
  `src/coaching.ts`: keep HEAD; `QC_TRACKER.md`: drop the markers), build, publish the new bundle with publish_files (remove the old
  one), push the branch and `main`, check the "Publish phone app" run.

## The approvals queue, after the proposals (user, 2026-12-14: "I want to start with the open skills, and then proceed with the new standards")

1. **Open Skills**, in the order of the Skill builders list in `QC_TRACKER.md` (every `[~]` there). Approved so far in this run:
   Confirmation Drill, Wide Transitions, Spot to Spot Transitions, Bar Hop, Target Transitions (2026-12-14), Designated Target
   and Rhythm Drill (2026-12-15). Since 2026-12-15 no Skill has Clean / Not clean or mistake buttons (hits, times and the book's
   Watch for list; see SKILL.md). Special Challenges was removed (user, 2026-12-16), then brought back the same day as seven tiles with fixed setups, and Unmounted Movement got a fixed setup; both are scored by hit factor (see SKILL.md). Unmounted Movement and Table Start: Loaded Gun approved 2026-12-16. Coaching swept on 2026-12-16 so it fits each skill trained (rule in SKILL.md, "Coaching fits the skill trained"); proposals for better inputs and coaching are in PROFICIENCY_REVIEW.md, #1 Shot times built and approved (2026-12-17); the rest wait for the user to pick. #2's first shot already shows on the start tiles through shot times. **Next: the other five Special Challenges tiles** (Table Start: Empty Gun approved 2026-12-23; Seated Start first), Mounted Movement, Hitting the Spot, Shooting on
   the Move, Go / Stop, the earlier drafts Moving Targets, Movement and Mock Stage Training, and Soft Stops (added
   by another chat, 2026-12-14). For each: phone screenshots (SendUserFile), the book's wording (pages in `BOOK_NOTES.md` /
   `SKILL_BUILDER_COACHING.md`) beside every line of the page with our own content marked, then the one question
   "Is <name> approved as it is now?".
2. **The six standards drafts** (next section), one at a time, the same way: show the page and the source sheet side by side, list the
   interpretations the user confirmed (tracker log 2026-12-13 and 2026-12-14), and ask "Is <name> approved as it is now?".

Mark `[x]` only on the user's explicit approval, log it with the running count, and keep `HANDOVER.md`'s approved count and list in sync.
Publishing (live copy plus `main`, which updates the phone app) follows the house rules: fetch `main` first, other sessions push to it;
then confirm the "Publish phone app" Actions run for the pushed commit is green and add a dated line to `QC_TRACKER.md`.

## What changed in the 2026-12-14 / 12-15 chat (read before reviewing the next Skills)

- **Set-up goes in the Setup caption, never in the course of fire** (user: "Under CoF is really setup. Not a part of the COF"). Rule
  added to `SKILL.md`; five Skills fixed (Designated Target, Target Transitions, Mock Stage Training, Special Challenges, Spot to
  Spot). Check every remaining Skill for it.
- **Redundancy rule enforced on Skills coaching**: a fix said once, in one place (Target Transitions was sent back for it). Check each
  remaining Skill's mistakes and "What to watch for" lines for repeats before showing it.
- **Targets asked, never assumed** (user: "We need to ask the user how many targets..."): drills with a variable target count use
  `targetChoices` in `src/data/skillSessions.ts`; the Targets drop-down reads "Choose" and Start rep 1 stays off until a pick.
- **Hits-only logging** (user: "calling clean/not clean doesn't really make sense for a complex drill like this... log the hits, and
  then for the app to suggest coaching based on the hit pattern"): `hitsOnly: true` in a drill's session config (now Designated
  Target, Target Transitions, Wide Transitions). Reps are tapped target by target with no Clean / Not clean; Results shows A hits and
  "What to work on" read by `src/data/transitionHits.ts` (pulled to the side, trending to one side, high or low, scattered, all A),
  plus "Also watch for" with mistakes hits can't show. History reads "x/y A hits". If a remaining Skill is a complex multi-target
  drill (Rhythm Drill, Moving Targets, Mock Stage Training may be), ask the user whether it should log hits only too.
- **No author credits in descriptions**: every "Developed by Hwansik Kim." removed (user, 2026-12-15).
- **Loadouts**: Designated Target is two full magazines with no note (user). Prefer plain "Full" magazines where the round count
  depends on choices.

## Six standards drafts waiting for approval (added 2026-12-14)

Built and published in the session on branch `claude/clever-dijkstra-49n9x2` (live copy v510 and the phone app; the source logos followed in v511 and v512).
The user will work their approvals here. Each is `[~]` under "Other standards" in `QC_TRACKER.md`; the build notes and every
confirmed interpretation are in the tracker's 2026-12-13 and 2026-12-14 log lines. Mark `[x]` only on "<name> approved".

- Gateway Performance Standards (Gateway Defense)
- Billy Drill Standards (SpecTrain)
- Modern Samurai Black Belt Standards (Modern Samurai Project)
- Bill Drill Run Down (Xray Alpha)
- Velox Pistol Standards (Velox Training Group)
- PSTG K Standards (Practical Shooting Training Group, Ben Stoeger)

## Where we stopped (2026-12-12, live copy v452)

- **Last item: Trigger Control at Speed (Skills), approved 2026-12-10.** Since 2026-12-08: its drawing removed (one target); the Distance drop-down and hit
  goals added; "A slower shot fails the rep." removed; description now "Train how to break shots aggressively without disrupting your
  sight picture." (the user's wording). Asked "Do you approve the Trigger Control at Speed page as it is now?"; the user answered "No"
  and asked for a handover. In the next chat the user showed a 7 yd practice run's Hit patterns card: the card took the 5 low hits as
  "your group" and called the 3 clean hits on the aim point a high trend. Fixed in v444 (log 2026-12-09 "Hit patterns read from the
  aim point"): hits are read from the aim point (A zone's middle), the goal ring sits round the most hits (consistency); v445 draws
  the hit dots on top. The user called it "an improvement for sure" and asked for the rep logging to be "guided and easy with
  minimal searching/scrolling"; the user said "Yes" to the mockup `design/rep-logging-proposal.png` and it was built for every Skills
  drill in v446 (log 2026-12-09 "Guided rep logging built"); v447 scrolls to the call once the hits are marked (the user's phone
  report). The gap under every page on the iPhone home-screen app was fixed
  in the phone app only (log 2026-12-09 "pages now reach the bottom of the screen"; the review copy is unchanged). The user did not
  say yet whether the bottom bar now sits at the bottom. On 2026-12-10 the user asked to set the latest session against the 5 before it
  on the Hit patterns card; after four tries (log 2026-12-10, five lines) the user said "Yes, publish it" to the fourth (both sets on
  one target in two colors, `design/hit-patterns-compare-proposal.png`): live in v448 and the phone app. The user then reported the bottom bar
  "slightly cut off at the bottom" in the home-screen app; the fit script was reworked (log 2026-12-10 "bottom bar ran off the bottom").
  The user's next screenshot showed the bar exactly at the bottom. The guided rep logging, the Hit patterns card and then Trigger Control at Speed itself
  were approved (log 2026-12-10; 106 approved). Practical Accuracy presented; its description shortened in v449 (log 2026-12-10). The user then asked whether a 7 yd Practical Accuracy session's Hit
  patterns card "looks right"; a correction to the grouping was built on the branch, NOT published (log 2026-12-10 "Hit patterns
  correction proposed"). The user then asked to remove the table's "On your aim point" row (log 2026-12-11,
  `design/hit-patterns-no-aim-row-proposal.png`). The user then logged simulation sessions and asked for problems: the "N before" column
  read the earlier sessions pooled as one (log 2026-12-11 "before column pooled"); the user said "Yes" to reading them run by run (log
  2026-12-11 "read run by run", `design/hit-patterns-before-by-run-proposal.png`), then asked for one overall trend for the runs before,
  the most recurring (log 2026-12-11 "one overall trend"). All of it published in v450 and the phone app ("Yes, publish it"; log
  2026-12-11 "v450"). Practical Accuracy approved 2026-12-11 ("Yes"; 107 approved). Doubles presented; its description
  shortened and the 0.25 s split goal moved to the New session page's goal line at 7 yd (log 2026-12-11 "Doubles description
  shortened", `design/doubles-split-goal-proposal.png`); published in v451 ("Yes"). Book wording quoted beside every line and "Is
  Doubles approved as it is now?" asked; the user answered with a Results page screenshot asking for this session's Hit patterns
  target there: built on the branch, NOT published (log 2026-12-11 "Skills Results page", `design/results-hit-patterns-proposal.png`).
  The user then called the page "clunky" and asked for a rethink with other apps for ideas: redesign proposed (log
  2026-12-11 "Skills Results page redesign proposed", `design/results-page-proposal.png`); the user said "Yes, build it" and it is
  built and published in v452 ("Yes"; log 2026-12-11 "Skills Results page redesign built", `design/results-page-built.png`).
  On 2026-12-12 the user asked whether a phone Results page looked right; it did, and the user said "No" to measuring the group as
  the main cluster only (log 2026-12-12). Then the user asked for the hits to be more proportional (with a target photo): each hit
  was drawn the size of a 9 mm hole, then undone at the user's word ("Nevermind go back to the initial design"; log 2026-12-12).
  App code matches v452. Doubles approved 2026-12-12 ("Yes"; 108 approved; its description ending, item 2 below, settled with it).
  The user then asked for a handover for an in-depth review of every approved entry (uniformity, house rules, text, pictures,
  user interface, ideas for the look and ease of use): `REVIEW_HANDOVER.md`. **Next: that review.** Then Sight Tracking.
- **Built at the user's request and shown, not yet "approved"** (present each once Trigger Control at Speed is settled, or when asked):
  1. Hit goals per distance on Practical Accuracy, Doubles, Group Shooting and Trigger Control at Speed: 7 yd a group the size of a fist
     (4 in), 10 yd an open hand print (about 7 in), 15 and 25 yd every hit in the A zone. Never pass or fail: the word is "Goal", and the
     card says how many hits land outside it and where. `src/data/hitGoals.ts`; log 2026-12-08 "Hit goals reworked" and 2026-12-09
     "10 yd hit goal changed to an open hand print".
  2. ~~Doubles description ending~~ ("Push the pace to the point of failure, so you can see where your shooting fundamentals
     break down."): approved with the Doubles page, 2026-12-12.
  3. J3 target picture centred (v438).
  4. Saving and History (v439, v440; the user said "Yes" to each fix): saving any scorecard closes it and shows "Saved to History.";
     par-time standards say "4/6 strings passed" ("stages" on P1T and Raven Wing) in History; History's rounds count each entry's real
     rounds (par-time standards their round count, Skills sessions each rep's rounds, dry fire 0).
- **The book:** `BOOK_NOTES.md` holds what *Practical Shooting Training* says, page by page (all 115 photos read 2026-12-08). Answer
  the user's questions from it and the photos, never from memory, and say plainly when the book does not say.

## Still open, in order

1. The app-wide review (`REVIEW_HANDOVER.md`; findings go in `APP_REVIEW.md`).
2. The rest of section B (Skills), one per reply, in the table's order, starting with Sight Tracking. Moving Targets: the
   user said to come back to it later.
3. The three items waiting for approval (above).
4. Whether to build the 14-string long Man Card (the Word file's "Rifle OWB").
5. Later, one at a time: the 17 files under "Other drills and targets" (build each as an entry or remove it); candidate standards
   from `research/STANDARDS_DIRECTORY.md` (the user's list, made with ChatGPT; read each standard's own page first).
6. Sections C and D below, and "Offers waiting for a yes or no".

## Publishing in a new chat

Earlier chats kept a copy of the live files in their scratchpad (a temporary folder); a new chat starts without it. Steps:

1. `npm run -s typecheck`, then `npx expo export --platform web --output-dir <scratchpad>/dist` and
   `node pwa/finish-build.mjs <scratchpad>/dist`. If `node_modules` is missing, run `pnpm install --frozen-lockfile` first.
2. Check the change: serve `<scratchpad>/dist` with `python3 -m http.server 8765` and drive it with Playwright at 390 x 844
   (Train > section > entry; close a sheet with `[aria-label="Close"]`; use `.last()` for buttons inside an open sheet). Send the user
   a phone-sized screenshot.
3. `list_files` on the artifact gives the live version id and the old bundle's path (at v452:
   `appjs/static/js/web/index-b79bc06f04ba509b8cf33c29ae98f445.js`).
4. Copy the new `<scratchpad>/dist/_expo/static/js/web/index-*.js` to `<scratchpad>/live/appjs/static/js/web/` and run
   `sed -i 's#"/assets/#"assets/#g'` on it. Write `<scratchpad>/live/index.html` with exactly these four lines (new bundle name):
   `<title>Chuting Depot</title>`,
   `<style>html,body{height:100%}body{overflow:hidden;background:#0d1512}#root{display:flex;height:100%;flex:1}</style>`,
   `<div id="root"></div>`, `<script src="appjs/static/js/web/index-<hash>.js" defer></script>`.
5. Pictures and files: the app names many files that were never uploaded (the viewer cannot open PDFs), so upload only what the
   change added or replaced under `assets/` (git shows it): its built copy is under `<scratchpad>/dist/assets/...`, served at the
   same path the bundle names (`assets/assets/...`, as `list_files` shows); remove the replaced one.
6. `publish_files`: base_version = the live version, files = index.html + the new bundle (+ new pictures), remove = the old bundle
   (+ replaced pictures).
7. Add the new version id to the change's `QC_TRACKER.md` line, commit, push the branch, then fast-forward `main`
   (`git fetch origin main`, check `origin/main` is an ancestor of HEAD, `git push origin HEAD:main`) and wait for the "Publish phone
   app" GitHub Actions run to finish green (`gh api "repos/bachnforth/Shooting-App/actions/runs?branch=main&per_page=1"`).

## Earlier: since the 2026-12-07 note (2026-12-08, live copy v420 to v433)

- Work moved to branch `claude/chuting-depot-qc-approval-vohqm4` (it holds everything above; `main` matches it).
- Approved and published: Drills headings (Printable targets, Cold starts, Hit-factor drills) and a Search box on every Train list;
  the Resource library grouped like Train (Rules, Drills, Standards, Assessments, Zeroing targets, Other drills and targets) with
  "For <entry>" on each file; the USPSA rulebook in Resources; the PDF viewer draws only the pages near the view (log 2026-12-08).
- Bill / Reload / Bill, Blake Drill, El Prez, Criss Cross, Strong Hand Only and Weak Hand Only approved 2026-12-08: all ten book drills done (103 approved). BAER Standard Distance choice and category tiles on Drills and Resources done (v421). BAER's distance is now the shared drop-down; Manzano Tactical Cold Standards and Achilles Heel Man Card Drill added to Cold starts, in review (v422); rifle magazines on their Rifle levels (v423). App-wide uniformity pass (v424): multi-string entries scored string by string like the Standards, one shared drop-down for every single choice, bottom buttons open a tab's top page, and the build-by-reference rule (skill, `SESSION_HANDOVER.md`, `CLAUDE.md`). Then v425 to v428: C-zone Misses label (Manzano, Man Card), file pictures and file-named buttons on every Standard and Assessment. All approved 2026-12-08: BAER distance, Manzano Cold Standards, Man Card, category tiles (105 approved). Open: whether to build the 14-string long Man Card (the Word file's "Rifle OWB"). v429: no setup drawing on any one-target entry (user, 2026-12-08), the facts it carried moved to a "Target:" line (five Standards) or the description (Measurement Drill's 5 yards). v430: target pictures (heading "Target") on Wilson 5x5, J3, P1T Elite, Norstar and Candle in place of their "Target:" lines; `research/` holds the user's standards directory (29 candidate standards with links, unchecked) for later. v432: every USPSA/IPSC target in the drawings is cardboard brown (tap target's colors) and the home-screen icon is a cardboard USPSA target with six hits in the A zone. v433: all of it two shades darker (user picked sample C; drawings, tap target and icon), approved 2026-12-08; the target icon shows on the user's iPhone (re-added after the icons were served under their plain names too). Target pictures approved. Skills review: Moving Targets set aside for later; Trigger Control at Speed presented, its drawing removed at the user's request, approval still open. Next: section B (Skills).
- Later, one at a time: the 17 files under "Other drills and targets" (build each as an entry or remove it).
- Later: candidate standards from `research/STANDARDS_DIRECTORY.md` (the user's list, made with ChatGPT; read each standard's own page first).

## How to work

- Rules: `.claude/skills/chuting-depot-qc/SKILL.md` (uniformity first; one item at a time; never guess numbers; flag interpretations).
- **One thing per reply** (user, 2026-12-06): one entry with a phone-sized screenshot (`SendUserFile`), what it shows in short
  bullets, at most one question, ending with 'If it looks right, write "<name> approved".' Keep replies short; define jargon.
- Answer the user's questions from the book photos and the code, never from memory; say plainly when the book does not say.
- Local preview: `npx expo export --platform web --output-dir <scratchpad>/web`, serve it with `python3 -m http.server 8765` from that
  folder (restart it after each export), and drive it with Playwright at 390 x 844 (Train > Drills > the entry).
- Approval: mark `[x]` in `QC_TRACKER.md` only when the user writes "<item> approved" (or answers "Yes" to "Is <item> approved?").
  Add a dated log line and update the approved count and list in `HANDOVER.md` (111 approved now).
- After every change: typecheck (`npm run -s typecheck`), web export, phone-app build (`node pwa/finish-build.mjs`), a phone-sized
  browser check, then publish the live copy (steps in the skill, "Live review copy"). **Every publish: also merge into `main` and push
  `main`** (the iPhone app rebuilds from it); fetch first and confirm the GitHub Actions run is green.
- Commit and push to the branch after each change. No pull request unless asked. Say plainly what was and was not checked.
- Book photos: `assets/resources/Practical Shooting Training/`, indexed by drill in `SKILL_BUILDER_COACHING.md`.
- Where things live: Skills text `src/data/skillBuilderDrills.ts`; Skills mistakes and coaching `src/data/skillSessions.ts`; book
  standard drills `src/data/practicalShootingStandards.ts`; range needs `src/data/rangeNeeds.ts`; ready-made plans
  `src/data/readyPlans.ts`; drawings `tools/setup-graphics/` (registered in `src/components/SetupDiagram.tsx`).

## Open for QC (all `[~]` in `QC_TRACKER.md`)

Each item's full log is the dated `QC_TRACKER.md` entry named below. Check each page in the live copy against its book photos.

### A. Drills: the book's 10 standard drills (all ten approved 2026-12-08; kept for reference; log 2026-12-06 "The book's ten standard drills")

**Approved (2026-12-07):** One Per Target, Pairs on One Target, 4 Aces, Bill Drill.
**Next, one per reply in this order:** Bill / Reload / Bill, Blake Drill, El Prez, Criss Cross, Strong Hand Only, Weak Hand Only.

How the ten work now (all settled with the user; do not ask again):
- No par times, no class / live / dry choice, no goal times or start adders (user, 2026-12-06: "This isn't really a dryfire app").
- Hit-factor scoring: Score a run opens the shared hit-factor scorecard (the one Accelerator and MXAD use) with a **Distance**
  dropdown beside Power factor (3, 7, 10, 15 or 25 yd; 3 to 15 for Criss Cross, Strong Hand Only, Weak Hand Only). The result keeps
  the distance; Your progress draws one line per distance.
- Step 1: "Start at the desired distance with the handgun holstered." (El Prez: "... with your back to the targets and the handgun
  holstered."). No cone anywhere (user: "not necessary for the drill").
- The six three-target drills show a setup drawing (`tools/setup-graphics/k_book_standards.py`: three targets, "1 yd" between
  edges, the distances on the arrow) and no setup text. The four one-target drills have no drawing (user: "fairly useless") and read
  "Target: one USPSA target at 3, 7, 10, 15 or 25 yards."
- Reload drills: the first magazine holds only the rounds fired before the reload, so the reload is from slide lock (approved with
  4 Aces). Range plans count these drills as needing 3 yd (the shortest choice). Categories Speed / Reload / Accuracy are accepted.
- Source credit sits just above Your progress on every page (Drills moved there 2026-12-07).

What to say about each remaining drill (the book's p. 79 / 141 procedure in quotes):
- **Bill / Reload / Bill:** "Engage one, 6 rounds, reload, 6 more"; magazines 6 + 6; one target, no drawing; Reload.
- **Blake Drill:** "Engage each target with 2 rounds"; 6 rounds, one magazine; drawing (3 to 25 yd); Speed.
- **El Prez:** "Turn, draw, engage each target w/2, reload, reengage each w/2"; 6 + 6; drawing (3 to 25 yd); Reload.
- **Criss Cross:** the book: "Engage each of the 6 A zones in a criss cross pattern" (no round count); 12 rounds and one reload
  from the user's screenshot (2026-12-06), 2 rounds per A zone **confirmed**; which A zone first and the second pass's direction are
  left to the shooter (say so when presenting it); 6 + 6; drawing (3 to 15 yd); category Reload (was Speed).
- **Strong Hand Only:** "Engage each target w/ 2 rounds Strong hand only"; 6 rounds; drawing (3 to 15 yd); Accuracy.
- **Weak Hand Only:** "Engage each target w/ 2 rounds weak hand only", goal "2.5 w/transfer" (so: draw, then transfer to the weak
  hand); 6 rounds; drawing (3 to 15 yd); Accuracy.
- Not asked yet, offer once the ten are done: the same Distance choice for BAER Standard (a timed drill at a distance you choose).

Also in review: the classifier **training goal line** on every classifier's Classification card (log 2026-12-06, "Classifier training
goal added"), and dry Skills' list card now reads "Variable distance" instead of "At home" (log 2026-12-06, "Four set-aside drills").

### B. Skills: 20 in review (Moving Targets presented, come back to it later; next: Sight Tracking)

Common to all, to confirm once: mistake names are ours unless shared (Not target focused, Pushed the gun, Rushed the shots, Not ready
to move, Over-confirmed, Under-confirmed, Overswing, Shot dragged, Broke shot early, Rough stop, Tense shoulders, Overcorrected the
recoil); the book's "evolutions" are left out; drawings are examples (positions, spacing and T-numbers ours unless printed); the
book's levels are named "B class" and "Master and Grandmaster".

| Skill | Pages | Log entry (2026-12-06 unless noted) | Item-specific interpretations |
|---|---|---|---|
| Moving Targets *(presented 2026-12-08; user: come back to it later)* | 115-116, 183-184 | "Moving Targets rebuilt", "Level 3 pages 183-184" | Start cone drawn as the firing line; nothing links the popper to the drop turner; "Left the planned order" |
| ~~Doubles~~ *(approved 2026-12-12)* | 91-93, 153-155 | "Doubles added" | No start position; category Speed; time box is the slowest split |
| ~~Sight Tracking~~ *(approved 2026-12-12)* | 131, 217 | "Sight Tracking added" | Recoil Control focus; category Accuracy; no round count (Full) |
| ~~Group Shooting~~ *(approved 2026-12-12)* | 81-83, 143-144 | "Group Shooting added" | A rep is one 5-round group; no drawing (one target); "Jerked the trigger" (renamed from "Pressed all at once" 2026-12-12) |
| ~~Single-handed Shooting~~ *(approved 2026-12-12)* | 95-96, 157-158 | "Single-handed Shooting added" | Trigger Control focus; "strong / weak hand" for dominant / non-dominant; fifth target left out of the drawing |
| Confirmation Drill | 125-127, 211-213 | "Confirmation Drill added" | Vision focus; one target per level, T1-T3; iron-sight "2.5" tip left out |
| Wide Transitions | 165-166 | "Wide Transitions rebuilt" | Two targets per array, 45 degrees each side, 11 ft out; "Transition time" box |
| Unmounted Movement | 189-191 | "Five movement Skills rebuilt" | Shared with the next four: cones drawn as firing lines named Position 1, 2; printed spacings labelled as printed; round counts vary |
| Mounted Movement | 193-194 | same | "Start in either position" for "any desired position" |
| Hitting the Spot | 195-196 | same | "Stance too tall or narrow" |
| Shooting on the Move | 197-198 | same | Distance shows as variable (10 yd is between positions) |
| Go / Stop | 205-207 | same | "Position" for the book's "cone"; old 7 rounds removed (not from the book) |
| Spot to Spot Transitions | 101-102, 167-168 | "Four set-aside drills brought back" | Category stays Dry Fire; reuses Single-handed's drawing |
| Bar Hop | 185-186 | same | **Correction:** no draw (the book: start in a shooting stance); "Off balance or narrow stance" |
| Mock Stage Training | 121-122, 209-210 | same | Drawing after the book's sample; positions, spacing, T-numbers ours |
| Target Transitions *(draft)* | 97-99, 159-164 | "Five more Skills sessions built as drafts" | Reuses Single-handed's drawing; "Missed the vertical change" |
| Designated Target *(draft)* | 181-182 | same | 2 rounds per engagement, 18 rounds (10 + 8), read from the book's example; "Tunnel vision on the sights", "Could not find the center" |
| Rhythm Drill *(draft)* | 221-223 | same | Round count (none printed: Full); 3 targets at 7 yd, holster (from the tips); category Speed, area Transitions; "Gun late to the next target", "Broke the rhythm", "Looked at the wrong spot" |
| Movement *(draft)* | 117-119 | same | Two positions, five targets drawn; "Unsafe muzzle or finger", "Not at full speed", "Gun mounted late" |
| Special Challenges *(draft)* | 225-226 | same | Category Accuracy, area Stage Skills; barrel lean drawn as the example; "Shot predictively" |

### C. App-wide features in review

- **Range plans** (log 2026-12-05 "fixes a to f", "what each entry needs", "setup questions"; 2026-12-06 "ready-made plans"):
  confirm the range-needs readings (holster left out where no start position is given; Manzano as 3 sheets; P1T Cold V2 at 3 yd),
  "Rifle or PCC" as one choice, which drill trains which focus, a cold start runs once, and the Stage Skills classifier picks.
- **Printable scoring zones** (J3 3×5, P1T 4×4, Norstar A6 and A4; log 2026-12-05 "Printable scoring zones re-checked").

### D. Open decisions (`CLASSIFIER_CONSISTENCY_REVIEW.md`)

- D8: classifier page wording ("drills trained" in History; the user wanted improvement ideas).
- D18: remove the classifier "category"? On hold until the user comes back to it.

## Offers waiting for a yes or no

1. Add the newer Skills (Spot to Spot, Measurement, Bar Hop, Mock Stage, Target Transitions, Designated Target, Rhythm Drill,
   Movement, Special Challenges) and the 10 book drills to the ready-made range plans (none of them is in a plan yet).
2. Hold-Off Transition is still deferred (not in the app).

## Noted, not done

- The "Unable to open resource" message uses the phone-only dialog (`Alert`), which shows nothing on the web; `confirmThen` in
  `src/components/Ui.tsx` shows how to make a dialog work there. Editing a saved result is not built (History has Delete, v419).

## Information needed from the user

- Pages not sent: 170 (Transition Exit / Entry, Level 3), 214, 218-220 and 224 (Special Drills). They may hold text for Measurement,
  Sight Tracking, Rhythm Drill or Special Challenges.
- The Level 3 Classifier Training page number (the photo shows none; saved as `classifier-training-level-3`).
- Round count the book does not print: Rhythm Drill (kept as a full magazine unless the user gives one).
