# CM 25-03 Let Him Cook. Built on scene.py: whole stage, then the target row enlarged.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
AREA = [(0, 0), (22, 0), (22, 4), (4, 4), (4, 12), (0, 12)]
START = (2, 12)
WALLS = [(4, 4, 4, 12), (4, 12, 4, 20), (10, 4, 18, 4), (10, 12, 18, 12)]
o = Scene(800, 20.5, 130, 640)
o.grid(-4, 28, -4, 32)
o.area(AREA); o.label((2, 5.6), 'Shooting\narea', size=15, col=gray)
# T5: its left leg sits directly up-range of the strip's right edge, 24 ft from the strip's back edge
o.dashed((22, 4), (22, 28)); o.dashed((22, 28), (24.0, 28), dash=6, gap=5)
# the row T1 to T4 stand on
o.dashed((0.6, 20), (19.0, 20), col=(150, 160, 154, 200))
o.target(23, 28, 'T5'); o.target(18, 20, 'T4'); o.target(9, 20, 'T3'); o.target(6, 20, 'T2'); o.target(2, 20, 'T1')
for w in (WALLS[3], WALLS[2], WALLS[1], WALLS[0]): o.wall(*w, 8)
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
# front-to-back spacing: lower wall to upper wall to the target row, measured on the left of the walls
for yy in (4, 12): o.dashed((10, yy), (7.2, yy))
o.dashed((9, 20), (7.2, 20))
o.arrow((7.6, 4.1), (7.6, 11.9)); o.label((8.0, 8), '8 ft', 'lm', size=20)
o.arrow((7.6, 12.1), (7.6, 19.9)); o.label((8.0, 16), '8 ft', 'lm', size=20)
o.d.text(o.U(19.4, 20), 'target row', font=F(14), fill=gray, anchor='lm')
# the long wall is two 8 ft sections: arrows drawn along its face
for (y0_, y1_) in ((4, 12), (12, 20)):
    o.arrow((4, y0_ + 0.2, 2.2), (4, y1_ - 0.2, 2.2)); o.label((4.4, (y0_ + y1_) / 2, 2.2), '8 ft', 'lm', size=20)
# each barrier: 8 ft wide (arrow across its face) and 8 ft tall
for (yy) in (4, 12):
    o.arrow((10.15, yy, 4), (17.85, yy, 4)); o.label((14, yy, 5.4), '8 ft wide', size=19, col=(20, 28, 24))
o.arrow((18.7, 12, 0.05), (18.7, 12, 7.95)); o.label((19.15, 12, 4), '8 ft tall', 'lm', size=19)
# T5: 24 ft along the line up from the strip's right edge
o.arrow((22, 4.3), (22, 27.7)); o.label((22.4, 21), '24 ft', 'lm')
o.d.ellipse((*(c - 5 for c in o.U(22, 28)), *(c + 5 for c in o.U(22, 28))), fill=amber)
for xm in (1.25, 2.75): o.label((xm, 12), 'X', size=22)
d = o.d
d.text((14, o.H - 74), 'Gray panels are 8-ft walls; the long wall is two of them end to end.', font=F(15), fill=gray, anchor='lm')
d.text((14, o.H - 54), "T5's left leg (dot) lines up with the strip's right edge.", font=F(15), fill=gray, anchor='lm')
d.text((14, o.H - 34), 'Start marks: 18 in apart, centered on the up-range line (X).', font=F(15), fill=gray, anchor='lm')
d.text((14, o.H - 14), 'The target row is enlarged below.', font=F(15), fill=gray, anchor='lm')
# ---------------- target row, enlarged ----------------
e = Scene(470, 34, 105, 410, 'Target row, enlarged', YO=14)
e.dashed((1, 20), (19.4, 20), col=(150, 160, 154, 200))
for xx, nm in ((2, 'T1'), (6, 'T2'), (9, 'T3'), (18, 'T4')): e.target(xx, 20, nm)
e.wall(4, 14.4, 4, 20.0)
for x_, ylow in ((3, 18.7), (5, 18.7), (8, 17.4), (17, 16.1)): e.dashed((x_, 19.9), (x_, ylow - 0.2))
e.dashed((4, 19.9), (4, 18.5))
e.arrow((3.05, 18.7), (3.95, 18.7), sz=7); e.label((2.6, 18.7), '1 ft', 'rm', size=20)
e.arrow((4.05, 18.7), (4.95, 18.7), sz=7); e.label((5.4, 18.7), '1 ft', 'lm', size=20)
e.arrow((4.05, 17.4), (7.95, 17.4)); e.label((6.6, 16.6), '4 ft')
e.arrow((5.05, 16.1), (16.95, 16.1)); e.label((11, 15.2), '12 ft')
for lx in (3, 5, 8, 17):  # the stand leg each measurement uses
    c = e.U(lx, 20); e.d.ellipse((c[0] - 6, c[1] - 6, c[0] + 6, c[1] + 6), fill=amber)
e.d.text((14, e.H - 16), 'Dots mark the stand leg each measurement starts or ends on.', font=F(15), fill=gray, anchor='lm')
stack([o.img, e.img], 'assets/ui/uspsa-25-03-setup.png')
