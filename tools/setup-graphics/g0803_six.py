# CM 08-03 Six. Built on scene.py: one whole-stage drawing at true height.
# Feet: x across the range with the centerline at 0, y up-range from the up-range edge of Box A.
# Printed numbers kept as printed: PP1 row 36 ft from Box A, USP1 6 ft in front of it, T1 21 ft and T2 15 ft in front of it
# (so 15 ft and 21 ft from Box A), T1 and T2 6 ft either side of the centerline, Box A 3 ft x 3 ft; shoulders 5 ft.
# Interpretations (see QC_TRACKER.md): the 6 ft runs to each target's inside stand leg; PP1 and USP1 stand on the centerline;
# T1's hard cover is left of its A zone (stopping at the head box's left edge), T2's the mirror image, traced from the brief's picture.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
LEG = 0.73                       # centre of a stand leg from the target centre (art 1.9 ft wide)
GUIDE = (150, 160, 154, 200)
ROW_PP, ROW_USP, ROW_T2, ROW_T1, EDGE_A = 36, 30, 21, 15, 0
TX = 6 + LEG                     # T1 / T2 centres: inside legs 6 ft from the centerline

o = Scene(860, 20, 400, 790, YO=-4, zs=1.0, tw=1.9)
o.grid(-14, 14, -4, 38)
o.dashed((0, 0.2), (0, ROW_PP - 0.4), col=(150, 160, 154, 170))
o.label((0.55, 7), 'centerline', 'lm', size=14, col=gray)
o.dashed((-13.0, ROW_PP), (11.0, ROW_PP), col=GUIDE); o.dashed((-2.0, ROW_USP), (4.6, ROW_USP), col=GUIDE)
o.dashed((-10.6, ROW_T1), (0.8, ROW_T1), col=GUIDE); o.dashed((-0.8, ROW_T2), (11.0, ROW_T2), col=GUIDE)
o.dashed((-13.0, EDGE_A), (-1.5, EDGE_A), col=GUIDE)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Box A', 'lm', size=17, col=light)
o.popper(0, ROW_PP, 'PP1')
o.popper(0, ROW_USP, '', mini=True); o.label((-0.7, ROW_USP + 1.4), 'USP1', 'rm', size=22, col=light)   # left of the mini-popper, clear of the centerline
o.target(TX, ROW_T2, 'T2', cover='rside')
o.target(-TX, ROW_T1, 'T1', cover='left')
for sx, row in ((-1, ROW_T1), (1, ROW_T2)):     # 6 ft from the centerline out to each target's inside leg
    lx = sx * 6.0
    o.dashed((lx, row), (lx, row - 2.4))
    o.arrow((sx * 0.08, row - 2.0), (lx - sx * 0.08, row - 2.0)); o.label((sx * 3.0, row - 2.9), '6 ft', size=18)
o.arrow((4.2, ROW_USP + 0.3), (4.2, ROW_PP - 0.3)); o.label((4.7, 33), '6 ft', 'lm')
o.arrow((10.6, ROW_T2 + 0.3), (10.6, ROW_PP - 0.3)); o.label((11.1, 28.5), '15 ft', 'lm')
o.arrow((-10.2, ROW_T1 + 0.3), (-10.2, ROW_PP - 0.3)); o.label((-9.7, 25.5), '21 ft', 'lm')
o.arrow((-12.6, EDGE_A + 0.3), (-12.6, ROW_PP - 0.3)); o.label((-13.1, 10), '36 ft', 'rm')
o.d.text((14, o.H - 16), 'Box A is 3 ft x 3 ft.', font=F(14), fill=gray, anchor='lm')
stack([o.img], 'assets/ui/uspsa-08-03-setup.png')
