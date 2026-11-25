# Handover: Chuting Depot QC workflow (2026-11-26: all 63 classifiers built and approved)

## Paste this into a new chat

> Continue the Chuting Depot QC work. Repository bachnforth/Shooting-App, branch claude/99-series-classifiers-hs50ib.
> Read SESSION_HANDOVER.md first and load the chuting-depot-qc skill. The classifiers are finished; ask which open item to take next.

Live review copy (Artifact): https://claude.ai/artifact/2yia1y4jFmQNxE7Gpd6GJc (version 288; current script
`appjs/static/js/web/index-5f55d617f5feb1df16875755fffae3aa.js`). Everything is committed and pushed. The user has not asked for a
merge into main or a pull request.

## Read first
1. `.claude/skills/chuting-depot-qc/SKILL.md`: every standing rule the user has set. Load it before any work.
2. `QC_TRACKER.md` (every change, dated; this session is the 2026-11-24 entries), `CLASSIFIER_CONSISTENCY_REVIEW.md`,
   `MIRRORED_REVIEW.md` (finished), `tools/setup-graphics/README.md`.

## About the user
New to programming: explain jargon in plain words, do all the work, and ask only for decisions or approvals. Reviews on a phone.
Wants one thing at a time, uniformity wherever it makes sense, and no layout change without asking. Keep replies short and about one
item. With every stage update, send the brief (build-diagram page as a PNG plus the PDF) alongside the proposal.

## The task: build the 11 unbuilt 99-series classifiers
The app lists 63 classifiers; 52 are built and approved. These 11 appear in the list (`src/data/classifiers.ts`, the `[id, name,
paper, steel, movement]` rows) with their High Hit Factors (`src/data/classifierHhf.ts`) and brief PDFs
(`assets/resources/USPSA/99-NN.pdf`, linked in `src/data/classifierResources.ts`), but have no full entry, scorecard or setup drawing:

| Stage | Name | Paper | Steel | Listed as |
|---|---|---|---|---|
| 99-08 | Melody Line | 6 | 0 | Static (DONE, approved 2026-11-24) |
| 99-11 | El Presidente | 3 | 0 | Static (DONE, approved 2026-11-24) |
| 99-12 | Take Your Choice | 6 | 0 | Static (DONE, approved 2026-11-25) |
| 99-13 | Quicky II | 3 | 0 | Static (DONE, approved 2026-11-25) |
| 99-19 | Payne's Pain | 4 | 0 | Static (DONE, approved 2026-11-25) |
| 99-28 | Hillbillton Drill | 3 | 6 | Static (DONE, approved 2026-11-25) |
| 99-42 | Fast'n Furious | 4 | 4 | Static (DONE, approved 2026-11-25) |
| 99-46 | Close Quarter Standards | 3 | 0 | Static (DONE, approved 2026-11-25) |
| 99-53 | Triple Play | 3 | 6 | Static (DONE, approved 2026-11-25) |
| 99-57 | Bookout's Boogie | 4 | 4 | Dynamic (DONE, approved 2026-11-25) |
| 99-62 | Bang and Clang | 1 | 4 | Static (DONE, approved 2026-11-26) |

Earlier the user said to leave these "until the design is finished"; on 2026-11-24 they asked to complete the classifiers, so the design
is now settled. Build them one at a time in the order above (or as the user asks), each to the full standard of the 52 built ones.

### How to build one (follow the most recent builds: 99-10 Times Two and 22-07 Cross Road Blues)
1. Read the brief (`pdftotext -layout`, and render every page with `pdftoppm -r 110`; look at the build diagram and the setup notes).
   List every printed number and flag every interpretation (tracker and chat, never in the app).
