# CM 99-10 Times Two. Built on scene.py: one whole-stage drawing with every measurement (open floor).
# Feet: x across the range with the centerline at 0, y downrange from the boxes' front edges.
# Printed numbers kept as printed: boxes 3 ft x 3 ft, their inside edges 8 ft each side of the centerline; T3 and T4 36 ft downrange,
# 3 ft each side of the centerline; T2 and T5 3 ft nearer and 7 ft out; T1 and T6 6 ft nearer and 11 ft out; targets 5 ft at the shoulders.
# Interpretations (see QC_TRACKER.md): the 36 ft runs from the boxes' front edges (the brief's lower dashed line) to T3-T4's row; the side
# distances run from the centerline to each target's inside stand leg; the targets are the app's standard target art (Metric in the brief).
# View: full depth with shortened height (dep / zs above 1.5, as on the wall stages) so each row's floor line stays clear of the heads
# of the nearer rows; every guide then runs on open floor.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
ZS = 0.4
LEG = 0.73 * (125 / 207 * 5.2 * ZS) / 1.9                     # stand-leg offset of the drawn (shortened) art
GUIDE = (150, 160, 154, 200)
R0, R3, R6 = 36, 33, 30
X = {'T3': -(3 + LEG), 'T4': 3 + LEG, 'T2': -(7 + LEG), 'T5': 7 + LEG, 'T1': -(11 + LEG), 'T6': 11 + LEG}
Y = {'T3': R0, 'T4': R0, 'T2': R3, 'T5': R3, 'T1': R6, 'T6': R6}
ORDER = ('T3', 'T4', 'T2', 'T5', 'T1', 'T6')                     # far to near
ROWS = {11: (R6, 28.0), 7: (R3, 25.8), 3: (R0, 23.6)}           # side distance: (target row, arrow row in front of the targets)

o = Scene(640, 16, 350, 590, YO=-6, dep=0.75, zs=ZS)
o.U = lambda x, y, z=0: (o.OX + (x - 0.12 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-20, 20, -6, 40)
for x0, n in ((-11, 'Box A'), (8, 'Box B')):
    o.area([(x0, -3), (x0 + 3, -3), (x0 + 3, 0), (x0, 0)]); o.label((x0 + 1.5, -1.5), n, size=13, col=gray)
o.dashed((0, -2.0), (0, R0 - 0.3), col=(150, 160, 154, 170)); o.label((-0.5, 12), 'centerline', 'rm', size=13, col=gray)
# guides first, so they pass behind the targets
o.dashed((-11.2, 0), (-16.4, 0), col=GUIDE); o.dashed((X['T3'] - LEG - 0.2, R0), (-16.4, R0), col=GUIDE)
o.dashed((X['T6'] + LEG + 0.2, R6), (17.4, R6), col=GUIDE); o.dashed((X['T5'] + LEG + 0.2, R3), (16.2, R3), col=GUIDE)
o.dashed((X['T4'] + LEG + 0.2, R0), (17.4, R0), col=GUIDE)
for d, (ry, ay) in ROWS.items():
    for sx in (-1, 1): o.dashed((sx * d, ry - 0.2), (sx * d, ay - 0.4), col=GUIDE)
for n in ORDER:
    o.target(X[n], Y[n], '')
    side = -1 if X[n] < 0 else 1                                  # name beside the stand, on its outer side
    px, py = o.U(X[n] + side * 0.9, Y[n], 2.6); o.d.text((px, py), n, font=F(15), fill=light, anchor='rm' if side < 0 else 'lm')
# dimensions
o.arrow((-16.0, 0.3), (-16.0, R0 - 0.3)); o.label((-16.4, 18), '36 ft', 'rm', size=17)
o.arrow((17.0, R6 + 0.2), (17.0, R0 - 0.2), sz=8); o.label((17.4, 33.0), '6 ft', 'lm', size=14)
o.arrow((15.8, R3 + 0.2), (15.8, R0 - 0.2), sz=7); o.label((15.4, 34.6), '3 ft', 'rm', size=13)
for d, (ry, ay) in ROWS.items():
    for sx in (-1, 1):
        o.arrow((sx * 0.08, ay), (sx * (d - 0.05), ay), sz=7 if d == 3 else 8); o.label((sx * (d - 2.0 if d > 3 else 1.5), ay - 1.0), f'{d} ft', size=13)
for sx in (-1, 1):
    o.arrow((sx * 0.1, -1.5), (sx * 7.95, -1.5), sz=9); o.label((sx * 4, -2.5), '8 ft', size=14)
o.d.text((14, o.H - 34), 'Boxes 3 ft square.', font=F(13), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'Side distances run from the centerline to each target\'s inside leg.', font=F(13), fill=gray, anchor='lm')
stack([o.img], 'assets/ui/uspsa-99-10-setup.png')
