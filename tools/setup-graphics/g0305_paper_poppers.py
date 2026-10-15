# CM 03-05 Paper Poppers. Built on scene.py: whole stage (true height), then the popper row enlarged.
# Feet: x across the range with the centerline at 0, y up-range from the up-range edge of Box A (the 33 ft line).
# Printed numbers kept as printed: popper row 33 ft from Box A, T1/T2 12 ft in front of the popper row and 8 ft 3 in either side
# of the centerline, 18 in between neighbouring poppers, Box A 3 ft x 3 ft.
# Interpretations (see QC_TRACKER.md): the 18 in is the gap between neighbouring popper bases (the brief's arrows point in from
# outside); the centerline runs through the middle of the PP3-PP4 gap; the 8 ft 3 in runs to each target's inside stand leg;
# Box A is centered on the centerline.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
LEG = 0.73                      # centre of a stand leg from the target centre when the art is drawn 1.9 ft wide
TAB = 0.082 * 4.0               # half width of a popper's foot tab in feet (drawn 4 ft tall at true height)
GAP = 1.5                       # 18 in between neighbouring popper bases
STEP = GAP + 2 * TAB
PPX = [(i - 2.5) * STEP for i in range(6)]
GUIDE = (150, 160, 154, 200)
ROW_PP, ROW_T, EDGE_A = 33, 21, 0
TX = 8.25 + LEG                 # T1 / T2 centres: inside legs 8 ft 3 in from the centerline

# ---------------- whole stage ----------------
o = Scene(770, 20, 420, 720, YO=-4, zs=1.0, tw=1.9)
o.grid(-16, 16, -4, 36)
o.dashed((0, -3.0), (0, 34.5), col=(150, 160, 154, 170))
o.label((0.55, 12), 'centerline', 'lm', size=14, col=gray)
o.dashed((-14.6, ROW_PP), (8.0, ROW_PP), col=GUIDE); o.dashed((-10.8, ROW_T), (11.0, ROW_T), col=GUIDE)
o.dashed((-14.6, EDGE_A), (-1.5, EDGE_A), col=GUIDE)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Box A', 'lm', size=17, col=light)
for x in PPX: o.popper(x, ROW_PP, '')
o.label((0, ROW_PP + 6.4), 'PP1 to PP6', size=20, col=light)
o.target(-TX, ROW_T, 'T1'); o.target(TX, ROW_T, 'T2')
for sx in (-1, 1):              # 8 ft 3 in from the centerline out to each target's inside leg
    lx = sx * 8.25
    o.dashed((lx, ROW_T), (lx, ROW_T - 3.0))
    o.arrow((lx - sx * 0.08, ROW_T - 2.6), (sx * 0.08, ROW_T - 2.6)); o.label((sx * 4.1, ROW_T - 4.1), '8 ft 3 in', size=18)
o.arrow((-10.8, ROW_T + 0.3), (-10.8, ROW_PP - 0.3)); o.label((-11.3, 27), '12 ft', 'rm')
o.arrow((-14.6, EDGE_A + 0.3), (-14.6, ROW_PP - 0.3)); o.label((-15.1, 12), '33 ft', 'rm')
o.d.text((14, o.H - 16), 'Box A is 3 ft x 3 ft.', font=F(14), fill=gray, anchor='lm')

# ---------------- popper row, enlarged ----------------
p = Scene(430, 44, 577, 330, 'Popper row, enlarged', YO=32.0, zs=1.0)
p.dashed((-7.2, ROW_PP), (7.2, ROW_PP), col=GUIDE)
for i, x in enumerate(PPX): p.popper(x, ROW_PP, f'PP{i + 1}')
for a, b in zip(PPX, PPX[1:]):  # the 18 in gap between neighbouring bases
    l, r = a + TAB, b - TAB
    p.dashed((l, ROW_PP), (l, ROW_PP - 2.1)); p.dashed((r, ROW_PP), (r, ROW_PP - 2.1))
    p.arrow((l + 0.05, ROW_PP - 1.6), (r - 0.05, ROW_PP - 1.6), sz=9); p.label(((l + r) / 2, ROW_PP - 2.5), '18 in', size=17)
p.d.text((14, p.H - 16), 'The centerline runs through the middle of the PP3 to PP4 gap.', font=F(15), fill=gray, anchor='lm')
stack([o.img, p.img], 'assets/ui/uspsa-03-05-setup.png')
