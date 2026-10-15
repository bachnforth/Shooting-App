# CM 03-07 Riverdale Standards. Built on scene.py: one whole-stage drawing at true height.
# Feet: x across the range with the centerline at 0, y up-range from the up-range edge of Box A (the 30 ft line).
# Printed numbers kept as printed: T3/T4 row 30 ft from Box A, T1/T2 10 ft in front of it, T1 and T2 6 in apart,
# T3 and T4 5 ft either side of the centerline, Box A 3 ft x 3 ft; shoulders T1/T2 4 1/2 ft, T3/T4 4 ft.
# Interpretations (see QC_TRACKER.md): the 6 in is the gap between T1's and T2's plate edges, centered on the centerline;
# the 5 ft runs to T3's and T4's inside stand legs; T1/T2 diagonal hard covers are traced from the brief's picture
# (T1 below a line from its right shoulder to its bottom left, T2 the mirror image); Box A is centered on the centerline.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
LEG = 0.73                       # centre of a stand leg from the target centre (art 1.9 ft wide)
HALF = 56.5 / 125 * 1.9          # half the plate's width (outer edge of the ring) in feet
GUIDE = (150, 160, 154, 200)
ROW_FAR, ROW_NEAR, EDGE_A = 30, 20, 0
T12 = 0.25 + HALF                # T1 / T2 centres: plate edges 6 in apart, centred on the centerline
T34 = 5 + LEG                    # T3 / T4 centres: inside legs 5 ft from the centerline

o = Scene(800, 22, 400, 750, YO=-4, zs=1.0, tw=1.9)
o.grid(-12, 12, -4, 32)
o.dashed((0, -3.4), (0, 31.5), col=(150, 160, 154, 170))
o.label((0.55, 9), 'centerline', 'lm', size=14, col=gray)
o.dashed((-12.0, ROW_FAR), (9.0, ROW_FAR), col=GUIDE); o.dashed((-9.6, ROW_NEAR), (4.0, ROW_NEAR), col=GUIDE)
o.dashed((-12.0, EDGE_A), (-1.5, EDGE_A), col=GUIDE)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Box A', 'lm', size=17, col=light)
o.target(-T34, ROW_FAR, 'T3', drop=1.0); o.target(T34, ROW_FAR, 'T4', drop=1.0)
for sx in (-1, 1):               # 5 ft from the centerline out to T3's and T4's inside legs
    lx = sx * 5.0
    o.dashed((lx, ROW_FAR), (lx, ROW_FAR - 2.6))
    o.arrow((lx - sx * 0.08, ROW_FAR - 2.2), (sx * 0.08, ROW_FAR - 2.2)); o.label((sx * 2.5, ROW_FAR - 1.1), '5 ft', size=18)
o.target(-T12, ROW_NEAR, '', cover='diag', drop=0.5); o.target(T12, ROW_NEAR, '', cover='diagm', drop=0.5)
o.label((-T12 - 0.5, ROW_NEAR + 4.6), 'T1', 'rm', size=26, col=light); o.label((T12 + 2.3, ROW_NEAR + 4.6), 'T2', 'lm', size=26, col=light)
# the 6 in gap between T1's and T2's plate edges: two short arrows pointing in, the number beside them
for sx in (-1, 1): o.dashed((sx * 0.25, ROW_NEAR), (sx * 0.25, ROW_NEAR - 2.4))
o.d.line((*o.U(-1.6, ROW_NEAR - 2.0), *o.U(-0.27, ROW_NEAR - 2.0)), fill=amber, width=3); o.head(o.U(-0.27, ROW_NEAR - 2.0), o.U(-1.6, ROW_NEAR - 2.0))
o.d.line((*o.U(1.6, ROW_NEAR - 2.0), *o.U(0.27, ROW_NEAR - 2.0)), fill=amber, width=3); o.head(o.U(0.27, ROW_NEAR - 2.0), o.U(1.6, ROW_NEAR - 2.0))
o.label((1.9, ROW_NEAR - 2.0), '6 in', 'lm', size=18)
o.arrow((-9.6, ROW_NEAR + 0.3), (-9.6, ROW_FAR - 0.3)); o.label((-10.1, 25), '10 ft', 'rm')
o.arrow((-12.0, EDGE_A + 0.3), (-12.0, ROW_FAR - 0.3)); o.label((-12.5, 11), '30 ft', 'rm')
o.d.text((14, o.H - 16), 'Box A is 3 ft x 3 ft.', font=F(14), fill=gray, anchor='lm')
stack([o.img], 'assets/ui/uspsa-03-07-setup.png')
