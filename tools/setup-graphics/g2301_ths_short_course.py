# CM 23-01 THS Short Course. Built on scene.py: the whole stage, then the side targets and the back targets enlarged (front views).
# Feet: x across the range with the centerline at 0, y downrange from the front fault line (the line of the front walls).
# Printed numbers kept as printed: shooting area 12 ft wide by 4 ft deep; the front fault line 4 ft; the side targets 8 ft downrange of
# the front line, 1 ft each side of the side wall's end; the back wall 16 ft downrange of the front fault line; the back targets 3 ft
# behind the back wall and 1 ft from its ends; Classic targets 5 ft to the top; the no-shoots' top 8 inches below the target's top.
# Interpretations (see QC_TRACKER.md): the targets are IPSC Classics (the brief draws octagons) and the X-marked ones carry a Classic
# no-shoot over the body, as on 22-06; front walls 4 ft each (12 - 4, not printed); side walls 8 ft, running from the front corners to
# the side targets' row; the back wall 4 ft wide, centred (read from the brief's floor grid); the side spacings run wall to target edge,
# the back spacings wall end to stand leg; walls drawn 6 ft tall (no height printed).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
GUIDE = (150, 160, 154, 200)
WT = 0.1
ROW, BW, BACK = 8, 16, 19
NS = {'T1', 'T3', 'T4', 'T6'}
ZO = 0.45
ART_O = 125 / 207 * 5.2 * ZO                     # target art width (ft) in the whole-stage view
HO = 113 / 125 * ART_O / 2                       # half the drawn Classic plate
LO = 0.73 * 0.85 * ART_O / 1.9                   # a drawn Classic stand leg's centre from the target centre
HE, LE = 113 / 125 * 1.9 / 2, 0.73 * 0.85        # the same at true scale (front views, tw=1.9)

def xs(half, leg):
    return {'T1': -6 - 1 - half, 'T2': -6 + 1 + half, 'T5': 6 - 1 - half, 'T6': 6 + 1 + half, 'T3': -3 - leg, 'T4': 3 + leg}

def tgt(s, x, y, n, label=True, size=17):
    s.classic(x, y, '')
    if n in NS: s.classic_face(x, y, drop=8 / 12)
    if label:
        px, py = s.U(x, y, 5.0); s.d.text((px, py - 4), n, font=F(size), fill=light, anchor='mb')

