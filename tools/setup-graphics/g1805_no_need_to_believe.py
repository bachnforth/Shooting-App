# CM 18-05 No Need To Believe In Either Side. Built on scene.py: the whole stage, then the back row enlarged (front view).
# Feet: x across the range with the centerline at 0, y up-range from the box's up-range edge.
# Printed numbers kept as printed: T1/T2 row 32 ft, mini-popper row 36 ft and T3-T6 row 40 ft from the box; T1's inside edge 9 ft left of the
# centerline; P2 6 ft left of it and P1 2 ft beyond P2; T4 and T5 4 in apart, 2 in either side of the centerline; T3 2 ft left of T4 and
# T6 2 ft right of T5; targets 5 ft high at the top; box 3 ft x 3 ft; T1/T2 hard cover set to both edges of the A zone; on T4 and T5 the
# no-shoot's left edge lines up with the A zone's left edge and its top with the bottom of the target's lettering.
# Interpretations (see QC_TRACKER.md): T2, P3 and P4 mirror T1, P2 and P1 on the right (the brief only dimensions the left); spacings are
# target edge to target edge and popper base to popper base; the no-shoot is centred on its target (a metric head is as wide as the A zone);
# the lettering's bottom is just under half way down the target, so each no-shoot's top is 1.25 ft below its target's top; the box is
# centered on the centerline.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
HALF = 56.5 / 125 * 1.9                      # half a target's width as drawn
GUIDE = (150, 160, 154, 200)
R1, R2, R3 = 32, 36, 40
NS_DROP = 1.25                               # no-shoot top below its target's top (bottom of the target lettering)
X = {'T1': -(9 + HALF), 'T2': 9 + HALF, 'T4': -(2 / 12 + HALF), 'T5': 2 / 12 + HALF}
X['T3'] = X['T4'] - 2 * HALF - 2; X['T6'] = X['T5'] + 2 * HALF + 2
P = {'P1': -8.0, 'P2': -6.0, 'P3': 6.0, 'P4': 8.0}

def back_row(s, y, labels=True):
    for n in ('T3', 'T4', 'T5', 'T6'): s.target(X[n], y, n if labels else '', dx=(-14 if n == 'T4' else 14 if n == 'T5' else 0))
    for n in ('T4', 'T5'): s.ns_face(X[n], y, drop=NS_DROP)

