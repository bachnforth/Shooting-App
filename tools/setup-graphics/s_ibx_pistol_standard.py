# IBX Pistol Standard. Built on scene.py: one whole-course drawing, the AP / J3 standards look.
# Feet: x across the range with the centerline at 0, y downrange from the start line.
# Printed numbers kept as printed: T1 7 yd in front of the start line; T2 3 yd left of T1 and 15 yd from the start line; T3 3 yd right
# of T1 and 10 yd from the start line; the two barricades 3 yd up from the start line, directly in front of T2 and T3.
# Interpretations (see QC_TRACKER.md): each barricade is two barrels stacked one on the other (user, 2026-11-26), drawn as standard
# 55-gallon drums (about 2.9 ft tall, 23 in across); the 3 yd to the barricades runs to the front of the barrels; the start line drawn
# about as wide as the brief draws it (9 ft); lateral 3 yd measured from T1's center, as the brief draws it; no target height in the
# brief, standard 5 ft art, no height written in the app. Shortened-depth view (dep 0.6, zs 0.6), as for walls, so the barrel stacks do
# not cover the side-to-side arrows.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/ibx-pistol-standard-setup.png'
GUIDE = (150, 160, 154, 200)
T1, T2, T3 = (0, 21), (-9, 45), (9, 30)
BR = 0.95                                    # barrel radius (ft)
BL, BRT = (-9, 9 + BR), (9, 9 + BR)          # barricade centers: their fronts 9 ft (3 yd) from the start line

o = Scene(720, 20, 345, 680, YO=-3, dep=0.6, zs=0.6)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-14, 14, -3, 48)
# start line
o.area([(-4.5, -0.35), (4.5, -0.35), (4.5, 0.35), (-4.5, 0.35)])
o.label((0, -2.2), 'Start line', 'mm', size=14, col=light)
# guides: start line out to the outer arrows; barricades to the targets they stand in front of
o.dashed((-4.7, 0), (-12.4, 0), col=GUIDE); o.dashed((4.7, 0), (12.4, 0), col=GUIDE)
o.dashed((-9, BL[1] + BR + 0.3), (-9, T2[1] - 0.6), col=GUIDE); o.dashed((9, BRT[1] + BR + 0.3), (9, T3[1] - 0.6), col=GUIDE)
o.dashed((T2[0] - 1.2, T2[1]), (-12.4, T2[1]), col=GUIDE); o.dashed((T3[0] + 1.2, T3[1]), (12.4, T3[1]), col=GUIDE)
o.dashed((0, T1[1] - 0.6), (0, 18.6), col=GUIDE)
# targets, far first, then the barricades in front
for n, (x, y) in (('T2', T2), ('T3', T3), ('T1', T1)):
    o.target(x, y, '')
    px, py = o.U(x, y, 5.2); o.d.text((px, py - 4), n, font=F(17), fill=light, anchor='mb')
o.barrels(*BL, n=2, r=BR, each=2.9); o.barrels(*BRT, n=2, r=BR, each=2.9)
# dimensions
o.arrow((0, 0.4), (0, 18.6), w=3, sz=10); o.label((0.5, 9.5), '7 yd', 'lm', size=15)
o.arrow((-9, 0.4), (-9, 9), w=3, sz=10); o.label((-9.5, 4.5), '3 yd', 'rm', size=15)
o.arrow((9, 0.4), (9, 9), w=3, sz=10); o.label((9.5, 4.5), '3 yd', 'lm', size=15)
o.arrow((-0.2, 18.6), (-8.8, 18.6), w=3, sz=10); o.label((-4.5, 17.2), '3 yd', 'mt', size=15)
o.arrow((0.2, 18.6), (8.8, 18.6), w=3, sz=10); o.label((4.5, 17.2), '3 yd', 'mt', size=15)
o.arrow((-12, 0.4), (-12, T2[1] - 0.4), w=3, sz=10); o.label((-12.5, 24), '15 yd', 'rm', size=15)
o.arrow((12, 0.4), (12, T3[1] - 0.4), w=3, sz=10); o.label((12.5, 16), '10 yd', 'lm', size=15)
o.d.text((14, o.H - 16), 'Each barricade is two barrels, one stacked on the other.', font=F(14), fill=gray, anchor='lm')
stack([o.img], out)
