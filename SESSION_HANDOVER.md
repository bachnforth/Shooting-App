# Handover: Chuting Depot QC workflow (2026-11-26, end of session)

## Paste this into a new chat

> Continue the Chuting Depot QC work. Repository bachnforth/Shooting-App, branch claude/99-series-classifiers-hs50ib.
> Read SESSION_HANDOVER.md first and load the chuting-depot-qc skill. We are going through the standards one by one:
> Standards (AP, J3, P1T Elite, Raven Wing, Norstar Tier 1, IBX) and all four drills (7-7-14, Mongolian, Three Sevens, Triple Ten) are approved; PMM Warm-Up was removed. BAER (moved to Drills) is approved; the Wilson 5x5 is in review; then the 18 skill builders.

Live review copy (Artifact): https://claude.ai/artifact/2yia1y4jFmQNxE7Gpd6GJc (version 321; current script
`appjs/static/js/web/index-4043a45673a6859e43cc69777fa8eb1d.js`). Everything is committed and pushed to
`claude/99-series-classifiers-hs50ib` (it contains all of the earlier `claude/chuting-depot-qc-handover-7rbgqz` work). The user has not
asked for a merge into main or a pull request.

## Read first
1. `.claude/skills/chuting-depot-qc/SKILL.md`: every standing rule the user has set. Load it before any work.
2. `QC_TRACKER.md` (every change, dated; this session is the 2026-11-24 to 11-26 entries), `CLASSIFIER_CONSISTENCY_REVIEW.md`
   (open decisions D8 and D18), `tools/setup-graphics/README.md`, `HANDOVER.md` (approved list: 86 items).

## About the user
New to programming: explain jargon in plain words, do all the work, and ask only for decisions or approvals. Reviews on a phone.
Wants one thing at a time, uniformity wherever it makes sense, and no layout change without asking. Keep replies short and about one
item. With every update, send the source (a PNG of the relevant page plus the PDF or file) alongside the drawing.

