# App-wide review: handover (2026-12-12, live copy v452, 108 approved)

The user's request (2026-12-12), word for word:

> "Next I want you to create a handover with instructions for an in-depth review of all the approved drills, skills, standards,
> etc. The review should focus on uniformity across the app, and adherence to the house rules. The review should include every
> aspect of the app to include text, images, and user interface. During the review, consider options that might improve the user
> experience. The app should be aesthetically pleasing and easy to use."

## Paste this into the new chat

> Do the app-wide review of Chuting Depot. Repository bachnforth/Shooting-App, branch `claude/chuting-depot-qc-approval-vohqm4`
> (fetch it; `main` matches it at v452). Read `CLAUDE.md`, then `REVIEW_HANDOVER.md` (all of it), then load the chuting-depot-qc
> skill. Live review copy: https://claude.ai/artifact/2yia1y4jFmQNxE7Gpd6GJc (v452). Review first and change nothing; write the
> findings in `APP_REVIEW.md`; then show me one finding per reply.

## What the review is, and is not

- **It is** one pass over every approved entry and every screen around them, looking for three kinds of finding:
  1. **Rule breaks.** Something the house rules (`.claude/skills/chuting-depot-qc/SKILL.md`) say never to do, or always to do.
  2. **Differences.** Two builds that do the same kind of thing (matched by how they are scored, what is chosen and what is shown,
     not by section) but do it differently: layout, wording, controls, buttons, pictures, look.
  3. **Ideas.** Changes that would make the app look better or easier to use, each shown as a mockup before anything is built.
- **It is not** a new check of numbers against the sources. Each entry was checked against its source when it was approved, and
  the classifiers were checked again in full in `CLASSIFIER_CONSISTENCY_REVIEW.md`. If a number looks wrong during the walk,
  note it and check that one source.
- **Change nothing during the review.** Approved items stay as they are until the user says yes to a finding. The house rules
  allow a change to an approved item only when asked or for a real error, and a layout change only after the user approves a
  proposal.
- **Items still in review** (`[~]` in `QC_TRACKER.md`: 20 Skills, Range plans, the printable scoring zones) are not reviewed as
  entries. The screens they share with approved entries are in scope: lists, Skills session pages, History, Resources. When a
  finding would also touch one of them, say so, so the fix reaches it too.

## Read before starting

