# Handover: Chuting Depot QC workflow (2026-11-24)

## Paste this into a new chat

> Continue the Chuting Depot QC work. Repository bachnforth/Shooting-App, branch `claude/laughing-bohr-om6zj4`.
> Read `SESSION_HANDOVER.md` first and load the `chuting-depot-qc` skill. Start with open item 1, my decision on when
> turned targets get aim lines. My choice: ______ (A, B or C from the handover).

Live review copy (Artifact): https://claude.ai/artifact/2yia1y4jFmQNxE7Gpd6GJc (version 252; current script
`appjs/static/js/web/index-86d36877862cf597a07e93601f2b42c5.js`). Everything is committed and pushed. The user has not asked for a
merge into `main` or a pull request.

## Read first
1. `.claude/skills/chuting-depot-qc/SKILL.md`: every standing rule the user has set. Load it before any work. One rule there is marked
   UNDER REVIEW (aim lines); follow this handover for it until the user decides.
2. `QC_TRACKER.md` (every change, dated; the 2026-11-23 and 11-24 entries cover this session), `CLASSIFIER_CONSISTENCY_REVIEW.md`
   (open decisions D11, D14, D16, D17), `MIRRORED_REVIEW.md`, `DOTTED_LINES_REVIEW.md` (finished), `tools/setup-graphics/README.md`.

## About the user
New to programming: explain jargon in plain words, do all the work, and ask only for decisions or approvals. Reviews on a phone.
Wants one thing at a time, things that affect several stages first, uniformity wherever it makes sense, and no layout change without
asking. Has said "you keep throwing a bunch of things at me": keep replies short and about one item.

## Done this session (all approved and in the app)
- Stand-leg dots removed app-wide (25-03, 25-08, 25-09); captions name the measured leg instead.
- Aim lines: one shared style (`Scene.aim_line`): faint dots and a light arrowhead on the aim point, on every stage that has them.
- Turned targets with straight legs (no feet, legs straight into the ground like the square-on targets), placed by the measured leg's
  foot, at the canted art's own angle: 18-09, 20-02, 24-08, 24-09, 25-01, 25-06, 06-03. 25-08 keeps its extra tilt (the user kept it).
- Aim lines added where there were none: 18-09 (T5, T6), 20-02 (T3), 24-09 (T2, T5), 24-08 (T3 to T5 bracketed, T6), 06-03 (T1, T4).
- D13: hard covers and facings go in the setup notes, never in a caption (24-08, 24-09 done).
- 25-01's T7, T8, T9 measurements rechecked against the brief at the user's request: correct as drawn.

## The turned-target problem: what kept going wrong, and a proposed fix

### What kept going wrong
- The canted (turned) target art shows one fixed angle. Tilting it to show the true angle (25-08, 18-09) made the plate lean and look
  stretched; squeezing it was banned earlier (2026-10-13). So the drawing cannot show how far a target is turned.
- The old placement put the crossbar on the floor, so turned targets were drawn 1 to 2 ft too short (fixed by the straight-leg work).
- Aim lines were added to briefs that do not have them. Each time the user had to invent an aim point (20-02, 24-09, 24-08, 06-03,
  23-02), and each line then fought the drawing: it crossed dimensions (06-03, 24-09, 23-02), ran through labels, disappeared behind walls
  (20-02: the arrowhead showed but the dots did not; 23-02: both lines run behind two walls and end in the middle of the strip).
- Labels above turned targets were hand-measured every time; small helper bugs (front views dividing by zero) cost extra rounds.

### The root cause
The 25-series briefs draw the aim lines themselves and name the spot ("Black lines in the Build Diagram indicate the direction to point
the angled targets. T3 is pointed at ..."); 18-09's plan view draws dashed ones. The older briefs never do: they give an angle (06-03:
"angled at 45 degrees from the center line"), foot offsets (23-02: 4'/5' and 7'/8'), or only a picture (20-02, 24-01, 24-08, 24-09).
Every aim-point argument came from a brief that has no aim line.

### Settled (no decision needed)
- Straight legs, measured leg's foot on its spot (`foot='front'` or `'back'`), the art's own angle (`straight_legs=True`), no extra tilt,
  no squeeze. The canted art means "turned this way", not an exact angle.
- Where aim lines exist: start at the middle of the stand (`Scene.target(..., dry=True)`), pass behind walls (dots and arrowhead alike),
  skip labels (`avoid=`), and dimensions move so they do not cross them (06-03 precedent).

### Decision needed (D17): when does a turned target get an aim line?
- **A. Follow the brief (recommended).** Draw an aim line only when the brief draws one or names the point. Otherwise no line: the setup
  notes give the brief's own instruction (the angle, the foot offsets, or "turned to face the shooting area").
  - Why: one test anyone can apply; the app never adds a setup instruction the official brief lacks (every club should build a
    classifier the same way); no more per-stage aim-point questions, including the 11 stages still to build.
  - Cost: remove the lines the user picked on 20-02, 24-08 (and its bracket) and 24-09, and put a facing note back. 06-03 could keep
    its line as an exception, since the brief gives the 45 degrees and the line just shows it; ask.
- **B. Keep what is approved, add no new ones.** 23-02 and 24-01 get straight legs only. Cheapest, but the rule is harder to explain
  (why do 24-08 and 24-09 have lines and 23-02 does not?).
- **C. Lines everywhere.** Keep asking for an aim point on every stage. 23-02's lines move to its "Behind the far wall" close-up,
  where the far wall is only an outline, and stop short of the walls. Most visual sameness; most questions and drawing fights.

