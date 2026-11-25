# AP Standards (Atrium Performance). Built on scene.py: one whole-course drawing at true height, the classifier look.
# Feet: x across the range with the centerline at 0, y downrange from the 25-yard line.
# Printed numbers kept as printed: 10 yd and 25 yd from the targets, 15 yd between the two lines; 2 USPSA targets that may be placed
# shoulder to shoulder.
# Interpretations (see QC_TRACKER.md): the targets drawn shoulder to shoulder (plate edges touching, centered); the firing positions drawn
# as lines (the brief draws two short marks), 6 ft wide and centered; no target heights are given, so the standard 5 ft shoulders are drawn
# and no height is written in the app.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/ap-standards-setup.png'
P = 56.5 / 125 * 1.9
GUIDE = (150, 160, 154, 200)
ROW, L10 = 75, 45                # feet from the 25-yard line: the targets, the 10-yard line

o = Scene(640, 21, 400, 585, YO=-3, dep=0.26, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-12, 12, -3, 76)
o.dashed((0, 0.6), (0, L10 - 0.6), col=(150, 160, 154, 170)); o.dashed((0, L10 + 0.6), (0, ROW - 0.6), col=(150, 160, 154, 170))
o.label((0.5, 22), 'centerline', 'lm', size=13, col=gray)
for y in (0, L10):
    o.area([(-3, y - 0.35), (3, y - 0.35), (3, y + 0.35), (-3, y + 0.35)])
o.label((3.5, 0), '25 yd line', 'lm', size=15, col=light); o.label((3.5, L10), '10 yd line', 'lm', size=15, col=light)
o.dashed((-8.5, ROW), (-P * 2 - 0.4, ROW), col=GUIDE); o.dashed((-5.5, L10), (-3.2, L10), col=GUIDE); o.dashed((-8.5, 0), (-3.2, 0), col=GUIDE)
for n, x in (('T1', -P), ('T2', P)):
    o.target(x, ROW, '')
    px, py = o.U(x, ROW, 5.2); o.d.text((px, py - 4), n, font=F(17), fill=light, anchor='mb')
o.arrow((-5.5, L10 + 0.4), (-5.5, ROW - 0.4), w=3, sz=10); o.label((-5.0, 60), '10 yd', 'lm', size=16)
o.arrow((-5.5, 0.4), (-5.5, L10 - 0.4), w=3, sz=10); o.label((-5.0, 22.5), '15 yd', 'lm', size=16)
o.arrow((-8.5, 0.4), (-8.5, ROW - 0.4), w=3, sz=10); o.label((-9.0, 37.5), '25 yd', 'rm', size=16)
stack([o.img], out)
