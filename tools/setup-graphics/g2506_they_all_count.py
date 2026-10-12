# CM 25-06 They All Count. Built on scene.py: whole stage, then the near area enlarged. Positions from the brief's build diagram (feet).
# Shooting area: a 4 ft wide, 12 ft deep column with an 11 x 4 ft bar across its top (3 ft to the left of the column, 5 ft to the right... 3 + 5 + 3 along the top edge).
# Four 8 ft walls. Hard covers (below the A zone): T2 (lower target of the T1/T2 stack), T5, T6, T7. T1/T2 stack has a white no-shoot between the two targets.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
import math
LEG = 0.9
AREA = [(0, 0), (4, 0), (4, 12), (8, 12), (8, 16), (-3, 16), (-3, 12), (0, 12)]
WALLS = [(5, 16, 5, 24), (0, 16, 8, 16), (-8, 12, 0, 12), (0, 4, 0, 12)]   # far to near, so nearer panels sit in front
CORNER = (0, 0)
# (centre x, y, cover)
T = {'T1/T2': (-10.9, 12, 'stack'), 'T3': (-8.9, 29, None), 'T4': (-8.9, 49, None),
     'T5': (3 - LEG, 24, 'lowx'), 'T6': (7 + LEG, 24, 'lowx'), 'T7': (13 + LEG, 24, 'lowx')}
def sq(x, y):
    ang = math.atan2(abs(x), y - CORNER[1]); return max(0.74, math.cos(ang))
def tag(s, p, text, anchor='mm', size=18):
    # amber number on a dark plate so it stays readable over walls and guides
    x, y = s.U(*p); f = F(size); l, t_, r, b = s.d.textbbox((x, y), text, font=f, anchor=anchor)
    s.d.rectangle((l - 4, t_ - 2, r + 4, b + 2), fill=(10, 22, 19, 225)); s.d.text((x, y), text, font=f, fill=amber, anchor=anchor)
