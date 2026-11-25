# Skill builder: Accelerator (Practical Shooting Training, Stoeger & Park, p. 105). Built on scene.py in the standards look (Norstar).
# Feet: x across the range, y downrange from the firing position.
# Printed numbers kept as printed: targets at 7, 15 and 25 yards; 1 yard sideways between neighbouring targets.
# Interpretations (see QC_TRACKER.md): the 1 yard is measured between the target edges, as the book's arrows run from edge to edge
# (true 18-inch face width); the book draws no firing position, so a short 6 ft line marks where the distances are measured from.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-accelerator-setup.png'
GUIDE = (150, 160, 154, 200)
YD = 3
HALF = 0.75                                    # half the 18-inch target face
GAP = 1 * YD
T = [(-(2 * HALF + GAP), 7 * YD), (0, 15 * YD), (2 * HALF + GAP, 25 * YD)]

o = Scene(860, 21, 390, 810, YO=-3, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-16, 12, -3, 80)
o.area([(-3, -0.3), (3, -0.3), (3, 0.3), (-3, 0.3)])

# distances from the firing position, on the open floor to the left
AX = {7: -8.0, 15: -10.6, 25: -13.2}
o.dashed((-3.2, 0), (AX[25] - 0.4, 0), col=GUIDE)
for (x, y), d in zip(T, (7, 15, 25)):
    o.dashed((x - HALF - 0.3, y), (AX[d] - 0.4, y), col=GUIDE)
for (x, y) in reversed(T):
    o.target(x, y, '')
for (x, y), d in zip(T, (7, 15, 25)):
    o.arrow((AX[d], 0.4), (AX[d], y - 0.4), w=3, sz=10)
    o.label((AX[d] - 0.45, y / 2 + (3 if d == 7 else 0)), f'{d} yd', 'rm', size=15)

# 1 yard sideways between neighbours: guides run toward the shooter from each target's edge to the floor just in front of the nearer
# target, so no guide crosses a target
for (x0, y0), (x1, y1) in zip(T, T[1:]):
    ya = y0 - 3.0
    o.dashed((x0 + HALF, y0 - 0.6), (x0 + HALF, ya - 0.6), col=GUIDE)
    o.dashed((x1 - HALF, y1 - 0.6), (x1 - HALF, ya - 0.6), col=GUIDE)
    o.arrow((x0 + HALF + 0.15, ya), (x1 - HALF - 0.15, ya), w=3, sz=9)
    o.label(((x0 + x1) / 2 + 0.2, ya - 2.8), '1 yd', 'mm', size=15)
stack([o.img], out)
