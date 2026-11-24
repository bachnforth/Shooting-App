# CM 24-08 And Now for Something Completely Different. Built on scene.py: the whole stage, then T1-T2 and T7-T12 enlarged (front views).
# Feet: u across the range, v downrange, from the corner where the middle walls meet (on the brief's red centerline).
# Positions come from a homography fitted to the brief's floor (eight wall and fault-line corners on the 8 ft lattice, all within
# about 1 ft), then snapped to the printed numbers: every wall 8 ft, set 8 ft apart at right angles; start box 3 ft x 3 ft with an 8 ft
# right side; the 28 ft diagonal fault line; 8 ft fault segments; W4's right end 8 ft beyond the centerline wall's far end, on the centerline (user,
# 2026-11-22); T8 5 ft behind W4, its right edge in line with W4's right edge; T7's right leg 1 ft left
# of W4; T6's inside leg 5 ft left of W4's left edge, level with W4 (user, 2026-11-22); T7 5 ft behind W4; T8-T9 2 ft apart; T10 1 ft left of the right wall's line; the right pair 1 ft apart and
# 8 ft beyond the right fault line's end; T1-T2 1 ft apart and 1 ft from the wall; T3-T5 1 ft apart, each 1 ft farther uprange; T5's right
# leg 14 ft from the centerline; targets 5 ft to the top of the head; no-shoots upside down, top edge 6 in below the top of the A zone.
# Interpretations (see QC_TRACKER.md): T3-T6 are turned to face the shooting area (about 20-40 degrees in the picture), placed by the
# measured end of their stand base (T3-T5 the right end, T6 the left end); T1-T2 stand on the left cross wall's line; T5's right leg is level with the far end of the single 8 ft centerline wall, which runs 8 ft downrange
# from the middle cross wall's left end (an L, like the left walls). The brief's 14 ft line runs from T5's right leg to the wall's far foot (corrected 2026-11-22; was about 4 ft, read
# from the picture, not printed); T7, T8 and T9 stand in one row 5 ft behind W4 (T7 level with T8); T11's left leg in line with the right wall's right end; hard covers from the picture (T8 below
# a line from its left shoulder, T10 below a line from its right shoulder); walls drawn 6 ft tall (no height printed).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
GUIDE = (150, 160, 154, 200)
NS_DROP = (TOP_OF_A - 5) * 5.2 / 207 + 6 / 12                 # top of the A zone plus 6 inches
COV = {'T8': 'diagm', 'T10': 'diag'}
NS = {'T2', 'T5', 'T11'}
AREA = [(-8, -24), (-8, -27), (-5, -27), (-5, -19), (16, 0), (16, 8), (8, 8), (8, 0), (0, 0), (0, -8), (-8, -8)]
WALLS = {'left cross': (-16, -8, -8, -8), 'left side a': (-8, -16, -8, -8), 'left side b': (-8, -24, -8, -16),
         'middle cross': (0, 0, 8, 0), 'middle side': (0, 0, 0, 8),
         'W4': (-8, 16, 0, 16), 'right': (8, 8, 16, 8)}

def geom(zs, tw=None):
    art = tw if tw else 125 / 207 * 5.2 * zs
    return 56.5 / 125 * art, 0.73 * art / 1.9                 # half plate, stand-leg offset

def place(h, l):
    p = {}
    p['T2'] = (-17 - h, -8); p['T1'] = (p['T2'][0] - 2 * h - 1, -8)
    p['T5'] = (-14 - l, 8); p['T4'] = (p['T5'][0] - 2 * h - 1, 7); p['T3'] = (p['T4'][0] - 2 * h - 1, 6)
    p['T7'] = (-9 - l, 21); p['T6'] = (-13 - l, 16)
    p['T8'] = (-h, 21); p['T9'] = (p['T8'][0] + 2 * h + 2, 21)
    p['T10'] = (7 - h, 16); p['T11'] = (16 + l, 16); p['T12'] = (p['T11'][0] + 2 * h + 1, 16)
    return p

TLZ = 5.6                                                     # turned targets' label height (ft): straight legs stand them taller (measured)
RIGHT_END, LEFT_END = (104, 145), (16, 157)                  # canted art: where the base bar meets the right / left leg
def turned(h):                                                # T3-T6 face the shooting area: placed by the measured end of the base
    step = 2 * h + 1
    return {'T5': ((-14, 8), RIGHT_END), 'T4': ((-14 - step, 7), RIGHT_END), 'T3': ((-14 - 2 * step, 6), RIGHT_END),
            'T6': ((-13, 16), RIGHT_END)}

