# CM 99-28 Hillbillton Drill. Built on scene.py: whole stage (true height), then the steel and no-shoot array enlarged (as 03-05).
# Feet: x across the range with the centerline at 0, y downrange from Box A's front edge.
# Printed numbers kept as printed (measured from the brief's "0" line, here y = 41): Box A 41 ft from it; T3, T2 and T1 9, 13 and 17 ft in
# front of it and 12, 14 and 16 ft left of the centerline (to each target's right edge); the no-shoots 1 ft and PP1-PP4 5 ft in front of
# it; PP5 and PP6 on it, 4 ft each side of the centerline; 2 ft between PP1-PP2, PP2-PP3 and PP3-PP4; Box A 3 ft x 3 ft; paper targets
# and no-shoots 5 ft at the shoulders.
# Interpretations (see QC_TRACKER.md): T1-T3 turned to face Box A, drawn with the canted art and straight legs, the right (back) leg's
# foot on the measured spot (the brief's "right edge"); the no-shoots butted edge to edge on their own stands, the middle one on the
# centerline; the 2 ft and 4 ft run between popper foot tabs and from the centerline to the inner edge of PP5's and PP6's tabs (as 03-05);
# the PP2-PP3 gap is centered on the centerline (as drawn); the 41 ft runs from Box A's front edge.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-99-28-setup.png'
P = 56.5 / 125 * 1.9             # half the plate's width in feet
TAB = 0.082 * 4.0                # half width of a popper's foot tab (drawn 4 ft tall at true height)
GUIDE = (150, 160, 154, 200)
BACK = 41                        # the brief's 0 line
NSY, PPY = BACK - 1, BACK - 5
PPX = {'PP1': -(1 + 2 + 3 * TAB), 'PP2': -(1 + TAB), 'PP3': 1 + TAB, 'PP4': 1 + 2 + 3 * TAB, 'PP5': -(4 + TAB), 'PP6': 4 + TAB}
T = {'T3': (-12, BACK - 9), 'T2': (-14, BACK - 13), 'T1': (-16, BACK - 17)}
TURN = dict(cant='R', straight_legs=True, foot='back')

def array(s, names=True):
    for n in ('PP5', 'PP6'): s.popper(PPX[n], BACK, '')
    for x in (-2 * P, 0, 2 * P): s.target(x, NSY, ''); s.ns_face(x, NSY)
    for n in ('PP1', 'PP2', 'PP3', 'PP4'): s.popper(PPX[n], PPY, '')

# ---------------- whole stage ----------------
o = Scene(640, 19, 470, 585, YO=-4, dep=0.5, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.12 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-20, 12, -4, 42)
AX = {'T3': 6.0, 'T2': 8.2, 'T1': 10.4}             # the 9, 13 and 17 ft arrows: nested so no guide crosses another arrow
o.dashed((0, 0.2), (0, PPY - 1.4), col=(150, 160, 154, 170))
o.label((0.5, 10), 'centerline', 'lm', size=13, col=gray)
o.dashed((-19.5, 0), (-1.5, 0), col=GUIDE); o.dashed((-19.5, BACK), (PPX['PP5'] - 1.0, BACK), col=GUIDE)
o.dashed((PPX['PP6'] + 0.8, BACK), (AX['T1'] + 0.4, BACK), col=GUIDE)
for n, (x, y) in T.items(): o.dashed((x + 0.3, y), (AX[n] + 0.4, y), col=GUIDE)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Box A', 'lm', size=15, col=light)
array(o)
px, py = o.U(0, BACK, 6.3); o.d.text((px, py), 'PP1 to PP6', font=F(14), fill=light, anchor='mb')
for n in ('T3', 'T2', 'T1'):
    x, y = T[n]; o.target(x, y, '', **TURN)
    px, py = o.U(x - 0.7, y, 5.5); o.d.text((px, py), n, font=F(15), fill=light, anchor='mb')