# ---------------- whole stage ----------------
o = Scene(540, 12, 330, 495, YO=-4, zs=1.0, tw=1.9)
o.grid(-16, 16, -4, 42)
o.dashed((0, 0.2), (0, R3 - 0.4), col=(150, 160, 154, 170))
o.label((0.45, 12), 'centerline', 'lm', size=14, col=gray)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Box', 'lm', size=17, col=light)
o.dashed((-14.6, 0), (-1.6, 0), col=GUIDE); o.dashed((1.6, 0), (16.0, 0), col=GUIDE)
o.dashed((-14.6, R1), (-11.2, R1), col=GUIDE); o.dashed((8.8, R2), (14.4, R2), col=GUIDE); o.dashed((6.6, R3), (16.0, R3), col=GUIDE)
back_row(o, R3, labels=False)
for n in ('P1', 'P2', 'P3', 'P4'): o.popper(P[n], R2, '', mini=True)
o.target(X['T1'], R1, '', cover='sides'); o.target(X['T2'], R1, '', cover='sides')
o.arrow((-14.2, 0.3), (-14.2, R1 - 0.3)); o.label((-14.9, R1 / 2), '32 ft', 'rm')
o.arrow((14.0, 0.3), (14.0, R2 - 0.3)); o.label((13.2, R2 / 2), '36 ft', 'rm')
o.arrow((15.6, 0.3), (15.6, R3 - 0.3)); o.label((16.3, R3 / 2 - 4), '40 ft', 'lm')
o.d.text((14, o.H - 16), 'The box is 3 ft x 3 ft. The target area is enlarged below.', font=F(14), fill=gray, anchor='lm')
# ---------------- target area, enlarged ----------------
a = Scene(660, 22, 461, 590, 'Target area, enlarged', YO=29.0, zs=1.0, tw=1.9, dep=1.6)   # seen from higher up so the rows 4 ft apart stay apart
a.grid(-12, 12, 29, 41)
a.dashed((0, 29.2), (0, R3 - 0.4), col=(150, 160, 154, 170))
a.dashed((-9.0, R1), (-9.0, R1 - 2.0)); a.dashed((-8.0, R2), (-8.0, R2 - 1.6)); a.dashed((-6.0, R2), (-6.0, R2 - 1.6))
back_row(a, R3)
for n in ('P1', 'P2', 'P3', 'P4'): a.popper(P[n], R2, n, mini=True)
a.target(X['T1'], R1, 'T1', cover='sides'); a.target(X['T2'], R1, 'T2', cover='sides')
a.arrow((-8.92, R1 - 1.6), (-0.08, R1 - 1.6)); a.label((-4.5, R1 - 2.4), '9 ft', size=18)
a.arrow((-7.92, R2 - 1.2), (-6.08, R2 - 1.2), sz=8); a.label((-7.0, R2 - 2.0), '2 ft', size=16)
a.arrow((-5.92, R2 - 1.2), (-0.08, R2 - 1.2)); a.label((-3.0, R2 - 2.0), '6 ft', size=18)
a.d.text((14, a.H - 36), 'P1 to P4 are mini-poppers.', font=F(14), fill=gray, anchor='lm')
a.d.text((14, a.H - 16), 'The back row is enlarged below.', font=F(14), fill=gray, anchor='lm')
# ---------------- back row, enlarged (front view) ----------------
e = Scene(400, 40, 330, 310, 'Back row, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)
e.d.line((*e.U(-7.6, 0, 0), *e.U(7.6, 0, 0)), fill=(120, 140, 132), width=2)
e.d.line((*e.U(0, 0, 0), *e.U(0, 0, 5.75)), fill=(150, 160, 154, 170), width=1)    # the centerline, up to the 2 in arrows
back_row(e, 0, labels=False)
for n in ('T3', 'T4', 'T5', 'T6'):             # names under the ground line, clear of the dimensions above
    bx, by = e.U(X[n], 0, 0); e.d.text((bx, by + 8), n, font=F(24), fill=light, anchor='mt')
def hdim(x0, x1, z, label, gz0=4.4, side=None):
    for xx in (x0, x1):
        gx, gy0 = e.U(xx, 0, gz0); _, gy1 = e.U(xx, 0, z + 0.3)
        for yy in range(int(gy1), int(gy0), 9): e.d.line((gx, yy, gx, min(yy + 5, gy0)), fill=GUIDE, width=2)
    (ax, ay), (bx, by) = e.U(x0, 0, z), e.U(x1, 0, z)
    e.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=3); sz = 5 if abs(bx - ax) < 14 else 9
    e.head((ax + 1, ay), (bx, by), amber, sz); e.head((bx - 1, by), (ax, ay), amber, sz)
    if side == 'l': e.d.text((ax - 6, ay), label, font=F(16), fill=amber, anchor='rm')
    elif side == 'r': e.d.text((bx + 6, by), label, font=F(16), fill=amber, anchor='lm')
    else: e.d.text(((ax + bx) / 2, ay - 8), label, font=F(16), fill=amber, anchor='mb')
EDGE = 2 / 12                                # T4's and T5's inside edges, 2 in either side of the centerline
hdim(X['T3'] + HALF, -EDGE - 2 * HALF, 5.5, '2 ft'); hdim(EDGE + 2 * HALF, X['T6'] - HALF, 5.5, '2 ft')
hdim(-EDGE, 0.0, 5.5, '2 in', side='l'); hdim(0.0, EDGE, 5.5, '2 in', side='r'); hdim(-EDGE, EDGE, 6.3, '4 in')
e.d.text((14, e.H - 16), 'Front view. Spacings are target edge to target edge.', font=F(14), fill=gray, anchor='lm')
stack([o.img, a.img, e.img], 'assets/ui/uspsa-18-05-setup.png')
