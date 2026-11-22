# CM 18-09 I Miss That Kind of Clarity. Built on scene.py: one whole-stage drawing at true height.
# Feet: x across the range with the centerline at 0, y up-range from the shooting area's rear fault line.
# Printed numbers kept as printed (the brief's plan view): shooting area 4 ft wide x 16 ft deep; walls 4 ft wide (at least 6 ft tall): one
# each side along the front fault line, from 4 ft out to the area's edge, and one each side running 4 ft back from the outer end; the near
# pair of targets 3 ft up-range of the front line, in line with the walls' outer ends; the side targets 2 ft outside the side walls, level with
# the front line; the far pair 24 ft up-range of the front line, 4 in apart on the centerline; targets 5 ft high at the top.
# Interpretations (see QC_TRACKER.md): the near pair face the front centre of the shooting area and the side targets the rear centre (the
# brief's dashed lines), drawn with the canted art; walls 6 ft. The side targets' 2 ft is to their inside stand leg and the near pair's
# outer leg stands on the line of the wall's end (user, 2026-10-22, from the plan view).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
HALF = 56.5 / 125 * 1.9
GUIDE = (150, 160, 154, 200)
FRONT, NEAR, FAR = 16, 19, 40

def aim(s, p, q):                            # dotted line from a turned target to the point it faces
    (ax, ay), (bx, by) = s.U(*p), s.U(*q); L = math.hypot(bx - ax, by - ay); ux, uy = (bx - ax) / L, (by - ay) / L
    for i in range(int((L - 20) // 18) + 1):
        px, py = ax + ux * (16 + i * 18), ay + uy * (16 + i * 18); s.d.ellipse((px - 2, py - 2, px + 2, py + 2), fill=(222, 224, 218, 170))
    s.d.ellipse((bx - 4, by - 4, bx + 4, by + 4), fill=light)

o = Scene(800, 17, 352, 715, YO=-3, zs=1.0, tw=1.9)
o.grid(-12, 12, -3, 42)
o.area([(-2, 0), (2, 0), (2, FRONT), (-2, FRONT)])
o.label((-0.1, 8.6), 'Shooting', size=13, col=gray); o.label((-0.1, 7.4), 'area', size=13, col=gray)
o.dashed((0, FRONT + 0.2), (0, FAR - 0.4), col=(150, 160, 154, 170))
# where the turned targets point is given in a caption, not drawn as dotted lines (user, 2026-11-22)
# guides drawn first so they pass behind the targets
o.dashed((2.2, FRONT), (14.0, FRONT), col=GUIDE); o.dashed((6.6, NEAR), (11.0, NEAR), col=GUIDE); o.dashed((1.2, FAR), (14.0, FAR), col=GUIDE)
o.dashed((2.2, 0), (11.0, 0), col=GUIDE)
for x in (-(2 / 12 + HALF), 2 / 12 + HALF): o.target(x, FAR, '')
# placed by their stand legs (the brief's plan view): the near pair's outer leg on the line of the wall's outer end, 3 ft past the front line;
# the side targets' inner leg 2 ft outside the side wall, level with the front line ((104, 145) / (16, 157): the canted art's base-bar ends)
o.target(-6, NEAR, '', cant='R', anchor=(16, 157)); o.target(6, NEAR, '', cant='L', anchor=(16, 157))
for w in ((-6, 12, -6, FRONT), (6, 12, 6, FRONT), (-6, FRONT, -2, FRONT), (2, FRONT, 6, FRONT)): o.wall(*w, h=6, a=110, shadow=False)
o.target(-8, FRONT, '', cant='R', anchor=(104, 145)); o.target(8, FRONT, '', cant='L', anchor=(104, 145))
# target names, left to right across the stage (the brief names none): T1/T6 the side targets, T2/T5 the near pair, T3/T4 the far pair
def name(s, p, n):
    px, py = s.U(*p); s.d.text((px, py - 2), n, font=F(16), fill=light, anchor='mb')
for p_, n in (((-8.65, FRONT, 3.7), 'T1'), ((-5.3, NEAR, 4.6), 'T2'), ((-(2 / 12 + HALF), FAR, 5.4), 'T3'), ((2 / 12 + HALF, FAR, 5.4), 'T4'),
              ((5.3, NEAR, 4.6), 'T5'), ((8.65, FRONT, 3.7), 'T6')): name(o, p_, n)
# dimensions
o.arrow((10.6, 0.3), (10.6, FRONT - 0.3)); o.label((11.0, FRONT / 2), '16 ft', 'lm')
o.arrow((10.6, FRONT + 0.15), (10.6, NEAR - 0.15), sz=8); o.label((11.4, (FRONT + NEAR) / 2), '3 ft', 'lm', size=17)
o.arrow((13.6, FRONT + 0.3), (13.6, FAR - 0.3)); o.label((14.0, 28), '24 ft', 'lm')
o.dashed((-2, 0), (-2, -1.8)); o.dashed((2, 0), (2, -1.8)); o.arrow((-1.92, -1.4), (1.92, -1.4)); o.label((0, -2.3), '4 ft', size=18)
# mirrored stage (user, 2026-11-22): the wall and side-target distances on the left only
o.dashed((-6, 12), (-6, 10.4))
o.arrow((-2.08, 10.8), (-5.92, 10.8)); o.label((-4, 10.0), '4 ft', size=18)
o.dashed((-8, FRONT), (-8, 13.0))
o.arrow((-6.08, 13.4), (-7.92, 13.4), sz=8); o.label((-8.4, 13.4), '2 ft', 'rm', size=16)
o.d.text((14, o.H - 76), 'Walls are 4 ft wide and 6 ft tall.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 56), 'T2 and T5 face the front center of the shooting area; T1 and T6 face its rear center.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 36), 'T2 and T5 stand in line with the walls’ outer ends.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'Targets and walls left and right of the centerline mirror each other.', font=F(14), fill=gray, anchor='lm')
stack([o.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-18-09-setup.png')
