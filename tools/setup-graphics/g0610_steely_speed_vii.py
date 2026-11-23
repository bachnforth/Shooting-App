# CM 06-10 Steely Speed VII. Built on scene.py: one whole-stage drawing at true height.
# Feet: x across the range with the centerline at 0, y up-range from the up-range edge of Box A (the barricade line, 36 ft line).
# Printed numbers kept as printed: popper row 36 ft from the barricade, poppers 2 ft on center and centered on the barricade,
# barricade 2 ft x 6 ft, Box A 2 ft x 3 ft, hand X's 60 in above the ground, 12 in apart, each 6 in in from an edge.
# Order left to right as in the brief's picture: USP1, PP1, USP2, PP2, USP3, PP3 (USP = the mini-poppers).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
GUIDE = (150, 160, 154, 200)
ROW, EDGE_A = 36, 0
ORDER = [('USP1', True), ('PP1', False), ('USP2', True), ('PP2', False), ('USP3', True), ('PP3', False)]
XS = [(i - 2.5) * 2.0 for i in range(6)]

o = Scene(800, 20, 420, 760, YO=-4, zs=1.0, tw=1.9)
o.grid(-14, 14, -4, 40)
o.dashed((0, -3.0), (0, ROW - 3.7), col=(150, 160, 154, 170)); o.dashed((0, ROW - 2.1), (0, ROW + 1.0), col=(150, 160, 154, 170))   # broken around the middle 2 ft
o.label((0.55, 14), 'centerline', 'lm', size=14, col=gray)
o.dashed((-12.0, ROW), (8.0, ROW), col=GUIDE); o.dashed((-12.0, EDGE_A), (-1.3, EDGE_A), col=GUIDE)
o.area([(-1, -3), (1, -3), (1, 0), (-1, 0)])
o.label((1.5, -1.5), 'Box A', 'lm', size=17, col=light)
o.wall(-1, EDGE_A, 1, EDGE_A, h=6, a=150)
for xm in (-0.5, 0.5):                     # the hand X's: 60 in up, 12 in apart, 6 in in from each edge
    px, py = o.U(xm, EDGE_A, 5.0); o.d.text((px, py), 'X', font=F(15), fill=amber, anchor='mm')
for (nm, mini), x in zip(ORDER, XS):
    o.popper(x, ROW, '', mini=mini)
    o.label((x + (0.25 if mini else -0.1), ROW + (3.75 if mini else 5.3)), nm, size=15, col=light)
for x in XS: o.dashed((x, ROW - 1.0), (x, ROW - 2.4))           # 2 ft on center, below the row
for a, b in zip(XS, XS[1:]):
    o.arrow((a + 0.05, ROW - 2.0), (b - 0.05, ROW - 2.0), sz=7); o.label(((a + b) / 2, ROW - 2.8), '2 ft', size=14)
o.arrow((-12.0, EDGE_A + 0.3), (-12.0, ROW - 0.3)); o.label((-12.5, 14), '36 ft', 'rm')
o.d.text((14, o.H - 14), 'Box A is 2 ft x 3 ft. The barricade in front of it is 2 ft x 6 ft.', font=F(14), fill=gray, anchor='lm')
stack([o.img], 'assets/ui/uspsa-06-10-setup.png')
