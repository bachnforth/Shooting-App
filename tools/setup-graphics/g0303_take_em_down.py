# CM 03-03 Take 'em Down. Built on scene.py: whole stage, then the popper row and the target rows enlarged.
# Feet: x across the range with the centerline at 0, y up-range from the up-range edge of Box A (the 45 ft line).
# Printed numbers kept as printed: poppers 18 in apart, T row 20 ft from the popper row, Box B 35 ft and Box A 45 ft from it,
# 5 ft from the centerline to the inside of each target pair, barricades 2 ft x 6 ft, boxes 2 ft x 3 ft.
# Interpretations (see QC_TRACKER.md): barricade is 2 ft wide and stands on each box's up-range edge, centered on the centerline;
# boxes are centered on the centerline; the 5 ft runs to the inside stand leg; T1/T2 (and T3/T4) are 24 in apart with the no-shoot centered between.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
LEG = 0.73          # centre of a stand leg from the target centre when the art is drawn 1.9 ft wide
LEG_W = 0.9         # the same at the default art width (whole-stage view)
GUIDE = (150, 160, 154, 200)
PP = [(-1.5, 'PP1'), (0.0, 'PP2'), (1.5, 'PP3')]
T2X, T3X = -5 - LEG, 5 + LEG           # inner stand legs 5 ft from the centerline
TARGETS = [('T1', T2X - 2.0, 'nsR'), ('T2', T2X, 'nsL'), ('T3', T3X, 'nsR'), ('T4', T3X + 2.0, 'nsL')]
ROW_PP, ROW_T, EDGE_B, EDGE_A = 45, 25, 10, 0


def draw_targets(s, names=True, leg=LEG, dx=0):
    for nm, x, ns in (TARGETS[1], TARGETS[0], TARGETS[3], TARGETS[2]):   # inner target first, so each no-shoot sits in front of both neighbours
        s.target(x, ROW_T, nm if names else '', cover=ns)


# ---------------- whole stage ----------------
o = Scene(800, 16.5, 435, 740, YO=-4)
o.grid(-16, 16, -4, 48)
o.dashed((0, -3.4), (0, 46.5), col=(150, 160, 154, 170))
o.label((0.55, 17.2), 'centerline', 'lm', size=14, col=gray)
for yy, x0, x1 in ((ROW_PP, -13.0, 11.6), (ROW_T, -10.2, 11.6)): o.dashed((x0, yy), (x1, yy), col=GUIDE)
o.dashed((-10.2, EDGE_B), (-1.3, EDGE_B), col=GUIDE); o.dashed((-12.2, EDGE_A), (-1.3, EDGE_A), col=GUIDE)
for e_ in (EDGE_A, EDGE_B):
    o.area([(-1, e_ - 3), (1, e_ - 3), (1, e_), (-1, e_)])
    o.wall(-1, e_, 1, e_, h=6)
o.label((1.5, EDGE_A - 1.5), 'Box A', 'lm', size=17, col=light); o.label((1.5, EDGE_B - 1.5), 'Box B', 'lm', size=17, col=light)
for xm, nm in PP: o.popper(xm, ROW_PP, '')
o.label((0, ROW_PP + 4.6), 'PP1  PP2  PP3', size=20, col=light)
draw_targets(o, names=False)
o.label((T2X - 1.0, ROW_T + 7.1), 'T1  T2', size=20, col=light); o.label((T3X + 1.0, ROW_T + 7.1), 'T3  T4', size=20, col=light)
# distances from the popper row: 20 ft to the target row, 35 ft to Box B, 45 ft to Box A
o.dashed((11.0, ROW_PP), (11.0, ROW_T)); o.arrow((11.0, ROW_T + 0.3), (11.0, ROW_PP - 0.3)); o.label((11.5, 35), '20 ft', 'lm')
o.arrow((-10.2, EDGE_B + 0.3), (-10.2, ROW_PP - 0.3)); o.label((-9.7, 17), '35 ft', 'lm')
o.arrow((-12.2, EDGE_A + 0.3), (-12.2, ROW_PP - 0.3)); o.label((-12.7, 12), '45 ft', 'rm')
d = o.d
d.text((14, o.H - 56), 'Barricades are 2 ft x 6 ft, boxes 2 ft x 3 ft; each barricade stands at its box\'s up-range edge.', font=F(14), fill=gray, anchor='lm')
d.text((14, o.H - 36), 'White targets are no-shoots. Poppers must fall to score.', font=F(14), fill=gray, anchor='lm')
d.text((14, o.H - 16), 'The poppers and the targets are enlarged below.', font=F(14), fill=gray, anchor='lm')

# ---------------- popper row, enlarged ----------------
p = Scene(370, 62, 800, 310, 'Popper row, enlarged', YO=44.2, zs=0.75)
for xm, nm in PP: p.popper(xm, ROW_PP, nm)
p.dashed((-1.5, ROW_PP), (-1.5, ROW_PP - 1.6)); p.dashed((0, ROW_PP), (0, ROW_PP - 1.6)); p.dashed((1.5, ROW_PP), (1.5, ROW_PP - 1.6))
p.arrow((-1.45, ROW_PP - 1.1), (-0.05, ROW_PP - 1.1)); p.label((-0.75, ROW_PP - 0.35), '18 in', size=20)
p.arrow((0.05, ROW_PP - 1.1), (1.45, ROW_PP - 1.1)); p.label((0.75, ROW_PP - 0.35), '18 in', size=20)
p.d.text((14, p.H - 16), 'PP2 stands on the centerline; spacing is center to center.', font=F(15), fill=gray, anchor='lm')

# ---------------- target rows, enlarged ----------------
e = Scene(420, 33, 470, 322, 'Targets, enlarged', YO=22.4, zs=1.0, tw=1.9)
e.dashed((-11.0, ROW_T), (11.0, ROW_T), col=GUIDE)
e.dashed((0, ROW_T + 1.0), (0, ROW_T - 4.0), col=(150, 160, 154, 170))
e.label((0.35, ROW_T - 3.6), 'centerline', 'lm', size=14, col=gray)
draw_targets(e)
for sx in (-1, 1):                                    # the inside stand leg of each pair, and the 5 ft out to it
    lx = sx * 5.0
    e.dashed((lx, ROW_T), (lx, ROW_T - 2.1)); c = e.U(lx, ROW_T); e.d.ellipse((c[0] - 6, c[1] - 6, c[0] + 6, c[1] + 6), fill=amber)
    e.arrow((lx - sx * 0.05, ROW_T - 1.7), (sx * 0.05, ROW_T - 1.7)); e.label((sx * 2.5, ROW_T - 1.05), '5 ft', size=20)
e.d.text((14, e.H - 36), 'Dots mark the inside stand leg of each pair; the 5 ft runs from the centerline to it.', font=F(15), fill=gray, anchor='lm')
e.d.text((14, e.H - 16), 'Each no-shoot is centered between its two targets, in front of them.', font=F(15), fill=gray, anchor='lm')
stack([o.img, p.img, e.img], 'assets/ui/uspsa-03-03-setup.png')
