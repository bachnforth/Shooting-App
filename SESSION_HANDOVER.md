# Current state (2026-12-12): read this first
- **Next: the app-wide review. Start from `REVIEW_HANDOVER.md`** (its "Paste this into the new chat"). Everything else still open
  is in `QC_HANDOVER.md` ("Where we stopped"). Branch `claude/chuting-depot-qc-approval-vohqm4`; `main` matches it. Live review
  copy v452. 108 approved. The notes below are older history.

# Earlier state (2026-11-30)
- **Branch for review: `claude/sharp-darwin-z1gr2n`** holds all the work (2026-12-01): it merged `claude/beautiful-dijkstra-72qbhk`
  (Candle Challenge plus the `claude/stoic-allen-516kdq` work below). `main` stops at the Candle Challenge merge (111df09); bring it up when the user asks.
- **All 63 classifiers are approved**; 97 items approved in total (see `HANDOVER.md`). Do not resume at 23-01: that note was main's old
  state from 2026-11-11.
- Latest work (2026-11-27 to 11-30, details at the end of this file and in `QC_TRACKER.md`): hit-factor drills moved to Drills ("HF scoring"
  filter); Skills sessions with Train buttons and Get coaching (Transition Exit / Entry, in review); info tiles removed; Score a run buttons
  everywhere; standards and assessments scored per string (Score string / stage N, Enter, Entered / Next, results open after the last one).
- Live review copy: https://claude.ai/artifact/2yia1y4jFmQNxE7Gpd6GJc (version 419). **Everything still open for QC: `QC_HANDOVER.md` (2026-12-06).**
- 2026-12-06 (later): work continues on branch `claude/bold-franklin-taclfu`, which holds everything from `claude/sharp-darwin-z1gr2n`;
  `main` matches it (v419). 2026-12-07: the book's standard drills One Per Target, Pairs on One Target, 4 Aces and Bill Drill approved;
  History results have a Delete button. **Start from `QC_HANDOVER.md`.**
- 2026-12-05: **Distance Changeup approved** (Skills session on v381). Tap targets (every scorecard) now have amber Undo / Clear buttons and press and hold to place or move a shot (approved with tap-on-target hit logging, 2026-12-05).
- 2026-11-30: **Candle Challenge approved** and **Transition Exit / Entry approved** (Skills session pattern approved; its How to log kept as on v376).
- 2026-11-30: Norstar Tier 1 results now say "Strings passed" (presentation only, user asked; approval unaffected).
- 2026-11-30 (branch `claude/stoic-allen-516kdq`, merged with main's Candle Challenge work): Chuting Depot printable scoring zones added and
  branded (J3 3×5, P1T 4×4, Norstar A6 & A4; tools/printables/scoring_zones.py; in review). Distance Changeup moved from Drills to Skills
  as a session (in review).
- Classifiers with more than one string (13) score string by string like the standards (2026-11-30; **approved 2026-12-05** after a full check of all 13).
- Range plans (2026-11-30, in review): Train > Range plans; src/components/RangePlans.tsx, src/coaching.ts, src/data/dryFire.ts; results saved during a range day carry planRunId. 2026-12-05: fixes a to f done (v391); each entry's range needs read from its source into src/data/rangeNeeds.ts (93 entries; 9 Skills wait for book pages); setup questions (Your range page, src/data/rangeNeeds.ts rangeMisfits), training focus and the suggested order done (v392); in review.
- Tap-on-target hit logging (2026-11-30; **approved 2026-12-05**, pattern in HANDOVER.md): every A/C/D/M scorecard; zones from the rulebook's Appendix B1 (saved in assets/resources/USPSA/), in src/data/uspsaTargetZones.json.

# Handover: Chuting Depot QC workflow (2026-11-26, end of session)

## Paste this into a new chat

> Continue the Chuting Depot QC work. Repository bachnforth/Shooting-App, branch claude/beautiful-dijkstra-72qbhk.
> Read SESSION_HANDOVER.md first and load the chuting-depot-qc skill. Classifiers, Standards, Assessments and Drills (cold starts
> included) are done; the only section left is Skills (19 skill builders). Keep the app uniform, intuitive, simple and practical.

Live review copy (Artifact): https://claude.ai/artifact/2yia1y4jFmQNxE7Gpd6GJc (version 348; current script
`appjs/static/js/web/index-38347c677feb47f8c52c3698a843563a.js`). Everything is committed and pushed to
`claude/99-series-classifiers-hs50ib`. The user has not asked for a merge into main or a pull request.

## The guiding principle: uniformity (the user's top priority)
The user wants the app to be **intuitive, simple and practical**, and **the same everywhere it can be**. Before building anything,
find the closest approved entry and copy its pattern exactly; never invent a second way to do something the app already does.
- **One pattern per kind of thing.** Same page layout, same scorecard, same wording, same drawing style for every entry of a kind.
  If an entry needs something new, build it once as a shared option (a config flag, a `Scene` method) and say whether it should
  apply to the others too.
