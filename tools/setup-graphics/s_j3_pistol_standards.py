# J3 Tactical Pistol Standards. Built on scene.py: one whole-course drawing at true height, the AP Standards look.
# Feet: x across the range with the centerline at 0, y downrange from the 15-yard line.
# Printed numbers kept as printed: firing positions at 3, 5, 7 and 15 yd from the target; one USPSA target (A zone) and a 3x5 card.
# Interpretations (see QC_TRACKER.md): the 3x5 card is on the target's head (user, 2026-11-26), drawn 5 in wide and 3 in high at true
# size; the firing positions drawn as 6 ft lines centered on the centerline; no target height in the source, standard 5 ft art, no
# height written in the app.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/j3-pistol-standards-setup.png'
GUIDE = (150, 160, 154, 200)
ROW = 45                         # the target, 15 yd from the 15-yard line
LINES = {3: ROW - 9, 5: ROW - 15, 7: ROW - 21, 15: 0}

o = Scene(675, 29, 360, 628, YO=-3, dep=0.3, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-12, 12, -3, 46)
o.dashed((0, 0.6), (0, ROW - 0.6), col=(150, 160, 154, 170))
o.label((0.5, 12), 'centerline', 'lm', size=13, col=gray)
for y in LINES.values(): o.area([(-3, y - 0.3), (3, y - 0.3), (3, y + 0.3), (-3, y + 0.3)])
# 3 and 7 yd on the left, 5 and 15 yd on the right
AX = {3: -4.2, 7: -6.4, 5: 4.2, 15: 6.4}
o.dashed((-6.8, ROW), (-1.2, ROW), col=GUIDE); o.dashed((1.2, ROW), (6.8, ROW), col=GUIDE)
for d, y in LINES.items():
    sx = 1 if AX[d] > 0 else -1
    o.dashed((sx * 3.2, y), (AX[d] + sx * 0.4, y), col=GUIDE)
o.target(0, ROW, '')
# the 3x5 card on the head: 5 in wide, 3 in high, centered in the head box
cx, cy = o.U(0, ROW, 5.2 * (1 - 14 / 207)); w, h = 5 / 12 / 2 * o.S, 3 / 12 / 2 * o.S
o.d.rectangle((cx - w, cy - h, cx + w, cy + h), fill=(240, 240, 234), outline=(30, 34, 32), width=1)
for d, y in LINES.items():
    o.arrow((AX[d], y + 0.4), (AX[d], ROW - 0.4), w=3, sz=10)
    inside = d in (3, 5)
    o.label((AX[d] + (0.4 if (AX[d] < 0) == inside else -0.4), (y + ROW) / 2), f'{d} yd', 'lm' if (AX[d] < 0) == inside else 'rm', size=15)
o.d.text((14, o.H - 16), 'The 3x5 card is on the target\'s head.', font=F(14), fill=gray, anchor='lm')
stack([o.img], out)
