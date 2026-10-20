# CM 13-02 Down The Middle. Built on scene.py: one whole-stage drawing at true height.
# Feet: x across the range with the centerline at 0, y up-range from the up-range edge of Box A.
# Printed numbers kept as printed: T1 36 ft and T4 18 ft from the front of Box A, targets 6 ft apart front to back (so T2 30 ft, T3 24 ft),
# each target half a target width closer to the centerline than the one in front of it, shoulders 5 ft, Box A 3 ft x 3 ft; hard covers
# painted edge to edge of the A zone (both sides covered, leaving the A zone and head).
# Interpretations (see QC_TRACKER.md): T1's left plate edge sits on the centerline and the targets step right, half a plate width each, toward
# the shooter (the brief's picture); Box A is centered on the centerline; distances run to each target's base line; each target faces Box A,
# turned less than 20 degrees, so it is drawn square-on (house rule). Drawn with dep=1.3 so the targets one behind another do not overlap.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
HALF = 56.5 / 125 * 1.9                      # half a plate's width (outer edge) in feet, as drawn
GUIDE = (150, 160, 154, 200)
ROWS = {'T1': 36, 'T2': 30, 'T3': 24, 'T4': 18}
XS = {n: HALF * (k + 1) for k, n in enumerate(ROWS)}   # T1 left edge on the centerline, then one half-width further right each row

o = Scene(900, 14, 300, 845, YO=-4, zs=1.0, tw=1.9, dep=1.3)   # seen a little more from above, so the rows do not overlap
o.grid(-8, 12, -4, 38)
o.dashed((0, 0.2), (0, 37.5), col=(150, 160, 154, 170))
o.label((0.4, 8), 'centerline', 'lm', size=14, col=gray)   # right of the line, clear of the 36 ft arrow
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Box A', 'lm', size=17, col=light)
o.dashed((-5.6, 0), (-1.6, 0), col=GUIDE)
for n, y in ROWS.items():
    o.dashed((XS[n] + 1.0, y), (9.6, y), col=GUIDE)
o.dashed((-5.6, 36), (-0.2, 36), col=GUIDE)
o.dashed((1.6, 0), (6.4, 0), col=GUIDE)
for n, y in ROWS.items():                    # far to near
    o.target(XS[n], y, '', cover='sides')
    bx, by = o.U(XS[n], y); o.d.text((bx + 26, by - int(o.TH * 0.72)), n, font=F(24), fill=light, anchor='lm')   # label beside the plate
for a, b in ((18, 24), (24, 30), (30, 36)):
    o.arrow((9.2, a + 0.3), (9.2, b - 0.3)); o.label((9.7, (a + b) / 2), '6 ft', 'lm', size=18)
o.arrow((6.0, 0.3), (6.0, 17.7)); o.label((6.5, 9), '18 ft', 'lm')
o.arrow((-5.2, 0.3), (-5.2, 35.7)); o.label((-5.7, 18), '36 ft', 'rm')
o.d.text((14, o.H - 16), 'Box A is 3 ft x 3 ft.', font=F(14), fill=gray, anchor='lm')
stack([o.img], 'assets/ui/uspsa-13-02-setup.png')
