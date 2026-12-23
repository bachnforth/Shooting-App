# Polish review (started 2026-12-23, live copy v570, 121 approved, 20 in review)

The user's goal: the app should feel like one person designed it (the same wording, buttons and graphics everywhere), and a
shooter at the range should record what matters in as few taps as possible. Three parts, in order: 1. house rules and uniformity;
2. the book and what we measure (45 entries); 3. classifiers, standards, assessments and the other drills (96 entries). Findings
of one part are finished before the next part starts. **Nothing in the app is changed during a review.**

Status key: `[ ]` open, `[~]` shown, awaiting the user, `[x]` done, `[-]` keep as is (the user's call, with their words).

**Where things stand:** Part 1 review in progress.

# Part 1: house rules and uniformity

## 0. The rules file (`.claude/skills/chuting-depot-qc/SKILL.md`)

- Repaired 2026-12-23: the three rules cut in half (a list row's distance, S14; the Scoring card's order, S15; "Your progress",
  S17). Lines moved back together, checked against the file's versions of 2026-12-12; no word changed.

## Working notes (raw, confirmed on screen 2026-12-23; sorted into numbered findings at the end of the part)

Wrong or misleading results
- History, Personal bests and Your progress disagree with the Results page on 3 of the 46 scored drills, standards and assessments
  (a run with misses scored on every one and read back): P1T Elite passed 6 of 8 runs = PASS, History "Fail"; Xray Alpha CQB one miss
  = 235, History 225; Bill Drill Run Down two misses = 80, History 60. The saved record is right; the reading is wrong
  (`src/analytics.ts` `netPoints` takes 10 off per miss, `sessionMetric` wants every run passed).
- A failed run can be the "Best": Three Sevens 5.40 s with 2 misses (FAIL) shows as Personal best with a green arrow over a clean
  6.80 s. Same on Manzano 7-7-14 and Mongolian (misses fail), and BAER, IBX Cold Start, P1T Cold, V2, T1C (misses only noted).
- Personal bests and the trend arrows mix distances (Bill Drill 3 yd against 15 yd) and divisions; Your progress and the
  Classifiers list keep them apart.
- J3 never passed: list row trophy "Best Fail".
Scoring pages
- Results cannot be saved but does not say which string is wrong ("Enter a raw time for every string.", "Enter the required number
  of scored shots for every string."); string pages let you go on. One-string entries say "every string" too. "must total 1 rounds."
- Finish does nothing before the first rep though it looks ready. Back on Skills Results opens a new empty rep; on scorecards the
  last string. Saving an edit from History returns to History (time drills) or to the entry's page (all others).
- History details: the standard's Pass / Fail is written for some (Gateway, Velox, Billy, Three Sevens) and not for others (AP
  Standards FAIL, Xray CQB, Bill Drill Run Down, PSTG K, IBX level). "Expert (raw 2.10 s)" where nothing is added to the time.
  P1T: "3/8 stages passed" (it has 4 stages, 8 runs).
Range plans
- One unnamed plan has three names: "Untitled plan", "Range plan", "Range day". "Its Skills are listed first." shows with focus
  None. Add entries has its own search box, row look, no count and no "No entries match."
