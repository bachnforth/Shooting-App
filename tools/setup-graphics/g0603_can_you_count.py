# CM 06-03 Can You Count. Built on scene.py: one whole-stage drawing at true height.
# Feet: x across the range with the centerline at 0, y up-range from the up-range edge of Box A (the 10 ft line).
# Printed numbers kept as printed: back row (T2, T3) 10 ft from Box A, front row (T1, T4) 4 ft in front of it, T2 and T3 1 ft either
# side of the centerline, T1 and T4 4 ft either side, Box A 3 ft x 3 ft; shoulders T1/T4 4 ft, T2/T3 5 ft; T1/T4 angled 45 degrees.
# Interpretations (see QC_TRACKER.md): the 1 ft runs to T2's and T3's plate edges and the 4 ft to T1's and T4's inside stand legs;
# T1 and T4 face in toward the centerline and downrange; each has a no-shoot on its outer side whose C-zone perforation overlays
# the target's, its bottom level with the target's bottom (so it overlaps the target by the width of the D zone on each side).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
PX = 1.9 / 125
P, C = 56.5 * PX, 41 * PX                  # half widths: plate, C zone
LEG = 0.73
GUIDE = (150, 160, 154, 200)
BACK, FRONT, EDGE_A = 10, 6, 0
T2X = 1 + P                                # T2 / T3: plate edges 1 ft from the centerline
T1X = 4 + LEG                              # T1 / T4: inside legs 4 ft from the centerline
NSX = T1X + 2 * P - 2 * (P - C)            # no-shoot centre: its C-zone line on the target's

o = Scene(660, 30, 420, 590, YO=-4, zs=1.0, tw=1.9)   # 20 px taller for the aim-line caption; the drawing does not move
o.grid(-12, 12, -4, 12)
o.dashed((0, -3.0), (0, BACK - 2.4), col=(150, 160, 154, 170)); o.dashed((0, BACK - 1.3), (0, BACK + 0.8), col=(150, 160, 154, 170))   # broken around the two 1 ft labels
o.label((0.5, 0.8), 'centerline', 'lm', size=14, col=gray)
o.dashed((-10.6, BACK), (8.5, BACK), col=GUIDE); o.dashed((-8.6, FRONT), (8.5, FRONT), col=GUIDE)
o.dashed((-10.6, EDGE_A), (-1.5, EDGE_A), col=GUIDE)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
# T1 and T4: straight legs at the cant first approved (user, 2026-11-24, the 18-09 rule), each by its measured inside leg, which is its back
# leg (they face in toward the centerline and downrange). Aim lines at exactly the brief's 45 degrees from the centerline, from the middle
# of each stand to where they meet the centerline (user, 2026-11-24); drawn before the targets.
T14 = {'T1': dict(cant='R', foot='back'), 'T4': dict(cant='L', foot='back')}
LABELS = [o.d.textbbox(o.U(sx * 2.0, FRONT - 1.0), '4 ft', font=F(18), anchor='mm') for sx in (-1, 1)] + \
         [o.d.textbbox(o.U(0.5, 0.8), 'centerline', font=F(14), anchor='lm')]   # no aim dot on these labels
for nm, sx in (('T1', -1), ('T4', 1)):
    mx, my = o.target(sx * 4.0, FRONT, None, drop=1.0, straight_legs=True, ns_dx=0, dry=True, **T14[nm])
    o.aim_line((mx, my), (0, my - abs(mx)), avoid=LABELS)
o.label((2.0, -1.5), 'Box A', 'lm', size=17, col=light)
o.target(-T2X, BACK, 'T2'); o.target(T2X, BACK, 'T3')
for sx in (-1, 1):                         # 1 ft from the centerline to T2's / T3's plate edge
    e = sx * 1.0
    o.dashed((e, BACK), (e, BACK - 1.4))
    o.arrow((sx * 0.04, BACK - 1.1), (e - sx * 0.04, BACK - 1.1), sz=8); o.label((sx * 0.5 - 0.1, BACK - 1.85), '1 ft', size=16)
# T1 and T4 are turned 45 degrees in toward the centerline: the canted target art, each with its no-shoot on the outer side
NS_DX = -(NSX - T1X) / PX                  # no-shoot offset along the plate, in target-art pixels (outer side)
o.target(-4.0, FRONT, '', drop=1.0, straight_legs=True, ns_dx=NS_DX, **T14['T1'])
o.target(4.0, FRONT, '', drop=1.0, straight_legs=True, ns_dx=NS_DX, **T14['T4'])
o.label((-T1X + 1.0, FRONT + 6.0), 'T1', size=24, col=light); o.label((T1X + 0.9, FRONT + 6.0), 'T4', size=24, col=light)
DIM4 = FRONT - 0.2                         # the 4 ft arrows just in front of the row, above where the aim lines start (user, 2026-11-24)
for sx in (-1, 1):                         # 4 ft from the centerline to T1's / T4's inside leg
    lx = sx * 4.0
    o.dashed((lx, FRONT), (lx, DIM4 - 0.3))
    o.arrow((sx * 0.06, DIM4), (lx - sx * 0.06, DIM4)); o.label((sx * 2.0, DIM4 - 0.8), '4 ft', size=18)
o.arrow((-8.6, FRONT + 0.2), (-8.6, BACK - 0.2), sz=9); o.label((-9.0, 8), '4 ft', 'rm', size=18)
o.arrow((-10.6, EDGE_A + 0.2), (-10.6, BACK - 0.2)); o.label((-11.0, 4), '10 ft', 'rm', size=18)
o.d.text((14, o.H - 34), 'T1 and T4 are angled at 45 degrees from the centerline.', font=F(14), fill=gray, anchor='lm')   # the brief's wording (user, 2026-11-24)
o.d.text((14, o.H - 14), 'Box A is 3 ft x 3 ft.', font=F(14), fill=gray, anchor='lm')
stack([o.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-06-03-setup.png')
