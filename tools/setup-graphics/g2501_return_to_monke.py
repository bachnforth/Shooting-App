# CM 25-01 Return to Monke. Built on scene.py. Positions from the build diagram (feet): x right, y up-range from the shooting area's front-left corner (0, 0).
# A homography fitted to the red outline gives the floor positions; printed numbers are kept as printed.
# Shooting area: a 25 x 4 ft strip along the front plus a 8 x 8 ft block (x 9..17, y 4..12). Walls: a 4 ft front-left wall and 4 ft side wall, a 4 ft wall on the block's
# left (x 9, y 8..12), a 4 ft front-right wall (x 19..23, y 4) and a 16 ft wall (two 8 ft panels, x 23, y 4..20); on the far left an 8 ft wall with a 4 ft return.
# T1 points at (0, 4), T3 at (9, 4), T9 at (25, 4). Hard covers: T2 and T8 both sides, T4 above... (everything below the top of the A zone), T6 below the bottom of the A zone.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
import math
LEG = 0.9
AREA = [(0, 0), (25, 0), (25, 4), (17, 4), (17, 12), (9, 12), (9, 4), (4, 4), (0, 4)]
XL = -14.0                                    # T1, T2 and T3 stand on one line, up the range from each other; the far-left barrier's left side is x = -14
WALLS = [(-14, 15.5, -6, 15.5), (-6, 11.5, -6, 15.5), (23, 12, 23, 20), (23, 4, 23, 12), (9, 8, 9, 12), (0, 4, 0, 8), (0, 4, 4, 4), (19, 4, 23, 4)]
# T1's right side (where its crossbar meets its right leg, per the user), T2 and T3's left leg all stand on the line of the far-left barrier's left side (x = XL), as in the brief (user, 2026-10-17)
T = {'T1': (XL, 14.5, None), 'T2': (XL, 18.5, 'sides'), 'T3': (XL, 27.5, None), 'T4': (-1 - LEG, 8, 'highx'), 'T5': (8 - LEG, 53, None),
     'T6': (23 - LEG, 38, 'lowx'), 'T7': (25 + LEG, 20, None), 'T8': (27 + LEG, 20, 'sides'), 'T9': (41 + LEG, 20, None)}
AIM = {'T1': (0, 4), 'T3': (9, 4), 'T9': (25, 4)}
import os
T2MODE = os.environ.get('T2MODE', 'B')            # user's choice 2026-10-17: B            # how T2 (which faces straight across the range) is drawn: A square-on, B canted, C edge-on
WALLA = int(os.environ.get('WALLA', '215'))
CANT = {'T1': 'R', 'T3': 'R', 'T9': 'L'}           # turned targets use the canted art
if T2MODE == 'B': CANT['T2'] = 'R'
# Straight legs at the first-approved cant (user, 2026-11-24, the 18-09 rule): each turned target's measured leg has its foot on the measured
# spot. T1: its right (back) leg 1 ft toward the shooting area from the far-left barrier's line; T2 (turned a full 90 degrees, so both legs
# are on the line x = XL) keeps its stand centered on that line, near foot 3 ft beyond the barrier's line, as first approved;
# T3: its left (front) leg 12 ft beyond it, T1 to T3 on the line x = XL; T9: its left (back, as it faces left) leg 18 ft from the 16 ft wall.
FOOT = {'T1': ('back', XL, 14.5), 'T2': (None, XL, 18.5), 'T3': ('front', XL, 27.5), 'T9': ('back', 41, 20)}
def cant_at(s, nm, name='', dry=False, **k):
    f, fx, fy = FOOT[nm]
    return s.target(fx, fy, name, cover=T[nm][2], cant=CANT[nm], straight_legs=True, foot=f, dry=dry, **k)
def edge_on(s, x, y, name, dx=0):
    """A target turned a full 90 degrees, seen side-on: the plate's thin edge on a single post (both legs line up), with its foot."""
    s.shadow_target(x, y)
    bx, by = s.U(x, y); k = s.zs * s.S
    post, plate_lo, plate_hi = (130, 128, 120), 2.55, 5.05
    s.d.rectangle((bx - 0.09 * k, by - plate_lo * k, bx + 0.09 * k, by), fill=post, outline=(40, 42, 38))                 # the stand, legs in line
    s.d.line((bx - 0.55 * k, by - 0.02 * k, bx + 0.55 * k, by - 0.02 * k), fill=post, width=max(2, int(0.08 * k)))        # its foot along the ground
    s.d.rectangle((bx - 0.24 * k, by - plate_hi * k, bx + 0.24 * k, by - plate_lo * k), fill=(20, 20, 20), outline=(150, 152, 146))  # plate edge (hard covers both sides)
    s.d.rectangle((bx - 0.08 * k, by - plate_hi * k + 2, bx + 0.08 * k, by - plate_lo * k - 2), fill=(170, 168, 160))       # cardboard between the covers
    if name: s.d.text((bx + dx, by - plate_hi * k - 16), name, font=F(26 if s.S >= 15 else 22), fill=light, anchor='mm')
