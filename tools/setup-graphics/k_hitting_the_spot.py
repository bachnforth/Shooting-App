# Skill builder: Hitting the Spot (Practical Shooting Training, Stoeger & Park, p. 195, Level 3). Built on scene.py in the Track the
# A Zone look (barrel-stack vision barriers, positions named in gray).
# Feet: x across the range with the centerline at 0, y downrange from the shooting positions.
# The book: position 1 is a conventional shooting position with one target; position 2 is a narrow opening between two vision
# barriers set close together, with a fault line that keeps you back from it, so you cannot see all of position 2's targets without
# shifting with your legs. No distances, so no dimension arrows.
# Drawn as an example after the book's picture: one target for position 1, four (one a popper) for position 2 behind the opening,
# numbered by the position they are shot from.
# Interpretations (see QC_TRACKER.md): target count, kinds, placement and the opening's width are ours; the barriers are barrel stacks
# as in the book's picture (3 barrels high, as on Track the A Zone; no height written in the app); position 1's cone is drawn as the
# short firing line of the other Skills.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-hitting-the-spot-setup.png'
R = 1.0                                        # barrel radius
BY = 3.0                                       # barrels' distance beyond the fault line
GAP = 1.3                                      # the narrow opening between the barrel stacks
C2 = 4.0                                       # center of the opening
P1 = -10.0

o = Scene(450, 21, 330, 420, YO=-5, dep=0.5, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-15, 15, -5, 26)
# targets, far ones first; the number over each is the position it is shot from
for x, y, n, kind in ((9.5, 22, '2', 't'), (-0.5, 21, '2', 't'), (5.0, 20, '2', 'p'), (-10.5, 18, '1', 't'), (13.0, 18, '2', 't')):
    if kind == 'p':
        o.popper(x, y, '')
        o.label((x, y, 4.5), n, 'mb', size=17, col=light)
    else:
        o.target(x, y, '')
        o.label((x, y + 0.2, 5.6), n, 'mb', size=17, col=light)
# the two vision barriers with the narrow opening between them
for x in (C2 - GAP / 2 - R, C2 + GAP / 2 + R):
    o.barrels(x, BY, n=3, r=R)
# position 1: a conventional position; position 2: the fault line in front of the opening
o.area([(P1 - 1.6, -0.3), (P1 + 1.6, -0.3), (P1 + 1.6, 0.3), (P1 - 1.6, 0.3)])
o.d.line((*o.U(C2 - 3.5, 0), *o.U(C2 + 3.5, 0)), fill=(222, 224, 218), width=5)
o.label((C2 + 4.1, 0), 'fault line', 'lm', size=15, col=light)
o.label((P1, -2.6), 'Position 1', 'mm', size=15, col=gray)
o.label((C2, -2.6), 'Position 2', 'mm', size=15, col=gray)
stack([o.img], out)
