# CM 18-07 Someone Is Always Willing To Pay. Built on scene.py: one whole-stage drawing at true height.
# Feet: x across the range with the centerline at 0, y up-range from the box's up-range edge.
# Printed numbers kept as printed: T1/T2 row 36 ft, mini-popper row 30 ft and T3 21 ft from the box; T2's right edge 3 ft left of the
# centerline and T1 2 ft left of T2; P1 and P2 2 ft apart with P2 1 ft right of the centerline; T3's left edge 3 ft right of it; targets 5 ft
# high at the top; box 3 ft x 3 ft; T1's no-shoot left edge on the A zone's left edge, top at the bottom of the target lettering.
# Interpretations (see QC_TRACKER.md): spacings are target edge to target edge and popper base to popper base (so P1 is 1 ft left of the
# centerline); the no-shoot is centred on T1 with its top 1.25 ft below T1's top (as on 18-05); the box is centered on the centerline.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
HALF = 56.5 / 125 * 1.9
GUIDE = (150, 160, 154, 200)
R1, R2, R3 = 36, 30, 21
X = {'T2': -(3 + HALF), 'T3': 3 + HALF}; X['T1'] = X['T2'] - 2 * HALF - 2
P = {'P1': -1.0, 'P2': 1.0}

def targets(s, labels=True):
    s.target(X['T1'], R1, 'T1' if labels else ''); s.ns_face(X['T1'], R1, drop=1.25); s.target(X['T2'], R1, 'T2' if labels else '')
    for n in ('P1', 'P2'):
        s.popper(P[n], R2, '', mini=True)
        if labels:                                   # beside the popper, away from the centerline between them
            bx, by = s.U(P[n], R2, 1.6); s.d.text((bx + (-16 if n == 'P1' else 16), by), n, font=F(22), fill=light, anchor='rm' if n == 'P1' else 'lm')
    s.target(X['T3'], R3, 'T3' if labels else '')

# ---------------- whole stage ----------------
o = Scene(560, 12, 330, 515, YO=-4, zs=1.0, tw=1.9)
o.grid(-14, 14, -4, 38)
o.dashed((0, 0.2), (0, R1 - 0.4), col=(150, 160, 154, 170))
o.label((0.45, 9), 'centerline', 'lm', size=14, col=gray)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Box', 'lm', size=17, col=light)
o.dashed((-12.4, 0), (-1.6, 0), col=GUIDE); o.dashed((1.6, 0), (14.4, 0), col=GUIDE)
o.dashed((-12.4, R1), (-10.0, R1), col=GUIDE); o.dashed((1.6, R2), (14.4, R2), col=GUIDE); o.dashed((5.0, R3), (12.6, R3), col=GUIDE)
targets(o, labels=False)
o.arrow((-12.0, 0.3), (-12.0, R1 - 0.3)); o.label((-12.9, R1 / 2), '36 ft', 'rm')
o.arrow((14.0, 0.3), (14.0, R2 - 0.3)); o.label((14.9, R2 / 2), '30 ft', 'lm')
o.arrow((12.2, 0.3), (12.2, R3 - 0.3)); o.label((11.3, R3 / 2), '21 ft', 'rm')
o.d.text((14, o.H - 16), 'The box is 3 ft x 3 ft.', font=F(14), fill=gray, anchor='lm')
# ---------------- targets, enlarged ----------------
a = Scene(650, 22, 469, 600, 'Targets, enlarged', YO=17.0, zs=1.0, tw=1.9, dep=1.0)
a.grid(-10, 8, 17, 38)
a.dashed((0, 17.2), (0, R1 + 0.6), col=(150, 160, 154, 170))
for x_, y_, d in ((X['T1'] + HALF, R1, 2.6), (X['T2'] - HALF, R1, 2.6), (X['T2'] + HALF, R1, 1.6), (-1.0, R2, 2.6), (1.0, R2, 2.6), (X['T3'] - HALF, R3, 2.2)):
    a.dashed((x_, y_), (x_, y_ - d))
targets(a)
# T1 to T2, and T2 to the centerline (in front of the T1/T2 row)
a.arrow((X['T1'] + HALF + 0.05, R1 - 2.2), (X['T2'] - HALF - 0.05, R1 - 2.2)); a.label(((X['T1'] + X['T2']) / 2, R1 - 2.9), '2 ft', size=18)
a.arrow((X['T2'] + HALF + 0.05, R1 - 1.2), (-0.05, R1 - 1.2)); a.label((-1.5, R1 - 1.9), '3 ft', size=18)
# the poppers: 1 ft either side of the centerline, 2 ft apart
a.arrow((-0.95, R2 - 1.2), (-0.05, R2 - 1.2), sz=8); a.arrow((0.05, R2 - 1.2), (0.95, R2 - 1.2), sz=8)
a.label((-1.4, R2 - 1.2), '1 ft', 'rm', size=16); a.label((1.4, R2 - 1.2), '1 ft', 'lm', size=16)
a.arrow((-0.95, R2 - 2.2), (0.95, R2 - 2.2), sz=8); a.label((1.4, R2 - 2.2), '2 ft', 'lm', size=16)
# T3: 3 ft from the centerline to its left edge
a.arrow((0.05, R3 - 1.8), (X['T3'] - HALF - 0.05, R3 - 1.8)); a.label((1.5, R3 - 2.5), '3 ft', size=18)
# the poppers' type is in the description (D14, user, 2026-11-24): no caption here, the empty band trimmed
a.img = a.img.crop((0, 0, a.img.width, a.H - 28))
stack([o.img, a.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-18-07-setup.png')
