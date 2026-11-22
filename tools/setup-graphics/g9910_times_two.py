# CM 99-10 Times Two. Built on scene.py: the whole stage, then the six targets enlarged (open floor, true height).
# Feet: x across the range with the centerline at 0, y downrange from the boxes' front edges.
# Printed numbers kept as printed: boxes 3 ft x 3 ft, their inside edges 8 ft each side of the centerline; T3 and T4 36 ft downrange,
# 3 ft each side of the centerline; T2 and T5 3 ft nearer and 7 ft out; T1 and T6 6 ft nearer and 11 ft out; targets 5 ft at the shoulders.
# Interpretations (see QC_TRACKER.md): the 36 ft runs from the boxes' front edges (the brief's lower dashed line) to T3-T4's row; the side
# distances run from the centerline to each target's inside stand leg; the targets are the app's standard target art (Metric in the brief).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
LEG = 0.73
GUIDE = (150, 160, 154, 200)
R0, R3, R6 = 36, 33, 30
X = {'T3': -(3 + LEG), 'T4': 3 + LEG, 'T2': -(7 + LEG), 'T5': 7 + LEG, 'T1': -(11 + LEG), 'T6': 11 + LEG}
Y = {'T3': R0, 'T4': R0, 'T2': R3, 'T5': R3, 'T1': R6, 'T6': R6}
ORDER = ('T3', 'T4', 'T2', 'T5', 'T1', 'T6')                     # far to near

def shear(s, k, y0):
    s.U = lambda x, y, z=0: (s.OX + (x + k * (y - y0)) * s.S, s.OY - ((y - s.YO) * s.dep + z * s.zs) * s.S)

# ---------------- whole stage ----------------
o = Scene(470, 14, 360, 440, YO=-6, dep=0.55, zs=1.0, tw=1.9)
shear(o, -0.12, 0)
o.grid(-20, 20, -6, 40)
for x0, n in ((-11, 'Box A'), (8, 'Box B')):
    o.area([(x0, -3), (x0 + 3, -3), (x0 + 3, 0), (x0, 0)]); o.label((x0 + 1.5, -1.5), n, size=12, col=gray)
o.dashed((0, -2.0), (0, R0 - 0.3), col=(150, 160, 154, 170)); o.label((-0.5, 12), 'centerline', 'rm', size=13, col=gray)
o.dashed((7.8, 0), (0.6, 0), col=GUIDE); o.dashed((2.8, R0), (0.6, R0), col=GUIDE)          # the boxes' front line and T3-T4's row
for n in ORDER:
    o.target(X[n], Y[n], '')
    px, py = o.U(X[n], Y[n], 5.3); o.d.text((px, py - 2), n, font=F(15), fill=light, anchor='mb')
o.arrow((1.1, 0.3), (1.1, R0 - 0.3)); o.label((1.5, 20), '36 ft', 'lm', size=17)
for sx in (-1, 1):
    o.arrow((sx * 0.1, -1.5), (sx * 7.95, -1.5), sz=9); o.label((sx * 4, -2.7), '8 ft', size=14)
o.d.text((14, o.H - 16), 'Boxes 3 ft square.', font=F(14), fill=gray, anchor='lm')

# ---------------- targets, enlarged ----------------
e = Scene(420, 19, 290, 368, 'Targets, enlarged', YO=24.5, dep=1.0, zs=1.0, tw=1.9)
shear(e, -0.12, 30)
e.grid(-16, 20, 24, 38)
# guides first: from each inside leg forward to its own arrow row (3 ft nearest, 11 ft farthest forward)
ROWS = {3: (R0, 25.6), 7: (R3, 27.0), 11: (R6, 28.4)}
for d, (ry, ay) in ROWS.items():
    for sx in (-1, 1): e.dashed((sx * d, ry - 0.2), (sx * d, ay - 0.4), col=GUIDE)
e.dashed((0, 24.8), (0, R0 - 0.3), col=(150, 160, 154, 170))
e.dashed((X['T6'] + LEG + 0.2, R6), (18.2, R6), col=GUIDE); e.dashed((X['T5'] + LEG + 0.2, R3), (17.0, R3), col=GUIDE)
e.dashed((X['T4'] + LEG + 0.2, R0), (18.2, R0), col=GUIDE)
for n in ORDER:
    e.target(X[n], Y[n], '')
    px, py = e.U(X[n], Y[n], 6.5 if Y[n] == R6 else 5.3); e.d.text((px, py - 2), n, font=F(16), fill=light, anchor='mb')   # front row: above the far row's guide
for d, (ry, ay) in ROWS.items():
    for sx in (-1, 1):
        e.arrow((sx * 0.08, ay), (sx * (d - 0.05), ay), sz=7 if d == 3 else 8); e.label((sx * (d / 2 + 0.3), ay - 0.75), f'{d} ft', size=13)
e.arrow((17.8, R6 + 0.15), (17.8, R0 - 0.15), sz=8); e.label((18.1, 32.0), '6 ft', 'lm', size=14)
e.arrow((16.6, R3 + 0.15), (16.6, R0 - 0.15), sz=7); e.label((16.2, 34.6), '3 ft', 'rm', size=13)
e.d.text((14, e.H - 16), 'Side distances run from the centerline to each target\'s inside leg.', font=F(13), fill=gray, anchor='lm')
stack([o.img, e.img], 'assets/ui/uspsa-99-10-setup.png')
