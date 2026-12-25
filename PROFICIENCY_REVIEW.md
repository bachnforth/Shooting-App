# Measuring proficiency and coaching: review, 2026-12-16

The user asked for this after a Table Start: Empty Gun session showed grip and trigger advice: "This feedback is not really
applicable outside of skills like trigger control at speed, practical accuracy, etc. the focus of this drill is quickly loading a
gun from the table and firing. Please do another sweep across the app to make sure the coaching being given is applicable to the
skill being trained. reference the book and become a subject matter expert. Then navigate each section of the app and identify ways
to improve the current methods of measuring proficiency (inputs by the user), as well as feedback/coaching."

Part 1 is what was fixed (live v554). Part 2 lists the proposals. Each waits for the user's yes; its heading says when it is built and approved. "Book"
means *Practical Shooting Training* (Stoeger & Park); page numbers are the book's. Where a line says **ours**, the book does not say it.

## Part 1. Fixed: coaching that did not fit the skill

1. **Grip and trigger advice only on the marksmanship drills.** These are the only drills whose pages read hits for grip and trigger
   faults: Group Shooting, Trigger Control at Speed, Practical Accuracy, Doubles and Single-handed Shooting (pp. 82, 88, 92, 95, 144,
   148, 150, 157). **Ours:** the four one-target drills in the standards table also keep the reading (Pairs on One Target, 4 Aces,
   Bill Drill, Bill / Reload / Bill). It is gone from every other entry: the "Your hits" rows, "Away from your aim point", the Sight
   Tracking suggestion, the fundamentals line and the "View hit pattern trends" tile on the Hit patterns card, and the range-day hit
   trend. The hit picture and the Hit patterns table stay, because the user wants the single target ("it consolidates trends so that
   they are easy to visualize").
2. **The transition Skills read their hits in their own words.**
   - Wide Transitions, hits trending to one side. Book, p. 166: "Hits patterning in the direction of the transition are often caused
     by 'overdriving' the gun ... start applying the brakes during the wide transition before you get the gun to the target." It
     used to get the general relaxed-shoulders line.
   - Designated Target. Book, p. 182: "You may have drag on/drag off issues. You might have difficulty locating the center of the
     target visually ... You may have issues over confirming or under confirming sight pictures." Each reading now uses that drill's
     own mistakes. **Ours:** high or low hits read as not finding the center.
   - Rhythm Drill. Its three targets stand at the same height (p. 221), so "Missed the vertical change" was wrong. Confirming is "not
     allowed" (p. 222), so the over- and under-confirmed advice was wrong too. Now:
     - hits pulled to the side read as drag on / drag off: "mentally leave a target before you are done shooting it, or ... be too
       slow getting the gun to the next target" (p. 222)
     - a target's hits clustered off its middle read as the wrong spot: "Hits clustered outside of the A-zone is indicative of
       looking at the wrong spot on the target" (p. 222)
     - scattered hits read as past your breaking point (**ours**, from p. 221: "Eventually you will be unable to hold things
       together at the rhythm you are shooting. Back off just a little bit")
     - all A hits read as not at your breaking point yet: keep speeding up, then widen the targets (pp. 221-222)
   - Target Transitions is unchanged. The general lines came from its own pages.

## Part 2. Proposals

They are ordered by how much they would add. Each one names the build it copies.

### 1. Shot times from your timer (timed entries) — BUILT 2026-12-16 (user: "Start with 1"), APPROVED 2026-12-17
- **Now:** one total time per run or rep. Doubles asks for its slowest split and the Rhythm Drill for its rhythm.
- **Book:** the corrections are read off the timer, shot by shot:
  - Accelerator, p. 106: "you should look at draw and reload times. Drawing around 1.2 seconds and reloading around 1.5 seconds ...
    If you are seeing transition times between the targets longer than .5 seconds this is a likely cause" (eyes slow to leave the
    target).
  - MXAD, p. 114: the picture is a timer readout with one .43 split among .15 to .18 splits, and the correction is "Relax your firing
    hand ... over tension will induce trigger freeze."
  - Practical Accuracy, p. 151: splits of about .3 to .6. Faster means shooting to a rhythm without seeing; slower means
    over-confirming.
- **Proposal:** an optional "Shot times" box beside the time. You type the times your timer lists (for example "1.32 .21 .19 .48 .22";
  a running total works too). The app uses the course of fire to split them into the first shot, the splits, the transitions and the
  reload, and shows those on the Results page. It coaches only where the drill's own page gives a number:
  - Accelerator: a transition over .5 s gives its "eyes leave late" correction; draw and reload are compared with your own usual.
  - MXAD: one split about twice the others gives its trigger-freeze correction.
  - Practical Accuracy: an average split under .3 or over .6 gives its rhythm or over-confirming line.
  The total time alone still works.
- **Copies:** the time box on each rep and string (same field look), the Results page's stat row, and Your progress's "by session"
  lines.
- **Ours:** the box, reading the times by the course of fire, and "about twice the others".

### 2. First-shot time on the start tiles (Table Start: Loaded Gun, Table Start: Empty Gun, Seated Start, Box Start) — BUILT, APPROVED 2026-12-23
- **Now:** the total time and hits give a hit factor, plus the Watch for rows.
- **Book:** p. 225: "Become comfortable with non-standard scenarios ... off body start positions". The standards add time "for an
  unloaded start" (p. 79), so the start itself costs time, and that is what these tiles train.
- **Proposal:** show the first shot (from proposal 1's shot times, or one "First shot" box if 1 is not built) on the Results page and
  in Your progress, session by session. Loaded and Empty would also be compared: the difference is what loading from the table costs
  you. The hit factor stays the score.
- **Copies:** Unmounted Movement's per-rep time box, and the Rhythm Drill's "Fastest target split, by session" line.
- **Ours:** the loaded and empty comparison.

### 3. Measurement Drill: measure the muzzle rise from the taps (no new input) — BUILT, APPROVED 2026-12-22 (Return is a notes box)
- **Now:** Measure and Return reps are tapped (2 hits each) and Return has an optional time between shots. The Results page shows
  A hits.
- **Book:** p. 215: "Fire a second shot at the point the gun recoiled to without re-aiming ... The distance between the two shots is
  the information you are looking for. This will measure how much the muzzle rises and thus how much it should be returned." Then
  return the muzzle, "Start going slowly (1 or 2 seconds between shots)", and speed up. p. 216: "The main issue you will have as you
  learn to shoot faster and faster is battling your tendency to overcorrect or overcontrol that recoil."
- **Proposal:**
  - Measure reps: "Muzzle rise: about 2.5 in", from shot 1 to shot 2, averaged over the reps.
  - Return reps: how far shot 2 landed from shot 1, beside the time between shots. Shot 2 below shot 1 reads as overcorrecting
    (p. 216).
  - Your progress: the return distance as the time between shots comes down.
- **Copies:** the Results stat row (as Group), and the Hit patterns table.
- **Ours:** inches, and reading "below" as overcorrecting.
- **Changed 2026-12-22 (user):** the Return part has no tap hits, so its distance and the overcorrecting reading are gone; only the
  Measure muzzle rise is read, and Return is one notes box for observations and times. See the QC_TRACKER.md entries.

### 4. Confirmation Drill: time and accuracy per level side by side (no new input) — BUILT 2026-12-22, APPROVED 2026-12-23
- **Now:** Your progress lists reps and average time per level. The Results page gives one A-hit count and one average time.
- **Book:** pp. 125-127: ten reps per level, and "At the end of this test you should have a good sample of data that gives you an
  idea of the time and accuracy difference between different levels of confirmation."
- **Proposal:** one small table on the Results page and in Your progress, with columns Level, Reps, Avg time, A hits and Group: the
  comparison the page asks for, and nothing else.
- **Copies:** the Hit patterns table's look.

### 5. Standards scored pass or fail: which string keeps failing (no new input) — BUILT AND APPROVED 2026-12-24 (v580; P1T Elite v581)
- **Now:** Your progress counts whole-run passes in the last five runs.
- **Book:** p. 79: a pass is a clean run 9 times out of 10, and one attempt means little. Each string of a standard tests one
  thing (a draw, a reload, one hand), so the string that fails most names what to train.
- **Proposal:** add a "By string" line under the chart, for example "String 3 (reload): 2 of 5 passed". Range-day coaching would
  name that string instead of only "did not pass".
- **Copies:** the chart's "passes in the last five" figure, per string.
- **Built as:** a row per string under the run's own row in Your progress, one level at a time where the standard has levels, and the
  range day's review names the string, what went wrong and how often it passed. P1T Elite, whose saved passes read "Fail", is
  corrected with it: a row per stage, each run twice.
- **Ours:** counting string by string (p. 79 speaks of the book's own drills), and what each string trains.

### 6. Classifiers: cold runs apart from repeats (no new input) — BUILT, APPROVED 2026-12-24 (v579)
- **Now:** every run's percent on one chart.
- **Book:** Classifier Training repeats a classifier toward a percent of the national high hit factor (p. 133, Level 2; p. 321,
  Level 4, with "100% on a cold run" as a stretch goal).
- **Proposal:** the first run of each day counts as the cold run. A "Cold runs" row joins the chart's table (Latest, Best, Last 5
  avg), so the match-like run is not hidden among the repeats.
- **Copies:** the chart's table rows.
- **Ours:** taking the first run of a day as cold.

### 7. Movement Skills: fixed setups and the direction-of-travel reading (with their approvals) — Mounted Movement (v586), Hitting the Spot (v587), Shooting on the Move (v589) and Go / Stop (v592) BUILT and APPROVED 2026-12-24; Moving Targets BUILT (v593; in v595 its popper is counted, not asked, and the kind of mover is chosen), in review; two to go
- **Now:** Movement and Soft Stops ask an optional time per rep and show What to watch for, as the five built since 2026-12-24 did
  before.
- **Book:** every drill page's tracker records "Drill Time" and "Hit Factor". "Hits trend in the direction you are moving" means
  sight-focused instead of target-focused (pp. 186, 197-198). Widely scattered hits while moving mean you did not wait for the sight
  picture (p. 206).
- **Proposal:** as each comes up for approval, give it a fixed setup scored by hit factor, as Unmounted Movement was. Where its pages
  name a hit reading, add it in the drill's own words. The fixed setup tells the app which way you moved.
- **Copies:** Unmounted Movement (fixed setup, hit factor), and the transition readings' own-words rule (part 1, item 2).

### 8. Special Challenges tiles: the "erratic results" reading — BUILT, APPROVED 2026-12-23 (with shots dragged on and off the targets, at the user's request)
- **Book:** p. 225: "If you are getting erratic results, make sure you are not doing predictive shooting."
- **Proposal:** the line is already in Watch for, under "Shot predictively". When a tile's hits scatter with no pattern, show it as
  the reading of your hits instead, and take it out of Watch for, as the transition Skills now do.
- **Copies:** the transition readings (part 1, item 2).
- **Ours:** reading "erratic" as scattered.

### 9. Mock Stage Training: a note per run — BUILT 2026-12-24 (v582), TAKEN BACK the same day at the user's request (v584, APPROVED)
- **User, 2026-12-24:** "I think the information for mock stage training is useful, but I don't think saving data for this type of
  training is very useful, considering the setup would likely differ every time." Mock Stage Training now saves nothing: its page carries
  the advice (`QC_TRACKER.md`, 2026-12-24, v584). What the proposal corrected for every Skill stays. Do not propose the note again.
- **Book:** pp. 121-122: ask "What mistakes am I making repeatedly? What specific exercises should I do to mitigate these mistakes?"
  and "spot the big picture trends".
- **Proposal:** an optional note per run, with Your progress showing the latest notes. This is not mistake buttons, which were
  removed on 2026-12-15.
- **Copies:** Sight Tracking's note per rep and its "Latest notes".

## Left out on purpose (settled earlier)
- Par times, class goals and a live or dry choice on the book's drills.
- Pass or fail on Skills goals.
- Mistake buttons and the Clean / Not clean call on Skills.
- Group size measured on the main cluster only.
- An "On your aim point" row.
- Pooling earlier runs into one reading.
