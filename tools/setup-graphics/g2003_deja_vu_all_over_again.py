# CM 20-03 Deja Vu All Over Again. Built on scene.py: the whole stage (the 20-02 walls), then the steel enlarged (front view).
# Feet: x across the range with the centerline at 0, y up-range from the shooting area's front fault line.
# Printed numbers kept as printed: shooting area 16 ft x 4 ft; wall sections 8 ft; T1 2 ft from T2 and T2 2 ft from the left wall; T3 4 ft
# behind the far wall's right end; T4 4 ft out from the far right corner; steel 26 ft from the front fault line, 1 ft between steel, 2 ft off
# the wall line; targets 5 ft to the top; no-shoots upside down, 5 inches below the A-zone perforation.
# Interpretations (see QC_TRACKER.md): walls as on 20-02 (the brief's picture is the same layout); T1 and T2 level with the left wall's far
# end and T4 level with the far wall; T3's left leg in line with the far wall's right end; steel order left to right full, mini, full,
# mini; the 26 ft runs from the front fault line to the steel row; "2 ft off wall" puts the right-hand mini-popper's base edge 2 ft left of
# the line of the walls' inside ends (the centerline); steel spacings base edge to base edge; walls drawn 6 ft tall (no height printed).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
LEG = 0.73 * (125 / 207 * 5.2 * 0.45) / 1.9                   # a stand leg's offset as drawn at this height scale
GUIDE = (150, 160, 154, 200)
TF, TM = 0.082 * 4.0, 0.082 * 4.0 * 0.675                  # half widths of a full and a mini popper's base
X2 = -8 - 2 - LEG; X1 = X2 - 2 * LEG - 2
X3, Y3 = 8 + LEG, 12
X4, Y4 = 8 + 4 + LEG, 8
PP = 26
P4 = -2 - TM; P3 = P4 - TM - 1 - TF; P2 = P3 - TF - 1 - TM; P1 = P2 - TM - 1 - TF
STEEL = [('P1', P1, False), ('P2', P2, True), ('P3', P3, False), ('P4', P4, True)]
HW = {False: TF, True: TM}
NS_DROP = (TOP_OF_A - 5) * 5.2 / 207 + 5 / 12               # top of the body A zone plus 5 inches

