# CM 23-02 This Could Be the Greatest Night of Our Lives. Built on scene.py: the whole stage, the left targets enlarged (front view),
# and the targets behind the far wall enlarged (the far wall drawn as its floor outline so every measurement behind it shows).
# Feet: x across the range from the shooting area's left edge, y downrange from its rear fault line.
# Printed numbers kept as printed: shooting area 12 ft wide, 20 ft long on the right; 4 ft from the rear fault line to the near wall;
# the left targets 16 ft beyond the near wall, 1 ft apart edge to edge and 1 ft from the far wall's left end; the forward fault line
# 4 ft; behind the far wall, T4's stand 4 ft and 5 ft back and 1 ft right of the wall's end, T5's 7 ft and 8 ft back and 3 ft right
# of it, T6 10 ft back and 8 ft right of it; no-shoots upside down, 8 inches below the shoulders.
# Interpretations (see QC_TRACKER.md): walls from the brief's picture (near wall 8 ft from the left edge, side wall 16 ft along the
# narrow part, far wall 8 ft on the forward line, fitted with a homography to the floor outline); the 1 ft and 3 ft run from the far
# wall's left end to T4's and T5's front (left) feet, the 8 ft to T6's right foot (in line with the side wall); T4 and T5 are turned to
# face the right, each stand's right foot 1 ft farther back; the X-marked targets (T2, T5) carry the no-shoots; walls drawn 6 ft tall.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
import math
GUIDE = (150, 160, 154, 200)
WT = 0.1
FL = 20                                                      # forward line: far wall, forward fault line, left targets' row
NS_DROP = (SHOULDER_Y - 5) * 5.2 / 207 + 8 / 12              # shoulders plus 8 inches
NS_PX = NS_DROP * 207 / 5.2
TURNED = dict(cant='R', straight_legs=True, foot='front')
LZ = 6.1                                                     # T4/T5 label height in the whole view (ft): straight legs stand them taller (measured)
T4F, T5F = (1, FL + 4), (3, FL + 7)                          # front feet
Y6 = FL + 10

def geom(zs, tw=None):
    art = tw if tw else 125 / 207 * 5.2 * zs
    return 56.5 / 125 * art, 0.73 * art / 1.9                # half plate, stand-leg offset

def row_x(half):                                             # T1..T3, T3's right edge 1 ft left of the far wall's end
    return [-1 - half - i * (2 * half + 1) for i in range(3)][::-1]

def name(s, x, y, n, z=5.3, size=17):
    px, py = s.U(x, y, z); s.d.text((px, py - 4), n, font=F(size), fill=light, anchor='mb')

def side(s, x, y, n, size):                                 # a turned target's name, on the floor in front of its stand
    px, py = s.U(x, y, 0); s.d.text((px + 4, py), n, font=F(size), fill=light, anchor='lm')

def upright(s, x, y, n, label=True, size=17):
    s.target(x, y, '')
    if n in ('T2', 'T5'): s.ns_face(x, y, drop=NS_DROP, inverted=True)
    if label: name(s, x, y, n, size=size)

def behind(s, half, leg, size=17, above=False):
    # straight legs at the cant first approved, the measured front (left) foot on its spot (user, 2026-11-24, the 18-09 rule)
    s.target(*T4F, '', **TURNED); s.target(*T5F, '', ns_inv=NS_PX, **TURNED)
    for (x, y), n in ((T4F, 'T4'), (T5F, 'T5')):
        if above: name(s, x + 0.6, y, n, z=LZ, size=size)
        else: side(s, x + 0.5, y - 0.9, n, size)
    s.target(8 - leg, Y6, ''); name(s, 8 - leg, Y6, 'T6', size=size)

