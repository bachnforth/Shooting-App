# CM 20-02 Deja Vu. Built on scene.py: one oblique drawing of the whole stage.
# Feet: x across the range with the centerline at 0, y up-range from the shooting area's front fault line.
# Printed numbers kept as printed: shooting area 16 ft x 4 ft; wall sections 8 ft; T1 2 ft from T2 and T2 2 ft from the left downrange wall;
# T3 4 ft beyond that wall's far end; T4 and T5 4 ft behind the far wall, T4's right leg in line with its left end and T5's left leg with
# its right end; T6 4 ft out from the far right corner; targets 5 ft to the top; no-shoots upside down, 5 inches below the A-zone perforation.
# Interpretations (see QC_TRACKER.md): the walls, read from the brief's picture and its 2 ft floor grid: front wall along the left half of
# the front fault line; left wall running 8 ft downrange from its left end; right wall running 8 ft downrange from the area's front right
# corner; far wall running 8 ft left from the right wall's far end (so it starts on the centerline). T1 and T2 stand level with the left
# wall's far end; T3 is turned to face the shooting area (about 30 degrees), its stand's left end 2 ft right of the left wall's line; T6 is
# level with the far wall; walls drawn 6 ft tall (no height printed); spacings run to stand legs.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
HALF = 56.5 / 125 * 1.9
LEG = 0.73 * (125 / 207 * 5.2 * 0.45) / 1.9                   # a stand leg's offset as drawn at this height scale
GUIDE = (150, 160, 154, 200)
X2 = -8 - 2 - LEG; X1 = X2 - 2 * LEG - 2                    # T2's right leg 2 ft from the left wall, T1's right leg 2 ft from T2's left leg
X3L, Y3 = -6.2, 12                                           # T3: left end of its stand base
X4, X5, Y45 = -LEG, 8 + LEG, 12
X6, Y6 = 8 + 4 + LEG, 8
NS_DROP = (TOP_OF_A - 5) * 5.2 / 207 + 5 / 12               # top of the body A zone plus 5 inches

# Depth drawn at 75 percent, heights at 45 percent, and the view turned a little more than usual (user, 2026-10-31: walls running
# downrange looked much longer than cross walls at full depth); still steep enough that targets 4 ft behind a wall show above it.
o = Scene(430, 20, 365, 269, YO=0, dep=0.75, zs=0.45)   # 20 px taller for the aim-line caption; the drawing does not move
o.U = lambda x, y, z=0: (o.OX + (x - 0.25 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-18, 14, -6, 16)
o.area([(-8, -4), (8, -4), (8, 0), (-8, 0)])
o.label((2.6, -2), 'Shooting area', size=16, col=gray)
# T3 turned toward the shooting area (the brief's picture: its stand about 30 degrees; no point named). Aim line to the center of the front
# fault line (user, 2026-11-24), from the middle of T3's stand; drawn first, so like every aim line it passes behind the walls: the
# dots and the arrowhead both fade behind the front wall (user: faded dots with a crisp arrowhead on top looked wrong).
T3_ = dict(cant='R', straight_legs=True, foot='front')
o.aim_line(o.target(X3L, Y3, None, dry=True, **T3_), (0, 0), avoid=[o.d.textbbox(o.U(-5.6, 10), '4 ft', font=F(17), anchor='lm')])   # no dots on T3's 4 ft label; hairline edges so dots and head read alike over the wall
# guides first, so they pass behind targets and walls
for x in (X1 + LEG, X2 - LEG, X2 + LEG): o.dashed((x, Y6 - 0.2), (x, 6.6), col=GUIDE)
o.dashed((-7.05, 8), (-6.2, 8), col=GUIDE); o.dashed((X3L - 0.15, Y3), (-6.4, Y3), col=GUIDE)   # the 8 ft line starts where it comes out from behind the left wall
o.dashed((-0.2, 8), (-3.0, 8), col=GUIDE); o.dashed((X4 - LEG - 0.2, Y45), (-3.0, Y45), col=GUIDE)
o.dashed((X6 - LEG, Y6 + 0.2), (X6 - LEG, 6.6), col=GUIDE)
o.dashed((8.92, 8), (11.0, 8), col=GUIDE); o.dashed((X5 + LEG + 0.2, Y45), (11.0, Y45), col=GUIDE)   # T5: the far wall's line (from where it clears the right wall) and T5's row
# targets, far row first, then the walls in front of them
# T3: straight legs, its left (front) leg's foot on the measured spot, the cant first approved (user, 2026-11-24, the 18-09 rule)
o.target(X3L, Y3, 'T3', **T3_)
for x, n in ((X4, 'T4'), (X5, 'T5')):
    o.target(x, Y45, n); o.ns_face(x, Y45, drop=NS_DROP, inverted=True)
o.target(X1, Y6, 'T1'); o.target(X2, Y6, 'T2'); o.ns_face(X2, Y6, drop=NS_DROP, inverted=True)
o.target(X6, Y6, 'T6')
o.wall(0, 8, 8, 8, h=6, a=215)                               # far wall
o.wall(8, 0, 8, 8, h=6, a=215)                               # right wall
o.wall(-8, 0, -8, 8, h=6, a=215)                             # left wall
o.wall(-8, 0, 0, 0, h=6, a=215)                              # front wall, on the front fault line
# dimensions
o.arrow((X1 + LEG + 0.1, 7.0), (X2 - LEG - 0.1, 7.0), sz=8); o.label(((X1 + X2) / 2, 5.9), '2 ft', size=16)
o.arrow((X2 + LEG + 0.1, 7.0), (-8.05, 7.0), sz=8); o.label((-9.0, 5.9), '2 ft', size=16)
o.arrow((-6.0, 8.3), (-6.0, Y3 - 0.4), sz=9); o.label((-5.6, 10), '4 ft', 'lm', size=17)
o.arrow((-2.6, 8.3), (-2.6, Y45 - 0.3), sz=9); o.label((-2.2, 10), '4 ft', 'lm', size=17)
o.arrow((10.6, 8.3), (10.6, Y45 - 0.3), sz=9); o.label((10.95, 10.5), '4 ft', 'lm', size=16)
o.arrow((8.92, 7.0), (X6 - LEG - 0.1, 7.0), sz=9); o.label((10.3, 5.9), '4 ft', size=17)
o.dashed((8.2, 7.0), (8.85, 7.0), col=GUIDE)
o.dashed((-8, -4), (-8, -6.0)); o.dashed((8, -4), (8, -6.0)); o.arrow((-7.9, -5.6), (7.9, -5.6)); o.label((0, -6.8), '16 ft', size=18)
o.dashed((-8.2, -4), (-10.4, -4)); o.dashed((-8.2, 0), (-10.4, 0)); o.arrow((-10.0, -3.8), (-10.0, -0.2), sz=8); o.label((-10.6, -2), '4 ft', 'rm', size=18)
o.d.text((14, o.H - 36), 'Dotted line shows where T3 points.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'Each wall section is 8 ft wide.', font=F(14), fill=gray, anchor='lm')
stack([o.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-20-02-setup.png')