### Inventory: every stage with turned targets
| Stage | Turned targets | What the brief gives | Legs | Aim lines now | Under A |
|---|---|---|---|---|---|
| 06-03 | T1, T4 | an angle (45 degrees) | straight | yes, 45 degrees to the centerline (user's pick) | remove, or keep as an exception (ask) |
| 18-09 | T1, T2, T5, T6 | dashed lines in the plan view | straight | yes (T5, T6; mirrored) | no change |
| 20-02 | T3 | picture only | straight | yes, center of the front fault line (user's pick) | remove; facing note |
| 23-02 | T4, T5 | foot offsets (right foot 1 ft back) | feet (not yet done) | none | straight legs only; offsets stay in text |
| 24-01 | T1, T4 | picture only | feet (not yet done) | none | straight legs only; facing note |
| 24-08 | T3 to T6 | picture only | straight | yes, stepped corner, T3 to T5 bracketed (user's pick) | remove lines and bracket; facing note |
| 24-09 | T2, T5 | picture only | straight | yes, opposite box (user's pick) | remove; note "T2 faces the right box and T5 the left box" |
| 25-01 | T1, T3, T9 (T2 turned 90 degrees) | black lines, named points | straight | yes; T2 arrow and top-down inset | no change |
| 25-02 | T2 | named point | feet (not yet done) | yes | straight legs only |
| 25-05 | T1, T4, T5, T6 | named points | feet (not yet done) | yes | straight legs only |
| 25-06 | T1/T2 stack | named point | straight | yes | no change |
| 25-07 | T3, T4, T5 | named points | feet (not yet done) | yes | straight legs only |
| 25-08 | T3 | named point | straight, extra tilt (kept) | yes | no change |

(25-09's targets are turned only a few degrees and are drawn square-on; that is correct.)

### Working better on turned targets
1. Before drawing, read the brief's text and picture and classify each turned target: named point, number, or picture only. Say which
   in the proposal.
2. Use `Scene.target(x, y, 'Tn', ...)`'s own label for turned targets (it sits above the sprite's real top) instead of hand-placed
   labels at a guessed height; several scripts still place labels by hand.
3. After any change to `scene.py`, rerun every generator and compare with the app images. Only 24-02 differs, and it already did before
   this session (open item 4).
4. Judge every proposal at phone size (about 716 px wide) as well as zoomed in, and look at the whole image, not just a crop.

## Open items, in order
1. DONE 2026-11-24: D17 decided, A (follow the brief), no exception. Aim lines removed and facing put in the setup notes on 20-02,
   24-09, 24-08 and 06-03 (review copy version 256). 24-09 now says "shooting area" instead of "box" (user).
2. DONE 2026-11-24: straight legs on 23-02, 24-01, 25-02, 25-05 and 25-07 (review copy versions 257-261). Every turned target in
   the app now has straight legs (25-08 keeps its approved extra tilt).
3. DONE 2026-11-24: 24-02. Its generator reuses 22-01's; D15 changed 22-01's caption ("8 ft long" to "8 ft wide") but 24-02 was not
   redrawn. Redrawn with the user's approval (version 262); it is now identical to 22-01's image.
4. DONE 2026-11-24: mirrored-stage review finished (MIRRORED_REVIEW.md). Changed this session: 20-01, 23-01, 24-06, 03-03 (review copy
   versions 263-266). The user keeps a stage as is unless a pair can become one arrow across the centerline or a whole measurement repeats;
   enlarged views always keep both sides.
5. DONE 2026-11-24: D11 (18-09 is Dynamic), D14 (no fact twice: target types in the description, box sizes on the drawing), D16
   ("at least 6 ft tall"). Still open there: D8 (wording on classifier pages; it was not on the handover list). (`CLASSIFIER_CONSISTENCY_REVIEW.md`).
6. The 11 unbuilt 99-series stages: the user said leave them until the design is finished.

## How each review item goes
1. Confirm the generator `tools/setup-graphics/gNNNN_*.py` reproduces the app image `assets/ui/uspsa-NN-NN-setup.png` pixel for pixel
   (generators take an output path as `sys.argv[1]`; older ones without it write straight into `assets/ui`, so check `git status`).
2. Render the proposal to the scratchpad, check the overlap line says "no line runs through a label", compare with the app image
   (side by side, zoomed, and at phone size), show the brief when angles or positions are in question, and ask for approval.
3. After approval: regenerate into `assets/ui/`, update `aspectRatio` in `src/components/SetupDiagram.tsx`, run
   `npx tsc --noEmit -p .` and `npx expo export --platform web --output-dir <scratch>`, publish the live copy (copy the new bundle and
   image into a `live` folder, `sed -i 's#"/assets/#"assets/#g'` on the bundle, point `index.html` at it, publish to the same artifact URL
   with a `files` map that nulls the old bundle and image; in a new session read the artifact's file list first), check the stage in a
   phone-sized browser, log in `QC_TRACKER.md`, commit and push.
4. If `node_modules` is missing: `pnpm install --frozen-lockfile`.

## Drawing helper (`scene.py`) options added this session
- `Scene.target(..., cant='R'|'L', straight_legs=True, foot='front'|'back')`: straight legs at the art's own angle, the named foot on
  (x, y). `straight_legs=<ft>` tilts the whole stand so the back foot lands that far down range (25-08 only); `back_leg_ft` lengthens the
  back leg (25-08); `level_bar` keeps the crossbar level with square-on neighbours (25-08); works with `drop` (shortened legs, 06-03) and
  the `cover='stack'` sprite (25-06).
- `Scene.target(..., dry=True)`: returns the middle of the stand on the floor without drawing (where aim lines start).
- `Scene.aim_line(p0, p1, start, step, sz, screen, avoid)`: the shared aim line; `avoid` is a list of label boxes no dot may land on.
- `g2408_something_completely_different.py` has a `bracket()` helper (one aim line for a row of targets turned the same way).
