# CM 99-08 Melody Line. Built on scene.py: one whole-stage drawing at true height, laid out like 03-07.
# Feet: x across the range with the centerline at 0, y downrange from Box A's front edge (the brief's lower dashed line).
# Printed numbers kept as printed: the target row 30 ft from Box A; T2-T3, T3-T4 and T4-T5 2 ft apart edge to edge; Box A 3 ft x 3 ft;
# T1, T3, T4 and T6 5 ft at the shoulders.
# Interpretations (see QC_TRACKER.md): the 2 ft gaps run between plate edges ("edge to edge"), and the centerline passes through the
# middle of the T3-T4 gap, as drawn; T1-T2 and T5-T6 plate edges touch; T2 and T5 are lowered so the top of the head is level with
# T1's and T6's shoulders (the app art has no head A-zone marking, so the head's top edge stands in for the top of the head A zone);
# T2's and T5's diagonal hard covers are traced from the brief's picture (T2 below a line from its right shoulder to its bottom left,
# T5 the mirror image, the same shapes as 03-07); T3's and T4's covers start at the bottom of the A zone; Box A is centered on the centerline.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-99-08-setup.png'
HALF = 56.5 / 125 * 1.9          # half the plate's width (outer edge of the ring) in feet
DROP = 23 / 207 * 5.2            # head height: T2 and T5 lowered so the head's top sits level with the neighbor's shoulders
GUIDE = (150, 160, 154, 200)
ROW = 30
GAP = 2.0
X3 = GAP / 2 + HALF              # T3 / T4 centres: plate edges 2 ft apart, centred on the centerline
X2 = X3 + 2 * HALF + GAP         # T2 / T5: 2 ft outside T3 / T4
X1 = X2 + 2 * HALF               # T1 / T6: plate edge touching T2 / T5

o = Scene(600, 28, 420, 545, YO=-4, dep=0.36, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.12 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-12, 12, -4, 31)
o.dashed((0, 0.2), (0, ROW - 5.6), col=(150, 160, 154, 170))
o.label((0.5, 8), 'centerline', 'lm', size=14, col=gray)
o.dashed((-10.5, ROW), (-X1 - HALF - 0.3, ROW), col=GUIDE)
o.dashed((-10.5, 0), (-1.5, 0), col=GUIDE)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Box A', 'lm', size=17, col=light)
# the outer targets first, so the lowered T2 and T5 stand in front of them and their covers show
o.target(-X1, ROW, ''); o.target(X1, ROW, '')
o.target(-X2, ROW, '', cover='diag', drop=DROP); o.target(X2, ROW, '', cover='diagm', drop=DROP)
o.target(-X3, ROW, '', cover='lowx'); o.target(X3, ROW, '', cover='lowx')
for n, x, d in (('T1', -X1, 0), ('T2', -X2, DROP), ('T3', -X3, 0), ('T4', X3, 0), ('T5', X2, DROP), ('T6', X1, 0)):
    px, py = o.U(x, ROW, 5.2 - d); o.d.text((px, py - 4), n, font=F(18), fill=light, anchor='mb')
# the three 2 ft gaps between plate edges: guides down from each plate edge, a double-headed arrow between them, the number below
for a, b in ((-X2 + HALF, -X3 - HALF), (-GAP / 2, GAP / 2), (X3 + HALF, X2 - HALF)):
    for e in (a, b): o.dashed((e, ROW), (e, ROW - 3.0), dash=6, gap=4)
    o.arrow((a + 0.05, ROW - 2.4), (b - 0.05, ROW - 2.4), w=3, sz=8)
    o.label(((a + b) / 2, ROW - 4.2), '2 ft', size=15)
o.arrow((-10.5, 0.3), (-10.5, ROW - 0.3)); o.label((-11.0, 14), '30 ft', 'rm', size=18)
o.d.text((14, o.H - 16), 'Box A is 3 ft x 3 ft.', font=F(14), fill=gray, anchor='lm')
stack([o.img], out)
