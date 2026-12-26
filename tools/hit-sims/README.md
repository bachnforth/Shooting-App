# Hit-reading simulations

Made-up shooters (hit patterns drawn from *Practical Shooting Training*'s correction pictures and readings, BOOK_NOTES.md section 3) run
through the app's own hit-reading, scoring and coaching code, many times each, to see how often each reading is right and how often
it names something that is not there. Nothing to install: the scripts run with Bun (a program that runs TypeScript directly), which a
cloud session has.

    bun tools/hit-sims/run.ts marks,trans,move,trend,pooled

With `SIM_SCALE=5` in front, every check runs five times as many made-up sessions (about 20 minutes in place of 4).

- `marks`: the marksmanship drills read from the aim point (hitGroups.ts, hitGoals.ts, hitPatterns.ts).
- `trans`: the transition Skills and the Table Start tiles (transitionHits.ts).
- `move`: the movement Skills, Go / Stop included (movementHits.ts), and hit-factor points.
- `trend`: points, hit factor and class, personal bests, the range day's review and recommended training (coaching.ts), shot times,
  muzzle rise.
- `pooled`: scorecards that put every target's taps on one picture.

Each line is PASS, DOUBT (works, but something to look at; the note says what) or FAIL. The rates move by a point or two between
versions of the code because the made-up hits come from a fixed seed. The screens themselves (React components, such as the
scorecard's arithmetic) are not run here: use tools/phone-checks for those.
