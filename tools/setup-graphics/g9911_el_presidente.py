# CM 99-11 El Presidente. Built on scene.py: one whole-stage drawing at true height, laid out like 99-08.
# Feet: x across the range with the centerline at 0, y downrange from Box A's front edge (the brief's lower dashed line).
# Printed numbers kept as printed: the target row 30 ft from Box A; T1-T2 and T2-T3 3 ft apart; Box A 3 ft x 3 ft; targets 5 ft at the shoulders.
# Interpretations (see QC_TRACKER.md): the 3 ft gaps run between the neighboring stand legs, as drawn; T2 stands on the centerline;
# the 30 ft runs from Box A's front edge; Box A is centered on the centerline.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-99-11-setup.png'
LEG = 0.73                       # centre of a stand leg from the target centre (art 1.9 ft wide)
GUIDE = (150, 160, 154, 200)
ROW = 30
GAP = 3.0
X3 = 2 * LEG + GAP               # T1 / T3 centres: inside legs 3 ft from T2's legs

o = Scene(600, 28, 420, 545, YO=-4, dep=0.36, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.12 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-12, 12, -4, 31)
o.dashed((0, 0.2), (0, ROW - 0.6), col=(150, 160, 154, 170))
o.label((0.5, 8), 'centerline', 'lm', size=14, col=gray)
o.dashed((-10.5, ROW), (-X3 - 1.2, ROW), col=GUIDE)
o.dashed((-10.5, 0), (-1.5, 0), col=GUIDE)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Box A', 'lm', size=17, col=light)
for n, x in (('T1', -X3), ('T2', 0), ('T3', X3)):
    o.target(x, ROW, '')
    px, py = o.U(x, ROW, 5.2); o.d.text((px, py - 4), n, font=F(18), fill=light, anchor='mb')
# the two 3 ft gaps between neighboring legs: guides down from each leg, a double-headed arrow between them, the number below
for a, b in ((-X3 + LEG, -LEG), (LEG, X3 - LEG)):
    for e in (a, b): o.dashed((e, ROW - 0.1), (e, ROW - 3.0), dash=6, gap=4)
    o.arrow((a + 0.05, ROW - 2.4), (b - 0.05, ROW - 2.4), w=3, sz=8)
    o.label(((a + b) / 2, ROW - 4.2), '3 ft', size=15)
o.arrow((-10.5, 0.3), (-10.5, ROW - 0.3)); o.label((-11.0, 14), '30 ft', 'rm', size=18)
o.d.text((14, o.H - 16), 'Box A is 3 ft x 3 ft.', font=F(14), fill=gray, anchor='lm')
stack([o.img], out)
