# CM 25-03 Let Him Cook. Built on scene.py: whole stage, then the target row enlarged.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
AREA = [(0, 0), (22, 0), (22, 4), (4, 4), (4, 12), (0, 12)]
START = (2, 12)
WALLS = [(4, 4, 4, 12), (4, 12, 4, 20), (10, 4, 18, 4), (10, 12, 18, 12)]
o = Scene(775, 20.5, 130, 622)
o.grid(-4, 28, -4, 32)
o.area(AREA); o.label((2, 5.6), 'Shooting\narea', size=15, col=gray)
o.blocked(START, [w + (8,) for w in WALLS], 31)
# guides behind the targets
o.dashed((22, 4), (24.9, 4)); o.dashed((23, 28), (24.9, 28)); o.arrow((24.6, 4.2), (24.6, 27.8)); o.label((25.0, 16), '24 ft', 'lm')
for (a, b) in ((23, 28),):
    pass
o.target(23, 28, 'T5'); o.target(18, 20, 'T4'); o.target(9, 20, 'T3'); o.target(6, 20, 'T2'); o.target(2, 20, 'T1')
for w in (WALLS[3], WALLS[2], WALLS[1], WALLS[0]): o.wall(*w, 8)
o.person(START)
# strip and column
o.dashed((0, 0), (0, -1.9)); o.dashed((22, 0), (22, -1.9)); o.arrow((0.1, -1.6), (21.9, -1.6)); o.label((11, -3.3), '22 ft')
o.dashed((0, 0), (-2.3, 0)); o.dashed((0, 12), (-2.3, 12)); o.arrow((-1.9, 0.1), (-1.9, 11.9)); o.label((-2.4, 6), '12 ft', 'rm')
o.arrow((0.1, 7.7), (3.9, 7.7)); o.label((2, 8.8), '4 ft', size=20)
o.dashed((22, 0), (23.7, 0)); o.arrow((23.3, 0.1), (23.3, 3.9)); o.label((23.8, 2), '4 ft', 'lm')
# wall spacing along the front of the strip
for xx in (4, 10, 18): o.dashed((xx, 4), (xx, 1.6))
o.dashed((22, 4), (22, 1.6))
o.arrow((4.1, 2.0), (9.9, 2.0)); o.label((7, 0.9), '6 ft', size=20)
o.arrow((10.1, 2.0), (17.9, 2.0)); o.label((14, 0.9), '8 ft', size=20)
o.arrow((18.1, 2.0), (21.9, 2.0)); o.label((20, 0.9), '4 ft', size=20)
# gaps between the walls and up to T4
for yy in (4, 12, 20): o.dashed((18, yy), (20.2, yy))
o.arrow((19.8, 4.1), (19.8, 11.9)); o.label((20.3, 8), '8 ft', 'lm')
o.arrow((19.8, 12.1), (19.8, 19.9)); o.label((20.3, 16), '8 ft', 'lm')
d = o.d
d.text((14, o.H - 74), 'Amber shading is out of sight from the X (the person is 5 ft 10 in).', font=F(15), fill=gray, anchor='lm')
d.text((14, o.H - 54), 'Gray panels are 8-ft walls; the long wall is two of them end to end.', font=F(15), fill=gray, anchor='lm')
d.text((14, o.H - 34), 'Start marks: 18 in apart, centered on the up-range line (X).', font=F(15), fill=gray, anchor='lm')
d.text((14, o.H - 14), 'The target row is enlarged below.', font=F(15), fill=gray, anchor='lm')
# ---------------- target row, enlarged ----------------
e = Scene(450, 34, 105, 410, 'Target row, enlarged', YO=14)
for xx, nm in ((2, 'T1'), (6, 'T2'), (9, 'T3'), (18, 'T4')): e.target(xx, 20, nm)
e.wall(4, 14.4, 4, 20.0)
for x_, ylow in ((3, 18.7), (5, 18.7), (8, 17.4), (17, 16.1)): e.dashed((x_, 19.9), (x_, ylow - 0.2))
e.dashed((4, 19.9), (4, 18.5))
e.arrow((3.05, 18.7), (3.95, 18.7), sz=7); e.label((2.6, 18.7), '1 ft', 'rm', size=20)
e.arrow((4.05, 18.7), (4.95, 18.7), sz=7); e.label((5.4, 18.7), '1 ft', 'lm', size=20)
e.arrow((4.05, 17.4), (7.95, 17.4)); e.label((6.6, 16.6), '4 ft')
e.arrow((5.05, 16.1), (16.95, 16.1)); e.label((11, 15.2), '12 ft')
stack([o.img, e.img], 'assets/ui/uspsa-25-03-setup.png')
