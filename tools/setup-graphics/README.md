# Setup graphic generators

Python scripts (Pillow) that draw the classifier setup graphics in `assets/ui/`. Run them from the repository root, for example
`python3 tools/setup-graphics/g2503_let_him_cook.py`, after `pip install pillow numpy`.

- `angled.py`: reusable angled views drawn from the same feet-based layout as the plan view. Use `render_oblique` (parallel projection: true-size shapes, solid wall slabs, tight crop; this is the clean look) for every stage that has walls or other vision barriers. `render_angled` (perspective camera) is kept for reference but looks busier.
- `g2503_let_him_cook.py`: angled view, to-scale plan, and an enlarged numbered measurement panel. The best template for new stages.
- `g9908_melody_line.py`: one row of six targets from a box (like 03-07), with two lowered targets set in front of their taller neighbors (`drop`) and plate-edge gaps measured with guides from each edge.
- `g9912_take_your_choice.py`: two mirrored rows of targets with stand-mounted no-shoots butted between them (a target with `ns_face` over it), a see-through barricade at the box's front edge and a no-shoot just beyond it.
- `g9919_paynes_pain.py`: a barricade with a shooting port (a dark slot drawn on the wall face, its size in the caption) and the printed centerline-to-inside-leg distances on both sides (user, 2026-11-25).
- `g9928_hillbillton_drill.py`: turned targets placed by their right (back) foot, plus a steel and no-shoot array in its own enlarged view; a measurement that cannot be drawn without crossing a target goes in that view's caption.
- `g9953_triple_play.py`: widely spread arrays shown again enlarged side by side in one panel (each array shifted into its own slot, thin dividers); introduces `Scene.plate` (8 in steel plate on a stand).
- `g9957_bookouts_boogie.py`: two rows (front paper with four different hard covers, back poppers) enlarged below the whole stage; introduces the 'midx', 'hip' and 'hipm' covers.
- `g9910_times_two.py`: an open-floor stage with a long (36 ft) run and stepped, mirrored target rows on one drawing at true height: the long run along the centerline, side distances on one side only (each just in front of its row), row steps on the other side between the inner columns, and a caption that the two sides match.
- `g2409_tres_cajas.py`: three boxes, two L-shaped walls, a homography fit to the box corners, and a front view of all targets with the side walls end-on.
- `g2408_something_completely_different.py`: a large stage laid out from a homography fit of the brief's steep perspective picture (eight lattice corners), a zig-zag shooting area polygon, painter's order from far to near, and two front-view enlargements with targets that sit behind a wall end drawn in front.
- `g2406_surely_you_cant_be_serious.py`: two angled 7-shaped wall pairs with a centre gap, a rear row with three hard covers and side pairs; drawn in the standard sheared view, plus a front view of all nine targets carrying the row spacings and the distances from the centerline.
- `g2404_bill_drill.py`: the simplest open-floor static stage: a 3 ft box and one row of targets, with the edge-to-edge spacings drawn above the heads in the oblique view.
- `g2402_more_better_now.py`: 24-02 has the same build picture as 22-01, so it runs the 22-01 generator with a different output file.
- `g2401_strong_and_weak_hand.py`: an open-floor static stage at true height: a 3 ft box, two turned targets placed by the inside end of their stand base, and two targets under upside-down no-shoots either side of the centerline.
- `g2302_greatest_night.py`: an L-shaped shooting area, a row beside a wall end, turned targets behind a wall placed by their front foot (`anchor`), one with an upside-down no-shoot (`ns_inv`), and an enlargement that draws the wall as a floor outline so measurements behind it show.
- `g2301_ths_short_course.py`: a shooting area closed by two front walls and two side walls, Classic targets with Classic no-shoots either side of each side wall's end, a back pair beside a cross wall, and two front-view enlargements (walls end-on; spacings below the ground line where a guide would cross a target).
- `g2207_cross_road_blues.py`: a shooting area shaped by four walls and an angled fault line, targets either side of a wall's line extended downrange, and a front-view enlargement with two walls end-on.
- `g2206_blues_dont_care.py`: an open-floor Comstock stage: Classic targets at three depths, a stand-less Classic no-shoot, and a mini-popper, with depths as totals from the shooting area.
- `g2204_calm_before_the_storm.py`: an open-floor static stage: a 3 ft box, a table in front and a chair behind (drawn as a floor outline so it does not cover the box), diagonal hard covers, and two targets stacked on one stand around an upright no-shoot.
- `g2202_lefty_loosey.py`: the mirror image of 22-01: every x negated and the view's shear reversed (+0.2), so each dimension keeps the clear side of its wall.
- `g2201_righty_tighty.py`: a long shooting area between side walls with a forward wall and a narrow forward fault line, a start stick, a stepped downrange row, and a front-view enlargement of the side targets with the forward wall face-on.
- `g2101_trigger_freeze.py`: three rows of four targets beside wall ends, with front-view enlargements where each wall is seen end-on (`slab`), so the 1-2 ft gaps to a wall are drawn without crossing a wall panel.
- `g2003_deja_vu_all_over_again.py`: the 20-02 walls with a far steel row (full and mini poppers mixed) and a front-view steel enlargement whose spacings sit below the ground line, clear of the plates.
- `g2002_deja_vu.py`: four walls in a Z around the shooting area, measurements to wall ends placed on the visible side of each wall (a line that would cross a wall panel is moved or its alignment goes in a note), a canted target placed by its base bar, and a steeper view (`dep=1.0, zs=0.6`) so targets 4 ft behind a wall stay fully visible.
- `g2001_wish_you_were_here.py`: two L-shaped walls (front and downrange 8 ft sections), a target row with a tight middle group under an upside-down no-shoot, full-size poppers beyond, start X marks, and a front-view enlargement for the 1 ft spacings.
- `g1904_hi_cost_of_living.py`: an angled wall set by a corner-to-corner distance, hard covers each side of a wall end, a low target under an upside-down no-shoot (target `drop`), and a front-view enlargement of the special targets.
- `g1902_hi_way_robbery.py`: walls along the front and side fault lines, Classic targets with stand-less Classic no-shoots (`classic_face`), and a front-view mini-popper enlargement.
- `g1901_hi_jinx.py`: a single wall, one target row with upside-down stand-less no-shoots (`ns_face(..., inverted=True)`) over the end targets, and a front-view enlargement for the edge-to-edge gaps; a compact template for open-floor stages.
- `k_mock_stage.py`: Mock Stage Training, in the movement Skills' look (`k_movement.py`): three position marks named in gray and six targets named T1 to T6 in light text. `k_doubles.py` takes an optional distance in yards, so it also draws Measurement Drill at 5 yd; Spot to Spot Transitions shows Single-handed Shooting's drawing (the book's sample setups are the same).
- `g2502_look_at_me.py`, `g0309_on_the_move.py`: earlier graphics (25-02 builds its own plan and enlarged panel; 03-09 follows the brief's oblique layout).

Method: map the brief's perspective drawing to feet by fitting a homography to the floor outline's known dimensions, then check every printed measurement against the result.

## House rules
See `.claude/skills/chuting-depot-qc/SKILL.md` for the user's standing preferences (what every drawing must and must not include, the approved no-shoot look, wording, and the QC workflow).

## Overlap check
Every `Scene` records its labels, dimension arrows and dashed guide lines. `stack()` prints `overlap check: no line runs through a label`, or an `OVERLAP WARNING` for each line through a label and each pair of overlapping labels. Generators that save with `img.save` call `check_overlaps()` themselves. Fix every warning before a drawing goes to review.

- `g2501_return_to_monke.py`: a boxed top-down inset (plates with facing arrows) for a target turned 90 degrees, which the oblique view cannot show clearly.
- `s_ap_standards.py`: the first standard redrawn in the classifier style (s_ prefix for non-classifier drawings): firing lines as thin strips, distances in yards as printed.
- `s_j3_pistol_standards.py`, `s_p1t_elite_standards.py`: one target at true height (`zs=1.0, tw=1.9`), firing lines with arrows alternating left and right; a small scoring zone (3x5 card, 4x4 head zone) drawn at true size on the head.
- `s_raven_wing.py`: two titled panels (one per stage); a smaller slant (0.02) so left and right offsets of targets at different depths still read correctly.
- `s_norstar_tier_one.py`: scoring cards (A6 on the head, A4 on the body) drawn at true paper size on the USPSA target, like J3 and P1T (user: scoring zones always go on a USPSA-style target); distances in metres as printed.
- `s_ibx_pistol_standard.py`: barricades of stacked barrels (`Scene.barrels`) in the shortened-depth view (dep 0.6, zs 0.6) so the stacks do not cover side-to-side arrows.
- `s_wilson_5x5.py`: an IDPA target via `Scene.idpa` (art `idpa-target-stand.png`, built by `idpa_art.py` in the shared USPSA art's look: dark -3 rim, light -1 face, the USPSA stand; outline traced from the Lucky Gunner sheet), with a labelled enlarged panel.

- `s_candle_challenge.py`: Norstar's layout with five firing lines (3, 5, 7, 15, 25 m) and three paper sheets on one target (A6 head, A4 body with A5 centered inside), labeled in the enlarged view with short leaders to each sheet's edge.
- `k_*.py`: skill builders (Practical Shooting Training), in the standards look (`s_norstar_tier_one.py`). `k_accelerator.py`: three targets at 7, 15 and 25 yards, 1 yard sideways between neighbours. `k_transition_exit_entry.py`: two targets 3 yards apart at 10 yards. `k_distance_changeup.py`: two targets at 5 yards and a 15-yard target with a no-shoot in front of it (lowered one head-box height) between them. `k_mxad.py`: a target at 5 yards and one at 12 yards almost in line. `k_bar_hop.py`: two targets and a stick on the ground (no numbers in the book). `k_track_a_zone.py`: four targets and two barrel-stack vision barriers with all printed spacings. `k_wide_transitions.py`: two arrays of two targets, 90 degrees or more apart. `k_movement.py unmounted|mounted|on-move|go-stop`: one shared generator for the shooting-position Skills (positions named in gray, the number over a target is the position it is shot from, printed spacings labelled as printed), so the four stay the same. `k_hitting_the_spot.py`: one target at position 1, four behind a narrow opening between two barrel stacks with a fault line at position 2.
