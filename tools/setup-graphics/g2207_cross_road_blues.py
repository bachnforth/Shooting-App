# CM 22-07 Cross Road Blues. Built on scene.py: the whole stage (shortened-depth view), then the targets enlarged (front view).
# Feet: x across the range with the centerline at 0, y downrange from the rear fault line.
# Printed numbers kept as printed: rear fault line 20 ft wide (10 ft each side of the centerline); walls 8 ft; the left fault line 4 ft;
# the angled middle fault line 4 ft; the right fault line 8 ft, then 2 ft across to the right wall; T1-T2 and T3-T4 20 ft and T5, T6-T7
# 24 ft downrange of the rear fault line; T2, T3, T5 and T6 1 ft from the wall; T1-T2 1 ft edge to edge; T6-T7 6 ft edge to edge;
# targets 5 ft to the top of the head; no-shoots upside down, 8 inches below the shoulders.
# Interpretations (see QC_TRACKER.md): walls read from the brief's picture: the front-left wall along y = 4 from the left edge 8 ft
# across; the left wall from its left end 8 ft downrange; the centre wall on the centerline, 8 ft long, starting where the 4 ft angled
# fault line from the front-left wall's right end meets the centerline (y = 7.46); the right wall along y = 8 from the centre wall 8 ft
# right, then the 2 ft fault line to the right edge. "1 ft from wall" is from the wall's line, extended downrange: T2 and T3 either side
# of the left wall's line, T5 and T6 either side of the centre wall's line, edge to the line. T3-T4 1 ft edge to edge like T1-T2 (no
# spacing printed). No-shoots on T2 and T5 (the brief's X marks). Walls drawn 6 ft tall (no height printed).
import sys, math; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
HALF = 56.5 / 125 * 1.9
LEG = 0.73
GUIDE = (150, 160, 154, 200)
WT = 0.1
YC = 4 + math.sqrt(4 ** 2 - 2 ** 2)                          # where the 4 ft angled fault line meets the centerline
R1, R2 = 20, 24
X2 = -10 - 1 - HALF; X1 = X2 - 2 * HALF - 1                  # T2 1 ft left of the left wall's line; T1 1 ft edge to edge beyond
X3 = -10 + 1 + HALF; X4 = X3 + 2 * HALF + 1                  # T3 1 ft right of it; T4 1 ft edge to edge beyond
X5 = -1 - HALF; X6 = 1 + HALF; X7 = X6 + 2 * HALF + 6        # T5 and T6 either side of the centre wall's line; T7 6 ft edge to edge from T6
ROW1 = [(X1, 'T1'), (X2, 'T2'), (X3, 'T3'), (X4, 'T4')]
ROW2 = [(X5, 'T5'), (X6, 'T6'), (X7, 'T7')]
NS = {'T2', 'T5'}
NS_DROP = (SHOULDER_Y - 5) * 5.2 / 207 + 8 / 12              # shoulders plus 8 inches

def tgt(s, x, y, n, label=True, shadow=True, size=15):
    s.target(x, y, '', shadow=shadow)
    if n in NS: s.ns_face(x, y, drop=NS_DROP, inverted=True)
    if label:
        px, py = s.U(x, y, 5.2); s.d.text((px, py - 3), n, font=F(size), fill=light, anchor='mb')

