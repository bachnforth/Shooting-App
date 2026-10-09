# CM 25-04 We Did Our Homework. Built on scene.py. Positions solved from the brief's build diagram.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
LOW = [(0, 0), (8, 0), (8, 8), (0, 8)]; UP = [(8, 12), (16, 12), (16, 20), (8, 20)]
START = (4, 1.2)
s = Scene(930, 22, 202, 790)
s.grid(-6, 26, -4, 36)
s.area(LOW); s.area(UP)
s.label((4, 6.3), 'Shooting area', size=16, col=gray); s.label((12, 16), 'Shooting\narea', size=18, col=gray)
s.blocked(START, [(0, 4, 0, 12), (8, 12, 8, 20), (8, 20, 16, 20)], 33)
# guides drawn behind the stands
s.dashed((16, 20), (24.4, 20)); s.dashed((16, 28), (24.4, 28)); s.arrow((24, 20.2), (24, 27.8)); s.label((23.6, 24), '8 ft', 'rm')
bx4, by4 = s.U(17, 28); bx5, by5 = s.U(22, 28); ya = by4 - s.TH - 16 - 18 - 26
for bx in (bx4, bx5):
    for k in range(3): s.d.line((bx, ya + 26 + k * 10, bx, ya + 26 + k * 10 + 6), fill=line, width=2)
s.target(1, 32, 'T2'); s.target(17, 28, 'T4'); s.target(22, 28, 'T5'); s.target(6, 24, 'T3')
s.wall(8, 20, 16, 20); s.wall(8, 12, 8, 20)
s.target(-3, 12, 'T1', cover='low'); s.wall(0, 4, 0, 12)
s.person(START)
d = s.d
d.line((bx4, ya, bx5, ya), fill=amber, width=3); s.head((bx5, ya), (bx4, ya)); s.head((bx4, ya), (bx5, ya))
d.text(((bx4 + bx5) / 2, ya - 16), '5 ft, center to center', font=F(22), fill=amber, anchor='mm')
s.dashed((0, 0), (-2.2, 0)); s.dashed((0, 4), (-2.2, 4)); s.arrow((-1.8, 0.1), (-1.8, 3.9)); s.label((-2.3, 2), '4 ft', 'rm')
s.dashed((0, 0), (0, -1.9)); s.dashed((8, 0), (8, -1.9)); s.arrow((0.1, -1.6), (7.9, -1.6)); s.label((4, -3.3), '8 ft')
s.dashed((8, 0), (10.2, 0)); s.dashed((8, 8), (10.2, 8)); s.arrow((9.8, 0.1), (9.8, 7.9)); s.label((10.5, 4), '8 ft', 'lm')
s.dashed((-2, 12), (-2, 10.6)); s.dashed((0, 12), (0, 10.6)); s.arrow((-1.9, 10.9), (-0.1, 10.9)); s.label((-1, 9.5), '2 ft')
s.dashed((0, 12), (0, 32)); s.arrow((0, 12.4), (0, 31.6)); s.label((-0.5, 22), '20 ft', 'rm')
s.dashed((8, 12), (8, 10.2)); s.dashed((16, 12), (16, 10.2)); s.arrow((8.1, 10.5), (15.9, 10.5)); s.label((12, 9.2), '8 ft')
s.dashed((16, 12), (18.3, 12)); s.dashed((16, 20), (18.3, 20)); s.arrow((17.9, 12.1), (17.9, 19.9)); s.label((18.6, 16), '8 ft', 'lm')
s.dashed((8, 20), (8, 24.3)); s.dashed((7, 24), (7, 22.0)); s.arrow((7.04, 22.9), (7.96, 22.9)); s.label((6.7, 22.9), '1 ft', 'rm')
s.dashed((8, 20), (3.2, 20)); s.dashed((7, 24), (3.2, 24)); s.arrow((3.6, 20.1), (3.6, 23.9)); s.label((3.2, 22), '4 ft', 'rm')
d.text((14, s.H - 56), 'Amber shading is out of sight from the X (the person is 5 ft 10 in).', font=F(15), fill=gray, anchor='lm')
d.text((14, s.H - 36), 'Gray panels are 8-ft walls. T1 hard cover starts at the bottom of the A-zone.', font=F(15), fill=gray, anchor='lm')
d.text((14, s.H - 16), 'Start anywhere inside either shooting area.', font=F(15), fill=gray, anchor='lm')
s.img.save('assets/ui/uspsa-25-04-setup.png'); print(s.img.size, round(s.img.size[0] / s.img.size[1], 3))
