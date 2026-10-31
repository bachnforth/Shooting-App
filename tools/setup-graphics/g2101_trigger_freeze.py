# CM 21-01 8 x 3 Trigger Freeze. Built on scene.py: the whole stage, then the far row and the right row enlarged (front views).
# Feet: x across the range with the centerline at 0, y up-range from the shooting area's front fault line (the area runs back to y = -12).
# Printed numbers kept as printed: shooting area 16 ft x 12 ft; walls 8 ft; the front wall 4 ft in front of the shooting area; the right
# wall's rear end 4 ft from the rear fault line; centre row 12 ft from the front fault line; right row 12 ft from the rear fault line;
# targets 1 ft apart edge to edge; the left and right rows 1 ft from their wall, the centre row 2 ft; targets 5 ft to the top of the head;
# no-shoots upside down, their top 8 inches below the target's shoulders.
# Interpretations (see QC_TRACKER.md): walls read from the brief's picture: the front wall runs 8 ft right from the area's left edge, the
# left wall runs 8 ft downrange from the front wall's left end, and the right wall stands on the area's right edge from the front fault
# line back 8 ft; the left row stands level with the centre row (at the left wall's far end); every target faces straight uprange (the
# brief's 3D picture leans them by perspective only; their stands are square); the gray plates with an X on T6, T8, T9 and T11 are the
# brief's no-shoots, drawn as the app's white no-shoot; walls drawn 6 ft tall (no height printed).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
HALF = 56.5 / 125 * 1.9
GUIDE = (150, 160, 154, 200)
WT = 0.1                                                     # half the wall's thickness, for the front views
PITCH = 2 * HALF + 1
ROW = 12
XL = [-8 - WT - 1 - HALF - i * PITCH for i in range(4)][::-1]            # T1..T4, T4's right edge 1 ft from the left wall
XC = [-8 + WT + 2 + HALF + i * PITCH for i in range(4)]                  # T5..T8, T5's left edge 2 ft from it
XR = [8 + WT + 1 + HALF + i * PITCH for i in range(4)]                   # T9..T12, T9's left edge 1 ft from the right wall
NAMES = ['T%d' % i for i in range(1, 13)]
NS = {'T6', 'T8', 'T9', 'T11'}
NS_DROP = (SHOULDER_Y - 5) * 5.2 / 207 + 8 / 12              # shoulders plus 8 inches

def put(s, xs, names, y, small=None, shadow=True):
    for x, n in zip(xs, names):
        s.target(x, y, '', shadow=shadow)
        if n in NS: s.ns_face(x, y, drop=NS_DROP, inverted=True)
        if small:
            px, py = s.U(x, y, 5.2); s.d.text((px, py - 4), n, font=F(small), fill=light, anchor='mb')

