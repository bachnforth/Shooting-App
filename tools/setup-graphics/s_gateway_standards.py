# Gateway Performance Standards (Gateway Defense). Copied from s_ap_standards.py (two USPSA targets and yard lines, the classifier look).
# Feet: x across the range with the centerline at 0, y downrange from the 25-yard line.
# Printed numbers kept as printed: fault lines 25, 10 and 7 yd from the targets; T1 (left) and T2 (right) side by side, within 12 in of
# each other edge to edge (String 1 uses T1 alone).
# Interpretations (see QC_TRACKER.md): the gap drawn at the full 12 in; the fault lines drawn 6 ft wide and centered; no target heights are
# given, so the standard 5 ft shoulders are drawn and no height is written in the app.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/gateway-standards-setup.png'
P = 56.5 / 125 * 1.9
GAP = 1.0                        # 12 in, edge to edge
GUIDE = (150, 160, 154, 200)
ROW, L10, L7 = 75, 45, 54        # feet from the 25-yard line: the targets, the 10-yard line, the 7-yard line

o = Scene(640, 21, 400, 585, YO=-3, dep=0.26, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-12, 12, -3, 76)
o.dashed((0, 0.6), (0, L10 - 0.6), col=(150, 160, 154, 170)); o.dashed((0, L10 + 0.6), (0, L7 - 0.6), col=(150, 160, 154, 170)); o.dashed((0, L7 + 0.6), (0, ROW - 0.6), col=(150, 160, 154, 170))
o.label((0.5, 22), 'centerline', 'lm', size=13, col=gray)
for y in (0, L10, L7):
    o.area([(-3, y - 0.35), (3, y - 0.35), (3, y + 0.35), (-3, y + 0.35)])
o.label((3.5, 0), '25 yd line', 'lm', size=15, col=light); o.label((3.5, L10), '10 yd line', 'lm', size=15, col=light); o.label((3.5, L7), '7 yd line', 'lm', size=15, col=light)
half = P + GAP / 2
o.dashed((-8.5, ROW), (-half - P - 0.4, ROW), col=GUIDE); o.dashed((-5.5, L10), (-3.2, L10), col=GUIDE); o.dashed((-5.5, L7), (-3.2, L7), col=GUIDE); o.dashed((-8.5, 0), (-3.2, 0), col=GUIDE)
for n, x in (('T1', -half), ('T2', half)):
    o.target(x, ROW, '')
    px, py = o.U(x, ROW, 5.2); o.d.text((px, py - 4), n, font=F(17), fill=light, anchor='mb')
o.arrow((-5.5, L7 + 0.4), (-5.5, ROW - 0.4), w=3, sz=10); o.label((-5.0, 64.5), '7 yd', 'lm', size=16)
o.arrow((-8.5, L10 + 0.4), (-8.5, ROW - 0.4), w=3, sz=10); o.label((-9.0, 60), '10 yd', 'rm', size=16)
o.arrow((-11.5, 0.4), (-11.5, ROW - 0.4), w=3, sz=10); o.label((-12.0, 37.5), '25 yd', 'rm', size=16)
o.dashed((-11.5, 0), (-8.7, 0), col=GUIDE); o.dashed((-11.5, ROW), (-8.7, ROW), col=GUIDE); o.dashed((-8.5, L10), (-5.7, L10), col=GUIDE)
stack([o.img], out)
