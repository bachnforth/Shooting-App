# Skill builder: Designated Target (Practical Shooting Training, Stoeger & Park, p. 181, Level 3). Built on scene.py in the Accelerator
# look, with target names in light text as on Mock Stage Training (k_mock_stage.py).
# Feet: x across the range with the centerline at 0, y downrange from the firing position.
# Drawn as an example after the book's five-target sample setup: five paper targets of different distances, T3 with hard cover on
# both sides. The book prints no numbers. Interpretations (see QC_TRACKER.md): positions and spacing are ours; the firing position is
# the short firing line of the other Skills.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-designated-target-setup.png'
TGT = ((9.0, 22, 'T4', None), (-9.5, 19, 'T1', None), (2.5, 18, 'T3', 'sides'), (11.5, 16, 'T5', None), (-4.0, 13, 'T2', None))

o = Scene(380, 21, 330, 345, YO=-3, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-15, 15, -3, 24)
o.area([(-3, -0.3), (3, -0.3), (3, 0.3), (-3, 0.3)])
for x, y, n, cover in TGT:                     # far ones first
    o.target(x, y, '', cover=cover) if cover else o.target(x, y, '')
    o.label((x, y + 0.2, 5.6), n, 'mb', size=17, col=light)
stack([o.img], out)
