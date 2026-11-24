# CM 25-07 Absolute Cinema. Built on scene.py. Positions from the brief's build diagram (feet): a homography fitted to the red floor
# outline (20 ft bottom, 12 ft right side, 8 ft walls) then used to place targets, walls and the barrel stack; printed numbers kept as printed.
# Shooting area: a 20 x 4 ft strip along the front plus a 4 ft wide column up the right side to 12 ft. Four 8 ft walls form a box behind
# the strip: left wall (x 0, y 4..12), front wall (y 4, x 0..8), back wall (y 12, x 4..12), right wall (x 16, y 4..12).
# Barrel stack at the back wall's left end. T3 has hard covers left and right of the A zone; T6/T7 are a stack with a no-shoot between them
# and a hard cover on the bottom target. T3 points at the front wall's right end (8, 4); T4 and T5 point at the area's back right corner (20, 12).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
import math
LEG = 0.9
AREA = [(0, 0), (20, 0), (20, 12), (16, 12), (16, 4), (8, 4), (0, 4)]
WALLS = [(4, 12, 12, 12), (16, 4, 16, 12), (0, 4, 0, 12), (0, 4, 8, 4)]      # far to near
LINE = 4                                                                      # the up-range reference line (x)
T = {'T1': (-6 - LEG, 12, None), 'T2': (-2 - LEG, 12, None), 'T3': (1 + LEG, 12.4, 'sides'), 'T4': (LINE, 18, None), 'T5': (LINE, 24, None), 'T6/T7': (13 + LEG, 12, 'stack')}
AIM = {'T3': (8, 4), 'T4': (20, 12), 'T5': (20, 12)}
AREA_LBL = ((18, 7.6), (18, 6.2))
# straight legs at the cant first approved (user, 2026-11-24, the 18-09 rule). T3 by its measured left (front) foot, 1 ft from the left
# wall on the row line; T4 and T5 (no leg named) with the middle of the stand on their spot on the barrel line.
SL = dict(cant='R', straight_legs=True, foot='front')
def placed(s, nm):
    if nm == 'T3': return (1, 12)
    x, y = T[nm][:2]; mx, my = s.target(x, y, None, dry=True, **SL); return (2 * x - mx, 2 * y - my)
def mid(s, nm): return s.target(*placed(s, nm), None, dry=True, cover=T[nm][2], **SL)
def tag(s, p, text, anchor='mm', size=18):
    x, y = s.U(*p); f = F(size); l, t_, r, b = s.d.textbbox((x, y), text, font=f, anchor=anchor)
    s.d.rectangle((l - 4, t_ - 2, r + 4, b + 2), fill=(10, 22, 19, 225)); s.d.text((x, y), text, font=f, fill=amber, anchor=anchor)
def base(s, aim=True, right=True, pre=None):
    s.grid(-12, 24, -4, 28)
    s.area(AREA)
    if aim:
        s.label((18, 7.6), 'Shooting', size=12, col=gray); s.label((18, 6.2), 'area', size=12, col=gray)
        for nm, (tx, ty) in AIM.items():
            s.aim_line(mid(s, nm), (tx, ty), start=20, step=22)   # from the middle of the stand; arrowhead (user, 2026-11-23)
    if pre: pre(s)          # measurement lines that should pass behind the targets
    s.target(*placed(s, 'T5'), 'T5', **SL); s.target(*placed(s, 'T4'), 'T4', **SL)
    s.barrels(LINE, 12.9)
    s.wall(*WALLS[0], h=6, a=70, shadow=False)
    if right: s.target(*T['T6/T7'][:2], 'T6/T7', cover='stack')
    for w in WALLS[1:]: s.wall(*w, h=6, a=70, shadow=False)
    s.target(*T['T1'][:2], 'T1'); s.target(*T['T2'][:2], 'T2'); s.target(*placed(s, 'T3'), 'T3', cover='sides', **SL)
# ---------------- whole stage ----------------
o = Scene(620, 19, 200, 540)
base(o)
def area_dims(s):
    s.dashed((0, 0), (0, -1.9)); s.dashed((20, 0), (20, -1.9)); s.arrow((0.1, -1.6), (19.9, -1.6)); tag(s, (10, -2.7), '20 ft', size=20)
    s.dashed((20, 0), (22.0, 0)); s.dashed((20, 12), (22.0, 12)); s.arrow((21.6, 0.1), (21.6, 11.9)); tag(s, (21.9, 6), '12 ft', 'lm', size=20)
    s.dashed((0, 0), (-1.9, 0)); s.dashed((0, 4), (-1.9, 4)); s.arrow((-1.5, 0.1), (-1.5, 3.9)); tag(s, (-1.9, 2), '4 ft', 'rm', size=20)
    for xx in (0, 8, 16): s.dashed((xx, 4), (xx, 2.0))
    s.arrow((0.1, 2.5), (7.9, 2.5), sz=9); tag(s, (4, 1.5), '8 ft', size=18)
    s.arrow((8.1, 2.5), (15.9, 2.5), sz=9); tag(s, (12, 1.5), '8 ft', size=18)
area_dims(o)
o.dashed((12, 12), (12, 10.4)); o.dashed((13, 12), (13, 10.4)); o.arrow((12.05, 10.8), (12.95, 10.8), sz=6); tag(o, (12.5, 9.7), '1 ft', size=14)
o.d.text((14, o.H - 16), 'Dotted lines show where T3, T4 and T5 point.', font=F(14), fill=gray, anchor='lm')
# ---------------- left side, enlarged ----------------
def pre(e):
    e.dashed((LINE, 12.9), (LINE, 24), col=(150, 160, 154, 150))
    e.dashed((-0.6, 12), (3.0, 12)); e.dashed((-0.6, 24), (3.0, 24)); e.arrow((-0.6, 12.3), (-0.6, 23.7)); tag(e, (-0.9, 20.5), '12 ft', 'rm', size=20)
e = Scene(770, 32, 345, 700, 'Left side, enlarged', YO=4)
base(e, aim=False, right=False, pre=pre)
for xx in (-6, -2, 0): e.dashed((xx, 12), (xx, 9.6))
e.dashed((1, 12), (1, 11.2)); e.dashed((LINE, 12), (LINE, 9.6))
# one row of measurements along the front of the left side: 6 ft, then the 5 ft space T3 sits in (left wall to the barrel line)
e.arrow((-5.9, 9.9), (-0.1, 9.9)); tag(e, (-3, 10.75), '6 ft', size=20)
e.arrow((0.1, 9.9), (LINE - 0.1, 9.9)); tag(e, (2.4, 10.75), '5 ft', size=20)
e.arrow((-1.9, 11.6), (-0.1, 11.6), sz=8); tag(e, (-1.0, 10.75), '2 ft', size=16)
e.arrow((0.1, 11.6), (0.9, 11.6), sz=6); tag(e, (0.5, 10.75), '1 ft', size=14)
e.dashed((8, 4), (9.8, 4)); e.dashed((12, 12), (9.8, 12)); e.arrow((9.4, 4.2), (9.4, 11.8)); tag(e, (9.9, 8), '8 ft', 'lm', size=20)
# The barrels' purpose is in the setup notes, so this panel has no caption; its empty band is trimmed.
e.img = e.img.crop((0, 0, e.img.width, e.H - 28))
stack([o.img, e.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-25-07-setup.png')
