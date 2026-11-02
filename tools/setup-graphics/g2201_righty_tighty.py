# CM 22-01 Righty Tighty. Built on scene.py: the whole stage, then the side targets enlarged (front view).
# Feet: x across the range with the centerline at 0, y downrange from the shooting area's rear fault line.
# Printed numbers kept as printed: shooting area 12 ft wide by 19 ft long; walls 8 ft; the side walls start 3 ft from the rear fault line;
# start stick 1 ft long, centred 8 ft back from the forward wall and 6 ft from the side wall; the forward fault line is 4 ft; the side
# targets 1 ft off the side walls and 1 ft apart edge to edge; the first downrange target's right edge 2 ft from the right side wall (the
# centre of the forward fault line) and 10 ft downrange of it; downrange targets 2 ft apart edge to edge and 4 ft back from each other;
# no-shoots upside down, 8 inches below the shoulders; targets 5 ft at the shoulders.
# Interpretations (see QC_TRACKER.md): walls read from the brief's picture: two 8 ft sections down each side (3 to 19 ft from the rear
# fault line) and the forward wall from the left side 8 ft across, leaving the 4 ft forward fault line on the right; the side targets
# stand level with the forward wall, facing uprange; the 10 ft runs from the forward fault line to the first downrange target's row; the
# X-marked targets (the outer side targets and the middle downrange one) carry the no-shoots; walls drawn 6 ft tall (no height printed).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
HALF = 56.5 / 125 * 1.9
LEG = 0.73
GUIDE = (150, 160, 154, 200)
WT = 0.1
FW = 19                                                      # forward wall and forward fault line
PITCH = 2 * HALF + 1
XL = [-6 - 1 - HALF - i * PITCH for i in range(3)][::-1]     # T1..T3, T3's right edge 1 ft left of the left side wall
XR = [6 + 1 + HALF + i * PITCH for i in range(3)]            # T7..T9, T7's left edge 1 ft right of the right side wall
X6 = 4 - HALF; X5 = X6 - 2 * HALF - 2; X4 = X5 - 2 * HALF - 2  # downrange: T6's right edge on the forward fault line's centre
Y6, Y5, Y4 = FW + 10, FW + 14, FW + 18
NS = {'T1', 'T5', 'T9'}
NS_DROP = (SHOULDER_Y - 5) * 5.2 / 207 + 8 / 12              # shoulders plus 8 inches

def tgt(s, x, y, n, label=True, shadow=True, size=17):
    s.target(x, y, '', shadow=shadow)
    if n in NS: s.ns_face(x, y, drop=NS_DROP, inverted=True)
    if label:
        px, py = s.U(x, y, 5.2); s.d.text((px, py - 4), n, font=F(size), fill=light, anchor='mb')

