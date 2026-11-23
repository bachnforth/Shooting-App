# Dotted aim-line cleanup

Started 2026-11-22. Per user (18-09): drawings no longer use dotted aim lines to show where a turned target points. Where each turned
target stands and which way it faces goes in the stage's setup notes, one bullet per target or target pair; the drawing keeps only
what it must show. Each stage is shown to the user one at a time (current and proposed side by side); a change to an approved stage is
presentation only and is also logged in `QC_TRACKER.md`.

Status key: `[ ]` not yet shown, `[~]` shown, awaiting the user's decision, `[c]` change in progress, `[x]` changed and approved,
`[-]` keep as is (user's decision).

## Stages with dotted aim lines
- [x] 25-01 Return to Monke (dotted lines kept; captions trimmed, T2 arrows and a top-down inset added)
- [x] 25-02 Look at Me I Am the Captain Now (dotted line kept; captions trimmed)
- [x] 25-05 It's All Porta the Plan (dotted lines kept; captions trimmed)
- [x] 25-06 They All Count (dotted line kept; captions trimmed; T1/T2 stack canted)
- [x] 25-07 Absolute Cinema (dotted lines kept; captions trimmed, barrel note moved to the setup notes)
- [x] 25-08 We Lost Hero or Zero (dotted line kept; captions trimmed, leg dots removed, T3 with straight legs and turned)
- [x] 25-09 Descent Into Madness (dotted lines kept; leg dots removed, captions in the usual form)

## Already done
- [x] 18-09 I Miss That Kind of Clarity (2026-11-22, during the mirrored-stage review)

## Log
- 2026-11-22: Checklist started. 25-01 proposed (not yet in the app): dotted lines and their caption removed from the top panel; setup notes to add where T1, T3 and T9 face.
- 2026-11-22: 25-01 kept as is (user: the dotted lines are useful on this stage). Generator restored; it reproduces the app image exactly.
- 2026-11-22: 25-01 caption cleanup per user (dotted lines kept): proposed removing "Hard covers: ..." (already in the setup notes), "The shooting area and the left side are enlarged below.", "The left side is enlarged below." and "T2 stands behind the wall; T1 is in front of it."; empty bands trimmed. Not yet in the app.
- 2026-11-22: 25-01 caption cleanup approved by the user and put in the app. Per user, every "... enlarged below" caption removed app-wide (13-05, 18-03, 18-05 x2, 18-07, 18-08, 19-01, 19-02, 19-04, 25-01 x2, 25-02, 25-03, 25-05 x2, 25-06, 25-07); each generator was first checked to reproduce its approved image exactly, and after the edit only the edited caption's panel changed (empty caption band trimmed, so later panels move up). Next: decide how to handle the remaining dotted-line stages.
- 2026-11-22: 25-01 T2 orientation: option 1 (a dotted line for T2) tried and dropped (the far-left wall hides it). Option 2 proposed (not yet in the app): a 'Left side, from above' plan panel with T1-T4 as plates and arrows showing which way each faces; the 'T2 faces this way' arrow and its caption removed from the left-side close-up.
- 2026-11-22: 25-01 per user: instead of a fourth panel, a small boxed 'T1 and T2, from above' inset in the main drawing's empty top-right corner (far-left wall, T1 and T2 as plates with arrows showing their facing); the 'T2 faces this way' arrow and caption removed from the left-side close-up. Not yet in the app.
- 2026-11-22: 25-01: the 'T1 and T2, from above' inset approved in the bottom-left corner of the main drawing (the panel grew 120 px to fit it) and put in the app; the 'T2 faces this way' arrow and caption removed from the left-side close-up. 25-01 stays kept with its dotted lines.
- 2026-11-22: 25-01 per user: the T1/T2 inset moved from the main drawing to the empty top-right corner of the 'Left side, enlarged' panel (main drawing back to its earlier size). Setup notes checked: no change needed. Hard-cover captions removed from 25-06, 25-07 and 25-09 (facts moved into their setup notes where missing).
- 2026-11-22: 25-01 per user: the 'T2 faces this way' arrow restored in the left-side close-up, alongside the top-down inset.
- 2026-11-22: 25-01 per user: the T2 arrow also added to the whole-stage drawing, from T2's head across the range.
- 2026-11-22: 25-01 per user: the 'T2 faces this way' label removed (the arrow stays). 25-01 done: dotted lines kept, T2 arrows in both views, top-down T1/T2 inset in the left-side close-up.
- 2026-11-22: 25-02 shown. Proposed (not yet in the app): dotted line kept; captions reduced to "Dotted line shows where T2 points." (the old "T1 is 30 ft past that corner" and the vision-barrier caption repeat the drawing); "8 ft wide" / "8 ft deep" shortened to "8 ft".
- 2026-11-23: 25-02 approved by the user and put in the app. 25-05 shown.
- 2026-11-23: 25-05 proposed (not yet in the app): dotted lines kept; "T2 and T3 each have a no-shoot." and "T2 and T3 stand behind the back wall." removed (the drawing shows both); "P1 and P4 are mini-poppers." kept.
- 2026-11-23: 25-05 approved by the user and put in the app. 25-06 shown.
- 2026-11-23: 25-06 proposed (not yet in the app): dotted line kept, caption reworded to "Dotted line shows where the T1/T2 stack points."; the close-up's cross-reference caption removed; "Shooting area" labels moved fully inside the area in both views (they crossed the left wall's edge).
- 2026-11-23: 25-06 per user: the T1/T2 stack now uses the canted art facing the shooting area (new `make_cant_sprite('stack')` in scene.py: the upper target and its inverted no-shoot mapped onto the canted lower target), placed by the right end of its base 2 ft from the wall. Not yet in the app.
- 2026-11-23: 25-06 approved by the user and put in the app. Next: 25-07.
- 2026-11-23: 25-07 approved by the user and put in the app: caption "Dotted lines show where T3, T4 and T5 point."; the barrel caption moved into the setup notes ("The barrel stack only has to block the view of T3 from where T4 and T5 are shot."), empty band trimmed. Next: 25-08.
- 2026-11-23: 25-08 approved by the user and put in the app: caption "Dotted line shows where T3 points."; stand-leg dots removed (close-up caption "Spacings run from the wall to each target's nearer stand leg."); T3's feet removed, legs straight, crossbar level with T1's and T2's, right leg further down range; T5's height and "T1's and T2's stands touch." moved into the setup notes. Next: 25-03 (remove its leg dots), then 25-09.
- 2026-11-23: 25-03 (no dotted aim lines; leg dots only) approved by the user and put in the app: the four close-up dots and T5's leg dot removed, caption "Spacings run from the wall to each target's nearer stand leg.". Next: 25-09.
- 2026-11-23: 25-09 approved by the user and put in the app: dotted lines kept; leg dots removed; captions "Dotted lines show where T1, T2, T3 and T4 point." and "Distances run to each target's left stand leg."; "Shoot from inside Box A." dropped. Checklist done. Next, per user: every aim line ends with an arrowhead.
