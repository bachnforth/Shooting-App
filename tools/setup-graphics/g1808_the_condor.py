# CM 18-08 The Condor. Built on scene.py: the whole stage, then one array enlarged (front view).
# Feet: x across the range with 0 midway between the two arrays' centerlines, y up-range from Box A's up-range edge.
# Printed numbers kept as printed: target row 36 ft from Box A and 24 ft from Box B; the two arrays' centerlines 16 ft apart; in each array
# the two middle targets 4 in apart, 2 in either side of the array's centerline, and the outer targets 2 ft beyond them; targets 5 ft high at
# the top; boxes 3 ft x 3 ft; T2/T6 and T3/T7 hard cover set to the low corner and low shoulder; T4/T8 no-shoot left edge on the A zone's
# left edge, top at the bottom of the target lettering.
# Interpretations (see QC_TRACKER.md): each box is centered on its array's centerline; T3 and T7 are covered below a line from the left
# shoulder to the bottom-right corner, T2 and T6 the mirror image (the brief's pictures); the no-shoot sits as on 18-05 (centred, top 1.25 ft
# below its target's top); spacings are target edge to target edge.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
HALF = 56.5 / 125 * 1.9
GUIDE = (150, 160, 154, 200)
ROW, YB = 36, 12                             # target row; Box B's up-range edge (24 ft from the row)
CL = {1: -8.0, 2: 8.0}
IN2 = 2 / 12
def array_x(c):
    t2, t3 = c - (IN2 + HALF), c + (IN2 + HALF)
    return [t2 - 2 * HALF - 2, t2, t3, t3 + 2 * HALF + 2]
COVERS = [None, 'diag', 'diagm', None]
def array(s, c, names, y, labels=True, dxs=(0, -10, 10, 0)):
    xs = array_x(c)
    for x, n, cov, dx in zip(xs, names, COVERS, dxs): s.target(x, y, n if labels else '', cover=cov, dx=dx)
    s.ns_face(xs[3], y, drop=1.25)

# ---------------- whole stage ----------------
o = Scene(745, 16, 440, 672, YO=-6, zs=1.0, tw=1.9)
o.grid(-20, 20, -6, 38)
for k, c in CL.items():
    y0 = -3 if k == 1 else YB - 3
    o.dashed((c, -5.2), (c, ROW - 0.4), col=(150, 160, 154, 170))
o.label((-7.55, 20), 'centerline', 'lm', size=13, col=gray); o.label((8.45, 26), 'centerline', 'lm', size=13, col=gray)
for nm, c, y1 in (('A', CL[1], 0), ('B', CL[2], YB)):
    o.area([(c - 1.5, y1 - 3), (c + 1.5, y1 - 3), (c + 1.5, y1), (c - 1.5, y1)]); o.label((c + 2.0, y1 - 1.5), 'Box ' + nm, 'lm', size=16, col=light)
o.dashed((-19.4, 0), (CL[1] - 1.6, 0), col=GUIDE); o.dashed((CL[2] - 1.6, YB), (-3.4, YB), col=GUIDE)
o.dashed((-19.4, ROW), (-17.6, ROW), col=GUIDE)
array(o, CL[1], ('T1', 'T2', 'T3', 'T4'), ROW); array(o, CL[2], ('T5', 'T6', 'T7', 'T8'), ROW)
o.arrow((-19.0, 0.3), (-19.0, ROW - 0.3)); o.label((-19.5, ROW / 2), '36 ft', 'rm')
o.arrow((-3.0, YB + 0.3), (-3.0, ROW - 0.3)); o.label((-2.5, (ROW + YB) / 2), '24 ft', 'lm')
o.arrow((CL[1] + 0.08, -4.8), (CL[2] - 0.08, -4.8)); o.label((0, -5.7), '16 ft', size=18)
o.d.text((14, o.H - 36), 'Boxes are 3 ft x 3 ft. T5 to T8 are set the same way as T1 to T4,', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'around their own centerline. The T1 to T4 array is enlarged below.', font=F(14), fill=gray, anchor='lm')
# ---------------- one array, enlarged (front view) ----------------
e = Scene(380, 40, 330, 310, 'T1 to T4, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)
e.d.line((*e.U(-7.6, 0, 0), *e.U(7.6, 0, 0)), fill=(120, 140, 132), width=2)
e.d.line((*e.U(0, 0, 0), *e.U(0, 0, 5.75)), fill=(150, 160, 154, 170), width=1)    # the array's centerline, up to the 2 in arrows
array(e, 0.0, ('T1', 'T2', 'T3', 'T4'), 0, labels=False)
xs = array_x(0.0)
for x, n in zip(xs, ('T1', 'T2', 'T3', 'T4')):
    bx, by = e.U(x, 0, 0); e.d.text((bx, by + 8), n, font=F(24), fill=light, anchor='mt')
def hdim(x0, x1, z, label, gz0=4.4, side=None):
    for xx in (x0, x1):
        gx, gy0 = e.U(xx, 0, gz0); _, gy1 = e.U(xx, 0, z + 0.3)
        for yy in range(int(gy1), int(gy0), 9): e.d.line((gx, yy, gx, min(yy + 5, gy0)), fill=GUIDE, width=2)
    (ax, ay), (bx, by) = e.U(x0, 0, z), e.U(x1, 0, z)
    e.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=3); sz = 5 if abs(bx - ax) < 14 else 9
    e.head((ax + 1, ay), (bx, by), amber, sz); e.head((bx - 1, by), (ax, ay), amber, sz)
    if side == 'l': e.d.text((ax - 6, ay), label, font=F(16), fill=amber, anchor='rm')
    elif side == 'r': e.d.text((bx + 6, by), label, font=F(16), fill=amber, anchor='lm')
    else: e.d.text(((ax + bx) / 2, ay - 8), label, font=F(16), fill=amber, anchor='mb')
hdim(xs[0] + HALF, xs[1] - HALF, 5.5, '2 ft'); hdim(xs[2] + HALF, xs[3] - HALF, 5.5, '2 ft')
hdim(-IN2, 0.0, 5.5, '2 in', side='l'); hdim(0.0, IN2, 5.5, '2 in', side='r'); hdim(-IN2, IN2, 6.3, '4 in')
e.d.text((14, e.H - 16), 'Front view. Spacings are target edge to target edge.', font=F(14), fill=gray, anchor='lm')
stack([o.img, e.img], 'assets/ui/uspsa-18-08-setup.png')
