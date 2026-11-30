# Candle Challenge. Built on scene.py and copied from s_norstar_tier_one.py (the closest approved standard: metric distances, paper-size
# scoring zones on one target).
# Feet: x across the range with the centerline at 0, y downrange from the 25 m line.
# Printed numbers kept as printed: firing positions at 3, 5, 7, 15 and 25 m from the target (5 m is used only by string 7); A6 on the
# head, A4 on the body with A5 inside it.
# Interpretations (see QC_TRACKER.md): the sheets are drawn on a USPSA target at true paper size, as Norstar (A6 105 x 148 mm centered on
# the head, A4 210 x 297 mm with its top one inch below the shoulder line); A5 (148 x 210 mm) centered on the A4 (user, 2026-11-30);
# firing positions drawn as 6 ft lines; standard 5 ft art, no height written in the app.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/candle-challenge-setup.png'
GUIDE = (150, 160, 154, 200)
M = 3.28084
ROW = 25 * M                                  # the target, 25 m from the 25 m line
LINES = {3: ROW - 3 * M, 5: ROW - 5 * M, 7: ROW - 7 * M, 15: ROW - 15 * M, 25: 0}

o = Scene(880, 21, 360, 830, YO=-3, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-12, 12, -3, 84)
o.dashed((0, 0.6), (0, ROW - 0.6), col=(150, 160, 154, 170))
o.label((0.5, 40), 'centerline', 'lm', size=13, col=gray)
for y in LINES.values(): o.area([(-3, y - 0.3), (3, y - 0.3), (3, y + 0.3), (-3, y + 0.3)])
# arrow columns: 3, 7 and 15 m on the left, 5 and 25 m on the right (inner columns for the short distances)
AX = {3: -3.6, 7: -5.8, 15: -8.0, 5: 3.6, 25: 5.8}
o.dashed((-8.4, ROW), (-0.9, ROW), col=GUIDE); o.dashed((0.9, ROW), (6.2, ROW), col=GUIDE)
for d, y in LINES.items():
    sx = 1 if AX[d] > 0 else -1
    o.dashed((sx * 3.2, y), (AX[d] + sx * 0.4, y), col=GUIDE)

o.target(0, ROW, '')
A4W, A4H = 210 / 304.8, 297 / 304.8
A5W, A5H = 148 / 304.8, 210 / 304.8
A6W, A6H = 105 / 304.8, 148 / 304.8
# measured on the target art (125 x 207 px crop, 5.2 ft tall), as Norstar: head center row 17, shoulder line row 29
HEAD = 5.2 * (1 - 17 / 207)                   # A6 centered on the head
A4T = 5.2 * (1 - 29 / 207) - 1 / 12           # A4 top one inch below the shoulder line
A4C = A4T - A4H / 2                           # A5 centered on the A4
A6X, A4X = -2 / 66, -1 / 66


def card(sc, y, w, zb, zt, cx=0, width=1):
    (l, b), (r, t) = sc.U(cx - w / 2, y, zb), sc.U(cx + w / 2, y, zt)
    sc.d.rectangle((round(l), round(t), round(r), round(b)), fill=(240, 240, 234), outline=(30, 34, 32), width=width)


def cards(sc, y, width=1):
    card(sc, y, A6W, HEAD - A6H / 2, HEAD + A6H / 2, A6X, width)
    card(sc, y, A4W, A4T - A4H, A4T, A4X, width)
    card(sc, y, A5W, A4C - A5H / 2, A4C + A5H / 2, A4X, width)


cards(o, ROW)

for d, y in LINES.items():
    o.arrow((AX[d], y + 0.4), (AX[d], ROW - 0.4), w=3, sz=10)
    inside = d in (3, 5)
    o.label((AX[d] + (0.4 if (AX[d] < 0) == inside else -0.4), (y + ROW) / 2), f'{d} m', 'lm' if (AX[d] < 0) == inside else 'rm', size=15)

# enlarged view of the target and its sheets (at course scale the target is too small to show them cleanly)
e = Scene(430, 66, 330, 410, title='Target (enlarged)', YO=0, dep=0.0, zs=1.0, tw=1.9)
e.U = lambda x, y, z=0: (e.OX + x * e.S, e.OY - z * e.S)
e.target(0, 0, '', shadow=False)
cards(e, 0, width=2)
# labels to the right, each with a short leader ending on its own sheet's right edge
for z, edge, name in ((HEAD, A6X + A6W / 2, 'A6'), (A4T - 0.07, A4X + A4W / 2, 'A4'), (A4C, A4X + A5W / 2, 'A5')):
    x0, y0 = e.U(edge, 0, z); x1, _ = e.U(1.15, 0, z)
    e.d.line((x0, y0, x1, y0), fill=(200, 206, 200), width=2)
    e.d.ellipse((x0 - 3, y0 - 3, x0 + 3, y0 + 3), fill=(200, 206, 200))
    e.d.text((x1 + 6, y0), name, font=F(16), fill=light, anchor='lm')
stack([o.img, e.img], out)