# ---------------- whole stage ----------------
# Depth drawn at 75 percent, heights at 45 percent, and the view turned a little more than usual (user, 2026-10-31: walls running
# downrange looked much longer than cross walls at full depth); still steep enough that targets 4 ft behind a wall show above it.
o = Scene(600, 19, 340, 444, YO=0, dep=0.75, zs=0.45)
o.U = lambda x, y, z=0: (o.OX + (x - 0.25 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-18, 18, -6, 30)
o.area([(-8, -4), (8, -4), (8, 0), (-8, 0)])
o.label((2.6, -2), 'Shooting area', size=16, col=gray)
# guides first, so they pass behind targets and walls
for x in (X1 + LEG, X2 - LEG, X2 + LEG): o.dashed((x, Y4 - 0.2), (x, 6.6), col=GUIDE)
o.dashed((X4 - LEG, Y4 + 0.2), (X4 - LEG, 6.6), col=GUIDE)
o.dashed((8.92, 8), (11.0, 8), col=GUIDE); o.dashed((X3 + LEG + 0.2, Y3), (10.85, Y3), col=GUIDE)
o.dashed((0, 8.2), (0, PP + 0.6), col=(150, 160, 154, 170))     # straight downrange from the far wall's left end: the steel's lateral reference
o.dashed((P4 + TM, PP - 0.3), (P4 + TM, 24.3), col=GUIDE)
o.dashed((8.2, 0), (15.9, 0), col=GUIDE); o.dashed((P4 + TM + 0.3, PP), (15.9, PP), col=GUIDE)
for n, x, mini in STEEL: o.popper(x, PP, '', mini=mini)
px_, py_ = o.U((P1 + P4) / 2, PP, 4.0); o.d.text((px_, py_ - 8), 'P1 to P4', font=F(18), fill=light, anchor='mb')
o.target(X3, Y3, 'T3'); o.ns_face(X3, Y3, drop=NS_DROP, inverted=True)
o.target(X1, Y4, 'T1'); o.target(X2, Y4, 'T2'); o.ns_face(X2, Y4, drop=NS_DROP, inverted=True)
o.target(X4, Y4, 'T4')
o.wall(0, 8, 8, 8, h=6, a=215)                               # far wall
o.wall(8, 0, 8, 8, h=6, a=215)                               # right wall
o.wall(-8, 0, -8, 8, h=6, a=215)                             # left wall
o.wall(-8, 0, 0, 0, h=6, a=215)                              # front wall, on the front fault line
# dimensions
o.arrow((X1 + LEG + 0.1, 7.0), (X2 - LEG - 0.1, 7.0), sz=8); o.label(((X1 + X2) / 2, 5.9), '2 ft', size=16)
o.arrow((X2 + LEG + 0.1, 7.0), (-8.05, 7.0), sz=8); o.label((-9.3, 5.9), '2 ft', size=16)
o.arrow((10.6, 8.3), (10.6, Y3 - 0.3), sz=9); o.label((11.15, 11.3), '4 ft', 'lm', size=16)
o.arrow((8.92, 7.0), (X4 - LEG - 0.1, 7.0), sz=9); o.label((10.3, 5.9), '4 ft', size=17)
o.dashed((8.2, 7.0), (8.85, 7.0), col=GUIDE)
o.arrow((15.5, 0.3), (15.5, PP - 0.3)); o.label((15.9, 17), '26 ft', 'lm')
o.arrow((P4 + TM + 0.08, 24.7), (-0.08, 24.7), sz=8); o.label((-1.45, 23.5), '2 ft', size=16)
lx_, ly_ = o.U(0.5, 21.0); o.d.text((lx_, ly_), 'in line with the', font=F(13), fill=gray, anchor='lb'); o.d.text((lx_, ly_ + 2), 'far wall’s left end', font=F(13), fill=gray, anchor='lt')
o.dashed((-8, -4), (-8, -6.0)); o.dashed((8, -4), (8, -6.0)); o.arrow((-7.9, -5.6), (7.9, -5.6)); o.label((0, -6.8), '16 ft', size=18)
o.dashed((-8.2, -4), (-10.4, -4)); o.dashed((-8.2, 0), (-10.4, 0)); o.arrow((-10.0, -3.8), (-10.0, -0.2), sz=8); o.label((-10.6, -2), '4 ft', 'rm', size=18)
o.d.text((14, o.H - 36), 'Each wall section is 8 ft long.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'P1 and P3 are full-size poppers; P2 and P4 are mini-poppers.', font=F(14), fill=gray, anchor='lm')
# ---------------- steel, enlarged (front view) ----------------
e = Scene(340, 40, 470, 250, 'Steel, enlarged', YO=0, zs=1.0, dep=0.0)
e.d.line((*e.U(-8.0, 0, 0), *e.U(0.9, 0, 0)), fill=(120, 140, 132), width=2)
cx, ctop = e.U(0, 0, 4.3); _, cbot = e.U(0, 0, -1.1)
for yy in range(int(ctop), int(cbot), 9): e.d.line((cx, yy, cx, min(yy + 5, cbot)), fill=(150, 160, 154, 170), width=1)
e.d.text((cx, ctop - 4), 'far wall’s left end', font=F(13), fill=gray, anchor='mb')
for n, x, mini in STEEL:
    e.popper(x, 0, '', mini=mini); tx, ty = e.U(x, 0, 4.0 if not mini else 2.7); e.d.text((tx, ty - 6), n, font=F(20), fill=light, anchor='mb')
def hdim(x0, x1, z, label):
    for xx in (x0, x1):
        gx, gy0 = e.U(xx, 0, 0); _, gy1 = e.U(xx, 0, z - 0.25)
        for yy in range(int(gy0) + 3, int(gy1), 9): e.d.line((gx, yy, gx, min(yy + 5, gy1)), fill=GUIDE, width=2)
    (ax, ay), (bx, by) = e.U(x0, 0, z), e.U(x1, 0, z)
    e.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=3)
    e.head((ax + 1, ay), (bx, by), amber, 8); e.head((bx - 1, by), (ax, ay), amber, 8)
    e._segs.append(((ax, ay), (bx, by), 'arrow', e._tick()))
    e.d.text(((ax + bx) / 2, ay + 6), label, font=F(16), fill=amber, anchor='mt')
for (_, a, ma), (_, b, mb) in zip(STEEL, STEEL[1:]): hdim(a + HW[ma], b - HW[mb], -0.45, '1 ft')
hdim(P4 + TM, 0, -0.45, '2 ft')
e.d.text((14, e.H - 36), 'Front view. Spacings are base edge to base edge.', font=F(14), fill=gray, anchor='lm')
e.d.text((14, e.H - 16), 'The dashed line runs straight downrange from the far wall’s left end.', font=F(14), fill=gray, anchor='lm')
stack([o.img, e.img], 'assets/ui/uspsa-20-03-setup.png')
