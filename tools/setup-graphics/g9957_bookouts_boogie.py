# CM 99-57 Bookout's Boogie. Built on scene.py: whole stage (true height), then both target rows enlarged (the 99-42 pattern).
# Feet: x across the range with the centerline at 0, y downrange from Box A's front edge.
# Printed numbers kept as printed (from the brief's 0 line, the back row): Box A 57 ft and Box B 45 ft from it; the front row 9 ft in
# front of it; PP2 and PP4 4 ft each side of PP3; T2's and T3's outer legs 8 ft from the centerline; 2 ft from T2 to T1 and from T3 to
# T4; boxes 3 ft x 3 ft; paper targets 5 ft at the shoulders. Hard covers: T3 up to the center of the A zone; T1 and T4 a line from the top
# of the shoulder to the top of the hip; T2 up to the edges of the A zone.
# Interpretations (see QC_TRACKER.md): PP3 and PP1 on the centerline and the 4 ft center to center (where the brief's guides start); the
# 8 ft and 2 ft run to stand legs (T2's left and T3's right leg, T1's right and T4's left); T1's cover black below the line (lower left,
# as drawn), T4 the mirror; Boxes A and B on the centerline; distances from each box's front edge.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-99-57-setup.png'
LEG = 0.73
GUIDE = (150, 160, 154, 200)
BACK = 57; FRONT = BACK - 9; BOXB = BACK - 45
TX = {'T1': -(10 + LEG), 'T2': -(8 - LEG), 'T3': 8 - LEG, 'T4': 10 + LEG}
COV = {'T1': 'hip', 'T2': 'sides', 'T3': 'midx', 'T4': 'hipm'}
PX = {'PP2': -4.0, 'PP3': 0.0, 'PP4': 4.0}

def rows(s, labels=True):
    for n, x in PX.items():
        s.popper(x, BACK, '')
        if labels: px, py = s.U(x, BACK, 4.1); s.d.text((px, py), n, font=F(15), fill=light, anchor='mb', stroke_width=3, stroke_fill=(10, 16, 14))
    s.popper(0, FRONT, '')
    if labels: px, py = s.U(0, FRONT, 4.1); s.d.text((px, py), 'PP1', font=F(15), fill=light, anchor='mb', stroke_width=3, stroke_fill=(10, 16, 14))
    for n, x in TX.items():
        s.target(x, FRONT, '', cover=COV[n])
        if labels: px, py = s.U(x, FRONT, 5.2); s.d.text((px, py - 3), n, font=F(16), fill=light, anchor='mb')

# ---------------- whole stage ----------------
o = Scene(600, 13, 405, 555, YO=-4, dep=0.5, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.12 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-20, 16, -4, 60)
for a, b in ((0.2, BOXB - 3.2), (BOXB + 0.2, FRONT - 1.2)): o.dashed((0, a), (0, b), col=(150, 160, 154, 170))
o.label((0.5, 30), 'centerline', 'lm', size=13, col=gray)
o.dashed((-15.5, 0), (-1.5, 0), col=GUIDE); o.dashed((1.5, BOXB), (13.5, BOXB), col=GUIDE)
o.dashed((-15.5, BACK), (TX['T1'] - 1.2, BACK), col=GUIDE); o.dashed((TX['T4'] + 1.2, BACK), (13.5, BACK), col=GUIDE)
for n, y in (('A', 0), ('B', BOXB)):
    o.area([(-1.5, y - 3), (1.5, y - 3), (1.5, y), (-1.5, y)]); o.label((2.0, y - 1.5), f'Box {n}', 'lm', size=15, col=light)
rows(o, labels=False)
px, py = o.U(0, BACK, 5.0); o.d.text((px, py), 'T1 to T4, PP1 to PP4', font=F(14), fill=light, anchor='mb')
o.arrow((-15.5, 0.3), (-15.5, BACK - 0.3)); o.label((-16.0, 26), '57 ft', 'rm', size=16)
o.arrow((13.5, BOXB + 0.3), (13.5, BACK - 0.3)); o.label((14.0, 33), '45 ft', 'lm', size=16)
o.d.text((14, o.H - 36), 'Boxes A and B are 3 ft x 3 ft. Both distances run to the back row (PP2 to PP4).', font=F(13), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'The targets are enlarged below.', font=F(13), fill=gray, anchor='lm')

# ---------------- both rows, enlarged ----------------
p = Scene(405, 25, 335, 375, 'Targets, enlarged', YO=FRONT - 4, dep=0.6, zs=1.0, tw=1.9)
p.U = lambda x, y, z=0: (p.OX + (x - 0.12 * (y - FRONT)) * p.S, p.OY - ((y - p.YO) * p.dep + z * p.zs) * p.S)
p.dashed((0, FRONT - 3.0), (0, FRONT - 1.7), col=(150, 160, 154, 170)); p.dashed((0, FRONT + 1.0), (0, BACK - 0.6), col=(150, 160, 154, 170))
p.dashed((TX['T2'] + LEG + 0.2, FRONT), (-2.4, FRONT), col=GUIDE); p.dashed((PX['PP2'] - 0.6, BACK), (-3.6, BACK), col=GUIDE)
for x in PX.values(): p.dashed((x, BACK + 0.6), (x, BACK + 2.0), dash=6, gap=4)
p.arrow((-3.95, BACK + 1.6), (-0.05, BACK + 1.6), w=2, sz=8); p.arrow((0.05, BACK + 1.6), (3.95, BACK + 1.6), w=2, sz=8)
p.label((-2.0, BACK + 2.9), '4 ft', size=14); p.label((2.0, BACK + 2.9), '4 ft', size=14)
for e in (-10, -8, 8, 10): p.dashed((e, FRONT - 0.1), (e, FRONT - 1.8), dash=6, gap=4)
p.arrow((-9.95, FRONT - 1.3), (-8.05, FRONT - 1.3), w=2, sz=8); p.arrow((-7.95, FRONT - 1.3), (-0.05, FRONT - 1.3), w=3, sz=9)
p.arrow((0.05, FRONT - 1.3), (7.95, FRONT - 1.3), w=3, sz=9); p.arrow((8.05, FRONT - 1.3), (9.95, FRONT - 1.3), w=2, sz=8)
for x, t in ((-9, '2 ft'), (-4, '8 ft'), (4, '8 ft'), (9, '2 ft')): p.label((x, FRONT - 2.6), t, size=14)
p.arrow((-3.0, FRONT + 0.3), (-3.0, BACK - 0.3), w=2, sz=8); p.label((-3.4, 52.0), '9 ft', 'rm', size=14)
rows(p)
p.d.text((14, p.H - 16), 'PP2 to PP4 are spaced center to center; T1 to T4 are measured to their stand legs.', font=F(13), fill=gray, anchor='lm')
stack([o.img, p.img], out)
