# CM 19-04 HI Cost of Living. Built on scene.py: the whole stage, then the special targets enlarged (front view).
# Feet: x across the range with the centerline at 0, y up-range from the shooting area's front fault line.
# Printed numbers kept as printed: shooting area 16 ft x 4 ft, centred (its right edge 8 ft off the centerline); T2 row 30 ft from the front
# fault line; T1 12 ft and T5 10 ft in front of it; T6 & T7 15 ft in front of it; T1 11 ft left of the centerline, T2 3 ft left of it, T5 4 ft
# right of it; front wall 8 ft long, 6 ft from the front fault line, 5 ft left and 3 ft right of the centerline; downrange wall 8 ft long from
# the front wall's left end, its far top corner 9.5 ft from the front wall's top right corner; 4 ft wall 8.5 ft from the front fault line,
# its outside edge lined up with the area's right edge and T6 & T7's inside edge; targets 5 ft to the top of the head; T1 and T6 no-shoot
# to the top of the letter A in the lower A zone; T7's head top on the C/D line of the upside-down no-shoot; T3 right-side and T4 left-side
# hard cover to the A-zone line.
# Interpretations (see QC_TRACKER.md): the 30 ft runs from the front fault line (as drawn); T1, T2 and T5 distances run to their inside stand
# legs; T3 and T4 stand side by side just past the downrange wall's far end, one each side of it; T1's no-shoot hangs upside down too (the
# brief's picture), centred; the top of the letter A is 1 ft below the target's top (18-05/18-08 used 1.25 ft for the bottom of the
# lettering); the no-shoots and T7 are centred on T6; walls drawn 6 ft tall (no height printed); the heel mark is centred on the rear
# fault line, 2 ft long.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
HALF = 56.5 / 125 * 1.9
LEG = 0.73
GUIDE = (150, 160, 154, 200)
ROW2 = 30; Y1, Y5, Y67 = ROW2 - 12, ROW2 - 10, ROW2 - 15
X1, X2, X5 = -(11 + LEG), -(3 + LEG), 4 + LEG
X67 = 8 + HALF
FW_Y, FW0, FW1 = 6, -5, 3                                   # front wall
c = (128 - 9.5 ** 2) / 128; s_ = math.sqrt(1 - c * c)       # downrange wall: 8 ft from the front wall's left end, far end 9.5 ft from its right end
DW = (FW0 + 8 * c, FW_Y + 8 * s_)
X3, X4 = DW[0] - HALF - 0.08, DW[0] + HALF + 0.08; Y34 = DW[1] + 0.35
NS_DROP = 1.0                                               # top of the letter A in the lower A zone
T7_DROP = NS_DROP + 15 * 5.2 / 207                          # down to the upside-down no-shoot's C/D line (15 art pixels below its top)

def t67(s, x, y, labels=True, shadow=True):
    s.target(x, y, 'T6' if labels else '', shadow=shadow); s.ns_face(x, y, drop=NS_DROP, inverted=True)
    s.target(x, y - 0.05, '', drop=T7_DROP, shadow=False)

# ---------------- whole stage ----------------
o = Scene(705, 17, 375, 620, YO=-6, zs=1.0, tw=1.9)
o.grid(-16, 16, -6, 32)
o.area([(-8, -4), (8, -4), (8, 0), (-8, 0)])
o.label((-4.4, -1.6), 'Shooting area', size=15, col=gray)
hx0, hy = o.U(-1, -4); hx1, _ = o.U(1, -4); o.d.line((hx0, hy, hx1, hy), fill=(18, 18, 18), width=6)     # the heel mark
o.label((0, -3.0), 'heel mark', size=12, col=gray)
o.dashed((0, 0.2), (0, 19.6), col=(150, 160, 154, 170)); o.dashed((0, 23.6), (0, ROW2 - 0.4), col=(150, 160, 154, 170))   # broken around the T3/T4 labels
o.dashed((8, 0.2), (8, Y67 - 0.2), col=(150, 160, 154, 170))       # area edge, 4 ft wall's outside edge and T6/T7's inside edge in line
# guides first, so they pass behind targets and walls
o.dashed((X2 - 1.0, ROW2), (-14.4, ROW2), col=GUIDE); o.dashed((X2 + 1.0, ROW2), (14.8, ROW2), col=GUIDE)
o.dashed((X1 - 1.0, Y1), (-14.4, Y1), col=GUIDE)
o.dashed((X5 + 1.0, Y5), (8.0, Y5), col=GUIDE); o.dashed((X67 + 1.0, Y67), (12.6, Y67), col=GUIDE)
o.dashed((8.2, 0), (14.8, 0), col=GUIDE); o.dashed((8.2, 8.5), (9.8, 8.5), col=GUIDE)
o.dashed((X1 + LEG, Y1), (X1 + LEG, 27.3), col=GUIDE); o.dashed((X2 + LEG, ROW2), (X2 + LEG, 28.5), col=GUIDE)
o.dashed((X5 - LEG, Y5), (X5 - LEG, 18.1), col=GUIDE)
o.dashed((FW0, FW_Y), (FW0 - 1.6, FW_Y), col=GUIDE)
for x in (FW0, FW1): o.dashed((x, FW_Y - 0.2), (x, 3.9), col=GUIDE)
# targets, then the walls in front of them
o.target(X2, ROW2, 'T2'); o.target(X1, Y1, ''); o.ns_face(X1, Y1, drop=NS_DROP, inverted=True)
o.target(X5, Y5, 'T5')
t67(o, X67, Y67)
o.target(X3, Y34, '', cover='rside'); o.target(X4, Y34, '', cover='left')
for x, n in ((X3, 'T3'), (X4, 'T4')):
    px, py = o.U(x, Y34, 5.2); o.d.text((px, py - 14), n, font=F(22), fill=light, anchor='mm')
