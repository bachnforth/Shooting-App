# Skill builder: Confirmation Drill (Practical Shooting Training, Stoeger & Park, p. 125). Built on scene.py in the Accelerator look.
# Feet: x across the range with the centerline at 0, y downrange from the firing position.
# Printed numbers kept as printed: targets at 5 yards; the book's picture shows three, one for each confirmation level in its example.
# Interpretations (see QC_TRACKER.md): the book gives no sideways spacing, so none is dimensioned (the targets are drawn about 1 ft
# apart edge to edge, as close as in the book's picture); the 5 yards runs from a short 6 ft firing line, as on the other Skills.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-confirmation-setup.png'
GUIDE = (150, 160, 154, 200)
YD = 3
HALF = 0.75
ROW = 5 * YD
STEP = 2 * HALF + 1.0

o = Scene(400, 21, 330, 350, YO=-3, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-14, 14, -3, 22)
o.area([(-3, -0.3), (3, -0.3), (3, 0.3), (-3, 0.3)])

AX = -9.0
o.dashed((-3.2, 0), (AX - 0.4, 0), col=GUIDE)
o.dashed((-STEP - HALF - 0.3, ROW), (AX - 0.4, ROW), col=GUIDE)
for i, name in ((1, 'T3'), (0, 'T2'), (-1, 'T1')):
    o.target(i * STEP, ROW, name)
o.arrow((AX, 0.4), (AX, ROW - 0.4), w=3, sz=10)
o.label((AX - 0.45, ROW / 2), '5 yd', 'rm', size=15)
stack([o.img], out)