## Where things stand
- Classifiers: all 63 built and approved (the 11 99-series stages were finished 2026-11-24 to 11-26).
- Standards review (started 2026-11-26, one at a time, in the order of the Standards list in `QC_TRACKER.md`):
  - [x] AP Standards: each string uses its own target (String 1 on T1, String 2 on T2; the user confirmed from the course video).
    Redrawn in the classifier style (`tools/setup-graphics/s_ap_standards.py`).
  - [x] J3 Tactical Pistol Standards: the scorecard has holster and reload choices that add the time handicaps automatically (the
    user enters raw times; new `handicaps` option in `parTimeStandards`). Source is the J3 web page, linked from the app (a saved copy, no longer linked, is `assets/resources/J3 Tactical Pistol Standards.pdf`)
    (coin-holder names left out); the app matches the web page exactly (Stage 2 "keep moving backward until the reload is complete",
    magazines 13 + 5, OWB holster adjustments, no start-position rules). 3x5 card on the target's head (user's choice). Redrawn
    (`s_j3_pistol_standards.py`).
  - [x] P1T Elite Performance Standards: approved (J3 layout, time breakdowns, 4x4 head zone on the drawing, the J3 handicap scorecard; source is the P1T web page, linked only; `s_p1t_elite_standards.py`).
  - [x] Raven Wing Limited Patch Standards: approved (web page as the linked source, J3 layout, two-panel drawing `s_raven_wing.py`, a Misses box per stage (`countMisses`);
    the page's Rifle Standard not added, user: not now).
  - [x] Norstar Tier 1 Challenge: re-approved; source loadouts (one 15-rd + one empty magazine), J3 layout, Misses box,
    redrawn with the A6 and A4 cards on a USPSA target plus a "Target (enlarged)" panel (`s_norstar_tier_one.py`).
  - PMM Warm-Up: removed from the app by the user (files kept in the repo, unlinked).
  - [x] IBX Pistol Standard: approved (PDF source, J3 layout, redrawn with stacked-barrel barricades `s_ibx_pistol_standard.py`).
  - [x] Manzano Tactical 7-7-14 Drill (Drills section): approved. Drills plan (user, 2026-11-26): description, a button per printable
    PDF (`extraResourceIds` for more than one), numbered course with loadout, printed time standard (`timeStandards`), Log a result (time + misses, pass/fail); no drawing or
    scorecard. Then the other three drills: Mongolian, Three Sevens, Triple Ten.
  - [ ] NEXT: Monsoon Tactical Mongolian Drill.

## How to review a standard (the pattern used for AP and J3)
1. Find the entry in `src/data/importedDrills.ts` (id `imported-...`; course text, scoring section after "Scoring:", loadouts), its
   scorecard (`src/components/FiftyRoundWorksheet.tsx`: `apStandardsConfig`, or `parTimeStandards` for pass/fail par-time standards),
   its source (`src/data/resources.ts`, files under `assets/resources/`) and its drawing (`src/components/SetupDiagram.tsx`).
2. Read the source in full (PDF: `pdftotext -layout` and `pdftoppm -r 110`; DOCX: unzip `word/document.xml`, or convert with
   `soffice --headless --convert-to pdf`). Compare every number and rule with the app; list differences and interpretations.
3. Ask the user (AskUserQuestion) when the source is ambiguous (AP's targets, J3's card position); never guess silently.
4. Redraw old flat drawings (amber dashed line, no arrows) in the classifier style: a new `tools/setup-graphics/s_<name>.py` on
   `scene.py` (the `s_` prefix marks non-classifier drawings), firing positions as thin 6 ft strips, distances as printed (yards stay
   yards), arrows with gray guides, no target height written when the source gives none. Update `aspectRatio`, and trim the drawing's
   `note` to what the drawing cannot show.
5. The standards page keeps its own layout (Scoring card, then "Course of fire & loadout" with the per-string loadouts and the inline
   scorecard). The page pairs one loadout with each "String N" paragraph; if the counts differ the pairing breaks, so keep one loadout
   per string.
6. Check, publish, send the source and drawing, log `[~]` in the tracker; `[x]` only after "approved", and add it to `HANDOVER.md`.

## Open items
1. IN REVIEW: Wilson 5x5 Skill Test (IDPA drawing, points-down scorecard `InlinePointsDownWorksheet`); then the 18 skill builders.
2. D18 (`CLASSIFIER_CONSISTENCY_REVIEW.md`): the user may remove the classifier "category". On hold until the user brings it up.
3. D8 (`CLASSIFIER_CONSISTENCY_REVIEW.md`): History page label / whether the History summary is worth keeping. On hold.
4. Not started: BAER, Wilson 5x5 (drawing and scorecard), Three Sevens, Triple Ten, 18 skill builders.
6. Misses box (`countMisses`): on for Raven Wing, J3, P1T and Norstar; the user wants it on every pass/fail par-time standard.
5. 03-03 and 24-06 still use a combined 10 ft arrow across the centerline (the newer rule draws printed side distances on both sides);
   the user left them unchanged.

## Network
The environment "Chuting Depot" allows luckygunner.com, jugoshinjujutsu.com and point1tactics.com and ravenwinglimited.com (point1tactics.com refuses automated requests with a 406 error; ask the user for the text) (added 2026-11-26 with the user's approval). YouTube is
blocked, and a video's content cannot be read in any case: ask the user to describe what it shows. To read another site, call
`get_environment`, then `update_environment` with `add_allowed_hosts` (the user approves a card).

## Publishing the live copy (in a new session)
The scratchpad from this session is gone in a new one; rebuild it:
1. `Artifact` action `list` with scope `files` on the URL above, then read `index.html` (path) to get the current bundle name.
2. If `node_modules` is missing: `pnpm install --frozen-lockfile`.
3. Build: `npx expo export --platform web --output-dir <scratchpad>/web`. Copy the new bundle to `<scratchpad>/live/appjs/static/js/web/`,
   any new image to `<scratchpad>/live/assets/assets/ui/` and any new source PDF to `<scratchpad>/live/assets/assets/resources/`; run
   `sed -i 's#"/assets/#"assets/#g'` on the bundle.
4. `<scratchpad>/live/index.html` holds only: `<title>Chuting Depot</title>`, the style line
   `<style>html,body{height:100%}body{overflow:hidden;background:#0d1512}#root{display:flex;height:100%;flex:1}</style>`,
   `<div id="root"></div>` and the script tag for the new bundle (`appjs/static/js/web/index-<hash>.js`, `defer`).
5. Publish to the same URL with a `files` map: the new bundle and images, and `null` for the old bundle and the replaced image (find the
   old image name by grepping the previous bundle, e.g. `grep -o 'ap-standards-setup\.[0-9a-f]*\.png'`). The first publish of a session
   is refused until the live version has been viewed, and a file not yet listed must be listed first (`list`, scope `files`).
6. Phone check: serve `<scratchpad>/web` with `python3 -m http.server`, open it with Playwright at 390 x 844, tap "Choose drills", then
   "Standards" (or "Official USPSA" for classifiers), then the entry's name, and read the page text and the image size.

## Drawing helper (`scene.py`) options
- `Scene.target(..., cover=...)`: exact-outline covers 'diag', 'diagm', 'left', 'rside', 'lowx', 'highx', 'sides', 'body', and new
  'midx' (below the middle of the A zone), 'hip' / 'hipm' (shoulder-to-hip diagonals; 99-57).
- `Scene.target(..., cant='R'|'L', straight_legs=True, foot='front'|'back')`, `drop=`, `dry=True` (see the docstrings).
- `Scene.popper(x, y, name, mini=)`, new `Scene.plate(x, y, name, up=2.0, d_in=8, foot=0.8)` (8 in steel plate on a stand; 99-53),
  `Scene.classic(...)`, `Scene.ns_face(...)` (a white no-shoot face; over a `Scene.target` it makes a stand-mounted no-shoot),
  `Scene.wall(...)`, `Scene.area(...)`, `Scene.arrow/dashed/label`, `stack([...], out)` (prints the overlap check).
- Ports: draw a dark slot on the wall face (`g9919_paynes_pain.py`, `g9953_triple_play.py`). Enlarged views: a second `Scene` with a
  title (`g9928`, `g9942`, `g9957`, `g9962`); three arrays side by side in one panel (`g9953`).
