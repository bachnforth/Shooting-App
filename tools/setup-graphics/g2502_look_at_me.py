# CM 25-02 Look at Me I Am the Captain Now. Built on scene.py: whole stage, then the target row enlarged.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
AREA = [(0, 0), (4, 0), (4, 12), (-8, 12), (-8, 8), (0, 8)]
START = (2, 1.6)
def aim(s):
    (ax0, ay0), (ax1, ay1) = s.U(-2, 24), s.U(-8, 12.3); L_ = math.hypot(ax1 - ax0, ay1 - ay0); ux_, uy_ = (ax1 - ax0) / L_, (ay1 - ay0) / L_
    for i_ in range(int(L_ // 9)):
        if i_ % 2 == 0: s.d.line((ax0 + ux_ * i_ * 9, ay0 + uy_ * i_ * 9, ax0 + ux_ * (i_ * 9 + 5), ay0 + uy_ * (i_ * 9 + 5)), fill=light, width=3)
    s.head((ax1, ay1), (ax0, ay0), light, 11)
# ---------------- whole stage ----------------
o = Scene(1190, 26, 447, 1015)
o.grid(-12, 12, -4, 44)
o.area(AREA); o.label((-3, 10), 'Shooting area', size=18, col=gray)
o.dashed((-8, 12), (-8, 42)); aim(o)
o.target(-8, 42, 'T1'); o.target(-2, 24, 'T2', cant='L'); o.target(3, 24, 'T3'); o.wall(-3, 20, 1, 20)
o.target(8, 19.2, 'T5'); o.target(6, 19.2, 'T4', cover='rside'); o.wall(4, 12, 4, 20); o.wall(4, 4, 4, 12)
o.dashed((-8, 12), (-9.9, 12)); o.dashed((-8, 42), (-9.9, 42)); o.arrow((-9.5, 12.2), (-9.5, 41.8)); o.label((-10.0, 27), '30 ft', 'rm')
o.dashed((0, 0), (0, -1.9)); o.dashed((4, 0), (4, -1.9)); o.arrow((0.1, -1.6), (3.9, -1.6)); o.label((2, -3.3), '4 ft')
o.dashed((0, 0), (-2.3, 0)); o.dashed((0, 8), (-2.3, 8)); o.arrow((-1.9, 0.1), (-1.9, 7.9)); o.label((-2.4, 3.0), '8 ft deep', 'rm', size=20)
o.dashed((-8, 8), (-8, 6.2)); o.dashed((0, 8), (0, 6.2)); o.arrow((-7.9, 6.5), (-0.1, 6.5)); o.label((-5.2, 5.2), '8 ft wide', size=20)
o.dashed((-8, 12), (-8, 13.9)); o.dashed((4, 12), (4, 13.9)); o.arrow((-7.9, 13.5), (3.9, 13.5)); o.label((-2, 14.9), '12 ft')
for yy in (0, 4, 12, 20): o.dashed((4, yy), (1.9, yy))
o.arrow((2.5, 0.1), (2.5, 3.9)); o.label((2.1, 2), '4 ft', 'rm', size=20)
o.arrow((2.5, 4.1), (2.5, 11.9)); o.label((2.1, 8), '8 ft', 'rm', size=20)
o.arrow((2.5, 12.1), (2.5, 19.9)); o.label((2.1, 16), '8 ft', 'rm', size=20)
o.d.text((14, o.H - 56), 'T2 (dotted line) is aimed at the front left corner. T1 is 30 ft past that corner.', font=F(15), fill=gray, anchor='lm')
o.d.text((14, o.H - 36), 'Gray panels are the vision barriers (long wall: two panels end to end; T2 wall: one panel).', font=F(15), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'The target area is enlarged below.', font=F(15), fill=gray, anchor='lm')
# ---------------- target row, enlarged ----------------
e = Scene(790, 38, 378, 760, 'Target area, enlarged', YO=13, dep=0.8, zs=1.0, tw=1.9)
ya = e.U(0, 24)[1] - e.TH - 70
bxs = {k: e.U(k, 24)[0] for k in (-2, 1, 2)}
for k in (-2, 1, 2):
    for t in range(0, int(e.U(0, 24)[1] - ya - 8), 20): e.d.line((bxs[k], ya + t, bxs[k], ya + t + 11), fill=line, width=2)
e.wall(4, 15.4, 4, 20.0)
e.target(-2, 24, 'T2', cant='L'); e.target(3, 24, 'T3'); e.wall(-3, 20, 1, 20, a=185)
e.target(8, 19.2, 'T5'); e.target(6, 19.2, 'T4', cover='rside')
e.d.line((bxs[-2], ya, bxs[1], ya), fill=amber, width=3); e.head((bxs[1], ya), (bxs[-2], ya)); e.head((bxs[-2], ya), (bxs[1], ya))
e.d.line((bxs[1], ya, bxs[2], ya), fill=amber, width=3); e.head((bxs[2], ya), (bxs[1], ya), sz=8); e.head((bxs[1], ya), (bxs[2], ya), sz=8)
# numbers under the arrows, and a caption naming what each guide line marks
e.d.text(((bxs[-2] + bxs[1]) / 2, ya + 17), '3 ft', font=F(22), fill=amber, anchor='mm')
e.d.text(((bxs[1] + bxs[2]) / 2, ya + 15), '1 ft', font=F(17), fill=amber, anchor='mm')
e.d.text((bxs[-2], ya - 32), "T2's center", font=F(15), fill=light, anchor='mm')
e.d.text((bxs[1] - 5, ya - 12), "wall's right end", font=F(15), fill=light, anchor='rm')
e.d.text((bxs[2] + 5, ya - 12), "T3's near leg", font=F(15), fill=light, anchor='lm')
for xx in (-3, 1, 4): e.dashed((xx, 19.9), (xx, 17.5))
e.arrow((-2.9, 18.0), (0.9, 18.0)); e.label((-1, 17.0), '4 ft')
e.arrow((1.1, 18.0), (3.9, 18.0)); e.label((2.5, 17.0), '3 ft')
e.dashed((-3, 20), (-4.2, 20)); e.dashed((-2.7, 24), (-4.2, 24)); e.arrow((-3.95, 20.1), (-3.95, 23.9)); e.label((-4.3, 22), '4 ft', 'rm')
e.dashed((5, 19.2), (5, 16.0)); e.arrow((4.05, 16.4), (4.95, 16.4), sz=8); e.label((5.15, 16.4), '1 ft', 'lm', size=20)
e.dashed((7, 19.2), (7, 14.4)); e.arrow((4.05, 14.8), (6.95, 14.8)); e.label((5.5, 13.8), '3 ft')
stack([o.img, e.img], 'assets/ui/uspsa-25-02-setup.png')
