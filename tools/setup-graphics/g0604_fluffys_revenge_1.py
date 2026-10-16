# CM 06-04 Fluffy's Revenge 1. Built on scene.py: one whole-stage drawing at true height.
# Feet: x across the range with the centerline at 0, y up-range from the up-range edge of Box A (the 33 ft line).
# Printed numbers kept as printed: popper row 33 ft from Box A, target row 12 ft in front of it, poppers 4 ft either side of the
# centerline, the T1 and T3 groups 4 ft either side of it, T2 centered on it, Box A 3 ft x 3 ft.
# Each target has a no-shoot on each side whose C-zone scoring line lies on the target's (so each no-shoot's centre is two C-zone
# half widths from the target's). Interpretations (see QC_TRACKER.md): the poppers' 4 ft runs to the inside edge of each popper's
# base; the targets' 4 ft runs to the outer edge of the nearest no-shoot (T1's right one, T3's left one).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
PX = 1.9 / 125
P, C = 56.5 * PX, 41 * PX                  # half widths: plate, C zone
TAB = 0.082 * 4.0                          # half width of a popper's base (drawn 4 ft tall)
GUIDE = (150, 160, 154, 200)
ROW_PP, ROW_T, EDGE_A = 33, 21, 0
T1X = 4 + P + 2 * C                        # T1 / T3 centres: their inner no-shoot's outer edge 4 ft from the centerline
PPX = 4 + TAB                              # poppers: inside edge of the base 4 ft from the centerline

o = Scene(780, 20, 420, 730, YO=-4, zs=1.0, tw=1.9)
o.grid(-16, 16, -4, 36)
o.dashed((0, -3.0), (0, ROW_PP + 1.0), col=(150, 160, 154, 170))
o.label((0.55, 10), 'centerline', 'lm', size=14, col=gray)
o.dashed((-14.6, ROW_PP), (9.0, ROW_PP), col=GUIDE); o.dashed((-12.0, ROW_T), (11.0, ROW_T), col=GUIDE)
o.dashed((-14.6, EDGE_A), (-1.5, EDGE_A), col=GUIDE)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Box A', 'lm', size=17, col=light)
o.popper(-PPX, ROW_PP, 'PP1'); o.popper(PPX, ROW_PP, 'PP2')
for sx in (-1, 1):                         # 4 ft from the centerline to each popper's base
    e = sx * 4.0
    o.dashed((e, ROW_PP), (e, ROW_PP - 2.0))
    o.arrow((sx * 0.06, ROW_PP - 1.6), (e - sx * 0.06, ROW_PP - 1.6)); o.label((sx * 2.0, ROW_PP - 2.5), '4 ft', size=18)
for nm, cx in (('T1', -T1X), ('T2', 0.0), ('T3', T1X)):
    o.target(cx, ROW_T, nm, dx=0)
    o.ns_face(cx - 2 * C, ROW_T); o.ns_face(cx + 2 * C, ROW_T)
for sx in (-1, 1):                         # 4 ft from the centerline to the T1 / T3 group's nearest no-shoot edge
    e = sx * 4.0
    o.dashed((e, ROW_T), (e, ROW_T - 2.6))
    o.arrow((sx * 0.06, ROW_T - 2.2), (e - sx * 0.06, ROW_T - 2.2)); o.label((sx * 2.0, ROW_T - 3.1), '4 ft', size=18)
o.arrow((-12.0, ROW_T + 0.3), (-12.0, ROW_PP - 0.3)); o.label((-11.5, 27.5), '12 ft', 'lm')
o.arrow((-14.6, EDGE_A + 0.3), (-14.6, ROW_PP - 0.3)); o.label((-15.1, 11), '33 ft', 'rm')
o.d.text((14, o.H - 16), 'Box A is 3 ft x 3 ft.', font=F(14), fill=gray, anchor='lm')
stack([o.img], 'assets/ui/uspsa-06-04-setup.png')
