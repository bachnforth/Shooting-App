# CM 13-04 The Roscoe Rattle. Built on scene.py. Target line 27 ft from Area A (3 x 3 ft).
# T2 sits between two no-shoots whose inner edges line up with T2's C zone (C zone is 12 in wide, so the
# no-shoots are centered 15 in either side of T2); T1 and T3 are 6 ft edge to edge from that array.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
Y = 30                      # target line (box far edge is at y = 3)
NS = 1.5                    # drawn offset of each no-shoot from T2 (a little wider than the true 15 in so T2 stays readable in the drawing)
EDGE = NS + 0.75            # outer edge of the array
T1X, T3X = -(EDGE + 6 + 0.75), (EDGE + 6 + 0.75)
s = Scene(950, 26, 418, 790)
s.grid(-12, 12, -4, 32)
BOX = [(-1.5, 0), (1.5, 0), (1.5, 3), (-1.5, 3)]
s.area(BOX); s.label((0, 1.5), 'Area A', size=18, col=gray)
s.dashed((0, 3), (0, Y - 0.5), col=(150, 160, 154, 200))
# T2 first; the no-shoots stand in front of it (their inner edges line up with T2's C zone, so T2's A and C stay visible)
s.target(0, Y, 'T2'); s.target(T1X, Y, 'T1'); s.target(T3X, Y, 'T3')
s.ns_face(-NS, Y); s.ns_face(NS, Y)                      # the app's standard white no-shoot, in front of T2, no stand
# 6 ft each side, edge to edge
yy = Y - 1.3
for (x0, x1) in ((T1X + 0.75, -EDGE), (EDGE, T3X - 0.75)):
    s.dashed((x0, Y), (x0, yy - 0.3)); s.dashed((x1, Y), (x1, yy - 0.3))
    s.arrow((x0 + 0.05, yy), (x1 - 0.05, yy)); s.label(((x0 + x1) / 2, yy - 1.2), '6 ft')
s.arrow((0, 3.4), (0, Y - 1.0)); s.label((0.5, 16), '27 ft', 'lm')
# box size
s.dashed((-1.5, 0), (-1.5, -1.8)); s.dashed((1.5, 0), (1.5, -1.8)); s.arrow((-1.4, -1.5), (1.4, -1.5)); s.label((0, -3.1), '3 ft')
s.dashed((1.5, 0), (3.2, 0)); s.dashed((1.5, 3), (3.2, 3)); s.arrow((2.8, 0.1), (2.8, 2.9)); s.label((3.3, 1.5), '3 ft', 'lm', size=20)
d = s.d
d.text((14, s.H - 56), 'All targets are 5 ft to the shoulders.', font=F(15), fill=gray, anchor='lm')
d.text((14, s.H - 36), "The no-shoots' inner edges line up with the edges of T2's C zone.", font=F(15), fill=gray, anchor='lm')
d.text((14, s.H - 16), 'Shoot from inside Area A, facing uprange at the start.', font=F(15), fill=gray, anchor='lm')
s.img.save('assets/ui/uspsa-13-04-setup.png'); print(s.img.size, round(s.img.size[0] / s.img.size[1], 3))
