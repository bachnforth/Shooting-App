# Ben Stoeger Training Group Standards (card from pistoldrillqrc.wordpress.com). Copied from s_gateway_standards.py (USPSA targets and
# yard lines, the classifier look).
# Feet: x across the range with the centerline at 0, y downrange from the 25-yard line.
# Printed numbers kept as printed: 3 USPSA targets 1 yd apart; lines 25, 15 and 7 yd from the targets; L, M and R (left, middle, right).
# Interpretations (see QC_TRACKER.md): "1 yd apart" drawn edge to edge; the lines drawn 6 ft wide and centered; no target heights are
# given, so the standard 5 ft shoulders are drawn and no height is written in the app.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/stoeger-training-group-setup.png'
P = 56.5 / 125 * 1.9
GAP = 3.0                        # 1 yd, edge to edge
GUIDE = (150, 160, 154, 200)
ROW, L15, L7 = 75, 30, 54        # feet from the 25-yard line: the targets, the 15-yard line, the 7-yard line

o = Scene(640, 21, 400, 585, YO=-3, dep=0.26, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-12, 12, -3, 76)
o.dashed((0, 0.6), (0, L15 - 0.6), col=(150, 160, 154, 170)); o.dashed((0, L15 + 0.6), (0, L7 - 0.6), col=(150, 160, 154, 170)); o.dashed((0, L7 + 0.6), (0, ROW - 0.6), col=(150, 160, 154, 170))
o.label((0.5, 15), 'centerline', 'lm', size=13, col=gray)
for y in (0, L15, L7):
    o.area([(-3, y - 0.35), (3, y - 0.35), (3, y + 0.35), (-3, y + 0.35)])
o.label((3.5, 0), '25 yd line', 'lm', size=15, col=light); o.label((3.5, L15), '15 yd line', 'lm', size=15, col=light); o.label((3.5, L7), '7 yd line', 'lm', size=15, col=light)
step = 2 * P + GAP
for n, x in (('L', -step), ('M', 0), ('R', step)):
    o.target(x, ROW, '')
    px, py = o.U(x, ROW, 5.2); o.d.text((px, py - 4), n, font=F(17), fill=light, anchor='mb')
o.dashed((-8.5, ROW), (-step - P - 0.4, ROW), col=GUIDE); o.dashed((-5.5, L15), (-3.2, L15), col=GUIDE); o.dashed((-5.5, L7), (-3.2, L7), col=GUIDE); o.dashed((-8.5, 0), (-3.2, 0), col=GUIDE)
o.arrow((-5.5, L7 + 0.4), (-5.5, ROW - 0.4), w=3, sz=10); o.label((-5.0, 64.5), '7 yd', 'lm', size=16)
o.arrow((-8.5, L15 + 0.4), (-8.5, ROW - 0.4), w=3, sz=10); o.label((-9.0, 52), '15 yd', 'rm', size=16)
o.arrow((-11.5, 0.4), (-11.5, ROW - 0.4), w=3, sz=10); o.label((-12.0, 37.5), '25 yd', 'rm', size=16)
o.dashed((-11.5, 0), (-8.7, 0), col=GUIDE); o.dashed((-11.5, ROW), (-8.7, ROW), col=GUIDE); o.dashed((-8.5, L15), (-5.7, L15), col=GUIDE)
stack([o.img], out)