def tgt(s, n, x, y, label=True, size=14, below=False, turn=None):
    if turn and n in turn:
        (ax, ay), pix = turn[n]
        # straight legs at the cant first approved (user, 2026-11-24, the 18-09 rule): the measured right (back) leg's foot on its spot
        s.target(ax, ay, '', cant='R', straight_legs=True, foot='back', ns_inv=(NS_DROP * 207 / 5.2 if n in NS else None), shadow=s.dep != 0)
        if label:
            lx = (ax - 0.75 if pix == RIGHT_END else ax + 0.75) - (1.0 if n == 'T5' else 0)   # T5's label left of T6's 5 ft arrow
            if below: bx, by = s.U(lx, ay, 0); s.d.text((bx, by + 5), n, font=F(size), fill=light, anchor='mt')
            else: px, py = s.U(lx, ay, TLZ); s.d.text((px, py - 2), n, font=F(size), fill=light, anchor='mb')
        return
    s.target(x, y, '', cover=COV.get(n))
    if n in NS: s.ns_face(x, y, drop=NS_DROP, inverted=True)
    if label:
        if below: bx, by = s.U(x, y, 0); s.d.text((bx, by + 5), n, font=F(size), fill=light, anchor='mt')
        else: px, py = s.U(x, y, 5.3); s.d.text((px, py - 2), n, font=F(size), fill=light, anchor='mb')

