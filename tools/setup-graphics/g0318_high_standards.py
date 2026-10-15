# CM 03-18 High Standards. Built on scene.py: one whole-stage drawing at true height.
# Feet: x across the range with the centerline at 0, y up-range from the 15-yard fault line.
# Printed numbers kept as printed: fault lines 30 ft (10 yd) and 45 ft (15 yd) from the target row, 18 in between neighbouring targets.
# Interpretations (see QC_TRACKER.md): T2 is centered on the centerline; the 18 in is the gap between plate edges; the fault lines
# are centered on the centerline and drawn about 7 ft long (their length is not printed).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
P = 56.5 / 125 * 1.9            # half a plate's width in feet
STEP = 2 * P + 1.5              # centre to centre with 18 in between plate edges
GUIDE = (150, 160, 154, 200)
ROW, L10, L15 = 45, 15, 0       # target row; 10-yard line 30 ft in front of it; 15-yard line 45 ft in front of it
FAULT = 3.5                     # half length of each fault line as drawn

o = Scene(860, 18, 445, 820, YO=-3, zs=1.0, tw=1.9)
o.grid(-16, 12, -3, 48)
o.dashed((0, L15), (0, ROW + 1.0), col=(150, 160, 154, 170))
o.label((0.5, 30), 'centerline', 'lm', size=14, col=gray)
o.dashed((-9.0, ROW), (6.0, ROW), col=GUIDE)
for yy, name in ((L10, '10-yard fault line'), (L15, '15-yard fault line')):
    o.dashed((-9.0 if yy == L15 else -7.0, yy), (-FAULT, yy), col=GUIDE)
    o.d.line((*o.U(-FAULT, yy), *o.U(FAULT, yy)), fill=(222, 224, 218), width=5)
    o.label((FAULT + 0.6, yy), name, 'lm', size=16, col=light)
for i, nm in enumerate(('T1', 'T2', 'T3')): o.target((i - 1) * STEP, ROW, nm)
for sx in (-1, 1):              # 18 in between T1 and T2, and between T2 and T3
    l, r = (-STEP + P, -P) if sx < 0 else (P, STEP - P)
    o.dashed((l, ROW), (l, ROW - 2.6)); o.dashed((r, ROW), (r, ROW - 2.6))
    o.arrow((l + 0.04, ROW - 2.1), (r - 0.04, ROW - 2.1), sz=8); o.label(((l + r) / 2, ROW - 3.5), '18 in', size=17)
o.arrow((-7.0, L10 + 0.3), (-7.0, ROW - 0.3)); o.label((-6.5, 33), '30 ft', 'lm')
o.arrow((-9.0, L15 + 0.3), (-9.0, ROW - 0.3)); o.label((-9.5, 22), '45 ft', 'rm')
stack([o.img], 'assets/ui/uspsa-03-18-setup.png')
