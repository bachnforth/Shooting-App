# QC handover: everything still open (2026-12-07, live copy v419)

## Paste this into the new chat

> Continue the Chuting Depot QC and approval work. Repository bachnforth/Shooting-App, branch `claude/bold-franklin-taclfu`
> (fetch it; `main` matches it up to v419). Read `QC_HANDOVER.md` first, then load the chuting-depot-qc skill.
> Live review copy: https://claude.ai/artifact/2yia1y4jFmQNxE7Gpd6GJc (version 419).

## How to work

- Rules: `.claude/skills/chuting-depot-qc/SKILL.md` (uniformity first; one item at a time; never guess numbers; flag interpretations).
- Approval: mark `[x]` in `QC_TRACKER.md` only when the user writes "<item> approved". Add a dated log line and update the approved
  count and list in `HANDOVER.md` (96 approved now).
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

### A. Drills: the book's 10 standard drills (log 2026-12-06, "The book's ten standard drills")

One Per Target, Pairs on One Target, 4 Aces, Bill Drill, Bill / Reload / Bill, Blake Drill, El Prez, Criss Cross, Strong Hand Only,
Weak Hand Only. **No par times** (user, 2026-12-06, log "no par times") and **hit-factor scoring** (log "hit-factor scoring"):
Score a run is the shared hit-factor scorecard with a Distance choice (3 to 25 yd; 3 to 15 for Criss Cross and the one-handed
drills); Your progress draws one line per distance. The six three-target drills have a setup drawing (log 2026-12-07, "Setup drawings"); the four one-target
drills have none (user's choice).
Approved one by one: **One Per Target**, **Pairs on One Target**, **4 Aces** (2026-12-07; with it the reload from slide lock
shared by the reload drills). Next: Bill Drill, then Bill / Reload / Bill,
Blake Drill, El Prez, Criss Cross, Strong Hand Only, Weak Hand Only.
Interpretations to confirm:
1. Holstered start: **confirmed** by the user (2026-12-06, "Yes"; El Prez back to the targets).
2. Criss Cross: 12 rounds and one reload from the user (2026-12-06, log "Criss Cross: 12 rounds"); two rounds per A zone
   **confirmed**; the first A zone and the second pass's direction are left to the shooter; category now Reload.
3. "1 yard apart" read as between target edges; the shooting position drawn as the firing line, targets at 7 yd with the distances on the arrow. No cone; step 1 "Start at the desired distance" (2026-12-07). Items 3 to 5 are shared: **approved** with One Per Target (2026-12-07).
4. Range needs use 3 yd (the closest distance).
5. Categories (Speed, Reload, Accuracy) are ours.
6. Possibly offer the same distance choice for BAER Standard (not asked yet).

Also in review: the classifier **training goal line** on every classifier's Classification card (log 2026-12-06, "Classifier training
goal added"), and dry Skills' list card now reads "Variable distance" instead of "At home" (log 2026-12-06, "Four set-aside drills").

### B. Skills: 23 in review

Common to all, to confirm once: mistake names are ours unless shared (Not target focused, Pushed the gun, Rushed the shots, Not ready
to move, Over-confirmed, Under-confirmed, Overswing, Shot dragged, Broke shot early, Rough stop, Tense shoulders, Overcorrected the
recoil); the book's "evolutions" are left out; drawings are examples (positions, spacing and T-numbers ours unless printed); the
book's levels are named "B class" and "Master and Grandmaster".

| Skill | Pages | Log entry (2026-12-06 unless noted) | Item-specific interpretations |
|---|---|---|---|
| Moving Targets | 115-116, 183-184 | "Moving Targets rebuilt", "Level 3 pages 183-184" | Start cone drawn as the firing line; nothing links the popper to the drop turner; "Left the planned order" |
| Trigger Control at Speed | 85-86, 147-148 | "Trigger Control at Speed rebuilt" | Target drawn at 7 yd for the picture only; "Tense firing hand", "Other fingers moved" |
| Practical Accuracy | 87-89, 149-152 | "Practical Accuracy rebuilt" (+ its correction) | 15 yd drawn; "Too little support-hand pressure"; "Grip pressure or finger placement off" |
| Doubles | 91-93, 153-155 | "Doubles added" | No start position; category Speed; time box is the slowest split |
| Sight Tracking | 131, 217 | "Sight Tracking added" | Recoil Control focus; category Accuracy; no round count (Full) |
| Group Shooting | 81-83, 143-144 | "Group Shooting added" | A rep is one 5-round group; 25 yd drawn; "Pressed all at once" |
| Single-handed Shooting | 95-96, 157-158 | "Single-handed Shooting added" | Trigger Control focus; "strong / weak hand" for dominant / non-dominant; fifth target left out of the drawing |
| Confirmation Drill | 125-127, 211-213 | "Confirmation Drill added" | Vision focus; one target per level, T1-T3; iron-sight "2.5" tip left out |
| Wide Transitions | 165-166 | "Wide Transitions rebuilt" | Two targets per array, 45 degrees each side, 11 ft out; "Transition time" box |
| Unmounted Movement | 189-191 | "Five movement Skills rebuilt" | Shared with the next four: cones drawn as firing lines named Position 1, 2; printed spacings labelled as printed; round counts vary |
| Mounted Movement | 193-194 | same | "Start in either position" for "any desired position" |
| Hitting the Spot | 195-196 | same | "Stance too tall or narrow" |
| Shooting on the Move | 197-198 | same | Distance shows as variable (10 yd is between positions) |
| Go / Stop | 205-207 | same | "Position" for the book's "cone"; old 7 rounds removed (not from the book) |
| Spot to Spot Transitions | 101-102, 167-168 | "Four set-aside drills brought back" | Category stays Dry Fire; reuses Single-handed's drawing |
| Measurement Drill | 215-216 | same | Two parts (Measure / Return) and their 2-round tap targets |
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
