# CM 19-02 HI Way Robbery. Built on scene.py: the whole stage, then the mini-poppers enlarged (front view).
# Feet: x across the range with the centerline at 0, y up-range from the shooting area's rear fault line.
# Printed numbers kept as printed: shooting area 4 ft x 16 ft; mini-popper row 46 ft from the rear fault line and 30 ft from the shooting
# area's front edge; T1/T2 row 15 ft in front of the poppers; T3/T4 row 34 ft in front of the poppers; T1 10 ft left of the centerline; T4 10 ft
# out from the shooting area's side; P2 1 ft left of the centerline and P1 1 ft beyond it; Classic targets 5 ft high at the top; the up-range
# walls stand right against the fault lines.
# Interpretations (see QC_TRACKER.md): walls are 8 ft wide (no width printed): one each side along the front fault line from the area's
# edge outward, and one each side along the side fault line, running 8 ft back from the front; walls drawn 6 ft tall (no height printed);
# T2, T3, P3 and P4 mirror T1, T4, P2 and P1; the 10 ft distances run to the targets' inside stand legs; the popper spacings are base edge to
# base edge; each no-shoot over T3 and T4 is centred, its top 39 percent of the way down the target (the brief's picture).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
LEG = 0.73 * 0.85                          # a Classic stand leg's centre from the target centre
TAB = 0.082 * 4.0 * 0.675                  # half width of a mini-popper's base
GUIDE = (150, 160, 154, 200)
FRONT, PP, ROW1, ROW2 = 16, 46, 31, 12
P2 = -(1 + TAB); P1 = P2 - 2 * TAB - 1
PX = {'P1': P1, 'P2': P2, 'P3': -P2, 'P4': -P1}
T1 = -(10 + LEG); T4 = 2 + 10 + LEG
NS_DROP = 0.39 * 87.6 / 39.8               # 39 percent of the Classic plate's height, in feet

# ---------------- whole stage ----------------
o = Scene(705, 14.5, 382, 690, YO=-5, zs=1.0, tw=1.9)
o.grid(-16, 16, -4, 48)
o.area([(-2, 0), (2, 0), (2, FRONT), (-2, FRONT)])
o.label((0, 4.6), 'Shooting', size=14, col=gray); o.label((0, 3.0), 'area', size=14, col=gray)
o.dashed((0, FRONT + 0.2), (0, PP - 0.6), col=(150, 160, 154, 170))
# guides first, so they pass behind targets and walls
o.dashed((-2.2, 0), (-15.6, 0), col=GUIDE); o.dashed((P1 - 0.5, PP), (-15.6, PP), col=GUIDE)
o.dashed((T4 + 1.1, ROW2), (16.9, ROW2), col=GUIDE); o.dashed((PX['P4'] + 0.5, PP), (16.9, PP), col=GUIDE)
o.dashed((-T1 + 1.1, ROW1), (14.9, ROW1), col=GUIDE)
o.dashed((T1 + LEG, ROW1), (T1 + LEG, ROW1 - 2.6), col=GUIDE); o.dashed((T4 - LEG, ROW2), (T4 - LEG, 6.4), col=GUIDE)
for n, x in PX.items(): o.popper(x, PP, '', mini=True)
px_, py_ = o.U(0, PP, 3.0); o.d.text((px_, py_ - 4), 'P1 to P4', font=F(18), fill=light, anchor='mb')
o.classic(T1, ROW1, 'T1'); o.classic(-T1, ROW1, 'T2')
for sx in (-1, 1): o.wall(sx * 2, FRONT, sx * 10, FRONT, h=6, a=200)            # front walls, from the area's edge outward
for sx in (-1, 1): o.wall(sx * 2, FRONT - 8, sx * 2, FRONT, h=6, a=200)         # up-range walls on the side fault lines
for x, n in ((-T4, 'T3'), (T4, 'T4')):
    o.classic(x, ROW2, n); o.classic_face(x, ROW2, drop=NS_DROP)
# dimensions
o.arrow((-15.2, 0.3), (-15.2, PP - 0.3)); o.label((-15.7, 24), '46 ft', 'rm')
o.arrow((16.5, ROW2 + 0.3), (16.5, PP - 0.3)); o.label((16.9, 24), '34 ft', 'lm')
o.arrow((14.5, ROW1 + 0.3), (14.5, PP - 0.3), sz=9); o.label((14.1, 43.6), '15 ft', 'rm', size=18)
o.arrow((0.6, FRONT + 0.3), (0.6, PP - 0.3)); o.label((1.0, 34), '30 ft', 'lm', size=18)
o.arrow((-0.15, ROW1 - 2.2), (T1 + LEG + 0.1, ROW1 - 2.2)); o.label(((T1 + LEG) / 2, ROW1 - 3.4), '10 ft', size=18)
o.arrow((2.1, 6.8), (T4 - LEG - 0.1, 6.8)); o.label(((2 + T4 - LEG) / 2, 5.6), '10 ft', size=18)
o.dashed((-2.2, FRONT), (-3.6, FRONT), col=GUIDE); o.arrow((-3.2, 0.3), (-3.2, FRONT - 0.3), sz=9); o.label((-3.6, 4.0), '16 ft', 'rm', size=18)
o.dashed((-2, 0), (-2, -1.8)); o.dashed((2, 0), (2, -1.8)); o.arrow((-1.92, -1.4), (1.92, -1.4), sz=8); o.label((0, -2.5), '4 ft', size=18)
# the poppers' type is in the description (D14, user, 2026-11-24): no caption here, the empty band trimmed
o.img = o.img.crop((0, 0, o.img.width, o.H - 28))
# ---------------- mini-poppers, enlarged (front view) ----------------
e = Scene(345, 70, 330, 282, 'Mini-poppers, enlarged', YO=0, zs=1.0, dep=0.0)
e.d.line((*e.U(-4.4, 0, 0), *e.U(4.4, 0, 0)), fill=(120, 140, 132), width=2)
e.d.line((*e.U(0, 0, 0), *e.U(0, 0, 3.3)), fill=(150, 160, 154, 170), width=1)   # the centerline, up to the 1 ft arrow
for n, x in PX.items():
    e.popper(x, 0, '', mini=True); bx, by = e.U(x, 0, 0); e.d.text((bx, by + 8), n, font=F(20), fill=light, anchor='mt')
def hdim(x0, x1, z, label):
    for xx in (x0, x1):
        gx, gy0 = e.U(xx, 0, 0.1); _, gy1 = e.U(xx, 0, z + 0.25)
        for yy in range(int(gy1), int(gy0), 9): e.d.line((gx, yy, gx, min(yy + 5, gy0)), fill=GUIDE, width=2)
    (ax, ay), (bx, by) = e.U(x0, 0, z), e.U(x1, 0, z)
    e.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=3)
    e.head((ax + 1, ay), (bx, by), amber, 8); e.head((bx - 1, by), (ax, ay), amber, 8)
    e.d.text(((ax + bx) / 2, ay - 8), label, font=F(16), fill=amber, anchor='mb')
hdim(P1 + TAB, P2 - TAB, 2.9, '1 ft'); hdim(P2 + TAB, 0, 2.9, '1 ft')
hdim(0, -P2 - TAB, 2.9, '1 ft'); hdim(-P2 + TAB, -P1 - TAB, 2.9, '1 ft')          # the right side, mirrored
e.d.text((14, e.H - 16), 'Front view. Spacings are base edge to base edge.', font=F(14), fill=gray, anchor='lm')
stack([o.img, e.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-19-02-setup.png')
