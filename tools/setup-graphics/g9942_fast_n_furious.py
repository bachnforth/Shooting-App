# CM 99-42 Fast'n Furious. Built on scene.py: whole stage (true height), then the targets and poppers enlarged (the 99-28 pattern).
# Feet: x across the range with the centerline at 0, y downrange from Box A's front edge (the brief's lower dashed line).
# Printed numbers kept as printed: the target row 40 ft from Box A; the popper row 5 ft in front of it; T2's and T3's inside legs 2 ft
# and T1's and T4's 6 ft from the centerline; PP2's and PP3's bases 4 ft and PP1's and PP4's 8 ft from it; barricade 2 ft x 6 ft;
# Box A 2 ft x 3 ft; paper targets 5 ft at the shoulders.
# Interpretations (see QC_TRACKER.md): target distances run to the inside stand legs and popper distances to the inside edge of the
# foot tab (the brief's guides start there; as 99-19 and 03-05); every distance drawn on both sides as printed (user, 2026-11-25); the
# barricade stands on Box A's front edge, as wide as the box; the 40 ft runs from Box A's front edge.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-99-42-setup.png'
LEG = 0.73                       # centre of a stand leg from the target centre (art 1.9 ft wide)
TAB = 0.082 * 4.0                # half width of a popper's foot tab (drawn 4 ft tall at true height)
GUIDE = (150, 160, 154, 200)
ROW, PPY = 40, 35
TX = {'T1': -(6 + LEG), 'T2': -(2 + LEG), 'T3': 2 + LEG, 'T4': 6 + LEG}
PX = {'PP1': -(8 + TAB), 'PP2': -(4 + TAB), 'PP3': 4 + TAB, 'PP4': 8 + TAB}

def rows(s, labels=True):
    for n in ('T1', 'T2', 'T3', 'T4'):
        s.target(TX[n], ROW, '')
        if labels: px, py = s.U(TX[n], ROW, 5.2); s.d.text((px, py - 4), n, font=F(17), fill=light, anchor='mb')
    for n in ('PP1', 'PP2', 'PP3', 'PP4'):
        s.popper(PX[n], PPY, '')
        if labels: px, py = s.U(PX[n], PPY, 4.1); s.d.text((px, py), n, font=F(15), fill=light, anchor='mb', stroke_width=3, stroke_fill=(10, 16, 14))

# ---------------- whole stage ----------------
o = Scene(560, 17, 420, 505, YO=-4, dep=0.5, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.12 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-14, 14, -4, 41)
o.dashed((0, 6.4), (0, PPY - 1.0), col=(150, 160, 154, 170))
o.label((0.5, 19), 'centerline', 'lm', size=14, col=gray)
o.dashed((-13.0, ROW), (TX['T1'] - 1.2, ROW), col=GUIDE); o.dashed((-13.0, 0), (-1.2, 0), col=GUIDE)
o.dashed((-11.0, PPY), (PX['PP1'] - 0.8, PPY), col=GUIDE)
o.area([(-1, -3), (1, -3), (1, 0), (-1, 0)])
o.label((-1.5, -1.5), 'Box A', 'rm', size=17, col=light)
rows(o, labels=False)
px, py = o.U(0, ROW, 6.0); o.d.text((px, py), 'T1 to T4, PP1 to PP4', font=F(14), fill=light, anchor='mb')
o.arrow((-11.0, PPY + 0.2), (-11.0, ROW - 0.2), w=2, sz=8); o.label((-11.4, 37.5), '5 ft', 'rm', size=14)
o.arrow((-13.0, 0.3), (-13.0, ROW - 0.3)); o.label((-13.5, 18), '40 ft', 'rm', size=18)
o.wall(-1, 0, 1, 0, h=6)
o.d.text((14, o.H - 36), 'Box A is 2 ft x 3 ft. The 2 ft x 6 ft barricade stands at its front edge.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'The targets and poppers are enlarged below.', font=F(14), fill=gray, anchor='lm')

# ---------------- targets and poppers, enlarged ----------------
p = Scene(445, 31, 330, 420, 'Targets and poppers, enlarged', YO=PPY - 5, dep=0.6, zs=1.0, tw=1.9)
p.U = lambda x, y, z=0: (p.OX + (x - 0.12 * (y - PPY)) * p.S, p.OY - ((y - p.YO) * p.dep + z * p.zs) * p.S)
p.dashed((0, PPY - 3.4), (0, ROW - 0.4), col=(150, 160, 154, 170))
# target distances (inside legs), drawn before the poppers so they pass behind them
for d, yy in ((2, ROW - 0.8), (6, ROW - 2.0)):
    for sx in (-1, 1):
        p.dashed((sx * d, ROW - 0.1), (sx * d, yy - 0.4), dash=6, gap=4)
        p.arrow((sx * 0.05, yy), (sx * (d - 0.05), yy), w=2, sz=8)
for d, yy in ((4, PPY - 1.0), (8, PPY - 2.2)):
    for sx in (-1, 1):
        p.dashed((sx * d, PPY), (sx * d, yy - 0.4), dash=6, gap=4)
        p.arrow((sx * 0.05, yy), (sx * (d - 0.05), yy), w=3, sz=9)
rows(p)
for sx in (-1, 1):
    p.label((sx * 1.0, ROW - 1.4), '2 ft', size=13); p.label((sx * 2.9, ROW - 2.7), '6 ft', size=14)
    p.label((sx * 2.0, PPY - 1.65), '4 ft', size=14); p.label((sx * 6.0, PPY - 2.9), '8 ft', size=14)
p.d.text((14, p.H - 16), 'Targets are measured to the inside leg; poppers to the inside edge of the base.', font=F(14), fill=gray, anchor='lm')
stack([o.img, p.img], out)