o.wall(FW0, FW_Y, *DW, h=6, a=215); o.wall(FW0, FW_Y, FW1, FW_Y, h=6, a=215); o.wall(4, 8.5, 8, 8.5, h=6, a=215)
# dimensions
o.arrow((-14.0, Y1 + 0.3), (-14.0, ROW2 - 0.3)); o.label((-14.4, (Y1 + ROW2) / 2), '12 ft', 'rm', size=18)
o.arrow((-0.15, 26.9), (X1 + LEG + 0.1, 26.9)); o.label(((X1 + LEG) / 2, 25.6), '11 ft', size=18)
t1x, t1y = o.U(X1, Y1); o.d.text((t1x, t1y + 10), 'T1', font=F(24), fill=light, anchor='mt')   # under its feet, clear of the 11 ft guide
o.arrow((-0.1, 28.9), (X2 + LEG + 0.1, 28.9), sz=8); o.label((0.5, 28.9), '3 ft', 'lm', size=16)
o.arrow((0.1, 18.5), (X5 - LEG - 0.1, 18.5), sz=8); o.label(((X5 - LEG) / 2, 17.3), '4 ft', size=16)
o.arrow((7.6, Y5 + 0.3), (7.6, ROW2 - 0.3), sz=9); o.label((8.0, 27.5), '10 ft', 'lm', size=18)
o.arrow((12.2, Y67 + 0.3), (12.2, ROW2 - 0.3)); o.label((11.8, 26), '15 ft', 'rm', size=18)
o.arrow((14.4, 0.3), (14.4, ROW2 - 0.3)); o.label((14.8, 9), '30 ft', 'lm')
o.arrow((9.4, 0.3), (9.4, 8.2), sz=9); o.label((9.8, 3.6), '8.5 ft', 'lm', size=17)
o.arrow((FW0 - 1.2, 0.3), (FW0 - 1.2, FW_Y - 0.3), sz=9); o.label((FW0 - 1.9, 3.0), '6 ft', 'rm', size=17)
o.arrow((FW0 + 0.1, 4.3), (-0.1, 4.3), sz=9); o.label((-2.5, 3.1), '5 ft', size=16)
o.arrow((0.1, 4.3), (FW1 - 0.1, 4.3), sz=8); o.label((1.5, 3.1), '3 ft', size=16)
o.dashed((-8, -4), (-8, -6.0)); o.dashed((8, -4), (8, -6.0)); o.arrow((-7.9, -5.6), (7.9, -5.6)); o.label((3.6, -6.6), '16 ft', size=18)
o.dashed((-8.2, -4), (-10.4, -4)); o.dashed((-8.2, 0), (-10.4, 0)); o.arrow((-10.0, -3.8), (-10.0, -0.2), sz=8); o.label((-10.6, -2), '4 ft', 'rm', size=18)
o.d.text((14, o.H - 36), 'The front and angled walls are 8 ft long; the right wall is 4 ft.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'The wall corner and the special targets are enlarged below.', font=F(14), fill=gray, anchor='lm')
# ---------------- special targets, enlarged (front view) ----------------
e = Scene(390, 52, 330, 336, 'T1, T3, T4, T6 and T7, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)
e.d.line((*e.U(-6.2, 0, 0), *e.U(6.2, 0, 0)), fill=(120, 140, 132), width=2)
e.target(-4.6, 0, '', shadow=False); e.ns_face(-4.6, 0, drop=NS_DROP, inverted=True)
e.target(-HALF - 0.08, 0, '', cover='rside', shadow=False); e.target(HALF + 0.08, 0, '', cover='left', shadow=False)
t67(e, 4.6, 0, labels=False, shadow=False)
for x, n in ((-4.6, 'T1'), (-HALF - 0.08, 'T3'), (HALF + 0.08, 'T4'), (4.6, 'T6')):
    px, py = e.U(x, 0, 5.0); e.d.text((px, py - 12), n, font=F(22), fill=light, anchor='mb')
px, py = e.U(4.6 + HALF + 0.15, 0, 5.0 - T7_DROP - 1.3); e.d.text((px, py), 'T7', font=F(22), fill=light, anchor='lm')
e.d.text((14, e.H - 16), 'Front view. T3 and T4 stand either side of the angled wall’s far end.', font=F(14), fill=gray, anchor='lm')
# ---------------- the wall corner, seen from higher up ----------------
w = Scene(470, 34, 330, 425, 'Wall corner, from above', YO=4.6, zs=0.0, dep=1.0)
w.U = lambda x, y, z=0: (w.OX + (x + 1.0) * w.S, w.OY - (y - w.YO) * w.S)      # a true plan: no slant, so the wall angle is drawn as it is
w.grid(-8, 6, 4, 16)
def bar(p, q, half, fill, outline):                         # a wall (or target plate) seen from above: a thin bar from p to q
    L = math.hypot(q[0] - p[0], q[1] - p[1]); nx, ny = -(q[1] - p[1]) / L * half, (q[0] - p[0]) / L * half
    w.poly([(p[0] + nx, p[1] + ny), (q[0] + nx, q[1] + ny), (q[0] - nx, q[1] - ny), (p[0] - nx, p[1] - ny)], fill=fill, outline=outline)
w.dashed((FW0, FW_Y + 0.3), (FW0, 14.6), col=(150, 160, 154, 170))
sx_, sy_ = w.U(FW0, 14.75); w.d.text((sx_, sy_), 'straight downrange', font=F(14), fill=gray, anchor='mb')
for x, n in ((X3, 'T3'), (X4, 'T4')):
    bar((x - HALF, Y34), (x + HALF, Y34), 0.07, (110, 112, 106, 255), (40, 42, 40))
    for lx in (x - LEG, x + LEG):
        cx, cy = w.U(lx, Y34); w.d.ellipse((cx - 3, cy - 3, cx + 3, cy + 3), fill=light)
    tx, ty = w.U(x, Y34 + 0.35); w.d.text((tx, ty), n, font=F(20), fill=light, anchor='mb')
bar((FW0, FW_Y), (FW1, FW_Y), 0.18, (150, 153, 148, 255), (232, 234, 228))
bar((FW0, FW_Y), DW, 0.18, (150, 153, 148, 255), (232, 234, 228))
a_, b_ = w.U(FW1, FW_Y), w.U(*DW)                          # the 9.5 ft, between the walls' far corners (the brief's page 2 measures it at the top)
L = math.hypot(b_[0] - a_[0], b_[1] - a_[1]); ux, uy = (b_[0] - a_[0]) / L, (b_[1] - a_[1]) / L
p0, p1 = (a_[0] + ux * 13, a_[1] + uy * 13), (b_[0] - ux * 13, b_[1] - uy * 13)
w.d.line((*p0, *p1), fill=amber, width=3); w.head(p1, p0); w.head(p0, p1); w._segs.append((p0, p1, 'arrow', w._tick()))
for p_ in (a_, b_): w.d.line((p_[0] - 6, p_[1] - 6, p_[0] + 6, p_[1] + 6), fill=(230, 70, 60), width=3); w.d.line((p_[0] - 6, p_[1] + 6, p_[0] + 6, p_[1] - 6), fill=(230, 70, 60), width=3)
w.d.text(((a_[0] + b_[0]) / 2 + 30, (a_[1] + b_[1]) / 2 - 2), '9.5 ft', font=F(20), fill=amber, anchor='lt')
fx, fy = w.U((FW0 + FW1) / 2, FW_Y - 0.4); w.d.text((fx, fy), 'front wall', font=F(15), fill=gray, anchor='mt')
gx, gy = w.U((FW0 + DW[0]) / 2 + 0.4, (FW_Y + DW[1]) / 2); w.d.text((gx, gy), 'angled wall', font=F(15), fill=gray, anchor='lm')
w.d.text((14, w.H - 36), 'Seen from above, downrange at the top. The 9.5 ft runs between the walls’', font=F(14), fill=gray, anchor='lm')
w.d.text((14, w.H - 16), 'top corners (red marks) and sets the angled wall a little in from straight downrange.', font=F(14), fill=gray, anchor='lm')
stack([o.img, w.img, e.img], 'assets/ui/uspsa-19-04-setup.png')
