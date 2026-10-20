# CM 25-05 It's All Porta the Plan. Built on scene.py. Positions from the build diagram (feet): x right, y up-range from the shooting area's
# front-left corner A (0, 0), with the area's boundary running down-range (negative y). Printed numbers kept as printed.
# Shooting area: a 16 x 4 ft strip (x 0..16, y -4..0), a 4 x 4 ft step below it (x 12..16, y -8..-4) and a 12 x 4 ft block (x 12..24, y -12..-8).
# Walls: front wall (y 0, x 8..16), right wall (x 16, y 0..8), back wall (y 18, x 8..16). T2/T3 stand behind the back wall; the poppers are 21 ft past it.
# T1 and T4 point at A; T5 at the area's inside corner (16, -8); T6 at its front right corner (24, -8).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
import math
LEG = 0.9
AREA = [(0, 0), (16, 0), (16, -8), (24, -8), (24, -12), (12, -12), (12, -4), (0, -4)]
WALLS_FAR = [(8, 18, 16, 18)]
WALLS = [(16, 0, 16, 8), (8, 0, 16, 0)]
T = {'T1': (-7 - LEG, 18, None), 'T2': (8 + LEG, 26, 'nsR'), 'T3': (16 - LEG, 26, 'nsL'), 'T4': (13 - LEG, 8, None), 'T5': (28 + LEG, 12, None), 'T6': (32 + LEG, 4, None)}
AIM = {'T1': (0, 0), 'T4': (0, 0), 'T5': (16, -8), 'T6': (24, -8)}
CANT = {'T1': 'R', 'T4': 'L', 'T5': 'L', 'T6': 'L'}      # turned targets use the canted art
POP = [('P1', 4, 39, True), ('P2', 7, 39, False), ('P3', 19, 39, False), ('P4', 22, 39, True)]
def tag(s, p, text, anchor='mm', size=18):
    x, y = s.U(*p); f = F(size); l, t_, r, b = s.d.textbbox((x, y), text, font=f, anchor=anchor)
    s.d.rectangle((l - 4, t_ - 2, r + 4, b + 2), fill=(10, 22, 19, 225)); s.d.text((x, y), text, font=f, fill=amber, anchor=anchor)
