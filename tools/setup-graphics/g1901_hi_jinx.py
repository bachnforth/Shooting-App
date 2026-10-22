# CM 19-01 HI-Jinx. Built on scene.py: the whole stage, then the target row enlarged (front view).
# Feet: x across the range with the centerline at 0, y up-range from the shooting area's up-range (front) edge.
# Printed numbers kept as printed: shooting area 16 ft x 4 ft; target row 33 ft from the shooting area; wall 8 ft x 6 ft, 12 ft in front
# of the target row; target gaps 2, 2, 4, 2, 2 ft, edge to edge; targets 5 ft high at the top of the head; the no-shoots over T1 and T6
# even with the bottom of the letter "A".
# Interpretations (see QC_TRACKER.md): the wall is 8 ft wide and 6 ft tall, centred on the centerline; the 4 ft gap is centred on the
# centerline; the shooting area is centred on it and the 33 ft runs from its front edge; each no-shoot is centred on its target with its
# top 1.25 ft below the target's top, as on 18-05 and 18-08 (the bottom of the target's lettering).
# The no-shoots hang upside down, head box at the bottom (the brief's picture; user, 2026-10-22).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
HALF = 56.5 / 125 * 1.9
GUIDE = (150, 160, 154, 200)
ROW, WALL = 33, 21
t3 = -(2 + HALF); t2 = t3 - 2 * HALF - 2; t1 = t2 - 2 * HALF - 2
XS = [t1, t2, t3, -t3, -t2, -t1]
NAMES = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6']

def row(s, y, labels=True):
    for i, (x, n) in enumerate(zip(XS, NAMES)): s.target(x, y, n if labels else '', bar_low=i in (0, 5))   # crossbar below the no-shoot
    for x in (XS[0], XS[5]): s.ns_face(x, y, drop=1.25, inverted=True)

# ---------------- whole stage ----------------
o = Scene(735, 17, 352, 668, YO=-6, zs=1.0, tw=1.9)
o.grid(-12, 16, -6, 34)
o.area([(-8, -4), (8, -4), (8, 0), (-8, 0)])
o.label((0, -2), 'Shooting area', size=16, col=gray)
o.dashed((0, 0.2), (0, ROW - 0.4), col=(150, 160, 154, 170))
o.label((0.5, 10), 'centerline', 'lm', size=13, col=gray)
o.dashed((8.2, 0), (16.2, 0), col=GUIDE); o.dashed((4.2, WALL), (13.6, WALL), col=GUIDE); o.dashed((-XS[0] + HALF + 0.3, ROW), (16.2, ROW), col=GUIDE)
o.wall(-4, WALL, 4, WALL, h=6)
row(o, ROW)
o.arrow((15.8, 0.3), (15.8, ROW - 0.3)); o.label((16.2, ROW / 2), '33 ft', 'lm')
o.arrow((13.2, WALL + 0.3), (13.2, ROW - 0.3)); o.label((12.7, (WALL + ROW) / 2), "12 ft", "rm", size=18)
o.dashed((-8, -4), (-8, -5.6)); o.dashed((8, -4), (8, -5.6)); o.arrow((-7.9, -5.2), (7.9, -5.2)); o.label((0, -6.2), '16 ft', size=18)
o.dashed((-8.2, -4), (-10.4, -4)); o.dashed((-8.2, 0), (-10.4, 0)); o.arrow((-10.0, -3.8), (-10.0, -0.2), sz=8); o.label((-10.6, -2), '4 ft', 'rm', size=18)
o.d.text((14, o.H - 36), 'The wall is 8 ft wide and 6 ft tall.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'The targets are enlarged below.', font=F(14), fill=gray, anchor='lm')
# ---------------- target row, enlarged (front view) ----------------
e = Scene(300, 26, 330, 232, 'Targets, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)
e.d.line((*e.U(-12, 0, 0), *e.U(12, 0, 0)), fill=(120, 140, 132), width=2)
e.d.line((*e.U(0, 0, 0), *e.U(0, 0, 5.9)), fill=(150, 160, 154, 170), width=1)    # the centerline, up to the 4 ft arrow
row(e, 0, labels=False)
for x, n in zip(XS, NAMES):
    bx, by = e.U(x, 0, 0); e.d.text((bx, by + 8), n, font=F(20), fill=light, anchor='mt')
def hdim(x0, x1, z, label, gz0=4.4):
    for xx in (x0, x1):
        gx, gy0 = e.U(xx, 0, gz0); _, gy1 = e.U(xx, 0, z + 0.3)
        for yy in range(int(gy1), int(gy0), 9): e.d.line((gx, yy, gx, min(yy + 5, gy0)), fill=GUIDE, width=2)
    (ax, ay), (bx, by) = e.U(x0, 0, z), e.U(x1, 0, z)
    e.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=3)
    e.head((ax + 1, ay), (bx, by), amber, 8); e.head((bx - 1, by), (ax, ay), amber, 8)
    e.d.text(((ax + bx) / 2, ay - 8), label, font=F(16), fill=amber, anchor='mb')
for a, b, t in ((0, 1, '2 ft'), (1, 2, '2 ft'), (2, 3, '4 ft'), (3, 4, '2 ft'), (4, 5, '2 ft')):
    hdim(XS[a] + HALF, XS[b] - HALF, 5.5, t)
e.d.text((14, e.H - 16), 'Front view. Spacings are target edge to target edge.', font=F(14), fill=gray, anchor='lm')
stack([o.img, e.img], 'assets/ui/uspsa-19-01-setup.png')
