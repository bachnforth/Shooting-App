# CM 99-46 Close Quarter Standards. Built on scene.py: one whole-stage drawing at true height, the 99-11 view.
# Feet: x across the range with the centerline at 0, y downrange from Box A's front edge.
# Printed numbers kept as printed: the target row 30, 21 and 15 ft from the front edges of Boxes A, B and C; T1-T2 and T2-T3 5 ft
# apart; all boxes 3 ft x 3 ft; targets 5 ft at the shoulders.
# Interpretations (see QC_TRACKER.md): the 5 ft gaps run between the neighboring stand legs (as 99-11); T2 and the three boxes stand on
# the centerline (as drawn); the distances run from each box's front edge.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-99-46-setup.png'
LEG = 0.73                       # centre of a stand leg from the target centre (art 1.9 ft wide)
GUIDE = (150, 160, 154, 200)
ROW = 30
X3 = 2 * LEG + 5.0               # T1 / T3 centres: inside legs 5 ft from T2's legs
BOX = {'A': 0, 'B': ROW - 21, 'C': ROW - 15}   # front edges

o = Scene(620, 26, 435, 560, YO=-4, dep=0.42, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.12 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-14, 12, -4, 31)
for a, b in ((0.2, BOX['B'] - 3.2), (BOX['B'] + 0.2, BOX['C'] - 3.2), (BOX['C'] + 0.2, ROW - 0.6)):
    o.dashed((0, a), (0, b), col=(150, 160, 154, 170))
o.label((0.5, 22.5), 'centerline', 'lm', size=14, col=gray)
o.dashed((-12.0, ROW), (-X3 - 1.2, ROW), col=GUIDE)
AX = {'A': -12.0, 'B': -9.8, 'C': -7.6}
for n, y in BOX.items():
    o.dashed((AX[n], y), (-1.5, y), col=GUIDE)
    o.area([(-1.5, y - 3), (1.5, y - 3), (1.5, y), (-1.5, y)])
    o.label((2.0, y - 1.5), f'Box {n}', 'lm', size=16, col=light)
for n, x in (('T1', -X3), ('T2', 0), ('T3', X3)):
    o.target(x, ROW, '')
    px, py = o.U(x, ROW, 5.2); o.d.text((px, py - 4), n, font=F(18), fill=light, anchor='mb')
# the two 5 ft gaps between neighboring legs
for a, b in ((-X3 + LEG, -LEG), (LEG, X3 - LEG)):
    for e in (a, b): o.dashed((e, ROW - 0.1), (e, ROW - 3.0), dash=6, gap=4)
    o.arrow((a + 0.05, ROW - 2.4), (b - 0.05, ROW - 2.4), w=3, sz=9)
    o.label(((a + b) / 2, ROW - 4.0), '5 ft', size=15)
for n, d in (('A', 30), ('B', 21), ('C', 15)):
    y = BOX[n]; o.arrow((AX[n], y + 0.3), (AX[n], ROW - 0.3), w=3 if n == 'A' else 2, sz=10 if n == 'A' else 9)
    o.label((AX[n] - 0.45, (y + ROW) / 2 + (2.0 if n == 'C' else 0)), f'{d} ft', 'rm', size=16)
o.d.text((14, o.H - 16), 'Boxes A, B and C are 3 ft x 3 ft.', font=F(14), fill=gray, anchor='lm')
stack([o.img], out)