def aim_dots(s, names):
    for nm in names:
        tx, ty = AIM[nm]; (ax0, ay0), (ax1, ay1) = s.U(T[nm][0], T[nm][1]), s.U(tx, ty); L_ = math.hypot(ax1 - ax0, ay1 - ay0); ux_, uy_ = (ax1 - ax0) / L_, (ay1 - ay0) / L_
        for i_ in range(int((L_ - 24) // 22) + 1):
            px_, py_ = ax0 + ux_ * (18 + i_ * 22), ay0 + uy_ * (18 + i_ * 22); s.d.ellipse((px_ - 2.1, py_ - 2.1, px_ + 2.1, py_ + 2.1), fill=(222, 224, 218, 170))
        s.d.ellipse((ax1 - 4, ay1 - 4, ax1 + 4, ay1 + 4), fill=light)
def base(s, targets, poppers=True, aim=True, pre=None, back=True, front=True):
    s.grid(-12, 36, -16, 44)
    s.area(AREA)
    if aim: aim_dots(s, [n for n in AIM if n in targets])
    if pre: pre(s)
    if poppers:
        for nm, px, py, mini in POP: s.popper(px, py, nm, mini)
    for nm in ('T2', 'T3'):
        if nm in targets: s.target(*T[nm][:2], nm, cover=T[nm][2], cant=CANT.get(nm), dx=(-10 if nm == 'T3' else 0))   # T3's label clear of the arrow beside it
    if back:
        for w in WALLS_FAR: s.wall(*w, h=6, a=70, shadow=False)
    for nm in ('T6', 'T5', 'T4', 'T1'):
        if nm in targets: s.target(*T[nm][:2], nm, cant=CANT.get(nm))
    if front:
        for w in WALLS: s.wall(*w, h=6, a=70, shadow=False)
# ---------------- whole stage ----------------
o = Scene(790, 13.5, 190, 730)
o.YO = -14
base(o, T)
# fault line 51 ft on the left, 5 ft left of A... (reference line, gray) and the 51 ft depth
o.dashed((-2, -12), (-2, 39), col=(150, 160, 154, 150))
o.dashed((-2, -12), (-4.6, -12)); o.dashed((-2, 39), (-4.6, 39)); o.arrow((-4.2, -11.7), (-4.2, 38.7)); tag(o, (-4.6, 13), '51 ft', 'rm', size=18)
# 31 ft from the right wall's far end up to the popper row, and 21 ft from the back wall to the popper row
o.dashed((16, 8), (18.0, 8)); o.dashed((16, 39), (18.0, 39)); o.arrow((17.6, 8.3), (17.6, 38.7)); tag(o, (17.9, 24), '31 ft', 'lm', size=18)
o.dashed((12, 18), (12, 39), col=(150, 160, 154, 150)); o.arrow((12, 18.4), (12, 38.6)); tag(o, (12.0, 35.0), '21 ft', size=16)
d = o.d
d.text((14, o.H - 56), 'Dotted lines show where T1, T4, T5 and T6 point.', font=F(14), fill=gray, anchor='lm')
d.text((14, o.H - 36), 'P1 and P4 are mini-poppers. T2 and T3 each have a no-shoot.', font=F(14), fill=gray, anchor='lm')
d.text((14, o.H - 16), 'The shooting area and the targets are enlarged below.', font=F(14), fill=gray, anchor='lm')
# ---------------- shooting area and right-hand targets, enlarged ----------------
e = Scene(640, 17, 70, 570, 'Shooting area, enlarged', YO=-14)
base(e, ('T4', 'T5', 'T6'), poppers=False, back=False)
def dim_h(s, x0, x1, y, label, off=-1.3, size=18, **k):   # horizontal arrow between x0 and x1 on row y, number under it
    s.arrow((x0 + 0.1, y), (x1 - 0.1, y), **k); tag(s, ((x0 + x1) / 2, y + off), label, size=size)
def dim_v(s, x, y0, y1, label, side='r', size=18):
    s.arrow((x, y0 + 0.2), (x, y1 - 0.2)); tag(s, (x + (0.4 if side == 'r' else -0.4), (y0 + y1) / 2), label, 'lm' if side == 'r' else 'rm', size=size)
# strip: 8 + 8 along the front edge, 4 ft left side, 12 ft below
for xx in (0, 8, 16): e.dashed((xx, 0), (xx, -1.6))
dim_h(e, 0, 8, -1.2, '8 ft', off=-0.9); dim_h(e, 8, 16, -1.2, '8 ft', off=-0.9)
e.dashed((0, 0), (-1.8, 0)); e.dashed((0, -4), (-1.8, -4)); dim_v(e, -1.4, -4, 0, '4 ft', 'l', size=18)
e.dashed((0, -4), (0, -5.8)); e.dashed((12, -4), (12, -5.8)); dim_h(e, 0, 12, -5.4, '12 ft', off=-0.9)
e.dashed((12, -4), (10.2, -4)); e.dashed((12, -12), (10.2, -12)); dim_v(e, 10.6, -12, -4, '8 ft', 'l', size=18)
e.dashed((12, -8), (12, -6.6)); dim_h(e, 12, 16, -6.9, '4 ft', off=-0.9, size=16)
e.dashed((16, 0), (17.8, 0)); e.dashed((16, -8), (17.8, -8)); dim_v(e, 17.4, -8, 0, '8 ft', 'r', size=18)
e.dashed((16, -8), (16, -9.6)); e.dashed((24, -8), (24, -9.6)); dim_h(e, 16, 24, -9.3, '8 ft', off=-0.9)
e.dashed((24, -8), (25.6, -8)); e.dashed((24, -12), (25.6, -12)); dim_v(e, 25.2, -12, -8, '4 ft', 'r', size=16)
e.dashed((12, -12), (12, -13.8)); e.dashed((24, -12), (24, -13.8)); dim_h(e, 12, 24, -13.4, '12 ft', off=-0.9)
# targets on the right: T5 12 ft from the right wall's end and 4 ft behind the 8 ft line; T6 16 ft and 4 ft in front of it; T4 3 ft from the wall
e.dashed((16, 8), (30, 8), col=(150, 160, 154, 150))
e.dashed((16, 8), (16, 12.6)); e.dashed((28, 8), (28, 12.6)); dim_h(e, 16, 28, 11.4, '12 ft', off=0.0, size=18)
e.dashed((28, 8), (28, 12)); dim_v(e, 27.4, 8, 12, '4 ft', 'l', size=16)
e.dashed((32, 4), (32, 8)); dim_v(e, 31.4, 4, 8, '4 ft', 'l', size=16)
e.dashed((16, 4), (31.6, 4), col=(150, 160, 154, 150)); dim_h(e, 16, 32, 2.6, '16 ft', off=-0.9)
e.dashed((13, 8), (13, 6.6)); dim_h(e, 13, 16, 6.9, '3 ft', off=-0.9, size=16)
e.d.text((14, e.H - 16), 'The upper targets and the back wall are enlarged below.', font=F(15), fill=gray, anchor='lm')
# ---------------- upper area, enlarged ----------------
u = Scene(600, 19, 250, 545, 'Upper targets, enlarged', YO=14)
base(u, ('T1', 'T2', 'T3'), aim=False, front=False)
for xx, yy in ((-7, 18), (8, 18), (16, 18)): u.dashed((xx, yy), (xx, 16.0))
dim_h(u, -7, 8, 16.6, '15 ft', off=-1.0); dim_h(u, 8, 16, 16.6, '8 ft', off=-1.0)
u.dashed((16, 18), (17.8, 18)); u.dashed((16, 26), (17.8, 26)); u.arrow((17.4, 18.3), (17.4, 25.7)); tag(u, (17.8, 22), '8 ft', 'lm', size=18)
# popper row
for xx in (4, 7, 16, 19, 22): u.dashed((xx, 39), (xx, 37.0))
dim_h(u, 4, 7, 37.4, '3 ft', off=-1.0, size=16); dim_h(u, 7, 16, 37.4, '9 ft', off=-1.0); dim_h(u, 16, 19, 37.4, '3 ft', off=-1.0, size=16); dim_h(u, 19, 22, 37.4, '3 ft', off=-1.0, size=16)
u.d.text((14, u.H - 16), 'T2 and T3 stand behind the back wall.', font=F(14), fill=gray, anchor='lm')
stack([o.img, e.img, u.img], 'assets/ui/uspsa-25-05-setup.png')
