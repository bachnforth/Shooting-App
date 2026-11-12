# CM 24-04 The Thrill of the Bill Drill. Built on scene.py: one whole-stage drawing at true height (open floor).
# Feet: x across the range with the centerline at 0, y downrange from the shooting area's front edge.
# Printed numbers kept as printed: shooting area 3 ft x 3 ft; the target row 21 ft downrange; targets 2 ft apart edge to edge;
# targets 5 ft to the top of the head.
# Interpretations (see QC_TRACKER.md): the 21 ft runs from the front of the shooting area to the targets' stand bases; T2 stands on the
# box's centerline (the brief's picture); target names T1-T3 left to right.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
HALF = 56.5 / 125 * 1.9                          # half the drawn plate width (tw=1.9)
LEG = 0.73
GUIDE = (150, 160, 154, 200)
ROW = 21
XS = [-(2 * HALF + 2), 0, 2 * HALF + 2]

o = Scene(720, 27, 380, 664, YO=-5, dep=0.65, zs=1.0, tw=1.9)
o.grid(-12, 12, -5, 24)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((-2.0, -1.5), 'Shooting area', 'rm', size=15, col=gray)
# guides first, so they pass behind the targets
o.dashed((-1.7, 0), (-6.4, 0), col=GUIDE); o.dashed((XS[0] - LEG - 0.2, ROW), (-6.4, ROW), col=GUIDE)
o.dashed((1.5, -3), (3.4, -3), col=GUIDE); o.dashed((1.7, 0), (3.4, 0), col=GUIDE)
for x, n in zip(XS, ('T1', 'T2', 'T3')):
    o.target(x, ROW, '')
    bx, by = o.U(x, ROW, 0); o.d.text((bx, by + 8), n, font=F(20), fill=light, anchor='mt')

def hdim(s, x0, x1, y, z, label, size=16):       # a spacing above the targets, with guides up from the plate edges
    for xx in (x0, x1):
        gx, gy0 = s.U(xx, y, 4.3); _, gy1 = s.U(xx, y, z + 0.3)
        for yy in range(int(gy1), int(gy0), 9): s.d.line((gx, yy, gx, min(yy + 5, gy0)), fill=GUIDE, width=2)
    (ax, ay), (bx, by) = s.U(x0, y, z), s.U(x1, y, z)
    s.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=3)
    s.head((ax + 1, ay), (bx, by), amber, 8); s.head((bx - 1, by), (ax, ay), amber, 8)
    s._segs.append(((ax, ay), (bx, by), 'arrow', s._tick()))
    s.d.text(((ax + bx) / 2, ay - 6), label, font=F(size), fill=amber, anchor='mb')

hdim(o, XS[0] + HALF, XS[1] - HALF, ROW, 5.7, '2 ft'); hdim(o, XS[1] + HALF, XS[2] - HALF, ROW, 5.7, '2 ft')
o.arrow((-6.0, 0.3), (-6.0, ROW - 0.3)); o.label((-6.4, 10.5), '21 ft', 'rm', size=19)
o.dashed((-1.5, -3), (-1.5, -4.6)); o.dashed((1.5, -3), (1.5, -4.6)); o.arrow((-1.42, -4.2), (1.42, -4.2), sz=8); o.label((0, -5.0), '3 ft', size=16)
o.arrow((3.0, -2.9), (3.0, -0.1), sz=8); o.label((3.4, -1.5), '3 ft', 'lm', size=16)
stack([o.img], 'assets/ui/uspsa-24-04-setup.png')
