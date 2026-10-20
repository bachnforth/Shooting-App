# CM 25-09 Descent Into Madness. Built on scene.py. Positions from the brief's build diagram (feet):
# Box A is 3 x 3 ft. A dashed reference line runs up-range from the box's front left corner (x = 0) for 36 ft to T1's row.
# T1..T4 stand 6 ft apart front to back (rows at 39, 33, 27 and 21 ft from the box's back edge); their LEFT legs are
# 0, 2, 3 ft 8 in and 5 ft to the right of that line. Every target is pointed at the front left corner of Box A.
# Hard covers: T1 and T3 left of the A zone, T2 and T4 right of the A zone.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
import math
LEG = 0.9                                   # drawn distance from a stand's centre to its left leg
ROWS = {'T1': (0.0, 39), 'T2': (2.0, 33), 'T3': (11 / 3, 27), 'T4': (5.0, 21)}   # (left leg x, row y)
COVER = {'T1': 'left', 'T2': 'rside', 'T3': 'left', 'T4': 'rside'}
CORNER = (0, 3)
s = Scene(1330, 30, 290, 1150)
s.grid(-6, 10, -4, 44)
s.area([(0, 0), (3, 0), (3, 3), (0, 3)]); s.label((1.5, 1.5), 'Box A', size=20, col=gray)
# where each target is pointed: round dots from its base to the box's front left corner, behind the targets
for nm, (lx, y) in ROWS.items():
    (ax0, ay0), (ax1, ay1) = s.U(lx + LEG, y), s.U(*CORNER)
    L_ = math.hypot(ax1 - ax0, ay1 - ay0); ux_, uy_ = (ax1 - ax0) / L_, (ay1 - ay0) / L_
    for i_ in range(int((L_ - 30) // 24) + 1):
        cx_, cy_ = ax0 + ux_ * (22 + i_ * 24), ay0 + uy_ * (22 + i_ * 24)
        s.d.ellipse((cx_ - 2.1, cy_ - 2.1, cx_ + 2.1, cy_ + 2.1), fill=(222, 224, 218, 170))
c0 = s.U(*CORNER); s.d.ellipse((c0[0] - 5, c0[1] - 5, c0[0] + 5, c0[1] + 5), fill=light)
def tag(p, text, anchor='mm', size=20):
    # amber label on a dark plate so it stays readable over the dotted lines
    x, y = s.U(*p); f = F(size); l, t, r, b = s.d.textbbox((x, y), text, font=f, anchor=anchor)
    s.d.rectangle((l - 4, t - 2, r + 4, b + 2), fill=(10, 22, 19, 215)); s.d.text((x, y), text, font=f, fill=amber, anchor=anchor)
def squash(lx, y):
    return 1.0     # targets are drawn full width; the dotted lines show where they point
for nm in ('T1', 'T2', 'T3', 'T4'):        # farthest first
    lx, y = ROWS[nm]; s.target(lx + LEG, y, nm, cover=COVER[nm], squash=squash(lx, y))
# 36 ft: the reference line, measured outside to the left so it does not run along the dotted lines
s.dashed((0, 3), (-2.3, 3)); s.dashed((0, 39), (-2.3, 39)); s.arrow((-1.9, 3.3), (-1.9, 38.7)); s.label((-2.4, 21), '36 ft', 'rm')
s.dashed((0, 3), (0, 39), col=(150, 160, 154, 120))
# Box A
s.dashed((0, 0), (0, -1.9)); s.dashed((3, 0), (3, -1.9)); s.arrow((0.1, -1.6), (2.9, -1.6)); s.label((1.5, -3.0), '3 ft', size=20)
s.dashed((3, 0), (4.6, 0)); s.dashed((3, 3), (4.6, 3)); s.arrow((4.2, 0.1), (4.2, 2.9)); s.label((4.7, 1.5), '3 ft', 'lm', size=20)
# left leg of each target to the reference line
for nm, lbl in (('T2', '2 ft'), ('T3', '3 ft 8 in'), ('T4', '5 ft')):
    lx, y = ROWS[nm]; ya = y - 1.5
    s.dashed((lx, y), (lx, ya - 0.3)); s.arrow((0.05, ya), (lx - 0.05, ya)); tag((lx / 2 if nm != 'T2' else 1.0, ya - 1.3), lbl)
# 6 ft between the rows, measured on the right of the targets
for yy in (21, 27, 33, 39): s.dashed((ROWS['T4'][0] + 2.9, yy), (9.0, yy))   # starts clear of T4's label
for (y0_, y1_) in ((21, 27), (27, 33), (33, 39)):
    s.arrow((8.6, y0_ + 0.2), (8.6, y1_ - 0.2)); s.label((9.0, (y0_ + y1_) / 2), '6 ft', 'lm', size=20)
# dots on the left legs the measurements use
for nm, (lx, y) in ROWS.items():
    c = s.U(lx, y); s.d.ellipse((c[0] - 6, c[1] - 6, c[0] + 6, c[1] + 6), fill=amber, outline=(10, 20, 17), width=2)
d = s.d
d.text((14, s.H - 76), 'Dotted lines: every target is pointed at the front left corner of Box A.', font=F(15), fill=gray, anchor='lm')
d.text((14, s.H - 56), 'Hard covers: T1 and T3 left of the A zone, T2 and T4 right of the A zone.', font=F(15), fill=gray, anchor='lm')
d.text((14, s.H - 36), 'Dots mark the left stand leg each distance is measured to.', font=F(15), fill=gray, anchor='lm')
d.text((14, s.H - 16), 'Shoot from inside Box A.', font=F(15), fill=gray, anchor='lm')
for _c in check_overlaps(): print('OVERLAP WARNING:', _c)
s.img.save('assets/ui/uspsa-25-09-setup.png'); print(s.img.size, round(s.img.size[0] / s.img.size[1], 3))
