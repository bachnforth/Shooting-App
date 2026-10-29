# CM 20-01 Wish You Were Here. Built on scene.py: the whole stage, then the middle three targets enlarged (front view).
# Feet: x across the range with the centerline at 0, y up-range from the shooting area's front fault line.
# Printed numbers kept as printed: shooting area 20 ft x 4 ft; wall sections 8 ft; the front walls 4 ft in front of the shooting area, their
# outside ends in line with the area's sides; a 4 ft gap between the two downrange walls; target row 20 ft from the shooting area; T1 10 ft
# from T2 and T5 10 ft from T4; 1 ft between T2 and T3 and between T3 and T4; poppers 10 ft beyond the target row, each 11 ft from the
# centerline; targets 5 ft to the top; the no-shoot over T3 hangs upside down, its top 5 inches below T3's A-zone perforation.
# Interpretations (see QC_TRACKER.md): each side is an L of two 8 ft sections, the downrange section running from the front section's inside
# end (the brief's picture); walls drawn 6 ft tall (no height printed); the row is centred on the centerline with T3 on it; target spacings
# run stand leg to stand leg; the 11 ft runs to each popper's inside base edge; the start marks are two X marks on the rear fault line at the
# centre (the brief's picture); the 5 inches run from the top of the body A zone, as the brief's photo measures it.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
HALF = 56.5 / 125 * 1.9
LEG = 0.73
TAB = 0.082 * 4.0                                           # half width of a full popper's base
GUIDE = (150, 160, 154, 200)
ROW, PP = 20, 30
X3 = 0.0; X4 = X3 + 2 * LEG + 1; X5 = X4 + 2 * LEG + 10
XS = [-X5, -X4, X3, X4, X5]; NAMES = ['T1', 'T2', 'T3', 'T4', 'T5']
P = 11 + TAB
NS_DROP = (TOP_OF_A - 5) * 5.2 / 207 + 5 / 12              # top of the body A zone (art row 32; the plate's top is row 5) plus 5 inches

def row(s, y, labels=True, shadow=True):
    for x, n in zip(XS, NAMES): s.target(x, y, n if labels else '', shadow=shadow, dx=-6 if n == 'T2' else 0)   # T2's name kept clear of the centerline
    s.ns_face(X3, y, drop=NS_DROP, inverted=True)

# ---------------- whole stage ----------------
o = Scene(700, 16, 365, 610, YO=-6, zs=1.0, tw=1.9)
o.grid(-20, 20, -6, 32)
o.area([(-10, -4), (10, -4), (10, 0), (-10, 0)])
o.label((-5.4, -2), 'Shooting area', size=15, col=gray)
for mx in (-0.45, 0.45):                                    # the start marks
    cx, cy = o.U(mx, -3.55); o.d.line((cx - 5, cy - 5, cx + 5, cy + 5), fill=light, width=3); o.d.line((cx - 5, cy + 5, cx + 5, cy - 5), fill=light, width=3)
o.label((3.2, -2.9), 'start marks', size=12, col=gray)
o.dashed((0, 0.2), (0, 8.4), col=(150, 160, 154, 170)); o.dashed((0, 10.4), (0, PP - 0.3), col=(150, 160, 154, 170))   # broken around the 4 ft label
# guides first, so they pass behind targets and walls
o.dashed((-10.2, 0), (-18.4, 0), col=GUIDE); o.dashed((-X5 - LEG, ROW), (-18.4, ROW), col=GUIDE)
o.dashed((10.2, 0), (11.8, 0), col=GUIDE); o.dashed((10.2, 4), (11.8, 4), col=GUIDE)
o.dashed((X5 + LEG, ROW), (18.4, ROW), col=GUIDE); o.dashed((P + TAB + 0.5, PP), (18.4, PP), col=GUIDE)
for x in (-X5 + LEG, -X4 - LEG, X4 + LEG, X5 - LEG): o.dashed((x, ROW - 0.2), (x, 17.9), col=GUIDE)
for sx in (-1, 1): o.popper(sx * P, PP, '')
for sx, n in ((-1, 'P1'), (1, 'P2')):
    px_, py_ = o.U(sx * P, PP, 4.0); o.d.text((px_, py_ - 12), n, font=F(22), fill=light, anchor='mb')
row(o, ROW)
for sx in (-1, 1):
    o.wall(sx * 2, 4, sx * 2, 12, h=6, a=215)               # downrange sections, from the front sections' inside ends
    o.wall(sx * 2, 4, sx * 10, 4, h=6, a=215)               # front sections, outside ends in line with the area's sides
# dimensions
o.arrow((-18.0, 0.3), (-18.0, ROW - 0.3)); o.label((-17.5, 10), '20 ft', 'lm')
o.arrow((18.0, ROW + 0.3), (18.0, PP - 0.3)); o.label((18.4, 25), '10 ft', 'lm', size=18)
o.arrow((11.4, 0.3), (11.4, 3.7), sz=8); o.label((11.9, 2), '4 ft', 'lm', size=17)
o.arrow((-1.9, 8), (1.9, 8), sz=8); o.label((0.1, 9.4), '4 ft', size=16)
o.arrow((-X5 + LEG + 0.1, 18.3), (-X4 - LEG - 0.1, 18.3)); o.label((-8.2, 17.0), '10 ft', size=18)
o.arrow((X4 + LEG + 0.1, 18.3), (X5 - LEG - 0.1, 18.3)); o.label((8.2, 17.0), '10 ft', size=18)
o.arrow((-0.15, 29.5), (-10.9, 29.5)); o.label((-5.5, 31.0), '11 ft', size=18)
o.arrow((0.15, 29.5), (10.9, 29.5)); o.label((5.5, 31.0), '11 ft', size=18)
o.dashed((-10, -4), (-10, -6.0)); o.dashed((10, -4), (10, -6.0)); o.arrow((-9.9, -5.6), (9.9, -5.6)); o.label((4.6, -7.2), '20 ft', size=18)
o.dashed((10.2, -4), (12.4, -4)); o.arrow((12.0, -3.8), (12.0, -0.2), sz=8); o.label((12.5, -2), '4 ft', 'lm', size=18)
o.d.text((14, o.H - 16), 'Each wall section is 8 ft long.', font=F(14), fill=gray, anchor='lm')
# ---------------- T2 to T4, enlarged (front view) ----------------
e = Scene(330, 40, 330, 296, 'T2, T3 and T4, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)
e.d.line((*e.U(-4.6, 0, 0), *e.U(4.6, 0, 0)), fill=(120, 140, 132), width=2)
row(e, 0, labels=False, shadow=False)
for x, n in zip(XS[1:4], NAMES[1:4]):
    px, py = e.U(x, 0, 5.0); e.d.text((px, py - 12), n, font=F(22), fill=light, anchor='mb')
def hdim(x0, x1, z, label):
    (ax, ay), (bx, by) = e.U(x0, 0, z), e.U(x1, 0, z)
    e.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=3)
    e.head((ax + 1, ay), (bx, by), amber, 8); e.head((bx - 1, by), (ax, ay), amber, 8)
    e._segs.append(((ax, ay), (bx, by), 'arrow', e._tick()))
    e.d.text(((ax + bx) / 2, ay + 8), label, font=F(16), fill=amber, anchor='mt')
for a, b in ((-X4 + LEG, X3 - LEG), (X3 + LEG, X4 - LEG)): hdim(a, b, 0.9, '1 ft')
e.d.text((14, e.H - 16), 'Front view. Spacings are stand leg to stand leg.', font=F(14), fill=gray, anchor='lm')
stack([o.img, e.img], 'assets/ui/uspsa-20-01-setup.png')