2. Entry in `src/data/classifiers.ts` (the `'NN-NN': { description, rounds, points, bestHits, category, courseOfFire, startPosition,
   setupNotes, loadout }` block; copy the wording patterns of built stages: "USPSA classifier NN-NN. A 12-round, 60-point Comstock
   stage ...", "Stage procedure & loadout", a single string is "Course of fire", heights say "high").
3. Scorecard config in `src/components/FiftyRoundWorksheet.tsx` (`classifierNNNNConfig`, `configFor`) and App.tsx
   `interactiveTrexAssessments`; Virginia Count stages count a penalty as a round, Comstock counts missing hits as M.
4. Setup drawing: a new `tools/setup-graphics/gNNNN_name.py` on `scene.py` that takes an output path as `sys.argv[1]`; register the image
   and its `aspectRatio` in `src/components/SetupDiagram.tsx`. One oblique whole-stage drawing like 03-09; close-ups only when a row is
   too crowded.
5. Check: overlap line says "no line runs through a label"; view at full size, zoomed and at phone size; `npx tsc --noEmit -p .`;
   `npx expo export --platform web --output-dir <scratch>`; publish the live copy; check the stage in a phone-sized browser.
6. Mark `[~]` in `QC_TRACKER.md` when shown; `[x]` only after the user says "approved".

### Rules settled this session (also in the skill file)
- Aim lines only where the brief draws or names them (D17); otherwise the setup notes give the brief's own facing instruction.
- Turned targets use the canted art with straight legs (`Scene.target(..., cant=, straight_legs=True, foot='front'|'back')`), the
  measured leg's foot on its spot; when the brief measures to a target's center, put the middle of the stand there (25-02, 25-07).
- Facings, hard covers and placement instructions go in the setup notes, not captions (D13; 24-08's T3-T5 spacing).
- Never a fact twice (D14): target types (IPSC Classic, mini-popper) in the description only; box and shooting-area sizes on the drawing
  only (caption or dimensions), not in the description.
- Mirrored stages: the one-side rule applies to the whole-stage drawing only; enlarged views keep both sides. The user prefers keeping
  both sides unless a pair meets at the centerline and can become one arrow across it (24-06's 10 ft, 03-03's 10 ft).
- Some generators reuse another's (24-02 runs 22-01's): when a generator changes, regenerate every stage that reuses it.
- Say "shooting area" rather than "box" when the user asks (24-09 did).

## Done this session (all approved and in the app, review copy versions 253 to 274)
- D17 decided (follow the brief): aim lines removed on 20-02, 24-09, 24-08, 06-03; facing in the setup notes.
- Straight legs on 23-02, 24-01, 25-02, 25-05, 25-07 (every turned target now has them; 25-08 keeps its approved tilt).
- 24-02 redrawn so its caption matches 22-01 ("8 ft wide").
- Mirrored-stage review finished: 20-01, 23-01, 24-06, 03-03 changed; all others kept as is.
- D11: 18-09 is Dynamic. D16: 18-09 caption "at least 6 ft tall". D14 finished (captions on 18-03, 18-05, 18-07, 19-02, 22-06;
  box sizes out of 19 descriptions).

## Done 2026-11-24 to 11-26 (review copy versions 275 to 288)
- All 11 99-series classifiers built and approved (the table above): 99-08, 99-11, 99-12, 99-13, 99-19, 99-28, 99-42, 99-46, 99-53,
  99-57, 99-62. New drawing pieces: `Scene.plate` (8 in plate on a stand), covers 'midx', 'hip', 'hipm'; ports drawn as a dark slot.
- New rule (skill file): mirrored side distances that meet at the centerline are drawn as printed on both sides (99-19, then 99-12 and
  99-13 switched for uniformity); 03-03 and 24-06 keep their approved combined arrows.
- 03-03 caption corrected: barricades stand at the box's "front edge" (was "up-range edge").

## Open items
1. NEXT: ask the user which item below to take.
2. D18 (`CLASSIFIER_CONSISTENCY_REVIEW.md`, opened 2026-11-25): the user may remove the classifier "category" (Speed/Accuracy/
   Movement), since every classifier is both speed and accuracy. On hold: do not act until the user brings it up.
3. D8 (`CLASSIFIER_CONSISTENCY_REVIEW.md`): History page label "drills trained" vs "stages and drills". The user kept it open: they
   are unsure the History summary is worth keeping. Ideas offered (not chosen): classifier standing with an unofficial estimated class,
   recent A-zone rate with a trend arrow, results grouped by stage or drill with latest/best/trend, filters by gun or type. Do not act
   until the user brings it up.
4. Other app sections: multi-stage standards awaiting review (AP, J3, P1T Elite, Raven Wing, PMM Warm-Up), IBX
   Pistol Standard, Manzano 7-7-14 and Mongolian drills; not started: BAER, Wilson 5x5 (drawing and scorecard), Three Sevens, Triple Ten,
   18 skill builders.

## Publishing the live copy (in a new session)
1. List the artifact's files first (`Artifact` action `list`, scope `files`) and read `index.html` (path) to get the current bundle name.
2. Build: `npx expo export --platform web --output-dir <scratchpad>/web`. Copy the new bundle to `<scratchpad>/live/appjs/static/js/web/`
   and any new image to `<scratchpad>/live/assets/assets/ui/`; run `sed -i 's#"/assets/#"assets/#g'` on the bundle.
3. `<scratchpad>/live/index.html` holds only the inner page (title, style, `<div id="root">`, the script tag) pointing at the new bundle.
4. Publish to the same URL with a `files` map: new bundle and image, and `null` for the old bundle and the stage's old image (find the
   old image name with `grep -o 'uspsa-NN-NN-setup\.[0-9a-f]*\.png'` on the previous bundle). The first publish of a session may be
   refused until the live version has been viewed; publish again unchanged.
5. If `node_modules` is missing: `pnpm install --frozen-lockfile`.
6. Phone check: serve `<scratchpad>/web` with `python3 -m http.server`, open it with Playwright at 390 x 844, tap "Choose drills", then
   "Official USPSA", then the stage's name, and read the image size and the page text.

## Drawing helper (`scene.py`) options
- `Scene.target(..., cant='R'|'L', straight_legs=True, foot='front'|'back')`: straight legs at the art's own angle, the named foot on
  (x, y). `straight_legs=<ft>`, `back_leg_ft` and `level_bar` are 25-08 only; works with `drop` (06-03) and `cover='stack'` (25-06).
- `Scene.target(..., dry=True)`: returns the middle of the stand on the floor without drawing.
- `Scene.aim_line(p0, p1, start, step, sz, screen, avoid)`: the shared aim line (only where the brief has one).
- `Scene.popper(x, y, name, mini=)`, `Scene.classic(...)`, `Scene.ns_face(...)`, `Scene.wall(...)`, `Scene.area(...)`,
  `Scene.arrow/dashed/label`, `stack([...], out)` (prints the overlap check).
