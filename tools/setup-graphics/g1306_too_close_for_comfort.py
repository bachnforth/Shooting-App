# CM 13-06 Too Close For Comfort. Built on scene.py: one whole-stage drawing at true height.
# Feet: x across the range with the centerline at 0, y up-range from the up-range edge of the shooting box.
# Printed numbers kept as printed: T1/T5 row 32 ft from the box, T2/T4 row 11 ft in front of it, T3 17 ft in front of it (so 21 ft and
# 15 ft from the box); T1 and T5 9 ft and T2 and T4 4 ft either side of the centerline; shooting box 3 ft x 3 ft.
# Interpretations (see QC_TRACKER.md): the 9 ft and 4 ft run to each target's inside stand leg; T3 stands on the centerline; T3's body is
# hard cover, leaving only its head (the brief draws the body black); the box is centered on the centerline; shoulders 5 ft (not printed).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
LEG = 0.73                       # centre of a stand leg from the target centre (art 1.9 ft wide)
GUIDE = (150, 160, 154, 200)
R1, R2, R3, EDGE = 32, 21, 15, 0

o = Scene(745, 15, 360, 680, YO=-4, zs=1.0, tw=1.9, dep=1.0)   # seen a little more from above, so the three rows stay apart
o.grid(-16, 16, -4, 40)
o.dashed((0, 0.2), (0, R1), col=(150, 160, 154, 170))          # ends at T1-T5's row (the 9 ft now runs below it)
o.label((0.5, 7), 'centerline', 'lm', size=14, col=gray)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Shooting box', 'lm', size=17, col=light)
o.dashed((-15.0, R1), (14.6, R1), col=GUIDE); o.dashed((-6.2, R2), (14.6, R2), col=GUIDE); o.dashed((-12.4, R3), (1.4, R3), col=GUIDE)
o.dashed((-15.0, EDGE), (-1.6, EDGE), col=GUIDE)
# mirrored stage (user, 2026-11-22): side distances on the left only. The 9 ft runs just in front of T1's row (below the target);
# the 4 ft runs just in front of T2's row, close enough to pass above T3's head
o.dashed((-9.0, R1 - 0.2), (-9.0, R1 - 2.4)); o.dashed((-4.0, R2 - 0.1), (-4.0, R2 - 0.9))
o.target(-(9 + LEG), R1, 'T1', dx=-34); o.target(9 + LEG, R1, 'T5', dx=34)
o.target(-(4 + LEG), R2, 'T2', dx=-34); o.target(4 + LEG, R2, 'T4', dx=34)
o.target(0, R3, '', cover='body')
bx, by = o.U(0, R3, 0); o.d.text((bx + 22, by - int(o.TH * 0.72)), 'T3', font=F(26), fill=light, anchor='lm')   # beside the plate, clear of the lines
o.arrow((-0.08, R1 - 2.0), (-8.92, R1 - 2.0)); o.label((-6.6, R1 - 2.0 - 1.1), '9 ft', size=18)
o.arrow((-0.08, R2 - 0.6), (-3.92, R2 - 0.6)); o.label((-2.0, R2 - 0.6 - 1.1), '4 ft', size=18)
o.arrow((14.2, R2 + 0.3), (14.2, R1 - 0.3)); o.label((14.6, (R1 + R2) / 2), '11 ft', 'lm')
o.arrow((-12.0, R3 + 0.3), (-12.0, R1 - 0.3)); o.label((-11.6, (R1 + R3) / 2), '17 ft', 'lm')
o.arrow((-14.6, EDGE + 0.3), (-14.6, R1 - 0.3)); o.label((-15.1, 9), '32 ft', 'rm')
o.d.text((14, o.H - 34), 'The shooting box is 3 ft x 3 ft.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'Target placement is mirrored across the centerline.', font=F(14), fill=gray, anchor='lm')
stack([o.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-13-06-setup.png')
