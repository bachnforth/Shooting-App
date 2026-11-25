# CM 99-62 Bang and Clang. Built on scene.py: whole stage (true height), then the poppers enlarged (the 99-42 pattern).
# Feet: x across the range with the centerline at 0, y downrange from Box A's front edge.
# Printed numbers kept as printed (from the brief's 0 line, the back row): Box A 36 ft from it; T1 15 ft in front of it; PP1 and PP3
# 3 ft in front of it; PP1's and PP3's bases 5 ft 5 in and PP2's and PP4's 6 ft 10 in from the centerline; Box A 3 ft x 3 ft; T1 5 ft
# at the shoulders.
# Interpretations (see QC_TRACKER.md): the popper distances run to the inside edge of each foot tab (the brief's guides; as 03-05);
# T1 and Box A on the centerline (as drawn); 36 ft from Box A's front edge; every distance on both sides as printed (2026-11-25 rule).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-99-62-setup.png'
TAB = 0.082 * 4.0
GUIDE = (150, 160, 154, 200)
BACK = 36; FRONT = BACK - 3; T1Y = BACK - 15
IN1, IN2 = 5 + 5 / 12, 6 + 10 / 12
PX = {'PP1': -(IN1 + TAB), 'PP3': IN1 + TAB, 'PP2': -(IN2 + TAB), 'PP4': IN2 + TAB}

def poppers(s, labels=True):
    for n in ('PP2', 'PP4', 'PP1', 'PP3'):
        y = BACK if n in ('PP2', 'PP4') else FRONT
        s.popper(PX[n], y, '')
        if labels: px, py = s.U(PX[n], y, 4.1); s.d.text((px, py), n, font=F(15), fill=light, anchor='mb', stroke_width=3, stroke_fill=(10, 16, 14))

# ---------------- whole stage ----------------
o = Scene(560, 18, 395, 520, YO=-4, dep=0.5, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.12 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-14, 14, -4, 38)
for a, b in ((0.2, T1Y - 0.6), (T1Y + 0.5, BACK + 0.4)): o.dashed((0, a), (0, b), col=(150, 160, 154, 170))
o.label((0.5, 9), 'centerline', 'lm', size=14, col=gray)
o.dashed((-12.0, 0), (-1.5, 0), col=GUIDE)
o.dashed((-12.0, BACK), (PX['PP2'] - 0.7, BACK), col=GUIDE); o.dashed((PX['PP4'] + 0.7, BACK), (10.5, BACK), col=GUIDE)
o.dashed((0.9, T1Y), (10.5, T1Y), col=GUIDE)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Box A', 'lm', size=16, col=light)
poppers(o, labels=False)
px, py = o.U(0, BACK, 5.0); o.d.text((px, py), 'PP1 to PP4', font=F(14), fill=light, anchor='mb')
o.target(0, T1Y, '')
px, py = o.U(0, T1Y, 5.2); o.d.text((px, py - 4), 'T1', font=F(17), fill=light, anchor='mb')
o.arrow((10.5, T1Y + 0.3), (10.5, BACK - 0.3), w=2, sz=9); o.label((11.0, 28.5), '15 ft', 'lm', size=15)
o.arrow((-12.0, 0.3), (-12.0, BACK - 0.3)); o.label((-12.5, 17), '36 ft', 'rm', size=17)
o.d.text((14, o.H - 36), 'Box A is 3 ft x 3 ft. Both distances run to the back poppers (PP2, PP4).', font=F(13), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'The poppers are enlarged below.', font=F(13), fill=gray, anchor='lm')

# ---------------- poppers, enlarged ----------------
p = Scene(400, 30, 345, 360, 'Poppers, enlarged', YO=FRONT - 3.5, dep=0.7, zs=1.0, tw=1.9)
p.U = lambda x, y, z=0: (p.OX + (x - 0.12 * (y - FRONT)) * p.S, p.OY - ((y - p.YO) * p.dep + z * p.zs) * p.S)
p.dashed((0, FRONT - 2.7), (0, BACK + 0.4), col=(150, 160, 154, 170))
p.dashed((-8.6, BACK), (PX['PP2'] - 0.6, BACK), col=GUIDE); p.dashed((-8.6, FRONT), (PX['PP1'] - 0.6, FRONT), col=GUIDE)
for sx in (-1, 1):                       # drawn first, so the back-row arrows pass behind PP1 and PP3 as in the brief
    p.dashed((sx * IN2, BACK - 0.1), (sx * IN2, BACK - 1.6), dash=6, gap=4)
    p.arrow((sx * 0.05, BACK - 1.3), (sx * (IN2 - 0.05), BACK - 1.3), w=2, sz=8)
    p.dashed((sx * IN1, FRONT - 0.1), (sx * IN1, FRONT - 1.6), dash=6, gap=4)
    p.arrow((sx * 0.05, FRONT - 1.2), (sx * (IN1 - 0.05), FRONT - 1.2), w=3, sz=9)
poppers(p)
for sx in (-1, 1):
    p.label((sx * 2.6, BACK - 1.85), '6 ft 10 in', size=14); p.label((sx * 2.7, FRONT - 1.9), '5 ft 5 in', size=14)
p.arrow((-8.6, FRONT + 0.15), (-8.6, BACK - 0.15), w=2, sz=8); p.label((-8.9, FRONT + 1.5), '3 ft', 'rm', size=14)
p.d.text((14, p.H - 16), 'Popper distances run to the inside edge of each base.', font=F(14), fill=gray, anchor='lm')
stack([o.img, p.img], out)
