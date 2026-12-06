# Skill builder: Sight Tracking (Practical Shooting Training, Stoeger & Park, p. 131). Built on scene.py in the Accelerator look.
# Feet: x across the range with the centerline at 0, y downrange from the firing position.
# The book: no targets needed; fire in a safe direction into the backstop, without aiming at a particular spot. Its picture shows only
# a shooting position, so the drawing is the short 6 ft firing line of the other Skills and a label downrange (no arrow: the
# Skills drawings use arrows for distances, and none is given).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-sight-tracking-setup.png'

o = Scene(400, 21, 330, 350, YO=-3, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-14, 14, -3, 28)
o.area([(-3, -0.3), (3, -0.3), (3, 0.3), (-3, 0.3)])
o.label((0.4, 14), 'No target: fire into the backstop', 'mm', size=17)
stack([o.img], out)
