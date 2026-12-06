# Skill builder: Single-handed Shooting (Practical Shooting Training, Stoeger & Park, p. 95). Built on scene.py in the Accelerator look.
# Feet: x across the range with the centerline at 0, y downrange from the firing position.
# The book: any target scenario ("Random Target Set"). Drawn as an example after the book's sample setup: a popper, three paper
# targets at different distances, one of them with hard cover on both sides, and the start. No distances (the book gives none).
# Interpretations (see QC_TRACKER.md): positions and spacing are ours; the book's picture has a fifth, partly hidden target, left out;
# the start cone is drawn as the short 6 ft firing line of the other Skills.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-single-handed-setup.png'

o = Scene(460, 21, 330, 410, YO=-3, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-14, 14, -3, 30)
o.area([(-3, -0.3), (3, -0.3), (3, 0.3), (-3, 0.3)])
o.target(-3.5, 25, '')
o.target(4.5, 23, '', cover='sides')
o.popper(-9, 20, '')
o.target(0.5, 17, '')
stack([o.img], out)