- **When you change one entry, check its siblings.** If the fix applies to others (a wording, a layout bug, a scorecard feature),
  say so and offer to apply it everywhere; the user usually says yes (e.g. the Misses box, the shared hit-factor scorecard, the
  "1 rd" fix, the loadout wrap).
- **Show only what applies.** No filters, labels, boxes or notes that do not fit the entry (the user removed "Printable" from the
  Standards filter, the training-focus filter outside Skills, penalty points on drills). Empty boxes with a "0" hint, never
  pre-filled numbers.
- **Plain words, no repeats.** Every fact in one place only; nothing the picture already shows; never mention "the brief" or where
  a number came from in the app.
- **Reference similar builds first** (user, 2026-12-08). Before building, list the existing builds that do the same kind of thing
  (matched by scoring, choices and content, not by section), copy their layout, scoring flow, option controls and wording, and say
  in the reply which one you copied. Single choices are the shared `Dropdown` (pills are tags only); multi-string entries are scored
  string by string like the Standards. Details in the skill (`.claude/skills/chuting-depot-qc/SKILL.md`, "Scorecards and input").
- **Ask before a layout change** the user did not request; ask (AskUserQuestion, with a recommended option first) when the source
  is ambiguous. Never guess silently; log every interpretation in `QC_TRACKER.md` and tell the user.

## Read first
1. `.claude/skills/chuting-depot-qc/SKILL.md`: every standing rule the user has set (the uniformity rules are at the top).
2. `QC_TRACKER.md` (every change, dated; the latest are the 2026-11-26 entries), `HANDOVER.md` (approved list: 87 items),
   `tools/setup-graphics/README.md`, `CLASSIFIER_CONSISTENCY_REVIEW.md` (open decisions D8, D18).

## About the user
New to programming: explain jargon in plain words, do all the work, ask only for decisions or approvals. Reviews on a phone
(screenshots from an iPhone). One item at a time; short replies about that one item. With every update send the source (PNG of the
page plus the PDF or a screenshot of the web page) and the drawing or a phone-sized screenshot. `[x]` in the tracker only after the
user says "approved".

## Where things stand
- **Classifiers:** all 63 approved.
- **Standards:** all approved: AP, J3, P1T Elite, Raven Wing, Norstar Tier 1, IBX, Wilson 5x5. PMM Warm-Up was removed by the user.
- **Assessments:** the eight T.REX / Xray Alpha assessments approved earlier; they now use the shared hit-factor scorecard.
- **Drills (9):** all approved: BAER (moved from Standards), Manzano 7-7-14, Mongolian, Three Sevens, Triple Ten, and the four cold
  starts (IBX, P1T, P1T V2, T1C), which are a sub-category of Drills (`drillType: 'Cold Start'`, "Type: All / Cold starts" filter).
  The Cold Starts section no longer exists.
- **Skills: NOT STARTED.** 19 skill builders in `src/data/skillBuilderDrills.ts` (the tracker's list under "Skill builders"; older
  notes said 18): Accelerator, Transition Exit / Entry, Distance Changeup, MXAD, Moving Targets, Movement, Mock Stage Training,
  Measurement Drill, Trigger Control at Speed, Practical Accuracy, Wide Transitions, Spot to Spot Transitions, Bar Hop, Unmounted
  Movement, Mounted Movement, Hitting the Spot, Shooting on the Move, Track the A Zone, Go / Stop. Their `source` is only
  "Practical Shooting Training source handover"; there is no source file in `assets/resources/`. **Ask the user for the source
  (book, website or PDF) before changing any numbers.** They keep a Training focus filter (Vision, Transitions, Movement, Recoil
  Control, Accuracy, Trigger Control, Stage Skills) because those genuinely differ; ask the user whether to keep it.

