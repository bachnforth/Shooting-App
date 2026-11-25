# CM 99-13 Quicky II. Built on scene.py: one whole-stage drawing at true height, the 99-08 view.
# Feet: x across the range with the centerline at 0, y downrange from Box A's front edge (the brief's lower dashed line).
# Printed numbers kept as printed: T3's row 30 ft from Box A; T1's and T2's row 6 ft in front of it; the no-shoots' inner edges 1 ft
# each side of the centerline; Box A 3 ft x 3 ft; paper targets 5 ft at the shoulders.
# Interpretations (see QC_TRACKER.md): T3 stands on the centerline; each no-shoot is butted to the inside edge of its target (the
# brief's picture), on its own stand, at the targets' height; the 1 ft runs to the no-shoots' plate edges, drawn as
# printed from the centerline on both sides (user, 2026-11-25, uniform with 99-19; it was one 2 ft arrow with a mirror caption); the 30 ft runs from Box A's
# front edge; Box A is centered on the centerline.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-99-13-setup.png'
P = 56.5 / 125 * 1.9             # half the plate's width (outer edge of the ring) in feet
GUIDE = (150, 160, 154, 200)
ROW3, ROW = 30, 24
IN = 1.0                         # the no-shoots' inner edges from the centerline
NSX, TX = IN + P, IN + 3 * P

o = Scene(560, 26, 400, 520, YO=-4, dep=0.36, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.12 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-12, 12, -4, 31)
o.dashed((0, 0.2), (0, ROW - 1.6), col=(150, 160, 154, 170)); o.dashed((0, ROW + 0.3), (0, ROW3 - 0.6), col=(150, 160, 154, 170))
o.label((0.5, 8), 'centerline', 'lm', size=14, col=gray)
o.dashed((-8.5, ROW3), (-1.2, ROW3), col=GUIDE); o.dashed((-6.0, ROW), (-TX - P - 0.3, ROW), col=GUIDE)
o.dashed((-8.5, 0), (-1.5, 0), col=GUIDE)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Box A', 'lm', size=17, col=light)
o.target(0, ROW3, '')
px, py = o.U(0, ROW3, 5.2); o.d.text((px, py - 4), 'T3', font=F(18), fill=light, anchor='mb')
for sx, n in ((-1, 'T1'), (1, 'T2')):
    o.target(sx * TX, ROW, '')
    px, py = o.U(sx * TX, ROW, 5.2); o.d.text((px, py - 4), n, font=F(18), fill=light, anchor='mb')
    o.target(sx * NSX, ROW, ''); o.ns_face(sx * NSX, ROW)
# 1 ft from the centerline to each no-shoot's inner plate edge; the numbers sit outside the arrows, as in the brief
for e in (-IN, IN): o.dashed((e, ROW), (e, ROW - 3.0), dash=6, gap=4)
for sx in (-1, 1):
    o.arrow((sx * 0.05, ROW - 2.4), (sx * (IN - 0.05), ROW - 2.4), w=2, sz=8); o.label((sx * 1.55, ROW - 2.4), '1 ft', 'lm' if sx > 0 else 'rm', size=14)
o.arrow((-6.0, ROW + 0.3), (-6.0, ROW3 - 0.3), sz=8); o.label((-6.5, 27), '6 ft', 'rm', size=15)
o.arrow((-8.5, 0.3), (-8.5, ROW3 - 0.3)); o.label((-9.0, 14), '30 ft', 'rm', size=18)
o.d.text((14, o.H - 16), 'Box A is 3 ft x 3 ft.', font=F(14), fill=gray, anchor='lm')
stack([o.img], out)