# ---------------- whole stage ----------------
# Shortened-depth view (skill rule, 2026-10-31): depth at 60 percent so the downrange walls look their true length.
o = Scene(440, 17, 400, 370, YO=0, dep=0.6, zs=0.6)
o.U = lambda x, y, z=0: (o.OX + (x - 0.25 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-22, 14, -3, 27)
o.area([(-10, 0), (10, 0), (10, 8), (0, 8), (0, YC), (-2, 4), (-10, 4)])
o.label((5.0, 3.4), 'Shooting area', size=14, col=gray)
for mx in (-0.45, 0.45):                                     # heel marks on the rear fault line, either side of the centerline
    cx, cy = o.U(mx, 0.35); o.d.line((cx - 4, cy - 4, cx + 4, cy + 4), fill=light, width=2); o.d.line((cx - 4, cy + 4, cx + 4, cy - 4), fill=light, width=2)
o.dashed((0, 0.8), (0, YC - 0.2), col=(150, 160, 154, 170))
# guides first, so they pass behind targets and walls
o.dashed((-10.2, 0), (-17.4, 0), col=GUIDE); o.dashed((X1 - LEG - 0.2, R1), (-17.4, R1), col=GUIDE)
o.dashed((10.2, 0), (14.4, 0), col=GUIDE); o.dashed((10.2, 8), (11.4, 8), col=GUIDE); o.dashed((X7 + LEG + 0.2, R2), (14.4, R2), col=GUIDE)
o.dashed((-10.2, 4), (-11.4, 4), col=GUIDE)
for x, n in ROW2: tgt(o, x, R2, n)
for x, n in ROW1: tgt(o, x, R1, n)
o.wall(0, YC, 0, YC + 8, h=6, a=215)                          # centre wall, on the centerline
o.wall(0, 8, 8, 8, h=6, a=215)                                # right wall
o.wall(-10, 4, -10, 12, h=6, a=215)                           # left wall
o.wall(-10, 4, -2, 4, h=6, a=215)                             # front-left wall
# dimensions
o.arrow((-17.0, 0.3), (-17.0, R1 - 0.3)); o.label((-18.1, 10), '20 ft', 'rm', size=17)
o.arrow((14.0, 0.3), (14.0, R2 - 0.3)); o.label((15.0, 12), '24 ft', 'lm', size=17)
o.arrow((-11.0, 0.2), (-11.0, 3.8), sz=7); o.label((-11.9, 2), '4 ft', 'rm', size=15)
o.arrow((11.0, 0.2), (11.0, 7.8), sz=8); o.label((11.9, 4.2), '8 ft', 'lm', size=15)
o.arrow((8.1, 7.3), (9.9, 7.3), sz=6); o.label((9.0, 6.2), '2 ft', size=13)
ux, uy = 2 / 4, (YC - 4) / 4; nx, ny = uy, -ux                # the 4 ft angled fault line: an arrow beside it, inside the shooting area
o.arrow((-2 + nx * 0.7 + ux * 0.1, 4 + ny * 0.7 + uy * 0.1), (0 + nx * 0.7 - ux * 0.1, YC + ny * 0.7 - uy * 0.1), sz=6)
o.label((-1.0 + nx * 2.6, (4 + YC) / 2 + ny * 2.6), '4 ft', size=13)
o.dashed((-10, 0), (-10, -1.8)); o.dashed((10, 0), (10, -1.8)); o.dashed((0, -0.2), (0, -1.8))
o.arrow((-9.9, -1.4), (-0.1, -1.4)); o.label((-5, -2.6), '10 ft', size=16)
o.arrow((0.1, -1.4), (9.9, -1.4)); o.label((5, -2.6), '10 ft', size=16)
o.d.text((14, o.H - 16), 'Each wall is 8 ft long. X = heel marks.', font=F(14), fill=gray, anchor='lm')

def slab(s, x, h=6):
    q = [s.U(x - WT, 0, 0), s.U(x + WT, 0, 0), s.U(x + WT, 0, h), s.U(x - WT, 0, h)]
    s.d.polygon(q, fill=(150, 153, 148, 235)); s.d.line(q + [q[0]], fill=(232, 234, 228), width=2)

def hdim(s, x0, x1, z, label, size=14):
    for xx in (x0, x1):
        gx, gy0 = s.U(xx, 0, 6.08 if any(abs(xx - w) < 1e-6 for w in (-10 - WT, -10 + WT, -WT, WT)) else 4.3); _, gy1 = s.U(xx, 0, z + 0.3)
        for yy in range(int(gy1), int(gy0), 9): s.d.line((gx, yy, gx, min(yy + 5, gy0)), fill=GUIDE, width=2)
    (ax, ay), (bx, by) = s.U(x0, 0, z), s.U(x1, 0, z)
    s.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=3)
    s.head((ax + 1, ay), (bx, by), amber, 6); s.head((bx - 1, by), (ax, ay), amber, 6)
    s._segs.append(((ax, ay), (bx, by), 'arrow', s._tick()))
    s.d.text(((ax + bx) / 2, ay - 6), label, font=F(size), fill=amber, anchor='mb')

# ---------------- the two rows, enlarged (front views; each wall seen end-on) ----------------
def row_view(title, row, walls, dims, cx, caption):
    e = Scene(395, 42, 330 - cx * 42, 345, title, YO=0, zs=1.0, tw=1.9, dep=0.0)
    x0, x1 = row[0][0] - HALF - 0.8, row[-1][0] + HALF + 0.8
    e.d.line((*e.U(x0, 0, 0), *e.U(x1, 0, 0)), fill=(120, 140, 132), width=2)
    for x, n in row:
        tgt(e, x, 0, n, label=False, shadow=False); bx, by = e.U(x, 0, 0); e.d.text((bx, by + 6), n, font=F(17), fill=light, anchor='mt')
    for wx in walls:
        slab(e, wx); gx, gy = e.U(wx, 0, 0); e.d.text((gx, gy + 6), 'wall', font=F(13), fill=gray, anchor='mt')
    for a, b, t in dims: hdim(e, a, b, 6.4, t, size=15)
    e.d.text((14, e.H - 16), caption, font=F(14), fill=gray, anchor='lm')
    return e
e1 = row_view('T1 to T4, enlarged', ROW1, (-10,), ((X1 + HALF, X2 - HALF, '1 ft'), (X2 + HALF, -10 - WT, '1 ft'), (-10 + WT, X3 - HALF, '1 ft'), (X3 + HALF, X4 - HALF, '1 ft')),
              -10, 'Front view, 20 ft downrange; the left wall is seen end-on.')
e2 = row_view('T5 to T7, enlarged', ROW2, (0,), ((X5 + HALF, -WT, '1 ft'), (WT, X6 - HALF, '1 ft'), (X6 + HALF, X7 - HALF, '6 ft')),
              (X5 + X7) / 2, 'Front view, 24 ft downrange; the center wall is seen end-on.')
stack([o.img, e1.img, e2.img], 'assets/ui/uspsa-22-07-setup.png')