## The patterns to copy (pick the one that matches the entry)
| Kind of entry | Page | Scoring |
|---|---|---|
| Classifier | "Stage procedure & loadout" card, classifier drawing | Shared hit-factor "Scorecard" (`InlineFiftyRoundWorksheet`, `config.classifier`: division, power factor, HHF card) |
| Hit-factor standard / assessment (A/C/D/M) | Scoring card, course strings as cards, drawing | Same shared "Scorecard" without division/HHF; self-filling A box; string-by-string or end-of-course |
| Pass/fail par-time standard | J3 layout (numbered steps per string; FORMAT, PAR TIMES, COURSE RULES, ...) | `InlineParTimeWorksheet` (`parTimeStandards`) with the Misses box (`countMisses: true`); handicaps/tiers where printed |
| Time + points down (IDPA) | J3 layout, IDPA drawing (`Scene.idpa`) | `InlinePointsDownWorksheet` (-0 fills itself in; string-by-string or end-of-course) |
| Printable-target drill | One-line description, PDF preview picture above each PDF button, numbered course + loadout, printed standard | "Log a result": time and misses; `timeStandards` (pass/fail) or `timeLevels` (+ `missPenaltySeconds`) |
| Skills drill (reps) | Course cards with Train / Start a session buttons; no How to log card (2026-12-09) | Guided session pages (`SkillSessionLog`): set-up, one screen per rep with a fixed bottom bar, taps once at the end if chosen, Results and save like the Standards' |
A skill builder will most likely follow the **drill** pattern (or a standard's, if it is scored); confirm with the user on the first
one, then apply the same pattern to all 19.

## How to review one entry
1. Find it in `src/data/*.ts` (course text; "Scoring:" starts the scoring card; one loadout per "String N" paragraph), its
   scorecard, its source (`src/data/resources.ts`) and drawing (`src/components/SetupDiagram.tsx`).
2. Read the source in full; compare every number and rule; list differences and interpretations.
3. Make it match the pattern above; a one-string entry is headed "Course of fire" automatically.
4. `npm run typecheck`, `npx expo export --platform web`, check in a phone-sized browser (Playwright, 390 x 844), publish the live copy,
   send source + screenshot, log `[~]` in `QC_TRACKER.md`, commit and push. `[x]` and `HANDOVER.md` only after "approved".

## Open items
1. NEXT: the 19 skill builders (ask for their source first).
2. D18 (classifier "category"/movement pill) and D8 (History page label / summary): on hold until the user brings them up.
3. 03-03 and 24-06 keep a combined 10 ft arrow across the centerline (user left them).
4. J3's 3x5 card and P1T's 4x4 square are placed from the old head-center value (row 14 of the target art); Norstar uses the measured
   one (row 17). The user has not asked to re-center J3/P1T; offer it if drawings come up.
5. The Raven Wing web page also has a Rifle Standard; not added (user: not now).

## Network
The environment "Chuting Depot" allows luckygunner.com, jugoshinjujutsu.com, point1tactics.com and ravenwinglimited.com.
point1tactics.com refuses automated requests (406): ask the user for the text. YouTube is blocked. To read another site: call
`get_environment`, then `update_environment` with `add_allowed_hosts` (the user approves a card).

## Publishing the live copy (in a new session)
Every time the live copy (artifact) is published, also merge the working branch into `main` and push `main` (user, 2026-12-05). The iPhone home-screen app (https://bachnforth.github.io/Shooting-App/) rebuilds from `main` on every push (`.github/workflows/deploy-phone-app.yml`), so this keeps it identical to the artifact. Fetch `main` first and merge it into the branch if other sessions moved it; check the Actions run went green.

The home-screen app sets every page and pop-up page to the screen's own height (`FIT_SCREEN` in `pwa/finish-build.mjs`, 2026-12-09, reworked 2026-12-10): with the see-through status bar the iPhone sizes the page as if it started below the status bar. Never add the shortfall to the page's height: the iPhone can later size the page correctly without telling the page, and the added shortfall then pushes the bottom bar off the screen (the user's 2026-12-10 screenshots: about 54 pt cut off). It runs only in the home-screen app, so the review copy never shows it and it can only be checked on the user's phone.

1. `Artifact` action `list` with scope `files` on the URL above, then read `index.html` (path) and the page itself (a read without
   `path`) so a publish is allowed.
2. If `node_modules` is missing: `pnpm install --frozen-lockfile`.
3. Build: `npx expo export --platform web --output-dir <scratchpad>/web`. Copy the new bundle to `<scratchpad>/live/appjs/static/js/web/`
   and any new image to the same path under `<scratchpad>/live/assets/assets/...` (drill previews are in `assets/assets/ui/drill-previews/`);
   run `sed -i 's#"/assets/#"assets/#g'` on the bundle.
4. `<scratchpad>/live/index.html` holds only `<title>Chuting Depot</title>`, the style line
   `<style>html,body{height:100%}body{overflow:hidden;background:#0d1512}#root{display:flex;height:100%;flex:1}</style>`,
   `<div id="root"></div>` and the script tag for the new bundle (`defer`).
5. Publish to the same URL with a `files` map: new files, and `null` for the old bundle and any replaced image. The viewer cannot open
   PDFs, so PDF buttons are tested in the real app.
6. Phone check: serve `<scratchpad>/web` with `python3 -m http.server`, Playwright at 390 x 844, tap "Choose drills", then the section
   ("Drills", "Standards", "Assessments", "Skills", or "Official USPSA" for classifiers), then the entry.

## Drawing helper (`scene.py`)
- `Scene.target(...)` (USPSA art, covers, cant, drop ...), `Scene.idpa(x, y)` (IDPA target in the same look; art from `idpa_art.py`),
  `Scene.barrels(x, y, n, r, each)`, `Scene.popper`, `Scene.plate`, `Scene.classic`, `Scene.ns_face`, `Scene.wall`, `Scene.area`,
  `Scene.arrow/dashed/label`, `stack([...], out)` (prints the overlap check; fix every warning).
- Standards drawings are `tools/setup-graphics/s_*.py` (AP, J3, P1T Elite, Raven Wing, Norstar, IBX, Wilson 5x5); scoring zones go on
  the target at true size; an enlarged panel only when the zones are too small to read.

## Update 2026-11-25 (Skills started)
- Source: *Practical Shooting Training* (Stoeger & Park); the user sends phone photos of each drill's pages; save them in `assets/resources/Practical Shooting Training/`.
- Pattern (user, 2026-11-25: Skills train USPSA proficiency): Scoring card (HIT FACTOR only; no par times: user, 2026-11-25, Skills are for tracking progress), numbered course + loadout, the shared hit-factor Scorecard with `skill: true` (Minor / Major switch; add the id to App.tsx `interactiveTrexAssessments` and a config in `configFor`), plus a setup drawing `tools/setup-graphics/k_*.py` in the standards look. Accelerator is the model (in review).
- Coaching (Cues, Corrections, Evolution, Tips) stays out of the app; summarise it in `SKILL_BUILDER_COACHING.md`.
- Training focus filter kept (user).
- Target photos + hit patterns (user, 2026-11-25) come with `skill: true` automatically: `src/components/HitPatterns.tsx`, `src/data/hitPatterns.ts`, `src/photos.ts`. Offer them for classifiers/assessments only if the user asks.
- Accelerator approved 2026-11-25. Transition Exit / Entry set aside off the app (user undecided on logging; options in QC_TRACKER.md). Before building each remaining skill builder, check that hit factor suits it; for quality or dry-fire drills recommend a design first. Next with pages on file: Distance Changeup, MXAD.
- Publishing: after any package change, compare the font path in the new build (`find web/assets -name 'Ionicons*'`) with the published one and upload it if it moved, or every icon shows as an empty box.
- 2026-11-25: Approved: Accelerator, Distance Changeup, MXAD. Set aside off the app (in `setAsideSkillBuilders`): Transition Exit / Entry, Movement, Mock Stage Training, Measurement Drill, Spot to Spot Transitions. Waiting for book pages: Moving Targets, Trigger Control at Speed, Practical Accuracy, Wide Transitions, Bar Hop, Unmounted Movement, Mounted Movement, Hitting the Spot, Shooting on the Move, Track the A Zone, Go / Stop.
- 2026-11-25 (later): Track the A Zone approved; Bar Hop set aside. In the app: 4 approved (Accelerator, Distance Changeup, MXAD, Track the A Zone) and 9 waiting for pages (Moving Targets, Trigger Control at Speed, Practical Accuracy, Wide Transitions, Unmounted Movement, Mounted Movement, Hitting the Spot, Shooting on the Move, Go / Stop). Set aside: Transition Exit / Entry, Movement, Mock Stage Training, Measurement Drill, Spot to Spot Transitions, Bar Hop.

## Update 2026-11-27: Mini stages and Skills sessions (read this first)
- Drills: Accelerator, Distance Changeup, MXAD, Track the A Zone moved there (approved; hit-factor scorecard, `skill: true`), found with the Type filter "HF scoring" (All / Cold starts / HF scoring; user dropped the "Mini stages" name).
- Skills = fundamentals drills logged as sessions of reps (`scoring: 'Reps'`): `src/components/SkillSession.tsx` (SkillSessionLog, SkillFaultTrend),
  mistakes and coaching per drill in `src/data/skillSessions.ts`. Prototype: Transition Exit / Entry, in review. To add a drill: book pages,
  its mistakes from the book's Corrections/Cues with the fixes in our own words, scoring 'Reps', a setup drawing (k_*.py), move it out of
  `setAsideSkillBuilders` if set aside. Do not build the others until the user approves the prototype.
- Two sessions worked on the app on 2026-11-27 (this one on `claude/chuting-depot-skills-iwuhh5`, another on `claude/99-series-classifiers-hs50ib`); this branch merged the other at its v348 state. Before publishing the live copy, fetch both branches and merge any newer work first.
- Skills page wording (user, 2026-11-27; the "How to log" card was removed 2026-12-09, the guided session pages say what to do): section "How to log" (not Scoring), tile "Tracks", course cards named by part ("Exit", "Entry"; write them as "String N - Name:" in the data, the prefix is hidden).
- Skills sessions start from a Train button on each part's course card (SkillSessionModal); one session = one part; progress draws one line per part.

