# Skill builder: Doubles (Practical Shooting Training, Stoeger & Park, p. 91). Built on scene.py in the Accelerator look.
# Feet: x across the range with the centerline at 0, y downrange from the firing position.
# Printed numbers kept as printed: 1 target, 7 yards (the goal on p. 91).
# Interpretations (see QC_TRACKER.md): the 7 yards runs from a short 6 ft firing line, the target on the centerline, as on
# Transition Exit / Entry.
# Also draws Measurement Drill (pp. 215-216: one target, "5 yards is a good distance"):
#   python3 tools/setup-graphics/k_doubles.py assets/ui/skill-measurement-drill-setup.png 5
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-doubles-setup.png'
GUIDE = (150, 160, 154, 200)
YD = 3
HALF = 0.75                                    # half the 18-inch target face
YARDS = int(sys.argv[2]) if len(sys.argv) > 2 else 7
ROW = YARDS * YD

o = Scene(400, 21, 330, 350, YO=-3, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-14, 14, -3, 28)
o.area([(-3, -0.3), (3, -0.3), (3, 0.3), (-3, 0.3)])

# the distance from the firing position, on the open floor to the left
AX = -9.0
o.dashed((-3.2, 0), (AX - 0.4, 0), col=GUIDE)
o.dashed((-HALF - 0.3, ROW), (AX - 0.4, ROW), col=GUIDE)
o.target(0, ROW, '')
o.arrow((AX, 0.4), (AX, ROW - 0.4), w=3, sz=10)
o.label((AX - 0.45, ROW / 2), f"{YARDS} yd", 'rm', size=15)
stack([o.img], out)
