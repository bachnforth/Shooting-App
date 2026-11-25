# Skill builder: Track the A Zone (Practical Shooting Training, Stoeger & Park, p. 201). Built on scene.py in the Accelerator look.
# Feet: x across the range with the centerline at 0, y downrange from the vision barriers.
# Printed numbers kept as printed: middle targets 2 yards apart, each outside target 1 yard from the nearest middle target, the line of
# targets 7 yards from the vision barriers, the vision barriers 3 yards apart.
# Interpretations (see QC_TRACKER.md): every spacing is measured edge to edge (as Accelerator's approved 1 yard); the barriers are
# barrel stacks as in the book's picture (2 ft across, 3 barrels high; no height written in the app), set symmetric about the
# centerline so position 2 is the gap between them; the 7 yards runs from the barriers' centers to the target line.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-track-a-zone-setup.png'
GUIDE = (150, 160, 154, 200)
YD = 3
HALF = 0.75
ROW = 7 * YD
R = 1.0                                         # barrel radius
BX = 1.5 * YD + R                               # barrel centers: inner edges 3 yd apart
MID = YD + HALF                                 # middle targets: edges 2 yd apart
OUT = MID + 2 * HALF + YD                       # outside targets: edges 1 yd from the middle ones
T = [(-OUT, ROW), (-MID, ROW), (MID, ROW), (OUT, ROW)]

o = Scene(500, 21, 330, 470, YO=-5, dep=0.5, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-14, 14, -5, 25)

# targets, numbered 1 to 4 from the left
for i, (x, y) in enumerate(T):
    o.target(x, y, '')
    o.label((x, y + 0.2, 5.6), str(i + 1), 'mb', size=17, col=light)

# sideways spacings: guides toward the shooter from the target edges, arrows just in front of the row
ya = ROW - 2.2
for (x0, _), (x1, _), txt in zip(T, T[1:], ('1 yd', '2 yd', '1 yd')):
    o.dashed((x0 + HALF, ROW - 0.6), (x0 + HALF, ya - 0.5), col=GUIDE)
    o.dashed((x1 - HALF, ROW - 0.6), (x1 - HALF, ya - 0.5), col=GUIDE)
    o.arrow((x0 + HALF + 0.15, ya), (x1 - HALF - 0.15, ya), w=3, sz=9)
    o.label(((x0 + x1) / 2 + 0.1, ya - 2.0), txt, 'mm', size=15)

# 7 yards from the barriers to the target line, on the open floor to the left
AX = -OUT - 3.2
o.dashed((-OUT - HALF - 0.3, ROW), (AX - 0.4, ROW), col=GUIDE)
o.dashed((-BX - R - 0.3, 0), (AX - 0.4, 0), col=GUIDE)
o.arrow((AX, 0.4), (AX, ROW - 0.4), w=3, sz=10)
o.label((AX - 0.45, ROW / 2), '7 yd', 'rm', size=15)

# the two vision barriers
for x in (-BX, BX):
    o.barrels(x, 0, n=3, r=R)

# 3 yards between the barriers, in front of them
yb = -2.6
o.dashed((-BX + R, -0.9), (-BX + R, yb - 0.5), col=GUIDE)
o.dashed((BX - R, -0.9), (BX - R, yb - 0.5), col=GUIDE)
o.arrow((-BX + R + 0.15, yb), (BX - R - 0.15, yb), w=3, sz=9)
o.label((0, yb + 1.5), '3 yd', 'mm', size=15)
for x, txt in ((-BX - R - 2.2, 'Position 1'), (0, 'Position 2'), (BX + R + 2.2, 'Position 3')):
    o.label((x, -4.6), txt, 'mm', size=15, col=gray)
stack([o.img], out)
