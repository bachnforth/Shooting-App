# CM 03-03 Take 'em Down. Built on scene.py: whole stage (drawn at true height), then the popper row enlarged.
# Feet: x across the range with the centerline at 0, y up-range from the up-range edge of Box A (the 45 ft line).
# Printed numbers kept as printed: poppers 18 in apart, T row 20 ft from the popper row, Box B 35 ft and Box A 45 ft from it,
# 5 ft from the centerline to the inside of each target pair, barricades 2 ft x 6 ft, boxes 2 ft x 3 ft.
# Interpretations (see QC_TRACKER.md): barricade is 2 ft wide and stands on each box's front (downrange) edge, centered on the centerline;
# boxes are centered on the centerline; the 5 ft runs to the inside stand leg; T1/T2 (and T3/T4) are 24 in apart with the no-shoot
# centered between them, stapled over both (no stand of its own).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
LEG = 0.73          # centre of a stand leg from the target centre when the art is drawn 1.9 ft wide
GUIDE = (150, 160, 154, 200)
PP = [(-1.5, 'PP1'), (0.0, 'PP2'), (1.5, 'PP3')]
T2X, T3X = -5 - LEG, 5 + LEG           # inner stand legs 5 ft from the centerline
PAIRS = [(('T1', T2X - 2.0), ('T2', T2X)), (('T3', T3X), ('T4', T3X + 2.0))]
ROW_PP, ROW_T, EDGE_B, EDGE_A = 45, 25, 10, 0

# ---------------- whole stage ----------------
o = Scene(830, 16.5, 435, 770, YO=-4, zs=1.0, tw=1.9)
o.grid(-16, 16, -4, 48)
o.dashed((0, -3.0), (0, ROW_T - 5.2), col=(150, 160, 154, 170)); o.dashed((0, ROW_T - 3.6), (0, 46.5), col=(150, 160, 154, 170))   # broken around the 10 ft label
o.label((0.55, 32.5), 'centerline', 'lm', size=14, col=gray)
for yy, x0, x1 in ((ROW_PP, -13.0, 11.6), (ROW_T, -10.2, 11.6)): o.dashed((x0, yy), (x1, yy), col=GUIDE)
o.dashed((-10.2, EDGE_B), (-1.3, EDGE_B), col=GUIDE); o.dashed((-12.2, EDGE_A), (-1.3, EDGE_A), col=GUIDE)
for e_ in (EDGE_B, EDGE_A):                            # far box first; barricades see-through so the box behind stays visible
    o.area([(-1, e_ - 3), (1, e_ - 3), (1, e_), (-1, e_)])
    o.wall(-1, e_, 1, e_, h=6, a=90, shadow=False)
o.poly([(-1, EDGE_B - 3), (1, EDGE_B - 3), (1, EDGE_B), (-1, EDGE_B)], outline=(205, 207, 200))   # Box B's outline stays visible through barricade A
o.label((1.5, EDGE_A - 1.5), 'Box A', 'lm', size=17, col=light); o.label((1.5, EDGE_B - 1.5), 'Box B', 'lm', size=17, col=light)
for xm, nm in PP: o.popper(xm, ROW_PP, '')
o.label((0, ROW_PP + 6.6), 'PP1  PP2  PP3', size=20, col=light)
for (n1, x1), (n2, x2) in PAIRS:
    o.target(x1, ROW_T, n1, dx=-7); o.target(x2, ROW_T, n2, dx=7)
    o.ns_face((x1 + x2) / 2, ROW_T)
# mirrored stage (user, 2026-11-22, the 99-10 rule; 2026-11-24 as on 24-06): one 10 ft between the pairs' inside stand legs in place of
# the two printed 5 ft (centerline to each inside leg); the mirror caption says it is centred
for sx in (-1, 1): o.dashed((sx * 5.0, ROW_T), (sx * 5.0, ROW_T - 3.2))
o.arrow((-4.92, ROW_T - 2.8), (4.92, ROW_T - 2.8)); o.label((0, ROW_T - 4.4), '10 ft', size=18)
# distances from the popper row: 20 ft to the target row, 35 ft to Box B, 45 ft to Box A
o.dashed((11.0, ROW_PP), (11.0, ROW_T)); o.arrow((11.0, ROW_T + 0.3), (11.0, ROW_PP - 0.3)); o.label((11.5, 35), '20 ft', 'lm')
o.arrow((-10.2, EDGE_B + 0.3), (-10.2, ROW_PP - 0.3)); o.label((-9.7, 17), '35 ft', 'lm')
o.arrow((-12.2, EDGE_A + 0.3), (-12.2, ROW_PP - 0.3)); o.label((-12.7, 12), '45 ft', 'rm')
d = o.d
d.text((14, o.H - 36), 'Target placement is mirrored across the centerline.', font=F(14), fill=gray, anchor='lm')
d.text((14, o.H - 16), "Boxes A and B are 2 ft x 3 ft. Each 2 ft x 6 ft barricade stands at its box's front edge.", font=F(14), fill=gray, anchor='lm')

# ---------------- popper row, enlarged ----------------
p = Scene(420, 62, 800, 310, 'Popper row, enlarged', YO=44.2, zs=0.75)
for xm, nm in PP: p.popper(xm, ROW_PP, nm)
for gx in (-1.5, 0, 1.5): p.dashed((gx, ROW_PP - 0.9), (gx, ROW_PP - 2.0))
p.arrow((-1.45, ROW_PP - 1.6), (-0.05, ROW_PP - 1.6)); p.label((-0.75, ROW_PP - 2.3), '18 in', size=20)
p.arrow((0.05, ROW_PP - 1.6), (1.45, ROW_PP - 1.6)); p.label((0.75, ROW_PP - 2.3), '18 in', size=20)
p.d.text((14, p.H - 16), 'PP2 stands on the centerline; spacing is center to center.', font=F(15), fill=gray, anchor='lm')
stack([o.img, p.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-03-03-setup.png')