# ---------------- whole stage ----------------
# Shortened-depth view (skill rule, 2026-10-31): depth at 60 percent so the long side walls look their true length.
o = Scene(670, 20, 372, 568, YO=0, dep=0.6, zs=0.6)
o.U = lambda x, y, z=0: (o.OX + (x - 0.2 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-18, 12, -3, 40)
o.area([(-6, 0), (6, 0), (6, FW), (-6, FW)])
o.label((2.0, 4.6), 'Shooting area', size=15, col=gray)
sx0, sy0 = o.U(-0.5, 11); sx1, sy1 = o.U(0.5, 11); o.d.line((sx0, sy0, sx1, sy1), fill=(214, 64, 52), width=5)   # the start stick
o.label((0.8, 11.3), 'start stick', 'lm', size=12, col=gray)
# guides first, so they pass behind targets and walls
o.dashed((-6.2, 0), (-8.4, 0), col=GUIDE); o.dashed((-6.2, 3), (-8.4, 3), col=GUIDE)
o.dashed((0, 10.9), (0, 10.0), col=GUIDE)
o.dashed((X6 - HALF, Y6 - 0.2), (X6 - HALF, Y6 - 1.6), col=GUIDE); o.dashed((X5 + HALF, Y5 - 0.2), (X5 + HALF, Y6 - 1.6), col=GUIDE)
o.dashed((X5 - HALF, Y5 - 0.2), (X5 - HALF, Y5 - 1.6), col=GUIDE); o.dashed((X4 + HALF, Y4 - 0.2), (X4 + HALF, Y5 - 1.6), col=GUIDE)
for x, y in ((X6 - LEG, Y6), (X5 - LEG, Y5), (X4 - LEG, Y4)): o.dashed((x - 0.2, y), (-7.4, y), col=GUIDE)
o.dashed((4, FW - 1.0), (4, FW - 0.2), col=GUIDE)
for x, y, n in ((X4, Y4, 'T4'), (X5, Y5, 'T5'), (X6, Y6, 'T6')): tgt(o, x, y, n)
for x, n in zip(XL, ('T1', 'T2', 'T3')): tgt(o, x, FW, n)
for x, n in zip(XR, ('T7', 'T8', 'T9')): tgt(o, x, FW, n)
for sx in (-6, 6):
    o.wall(sx, 11, sx, FW, h=6, a=215); o.wall(sx, 3, sx, 11, h=6, a=215)        # side walls, two 8 ft sections each
o.wall(-6, FW, 2, FW, h=6, a=215)                                               # forward wall
# dimensions
o.arrow((-8.0, 0.2), (-8.0, 2.8), sz=8); o.label((-8.5, 1.5), '3 ft', 'rm', size=16)
o.arrow((-4.0, 0.3), (-4.0, FW - 0.3)); o.label((-3.6, 6.0), '19 ft', 'lm', size=17)
o.arrow((0.1, 10.2), (5.85, 10.2), sz=8); o.label((3.0, 9.0), '6 ft', size=16)
o.arrow((0, 11.3), (0, FW - 0.3), sz=9); o.label((0.4, 15.2), '8 ft', 'lm', size=16)
o.arrow((2.05, FW - 0.7), (3.95, FW - 0.7), sz=7); o.label((3.0, FW - 1.9), '2 ft', size=14)
o.arrow((4.05, FW - 0.7), (5.95, FW - 0.7), sz=7); o.label((5.0, FW - 1.9), '2 ft', size=14)
o.arrow((4, FW + 0.3), (4, Y6 - 0.3)); o.label((4.4, FW + 5), '10 ft', 'lm', size=17)
o.arrow((-7.0, Y6 + 0.3), (-7.0, Y5 - 0.3), sz=8); o.label((-7.4, Y6 + 2), '4 ft', 'rm', size=16)
o.arrow((-7.0, Y5 + 0.3), (-7.0, Y4 - 0.3), sz=8); o.label((-7.4, Y5 + 2), '4 ft', 'rm', size=16)
o.arrow((X5 + HALF + 0.1, Y6 - 1.2), (X6 - HALF - 0.1, Y6 - 1.2), sz=7); o.label(((X5 + X6) / 2, Y6 - 2.4), '2 ft', size=14)
o.arrow((X4 + HALF + 0.1, Y5 - 1.2), (X5 - HALF - 0.1, Y5 - 1.2), sz=7); o.label(((X4 + X5) / 2, Y5 - 2.4), '2 ft', size=14)
o.dashed((-6, 0), (-6, -1.6)); o.dashed((6, 0), (6, -1.6)); o.arrow((-5.9, -1.2), (5.9, -1.2)); o.label((0, -2.4), '12 ft', size=18)
o.d.text((14, o.H - 36), 'Each wall is 8 ft long. The downrange targets are 2 ft apart edge to edge', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'and 4 ft apart stand base to stand base.', font=F(14), fill=gray, anchor='lm')

def slab(s, x, h=6):
    q = [s.U(x - WT, 0, 0), s.U(x + WT, 0, 0), s.U(x + WT, 0, h), s.U(x - WT, 0, h)]
    s.d.polygon(q, fill=(150, 153, 148, 235)); s.d.line(q + [q[0]], fill=(232, 234, 228), width=2)

def hdim(s, x0, x1, z, label, size=15, wall=()):
    for xx in (x0, x1):
        gx, gy0 = s.U(xx, 0, 6.08 if xx in wall else 4.3); _, gy1 = s.U(xx, 0, z + 0.3)
        for yy in range(int(gy1), int(gy0), 9): s.d.line((gx, yy, gx, min(yy + 5, gy0)), fill=GUIDE, width=2)
    (ax, ay), (bx, by) = s.U(x0, 0, z), s.U(x1, 0, z)
    s.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=3)
    s.head((ax + 1, ay), (bx, by), amber, 7); s.head((bx - 1, by), (ax, ay), amber, 7)
    s._segs.append(((ax, ay), (bx, by), 'arrow', s._tick()))
    s.d.text(((ax + bx) / 2, ay - 6), label, font=F(size), fill=amber, anchor='mb')

# ---------------- side targets, enlarged (front view) ----------------
e = Scene(320, 22, 330, 266, 'Side targets, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)
e.d.line((*e.U(-14.6, 0, 0), *e.U(14.6, 0, 0)), fill=(120, 140, 132), width=2)
q = [e.U(-6, 0, 0), e.U(2, 0, 0), e.U(2, 0, 6), e.U(-6, 0, 6)]                      # the forward wall, face on
e.d.polygon(q, fill=(150, 153, 148, 235)); e.d.line(q + [q[0]], fill=(232, 234, 228), width=2)
slab(e, 6)                                                                       # the right side wall, end-on
for x, n in list(zip(XL, ('T1', 'T2', 'T3'))) + list(zip(XR, ('T7', 'T8', 'T9'))):
    tgt(e, x, 0, n, label=False, shadow=False); bx, by = e.U(x, 0, 0); e.d.text((bx, by + 6), n, font=F(17), fill=light, anchor='mt')
for a, b in zip(XL, XL[1:]): hdim(e, a + HALF, b - HALF, 6.4, '1 ft')
hdim(e, XL[2] + HALF, -6, 6.4, '1 ft', wall=(-6,))
hdim(e, 6 + WT, XR[0] - HALF, 6.4, '1 ft', wall=(6 + WT,))
for a, b in zip(XR, XR[1:]): hdim(e, a + HALF, b - HALF, 6.4, '1 ft')
fx, fy = e.U(-2, 0, 3); e.d.text((fx, fy), 'forward wall', font=F(15), fill=(40, 44, 42), anchor='mm')
ox_, oy_ = e.U(4, 0, 0); e.d.text((ox_, oy_ + 6), 'forward fault line', font=F(13), fill=gray, anchor='mt')
e.d.text((14, e.H - 16), 'Front view, looking downrange; the right side wall is seen end-on.', font=F(14), fill=gray, anchor='lm')
stack([o.img, e.img], 'assets/ui/uspsa-22-01-setup.png')
