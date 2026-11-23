# CM 99-10 Times Two. Built on scene.py: one whole-stage drawing with every measurement (open floor, true height).
# Feet: x across the range with the centerline at 0, y downrange from the boxes' front edges.
# Printed numbers kept as printed: boxes 3 ft x 3 ft, their inside edges 8 ft each side of the centerline; T3 and T4 36 ft downrange,
# 3 ft each side of the centerline; T2 and T5 3 ft nearer and 7 ft out; T1 and T6 6 ft nearer and 11 ft out; targets 5 ft at the shoulders.
# Interpretations (see QC_TRACKER.md): the 36 ft runs from the boxes' front edges (the brief's lower dashed line) to T3-T4's row; the side
# distances run from the centerline to each target's inside stand leg; the brief's Metric targets are the standard USPSA target (the app's standard art).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
LEG = 0.73
GUIDE = (150, 160, 154, 200)
R0, R3, R6 = 36, 33, 30
X = {'T3': -(3 + LEG), 'T4': 3 + LEG, 'T2': -(7 + LEG), 'T5': 7 + LEG, 'T1': -(11 + LEG), 'T6': 11 + LEG}
Y = {'T3': R0, 'T4': R0, 'T2': R3, 'T5': R3, 'T1': R6, 'T6': R6}
ORDER = ('T3', 'T4', 'T2', 'T5', 'T1', 'T6')                     # far to near
SIDE = {3: R0, 7: R3, 11: R6}                                     # side distance: its target row; its arrow runs just in front of that row
AHEAD = 1.0

o = Scene(560, 17, 392, 500, YO=-5, dep=0.55, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.12 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-20, 20, -5, 40)
for x0, n in ((-11, 'Box A'), (8, 'Box B')):
    o.area([(x0, -3), (x0 + 3, -3), (x0 + 3, 0), (x0, 0)]); o.label((x0 + 1.5, -1.5), n, size=13, col=gray)
# guides first, so they pass behind the targets
o.dashed((8.2, 0), (0.25, 0), col=GUIDE)
# side distances on the left only (T1-T3); row steps on the right only (T4-T6), between T4 and T5 on open floor (user, 2026-11-22)
for d, ry in SIDE.items(): o.dashed((-d, ry - 0.2), (-d, ry - AHEAD - 0.5), col=GUIDE)
o.dashed((X['T4'] + LEG + 0.2, R0), (6.6, R0), col=GUIDE); o.dashed((X['T5'] - LEG - 0.2, R3), (5.6, R3), col=GUIDE)
o.dashed((X['T6'] - LEG - 0.2, R6), (6.6, R6), col=GUIDE)
for n in ORDER:
    o.target(X[n], Y[n], '')
    px, py = o.U(X[n], Y[n], 5.3); o.d.text((px, py - 2), n, font=F(15), fill=light, anchor='mb')
# dimensions
o.arrow((0, 0.3), (0, R0 - 0.2)); o.label((0.4, 16), '36 ft', 'lm', size=17)
o.label((-0.5, 8), 'centerline', 'rm', size=13, col=gray)
for d, ry in SIDE.items():
    o.arrow((-0.1, ry - AHEAD), (-(d - 0.05), ry - AHEAD), sz=7 if d == 3 else 8)
    o.label((-d / 2, ry - AHEAD - 1.3), f'{d} ft', size=13)
o.arrow((5.0, R3 + 0.15), (5.0, R0 - 0.15), sz=7); o.label((4.6, 34.5), '3 ft', 'rm', size=13)
o.arrow((6.2, R6 + 0.15), (6.2, R0 - 0.15), sz=8); o.label((6.6, 31.2), '6 ft', 'lm', size=13)
for sx in (-1, 1):
    o.arrow((sx * 0.1, -1.5), (sx * 7.95, -1.5), sz=9); o.label((sx * 4, -2.6), '8 ft', size=14)
o.d.text((14, o.H - 34), 'Boxes A and B are 3 ft x 3 ft. T4 to T6 follow the same spacing as T1 to T3.', font=F(13), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'Side distances run from the centerline to each target\'s inside leg.', font=F(13), fill=gray, anchor='lm')
stack([o.img], 'assets/ui/uspsa-99-10-setup.png')
