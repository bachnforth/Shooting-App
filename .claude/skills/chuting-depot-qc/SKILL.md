---
name: chuting-depot-qc
description: House rules for the Chuting Depot app QC workflow, especially classifier setup drawings. Use whenever you build, change, or review a classifier, drill, or standard entry, a setup diagram (tools/setup-graphics), the QC tracker, or the live review copy. Captures the user's repeated corrections so they are not asked for twice.
---

# Chuting Depot QC rules (read before touching an entry or a diagram)

The user is new to programming: define jargon, do the work yourself, and only ask them for physical tasks or authorizations.

## Workflow
- One item at a time. Compare the app entry with its source brief (`assets/resources/USPSA/NN-NN.pdf`; render pages with `pdftoppm`) before drawing or writing anything.
- Run `npm run typecheck` and `npx expo export --platform web`, then publish the live copy so the user can review on their phone.
- Mark `[x]` in `QC_TRACKER.md` only after the user explicitly approves ("X approved"). `[~]` = in review, `[ ]` = pending. When they retract an approval, set it back to `[~]` and say so; retracting "classifiers" does not mean assessments.
- Log every material change in `QC_TRACKER.md` (dated line, plain language, note what is an interpretation of the brief) and keep `HANDOVER.md`'s approved count and list in sync.
- A change to an already-approved item is allowed only when asked or when you found a real error; log it as "presentation only" or as a correction, and say so in the reply.
- Commit and push to the session branch after each change (commit trailers from the system reminder). Never open a pull request unless asked.
- With EVERY update to a stage, also send the user that stage's brief so they can compare: `SendUserFile` the build-diagram page as a PNG (`pdftoppm -r 110 -f N -l N -png ...`; the build diagram is usually page 3) plus the PDF from `assets/resources/USPSA/`. Do this in the same turn as the update, for each stage touched.
- Never claim you checked something you did not. Say what you verified (image viewed, typecheck, export) and that you have not seen it on a phone.
- If you cannot get source data (uspsa.org is behind a Cloudflare check), say so and ask the user for the file; do not guess numbers and do not work around the block.

## Numbers and the brief
- The brief is the authority. Do not change a printed number to make a picture look nicer. If the user wants a visual change that conflicts with the brief, find the real measurement (example: 25-03's 12' runs from the long wall to T4's left leg, found by fitting the brief's floor outline with a homography), or ask.
- Wall heights: draw every vision barrier at the same height. If the brief states a height, use it (03-09's brief says "8-ft-by-8-ft", so 03-09 uses 8 ft). If the brief does not state one, draw 6 ft as a rule of thumb (the user's instruction; `Scene.wall` defaults to 6) and NEVER write a height in the app (captions, notes) because the brief does not give one. An "8' Wall" is 8 ft wide and a "4' Wall" is 4 ft wide. Do not infer a height from how square a panel looks in a perspective render.
- Measurement points are stand legs unless the brief says otherwise (center-to-center when it says so). Mark the legs with dots when a drawing could be ambiguous.
- Flag every reading that is an interpretation, in the tracker and in the reply.