# ---------------- whole stage ----------------
ZO = 0.6
HO, LO = geom(ZO)
T = place(HO, LO)
TURN = turned(HO)
o = Scene(640, 15, 342, 566, YO=-29, dep=0.6, zs=ZO)
o.U = lambda x, y, z=0: (o.OX + (x - 0.25 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-24, 24, -28, 24)
o.area(AREA)
o.label((7.6, -2.6), 'Shooting', size=12, col=gray); o.label((7.6, -4.0), 'area', size=12, col=gray)
# guides first, so they pass behind targets and walls
o.dashed((-4.8, -19), (-3.2, -19), col=GUIDE); o.dashed((-4.8, -27), (-3.2, -27), col=GUIDE)
o.dashed((16.2, 8), (22.3, 8), col=GUIDE); o.dashed((T['T12'][0] + LO + 0.2, 16), (22.3, 16), col=GUIDE)
o.dashed((0, 8.2), (0, 15.8), col=(200, 204, 196, 230), dash=8, gap=6)          # W4's right end is in line with the centerline wall
o.dashed((0.2, 8), (3.4, 8), col=GUIDE); o.dashed((0.2, 16), (3.4, 16), col=GUIDE); o.dashed((0.2, 21), (2.2, 21), col=GUIDE)
o.dashed((-8.2, 16), (T['T7'][0] + LO - 0.4, 16), col=GUIDE)                      # W4's line, where T7's 5 ft starts
o.dashed((-8, 15.8), (-8, 14.6), col=GUIDE); o.dashed((-13, 15.8), (-13, 14.6), col=GUIDE)   # W4's left edge, T6's inside leg
o.dashed((-5, -19.3), (-5, -20.6)); o.dashed((16, -0.3), (16, -1.6))
# aim lines (user, 2026-11-24): T3 to T6 face the shooting area's corner where the fault line steps up toward the middle walls, (0, -8)
# (the brief names no point; its picture shows them turned about 20-40 degrees). From the middle of each stand, before the walls and targets.
MID = {n: o.target(*TURN[n][0], None, cant='R', straight_legs=True, foot='back', dry=True) for n in ('T3', 'T4', 'T5', 'T6')}
# T3 to T5 point the same way: one aim line for the group, from the middle of a bracket on the floor in front of their feet (user,
# 2026-11-24); T6 keeps its own line.
BR_L = (MID['T3'][0] - 0.9, MID['T3'][1] - 1.0); BR_R = (MID['T5'][0] + 0.9, MID['T5'][1] - 1.0)
BR_C = ((BR_L[0] + BR_R[0]) / 2, (BR_L[1] + BR_R[1]) / 2 - 0.9)          # the bracket's point, toward the shooting area
o.aim_line(BR_C, (0, -8), start=14)
o.aim_line(MID['T6'], (0, -8))
def bracket(s):
    """A plain bracket on the floor in front of T3 to T5: a bar with its ends turned back toward the targets, and a short stem from its
    middle to where the group's aim line starts."""
    col, w = (222, 224, 218, 235), 3
    mid = ((BR_L[0] + BR_R[0]) / 2, (BR_L[1] + BR_R[1]) / 2)
    s.d.line([s.U(BR_L[0], BR_L[1] + 0.7), s.U(*BR_L), s.U(*BR_R), s.U(BR_R[0], BR_R[1] + 0.7)], fill=col, width=w, joint='curve')
    s.d.line([s.U(*mid), s.U(*BR_C)], fill=col, width=w)
# far to near
for n in ('T9', 'T7'): tgt(o, n, *T[n])
tgt(o, 'T8', *T['T8'], label=False)                              # behind W4's right end: the wall covers its left part
o.wall(*WALLS['W4'], h=6, a=215)
px_, py_ = o.U(T['T8'][0], T['T8'][1], 6.4); o.d.text((px_, py_ - 2), 'T8', font=F(14), fill=light, anchor='mb')
for n in ('T6', 'T10', 'T11', 'T12'): tgt(o, n, *T[n], turn=TURN)
o.wall(*WALLS['middle side'], h=6, a=215); o.wall(*WALLS['right'], h=6, a=215)
for n in ('T5', 'T4', 'T3'): tgt(o, n, *T[n], turn=TURN)
bracket(o)                                                      # over their shadows, in front of their feet
o.wall(*WALLS['middle cross'], h=6, a=215)
for n in ('T1', 'T2'): tgt(o, n, *T[n])
o.wall(*WALLS['left cross'], h=6, a=215); o.wall(*WALLS['left side a'], h=6, a=215); o.wall(*WALLS['left side b'], h=6, a=215)
# dimensions
o.arrow((-3.6, -26.8), (-3.6, -19.2), sz=8); o.label((-3.2, -23.0), '8 ft', 'lm', size=13)
o.dashed((-8, -27.2), (-8, -28.6)); o.dashed((-5, -27.2), (-5, -28.6))
o.arrow((-7.9, -28.2), (-5.1, -28.2), sz=6); o.label((-6.5, -29.2), '3 ft', size=12)
o.dashed((-8.2, -24), (-9.6, -24)); o.dashed((-8.2, -27), (-9.6, -27))
o.arrow((-9.2, -26.9), (-9.2, -24.1), sz=6); o.label((-10.0, -25.5), '3 ft', 'rm', size=12)
ax, ay = -5 + 1.0 * 0.69, -19 - 1.0 * 0.72
o.arrow((-5 + 0.69 * 1.2, -19 - 0.72 * 1.2), (16 + 0.69 * 1.2, -0.72 * 1.2)); o.label((8.4, -12.6), '28 ft', size=15)
o.arrow((17.2, 0.2), (17.2, 7.8), sz=8); o.label((17.6, 4.0), '8 ft', 'lm', size=13)
o.dashed((16.2, 0), (17.6, 0), col=GUIDE)
o.arrow((8.8, 0.2), (8.8, 7.8), sz=8); o.label((9.2, 4.0), '8 ft', 'lm', size=13)
o.arrow((0.9, -7.8), (0.9, -0.2), sz=8); o.label((1.3, -4.0), '8 ft', 'lm', size=13)
o.dashed((0.2, -8), (1.3, -8), col=GUIDE); o.dashed((0.2, 0), (1.3, 0), col=GUIDE)
o.arrow((-7.85, -9.0), (-0.15, -9.0), sz=8); o.label((-4.0, -10.1), '8 ft', size=13)
o.dashed((0, -8.2), (0, -9.4), col=GUIDE)
o.arrow((21.9, 8.2), (21.9, 15.8), sz=8); o.label((22.3, 12.0), '8 ft', 'lm', size=13)
o.arrow((3.0, 8.2), (3.0, 15.8), sz=8); o.label((3.4, 12.0), '8 ft', 'lm', size=13)
o.arrow((1.8, 16.2), (1.8, 20.8), sz=7); o.label((2.2, 18.5), '5 ft', 'lm', size=12)
o.arrow((-13.9, 8), (-0.15, 8)); o.label((-7.0, 8.9), '14 ft', size=14)
o.arrow((T['T7'][0] + LO, 16.2), (T['T7'][0] + LO, 20.8), sz=7); o.label((T['T7'][0] + LO - 0.5, 18.5), '5 ft', 'rm', size=12)
o.arrow((-12.9, 15.0), (-8.1, 15.0), sz=7); o.label((-10.5, 13.7), '5 ft', size=12)
o.d.text((14, o.H - 34), 'Dotted lines show where T3 to T5 (bracketed) and T6 point. Each wall is 8 ft wide.', font=F(13), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'T3 to T5 stand 1 ft apart edge to edge, each 1 ft farther uprange than the target to its right.', font=F(13), fill=gray, anchor='lm')

def hdim(s, x0, x1, z, label, z0=(4.3, 4.3), size=14):
    for xx, zz in zip((x0, x1), z0):
        gx, gy0 = s.U(xx, 0, zz); _, gy1 = s.U(xx, 0, z + 0.3)
        for yy in range(int(gy1), int(gy0), 8): s.d.line((gx, yy, gx, min(yy + 4, gy0)), fill=GUIDE, width=2)
    (ax, ay), (bx, by) = s.U(x0, 0, z), s.U(x1, 0, z)
    s.d.line((ax + 2, ay, bx - 2, by), fill=amber, width=3)
    s.head((ax + 1, ay), (bx, by), amber, 7); s.head((bx - 1, by), (ax, ay), amber, 7)
    s._segs.append(((ax, ay), (bx, by), 'arrow', s._tick()))
    s.d.text(((ax + bx) / 2, ay - 5), label, font=F(size), fill=amber, anchor='mb')

def face_wall(s, x0, x1, label=None):
    q = [s.U(x0, 0, 0), s.U(x1, 0, 0), s.U(x1, 0, 6), s.U(x0, 0, 6)]
    s.d.polygon(q, fill=(150, 153, 148, 235)); s.d.line(q + [q[0]], fill=(232, 234, 228), width=2)
    if label: fx, fy = s.U((x0 + x1) / 2, 0, 3); s.d.text((fx, fy), label, font=F(14), fill=(40, 44, 42), anchor='mm')

HE, LE = geom(1.0, 1.9)
TE = place(HE, LE)
# ---------------- T1 and T2, enlarged ----------------
a = Scene(280, 30, 810, 240, 'T1 and T2, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)
a.d.line((*a.U(-21.5, 0, 0), *a.U(-10.5, 0, 0)), fill=(120, 140, 132), width=2)
for n in ('T1', 'T2'): tgt(a, n, TE[n][0], 0, size=16, below=True)
face_wall(a, -16, -11, 'left cross wall')
hdim(a, TE['T1'][0] + HE, TE['T2'][0] - HE, 6.4, '1 ft'); hdim(a, TE['T2'][0] + HE, -16, 6.4, '1 ft', (4.3, 6.08))
a.d.text((14, a.H - 16), 'Front view, looking downrange.', font=F(14), fill=gray, anchor='lm')

# ---------------- T7 to T12, enlarged ----------------
b = Scene(290, 18, 236, 236, 'T7 to T12, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)   # one caption line (T8's hard cover is in the setup notes, user 2026-11-24)
b.d.line((*b.U(-12.0, 0, 0), *b.U(21.8, 0, 0)), fill=(120, 140, 132), width=2)
for n in ('T7', 'T9', 'T10', 'T12'): tgt(b, n, TE[n][0], 0, size=14, below=True)
for n in ('T8', 'T11'): tgt(b, n, TE[n][0], 0, size=14, below=True)          # behind a wall end: drawn first, the wall covers its edge
face_wall(b, -8, 0, 'W4'); face_wall(b, 8, 16, 'right wall')
hdim(b, TE['T7'][0] + LE, -8, 6.4, '1 ft', (1.0, 6.08), size=13)
hdim(b, TE['T8'][0] + HE, TE['T9'][0] - HE, 6.4, '2 ft', size=13)
hdim(b, TE['T10'][0] + HE, 8, 6.4, '1 ft', (4.3, 6.08), size=13)
hdim(b, TE['T11'][0] + HE, TE['T12'][0] - HE, 6.4, '1 ft', size=13)
b.d.text((14, b.H - 16), 'Front view, looking downrange; the middle walls are left out.', font=F(14), fill=gray, anchor='lm')
stack([o.img, a.img, b.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-24-08-setup.png')
