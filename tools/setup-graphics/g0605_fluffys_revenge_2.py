# CM 06-05 Fluffy's Revenge 2. Built on scene.py: one whole-stage drawing at true height.
# Feet: x across the range with the centerline at 0, y up-range from the up-range edge of Box A (the 33 ft line).
# Printed numbers kept as printed: mini-popper row 33 ft from Box A, target row 12 ft in front of it, mini-poppers 7.5 ft either side
# of the centerline, T2 centered on it, Box A 3 ft x 3 ft; Classic targets 5 ft high at the top and set edge to edge.
# Interpretations (see QC_TRACKER.md): the row is T1, no-shoot, T2, no-shoot, T3 (the brief's picture), each on its own stand;
# the 7.5 ft runs to the inside edge of each mini-popper's base.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
W = 113 * 1.9 / 125                        # a Classic plate's width in feet (drawn as wide as the metric plate; both are 18 in)
TAB = 0.082 * 4.0 * 0.675                  # half width of a mini-popper's base
GUIDE = (150, 160, 154, 200)
ROW_PP, ROW_T, EDGE_A = 33, 21, 0
PPX = 7.5 + TAB

o = Scene(780, 20, 420, 730, YO=-4, zs=1.0, tw=1.9)
o.grid(-16, 16, -4, 36)
o.dashed((0, -3.0), (0, ROW_PP + 1.0), col=(150, 160, 154, 170))
o.label((0.55, 10), 'centerline', 'lm', size=14, col=gray)
o.dashed((-14.6, ROW_PP), (10.5, ROW_PP), col=GUIDE); o.dashed((-12.0, ROW_T), (9.0, ROW_T), col=GUIDE)
o.dashed((-14.6, EDGE_A), (-1.5, EDGE_A), col=GUIDE)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Box A', 'lm', size=17, col=light)
o.popper(-PPX, ROW_PP, 'USP1', mini=True); o.popper(PPX, ROW_PP, 'USP2', mini=True)
for sx in (-1, 1):                         # 7.5 ft from the centerline to each mini-popper's base
    e = sx * 7.5
    o.dashed((e, ROW_PP), (e, ROW_PP - 2.0))
    o.arrow((sx * 0.06, ROW_PP - 1.6), (e - sx * 0.06, ROW_PP - 1.6)); o.label((sx * 3.75, ROW_PP - 2.5), '7.5 ft', size=18)
for nm, k in (('T1', -2), ('', -1), ('T2', 0), ('', 1), ('T3', 2)):
    o.classic(k * W, ROW_T, nm, white=(nm == ''))
o.arrow((-12.0, ROW_T + 0.3), (-12.0, ROW_PP - 0.3)); o.label((-11.5, 27.5), '12 ft', 'lm')
o.arrow((-14.6, EDGE_A + 0.3), (-14.6, ROW_PP - 0.3)); o.label((-15.1, 11), '33 ft', 'rm')
o.d.text((14, o.H - 16), 'Box A is 3 ft x 3 ft.', font=F(14), fill=gray, anchor='lm')
stack([o.img], 'assets/ui/uspsa-06-05-setup.png')