## Setup drawings (tools/setup-graphics, built on `scene.py`)
- Standard: ONE oblique drawing like 03-09 ("less is more", the user's favorite). Dimensions run along the slanted depth lines in amber with "N ft" labels. Add a second "enlarged" drawing in the same style only when a target row is too crowded. Titles sit between their own divider lines so they read as belonging to the box below.
- Always: gray dashed guide lines (never amber dashes), soft ground shadows, faint 4-ft floor grid, shared target art (`assets/ui/uspsa-target-trex-standard.png`), "Not to scale" disclaimer comes from the app.
- Never: a person or shooter silhouette (could imply a required start position), blocked-view shading, measurements drawn on barriers/walls (wall sizes go in a short caption), a "hard cover" label (the black cover and the caption show it), a stage-footprint box.
- Start positions: show only marks the brief requires (e.g. 25-03's two X marks). "Start anywhere inside the shooting area" goes in text, not as a drawn spot.
- Dimension lines must not run along a wall edge or look like they join two objects they do not measure; put them outside, with dashed guides from each end. Every guide line that is not obvious gets a short caption (e.g. "wall's right end"). Rows in an enlarged panel should all start from the same reference when the brief does.
- No-shoot look (user's choice 2026-10-16, as on 03-08 and 06-05): a white face exactly the size of a target with a thin dark edge, no X and no "No-shoot" label. A no-shoot that overlaps its targets has no stand (`Scene.ns_face`, `ns_face_art()`); a free-standing one set edge to edge has its own stand (Classic: `Scene.classic(..., white=True)`). Draw it after the targets it covers. `Scene.no_shoot` (the old dimmed target with an amber X) is no longer used.
- Wording: "shooting area" (not "strip"), "string" (not "set"), do not call a no-shoot "crossed" in descriptions, define a term once if it is not obvious.
- After regenerating an image, recompute its `aspectRatio` in `src/components/SetupDiagram.tsx` (`imageDiagrams`) and remove stale `maxWidth` entries. Add the new graphic generator to the repo and note it in `tools/setup-graphics/README.md` if you add a new pattern.
- Draw order: a target with a hard cover or other special feature must be drawn in FRONT of its neighbor so the feature is visible (25-02: T5 first, then T4). Put dimension chains on the open-floor side of a wall, never right beside its slanted edge, and keep labels off wall panels and their shadows.
- If a panel draws height at true scale (`zs=1.0`), also pass `tw=1.9` (target art width in feet) to `Scene`; otherwise the art stretches about a third too wide, targets overlap each other and touch nearby walls, and they look like they stand in front of barriers they are beside.
- Hard covers and special targets: build them from the brief's own pictures (the build-instructions page shows each cover and any inverted target), never freehand. A cover must run through the dark ring around the light face (the app art's D zone) out to the target's outer edge, leaving the head box, the corner posts and the legs uncovered, and its edge must sit exactly on the plate's outer edge (`RING_OUTLINE` in `scene.py` was traced from the art: 45-degree top corners, straight sides, 45-degree bottom chamfer; verify any new cover by drawing that outline over the sprite at 5x zoom; `make_sprite` also strips the target's thin black outline next to a covered edge, because black merges with a black cover and makes it look taller than the target); use black, not the brief's brown. `make_sprite` in `scene.py` has the exact-outline covers 'left', 'rside' (right), 'lowx' (below the A zone) and 'diag', (the older looser 'right' and 'low' covers are no longer used by any stage; always use the exact ones) and an upside-down target with an upright white no-shoot hanging over it (25-08 T5); add new cover shapes the same way, measured from the brief. Zoom into every target sprite before publishing.
- Look at the rendered PNG (Read it) before publishing; check labels do not overlap, nothing is clipped at the edges, and nothing is hidden behind a wall.

## Scorecards and input
- Every single-line input uses `Field` / `WorksheetField` (select on tap). Never store a typed zero as a default: empty box with a "0" placeholder.
- Classifier scorecard config lives in `src/components/FiftyRoundWorksheet.tsx` (`classifierNNNNConfig`, `configFor`) and App.tsx `interactiveTrexAssessments`. Virginia Count stages count a penalty as a round (`penaltyCountsAsRound`); Comstock stages count missing hits as M. Class cutoffs GM 95, M 85, A 75, B 60, C 40, D below, from the preloaded HHF (`src/data/classifierHhf.ts`).
- Remove the "Score your run" box and the first generic sentence under Setup if they come back; the source button sits above Setup.

## Live review copy (Artifact)
Build the web export, copy the new JS bundle and the new hashed image into `scratchpad/live`, `sed -i 's#"/assets/#"assets/#g'` on the JS, update the script src in `scratchpad/live/index.html`, then publish with a `files` map (new files, and `null` for files you published earlier this session). Use this session's scratchpad path explicitly (a glob matches other sessions' folders). The viewer cannot open PDFs or new tabs.

- Never squeeze (narrow) the upright target art to suggest an angle (user, 2026-10-13). A target turned about 20 degrees or more uses the canted T.REX art instead (`Scene.target(..., cant='R'/'L')`, the side it faces; covers and `ns_dx` no-shoots are mapped onto it) (user, 2026-10-16/17). Smaller turns stay square-on. Keep dotted aim lines when a target points at a specific spot.
- On the canted art, the "stand base" is the bar between the legs, not the feet: a measurement to a canted target's base runs to where that bar meets the leg (right end: art pixel (104, 145); left end: (16, 157)); place it with `Scene.target(..., anchor=(ax, ay))` so that point sits on the measured spot (user, 2026-10-17, 25-01 T1).
- Keep dimension arrows and guides clear of target art: an arrow must not run over a target's legs or body; offset it with dashed guides.
- Labels (e.g. "Shooting area") must sit fully inside their shape, not across its edges; split onto two lines if needed.

- App text and drawings give the pertinent information only. Never write "the brief" or say where a number came from (no "as the brief draws it", no "per the diagram"). Interpretation notes belong in the tracker and in chat, not in the app. (User, 2026-10-13.)
- Captions: do not state what the drawing already makes obvious (e.g. "White targets are no-shoots", "X is enlarged below", "poppers must fall"). Keep only facts the picture cannot show (sizes, how a no-shoot lines up with perforations). Do not add an enlarged view when its dimensions fit on the whole-stage drawing. (User, 2026-10-15.)
- A no-shoot stapled over two neighbouring targets (03-03) has no stand of its own: draw the two targets normally, then `Scene.ns_face` between them. A no-shoot is always exactly the size of a target (full outline including the dark ring), never just the light face. Draw paired targets at true width (`zs=1.0, tw=1.9`) so their stands do not overlap.
- Popper art follows the user's photo (2026-10-15): long rounded head, round body centred 63 percent up, stem slightly wider than the head, bolted foot tab, two rails and a rubber block.
- Never repeat a fact in two places on a page (drawing caption, setup notes, scoring rules): keep it in one. Merge bullets that say the same thing for different targets into one bullet. (User, 2026-10-15.)
- Classifier pages: the section is "Stage procedure & loadout"; a single-string classifier labels its one string "Course of fire", never "String 1". (User, 2026-10-15.)
- Every dimension uses the same style: dashed guides from the two measured points and one double-headed arrow between them, number beside. Never in-pointing arrows from outside, and no inset just to show one small dimension. Do not let the centerline run past the start box. (User, 2026-10-15.)
- Heights in setup notes always say "high": "All targets are 5 feet high at the shoulders", never "set 5 feet to the shoulders". (User, 2026-10-15.)
- Classic targets (`Scene.classic`) follow the user's photo of a real Classic target (2026-10-16): tall octagon with long corners, A and C zones. Classic no-shoots set edge to edge have their own stands.
