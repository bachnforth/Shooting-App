# CM 24-01 Can You Strong and Weak Hand. Built on scene.py: one whole-stage drawing at true height (open floor).
# Feet: x across the range with the centerline at 0, y downrange from the shooting area's front edge.
# Printed numbers kept as printed: shooting area 3 ft x 3 ft; T2 and T3 10 ft downrange, their inside stand ends 1 ft either side of the
# centerline; T1 and T4 6 ft downrange, 4 ft either side of the centerline; targets 5 ft to the top of the head; no-shoots upside down,
# 8 inches below the shoulders.
# Interpretations (see QC_TRACKER.md): distances run from the front of the shooting area along the centerline; T1 and T4 are turned to
# face the shooting area and measured to the inside end of their stand's base bar (where it meets the inside leg); the X-less white
# no-shoots in the brief's picture sit on T2 and T3.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
LEG = 0.73                                         # a stand leg's centre from the target centre (tw=1.9)
GUIDE = (150, 160, 154, 200)
NS_DROP = (SHOULDER_Y - 5) * 5.2 / 207 + 8 / 12    # shoulders plus 8 inches
YI, YO_ = 10, 6
LZ = 5.45                                          # T1/T4 label height (ft): straight legs stand them as tall as T2/T3 (measured)

o = Scene(740, 34, 330, 660, YO=-5, zs=1.0, tw=1.9)
o.grid(-12, 12, -5, 14)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((-2.0, -1.5), 'Shooting area', 'rm', size=15, col=gray)
o.dashed((0, 0.2), (0, YI - 0.2), col=(150, 160, 154, 170))
# guides first, so they pass behind the targets
o.dashed((-1.7, 0), (-3.4, 0), col=GUIDE)
o.dashed((-3.75, YO_), (-2.4, YO_), col=GUIDE)                  # T1's row, where the 6 ft ends (the left 4 ft is not drawn)
o.dashed((1.5, -3), (3.4, -3), col=GUIDE); o.dashed((1.7, 0), (3.4, 0), col=GUIDE)
for sx in (-1, 1):
    x = sx * (1 + LEG)
    o.target(x, YI, ''); o.ns_face(x, YI, drop=NS_DROP, inverted=True)
    px, py = o.U(x, YI, 5.2); o.d.text((px, py - 4), 'T2' if sx < 0 else 'T3', font=F(20), fill=light, anchor='mb')
# straight legs at the cant first approved, each by its measured inside foot, which is its back foot (they face in toward the centerline)
# (user, 2026-11-24, the 18-09 rule). No aim lines (D17): the facing is in the setup notes.
o.target(-4, YO_, '', cant='R', straight_legs=True, foot='back'); o.target(4, YO_, '', cant='L', straight_legs=True, foot='back')
for x, n in ((-4.6, 'T1'), (4.6, 'T4')):
    px, py = o.U(x, YO_, LZ); o.d.text((px, py - 4), n, font=F(20), fill=light, anchor='mb')
# dimensions
o.arrow((0, 0.3), (0, YI - 0.1)); o.label((0.3, 3.0), '10 ft', 'lm', size=18)
# mirrored stage (user, 2026-11-22, the 99-10 rule): side distances on the right only, the 6 ft depth on the left
o.arrow((0.05, YI), (0.95, YI), sz=7); o.label((0.5, YI + 0.7), '1 ft', size=14)
o.arrow((0.1, YO_), (3.95, YO_), sz=9); o.label((2.0, YO_ + 0.8), '4 ft', size=17)
o.arrow((-3.0, 0.2), (-3.0, YO_ - 0.05), sz=9); o.label((-3.4, 3.0), '6 ft', 'rm', size=17)
o.dashed((-1.5, -3), (-1.5, -4.6)); o.dashed((1.5, -3), (1.5, -4.6)); o.arrow((-1.42, -4.2), (1.42, -4.2), sz=8); o.label((0, -5.0), '3 ft', size=16)
o.arrow((3.0, -2.9), (3.0, -0.1), sz=8); o.label((3.4, -1.5), '3 ft', 'lm', size=16)
o.d.text((14, o.H - 16), 'Target placement is mirrored across the centerline.', font=F(14), fill=gray, anchor='lm')
stack([o.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-24-01-setup.png')
