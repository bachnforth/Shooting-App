# Skill builder: Rhythm Drill (Practical Shooting Training, Stoeger & Park, p. 221, Special Drills). Built on scene.py in the
# Accelerator look.
# Feet: x across the range with the centerline at 0, y downrange from the firing position.
# Printed numbers kept as printed: an "El Prez" array of three targets, 1 yard apart, 7 yards at most.
# Interpretations (see QC_TRACKER.md): the 1 yard is measured between the target edges, as on Accelerator (the book draws no arrow
# here); the targets are drawn at 7 yd, the farthest the book allows, from a short 6 ft firing line.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-rhythm-drill-setup.png'
GUIDE = (150, 160, 154, 200)
YD = 3
HALF = 0.75                                    # half the 18-inch target face
GAP = 1 * YD
ROW = 7 * YD
STEP = 2 * HALF + GAP
T = [(-STEP, ROW), (0, ROW), (STEP, ROW)]

o = Scene(400, 21, 330, 350, YO=-3, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-14, 14, -3, 28)
o.area([(-3, -0.3), (3, -0.3), (3, 0.3), (-3, 0.3)])

# 7 yards at most from the firing position, on the open floor to the left
AX = -9.5
o.dashed((-3.2, 0), (AX - 0.4, 0), col=GUIDE)
o.dashed((-STEP - HALF - 0.3, ROW), (AX - 0.4, ROW), col=GUIDE)
for (x, y) in T:
    o.target(x, y, '')
o.arrow((AX, 0.4), (AX, ROW - 0.4), w=3, sz=10)
o.label((AX - 0.45, ROW / 2), '7 yd max', 'rm', size=15)

# 1 yard between neighbouring target edges: guides toward the shooter, the arrows just in front of the row
ya = ROW - 4.0
for (x0, _), (x1, _) in zip(T, T[1:]):
    o.dashed((x0 + HALF, ROW - 0.6), (x0 + HALF, ya - 0.6), col=GUIDE)
    o.dashed((x1 - HALF, ROW - 0.6), (x1 - HALF, ya - 0.6), col=GUIDE)
    o.arrow((x0 + HALF + 0.15, ya), (x1 - HALF - 0.15, ya), w=3, sz=9)
    o.label(((x0 + x1) / 2 + 0.2, ya - 2.8), '1 yd', 'mm', size=15)
stack([o.img], out)