# ---------------- whole stage ----------------
ZO = 0.45
HO, LO = geom(ZO)
o = Scene(780, 22, 132, 670, YO=0, dep=0.9, zs=ZO)   # 20 px taller for the aim-line caption; the drawing does not move
o.U = lambda x, y, z=0: (o.OX + (x + 0.25 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-12, 16, -2, 32)
o.area([(0, 0), (12, 0), (12, FL), (8, FL), (8, 4), (0, 4)])
o.label((6, 1.7), 'Shooting area', size=14, col=gray)
XL = row_x(HO)
# guides first, so they pass behind targets and walls
o.dashed((-0.2, 0), (-2.4, 0), col=GUIDE); o.dashed((-0.2, 4), (-2.4, 4), col=GUIDE)
o.dashed((12.2, 0), (14.4, 0), col=GUIDE); o.dashed((12.2, FL), (14.4, FL), col=GUIDE)
o.dashed((0, -0.2), (0, -2.0)); o.dashed((12, -0.2), (12, -2.0))
o.dashed((XL[2] + LO + 0.2, FL), (-0.45, FL), col=GUIDE)
# aim lines (user, 2026-11-24): the brief's inset puts each stand's right foot 1 ft farther back than its left (4/5 ft, 7/8 ft), a 30 degree
# turn; the lines follow it from the middle of each stand to the middle of the narrow strip (x = 10), passing behind the walls.
def aim30(s, foot):
    mx, my = s.target(*foot, None, dry=True, **TURNED); t = (10 - mx) / 0.5
    s.aim_line((mx, my), (10, my - t * math.sqrt(3) / 2), avoid=[s.d.textbbox(s.U(10.0, DIM4 - 1.3), '4 ft', font=F(15), anchor='mm')])
DIM4 = FL - 6                                                 # the strip's 4 ft width, below where the aim lines cross the strip
aim30(o, T4F); aim30(o, T5F)
behind(o, HO, LO, above=True)
o.wall(0, FL, 8, FL, h=6, a=215)                                               # far wall
for x, n in zip(XL, ('T1', 'T2', 'T3')): upright(o, x, FL, n)
o.wall(8, 12, 8, FL, h=6, a=215); o.wall(8, 4, 8, 12, h=6, a=215)               # side wall, two 8 ft sections
o.wall(0, 4, 8, 4, h=6, a=215)                                                  # near wall
# dimensions
o.arrow((0.1, -1.6), (11.9, -1.6)); o.label((6, -2.8), '12 ft', size=17)
o.arrow((-2.0, 0.2), (-2.0, 3.8), sz=8); o.label((-2.4, 2.0), '4 ft', 'rm', size=15)
o.arrow((-0.5, 4.3), (-0.5, FL - 0.3)); o.label((-0.9, 12.0), '16 ft', 'rm', size=17)
o.arrow((14.0, 0.3), (14.0, FL - 0.3)); o.label((14.4, 10.0), '20 ft', 'lm', size=17)
o.arrow((8.1, DIM4), (11.9, DIM4), sz=8); o.label((10.0, DIM4 - 1.3), '4 ft', size=15)
o.d.text((14, o.H - 36), 'Dotted lines show where T4 and T5 point.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'The near and far walls are 8 ft wide; the side wall is 16 ft wide.', font=F(14), fill=gray, anchor='lm')

def hdim(s, x0, x1, z, label, z0=(4.3, 4.3), size=15):
    for xx, zz in zip((x0, x1), z0):
        gx, gy0 = s.U(xx, 0, zz); _, gy1 = s.U(xx, 0, z + 0.3)
        for yy in range(int(gy1), int(gy0), 9): s.d.line((gx, yy, gx, min(yy + 5, gy0)), fill=GUIDE, width=2)
    (ax, ay), (bx, by) = s.U(x0, 0, z), s.U(x1, 0, z)
    s.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=3)
    s.head((ax + 1, ay), (bx, by), amber, 7); s.head((bx - 1, by), (ax, ay), amber, 7)
    s._segs.append(((ax, ay), (bx, by), 'arrow', s._tick()))
    s.d.text(((ax + bx) / 2, ay - 6), label, font=F(size), fill=amber, anchor='mb')

# ---------------- left targets, enlarged (front view) ----------------
HE, LE = geom(1.0, 1.9)
XE = row_x(HE)
e = Scene(320, 36, 470, 276, 'Left targets, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)
e.d.line((*e.U(-12.6, 0, 0), *e.U(5.0, 0, 0)), fill=(120, 140, 132), width=2)
q = [e.U(0, 0, 0), e.U(5.0, 0, 0), e.U(5.0, 0, 6), e.U(0, 0, 6)]                    # the far wall, face on (its left part)
e.d.polygon(q, fill=(150, 153, 148, 235)); e.d.line(q[1:] + [q[0]], fill=(232, 234, 228), width=2)
for x, n in zip(XE, ('T1', 'T2', 'T3')):
    upright(e, x, 0, n, label=False); bx, by = e.U(x, 0, 0); e.d.text((bx, by + 6), n, font=F(17), fill=light, anchor='mt')
hdim(e, XE[0] + HE, XE[1] - HE, 6.4, '1 ft'); hdim(e, XE[1] + HE, XE[2] - HE, 6.4, '1 ft')
hdim(e, XE[2] + HE, 0, 6.4, '1 ft', (4.3, 6.08))
fx, fy = e.U(2.5, 0, 3); e.d.text((fx, fy), 'far wall', font=F(15), fill=(40, 44, 42), anchor='mm')
e.d.text((14, e.H - 16), 'Front view, looking downrange.', font=F(14), fill=gray, anchor='lm')

# ---------------- behind the far wall, enlarged ----------------
# Steeper view (dep / zs = 2) so the floor guides behind each turned target pass above the target in front of it.
ZB = 0.45
HB, LB = geom(ZB)
b = Scene(580, 32, 214, 546, 'Behind the far wall, enlarged', YO=FL - 4.5, dep=0.9, zs=ZB)
b.U = lambda x, y, z=0: (b.OX + (x + 0.25 * (y - FL)) * b.S, b.OY - ((y - b.YO) * b.dep + z * b.zs) * b.S)
b.grid(-6, 14, FL - 4, Y6 + 2)
b.poly([(0, FL - 0.15), (8, FL - 0.15), (8, FL + 0.15), (0, FL + 0.15)], fill=(150, 153, 148, 210), outline=(232, 234, 228))
b.label((3.4, FL + 0.9), 'far wall', 'lm', size=13, col=gray)
# guides: depths to the left of the wall's end, spacings in front of the wall's line
b.dashed((-0.2, FL), (-4.0, FL), col=GUIDE)
for (x, y), x1 in ((T4F, -1.2), (T5F, -2.6), ((8 - 2 * LB, Y6), -4.0)): b.dashed((x - 0.25, y), (x1, y), col=GUIDE)
for x, y, y1 in ((0, FL - 0.3, FL - 3.3), (T4F[0], T4F[1] - 0.3, FL - 1.3), (T5F[0], T5F[1] - 0.3, FL - 2.3), (8, Y6 - 0.3, FL - 3.3)):
    b.dashed((x, y), (x, y1), col=GUIDE)
behind(b, HB, LB, size=18)
b.arrow((-0.8, FL + 0.2), (-0.8, T4F[1] - 0.2), sz=8); b.label((-1.0, FL + 2.0), '4 ft', 'rm', size=15)
b.arrow((-2.2, FL + 0.2), (-2.2, T5F[1] - 0.2), sz=8); b.label((-2.4, FL + 5.2), '7 ft', 'rm', size=15)
b.arrow((-3.6, FL + 0.2), (-3.6, Y6 - 0.2), sz=8); b.label((-3.8, FL + 8.5), '10 ft', 'rm', size=15)
b.arrow((0.05, FL - 1.0), (T4F[0] - 0.05, FL - 1.0), sz=7); b.label((1.25, FL - 1.0), '1 ft', 'lm', size=14)
b.arrow((0.05, FL - 2.0), (T5F[0] - 0.05, FL - 2.0), sz=8); b.label((3.25, FL - 2.0), '3 ft', 'lm', size=14)
b.arrow((0.05, FL - 3.0), (7.95, FL - 3.0)); b.label((4.0, FL - 3.9), '8 ft', size=15)
b.d.text((14, b.H - 16), "Each turned stand's right foot is 1 ft farther back than its left.", font=F(14), fill=gray, anchor='lm')   # facing: the aim lines (D13)
stack([o.img, e.img, b.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-23-02-setup.png')
