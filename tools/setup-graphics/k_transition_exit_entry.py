# Skill builder: Transition Exit / Entry (Practical Shooting Training, Stoeger & Park, p. 103). Built on scene.py in the Accelerator look.
# Feet: x across the range with the centerline at 0, y downrange from the firing position.
# Printed numbers kept as printed: 2 targets 3 yards apart, 10 yards distance.
# Interpretations (see QC_TRACKER.md): the 3 yards is measured between the target edges, as the book's arrow runs from edge to edge
# (true 18-inch face width), the same reading as Accelerator's 1 yard; the 10 yards runs from a short 6 ft firing line, centered
# between the targets.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-transition-exit-entry-setup.png'
GUIDE = (150, 160, 154, 200)
YD = 3
HALF = 0.75                                    # half the 18-inch target face
GAP = 3 * YD
ROW = 10 * YD
CX = HALF + GAP / 2
T = [(-CX, ROW), (CX, ROW)]

o = Scene(470, 21, 330, 420, YO=-3, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-14, 14, -3, 36)
o.area([(-3, -0.3), (3, -0.3), (3, 0.3), (-3, 0.3)])

# 10 yards from the firing position, on the open floor to the left
AX = -11.0
o.dashed((-3.2, 0), (AX - 0.4, 0), col=GUIDE)
o.dashed((-CX - HALF - 0.3, ROW), (AX - 0.4, ROW), col=GUIDE)
for (x, y) in T:
    o.target(x, y, '')
o.arrow((AX, 0.4), (AX, ROW - 0.4), w=3, sz=10)
o.label((AX - 0.45, ROW / 2), '10 yd', 'rm', size=15)

# 3 yards between the target edges: guides run toward the shooter from each inner edge, the arrow sits just in front of the row
ya = ROW - 4.0
o.dashed((-CX + HALF, ROW - 0.6), (-CX + HALF, ya - 0.6), col=GUIDE)
o.dashed((CX - HALF, ROW - 0.6), (CX - HALF, ya - 0.6), col=GUIDE)
o.arrow((-CX + HALF + 0.15, ya), (CX - HALF - 0.15, ya), w=3, sz=9)
o.label((0.2, ya - 2.8), '3 yd', 'mm', size=15)
stack([o.img], out)
