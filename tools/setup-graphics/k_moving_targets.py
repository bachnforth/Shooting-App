# Skill builder: Moving Targets (Practical Shooting Training, Stoeger & Park, pp. 115, 183 and 277, the same picture on all three).
# Built on scene.py in the look of the movement Skills' fixed setups (k_movement.py).
# Feet: x across the range with the centerline at 0, y downrange from the start.
# A fixed setup since 2026-12-24, after Go / Stop: the book's sample targets in its order, left to right: a paper target, a target
# swinging out to the left from behind a stack of barrels (its curved arrow), a popper. The book prints no distances.
# Interpretations (see QC_TRACKER.md): every number is ours: all three 10 yd from the start (the standing target and the mover at the same
# distance, so only the movement sets them apart; steel at least 23 ft away, rule 2.1.3) and 2 yd between neighbours, which leaves the
# swinging target room. The book's cone is drawn as the short firing line of the other Skills. The moving target is drawn as a swinger, the
# one kind its corrections name; "Mover" is the word its cue uses for all of them.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-moving-targets-setup.png'
YD, HALF, STEEL_HALF, R, HW = 3, 0.75, 0.5, 1.0, 1.6   # yards in feet; half the 18-inch target face; half the 12-inch popper; barrel radius; half the start mark
GUIDE = (150, 160, 154, 200)
ROW, GAP = 10 * YD, 2 * YD
PAPER, STEEL = -(R + GAP + HALF), R + GAP + STEEL_HALF

o = Scene(428, 20, 309, 412, YO=-2, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-15, 17, -2, 34)
AR = STEEL + STEEL_HALF + 3.2                  # 10 yd on the open floor at the right
o.dashed((HW + 0.3, 0), (AR + 0.3, 0), col=GUIDE)
o.dashed((STEEL + 0.9, ROW), (AR + 0.3, ROW), col=GUIDE)

o.target(PAPER, ROW, '')
o.popper(STEEL, ROW, '')
o.swinger(0, ROW + 1.4, 'Mover')                # its foot right behind the barrels
o.barrels(0, ROW, n=3, r=R)

o.arrow((AR, 0.4), (AR, ROW - 0.4), w=3, sz=10)
o.label((AR + 0.45, ROW / 2), '10 yd', 'lm', size=15)
# 2 yd between neighbours, edge to edge, drawn as Mounted Movement's 1 yd
ya = ROW - 4.6
for a, b in ((PAPER + HALF, -R), (R, STEEL - STEEL_HALF)):
    for x in (a, b): o.dashed((x, ROW - (1.4 if x == STEEL - STEEL_HALF else 0.9)), (x, ya - 0.6), col=GUIDE)
    o.arrow((a + 0.15, ya), (b - 0.15, ya), w=3, sz=9)
    o.label(((a + b) / 2 + 0.2, ya - 2.8), '2 yd', 'mm', size=15)
o.area([(-HW, -0.3), (HW, -0.3), (HW, 0.3), (-HW, 0.3)])
stack([o.img], out)
