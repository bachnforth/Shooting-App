# Handover: Chuting Depot QC workflow (paste into a new chat)

Repository: bachnforth/Shooting-App, branch `claude/ecstatic-albattani-a2zwwu` (all work is committed and pushed there; the user has
not asked for a merge into `main` or a pull request). Live review copy (Artifact): https://claude.ai/artifact/2yia1y4jFmQNxE7Gpd6GJc

## Read first
1. `.claude/skills/chuting-depot-qc/SKILL.md` (the `chuting-depot-qc` skill): every standing rule the user has set. Load it before any work.
2. `HANDOVER.md` (project status), `QC_TRACKER.md` (every change, dated), `DOTTED_LINES_REVIEW.md` and `MIRRORED_REVIEW.md` (the two open
   review checklists), `tools/setup-graphics/README.md` (what each drawing generator does).

## About the user
New to programming: explain jargon in plain words, do all the work, and ask only for decisions or approvals. Reviews on a phone.

## Where things stand (2026-11-23)
- Classifiers: 65 items approved (see `HANDOVER.md`). The 03, 06, 08, 09, 13, 18-25 series and 99-10 are done; 11 classifier stages are
  still to rebuild, all in the 99-series: 99-08, 99-11, 99-12, 99-13, 99-19, 99-28, 99-42, 99-46, 99-53, 99-57, 99-62.
- Open checklist 1, `DOTTED_LINES_REVIEW.md` (do this first): dotted aim lines are KEPT on the 25-series; each stage is tidied.
  Done: 18-09, 25-01, 25-02, 25-05, 25-06. Next: 25-07, then 25-08, 25-09.
- Open checklist 2, `MIRRORED_REVIEW.md` (resume after checklist 1): mirrored stages shown one at a time against the mirrored-stage rule.
  Done: 03-05, 03-07, 06-03, 06-04, 06-05, 08-02, 09-10 kept as is; 03-09, 13-06, 18-09 changed. Next: 20-01, then 20-02, 23-01,
  24-01, 24-06, 24-09, then the "one symmetric row" section.

- Open checklist 3, `CLASSIFIER_CONSISTENCY_REVIEW.md` (2026-11-23): a whole-section consistency review. Text-only fixes are done
  and logged; decisions D1 to D16 (major/minor scoring, scorecard hints, saving, list labels, caption cleanups) await the user.

## How each review item goes
1. Show the brief (`assets/resources/USPSA/NN-NN.pdf`, render with `pdftoppm -r 110`) and the current app drawing side by side
   (`assets/ui/uspsa-NN-NN-setup.png`), say what the rule would change and give a recommendation.
2. If a change is wanted: edit the generator `tools/setup-graphics/gNNNN_*.py`, render the proposal to the scratchpad
   (generators take an output path as `sys.argv[1]`; before editing an old generator, confirm it reproduces the app image pixel for pixel),
   show approved vs proposed side by side, zoom in on changed areas, and make sure the overlap check prints "no line runs through a label".
3. Only after the user approves: regenerate into `assets/ui/`, update the image's `aspectRatio` in `src/components/SetupDiagram.tsx`,
   run `npm run typecheck` and `npx expo export --platform web`, publish the live copy (copy the new JS bundle and image into
   `scratchpad/live`, `sed -i 's#"/assets/#"assets/#g'` on the JS, update the script src in `scratchpad/live/index.html`, publish with a
   `files` map that nulls the old bundle and image), log in `QC_TRACKER.md` and the checklist, commit and push.
4. If `node_modules` is missing in a fresh container: `pnpm install --frozen-lockfile`.
5. The live copy's working folder (`scratchpad/live`) does not carry over to a new session. Make a new one with `index.html`
   (title "Chuting Depot", the root div and one script tag pointing at `appjs/static/js/web/<bundle>.js`) plus the new bundle and image;
   the artifact keeps every file published earlier. Read the artifact first (`Artifact` read action) to see the current bundle name to null.

## Rules added in this session (all in the skill file)
- Mirrored stages: one drawing at the standard viewpoint; side distances on one side only, each just in front of its row; depth steps on
  the other side on open floor; caption "Target placement is mirrored across the centerline." (or "Targets and barriers/walls left and
  right of the centerline mirror each other." when barriers mirror too).
- Every wall stage uses the sheared shortened-depth view; check every target's stand angle in the brief (20 degrees or more: canted art);
  a target the brief puts behind a wall is drawn behind it and never shifted to stay visible.
- Stage descriptions are short summaries; a brief's "Metric" target is called a "USPSA target".
- Where a turned target stands and faces, and hard covers, go in the setup notes (one bullet per target or pair), not in drawing captions.
- No "... enlarged below" captions and no captions that repeat what the drawing shows (removed app-wide on 2026-11-22).
- Comstock scoring text uses each stage's own best-hits number.

## Tools added in this session
- `scene.py`: `ns_inv` (a canted target with an upside-down no-shoot) and `make_cant_sprite('stack')` (the 25-06 T1/T2 stack turned).
- `g2501_return_to_monke.py`: a boxed top-down inset (plates with facing arrows) for a target turned 90 degrees.
