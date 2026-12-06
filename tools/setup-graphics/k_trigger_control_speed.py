# Skill builder: Trigger Control at Speed (Practical Shooting Training, Stoeger & Park, p. 85). Built on scene.py in the Accelerator look.
# Feet: x across the range with the centerline at 0, y downrange from the firing position.
# The book: a single target at any desired distance. Drawn at 7 yards with no dimension arrow (Skills drawings use arrows for given
# distances), labelled "Any distance" on the open floor to the left, from the short 6 ft firing line of the other Skills.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-trigger-control-speed-setup.png'
GUIDE = (150, 160, 154, 200)
YD = 3
HALF = 0.75                                    # half the 18-inch target face
ROW = 7 * YD

o = Scene(400, 21, 330, 350, YO=-3, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-14, 14, -3, 28)
o.area([(-3, -0.3), (3, -0.3), (3, 0.3), (-3, 0.3)])
o.target(0, ROW, '')
o.label((-6.5, ROW / 2), 'Any distance', 'mm', size=15)
stack([o.img], out)
