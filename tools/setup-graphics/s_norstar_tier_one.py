# Norstar Tier 1 Challenge. Built on scene.py: one whole-course drawing at true height, the AP / J3 standards look.
# Feet: x across the range with the centerline at 0, y downrange from the 25 m line.
# Printed numbers kept as printed: firing positions at 3, 5, 7 and 25 m from the target; an A6 head card and an A4 body card.
# Interpretations (see QC_TRACKER.md): the cards are drawn on a USPSA target at true paper size (user, 2026-11-26, as J3's 3x5 card and
# P1T's 4x4 box): A6 (105 x 148 mm, portrait) centered on the head, A4 (210 x 297 mm, portrait) centered on the body just below the
# shoulder line; standard 5 ft art, no height written in the app; firing positions drawn as 6 ft lines.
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

# the USPSA target with the two cards on it at true paper size: A6 on the head, A4 on the body
o.target(0, ROW, '')
A4W, A4H, A6W, A6H = 210 / 304.8, 297 / 304.8, 105 / 304.8, 148 / 304.8
# measured on the target art (125 x 207 px crop, 5.2 ft tall): the head's light face runs from row 6 to row 28, so its center is row 17;
# the shoulder line is row 29
HEAD = 5.2 * (1 - 17 / 207)                   # A6 card centered on the head
A4T = 5.2 * (1 - 29 / 207) - 1 / 12           # A4 top one inch below the shoulder line
# the art's head and body faces sit slightly left of the art's middle (measured on the enlarged panel: 2 px and 1 px at 66 px/ft)
A6X, A4X = -2 / 66, -1 / 66


def card(w, zb, zt, cx=0):
    (l, b), (r, t) = o.U(cx - w / 2, ROW, zb), o.U(cx + w / 2, ROW, zt)
    o.d.rectangle((l, t, r, b), fill=(240, 240, 234), outline=(30, 34, 32), width=1)


card(A6W, HEAD - A6H / 2, HEAD + A6H / 2, A6X); card(A4W, A4T - A4H, A4T, A4X)

for d, y in LINES.items():
    o.arrow((AX[d], y + 0.4), (AX[d], ROW - 0.4), w=3, sz=10)
    inside = d == 3
    o.label((AX[d] + (0.4 if (AX[d] < 0) == inside else -0.4), (y + ROW) / 2), f'{d} m', 'lm' if (AX[d] < 0) == inside else 'rm', size=15)

# enlarged view of the target and its cards (at course scale the target is too small to show them cleanly)
e = Scene(430, 66, 330, 410, title='Target (enlarged)', YO=0, dep=0.0, zs=1.0, tw=1.9)
e.U = lambda x, y, z=0: (e.OX + x * e.S, e.OY - z * e.S)
e.target(0, 0, '', shadow=False)


def ecard(w, zb, zt, cx=0):
    (l, b), (r, t) = e.U(cx - w / 2, 0, zb), e.U(cx + w / 2, 0, zt)
    e.d.rectangle((round(l), round(t), round(r), round(b)), fill=(244, 244, 238), outline=(30, 34, 32), width=2)


ecard(A6W, HEAD - A6H / 2, HEAD + A6H / 2, A6X); ecard(A4W, A4T - A4H, A4T, A4X)
for z, name in ((HEAD, 'A6 card'), (A4T - A4H / 2, 'A4 card')):
    lx_, ly_ = e.U(1.25, 0, z); e.d.text((lx_, ly_), name, font=F(16), fill=light, anchor='lm')
stack([o.img, e.img], out)
