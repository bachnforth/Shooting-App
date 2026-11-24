# CM 24-06 Surely You Can't Be Serious. Built on scene.py: the whole stage, then the rear row enlarged (front view).
# Feet: x across the range with the centerline at 0, y downrange from the shooting area's front fault line.
# Printed numbers kept as printed: shooting area 20 ft x 4 ft, start stick centred behind it; the rear row 25 ft from the front fault
# line; 8 ft walls, the cross walls 15 ft from the rear targets with a 4 ft gap (2 ft each side of centre); the angled walls' near edge
# 5 ft from the centerline; the side pairs 6 ft in front of the rear row, their inside stand legs 11 ft from the centerline, 1 ft apart
# edge to edge; rear row gaps 1 ft and 3 ft; targets 5 ft to the top of the head; no-shoots upside down, 8 inches below the shoulders.
# Interpretations (see QC_TRACKER.md): every wall is 8 ft (the angled walls run from the cross walls' inside ends back to 5 ft off the
# centerline, so about 7.4 ft deep); the centre rear target stands on the centerline; the rear gaps mirror (3, 1, 1, 3 ft, only one side
# printed); the hard covers read from the picture (T3 below a line from its left shoulder, T7 below a line from its right shoulder, T5
# both sides of the A zone); the inner target of each side pair carries the no-shoot; walls drawn 6 ft tall (no height printed).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
GUIDE = (150, 160, 154, 200)
NS_DROP = (SHOULDER_Y - 5) * 5.2 / 207 + 8 / 12
RR, PR, WY = 25, 19, 10                                       # rear row, side pairs, cross walls
WD = (8 ** 2 - 3 ** 2) ** 0.5                                 # angled wall depth: 8 ft long, 3 ft across
COV = {'T3': 'diagm', 'T5': 'sides', 'T7': 'diag'}
NS = {'T2', 'T8'}

def geom(zs, tw=None):
    art = tw if tw else 125 / 207 * 5.2 * zs
    return 56.5 / 125 * art, 0.73 * art / 1.9                 # half plate, stand-leg offset

def xs(half, leg):
    rear = {'T5': 0, 'T6': 2 * half + 1, 'T4': -(2 * half + 1)}
    rear['T7'] = rear['T6'] + 2 * half + 3; rear['T3'] = -rear['T7']
    side = {'T2': -11 - leg, 'T8': 11 + leg}
    side['T1'] = side['T2'] - 2 * half - 1; side['T9'] = -side['T1']
    return rear, side

def tgt(s, x, y, n, label=True, size=15, below=False):
    s.target(x, y, '', cover=COV.get(n))
    if n in NS: s.ns_face(x, y, drop=NS_DROP, inverted=True)
    if label:
        if below: bx, by = s.U(x, y, 0); s.d.text((bx, by + 6), n, font=F(size), fill=light, anchor='mt')
        else: px, py = s.U(x, y, 5.3); s.d.text((px, py - 3), n, font=F(size), fill=light, anchor='mb')

def hdim(s, x0, x1, y, z, label, size=13):                     # a spacing above the targets, guides up from the plate edges
    for xx in (x0, x1):
        gx, gy0 = s.U(xx, y, 4.3); _, gy1 = s.U(xx, y, z + 0.3)
        for yy in range(int(gy1), int(gy0), 8): s.d.line((gx, yy, gx, min(yy + 4, gy0)), fill=GUIDE, width=2)
    (ax, ay), (bx, by) = s.U(x0, y, z), s.U(x1, y, z)
    s.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=2)
    s.head((ax + 1, ay), (bx, by), amber, 6); s.head((bx - 1, by), (ax, ay), amber, 6)
    s._segs.append(((ax, ay), (bx, by), 'arrow', s._tick()))
    s.d.text(((ax + bx) / 2, ay - 5), label, font=F(size), fill=amber, anchor='mb')