1. `CLAUDE.md`.
2. `.claude/skills/chuting-depot-qc/SKILL.md`: every standing rule. The checklist below points into it.
3. `SESSION_HANDOVER.md`, "The patterns to copy" (one pattern per kind of entry).
4. `QC_HANDOVER.md` for what is open. `QC_TRACKER.md`'s dated log holds the history and the user's words for every entry
   (search for the entry's name).
5. `CLASSIFIER_CONSISTENCY_REVIEW.md`: the last review. `APP_REVIEW.md` copies its format. Its D8 (History wording; the user
   wanted improvement ideas) is still open and belongs in this review.
6. `BOOK_NOTES.md`, before suggesting any change to Skills or book-drill text or coaching. Book-wording rule: whenever a finding
   shows app text that comes from *Practical Shooting Training*, quote the book's own words from the page photos
   (`assets/resources/Practical Shooting Training/`) beside ours, with the page number, and mark anything that is ours alone.

## Scope

### 1. The 108 approved entries, by kind

| Kind (how it is scored) | Entries | Compare against |
|---|---|---|
| Classifier, one string (50) | Every classifier except the 13 below | The classifier page layout in SKILL.md ("Classifier page layout"); 03-09 On the Move is the user's favorite drawing |
| Classifier, several strings (13) | Scored string by string (approved 2026-12-05) | The Standards' per-string flow |
| Hit-factor assessment (8) | The 7 T.REX ARMS assessments, Xray Alpha CQB | T.REX ARMS 50-Round Pistol COF |
| Par-time standard, pass/fail (5) | J3, P1T Elite, Norstar Tier 1, Candle Challenge, Raven Wing | J3 Tactical Pistol Standards |
| Hit-factor standard (2) | AP Standards, IBX Pistol Standard | The Standards' per-string layout (`withCourse`) |
| Points-down standard, IDPA (1) | Wilson 5x5 Skill Test | J3's layout, its own points-down scorecard |
| Printable-target drill (5) | Manzano 7-7-14, Monsoon Mongolian, Three Sevens, Triple Ten, BAER Standard | The Drills section rule in SKILL.md ("Drills section") |
| Cold start, time and misses (4) | IBX Tactical, T1C, P1T, P1T V2 | IBX Tactical Cold Start |
| Cold start, par-time (2) | Manzano Tactical Cold Standards, Achilles Heel Man Card Drill | J3 (scored like the par-time standards) |
| Hit-factor drill (13) | The book's 10 standard drills, Accelerator, MXAD, Track the A Zone | One Per Target (several targets), Pairs on One Target (one target) |
| Skills session (5) | Transition Exit / Entry, Distance Changeup, Trigger Control at Speed, Practical Accuracy, Doubles | Doubles (the newest, with the redesigned Results page) |

Counts add up to 108 (`grep -c "^- \[x\]" QC_TRACKER.md`). Check the sorting against the code (`collection`, `drillType`,
`parTimeStandards`, `pointsDownStandards` and `interactiveTrexAssessments` in `App.tsx` and `src/components/FiftyRoundWorksheet.tsx`)
before you rely on it.

### 2. Every screen around them

- The Home page, the bottom tab bar (Home, Train, Resources, History) and the iPhone home-screen app (icon, status bar, bottom
  bar fit).
- Train: the Range plans card and the five section tiles; each section's list (search box, filters, Drills' category tiles,
  Classifiers' own list) and the "Create a drill" form.
- Each entry page: title area, description, drawing or picture, course and loadout cards, Scoring card, file pictures and
  buttons, source credit, Your progress or What to work on, Hit patterns card, safety note, "Saved to History."
- Every scoring page: Score a run, Score string N / Score stage N with Enter, Entered / Edit and Next, Log a result, the tap
  target (Undo, Clear, press and hold), Results and save, and the Skills session pages (set-up, one page per rep, end-of-session
  taps, Results).
- History: the list, each result's lines, Delete, rounds counts, the summary.
- Resources: category tiles, file lists ("For <entry>"), the file viewer.
- Messages and dialogs: confirmations, empty states, error messages.

### 3. Every picture

- Setup drawings (`tools/setup-graphics/`, registered in `src/components/SetupDiagram.tsx`): classifiers, multi-target drills,
  standards, assessments, the approved Skills' drawings.
- Target pictures on the five Standards with their own scoring zones (`s_standard_targets.py`).
- File pictures above the file buttons (`assets/ui/drill-previews/`).
- The tap-to-score target, the Hit patterns pictures, the Your progress charts.
- Icons: the app's icons (Ionicons, the icon set the app uses) and the home-screen icon (`pwa/make_icons.py`).

## How to review

Keep screenshots and scan output in the scratchpad (there will be hundreds). Copy into `design/review/` only the pictures a
finding uses. Commit `APP_REVIEW.md` at the end of each phase: the container is temporary, so uncommitted work is lost when it
is reclaimed.

### Phase 1: build and capture

1. Fetch the branch. If `node_modules` is missing, run `pnpm install --frozen-lockfile`. pnpm is the package manager: the tool
   that downloads the libraries the app is built from.
2. `npm run -s typecheck`, then `npx expo export --platform web --output-dir <scratchpad>/dist`. Expo is the toolkit that turns
   the code into a web page; its warnings about cdp.expo.dev being blocked are harmless.
3. Serve it: `python3 -m http.server 8765 --directory <scratchpad>/dist`, run in the background. A background task stops at its
   time limit; restart it when that happens.
4. Write a Playwright script. Playwright is a library that drives a browser by script; Chromium is already installed and
   `require('playwright')` works.
   - For every approved entry, at 390 x 844: open Train > section > entry, then save a full-page screenshot, the page's visible
     text (`document.body.innerText`) and its headings in order.
   - Then open each scoring page (Score a run, Score string N, Log a result, Train / Start a session) and fill it with made-up
     numbers. Capture each page, Results, Save, "Saved to History." and the History line.
   - Shoot the main pages again at 375 x 667 (a small iPhone) to catch wrapping and squeezed columns.
   - Log a few results through the app first, so Your progress, Hit patterns and History have something to show. Results are
     saved in the test browser's storage (key `@shooting-progress/sessions-v1`), never on the user's phone.
   - Tips from earlier chats: close a sheet with `[aria-label="Close"]`; use `.last()` for buttons inside an open sheet;
     Drills opens category tiles first.

### Phase 2: automatic scans

Write each scan as a short script in the scratchpad. Record what it checked and its counts in `APP_REVIEW.md`. Scan the
rendered page text, not the source files: code comments carry page numbers and the user's words on purpose.

- **Words the app must never show:**
  - "book", "brief", page numbers ("p. 91", "page 91"), "as drawn", "per the diagram";
  - in Skills: "pass", "fail", "failure", "Standard" for a goal, class goals;
  - from SKILL.md's wording rules: "set" for a string, "plate edge", "strip", a "crossed" no-shoot, "long" in a wall size,
    "Metric target", "String 1" on a one-string classifier, "Magazine 1" on a one-magazine string, a height without "high".
- **Terms and their variants.** Make a table of every repeated label and how it is written in each place, for example: yd /
  yards, s / sec / seconds, ft / feet, "Score a run", "Results and save", "Saved to History.", "Open <file title> (PDF)".
  Also check:
  - capital letters in headings and buttons (Sentence case or Title Case);
  - a full stop at the end of one-line notes, or none;
  - straight or curly quotes and apostrophes;
  - "x" or "×";
  - the number format (0.25 or .25).
- **Said twice, or already shown.** The same fact in two places on one page; a line that repeats what a picture, label or table
  already shows. A script finds repeated numbers and sentences; the rest needs reading.
- **Controls:**
  - every single choice is the shared `Dropdown`;
  - `Pill` is used only for tags (4 uses on 2026-12-12);
  - the only kept exceptions are "Second chance used", Clean / Not clean and the mistake buttons;
  - every one-line box is `Field` or `WorksheetField`, never pre-filled with 0.
- **Look** (counted 2026-12-12 in `App.tsx` and `src/components/`). These are signs the look has drifted:
  - 20 font sizes (7 to 35);
  - 18 corner roundings (1 to 24, and 999);
  - 13 color codes that are not in `src/theme.ts`.

  List where each is used, then propose a small set as a before / after mockup: about 6 text sizes, 3 or 4 roundings, theme
  colors only. Do the same for the space inside and between cards.
- **Tap size.** Everything tappable should be at least 44 x 44 points, Apple's guideline. Playwright's `boundingBox()` measures
  it.
- **Contrast.** Text should be at least 4.5 times lighter (or darker) than its background, or 3 times for large text. This is
  WCAG, the web's accessibility guideline. Check muted gray on the card color, amber on dark, and white on amber buttons. The app
  is used outdoors in sunlight.
- **Pictures:**
  - Re-run every drawing script (`tools/setup-graphics/README.md`) into the scratchpad. Confirm each gives the committed picture
    and its overlap check passes.
  - Compare each picture's width in pixels with the width it is shown at: below 2 times looks soft on an iPhone, and 3 times is
    best.
  - Check that `aspectRatio` in `SetupDiagram.tsx` matches each file, so nothing is stretched.
- **Page order.** From the heading lists, find each kind's most common order of cards. List every entry that differs, and check
  the order against SKILL.md's layout rules:
  - classifier page layout;
  - Standards per string;
  - Drills section;
  - Skills Results page;
  - source placement;
  - no info tiles under the title.

### Phase 3: side by side, kind by kind

For each kind in the table, make a contact sheet: the same screen of every sibling side by side, a grid built with Pillow, the
Python imaging library. Look for differences in:

- the title area and the description's length and style;
- the drawing or picture;
- card order and heading wording;
- buttons: label, style and place;
- the loadout display and the scoring flow;
- the Results page and the saved message;
- Your progress, the source credit and the safety note.

Make the same kind of sheets for the pictures:

- every setup drawing: one cardboard shade, gray stands, the same fonts, label size, line weight, margins and background;
- the target pictures;
- the file pictures: same size, crop and white background.

Walk every scoring flow end to end on one sibling of each kind, and on any sibling that looks different.

### Phase 4: walk it as a new user

Do these jobs as someone who has just opened the app. Count the taps and scrolls, and note every moment of doubt:

1. Find IBX Tactical Cold Start, log a run, find it in History.
2. Score a classifier with several strings at major power factor, save, read the class.
3. Shoot J3 string by string, fix a mistake in string 2, save.
4. Run a Doubles session with hits tapped after each rep, undo one rep, save, read What to work on.
5. Score Blake Drill at 10 yd, then read Your progress (one line per distance).
6. Open a file from Resources and from an entry page.
7. Delete a result in History.

Some things only show in the home-screen app on the user's iPhone: the bottom bar's fit, the icon, the status bar. List them
for the user to check; that is a physical task, so it is theirs.

### Phase 5: ideas for the look and ease of use

Ask of every screen:

- Is it clear what to do first? Is there one main button?
- Does the page look designed (a type scale, even spacing, aligned edges), not just assembled?
- Can the main buttons be reached with one thumb, read in sunlight, and tapped with gloves?
- Does a regular user repeat taps the app could remember?
- Are empty states, first-run hints and error messages helpful?
- Does every tap give clear feedback?

Starting points to test, not decisions:

- **Home.** Its three tiles repeat the tab bar. Could Home show "continue where you left off", a range day in progress, the last
  results or personal bests?
- **Lists.** Do the rows of every list show the same facts?
- **History.** D8 in `CLASSIFIER_CONSISTENCY_REVIEW.md`.
- **Train.** One search box for the whole Train page.
- **Look.** A type and spacing scale shared by every page.

Borrow from other apps the way the Skills Results redesign did on 2026-12-11 (`QC_TRACKER.md`, "Skills Results page redesign
proposed": it named MantisX, JacArrow, Arrowdex and Strava and what it took from each). Fitness, shooting and scoring apps are
fair sources. The network is limited, so work from what you know and say so.

Each idea gets:

- the problem;
- the idea;
- which app it is borrowed from;
- a mockup at phone size, before beside after (an HTML page turned into a PNG with Playwright, as `design/rep-logging-proposal.html`
  became `design/rep-logging-proposal.png`);
- the effort (small, medium or large);
- what it touches.

Rank the ideas by gain for the effort.

### Phase 6: write `APP_REVIEW.md`

Copy the layout of `CLASSIFIER_CONSISTENCY_REVIEW.md`. Status key: `[ ]` open, `[~]` shown, awaiting the user, `[x]` done,
`[-]` keep as is (the user's call, with their words).

1. **What was checked, and how.** Every scan with its counts. Say plainly what was not checked: nothing was seen on a real phone,
   and numbers were not re-checked against their sources.
2. **Rule breaks** (R1, R2, …). For each:
   - every place it happens;
   - what is wrong;
   - the rule, quoted from SKILL.md;
   - the fix;
   - the screenshot's path.
3. **Differences** (S1, S2, …). For each:
   - every way it is done, and how many builds do it each way;
   - the way recommended (usually the most common, or the newest approved build), and why;
   - the screenshots.
4. **Ideas** (I1, I2, …), as in Phase 5.
5. **For the user to check on the iPhone** (P1, P2, …).

### Phase 7: show the user, then fix

- The first reply after the review is short: how many findings of each kind, what was and was not checked, then the first
  finding.
- **One finding per reply.** A finding that repeats on several siblings is one finding, asked once.
- **Order:**
  1. rule breaks;
  2. differences;
  3. ideas, biggest gain first.

  App-wide findings come before single-entry ones.
- **Each reply has:**
  - a phone-sized screenshot (before, plus after when the look changes);
  - short bullets: where, what, which rule or sibling;
  - the fix, and the book's wording beside ours when the text comes from the book;
  - one question at the end, for example "Fix it this way?". Define any jargon.
- **After a yes:**
  1. make the change and run the usual checks: typecheck, build, a Playwright check at 390 x 844;
  2. publish the live copy and `main`, then wait for the "Publish phone app" GitHub Actions run to finish green (steps:
     `QC_HANDOVER.md`, "Publishing in a new chat");
  3. log it in `QC_TRACKER.md` as a correction or as "presentation only". The approval stands unless the user says otherwise.
  4. mark the finding `[x]` in `APP_REVIEW.md`, then commit and push.
- **After a no:** mark it `[-]` with the user's words. If it is a standing rule, add it to SKILL.md that day, so it is never
  proposed again.

## Settled: do not propose these again

Each was the user's decision; the dated words are in SKILL.md or `QC_TRACKER.md`.

- **Groups and hit dots**
  - The group is the width of every hit, never only the main cluster (2026-12-12).
  - Hit dots stay a fixed size; drawing them to scale was undone (2026-12-12).
- **Hit patterns card**
  - The aim mark shows only when the aim was not the body's A zone, and there is no white circle (2026-12-10).
  - No line on how the trend changed.
  - No "On your aim point" row.
  - The earlier runs are read one by one, with one overall trend (2026-12-11).
- **Skills**
  - Goals are never pass or fail: the word is "Goal".
  - No class goals in descriptions.
  - No "How to log" card.
  - The 0.25 s split goal is on Doubles' goal line only.
- **Drawings**
  - Only for entries with more than one target. Target pictures are the exception, on Standards with their own zones.
  - No people in drawings.
  - One cardboard shade (`cardboard.DARK` 0.75, sample C).
  - Dotted aim lines stay on the 25-series.
  - 03-03 and 24-06 keep their combined 10 ft arrows.
- **Pages**
  - No info tiles under titles.
  - The source credit sits just above Your progress.
  - Scoring opens from "Score a run" (or "Score string N"), never as a scorecard on the page.
- **Book drills**
  - No par times, no class / live / dry choice, no cone.
- **Controls and filters**
  - Single choices are drop-downs; pills are tags only.
  - The training-focus filter is in Skills only.
- **Train page order**
  - Range plans, Skills, Drills, Assessments, Standards, Classifiers.
- **On hold**
  - D18 (remove the classifier "category"): on hold until the user brings it up. Do not raise it.

## Known open points that belong in this review

- **D8.** History's wording; the user wanted improvement ideas.
- **"Unable to open resource".** It uses the phone-only dialog (`Alert`, 2 uses), which shows nothing on the web. `confirmThen`
  in `src/components/Ui.tsx` shows how to make a dialog work there.
- **Editing a saved result** is not built (History has Delete).
- **J3 and P1T zone placement.** J3's 3x5 card and P1T's 4x4 box sit from the old head-centre value (row 14 of the target art);
  Norstar uses the measured one (row 17). Offer to re-centre them.
- **Built and shown, not yet approved on their own** (`QC_HANDOVER.md`): hit goals per distance (seen on the three approved Skills
  pages; Group Shooting is still in review), J3's centred picture (v438), Saving and History (v439, v440). Review them like
  everything else.
- **Card titles.** A Skills drill page ends with "What to work on" (the same title as its Results page's list); every other page
  ends with "Your progress". Check that this reads right.

## The checklist for every page

Tick each against SKILL.md while you walk.

- **Text**
  - Pertinent facts only: nothing the picture, label or table already shows.
  - Each fact in one place.
  - No "the book", "the brief" or page numbers.
  - The wording rules ("string", "target edge", "shooting area", "USPSA target", size captions, "high").
  - The description is a short summary.
  - A one-string classifier says "Course of fire".
- **Layout**
  - The kind's card order.
  - No info tiles.
  - Drawing or "Target:" line by target count.
  - File pictures above file buttons, and each file button names its file.
  - Source credit just above Your progress.
  - Safety note.
- **Controls**
  - Drop-downs for single choices.
  - `Field` boxes with a "0" hint.
  - Options chosen on string 1, with later strings showing "… · set on string 1".
- **Scoring**
  - "Score a run" or "Score string N".
  - Enter, then ✓ Entered / Edit and Next.
  - Results and save.
  - Saving closes the page and "Saved to History." shows.
  - History's line and rounds count are right.
- **Pictures**
  - The drawing rules (style, cardboard, no overlaps, labels inside shapes, guides gray and dashed).
  - Sharp at phone size, not stretched.
- **Look**
  - Theme colors.
  - The type scale and the spacing.
  - Tap sizes and contrast.
  - Nothing cut off or wrapping badly at 390 and 375 wide.