def tag(s, p, text, anchor='mm', size=18):
    x, y = s.U(*p); f = F(size); l, t_, r, b = s.d.textbbox((x, y), text, font=f, anchor=anchor)
    s.d.rectangle((l - 4, t_ - 2, r + 4, b + 2), fill=(10, 22, 19, 225)); s.d.text((x, y), text, font=f, fill=amber, anchor=anchor)
def dim_h(s, x0, x1, y, label, off=-1.0, size=18, **k):
    s.arrow((x0 + 0.1, y), (x1 - 0.1, y), **k); tag(s, ((x0 + x1) / 2, y + off), label, size=size)
def dim_v(s, x, y0, y1, label, side='r', size=18):
    s.arrow((x, y0 + 0.2), (x, y1 - 0.2)); tag(s, (x + (0.4 if side == 'r' else -0.4), (y0 + y1) / 2), label, 'lm' if side == 'r' else 'rm', size=size)
def aim_dots(s, names):
    for nm in names:
        s.aim_line(cant_at(s, nm, dry=True), AIM[nm], start=18, step=22)   # from the middle of the stand (user, 2026-11-24)
def base(s, targets, walls=WALLS, aim=True, popper=True, pre=None):
    s.grid(-20, 48, -6, 72)
    s.area(AREA)
    if aim: aim_dots(s, [n for n in AIM if n in targets])
    if pre: pre(s)
    items = []
    for w in walls: items.append((max(w[1], w[3]) + 0.01, 'w', w))
    for nm in targets: items.append((T[nm][1], 't', nm))
    if popper: items.append((68, 'p', None))
    for _, kind, v in sorted(items, key=lambda i: -i[0]):
        if kind == 'w': s.wall(*v, h=6, a=(WALLA if v == (-14, 15.5, -6, 15.5) else 70), shadow=False)   # solid in the close-up, so T1 reads as standing in front of it
        elif kind == 't':
            dx = {'T7': -14 if s.S < 15 else 0, 'T8': 14 if s.S < 15 else 0, 'T1': -20 if s.S < 15 else -72, 'T2': -14 if s.S < 15 else 0, 'T6': -30 if s.S < 15 else 0}.get(v, 0)
            if v == 'T2' and T2MODE == 'C': edge_on(s, T[v][0], T[v][1], v, dx=dx)
            elif v in FOOT: cant_at(s, v, '' if (v == 'T1' and s.S >= 15) else v, dx=dx, outline=(v == 'T1'))
            else: s.target(T[v][0], T[v][1], v, cover=T[v][2], dx=dx)
        else: s.popper(0, 68, 'P1')
