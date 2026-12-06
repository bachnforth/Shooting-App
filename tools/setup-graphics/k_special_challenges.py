# Skill builder: Special Challenges (Practical Shooting Training, Stoeger & Park, p. 225, Special Drills). Built on scene.py in the
# Track the A Zone look (barrel-stack vision barrier, positions named in gray, the number over a target is the position it is shot
# from, as on the movement Skills).
# Feet: x across the range with the centerline at 0, y downrange from the shooting positions.
# Drawn as an example after the book's sample setup: position 1 behind a barrel stack, leaning out to its target; position 2 with two
# targets, one with hard cover on both sides. The book prints no numbers. Interpretations (see QC_TRACKER.md): placement and spacing
# are ours; the barrel stack is 3 barrels high as on Track the A Zone (no height written in the app); the position marks are the short
# firing line of the other Skills.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-special-challenges-setup.png'
HW = 1.6
P1, P2 = -8.0, 7.0

o = Scene(430, 21, 330, 395, YO=-4, dep=0.5, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-16, 16, -4, 22)
for x, y, n, cover in ((12.0, 19, '2', None), (-3.5, 18, '1', None), (4.5, 15, '2', 'sides')):   # far ones first
    o.target(x, y, '', cover=cover) if cover else o.target(x, y, '')
    o.label((x, y + 0.2, 5.6), n, 'mb', size=17, col=light)
o.barrels(P1 - 0.8, 4.0, n=3, r=1.0)           # the barrel stack you lean around from position 1
for i, x in enumerate((P1, P2)):
    o.area([(x - HW, -0.3), (x + HW, -0.3), (x + HW, 0.3), (x - HW, 0.3)])
    o.label((x, -2.6), f'Position {i + 1}', 'mm', size=15, col=gray)
stack([o.img], out)