# each target's right edge: across to the centerline just in front of it, and back to the 0 line on the right
for n, d in (('T3', 12), ('T2', 14), ('T1', 16)):
    x, y = T[n]
    o.dashed((x, y - 0.1), (x, y - 1.4), dash=6, gap=4)
    o.arrow((x + 0.05, y - 1.0), (-0.05, y - 1.0), w=2, sz=8); o.label((x / 2 - 1.0, y - 2.3), f'{d} ft', size=13)
for n, d in (('T3', 9), ('T2', 13), ('T1', 17)):
    x, y = T[n]; ax = AX[n]
    o.arrow((ax, y + 0.3), (ax, BACK - 0.3), w=2, sz=8)
o.label((AX['T3'] + 0.35, 36.5), '9 ft', 'lm', size=13); o.label((AX['T2'] + 0.35, 34.5), '13 ft', 'lm', size=13)
o.label((AX['T1'] + 0.35, 32.5), '17 ft', 'lm', size=13)
o.arrow((-19.5, 0.3), (-19.5, BACK - 0.3)); o.label((-20.0, 18), '41 ft', 'rm', size=16)
o.d.text((14, o.H - 36), 'Box A is 3 ft x 3 ft. T1 to T3 are measured to their right edge.', font=F(13), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'The steel and no-shoots behind them are enlarged below.', font=F(13), fill=gray, anchor='lm')

# ---------------- steel and no-shoot array, enlarged ----------------
p = Scene(500, 40, 330, 420, 'Steel and no-shoots, enlarged', YO=BACK - 8, dep=0.5, zs=1.0, tw=1.9)
p.U = lambda x, y, z=0: (p.OX + (x - 0.12 * (y - BACK)) * p.S, p.OY - ((y - p.YO) * p.dep + z * p.zs) * p.S)
p.dashed((-6.6, BACK), (PPX['PP5'] - 0.7, BACK), col=GUIDE); p.dashed((PPX['PP6'] + 0.7, BACK), (7.4, BACK), col=GUIDE)
p.dashed((3 * P + 0.3, NSY), (7.4, NSY), col=GUIDE); p.dashed((PPX['PP4'] + 0.7, PPY), (7.4, PPY), col=GUIDE)
p.dashed((0, PPY - 1.0), (0, BACK + 0.2), col=(150, 160, 154, 170))
array(p)
for n in PPX:
    y = BACK if n in ('PP5', 'PP6') else PPY
    px, py = p.U(PPX[n], y, 4.15); p.d.text((px, py), n, font=F(15), fill=light, anchor='mb', stroke_width=3, stroke_fill=(10, 16, 14))   # dark edge: PP2/PP3 sit over the no-shoot stands
# 2 ft between neighbouring popper foot tabs (PP1 to PP4), the middle gap centered on the centerline
for a, b in (('PP1', 'PP2'), ('PP2', 'PP3'), ('PP3', 'PP4')):
    l, r = PPX[a] + TAB, PPX[b] - TAB
    for e in (l, r): p.dashed((e, PPY), (e, PPY - 1.7), dash=6, gap=4)
    p.arrow((l + 0.04, PPY - 1.3), (r - 0.04, PPY - 1.3), w=3, sz=9); p.label(((l + r) / 2, PPY - 2.3), '2 ft', size=15)
# 1 ft (no-shoots) and 5 ft (PP1 to PP4) in front of the back line, on the right
p.arrow((7.0, NSY + 0.06), (7.0, BACK - 0.06), w=2, sz=6); p.label((7.25, BACK - 0.5), '1 ft', 'lm', size=14)
p.arrow((6.4, PPY + 0.1), (6.4, BACK - 0.1), w=3, sz=9); p.label((6.65, PPY + 1.6), '5 ft', 'lm', size=15)
p.d.text((14, p.H - 36), 'PP5 and PP6 stand on the back line, 4 ft each side of the centerline', font=F(14), fill=gray, anchor='lm')
p.d.text((14, p.H - 16), '(to the inner edge of each base). Popper spacing is base to base.', font=F(14), fill=gray, anchor='lm')
stack([o.img, p.img], out)
