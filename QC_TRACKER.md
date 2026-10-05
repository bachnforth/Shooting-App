# Marksmanship App QC Tracker

Last updated: 2026-10-03

## Status key

- `[ ]` Pending
- `[~]` In review
- `[x]` QC complete
- `[!]` Blocked or needs source clarification

## Review checklist for every entry

- Correct title, collection, category, description, distance, round count, and scoring method
- Complete and accurate course-of-fire instructions
- Correct setup diagram wherever applicable
- Correct magazine loadout, including separate strings/stages and firearm type
- Correct result-entry fields and automatic calculations
- Result saves correctly and appears in history/progress
- Source target, worksheet, or instructions open correctly
- Mobile layout is readable and controls are usable

## Recommended review order

### Assessments

- [x] T.REX ARMS 50-Round Pistol COF
- [x] T.REX ARMS 50-Round Carbine COF
- [x] T.REX ARMS Carry Pistol Assessment
- [x] T.REX ARMS Close Quarters Rifle Assessment
- [x] T.REX ARMS Scrambler Assessment
- [x] T.REX ARMS Secondary Pistol Assessment — approved using the written 58-round course
- [x] T.REX ARMS Intermediate Carbine Assessment
- [x] Xray Alpha CQB Assessment

### Cold starts

- [x] IBX Tactical Cold Start
- [x] T1C Cold Start
- [x] P1T Pistol Cold Standard
- [x] P1T Pistol Cold Standard V2

### Multi-stage standards

- [~] AP Standards
- [~] J3 Tactical Pistol Standards
- [~] P1T Elite Performance Standards
- [~] Raven Wing Limited Patch Standards
- [x] Norstar Tier 1 Challenge
- [~] PMM Warm-Up

### Other standards

- [ ] BAER Standard
- [~] IBX Pistol Standard

### Drills

- [~] Manzano Tactical 7-7-14 Drill
- [~] Monsoon Tactical Mongolian Drill
- [ ] Three Sevens
- [ ] Triple Ten Drill

### Classifiers

All 63 official USPSA classifier stage briefs are bundled in `assets/resources/USPSA/` and registered in `src/data/classifierResources.ts`; every classifier's source button opens its own bundled brief. Only classifiers listed with a status below have been rebuilt from their brief; the rest still show placeholder course text.

- [~] The Roscoe Rattle (CM 13-04)
- [x] On the Move (CM 03-09)
- [x] Look at Me I Am the Captain Now (CM 25-02)

### Skill builders

- [ ] Accelerator
- [ ] Transition Exit / Entry
- [ ] Distance Changeup
- [ ] MXAD (Matt Xray Alpha Drill)
- [ ] Moving Targets
- [ ] Movement
- [ ] Mock Stage Training
- [ ] Measurement Drill
- [ ] Trigger Control at Speed
- [ ] Practical Accuracy
- [ ] Wide Transitions
- [ ] Spot to Spot Transitions
- [ ] Bar Hop
- [ ] Unmounted Movement
- [ ] Mounted Movement
- [ ] Hitting the Spot
- [ ] Shooting on the Move
- [ ] Track the A Zone
- [ ] Go / Stop

## Deferred items

- Hold-Off Transition — removed from the drill catalog for now; source PDF remains available in Resources.

## Review notes

Add dated findings and decisions here as each entry is reviewed. An item is marked complete only after its content, loadout, result logging, saved history, linked resource, and mobile presentation have all been checked.