# ---------------- whole stage ----------------
o = Scene(345, 14, 327, 180, YO=0, dep=0.6, zs=0.6)
# Depth drawn at 60 percent and the view turned a little more than usual (user, 2026-10-31: the downrange wall looked much longer than
# the cross wall at full depth), still steep enough that the centre row shows fully above the front wall.
o.U = lambda x, y, z=0: (o.OX + (x - 0.25 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-22, 22, -15, 16)
o.area([(-8, -12), (8, -12), (8, 0), (-8, 0)])
o.label((-1.2, -6), 'Shooting area', size=16, col=gray)
# guides first, so they pass behind targets and walls
o.dashed((-8.2, 4), (-10.4, 4), col=GUIDE); o.dashed((-8.2, 0), (-10.4, 0), col=GUIDE); o.dashed((-8.2, -12), (-10.4, -12), col=GUIDE)
o.dashed((8.2, -8), (10.4, -8), col=GUIDE); o.dashed((8.2, -12), (19.9, -12), col=GUIDE)
o.dashed((XC[3] + HALF + 0.2, ROW), (5.9, ROW), col=GUIDE); o.dashed((XR[3] + HALF + 0.2, 0), (19.9, 0), col=GUIDE)
put(o, XL + XC, NAMES[:8], ROW, small=15)
put(o, XR, NAMES[8:], 0, small=15)
o.wall(-8, 4, -8, 12, h=6, a=215)                            # left wall
o.wall(-8, 4, 0, 4, h=6, a=215)                              # front wall
o.wall(8, -8, 8, 0, h=6, a=215)                              # right wall, on the area's right edge
# dimensions
o.arrow((-10.0, -11.8), (-10.0, -0.2)); o.label((-11.1, -6), '12 ft', 'rm', size=18)
o.arrow((-10.0, 0.2), (-10.0, 3.8), sz=8); o.label((-11.1, 2), '4 ft', 'rm', size=17)
o.arrow((10.0, -11.8), (10.0, -8.2), sz=8); o.label((11.1, -10), '4 ft', 'lm', size=17)
o.arrow((5.5, 0.2), (5.5, ROW - 0.3)); o.label((6.5, 6), '12 ft', 'lm', size=18)
o.arrow((19.5, -11.8), (19.5, -0.3)); o.label((18.5, -6), '12 ft', 'rm', size=18)
o.dashed((-8, -12), (-8, -14.0)); o.dashed((8, -12), (8, -14.0)); o.arrow((-7.9, -13.6), (7.9, -13.6)); o.label((0, -15.6), '16 ft', size=18)
o.d.text((14, o.H - 16), 'Each wall is 8 ft long.', font=F(14), fill=gray, anchor='lm')

def slab(s, x, h=6):                                         # a wall seen end-on in a front view
    q = [s.U(x - WT, 0, 0), s.U(x + WT, 0, 0), s.U(x + WT, 0, h), s.U(x - WT, 0, h)]
    s.d.polygon(q, fill=(150, 153, 148, 235)); s.d.line(q + [q[0]], fill=(232, 234, 228), width=2)

def hdim(s, x0, x1, z, label, size=15, wall=()):
    for xx in (x0, x1):
        gx, gy0 = s.U(xx, 0, 6.08 if xx in wall else 4.3)   # a guide from a wall face starts at the wall's top, not along its edge
        _, gy1 = s.U(xx, 0, z + 0.3)
        for yy in range(int(gy1), int(gy0), 9): s.d.line((gx, yy, gx, min(yy + 5, gy0)), fill=GUIDE, width=2)
    (ax, ay), (bx, by) = s.U(x0, 0, z), s.U(x1, 0, z)
    s.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=3)
    s.head((ax + 1, ay), (bx, by), amber, 7); s.head((bx - 1, by), (ax, ay), amber, 7)
    s._segs.append(((ax, ay), (bx, by), 'arrow', s._tick()))
    s.d.text(((ax + bx) / 2, ay - 6), label, font=F(size), fill=amber, anchor='mb')

# ---------------- far rows, enlarged (front view) ----------------
e = Scene(305, 26, 516, 251, 'Far rows, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)
e.d.line((*e.U(-19.6, 0, 0), *e.U(4.6, 0, 0)), fill=(120, 140, 132), width=2)
put(e, XL + XC, NAMES[:8], 0, shadow=False); slab(e, -8)
for x, n in zip(XL + XC, NAMES[:8]):
    bx, by = e.U(x, 0, 0); e.d.text((bx, by + 6), n, font=F(17), fill=light, anchor='mt')
for a, b in zip(XL, XL[1:]): hdim(e, a + HALF, b - HALF, 6.4, '1 ft')
hdim(e, XL[3] + HALF, -8 - WT, 6.4, '1 ft', wall=(-8 - WT,))
hdim(e, -8 + WT, XC[0] - HALF, 6.4, '2 ft', wall=(-8 + WT,))
for a, b in zip(XC, XC[1:]): hdim(e, a + HALF, b - HALF, 6.4, '1 ft')
wx, wy = e.U(-8, 0, 0); e.d.text((wx, wy + 6), 'wall', font=F(13), fill=gray, anchor='mt')
e.d.text((14, e.H - 16), 'Front view; the left wall is seen end-on. Spacings are target edge to target edge.', font=F(14), fill=gray, anchor='lm')

# ---------------- right row, enlarged (front view) ----------------
r = Scene(320, 30, -82, 266, 'Right row, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)
r.d.line((*r.U(7.0, 0, 0), *r.U(19.6, 0, 0)), fill=(120, 140, 132), width=2)
put(r, XR, NAMES[8:], 0, shadow=False); slab(r, 8)
for x, n in zip(XR, NAMES[8:]):
    bx, by = r.U(x, 0, 0); r.d.text((bx, by + 6), n, font=F(17), fill=light, anchor='mt')
hdim(r, 8 + WT, XR[0] - HALF, 6.4, '1 ft', wall=(8 + WT,))
for a, b in zip(XR, XR[1:]): hdim(r, a + HALF, b - HALF, 6.4, '1 ft')
wx, wy = r.U(8, 0, 0); r.d.text((wx, wy + 6), 'wall', font=F(13), fill=gray, anchor='mt')
r.d.text((14, r.H - 16), 'Front view; the right wall is seen end-on.', font=F(14), fill=gray, anchor='lm')
stack([o.img, e.img, r.img], 'assets/ui/uspsa-21-01-setup.png')
