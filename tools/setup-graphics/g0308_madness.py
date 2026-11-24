# CM 03-08 Madness. Built on scene.py: one whole-stage drawing at true height.
# Feet: x across the range with the centerline at 0, y up-range from the up-range edge of Box A (the 30 ft line).
# Printed numbers kept as printed: target row 30 ft from Box A, T4 centered on the centerline, T1 1 ft left of T2's
# non-scoring edge and T7 1 ft right of T6's, Box A 3 ft x 3 ft.
# Target spacing follows from the no-shoot rules (each no-shoot's edges lie on the stated perforations), measured on the app's
# target art: A zone (head-box width) half 21 px, C zone (light face) half 41 px, plate half 56.5 px, art 125 px = 1.9 ft.
#   NS T3/T4 and T4/T5: one edge on T4's A-zone perforation, the other on T3's / T5's C-zone perforation.
#   NS T2/T3 and T5/T6: edges on the C-zone perforations of both targets.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
PX = 1.9 / 125
A, C, P = 21 * PX, 41 * PX, 56.5 * PX      # half widths: A zone, C zone, plate (non-scoring edge)
W = 2 * P                                   # a no-shoot is a full target, so it is one plate wide
t4 = 0.0
t3 = t4 - A - W - C
t2 = t3 - 2 * C - W
t1 = t2 - 2 * P - 1.0
X = {'T1': t1, 'T2': t2, 'T3': t3, 'T4': t4, 'T5': -t3, 'T6': -t2, 'T7': -t1}
NS = [(t2 + t3) / 2, (t3 + C - A) / 2, -(t3 + C - A) / 2, -(t2 + t3) / 2]
GUIDE = (150, 160, 154, 200)
ROW, EDGE_A = 30, 0

o = Scene(920, 24, 440, 850, YO=-4, zs=1.0, tw=1.9)
o.grid(-14, 14, -4, 32)
o.dashed((0, -3.0), (0, 31.0), col=(150, 160, 154, 170))
o.label((-0.55, 12), 'centerline', 'rm', size=14, col=gray)
o.dashed((-11.0, ROW), (10.5, ROW), col=GUIDE); o.dashed((-11.0, EDGE_A), (-1.5, EDGE_A), col=GUIDE)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Box A', 'lm', size=17, col=light)
for nm in ('T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'): o.target(X[nm], ROW, nm)
for nx in NS: o.ns_face(nx, ROW)             # no-shoots in front of the targets they overlap
# 1 ft from T1's right edge to T2's left edge; mirrored stage (user, 2026-11-22, the 99-10 rule): T6 to T7 is not drawn, the caption says
# the sides match
for l, r in ((t1 + P, t2 - P),):
    o.dashed((l, ROW), (l, ROW - 2.4)); o.dashed((r, ROW), (r, ROW - 2.4))
    o.arrow((l + 0.03, ROW - 1.9), (r - 0.03, ROW - 1.9), sz=7); o.label(((l + r) / 2, ROW - 3.1), '1 ft', size=18)
o.arrow((-11.0, EDGE_A + 0.3), (-11.0, ROW - 0.3)); o.label((-11.5, 12), '30 ft', 'rm')
o.d.text((14, o.H - 36), 'Target placement is mirrored across the centerline.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'Box A is 3 ft x 3 ft.', font=F(14), fill=gray, anchor='lm')
stack([o.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-03-08-setup.png')
print({k: round(v, 2) for k, v in X.items()}, [round(n, 2) for n in NS])
