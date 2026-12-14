# The book's standard drills with three targets (Practical Shooting Training, Stoeger & Park, pp. 79 and 141, "Standard Practice
# Setup"): One Per Target, Blake Drill, El Prez, Criss Cross, Strong Hand Only, Weak Hand Only (user, 2026-12-07: sketches for the
# drills that use multiple targets only). Built on scene.py in the Accelerator look, as Rhythm Drill (k_rhythm.py).
# Feet: x across the range with the centerline at 0, y downrange from the firing position.
# Printed numbers kept as printed: three targets 1 yard apart (the book's arrows run between the target edges) and the distances.
# Interpretations (see QC_TRACKER.md): the book's cone is drawn as the short 6 ft firing line of the other drawings; the targets are
# drawn at 7 yd with the distance choices on the arrow.
#   python3 tools/setup-graphics/k_book_standards.py assets/ui/book-standard-25-setup.png 25
#   python3 tools/setup-graphics/k_book_standards.py assets/ui/book-standard-15-setup.png 15
#   python3 tools/setup-graphics/k_book_standards.py assets/ui/pstg-k-standards-setup.png k   (PSTG K Standards: 7 and 15 yd, user 2026-12-14)
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/book-standard-25-setup.png'
farthest = sys.argv[2] if len(sys.argv) > 2 else '25'
lines = ['3, 7, 10, 15', 'or 25 yd'] if farthest == '25' else ['7 and', '15 yd'] if farthest == 'k' else ['3, 7, 10', 'or 15 yd']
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

# the distance from the shooting position, on the open floor to the left
AX = -9.5
o.dashed((-3.2, 0), (AX - 0.4, 0), col=GUIDE)
o.dashed((-STEP - HALF - 0.3, ROW), (AX - 0.4, ROW), col=GUIDE)
for (x, y) in T:
    o.target(x, y, '')
o.arrow((AX, 0.4), (AX, ROW - 0.4), w=3, sz=10)
o.label((AX - 0.45, ROW / 2 + 1.1), lines[0], 'rm', size=15)
o.label((AX - 0.45 - 0.05 * 2.2, ROW / 2 - 1.1), lines[1], 'rm', size=15)

# 1 yard between neighbouring target edges: guides toward the shooter, the arrows just in front of the row
ya = ROW - 4.0
for (x0, _), (x1, _) in zip(T, T[1:]):
    o.dashed((x0 + HALF, ROW - 0.6), (x0 + HALF, ya - 0.6), col=GUIDE)
    o.dashed((x1 - HALF, ROW - 0.6), (x1 - HALF, ya - 0.6), col=GUIDE)
    o.arrow((x0 + HALF + 0.15, ya), (x1 - HALF - 0.15, ya), w=3, sz=9)
    o.label(((x0 + x1) / 2 + 0.2, ya - 2.8), '1 yd', 'mm', size=15)
stack([o.img], out)
