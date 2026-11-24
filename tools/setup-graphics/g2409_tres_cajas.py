# CM 24-09 Tres Cajas. Built on scene.py: the whole stage, then all six targets enlarged (front view).
# Feet: x across the range with the centerline at 0, y downrange from the front edge of the three boxes.
# Printed numbers kept as printed: three boxes across 23 ft with 7 ft between them, the centre box centred on the centerline; T3 and T4
# 26 ft from the centre box, 3 in each side of the centerline (6 in gap); the walls' inside ends 2 ft each side of the centerline; T6
# 18 ft from the right box; the outside targets 1 ft from the side walls; T2 and T5 3 ft from the side walls and 2 ft farther downrange;
# targets 5 ft to the top of the head.
# Interpretations (see QC_TRACKER.md): T2 and T5 turned to face the opposite side's shooting area (user); the 10 ft from the boxes to the
# cross walls' front is read from the fit (9.4-10.0 ft), not printed. From a homography fitted to the twelve box corners (within 0.1 ft): boxes 3 ft square (23 - 7 - 7
# = 9 ft across three boxes; depth not printed); two L-shaped walls, each an 8 ft cross wall 10 ft downrange (from 2 to 10 ft off the
# centerline) and an 8 ft side wall running downrange from its outer end to the outside targets' row; spacings run to target edges; the
# "2 ft down range" is from the outside targets' row (the side walls' far ends); walls drawn 6 ft tall (no height printed).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
GUIDE = (150, 160, 154, 200)
WY, OR, IR, BR = 10, 18, 20, 26                               # cross walls, outside row, inside row, back row

def geom(zs, tw=None):
    art = tw if tw else 125 / 207 * 5.2 * zs
    return 56.5 / 125 * art, 0.73 * art / 1.9                 # half plate, stand-leg offset

def place(h):
    return {'T1': (-11 - h, OR), 'T2': (-7 + h, IR), 'T3': (-0.25 - h, BR), 'T4': (0.25 + h, BR), 'T5': (7 - h, IR), 'T6': (11 + h, OR)}

TURN = {'T2': 'R', 'T5': 'L'}                                 # each faces the shooting area on the opposite side (user, 2026-11-22)
LZ = {'T2': 5.9, 'T5': 5.9}                                   # label heights (ft): the straight-legged turned stands stand taller (measured)

def tgt(s, n, x, y, size=14, below=False):
    if n in TURN:                                             # placed by the wall-side end of its base, 3 ft from the side wall
        wx = -7 if n == 'T2' else 7
        # straight legs at the cant first approved, the wall-side (front) leg's foot on its spot (user, 2026-11-24, the 18-09 rule)
        s.target(wx, y, '', cant=TURN[n], straight_legs=True, foot='front', shadow=bool(s.dep))
        x = wx + (0.75 if n == 'T2' else -0.75)
    else:
        s.target(x, y, '')
    if below: bx, by = s.U(x, y, 0); s.d.text((bx, by + 5), n, font=F(size), fill=light, anchor='mt')
    else: px, py = s.U(x, y, LZ.get(n, 5.3)); s.d.text((px, py - 2), n, font=F(size), fill=light, anchor='mb')