# ---------------- whole stage ----------------
o = Scene(760, 10, 210, 705)
o.YO = -4
base(o, T, aim=True)                         # dotted lines kept: they show where T1, T3 and T9 point (user, 2026-11-22)
o.dashed((23, 20), (23, 68), col=(150, 160, 154, 150))
def row(s, x0, x1, y, ext=1.5): s.dashed((x0, y), (x1, y))
o.dashed((41, 20), (41, 17.8)); o.arrow((23.1, 18.2), (40.9, 18.2)); tag(o, (32, 17.0), '18 ft', size=18)
o.dashed((0, 68), (23, 68)); o.arrow((0.1, 69.2), (22.9, 69.2)); tag(o, (11.5, 70.6), '23 ft', size=18)
o.dashed((8, 53), (23, 53)); o.arrow((8.1, 51.8), (22.9, 51.8)); tag(o, (15.5, 50.4), '15 ft', size=18)
o.dashed((23.6, 53), (26.4, 53)); o.dashed((23.6, 68), (26.4, 68)); o.dashed((23.6, 38), (26.4, 38))
o.arrow((26.0, 53.3), (26.0, 67.7)); tag(o, (26.5, 60), '15 ft', 'lm', size=18)
o.arrow((26.0, 38.3), (26.0, 52.7)); tag(o, (26.5, 45.5), '15 ft', 'lm', size=18)
o.dashed((20.0, 20), (22.2, 20)); o.dashed((20.0, 38), (22.0, 38)); o.arrow((20.4, 20.3), (20.4, 37.7)); tag(o, (19.9, 29), '18 ft', 'rm', size=18)
o.dashed((0, 0), (0, -1.9)); o.dashed((25, 0), (25, -1.9)); o.arrow((0.1, -1.6), (24.9, -1.6)); tag(o, (12.5, -2.8), '25 ft', size=20)
d = o.d
# T2 faces across the range: the same short arrow as in the left-side close-up, at head height (user, 2026-11-22)
(gx0, gy0), (gx1, gy1) = o.U(XL + 0.8, 18.5, 5.0), o.U(XL + 5.6, 18.5, 5.0); o.d.line((gx0, gy0, gx1, gy1), fill=light, width=2); o.head((gx1, gy1), (gx0, gy0), light, 9)
d.text((14, o.H - 16), 'Dotted lines show where T1, T3 and T9 point.', font=F(14), fill=gray, anchor='lm')
# ---------------- shooting area, enlarged ----------------
e = Scene(630, 19, 90, 590, 'Shooting area, enlarged', YO=-4)
TT = ('T4', 'T7', 'T8')
W_A = [w for w in WALLS if w[0] >= 0]
base(e, TT, walls=W_A, aim=False, popper=False)
for xx in (0, 4, 9, 17, 19, 23, 25): e.dashed((xx, 4 if 0 < xx < 25 and xx not in (0,) else 0), (xx, 2.0 if xx in (0, 4, 9, 17, 19, 23, 25) else 0))
dim_h(e, 0, 4, 2.4, '4 ft', off=-0.9, size=16); dim_h(e, 4, 9, 2.4, '5 ft', off=-0.9, size=16)
dim_h(e, 17, 19, 2.4, '2 ft', off=-0.9, size=16); dim_h(e, 19, 23, 2.4, '4 ft', off=-0.9, size=16); dim_h(e, 23, 25, 2.4, '2 ft', off=-0.9, size=16)
e.dashed((0, 0), (0, -1.9)); e.dashed((25, 0), (25, -1.9)); dim_h(e, 0, 25, -1.6, '25 ft', off=-1.2, size=20)
e.dashed((0, 0), (-1.8, 0)); e.dashed((0, 4), (-1.8, 4)); dim_v(e, -1.4, 0, 4, '4 ft', 'l', size=16)
e.dashed((25, 0), (26.8, 0)); e.dashed((25, 4), (26.8, 4)); dim_v(e, 26.4, 0, 4, '4 ft', 'r', size=16)
e.dashed((9, 12), (9, 13.6)); e.dashed((17, 12), (17, 13.6)); dim_h(e, 9, 17, 13.2, '8 ft', off=1.0, size=18)
e.dashed((17, 4), (18.6, 4)); e.dashed((17, 12), (18.6, 12)); dim_v(e, 18.2, 4, 12, '8 ft', 'r', size=18)
e.dashed((9, 4), (7.4, 4)); e.dashed((9, 8), (7.4, 8)); e.dashed((9, 12), (7.4, 12)); dim_v(e, 7.8, 4, 8, '4 ft', 'l', size=16); dim_v(e, 7.8, 8, 12, '4 ft', 'l', size=16)
e.dashed((23, 4), (24.6, 4)); e.dashed((23, 12), (24.6, 12)); dim_v(e, 24.2, 4, 12, '8 ft', 'r', size=16)
e.dashed((23, 12), (21.4, 12)); e.dashed((23, 20), (21.4, 20)); dim_v(e, 21.8, 12, 20, '8 ft', 'l', size=16)
for xx, yy in ((25, 17.4), (27, 15.8)): e.dashed((xx, 20), (xx, yy))
dim_h(e, 23, 25, 18.8, '2 ft', off=-0.9, size=14)
dim_h(e, 23, 27, 17.2, '4 ft', off=-0.9, size=14)
# ---------------- left side, enlarged ----------------
u = Scene(700, 25, 690, 665, 'Left side, enlarged', YO=3.5)
W_L = [w for w in WALLS if w[0] < 9 and w != (0, 4, 4, 4)]
def pre_u(s):
    # 6 ft between the right end of the far-left wall and the left edge of the wall at the shooting area (drawn in front of T4's feet)
    s.dashed((XL, 14.5), (XL, 27.5))           # the line T1's right leg, T2 and T3's left leg stand on
    s.dashed((-6, 11.5), (-6, 4.5)); dim_h(s, -6, 0, 5.0, '6 ft', off=-0.9, size=18)
    s.dashed((-1, 8), (-1, 6.2)); s.dashed((0, 8), (0, 6.2)); s.arrow((-0.9, 6.9), (-0.1, 6.9), sz=6); tag(s, (-1.25, 6.9), '1 ft', 'rm', size=14)