def aim(s, x, y):
    (ax0, ay0), (ax1, ay1) = s.U(x, y), s.U(*CORNER); L_ = math.hypot(ax1 - ax0, ay1 - ay0); ux_, uy_ = (ax1 - ax0) / L_, (ay1 - ay0) / L_
    for i_ in range(int((L_ - 30) // 24) + 1):
        cx_, cy_ = ax0 + ux_ * (22 + i_ * 24), ay0 + uy_ * (22 + i_ * 24)
        s.d.ellipse((cx_ - 2.1, cy_ - 2.1, cx_ + 2.1, cy_ + 2.1), fill=(222, 224, 218, 170))
def draw_targets(s, names):
    for nm in names:   # farthest first
        x, y, c = T[nm]; s.target(x, y, nm, cover=c, squash=(sq(x, y) if nm in ('T1/T2',) else 1.0))
ORDER = ['T4', 'T3', 'T7', 'T6', 'T5', 'T1/T2']
# ---------------- whole stage ----------------
o = Scene(930, 17, 380, 840)
o.grid(-12, 16, -4, 52)
o.area(AREA); o.label((2, 3), 'Shooting area', size=13, col=gray)
aim(o, T['T1/T2'][0], 12)
for w in WALLS: o.wall(*w, h=6, a=70, shadow=False)
draw_targets(o, ORDER)
# 33 ft reference line (x = 0) from the bar's top edge to T4's row
o.dashed((0, 16), (0, 49), col=(150, 160, 154, 150))
o.dashed((-8, 49), (0, 49)); o.dashed((0, 16), (17.0, 16)); o.dashed((0, 49), (17.0, 49)); o.arrow((16.6, 16.3), (16.6, 48.7)); o.label((16.3, 33), '33 ft', 'rm', size=18)
o.dashed((-8, 29), (0, 29)); o.dashed((-8, 49), (0, 49))
o.arrow((-9.6, 29.2), (-9.6, 48.8)); o.label((-10.0, 39), '20 ft', 'rm', size=18)
o.dashed((-8.9 - LEG, 29), (-9.9, 29)); o.dashed((-8.9 - LEG, 49), (-9.9, 49))
o.dashed((-8, 29), (-8, 27.3)); o.dashed((0, 29), (0, 27.3)); o.arrow((-7.9, 27.6), (-0.1, 27.6)); o.label((-4, 26.6), '8 ft', size=18)
o.d.text((14, o.H - 56), 'Dotted line: the T1/T2 stack points at the front left corner.', font=F(15), fill=gray, anchor='lm')
o.d.text((14, o.H - 36), 'Hard covers: T2 (lower target of the stack), T5, T6, T7.', font=F(15), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'The near area is enlarged below.', font=F(15), fill=gray, anchor='lm')
# ---------------- near area, enlarged ----------------
e = Scene(850, 22, 345, 780, 'Near area, enlarged', YO=-3)
e.grid(-14, 16, -4, 28)
e.area(AREA); e.label((2, 2.2), 'Shooting area', size=14, col=gray)
aim(e, T['T1/T2'][0], 12)
for w in WALLS: e.wall(*w, h=6, a=70, shadow=False)
e.dashed((5, 24), (5, 26.0)); e.dashed((13, 24), (13, 26.0)); e.arrow((5.1, 25.6), (12.9, 25.6)); 
draw_targets(e, ['T7', 'T6', 'T5', 'T1/T2'])
tag(e, (10.6, 26.3), '8 ft', size=18)
# area dims
e.dashed((0, 0), (0, -1.9)); e.dashed((4, 0), (4, -1.9)); e.arrow((0.1, -1.6), (3.9, -1.6)); tag(e, (2, -2.7), '4 ft')
e.dashed((4, 12), (5.6, 12)); e.dashed((4, 0), (5.6, 0)); e.arrow((5.2, 0.1), (5.2, 11.9)); tag(e, (5.5, 6), '12 ft', 'lm', size=20)
e.dashed((8, 12), (9.6, 12)); e.dashed((8, 16), (9.6, 16)); e.arrow((9.2, 12.1), (9.2, 15.9)); tag(e, (9.5, 14), '4 ft', 'lm', size=20)
e.dashed((-3, 16), (-3, 17.7)); e.dashed((0, 16), (0, 17.7)); e.arrow((-2.9, 17.3), (-0.1, 17.3), sz=8); tag(e, (-1.5, 18.3), '3 ft', size=18)
e.dashed((0, 16), (0, 14.5)); e.dashed((5, 16), (5, 14.5)); e.dashed((8, 16), (8, 14.5))
e.arrow((0.1, 15.1), (4.9, 15.1), sz=8); tag(e, (2.5, 14.0), '5 ft', size=18)
e.arrow((5.1, 15.1), (7.9, 15.1), sz=8); tag(e, (6.5, 14.0), '3 ft', size=18)
e.dashed((0, 0), (-1.9, 0)); e.dashed((0, 4), (-1.9, 4)); e.arrow((-1.5, 0.1), (-1.5, 3.9)); tag(e, (-1.9, 2), '4 ft', 'rm', size=20)
# stack to wall
e.dashed((-8, 12), (-8, 10.2)); e.dashed((-10, 12), (-10, 10.2)); e.arrow((-9.9, 10.5), (-8.1, 10.5), sz=8); tag(e, (-9, 9.5), '2 ft', size=18)
# T5 / T6 to the wall line x = 5 (drawn on the floor just above the wall tops, not on the barriers)
for xx in (3, 5, 7): e.dashed((xx, 24), (xx, 22.0))
e.arrow((3.1, 22.4), (4.9, 22.4), sz=8); tag(e, (4.65, 21.7), '2 ft', 'rm', size=16)
e.arrow((5.1, 22.4), (6.9, 22.4), sz=8); tag(e, (5.35, 21.7), '2 ft', 'lm', size=16)
e.d.text((14, e.H - 36), 'Walls are drawn see-through so the floor and the measurements stay visible.', font=F(15), fill=gray, anchor='lm')
e.d.text((14, e.H - 16), 'Dimensions to T3 and T4 (and the 33 ft line) are on the drawing above.', font=F(15), fill=gray, anchor='lm')
stack([o.img, e.img], 'assets/ui/uspsa-25-06-setup.png')
