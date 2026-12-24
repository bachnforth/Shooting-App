# Skill builder: Mock Stage Training (Practical Shooting Training, Stoeger & Park, pp. 121 and 209). Built on scene.py in the
# Accelerator look, like the movement Skills (k_movement.py): position marks named in gray, target names in light text.
# Feet: x across the range with the centerline at 0, y downrange from the shooting positions.
# Drawn as an example after the book's sample setup: a popper and five paper targets (T4 with hard cover on both sides, T6 with a no-shoot
# over its lower part, on both pages; the no-shoot was missing until 2026-12-24) shot from three cones. The no-shoot is Distance
# Changeup's: the app's white face, lowered by one head-box height. The book prints no numbers. Interpretations (see QC_TRACKER.md): positions and spacing are ours; the cones are drawn
# as the short firing line of the other Skills; the targets are named T1 to T6 as numbered in the book's picture.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-mock-stage-setup.png'
HW = 1.6                                       # half width of each position mark
POS = (-10.5, 0.0, 10.5)
TGT = ((10.0, 20, 'T5', 't', None), (-6.0, 18, 'T2', 't', None), (3.5, 16, 'T4', 't', 'sides'), (-13.0, 14, 'T1', 'p', None),
       (13.5, 13, 'T6', 't', 'no-shoot'), (-1.5, 12, 'T3', 't', None))

o = Scene(360, 21, 330, 339, YO=-4, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-19, 19, -4, 22)
for x, y, n, kind, cover in TGT:               # far ones first
    if kind == 'p':
        o.popper(x, y, '')
        o.label((x, y, 4.5), n, 'mb', size=17, col=light)
    else:
        o.target(x, y, '', cover=cover if cover == 'sides' else None)
        if cover == 'no-shoot': o.ns_face(x, y, drop=5.2 * (23 - 5) / 207)   # one head-box height (art rows 5 to 23 of 207)
        o.label((x, y + 0.2, 5.6), n, 'mb', size=17, col=light)
for i, x in enumerate(POS):
    o.area([(x - HW, -0.3), (x + HW, -0.3), (x + HW, 0.3), (x - HW, 0.3)])
    o.label((x, -2.3), f'Position {i + 1}', 'mm', size=15, col=gray)
stack([o.img], out)
