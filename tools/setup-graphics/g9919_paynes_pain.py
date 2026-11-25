# CM 99-19 Payne's Pain. Built on scene.py: one whole-stage drawing at true height, the 99-08 view.
# Feet: x across the range with the centerline at 0, y downrange from Box A's front edge (the brief's lower dashed line).
# Printed numbers kept as printed: the target row 30 ft from Box A; T2's and T3's inside legs 2 ft and T1's and T4's inside legs 6 ft
# from the centerline; barricade 2 ft wide and 6 ft high; Box A 2 ft wide and 3 ft long; Port B 4 in wide and 12 in high, its bottom
# 4 ft above the ground; paper targets 5 ft at the shoulders.
# Interpretations (see QC_TRACKER.md): the 2 ft and 6 ft run to the inside stand legs (the brief's guides start at those legs);
# mirrored stage (03-03 rule): one 4 ft arrow between T2's and T3's inside legs and one 12 ft between T1's and T4's, in place of the
# printed 2 ft and 6 ft each side, with the mirror caption; the barricade stands on Box A's front edge, as wide as the box; Port B is
# centered across the barricade (as drawn); the 30 ft runs from Box A's front edge.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-99-19-setup.png'
LEG = 0.73                       # centre of a stand leg from the target centre (art 1.9 ft wide)
GUIDE = (150, 160, 154, 200)
ROW = 30
X2, X1 = 2 + LEG, 6 + LEG        # T2/T3 and T1/T4 centres: inside legs 2 ft and 6 ft from the centerline

o = Scene(600, 26, 400, 520, YO=-4, dep=0.36, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.12 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-12, 12, -4, 31)
o.dashed((0, 6.4), (0, ROW - 7.6), col=(150, 160, 154, 170))
o.label((0.5, 19), 'centerline', 'lm', size=14, col=gray)
o.dashed((-10.0, ROW), (-X1 - 1.2, ROW), col=GUIDE)
o.dashed((-10.0, 0), (-1.2, 0), col=GUIDE)
o.area([(-1, -3), (1, -3), (1, 0), (-1, 0)])
o.label((-1.5, -1.5), 'Box A', 'rm', size=17, col=light)
for sx in (-1, 1):
    for x, n in ((X1, 'T1' if sx < 0 else 'T4'), (X2, 'T2' if sx < 0 else 'T3')):
        o.target(sx * x, ROW, '')
        px, py = o.U(sx * x, ROW, 5.2); o.d.text((px, py - 4), n, font=F(18), fill=light, anchor='mb')
# inside-leg spacings: 4 ft (T2-T3) just in front of the row, 12 ft (T1-T4) in front of that
for d, yy, ln in ((2, ROW - 2.0, ROW - 2.6), (6, ROW - 5.0, ROW - 5.6)):
    for sx in (-1, 1): o.dashed((sx * d, ROW - 0.1), (sx * d, ln), dash=6, gap=4)
o.arrow((-1.95, ROW - 2.0), (1.95, ROW - 2.0), w=3, sz=8); o.label((-0.9, ROW - 3.5), '4 ft', size=15)
o.arrow((-5.95, ROW - 5.0), (5.95, ROW - 5.0), w=3, sz=9); o.label((-3.2, ROW - 6.5), '12 ft', size=15)
# the barricade on Box A's front edge, with Port B: 4 in wide, 12 in high, its bottom 4 ft up, centered
o.wall(-1, 0, 1, 0, h=6)
pw = 4 / 12 / 2
q = [o.U(-pw, 0, 4), o.U(pw, 0, 4), o.U(pw, 0, 5), o.U(-pw, 0, 5)]
o.d.polygon(q, fill=(10, 14, 12)); o.d.line(q + [q[0]], fill=(232, 234, 228), width=1)
px, py = o.U(1.3, 0, 4.5); o.d.text((px, py), 'Port B', font=F(14), fill=light, anchor='lm')
o.arrow((-10.0, 0.3), (-10.0, ROW - 0.3)); o.label((-10.5, 14), '30 ft', 'rm', size=18)
o.d.text((14, o.H - 56), 'Target placement is mirrored across the centerline.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 36), 'Box A is 2 ft x 3 ft. The 2 ft x 6 ft barricade stands at its front edge.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'Port B is 4 in wide and 12 in high, its bottom 4 ft above the ground.', font=F(14), fill=gray, anchor='lm')
stack([o.img], out)