# ---------------- whole stage ----------------
ZO = 0.6
HO, LO = geom(ZO)
REAR, SIDE = xs(HO, LO)
# The standard shortened-depth view (21-01): depth at 60 percent with the -0.25 shear every wall stage uses.
o = Scene(530, 16, 345, 438, YO=-6, dep=0.6, zs=ZO)
o.U = lambda x, y, z=0: (o.OX + (x - 0.25 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-17, 21, -6, 28)
o.area([(-10, -4), (10, -4), (10, 0), (-10, 0)])
o.label((-5, -2), 'Shooting area', size=13, col=gray)
sx0, sy0 = o.U(0, -4.15); sx1, sy1 = o.U(0, -5.6); o.d.line((sx0, sy0, sx1, sy1), fill=(214, 64, 52), width=5)
o.label((0.5, -5.3), 'start stick', 'lm', size=12, col=gray)
# guides first, so they pass behind targets and walls
o.dashed((10.2, -4), (12.6, -4), col=GUIDE); o.dashed((10.2, 0), (16.9, 0), col=GUIDE)
o.dashed((-10, -4.2), (-10, -7.2)); o.dashed((10, -4.2), (10, -7.2))
o.dashed((REAR['T7'] + LO + 0.2, RR), (16.9, RR), col=GUIDE)
o.dashed((2.1, WY), (0.6, WY), col=GUIDE); o.dashed((LO + 0.15, RR), (0.6, RR), col=GUIDE)
o.dashed((SIDE['T2'] + LO + 0.2, PR), (-9.1, PR), col=GUIDE); o.dashed((REAR['T3'] - LO - 0.2, RR), (-9.9, RR), col=GUIDE)
for n, x in REAR.items(): tgt(o, x, RR, n)
for n, x in SIDE.items(): tgt(o, x, PR, n, below=True)
for sx in (-1, 1):
    o.wall(sx * 2, WY, sx * 10, WY, h=6, a=215)                                     # cross wall
    o.wall(sx * 5, WY - WD, sx * 2, WY, h=6, a=215)                                 # angled wall
# dimensions
o.arrow((-9.9, -6.8), (9.9, -6.8)); o.label((0, -8.4), '20 ft', size=16)
o.arrow((12.2, -3.8), (12.2, -0.2), sz=8); o.label((13.3, -2.0), '4 ft', 'lm', size=14)
o.arrow((16.5, 0.3), (16.5, RR - 0.3)); o.label((17.4, 12.5), '25 ft', 'lm', size=16)
o.arrow((-1.95, WY + 0.4), (1.95, WY + 0.4), sz=7); o.label((-0.6, WY - 1.5), '4 ft', size=13)
o.arrow((1.0, WY + 0.2), (1.0, RR - 0.2), sz=8); o.label((1.4, 17.4), '15 ft', 'lm', size=14)
o.arrow((-9.5, PR + 0.2), (-9.5, RR - 0.2), sz=8); o.label((-9.1, 22.0), '6 ft', 'lm', size=14)
# mirrored stage (user, 2026-11-22, the 99-10 rule): the 5 ft to the angled wall on the left only; the close-up keeps both sides (user, 2026-11-24)
o.arrow((-0.05, WY - WD), (-4.9, WY - WD), sz=7); o.label((-2.5, WY - WD - 1.2), '5 ft', size=13)
o.dashed((0, WY - WD - 1.6), (0, WY - 2.4), col=(150, 160, 154, 170)); o.label((0.35, WY - WD - 1.3), 'centerline', 'lm', size=12, col=gray)   # where the 5 ft starts
o.d.text((14, o.H - 36), 'Targets and walls left and right of the centerline mirror each other.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'Each wall is 8 ft wide.', font=F(14), fill=gray, anchor='lm')

# ---------------- all targets, enlarged (front view) ----------------
HE, LE = geom(1.0, 1.9)
RE, SE = xs(HE, LE)
r = Scene(330, 20, 330, 230, 'Targets, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)
r.d.line((*r.U(-16.2, 0, 0), *r.U(16.2, 0, 0)), fill=(120, 140, 132), width=2)
cx, cy0 = r.U(0, 0, -0.1); _, cy1 = r.U(0, 0, -1.6)
for n, x in list(RE.items()) + list(SE.items()): tgt(r, x, 0, n, size=16, below=True)
order = ['T3', 'T4', 'T5', 'T6', 'T7']
for a_, b_, g in zip(order, order[1:], ('3 ft', '1 ft', '1 ft', '3 ft')):
    hdim(r, RE[a_] + HE, RE[b_] - HE, 0, 6.0, g, size=14)
hdim(r, SE['T1'] + HE, SE['T2'] - HE, 0, 6.0, '1 ft', size=14); hdim(r, SE['T8'] + HE, SE['T9'] - HE, 0, 6.0, '1 ft', size=14)
r.dashed((0, 0, -1.1), (0, 0, -2.3), col=(150, 160, 154, 200))
fx, fy = r.U(0, 0, -2.75); r.d.text((fx, fy), 'centerline', font=F(12), fill=gray, anchor='mt')
for sx in (-1, 1):
    ax, ay = r.U(sx * 0.05, 0, -1.75); bx, by = r.U(sx * (11 - 0.05), 0, -1.75)
    for xx in (sx * 11,):
        gx, g0 = r.U(xx, 0, -0.1); _, g1 = r.U(xx, 0, -2.0)
        for yy in range(int(g0), int(g1), 8): r.d.line((gx, yy, gx, min(yy + 4, g1)), fill=GUIDE, width=2)
    r.d.line((ax, ay, bx, by), fill=amber, width=3); r.head((ax, ay), (bx, by), amber, 8); r.head((bx, by), (ax, ay), amber, 8)
    r._segs.append(((ax, ay), (bx, by), 'arrow', r._tick()))
    r.d.text(((ax + bx) / 2, ay + 5), '11 ft', font=F(14), fill=amber, anchor='mt')
r.d.text((14, r.H - 16), 'Front view, looking downrange; the side pairs stand nearer than the rear row.', font=F(13), fill=gray, anchor='lm')
stack([o.img, r.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-24-06-setup.png')