# ---------------- whole stage ----------------
# Shortened-depth view (skill rule, 2026-10-31), with the 20-02 proportions so the outer side targets stay clear of the side walls.
o = Scene(680, 25, 336, 500, YO=0, dep=0.75, zs=ZO)
K = 0.15
o.U = lambda x, y, z=0: (o.OX + (x - K * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
X = xs(HO, LO)
o.grid(-12, 12, -4, 24)
o.area([(-6, -4), (6, -4), (6, 0), (-6, 0)])
o.label((0, -3.2), 'Shooting area', size=14, col=gray)
# guides first, so they pass behind targets and walls
o.dashed((-6, -4.2), (-6, -6.0)); o.dashed((6, -4.2), (6, -6.0))
# mirrored stage (user, 2026-11-22, the 99-10 rule): each measurement repeated on both sides is drawn once in the whole-stage view (the
# side targets' 8 ft on the right); one caption line says the sides match. The close-ups keep both sides (user, 2026-11-24)
o.dashed((6.2, -4), (8.3, -4), col=GUIDE); o.dashed((6.2, 0), (10.3, 0), col=GUIDE)
o.dashed((X['T6'] + LO + 0.2, ROW), (10.3, ROW), col=GUIDE)
o.dashed((-2.2, BW), (-6.3, BW), col=GUIDE); o.dashed((X['T3'] - LO - 0.2, BACK), (-6.3, BACK), col=GUIDE)
for n in ('T3', 'T4'): tgt(o, X[n], BACK, n)
o.wall(-2, BW, 2, BW, h=6, a=215)                                              # back wall
for n in ('T1', 'T2', 'T5', 'T6'): tgt(o, X[n], ROW, n)
for sx in (-6, 6): o.wall(sx, 0, sx, ROW, h=6, a=215)                          # side walls
o.wall(-6, 0, -2, 0, h=6, a=215); o.wall(2, 0, 6, 0, h=6, a=215)                 # front walls
# dimensions
o.arrow((-5.9, -5.6), (5.9, -5.6)); o.label((0, -6.8), '12 ft', size=17)
o.arrow((7.9, -3.8), (7.9, -0.2), sz=8); o.label((8.3, -2.0), '4 ft', 'lm', size=15)
o.arrow((-1.9, -0.9), (1.9, -0.9), sz=8); o.label((0, -1.95), '4 ft', size=15)
o.arrow((9.9, 0.3), (9.9, ROW - 0.3)); o.label((10.3, 4.0), '8 ft', 'lm', size=16)
o.arrow((0, 0.3), (0, BW - 0.3)); o.label((0.4, 8.5), '16 ft', 'lm', size=17)
o.arrow((-5.9, BW + 0.2), (-5.9, BACK - 0.2), sz=7); o.label((-6.3, BW + 1.5), '3 ft', 'rm', size=14)
o.d.text((14, o.H - 36), 'Targets and walls left and right of the centerline mirror each other.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'The front and back walls are 4 ft wide; the side walls are 8 ft wide.', font=F(14), fill=gray, anchor='lm')

def slab(s, x, h=6):                                     # a wall seen end-on in a front view
    q = [s.U(x - WT, 0, 0), s.U(x + WT, 0, 0), s.U(x + WT, 0, h), s.U(x - WT, 0, h)]
    s.d.polygon(q, fill=(150, 153, 148, 235)); s.d.line(q + [q[0]], fill=(232, 234, 228), width=2)

def hdim(s, x0, x1, z, label, z0=(4.3, 4.3), size=15):
    for xx, zz in zip((x0, x1), z0):
        gx, gy0 = s.U(xx, 0, zz); _, gy1 = s.U(xx, 0, z + 0.3)
        for yy in range(int(gy1), int(gy0), 9): s.d.line((gx, yy, gx, min(yy + 5, gy0)), fill=GUIDE, width=2)
    (ax, ay), (bx, by) = s.U(x0, 0, z), s.U(x1, 0, z)
    s.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=3)
    s.head((ax + 1, ay), (bx, by), amber, 7); s.head((bx - 1, by), (ax, ay), amber, 7)
    s._segs.append(((ax, ay), (bx, by), 'arrow', s._tick()))
    s.d.text(((ax + bx) / 2, ay - 6), label, font=F(size), fill=amber, anchor='mb')

def ldim(s, x0, x1, z, label, size=15):                # a spacing below the ground line, clear of the stand legs
    for xx in (x0, x1):
        gx, gy0 = s.U(xx, 0, -0.1); _, gy1 = s.U(xx, 0, z - 0.15)
        for yy in range(int(gy0), int(gy1), 9): s.d.line((gx, yy, gx, min(yy + 5, gy1)), fill=GUIDE, width=2)
    (ax, ay), (bx, by) = s.U(x0, 0, z), s.U(x1, 0, z)
    s.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=3)
    s.head((ax + 1, ay), (bx, by), amber, 7); s.head((bx - 1, by), (ax, ay), amber, 7)
    s._segs.append(((ax, ay), (bx, by), 'arrow', s._tick()))
    s.d.text(((ax + bx) / 2, ay + 6), label, font=F(size), fill=amber, anchor='mt')

def base(s, n, x):
    bx, by = s.U(x, 0, 0); s.d.text((bx, by + 6), n, font=F(17), fill=light, anchor='mt')

XE = xs(HE, LE)
# ---------------- side targets, enlarged (front view) ----------------
e = Scene(330, 34, 330, 284, 'Side targets, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)
e.d.line((*e.U(-9.4, 0, 0), *e.U(9.4, 0, 0)), fill=(120, 140, 132), width=2)
for n in ('T1', 'T2', 'T5', 'T6'): tgt(e, XE[n], 0, n, label=False); base(e, n, XE[n])
slab(e, -6); slab(e, 6)
hdim(e, XE['T1'] + HE, -6 - WT, 6.4, '1 ft', (4.3, 6.08)); hdim(e, -6 + WT, XE['T2'] - HE, 6.4, '1 ft', (6.08, 4.3))
hdim(e, XE['T5'] + HE, 6 - WT, 6.4, '1 ft', (4.3, 6.08)); hdim(e, 6 + WT, XE['T6'] - HE, 6.4, '1 ft', (6.08, 4.3))
e.d.text((14, e.H - 16), 'Front view; the side walls are seen end-on.', font=F(14), fill=gray, anchor='lm')

# ---------------- back targets, enlarged (front view) ----------------
b = Scene(330, 34, 330, 254, 'Back targets, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)
b.d.line((*b.U(-9.4, 0, 0), *b.U(9.4, 0, 0)), fill=(120, 140, 132), width=2)
for n in ('T3', 'T4'): tgt(b, XE[n], 0, n, size=17)
q = [b.U(-2, 0, 0), b.U(2, 0, 0), b.U(2, 0, 6), b.U(-2, 0, 6)]                    # the back wall, face on, 3 ft in front of the targets
b.d.polygon(q, fill=(150, 153, 148, 235)); b.d.line(q + [q[0]], fill=(232, 234, 228), width=2)
ldim(b, XE['T3'] + LE, -2, -0.9, '1 ft'); ldim(b, 2, XE['T4'] - LE, -0.9, '1 ft')
fx, fy = b.U(0, 0, 3); b.d.text((fx, fy), 'back wall', font=F(15), fill=(40, 44, 42), anchor='mm')
b.d.text((14, b.H - 16), 'Front view, looking downrange.', font=F(14), fill=gray, anchor='lm')
stack([o.img, e.img, b.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-23-01-setup.png')
