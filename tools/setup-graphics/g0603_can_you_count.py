# CM 06-03 Can You Count. Built on scene.py: one whole-stage drawing at true height.
# Feet: x across the range with the centerline at 0, y up-range from the up-range edge of Box A (the 10 ft line).
# Printed numbers kept as printed: back row (T2, T3) 10 ft from Box A, front row (T1, T4) 4 ft in front of it, T2 and T3 1 ft either
# side of the centerline, T1 and T4 4 ft either side, Box A 3 ft x 3 ft; shoulders T1/T4 4 ft, T2/T3 5 ft; T1/T4 angled 45 degrees.
# Interpretations (see QC_TRACKER.md): the 1 ft runs to T2's and T3's plate edges and the 4 ft to T1's and T4's inside stand legs;
# T1 and T4 face in toward the centerline and downrange; each has a no-shoot on its outer side whose C-zone perforation overlays
# the target's, its bottom level with the target's bottom (so it overlaps the target by the width of the D zone on each side).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
import math
PX = 1.9 / 125
P, C = 56.5 * PX, 41 * PX                  # half widths: plate, C zone
LEG = 0.73
GUIDE = (150, 160, 154, 200)
BACK, FRONT, EDGE_A = 10, 6, 0
T2X = 1 + P                                # T2 / T3: plate edges 1 ft from the centerline
T1X = 4 + LEG                              # T1 / T4: inside legs 4 ft from the centerline
NSX = T1X + 2 * P - 2 * (P - C)            # no-shoot centre: its C-zone line on the target's

o = Scene(640, 30, 420, 590, YO=-4, zs=1.0, tw=1.9)
o.grid(-12, 12, -4, 12)
o.dashed((0, -3.0), (0, BACK + 0.8), col=(150, 160, 154, 170))
o.label((0.5, 0.8), 'centerline', 'lm', size=14, col=gray)
o.dashed((-10.6, BACK), (8.5, BACK), col=GUIDE); o.dashed((-8.6, FRONT), (8.5, FRONT), col=GUIDE)
o.dashed((-10.6, EDGE_A), (-1.5, EDGE_A), col=GUIDE)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Box A', 'lm', size=17, col=light)
o.target(-T2X, BACK, 'T2'); o.target(T2X, BACK, 'T3')
for sx in (-1, 1):                         # 1 ft from the centerline to T2's / T3's plate edge
    e = sx * 1.0
    o.dashed((e, BACK), (e, BACK - 1.4))
    o.arrow((sx * 0.04, BACK - 1.1), (e - sx * 0.04, BACK - 1.1), sz=8); o.label((sx * 0.5 - 0.1, BACK - 1.85), '1 ft', size=16)
# where T1 and T4 face: 45 degrees to the centerline, in toward it and downrange
for sx in (-1, 1):
    bx, by = o.U(sx * T1X, FRONT); ex, ey = o.U(sx * T1X - sx * 2.1, FRONT - 2.1)
    L = math.hypot(ex - bx, ey - by)
    for i in range(1, int(L // 12) + 1):
        px_, py_ = bx + (ex - bx) * i * 12 / L, by + (ey - by) * i * 12 / L; o.d.ellipse((px_ - 2.1, py_ - 2.1, px_ + 2.1, py_ + 2.1), fill=(222, 224, 218, 170))
o.target(-T1X, FRONT, '', drop=1.0); o.ns_face(-NSX, FRONT, drop=1.0)
o.target(T1X, FRONT, '', drop=1.0); o.ns_face(NSX, FRONT, drop=1.0)
o.label((-T1X + 1.0, FRONT + 6.0), 'T1', size=24, col=light); o.label((T1X + 0.9, FRONT + 6.0), 'T4', size=24, col=light)
for sx in (-1, 1):                         # 4 ft from the centerline to T1's / T4's inside leg
    lx = sx * 4.0
    o.dashed((lx, FRONT), (lx, FRONT - 3.0))
    o.arrow((sx * 0.06, FRONT - 2.6), (lx - sx * 0.06, FRONT - 2.6)); o.label((sx * 2.0, FRONT - 3.4), '4 ft', size=18)
o.arrow((-8.6, FRONT + 0.2), (-8.6, BACK - 0.2), sz=9); o.label((-9.0, 8), '4 ft', 'rm', size=18)
o.arrow((-10.6, EDGE_A + 0.2), (-10.6, BACK - 0.2)); o.label((-11.0, 4), '10 ft', 'rm', size=18)
o.d.text((14, o.H - 34), 'Dotted lines show which way T1 and T4 face.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 14), 'Box A is 3 ft x 3 ft.', font=F(14), fill=gray, anchor='lm')
stack([o.img], 'assets/ui/uspsa-06-03-setup.png')
