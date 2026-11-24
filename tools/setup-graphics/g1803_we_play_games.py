# CM 18-03 We Play Games. Built on scene.py: the whole stage, then the target row enlarged (front view).
# Feet: x across the range with the centerline at 0, y up-range from Box A's up-range edge.
# Printed numbers kept as printed: target row 27 ft from Box A's up-range edge; Box B's and Box C's up-range edges 6 ft and 12 ft up-range of
# that line; Box A's right edge 4.5 ft left of the centerline and Box C's left edge 4.5 ft right of it; boxes 3 ft x 3 ft; Classic targets
# 5 ft high at the top; the outer pairs 4 in apart, 4 ft from the centre pair, the centre pair 2 ft apart with the centerline 1 ft from each.
# Interpretations (see QC_TRACKER.md): all target spacings are target edge to target edge; Box B is centered on the centerline.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
W = 113 * 1.9 / 125                          # a Classic plate's width in feet (as drawn; the app draws it as wide as the metric plate)
GUIDE = (150, 160, 154, 200)
ROW = 27
C1 = 1 + W / 2                               # centre pair: inner edges 1 ft either side of the centerline
C2 = 1 + W + 4 + W / 2                       # outer pairs: inner target 4 ft out from the centre pair
C3 = C2 + W + 1 / 3                          # outer target 4 in beyond it
XS = [-C3, -C2, -C1, C1, C2, C3]
BOXES = {'A': (-7.5, -4.5, -3, 0), 'B': (-1.5, 1.5, 3, 6), 'C': (4.5, 7.5, 9, 12)}

# ---------------- whole stage ----------------
o = Scene(690, 18, 335, 620, YO=-6, zs=1.0, tw=1.9)
o.grid(-14, 14, -6, 28)
o.dashed((0, -4.2), (0, ROW - 0.4), col=(150, 160, 154, 170))   # stops above the 9 ft label
o.label((0.45, 18), 'centerline', 'lm', size=14, col=gray)
for nm, (x0, x1, y0, y1) in BOXES.items():
    o.area([(x0, y0), (x1, y0), (x1, y1), (x0, y1)]); o.label(((x0 + x1) / 2 + (0.8 if nm == 'B' else 0), (y0 + y1) / 2), nm, size=20, col=light)   # B's label beside the centerline
o.dashed((-12.4, ROW), (12.4, ROW), col=GUIDE); o.dashed((-12.4, 0), (-7.7, 0), col=GUIDE); o.dashed((-4.3, 0), (10.6, 0), col=GUIDE)
o.dashed((1.7, 6), (9.0, 6), col=GUIDE); o.dashed((7.7, 12), (10.6, 12), col=GUIDE)
for x in XS: o.classic(x, ROW, '')
o.arrow((-12.0, 0.3), (-12.0, ROW - 0.3)); o.label((-12.5, ROW / 2), '27 ft', 'rm')
o.arrow((8.6, 0.2), (8.6, 5.8)); o.label((8.2, 3.0), '6 ft', 'rm', size=18)
o.arrow((10.2, 0.2), (10.2, 11.8)); o.label((10.6, 6.0), '12 ft', 'lm', size=18)
o.dashed((-4.5, -3), (-4.5, -5.0)); o.dashed((4.5, 9), (4.5, -5.0))
# one 9 ft from Box A's right edge to Box C's left edge in place of the two printed 4.5 ft from the centerline (user, 2026-11-24, as on
# 24-06 and 03-03); the caption says the gap is centred
o.arrow((-4.42, -4.6), (4.42, -4.6)); o.label((0, -5.4), '9 ft', size=18)
o.d.text((14, o.H - 36), 'Boxes A and C sit the same distance either side of the centerline.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'Boxes A, B and C are 3 ft x 3 ft. Targets are IPSC Classic targets.', font=F(14), fill=gray, anchor='lm')
# ---------------- target row, enlarged (front view) ----------------
e = Scene(330, 27, 330, 270, 'Target row, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)
e.d.line((*e.U(-11.6, 0, 0), *e.U(11.6, 0, 0)), fill=(120, 140, 132), width=2)
e.d.line((*e.U(0, 0, 0), *e.U(0, 0, 5.95)), fill=(150, 160, 154, 170), width=1)   # the centerline, up to the 1 ft arrows
for x in XS: e.classic(x, 0, '')
def hdim(x0, x1, z, label, gz0=3.9, side=None):
    for xx in (x0, x1):
        gx, gy0 = e.U(xx, 0, gz0); _, gy1 = e.U(xx, 0, z + 0.35)
        for yy in range(int(gy1), int(gy0), 9): e.d.line((gx, yy, gx, min(yy + 5, gy0)), fill=GUIDE, width=2)
    (ax, ay), (bx, by) = e.U(x0, 0, z), e.U(x1, 0, z)
    e.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=3); sz = 6 if abs(bx - ax) < 20 else 9
    e.head((ax + 1, ay), (bx, by), amber, sz); e.head((bx - 1, by), (ax, ay), amber, sz)
    if side == 'l': e.d.text((ax - 6, ay), label, font=F(16), fill=amber, anchor='rm')
    elif side == 'r': e.d.text((bx + 6, by), label, font=F(16), fill=amber, anchor='lm')
    else: e.d.text(((ax + bx) / 2, ay - 8), label, font=F(16), fill=amber, anchor='mb')
hdim(-C3 + W / 2, -C2 - W / 2, 5.7, '4 in'); hdim(C2 + W / 2, C3 - W / 2, 5.7, '4 in')
hdim(-C2 + W / 2, -C1 - W / 2, 5.7, '4 ft'); hdim(C1 + W / 2, C2 - W / 2, 5.7, '4 ft')
# the centre gap: two 1 ft arrows meeting at the centerline, and the whole 2 ft gap above them
hdim(-1.0, 0.0, 5.7, '1 ft', side='l'); hdim(0.0, 1.0, 5.7, '1 ft', side='r'); hdim(-1.0, 1.0, 6.6, '2 ft')
e.d.text((14, e.H - 16), 'Front view. Spacings are target edge to target edge.', font=F(14), fill=gray, anchor='lm')
stack([o.img, e.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-18-03-setup.png')
