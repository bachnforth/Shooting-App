# Norstar Tier 1 Challenge. Built on scene.py: one whole-course drawing at true height, the AP / J3 standards look.
# Feet: x across the range with the centerline at 0, y downrange from the 25 m line.
# Printed numbers kept as printed: firing positions at 3, 5, 7 and 25 m from the target; an A6 head card and an A4 body card.
# Interpretations (see QC_TRACKER.md): the source shows the A6 head card above the A4 body card and gives no arrangement, so they are
# drawn stacked at true paper size (A4 210 x 297 mm portrait, A6 105 x 148 mm) on a plain two-leg stand; no height is given, so the
# cards are drawn about as high as a USPSA target and no height is written in the app; firing positions drawn as 6 ft lines.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/norstar-tier-one-setup.png'
GUIDE = (150, 160, 154, 200)
M = 3.28084
ROW = 25 * M                                  # the cards, 25 m from the 25 m line
LINES = {3: ROW - 3 * M, 5: ROW - 5 * M, 7: ROW - 7 * M, 25: 0}

o = Scene(880, 21, 360, 830, YO=-3, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-12, 12, -3, 84)
o.dashed((0, 0.6), (0, ROW - 0.6), col=(150, 160, 154, 170))
o.label((0.5, 40), 'centerline', 'lm', size=13, col=gray)
for y in LINES.values(): o.area([(-3, y - 0.3), (3, y - 0.3), (3, y + 0.3), (-3, y + 0.3)])
AX = {3: -3.6, 7: -5.8, 5: 3.6, 25: 5.8}
o.dashed((-6.2, ROW), (-0.9, ROW), col=GUIDE); o.dashed((0.9, ROW), (6.2, ROW), col=GUIDE)
for d, y in LINES.items():
    sx = 1 if AX[d] > 0 else -1
    o.dashed((sx * 3.2, y), (AX[d] + sx * 0.4, y), col=GUIDE)

# the stand and the two cards
o.shadow_target(0, ROW)
A4W, A4H, A6W, A6H, GAP = 210 / 304.8, 297 / 304.8, 105 / 304.8, 148 / 304.8, 0.12
TOP = 5.2; A6B = TOP - A6H; A4T = A6B - GAP; A4B = A4T - A4H
for lx in (-0.3, 0.3):                            # two thin legs up to the body card
    (x0, y0), (x1, y1) = o.U(lx, ROW, 0), o.U(lx, ROW, A4B + 0.1)
    o.d.line((x0, y0, x1, y1), fill=(118, 120, 114), width=3)
(x0, y0), (x1, y1) = o.U(-0.3, ROW, A4B - 0.8), o.U(0.3, ROW, A4B - 0.8)
o.d.line((x0, y0, x1, y1), fill=(118, 120, 114), width=3)


def card(w, zb, zt):
    (l, b), (r, t) = o.U(-w / 2, ROW, zb), o.U(w / 2, ROW, zt)
    o.d.rectangle((l, t, r, b), fill=(150, 152, 146), outline=(232, 234, 228), width=2)


card(A4W, A4B, A4T); card(A6W, A6B, TOP)

for d, y in LINES.items():
    o.arrow((AX[d], y + 0.4), (AX[d], ROW - 0.4), w=3, sz=10)
    inside = d == 3
    o.label((AX[d] + (0.4 if (AX[d] < 0) == inside else -0.4), (y + ROW) / 2), f'{d} m', 'lm' if (AX[d] < 0) == inside else 'rm', size=15)

# enlarged view of the two cards (they are too small to read on the whole-course drawing)
e = Scene(300, 80, 330, 290, title='Cards (enlarged)', YO=0, dep=0.0, zs=1.0, tw=1.9)
e.U = lambda x, y, z=0: (e.OX + x * e.S, e.OY - (z - A4B + 0.45) * e.S)
for lx in (-0.3, 0.3):
    (x0, y0), (x1, y1) = e.U(lx, 0, A4B - 0.45), e.U(lx, 0, A4B + 0.1)
    e.d.line((x0, y0, x1, y1), fill=(118, 120, 114), width=6)
for w, zb, zt, name in ((A4W, A4B, A4T, 'A4 body'), (A6W, A6B, TOP, 'A6 head')):
    (l, b), (r, t) = e.U(-w / 2, 0, zb), e.U(w / 2, 0, zt)
    e.d.rectangle((l, t, r, b), fill=(150, 152, 146), outline=(232, 234, 228), width=3)
    lx_, ly_ = e.U(A4W / 2 + 0.3, 0, (zb + zt) / 2); e.d.text((lx_, ly_), name, font=F(17), fill=light, anchor='lm')
stack([o.img, e.img], out)