# ---------------- whole stage ----------------
ZO = 0.6
HO, LO = geom(ZO)
T = place(HO)
o = Scene(580, 18, 372, 488, YO=-6, dep=0.6, zs=ZO)   # 20 px taller for the aim-line caption; the drawing does not move
o.U = lambda x, y, z=0: (o.OX + (x - 0.25 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-20, 16, -6, 28)
for x0 in (-11.5, -1.5, 8.5): o.area([(x0, -3), (x0 + 3, -3), (x0 + 3, 0), (x0, 0)])
# guides first, so they pass behind targets and walls
o.dashed((-11.5, -3.2), (-11.5, -5.0)); o.dashed((11.5, -3.2), (11.5, -5.0))
o.dashed((11.7, 0), (14.1, 0), col=GUIDE); o.dashed((T['T6'][0] + LO + 0.2, OR), (14.1, OR), col=GUIDE)
o.dashed((9.8, OR), (8.1, OR), col=GUIDE); o.dashed((T['T5'][0] + LO + 0.2, IR), (8.9, IR), col=GUIDE)
o.dashed((-LO - 0.15, BR), (-0.1, BR), col=GUIDE)
# aim lines (user, 2026-11-24): T2 faces the right box and T5 the left box; the brief names no point, so (as on 20-02) the center of the
# box's front edge. From the middle of each stand, drawn first so they pass behind the walls and targets.
o.aim_line(o.target(-7, IR, None, cant='R', straight_legs=True, foot='front', dry=True), (10, 0))
o.aim_line(o.target(7, IR, None, cant='L', straight_legs=True, foot='front', dry=True), (-10, 0))
# the 2 ft from each wall's inside end to the centerline: extension lines from the wall ends, the two arrows staggered as in the brief so
# their arrowheads do not meet on the 26 ft line (user, 2026-11-24)
o.dashed((-2, WY - 0.1), (-2, WY - 1.1)); o.dashed((2, WY - 0.1), (2, WY - 2.3))
for n in ('T3', 'T4', 'T2', 'T5', 'T1', 'T6'): tgt(o, n, *T[n])
for sx in (-1, 1):
    o.wall(sx * 10, WY, sx * 10, OR, h=6, a=215)                                    # side wall
    o.wall(sx * 2, WY, sx * 10, WY, h=6, a=215)                                     # cross wall
# dimensions
o.arrow((-11.4, -4.6), (11.4, -4.6)); o.label((0, -5.7), '23 ft', size=16)
o.arrow((-8.4, -1.5), (-1.6, -1.5), sz=8); o.label((-5.0, -2.5), '7 ft', size=14)
o.arrow((1.6, -1.5), (8.4, -1.5), sz=8); o.label((5.0, -2.5), '7 ft', size=14)
o.arrow((0, 0.2), (0, BR - 0.1)); o.label((1.2, 4.0), '26 ft', 'lm', size=16)
o.arrow((-0.05, WY - 0.7), (-1.95, WY - 0.7), sz=7); o.arrow((0.05, WY - 1.9), (1.95, WY - 1.9), sz=7)
o.label((-1.05, WY - 1.6), '2 ft', size=12); o.label((1.05, WY - 2.8), '2 ft', size=12)
o.arrow((13.7, 0.2), (13.7, OR - 0.2)); o.label((14.1, 9.0), '18 ft', 'lm', size=15)
o.arrow((-9.5, 0.2), (-9.5, WY - 0.1), sz=8); o.label((-9.9, 5.0), '10 ft', 'rm', size=14)
o.arrow((8.5, OR + 0.1), (8.5, IR - 0.1), sz=6); o.label((8.9, 19.0), '2 ft', 'lm', size=12)
o.d.text((14, o.H - 36), 'Dotted lines show where T2 and T5 point.', font=F(13), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'Each box is 3 ft x 3 ft and each wall 8 ft wide.', font=F(13), fill=gray, anchor='lm')   # T2's and T5's facing is in the setup notes (user, 2026-11-24, D13)

def slab(s, x, h=6, wt=0.1):                                  # a side wall seen end-on
    q = [s.U(x - wt, 0, 0), s.U(x + wt, 0, 0), s.U(x + wt, 0, h), s.U(x - wt, 0, h)]
    s.d.polygon(q, fill=(150, 153, 148, 235)); s.d.line(q + [q[0]], fill=(232, 234, 228), width=2)

def hdim(s, x0, x1, z, label, z0=(4.3, 4.3), size=13):
    for xx, zz in zip((x0, x1), z0):
        gx, gy0 = s.U(xx, 0, zz); _, gy1 = s.U(xx, 0, z + 0.3)
        for yy in range(int(gy1), int(gy0), 8): s.d.line((gx, yy, gx, min(yy + 4, gy0)), fill=GUIDE, width=2)
    (ax, ay), (bx, by) = s.U(x0, 0, z), s.U(x1, 0, z)
    s.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=3)
    s.head((ax + 1, ay), (bx, by), amber, 7); s.head((bx - 1, by), (ax, ay), amber, 7)
    s._segs.append(((ax, ay), (bx, by), 'arrow', s._tick()))
    s.d.text(((ax + bx) / 2, ay - 5), label, font=F(size), fill=amber, anchor='mb')

# ---------------- all targets, enlarged (front view) ----------------
HE, LE = geom(1.0, 1.9)
TE = place(HE)
e = Scene(290, 23, 330, 236, 'Targets, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)
e.d.line((*e.U(-13.6, 0, 0), *e.U(13.6, 0, 0)), fill=(120, 140, 132), width=2)
for n in ('T1', 'T2', 'T3', 'T4', 'T5', 'T6'): tgt(e, n, TE[n][0], 0, size=15, below=True)
slab(e, -10); slab(e, 10)
hdim(e, TE['T1'][0] + HE, -10.1, 6.4, '1 ft', (4.3, 6.08)); hdim(e, 10.1, TE['T6'][0] - HE, 6.4, '1 ft', (6.08, 4.3))
hdim(e, -9.9, TE['T2'][0] - HE, 6.4, '3 ft', (6.08, 4.3)); hdim(e, TE['T5'][0] + HE, 9.9, 6.4, '3 ft', (4.3, 6.08))
hdim(e, TE['T3'][0] + HE, TE['T4'][0] - HE, 6.4, '6 in')
e.d.text((14, e.H - 16), 'Front view, looking downrange; the cross walls are left out, the side walls seen end-on.', font=F(13), fill=gray, anchor='lm')
stack([o.img, e.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-24-09-setup.png')
