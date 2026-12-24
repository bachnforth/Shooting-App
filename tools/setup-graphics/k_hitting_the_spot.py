# Skill builder: Hitting the Spot (Practical Shooting Training, Stoeger & Park, pp. 195 and 291, Levels 3 and 4). Built on scene.py after
# Mounted Movement (k_movement.py mounted: the numbers over the targets, the covered target, the spacings) and Track the A Zone
# (k_track_a_zone.py: the barrel stacks, the spacing between them, the position names).
# Feet: x across the range with the middle of the opening at 0, y downrange from the fault line.
# A fixed setup since 2026-12-24 (user, 2026-12-16: "make sure we're providing a specific range setup for each variation"): the book's
# sample targets in its order (one for position 1; for position 2 a near one, the popper, a far one, and a near one with a no-shoot over its
# lower part), position 1 beside position 2 on the same line, two barrel stacks close together and the fault line behind them.
# The book prints no distance, only what the opening must do: "When properly constructed, you will not be able to see all the targets in
# position two without shifting yourself around using your legs." Our numbers, chosen to do that (QC_TRACKER.md, 2026-12-24): an opening of
# 18 inches (a target's width) 2 yd past the fault line, the near targets 7 yd and the far ones 10 yd past it, 1 yd apart edge to edge and
# centred on the opening. The eye must then travel at least 4 ft sideways to see the whole of all four; at 1 yd less than 1 ft would do.
# Position 1 is 4 yd from position 2, middle to middle.
# As on Track the A Zone the distance to the barrels runs to their middle. The guide of the 10 yd breaks at the covered target, so it runs
# through neither its head nor its number.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-hitting-the-spot-setup.png'
GUIDE = (150, 160, 154, 200)
YD, HALF, STEEL_HALF, HW = 3, 0.75, 0.5, 1.6   # yards in feet; half the 18-inch target face; half the 12-inch popper; half a position mark
NEAR, FAR = 7 * YD, 10 * YD
R, GAP, BY = 1.0, 1.5, 2 * YD                  # barrel radius; the opening; the barrels past the fault line
P1, P2, LINE = -4 * YD, 0.0, 4.0               # the positions; the fault line runs 4 ft to each side of the opening's middle
# left to right: x, y, kind, the position it is shot from
TGT = ((-11.0, NEAR, 't', '1'), (-6.5, NEAR, 't', '2'), (-2.25, FAR, 'p', '2'), (2.0, FAR, 't', '2'), (6.5, NEAR, 'ns', '2'))
half = lambda kind: STEEL_HALF if kind == 'p' else HALF

o = Scene(540, 16, 362, 521, YO=-5, dep=0.7, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-20, 16, -5, 33)
AL, AR = -15.4, 10.2                           # 7 yd on the open floor at the left, 10 yd at the right
o.dashed((P1 - HW - 0.3, 0), (AL - 0.3, 0), col=GUIDE)
o.dashed((TGT[0][0] - HALF - 0.3, NEAR), (AL - 0.3, NEAR), col=GUIDE)
o.dashed((P2 + LINE + 0.3, 0), (AR + 0.3, 0), col=GUIDE)
o.dashed((TGT[3][0] + HALF + 0.4, FAR), (TGT[4][0] - 0.7, FAR), col=GUIDE)
o.dashed((TGT[4][0] + 1.5, FAR), (AR + 0.3, FAR), col=GUIDE)
for x, y, kind, n in sorted(TGT, key=lambda t: -t[1]):         # far ones first
    if kind == 'p':
        o.popper(x, y, '')
        o.label((x, y, 4.5), n, 'mb', size=17, col=light)
        continue
    o.target(x, y, '')
    if kind == 'ns': o.ns_face(x, y, drop=5.2 * (23 - 5) / 207)   # one head height, as k_distance_changeup.py
    o.label((x, y + 0.2, 5.6), n, 'mb', size=17, col=light)
o.arrow((AL, 0.4), (AL, NEAR - 0.4), w=3, sz=10)
o.label((AL - 0.45, NEAR / 2), '7 yd', 'rm', size=15)
o.arrow((AR, 0.4), (AR, FAR - 0.4), w=3, sz=10)
o.label((AR + 0.45, FAR / 2), '10 yd', 'lm', size=15)
# 1 yd between neighbours, edge to edge: guides toward the shooter, the arrows on one line in front of the near row
ya = NEAR - 2.4
for (xa, y0, ka, _), (xb, y1, kb, _) in zip(TGT, TGT[1:]):
    a, b = xa + half(ka), xb - half(kb)
    clear = lambda kind: 1.4 if kind == 'p' else 0.6           # past the popper's rails, so the guides do not merge with them
    o.dashed((a, y0 - clear(ka)), (a, ya - 0.5), col=GUIDE)
    o.dashed((b, y1 - clear(kb)), (b, ya - 0.5), col=GUIDE)
    o.arrow((a + 0.15, ya), (b - 0.15, ya), w=3, sz=9)
    o.label(((a + b) / 2 + 0.1, ya - 1.6), '1 yd', 'mm', size=15)
# the two vision barriers, the opening between them, and their distance past the fault line
for x in (P2 - GAP / 2 - R, P2 + GAP / 2 + R):
    o.barrels(x, BY, n=3, r=R)
yo = 3.4
for x in (-GAP / 2, GAP / 2): o.dashed((x, BY - 1.0), (x, yo - 0.5), col=GUIDE)
o.arrow((-GAP / 2 + 0.05, yo), (GAP / 2 - 0.05, yo), w=3, sz=7)
o.label((0, yo - 1.7), '18 in', 'mm', size=15)
AB = 5.2
o.dashed((GAP / 2 + 2 * R + 0.3, BY), (AB + 0.3, BY), col=GUIDE)
o.arrow((AB, 0.4), (AB, BY - 0.4), w=3, sz=9)
o.label((AB + 0.4, BY / 2), '2 yd', 'lm', size=15)
# position 1, a conventional position; position 2, behind the fault line; 4 yd from middle to middle
o.area([(P1 - HW, -0.3), (P1 + HW, -0.3), (P1 + HW, 0.3), (P1 - HW, 0.3)])
o.d.line((*o.U(P2 - LINE, 0), *o.U(P2 + LINE, 0)), fill=(222, 224, 218), width=5)
o.label((P2 - LINE - 0.4, 0), 'fault line', 'rm', size=15, col=light)
yp = -2.1
for x in (P1, P2): o.dashed((x, -0.6), (x, yp - 0.5), col=GUIDE)
o.arrow((P1 + 0.15, yp), (P2 - 0.15, yp), w=3, sz=10)
o.label(((P1 + P2) / 2, yp - 1.6), '4 yd', 'mm', size=15)
for i, x in enumerate((P1, P2)): o.label((x, yp - 1.6), f'Position {i + 1}', 'mm', size=15, col=gray)
stack([o.img], out)
