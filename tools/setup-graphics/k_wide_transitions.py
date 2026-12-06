# Skill builder: Wide Transitions (Practical Shooting Training, Stoeger & Park, p. 165). Built on scene.py in the Accelerator look.
# Feet: x across the range with the centerline at 0, y downrange from the firing position.
# The book: two sets (arrays) of targets with a wide swing of 90 degrees or more between them; no distances or target counts.
# Drawn as an example: two USPSA targets in each array, the arrays 45-50 degrees either side of straight downrange, gray dashed guides
# from the firing position to the middle of each array and the swing labelled. No distances (the book gives none), so no dimension arrows.
# Interpretations (see QC_TRACKER.md): the number of targets, their spacing and the distance are ours; the book's picture shows the two
# arrays side by side without a firing position, drawn here around the short 6 ft firing line of the other Skills.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-wide-transitions-setup.png'
ROW = 11

o = Scene(310, 21, 330, 262, YO=-3, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-15, 15, -3, 16)
o.area([(-3, -0.3), (3, -0.3), (3, 0.3), (-3, 0.3)])
o.dashed((-0.4, 0.3), (-11.4, ROW))
o.dashed((0.4, 0.3), (11.4, ROW))
for x in (-12.9, -9.9, 9.9, 12.9):
    o.target(x, ROW, '')
o.label((0, 4.6), '90° or more', 'mm', size=17)
stack([o.img], out)
