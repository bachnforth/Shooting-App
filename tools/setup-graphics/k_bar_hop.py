# Skill builder: Bar Hop (Practical Shooting Training, Stoeger & Park, p. 185). Built on scene.py in the Accelerator look.
# Feet: x across the range with the centerline at 0, y downrange from the stick's near end.
# The book prints no numbers for this drill: two targets side by side and a stick on the ground to step over. Nothing is dimensioned.
# Interpretations (see QC_TRACKER.md): the stick runs straight downrange on the centerline (it looks slanted in the book's oblique
# picture, as a downrange line does); the targets are drawn about 7 yards away and 3 ft apart center to center (not stated); the stick
# is drawn 6 ft long.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-bar-hop-setup.png'
ROW = 21

o = Scene(540, 34, 330, 505, YO=-2, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-9, 9, -2, 24)
o.target(-1.5, ROW, '')
o.target(1.5, ROW, '')
# the stick: a thin wooden pole on the floor with a soft shadow
(x0, y0), (x1, y1) = o.U(0, 0), o.U(0, 6)
o.d.line((x0 + 3, y0 + 3, x1 + 3, y1 + 3), fill=(0, 0, 0, 120), width=7)
o.d.line((x0, y0, x1, y1), fill=(150, 112, 70), width=6)
o.d.line((x0 - 1, y0, x1 - 1, y1), fill=(196, 156, 104), width=2)
o.label((0.9, 3), 'stick', 'lm', size=15, col=gray)
stack([o.img], out)