- 2026-09-02: Training navigation reorganized as Train → Drills / Standards / Assessments / Skills → Printable 8.5×11 / USPSA-IPSC. The two T.REX 50-round courses and Xray Alpha CQB Assessment are classified as assessments. This is an organizational change only; their individual QC checks remain pending.
- 2026-09-02: T.REX ARMS 50-Round Pistol COF landing-page distance changed from 22 yards to Variable because its strings use several distances. Individual distances remain in the course-of-fire instructions. QC remains in progress.
- 2026-09-02: Numbered multi-string assessments now pair each string's course-of-fire requirements directly with that string's loadout. Scoring remains summarized after the final string. Applied to both T.REX 50-round assessments and Xray Alpha CQB; individual QC remains pending.
- 2026-09-02: Added an app-styled range setup diagram above Course of fire & loadout for the T.REX ARMS 50-Round Pistol COF. It preserves the supplied three-target layout, 5/10/20-meter markers, 20-meter boundary, and stick positions. QC remains in progress.
- 2026-09-02: Corrected mobile sizing for the T.REX pistol setup diagram by placing it in a fixed-ratio clipping frame, eliminating vertical letterboxing while preserving the desktop layout. Mobile visual confirmation remains pending.
- 2026-09-02: Combined each numbered assessment string's course-of-fire instructions and loadout into one row/card. Magazine artwork is displayed at approximately half size to reduce mobile bulk. Visual confirmation remains pending.
- 2026-09-02: Moved the assessment scoring summary directly below Setup and above Course of fire & loadout. Visual confirmation remains pending.
- 2026-09-23: P1T Elite Performance Standards revised from its source document into eight individually scored runs. Added the four source par times, 6-of-8 passing logic with at least one pass per stage, stage-specific loadouts, mulligan/start-position/movement rules, equipment-time adjustments, and a T.REX-style 3/7/10/15-yard setup graphic. Awaiting user review; not approved.
- 2026-09-23: Raven Wing Limited Patch Standards revised from its source document into separate Unkindness and Treachery cards with their correct target arrays, loadouts, par times, required scoring areas, and a T.REX-style setup graphic. Awaiting user review; not approved.
- 2026-09-23: IBX Pistol Standard revised from its two-page source PDF with the exact three-target depth/lateral layout, paired-barrel cover positions, walking start, retreat/reload/lateral course sequence, 3+6 loadout, modified A-zone rule, hit-factor calculator, and Novice through Expert classifications. Awaiting user review; not approved.
- 2026-09-23: Replaced the newly drawn USPSA silhouettes in AP, J3, P1T Elite, Raven Wing, and IBX setup graphics with a shared target-and-stand asset extracted from the approved T.REX assessment artwork. P1T retains a 4×4-inch head-box overlay and J3 a 3×5-inch overlay. This exact shared asset is now the required default for future USPSA/IPSC setup graphics. All affected entries remain in review.
- 2026-09-23: Tidied the IBX Pistol Standard setup graphic by separating target labels from the target art, simplifying the movement guides, and replacing the oval cover symbols with clearly recognizable pairs of upright barrels. IBX remains in review.
- 2026-09-23: Corrected the P1T Elite setup target by removing the overlapping 4×4 text label and centering the 4×4-inch scoring square entirely within the target head. P1T Elite remains in review.
- 2026-09-23: Refined the P1T 4×4-inch indicator again after visual review: reduced its size and lowered it to preserve a clear margin inside every edge of the target head. P1T Elite remains in review.
- 2026-09-27: Polished the P1T 4×4-inch scoring indicator with a smaller inset, thinner amber edge, subtle translucent fill, and increased spacing from the target boundary. P1T Elite remains in review.
- 2026-09-27: Final P1T head-box placement pass: reduced the inset again and centered it wholly between the target's top and shoulder boundaries so it no longer crosses either edge. P1T Elite remains in review.
- 2026-09-27: Removed the P1T 4×4-inch scoring-zone overlay entirely at the user's direction. The setup now uses the clean, unmodified shared T.REX target; the written course still identifies the required 4×4-inch scoring area. P1T Elite remains in review.
- 2026-09-02: Embedded functional raw-time and A/C/D/M inputs beneath every T.REX assessment string. Each string calculates shots, points, and hit factor live; course totals and Save Assessment now appear below the final string. Functional and mobile confirmation remain pending.
- 2026-09-02: Added selectable String by string and End of course scoring modes for the T.REX assessments. Both require a raw time for every string; end-of-course mode uses one combined A/C/D/M entry totaling 50 rounds. The selected mode is saved with the result. Functional confirmation remains pending.
- 2026-09-02: Removed the redundant XLSX scorecard button from the T.REX assessment detail page; source attribution remains visible.
- 2026-09-02: Applied the completed pistol-assessment structure to the T.REX 50-Round Carbine COF: Variable landing distance, app-styled carbine setup, scoring below setup, combined per-string COF/compact rifle loadout, per-string raw times, selectable scoring mode, automatic totals, saved scoring mode/results, and no XLSX button. Carbine mobile and functional confirmation remain pending.
- 2026-09-02: Replaced the provisional geometric rifle-magazine icon with an app-styled illustration derived from the user-supplied rifle magazine. It uses the same orientation, palette, and compact/full sizing system as the pistol magazine. Visual confirmation remains pending.
- 2026-09-02: Mirrored the rifle-magazine artwork horizontally so it faces right in both full and compact carbine loadout cards. Visual confirmation remains pending.
- 2026-09-02: Added the T.REX ARMS Carry Pistol Assessment as a 60-round, seven-string USPSA/IPSC assessment. It includes the supplied course options, day/night hit-factor standards, app-rendered range setup, string-specific pistol loadouts, per-string or end-of-course scoring, no-shoot penalties, automatic totals/hit factor, saved results, and the supplied scorecard image. Functional and mobile confirmation remain pending.
- 2026-09-02: Added four supplied T.REX assessments—Close Quarters Rifle, Scrambler, Secondary Pistol, and Intermediate Carbine—with app-rendered setups, paired string loadouts, per-string/end-of-course scoring, automatic hit factor, supplied scorecard images, and saved-result support. Intermediate Carbine uses its distinct A=10/C=6/D=2/M=-10 scoring. Functional and mobile confirmation remain pending.
- 2026-09-02: Secondary Pistol source discrepancy: the header specifies 50 pistol + 10 rifle rounds and the target totals imply 50 pistol hits, while the seven written strings specify 48 pistol + 10 rifle rounds. The app follows the written strings (58 total) and surfaces this note; confirm the missing two pistol rounds with the source before QC completion.
- 2026-09-02: Replaced the provisional Carry Pistol setup diagram with an app-styled version of the supplied authoritative layout: two targets 5 yards apart, center firing markers at 5/7/10/25 yards, and the 15-yard lateral line. Mobile visual confirmation remains pending.
- 2026-09-02: Replaced the provisional Scrambler and Close Quarters Rifle setup diagrams with app-styled versions of the supplied authoritative layouts. The Scrambler preserves positions A/B/C/D, both sticks, its 10-meter movement box, 20-meter depth, and target spacing; Close Quarters Rifle preserves the four-target arrangement and 5/10/15/25/50-yard firing marks. Mobile visual confirmation remains pending.
- 2026-09-02: Replaced the provisional Secondary Pistol and Intermediate Carbine setup diagrams with app-styled versions of the supplied authoritative layouts. Secondary Pistol preserves its 4-yard target spacing, tuxedo center target, and 5/7/10/15/25-yard marks while omitting the cropped source artifact; Intermediate Carbine preserves the 50/100/200/300-yard depth array, barricade, firing line, and 5-yard start. Mobile visual confirmation remains pending.
- 2026-09-03: Simplified the T.REX ARMS 50-Round Pistol COF display by limiting its Scoring section to the A/C/D/M point breakdown and removing redundant round counts from all eight string headings. Type check passed; visual confirmation remains pending.
- 2026-09-03: Applied the same display cleanup to the T.REX ARMS 50-Round Carbine COF: its Scoring section now contains only the A/C/D/M point breakdown, and redundant round counts were removed from all seven string headings. Visual confirmation remains pending.
- 2026-09-03: Changed the home screen destination cards to a single vertical stack ordered Train, Resources, then History. Mobile and web visual confirmation remain pending.
- 2026-09-04: Reorganized the T.REX ARMS Carry Pistol Assessment detail flow. The upper Scoring card now contains only A/C/D/M/no-shoot values; Day/Night performance classifications now appear below Assessment totals; Easy and Hard course options appear beneath the classifications instead of above the strings. Type and visual confirmation remain pending.
- 2026-09-04: Removed the redundant setup blurb above the Carry Pistol Course of Fire & Loadout strings; the section now begins directly with String 1. Visual confirmation remains pending.
- 2026-09-04: Removed redundant parenthetical round counts from all seven Carry Pistol string headings; round counts remain visible in the adjacent loadouts. Visual confirmation remains pending.
- 2026-09-04: User approved the T.REX ARMS Carry Pistol Assessment after reviewing its revised scoring, classifications, course options, setup presentation, string headings, loadouts, and assessment workflow. Marked QC-complete.
- 2026-09-04: Revised the T.REX ARMS Close Quarters Rifle Assessment to match the approved Carry Pistol scoring structure. The upper Scoring card contains only zone/no-shoot values; Day/Night classifications now appear below Assessment totals, followed by Easy/Hard course options. Visual confirmation remains pending.
- 2026-09-04: Removed the redundant setup box from the Close Quarters Rifle Course of Fire & Loadout section and removed parenthetical round counts from all six string headings. Round counts remain visible in the adjacent rifle-magazine loadouts. Visual confirmation remains pending.
- 2026-09-04: User approved the T.REX ARMS Close Quarters Rifle Assessment after reviewing its setup, scoring hierarchy, performance classifications, course options, string headings, loadouts, and assessment workflow. Marked QC-complete.
- 2026-09-04: Revised the T.REX ARMS Scrambler Assessment to follow the approved T.REX presentation. Removed the redundant setup box, limited the upper Scoring card to A/C/D/M values, and removed parenthetical round counts from both string headings while retaining loadout counts. The source provides no performance classifications or Easy/Hard modes, so no such sections were added. Visual confirmation remains pending.
- 2026-09-04: User approved the T.REX ARMS Scrambler Assessment after reviewing its setup, scoring, string headings, loadouts, and assessment workflow. Marked QC-complete.
- 2026-09-04: Applied the established T.REX presentation to the Secondary Pistol Assessment without resolving its source ambiguity. Removed the redundant setup box, limited upper Scoring to A/C/D/M/no-shoot values, removed round counts from all seven string headings, and moved Day/Night classifications plus Easy/Hard options below Assessment totals. The unresolved 58-versus-60-round source discrepancy remains visible in the description and the assessment remains blocked from QC completion.
- 2026-09-04: User approved the current T.REX ARMS Secondary Pistol Assessment using the seven written strings totaling 58 rounds. The source-discrepancy note remains for provenance, but it no longer blocks QC. Marked QC-complete.
- 2026-09-04: Applied the established T.REX presentation to the Intermediate Carbine Assessment. Removed the redundant setup box, limited upper Scoring to its distinct A=10/C=6/D=2/M=-10 values, removed round counts from all five string headings, and moved Day/Night classifications plus Easy/Hard options below Assessment totals. Barricade and firing-line requirements remain in the description. Visual confirmation remains pending.
- 2026-09-04: User approved the revised T.REX ARMS Intermediate Carbine Assessment. Marked QC-complete.
- 2026-09-04: Added an app-styled setup diagram for the Xray Alpha CQB Assessment showing its two IPSC targets and 7/10/20/40-meter firing lines, with the advancing strings identified. Mobile and web visual confirmation remain pending.
- 2026-09-04: Replaced the provisional code-drawn Xray Alpha CQB setup with a dedicated raster diagram edited from the approved T.REX Close Quarters Rifle setup artwork. It retains that diagram’s dark range aesthetic while showing only two centered IPSC targets and the required 7/10/20/40-meter firing markers. Visual confirmation remains pending.
- 2026-09-04: Refined the Xray Alpha CQB setup diagram to use approximately proportional downrange spacing: 7m and 10m are close together, 20m is farther back, and the 20m-to-40m interval is roughly twice the 10m-to-20m interval. Visual confirmation remains pending.
- 2026-09-04: User approved the proportional Xray Alpha CQB setup diagram. The graphic is finalized and connected to the assessment; remaining assessment QC is still pending.
- 2026-09-04: Reformatted the Xray Alpha CQB Scoring section into labeled Target Totals, Point Values, and Assessment Standard groups. All original scoring information is retained; visual confirmation remains pending.
- 2026-09-04: Removed the redundant Range Setup card from the Xray Alpha CQB Course of Fire & Loadout section and removed total-round sentences from all six string instructions. Round counts remain visible in the adjacent loadouts. Visual confirmation remains pending.
- 2026-09-04: Recolored the loaded and empty pistol-magazine artwork from light silver to dark graphite gray so it aligns with the rifle-magazine palette. The Glock-style silhouette, witness markings, app-surface background, and orange loaded-round cue remain intact. Web and mobile now use the same versioned assets; visual confirmation remains pending.
- 2026-09-04: User approved the revised Xray Alpha CQB Assessment, including its proportional T.REX-style setup graphic, reformatted scoring information, streamlined course/loadout strings, and graphite pistol-magazine artwork. Marked QC-complete.
- 2026-09-04: Replaced category-based icons on all assessment cards with a consistent clipboard/checklist icon. Drills, standards, and skill builders retain their existing category icons. Visual confirmation remains pending.
- 2026-09-04: User confirmed the T.REX ARMS 50-Round Pistol COF and T.REX ARMS 50-Round Carbine COF look good. Both are now marked fully QC-complete.
- 2026-09-04: Began Hold-Off Transition QC. Corrected the app from an inferred 10-round, two-string course to the source-defined 5-round run: 2 rifle rounds into one triangle, transition, then 3 pistol rounds into the corresponding box within a 4-second par. Clarified that the source does not specify target distance, retained the 6-foot ground aim start, updated the mixed-firearm loadout, and added a dedicated T.REX-style setup graphic showing both printable target pairs. User review remains pending; the item is in review and is not QC-complete.
- 2026-09-05: Added Train → Cold Starts as a dedicated collection and moved IBX Tactical Cold Start, T1C Cold Start, P1T Pistol Cold Standard V2, and P1T Pistol Cold Standard into it. The entries are no longer duplicated under Drills or Standards, and their QC status remains pending.
- 2026-09-05: Reformatted the IBX Tactical Cold Start course of fire into five numbered actions, paired the course with its compact three-magazine loadout, and moved the Expert/Advanced/Novice/Beginner time bands into a separate Scoring card above the course. Source requirements are unchanged; full QC remains pending.
- 2026-09-05: User approved the revised IBX Tactical Cold Start, including its numbered course of fire, separated performance standards, and compact three-magazine loadout. Marked QC-complete.
- 2026-09-05: Reordered the Cold Starts list so P1T Pistol Cold Standard V2 appears directly below the original P1T Pistol Cold Standard. Replaced category-specific icons on all Cold Start entry cards with a consistent outlined cube icon representing an ice cube.
- 2026-09-05: Reformatted the original P1T Pistol Cold Standard using the established Cold Start presentation: five numbered course actions paired with its two-magazine loadout, a prominent 3-yard movement limit inside the course card, and a separate Scoring card for the Expert and Pass time standards. Source requirements are unchanged; full QC remains pending.
- 2026-09-05: User approved the revised original P1T Pistol Cold Standard, including its numbered course, movement limit, separated scoring standards, and paired magazine loadout. Marked QC-complete.
- 2026-09-05: Began P1T Pistol Cold Standard V2 QC. Reformatted its source-defined sequence into four numbered actions, retained the high-thoracic start and backward/stop/reload/forward movement order, paired the instructions with an inserted 6-round magazine and source-specified full reload magazine, and separated the Expert and Pass time standards into a Scoring card. User review remains pending; the item is in review and is not QC-complete.
- 2026-09-05: User approved the revised P1T Pistol Cold Standard V2 and directed QC to continue to T1C Cold Start. Marked P1T V2 QC-complete.
- 2026-09-05: Began T1C Cold Start QC. Reformatted its source-defined sequence into four numbered actions, retained the concealment draw, two upper-box shots, moving slide-lock reload and six-round logo engagement, and designated left-/right-hand triangle shots. Paired the course with the exact 2-round inserted and 8-round reload magazines, and separated the sole published Expert standard into a Scoring card without inventing additional tiers. User review remains pending; the item is in review and is not QC-complete.
- 2026-09-05: User approved the revised T1C Cold Start, including its numbered course, hand-specific final shots, separated Expert standard, and paired magazine loadout. Marked QC-complete.
- 2026-09-05: Removed the outlined cube override from Cold Start entry cards at the user's request. Individual entries again use their normal category icons; the Cold Starts collection card on the Train page retains its snowflake.
- 2026-09-05: Removed the leading icon tiles from list entries inside Cold Starts and Assessments. The drill rows and their navigation remain intact; collection cards on the Train page retain their snowflake and clipboard icons.
- 2026-09-05: Relabeled 7-7-14 Drill as Manzano Tactical 7-7-14 Drill. Its stable drill ID and linked source resource remain unchanged.
- 2026-09-05: Began Manzano Tactical 7-7-14 Drill QC. Reformatted its course into five numbered actions paired with the magazine loadout and separated the less-than-7-second performance standard into a Scoring card. Corrected the loadout from an inferred 10-round first magazine to the source-defined 9-round inserted magazine plus 1 chambered round, with at least 4 rounds in the reload magazine. User review remains pending; the item is in review and is not QC-complete.
- 2026-09-05: At the user's direction, simplified the Manzano Tactical 7-7-14 loadout display to Magazine 1: 10 rounds and Magazine 2: 4 rounds. The chambered round is treated as implied and the explanatory loadout note was removed. QC remains in review.
- 2026-09-05: Manzano Tactical 7-7-14 remains in review while the user adds page 2 to the reference PDF. Do not mark it QC-complete until the updated source is available and explicitly approved.
- 2026-09-05: At the user's request, removed Hold-Off Transition from the drill catalog and deferred its QC. Its Xray Alpha PDF remains available in Resources. No subsequent QC item was started.
- 2026-09-05: Began Monsoon Tactical Mongolian Drill QC at the user's direction while Manzano Tactical 7-7-14 remains pending its updated reference. Renamed the drill, reformatted its course into four numbered actions paired with the course loadout, and separated the concealment and OWB passing standards into a Scoring card. Source review corrected the start from low ready to the draw, the reload from slide lock to a speed reload, and the course/loadout from 10 rounds (5 + 5) to 15 rounds (5 + 10). User review remains pending; the item is in review and is not QC-complete.
- 2026-09-23: Began AP Standards QC at the user's direction. Rebuilt the page around the approved assessment presentation: source-defined two-target setup graphic, concise scoring and penalty hierarchy, numbered course instructions paired with each 6+6 magazine loadout, and an inline two-string hit-factor scorecard. The calculator now evaluates the published 6.0 HF pass threshold and treats any entered miss as an automatic failure. AP Standards remains in review and is not QC-complete.
- 2026-09-27: Began The Roscoe Rattle (CM 13-04) classifier QC using the official three-page USPSA stage document. Replaced the generic classifier copy with the source-defined 18-round, 90-point Virginia Count briefing, two string-specific loadouts, handgun and PCC start positions, setup dimensions, target/no-shoot arrangement, and a dedicated setup diagram built from the approved shared T.REX USPSA target asset. Roscoe Rattle remains in review and is not QC-complete.
- 2026-09-23: AP Standards remains in review because the user cannot currently open the LAN preview on their phone. At the user's direction, began J3 Tactical Pistol Standards as the next USPSA-style standard. Expanded all six source stages into numbered instructions with stage-specific loadouts, added a T.REX-style setup graphic, organized source par times, course rules, and equipment adjustments into the approved scoring hierarchy, and added an inline adjusted-time worksheet that evaluates every stage against its published par. J3 remains in review and is not QC-complete.
- 2026-10-03: Began Norstar Tier 1 Challenge QC from its one-page source PDF. Rebuilt the page around the approved standard pattern: new setup graphic (A6 head and A4 body cards with proportional 3/5/7/25-meter firing markers; the source gives no target arrangement, so none was invented), labeled Scoring card with the five par times and Tier 2/Tier 3 additions, equipment and start-position rules, and five numbered sets paired with loadouts. Added an inline par-time scorecard with a Tier 1/2/3 selector that adds 0.2s or 0.5s to each par, requires a raw time for every set, and passes only if all five sets are within par. Landing distance changed from an incorrect 27 yards to Variable because the source uses meters. Source discrepancy to confirm: the source shows one 15-round magazine and one empty magazine for the whole course, while the per-set loadouts show only the rounds fired per set. Awaiting user review; not approved.
- 2026-10-03: Norstar Tier 1 Challenge revised at the user's direction: all "set" wording changed to "string", and the source-document button moved above Setup (Norstar only; other entries unchanged). Awaiting user review; not approved.
- 2026-10-03: App-wide layout change at the user's direction: on every drill, standard, assessment, cold start, and classifier page, the source-document button (or official USPSA briefing button / source line) now sits directly above Setup, below the stats. It was previously at the bottom of the page. No QC status changed; this is a layout change only.
- 2026-10-03: Began PMM Warm-Up QC from its one-page printable. Rebuilt it as seven numbered strings (draw/shoot 4; high ready/shoot 5; draw, 1 shot, reload, 2 shots; draw and 5 shots while moving to 3 yards; strong-hand-only 5 shots from 3 yards; weak-hand-only 3 shots from 3 yards; draw 3, slide-lock reload, transition to Box 2, 3 shots), each with its loadout, the printed 10-round and 15-round magazines for Strings 1–6, a labeled Scoring card with the printed Beginner/Advanced/Expert times, and a new setup graphic showing the circle and box targets with 7- and 3-yard lines. Open source questions: (1) the sheet says 33 rounds total but the seven written strings total 31 (4+5+3+5+5+3+6), and the app follows the written strings; (2) the 6/5/4-second standards do not say whether they apply per string or to the whole course; (3) the circle labeled 1 and Box 2 are the only targets shown, and the sheet does not say which strings use them; (4) the 'Holster / 1 / Reload' circle before String 7 is interpreted as holster and reload to prepare. Awaiting user review; not approved.
- 2026-10-03: User approved the revised Norstar Tier 1 Challenge, including its setup graphic, scoring card, five numbered strings with per-string loadouts, tier selector scorecard, and source button above Setup. Marked QC-complete. The per-string loadouts were retained over the source's single 15-round/empty magazine depiction.
- 2026-10-03: Bundled all 63 official USPSA classifier stage briefs (62 MB) for offline use at the user's direction; each classifier now opens its own local PDF from the source button instead of linking to uspsa.org. Began classifier QC with CM 03-09 On the Move: rebuilt from its three-page brief with the 16-round, 80-point Virginia Count scoring, best-4-hits-per-target rule, handgun and PCC start positions, two 8-round strings with loadouts, setup notes, and a new setup graphic showing the shooting area, vision barriers, and the 30/18/10-foot dimensions using the shared T.REX target asset. The brief gives no magazine capacity, so loadouts show only the 8 rounds per string. Awaiting user review; not approved.
- 2026-10-03: CM 03-09 On the Move: per the user, the crossed target between T2 and T3 is a no-shoot. Redrew the setup graphic with a dimmed, crossed no-shoot between T2 and T3 and updated the setup note. Awaiting user review; not approved.
- 2026-10-03: CM 03-09 On the Move: at the user's question, added the vision barrier measurements to the setup graphic itself (8 ft × 8 ft labels and the brief's 4.75 ft far-end and 3.75 ft near-end distances from the center line). They had been left only in the caption because the first draft's labels overlapped the T1/T4 stands. Awaiting user review; not approved.
- 2026-10-03: CM 03-09 On the Move: corrected the setup graphic after the user questioned the vision barrier. Barriers are now solid 8-by-8-foot walls running from the 18-foot line to the 10-foot line, and T1 and T4 stand on the 10-foot line just outside each barrier's far end, matching the brief (previously T1/T4 were drawn too far back and the barriers as thin lines). The caption no longer says the targets are behind the barriers. Awaiting user review; not approved.
- 2026-10-04: CM 03-09 On the Move: redrew the setup graphic to follow the official USPSA diagram closely at the user's request: the same oblique layout with slanted center line and dimension arrows, overlapping T2/no-shoot/T3 on the 0 line, T1 and T4 on the 10-foot line beside the barriers, tapered vision-barrier panels, all dimensions (30, 18, 10, 4.75, 3.75, 8, and 4 ft), and the slanted shooting area with XX marks, in the app's dark/amber style with the shared T.REX target asset. Awaiting user review; not approved.
- 2026-10-04: CM 03-09 On the Move: moved the no-shoot X onto the target silhouette in the setup graphic (it had been drawn over the stand). Awaiting user review; not approved.
- 2026-10-04: CM 03-09 On the Move: added an interactive stage scorecard in place of the generic Log a result form. Each string has a raw time and A/C/D/M/PEN boxes (A=5, C=3, D=1, M=-10, PEN=-10 each for procedural, no-shoot, and extra-shot penalties); stage totals show time, points out of 80, and hit factor, with String-by-string or End-of-course entry. Added a USPSA classification feature (new `src/classification.ts`): choose a division, enter that stage's High Hit Factor, and the app shows percent of HHF and the class (GM 95%+, M 85%, A 75%, B 60%, C 40%, D below 40%); the class is added to the saved result's notes, and the division and HHF are remembered. HHFs are not preloaded because the stage briefs do not contain them and the official HHF tables could not be reached from this environment; they must be entered from uspsa.org/classifiers. The scorecard and class card are written to be reused for the other classifiers. Awaiting user review; not approved.
- 2026-10-04: Classification: preloaded High Hit Factors from the user-supplied USPSA Classifier Committee document ("Recommended High Hit Factors and Classification System Updates", 2025-03-23, Appendix B) into `src/data/classifierHhf.ts`: 54 classifiers across the 8 divisions (Open, Limited, Carry Optics, Limited Optics, Single Stack, Production, Revolver, PCC). The 03-09 values were checked against the PDF. Limited-10 has no values in the source, and the nine 25-series classifiers postdate it, so those stages show no preloaded HHF and ask for one. The values are the committee's 2025 recommendations, the committee plans semi-annual recalculation, and the app lets the shooter override any HHF and reset to the preloaded value. The class cutoffs (GM 95, M 85, A 75, B 60, C 40, D below) are unchanged in the document. Awaiting user review; not approved.
- 2026-10-04: CM 03-09 On the Move, revised after the user's phone review: removed the first sentence of the setup caption; separated the handgun and PCC start positions with a blank line (also applied to The Roscoe Rattle, which uses the same wording); scoring boxes now show a faint 0 placeholder for C, D, M, and PEN instead of a typed zero, and tapping any scoring box selects its existing value so typing replaces it (this applies to every interactive scorecard); a PEN entry now counts as one of the string's rounds toward the 8-round total, so 6 A + 1 C + 1 PEN completes a string. Awaiting user review; not approved.
- 2026-10-04: CM 03-09 On the Move: cleaned up the setup graphic after phone review. The shooting area is now a plain box with XX marks inside and its 8 ft and 4 ft dimensions moved outside it; the 30 ft and 18 ft labels sit beside their guide lines instead of on them; the vision barrier labels moved below the barriers so the 18 ft guide no longer crosses them. Awaiting user review; not approved.
- 2026-10-04: Renamed the app's display name from Shooting Progress to Chuting Depot at the user's request (app name, photo-permission text, README title, and the web page title). Internal identifiers (package name, slug, bundle IDs, and saved-data storage keys) were intentionally left unchanged so installed copies keep their saved history.
- 2026-10-04: User approved CM 03-09 On the Move, including its setup graphic, scoring and start-position presentation, interactive per-string scorecard, and USPSA class (D–GM) feature with preloaded 2025 recommended HHFs. Marked QC-complete.
- 2026-10-04: Made tap-to-type uniform across the whole app at the user's request. Both input components (the scorecard boxes and the general form boxes used by Log a result and Create drill) now select an existing value on tap so typing replaces it, using one shared helper in `src/components/Ui.tsx`. Zero defaults are no longer typed: C, D, M, penalty, and other zero-valued boxes start empty with a faint 0 placeholder, and Log a result no longer prefills a 0 for drills with no round count. Multi-line boxes (notes, descriptions) are unchanged.
- 2026-10-04: Began CM 25-02 Look at Me I Am the Captain Now from its four-page brief. Rebuilt it as a one-string, 10-round, 50-point Comstock stage with five USPSA targets (best 2 hits per target score), handgun and PCC start positions, make-ready note, setup notes (T4 right-of-A hard cover, T2 aimed at the front left corner, 15 by 42 ft footprint), and a setup graphic traced from the brief's perspective build diagram with its printed dimensions (30', 12', 8', 8', 4', 4', 8', 4', 3', 3', 4', 1', 1', 3'). Generalized the classifier scorecard for Comstock: no fixed round count, so the entries are the 10 scored hits (count a missing hit as M), a penalty does not take the place of a scored hit (unlike Virginia Count), and the single string hides the string-by-string/end-of-course choice. Class (D–GM) works but there is no preloaded HHF because 25-series stages postdate the supplied document, so the HHF must be entered. The brief gives no magazine capacity, so the loadout shows the 10 scored hits. Some small labels in the diagram (the 3'/4'/3'/1' marks around T2 and T3) are copied by position and their exact meaning is not stated in the brief. Awaiting user review; not approved.
- 2026-10-04: CM 25-02: redrew the setup graphic as a clean top-down plan after the user found the perspective version sloppy. Positions were solved from the brief's floor outline (4 ft leg, 12 ft arm) and cross-checked against the printed dimensions (long wall at the leg's right edge from 4 to 20 ft; T2's 4-ft wall at 20 ft with posts 3 ft from the long wall; T2 and T3 at 24 ft; T4 and T5 beside the wall end). Each dimension now spans exactly the two things it measures: 4' / 3' (T2 wall width and its gap to the long wall), 8' / 4' (shooting area to T2's wall, then back to T2), 3' / 1' (T2 to the reference line, then to T3), 1' / 3' (long wall to T4's near edge and to the T4/T5 boundary), plus the shooting-area, long-wall (4', 8', 8'), and 30' dimensions. The 30 ft gap to T1 is shortened with a break mark. T4's hard cover now follows the target silhouette over the right of the A-zone instead of a floating box. Interpretations to confirm against the PDF: T4/T5 are drawn adjacent, and the 3' near T4 is read as wall to the T4/T5 boundary. Awaiting user review; not approved.
- 2026-10-04: CM 25-02 setup graphic revised after the user's questions: the 30' line to T1 is now a solid, to-scale dimension (the shortened, dashed, broken version was confusing); T2's aim direction is a dotted line with an arrowhead at the front left corner and a legend key; the 3' and 1' measurements below T2 and T3 are anchored with dashed witness lines at T2's center, the line of the T2 wall's right post, and T3's near leg. Awaiting user review; not approved.
- 2026-10-04: CM 25-02 setup graphic: at the user's request that it explain itself without the brief, moved the crowded target-area measurements into an enlarged "Target area" panel under the overview. Each measurement has a numbered tag and a plain-language key beneath the drawing (1 T2 wall width; 2 gap from the T2 wall to the long wall; 3 how far T2 stands behind its wall; 4 T2's center to the dashed line that continues from the T2 wall's right end; 5 that line to T3's near leg; 6 long wall to T4's near leg; 7 long wall to where T4 and T5 meet), with dashed witness lines showing where each measurement starts and ends. Objects are labeled (4-ft wall, long wall: two 8-ft walls), and the overview marks the enlarged area. Measurements 4 through 7 are the interpretation of the brief's unlabeled 3', 1', 1', and 3' marks. Awaiting user review; not approved.
- 2026-10-04: CM 25-02: T4's hard cover is now solid black and extends through the shaded outer D-zone ring (which still scores as D in the app's target art), from just right of the A-zone to the target's outer edge and from the shoulders down; previously it was brown and covered only the lighter face. The head box stays uncovered. Awaiting user review; not approved.
- 2026-10-05: CM 25-02: refined T4's hard cover again after review. Measured the target art's body outline, then reshaped the black cover to follow it: it starts just right of the A-zone, covers the shaded D-zone ring from the shoulders down, keeps the target's chamfered lower-right corner, and no longer runs into the stand legs (the previous version squared off the corner over the top of the leg). A thin light edge makes it read as a board in front of the target. Awaiting user review; not approved.
- 2026-10-05: CM 25-02: T4 hard cover cleanup after review: removed the gray outline, and squared off the top ("shoulder") so the black cover runs flush with the ring's top edge instead of leaving a thin sliver of ring above it; the head box border and the ears stay untouched. Awaiting user review; not approved.
- 2026-10-05: CM 25-02: removed the "Score your run" box above the scorecard (single-string stages no longer show a scoring-mode box at all; multi-string classifiers such as 03-09 keep their string-by-string / end-of-course choice), and rewrote the setup caption, which wrongly mentioned shortened labels: it now says the target icons are enlarged for readability and the lower panel magnifies the boxed area. Awaiting user review; not approved.
- 2026-10-05: CM 25-02: removed the descriptive caption under the setup graphic; only the standard "Not to scale" safety line remains. Awaiting user review; not approved.
- 2026-10-05: User approved CM 25-02 Look at Me I Am the Captain Now, including its one-string Comstock scorecard, class (D–GM) entry with a manually entered HHF, top-down setup graphic with the enlarged numbered target-area view, and the T4 hard cover. Marked QC-complete.