base(u, ('T1', 'T2', 'T3', 'T4'), walls=W_L, popper=False, aim=False, pre=pre_u)
tx_, ty_ = u.U(XL, 14.5); u.d.text((tx_ - 66, ty_ - 42), 'T1', font=F(26), fill=light, anchor='mm')   # left of T1's plate, clear of the guide lines
# T2 faces across the range: a short arrow from T2 toward the shooting-area side (restored, user 2026-11-22)
(fx0, fy0), (fx1, fy1) = u.U(XL + 1.3, 23.2), u.U(XL + 4.6, 23.2); u.d.line((fx0, fy0, fx1, fy1), fill=light, width=3); u.head((fx1, fy1), (fx0, fy0), light, 12)
# distances measured from the far-left barrier's left side (its base line, y = 15.5): T1's crossbar-and-right-leg joint 1 ft toward the shooting area, T2's near leg 3 ft and T3's left leg 12 ft away from it
u.dashed((-14, 15.5), (-20.0, 15.5)); u.dashed((XL, 14.5), (-17.0, 14.5)); u.dashed((XL, 18.5), (-17.8, 18.5)); u.dashed((XL, 27.5), (-20.0, 27.5))
# 1 ft toward the shooting area and 3 ft away from it share one line, meeting at the barrier's left-side line
u.arrow((-17.4, 14.55), (-17.4, 15.45), w=2, sz=6); tag(u, (-17.8, 14.8), '1 ft', 'rm', size=16)
u.arrow((-17.4, 15.6), (-17.4, 18.4), sz=8); tag(u, (-17.8, 17.0), '3 ft', 'rm', size=16)
u.arrow((-19.6, 15.7), (-19.6, 27.3)); tag(u, (-20.0, 21.5), '12 ft', 'rm', size=18)
# inset in the left-side close-up's empty top-right corner: T1 and T2 seen from above, so T2's 90-degree turn reads clearly (user, 2026-11-22)
IX, IY, IW, IH, K = 438, 56, 208, 196, 16.5             # box (px) and scale (px per ft)
X0I, Y1I = -16.6, 21.4                                   # plan window: x from X0I, y down from Y1I
MI = lambda x, y: (IX + 8 + (x - X0I) * K, IY + 30 + (Y1I - y) * K)
u.d.rectangle((IX, IY, IX + IW, IY + IH), fill=(10, 22, 19), outline=(125, 135, 130), width=2)
u.d.text((IX + 10, IY + 14), 'T1 and T2, from above', font=F(14), fill=amber, anchor='lm')
def ibar(a, b, half, fill, outline):
    L = math.hypot(b[0] - a[0], b[1] - a[1]); nx, ny = -(b[1] - a[1]) / L * half, (b[0] - a[0]) / L * half
    pts = [MI(a[0] + nx, a[1] + ny), MI(b[0] + nx, b[1] + ny), MI(b[0] - nx, b[1] - ny), MI(a[0] - nx, a[1] - ny)]
    u.d.polygon(pts, fill=fill, outline=outline)
ibar((-14, 15.5), (-6, 15.5), 0.18, (150, 153, 148, 255), (232, 234, 228)); ibar((-6, 15.5), (-6, 12.6), 0.18, (150, 153, 148, 255), (232, 234, 228))
PW = 1.5
def unit(dx, dy):
    L = math.hypot(dx, dy); return (dx / L, dy / L)
def iface(c, f):
    q = (-f[1], f[0]); ibar((c[0] - q[0] * PW / 2, c[1] - q[1] * PW / 2), (c[0] + q[0] * PW / 2, c[1] + q[1] * PW / 2), 0.13, (120, 122, 116, 255), (230, 232, 226))
    s0, s1 = MI(c[0] + f[0] * 0.35, c[1] + f[1] * 0.35), MI(c[0] + f[0] * 2.7, c[1] + f[1] * 2.7)
    u.d.line((*s0, *s1), fill=light, width=3); u.head(s1, s0, light, 10)
f1 = unit(AIM['T1'][0] - XL, AIM['T1'][1] - 14.5); q1 = (-f1[1], f1[0]); sg = 1 if q1[0] < 0 else -1
c1 = (XL + q1[0] * PW / 2 * sg, 14.5 + q1[1] * PW / 2 * sg)                    # T1: its right end on its point
c2 = (XL, 18.5 + 0.73)                                                          # T2: its near leg 3 ft from the wall line
iface(c1, f1); iface(c2, (1.0, 0.0))
for n_, c_ in (('T1', c1), ('T2', c2)):
    tx_, ty_ = MI(c_[0] - 1.1, c_[1]); u.d.text((tx_, ty_), n_, font=F(16), fill=light, anchor='rm')
wx_, wy_ = MI(-9.6, 14.9); u.d.text((wx_, wy_), 'far-left wall', font=F(12), fill=gray, anchor='mt')
dx_, dy_ = MI(-8.4, 20.6); u.d.text((dx_, dy_), 'downrange ↑', font=F(12), fill=gray, anchor='mm')
stack([o.img, e.img, u.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-25-01-setup.png')
