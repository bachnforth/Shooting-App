# CM 13-04 The Roscoe Rattle. Built on scene.py. Target line 27 ft from Area A (3 x 3 ft).
# T2 sits between two no-shoots whose inner edges line up with T2's C zone (C zone is 12 in wide, so the
# no-shoots are centered 15 in either side of T2); T1 and T3 are 6 ft edge to edge from that array.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
Y = 30                      # target line (box far edge is at y = 3)
NS = 1.25                   # no-shoot offset from T2's center (ft)
EDGE = NS + 0.75            # outer edge of the array
T1X, T3X = -(EDGE + 6 + 0.75), (EDGE + 6 + 0.75)
s = Scene(950, 26, 418, 790)
s.grid(-12, 12, -4, 32)
BOX = [(-1.5, 0), (1.5, 0), (1.5, 3), (-1.5, 3)]
s.area(BOX); s.label((0, 1.5), 'Area A', size=18, col=gray)
s.dashed((0, 3), (0, Y - 0.5), col=(150, 160, 154, 200))
# no-shoots first (behind T2), each with an amber X
for sx in (-NS, NS):
    s.target(sx, Y, '', shadow=True)
s.target(0, Y, 'T2'); s.target(T1X, Y, 'T1'); s.target(T3X, Y, 'T3')
for sx in (-NS, NS):
    a = s.U(sx, Y, 0.8); b = s.U(sx, Y, 4.2)
    for (p, q) in (((a[0] - 24, a[1]), (b[0] + 24, b[1])), ((a[0] + 24, a[1]), (b[0] - 24, b[1]))):
        s.d.line((*p, *q), fill=amber, width=5)
s.d.text((s.U(-NS, Y)[0] - 40, s.U(0, Y)[1] - s.TH - 16), 'no-shoot', font=F(16), fill=amber, anchor='mm')
s.d.text((s.U(NS, Y)[0] + 40, s.U(0, Y)[1] - s.TH - 16), 'no-shoot', font=F(16), fill=amber, anchor='mm')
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
