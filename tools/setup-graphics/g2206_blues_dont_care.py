# CM 22-06 Blues Don't Care. Built on scene.py: one whole-stage drawing at true height.
# Feet: x across the range with the centerline at 0, y downrange from the shooting area's front edge.
# Printed numbers kept as printed: shooting area 3 ft x 3 ft; T2 15 ft downrange on the centerline; T1 25 ft downrange, 10 ft from the
# centerline; the mini-popper 30 ft downrange, 5 ft left of the centerline; T3 on the 30 ft line, 5 ft right of the centerline (the brief's
# two "5'" labels sit on either half of the 30 ft line); targets 5 ft to the top; the no-shoot's top 8 inches below T2's top.
# Interpretations (see QC_TRACKER.md): distances run from the front of the shooting area (where the brief's centerline starts), the
# side distances to the targets' inside stand legs and the mini-popper's inside base edge; the no-shoot over T2 is a Classic no-shoot,
# centred, with no stand of its own.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
LEG = 0.73 * 0.85                                 # a Classic stand leg's centre from the target centre
TM = 0.082 * 4.0 * 0.675                          # half width of a mini-popper's base
GUIDE = (150, 160, 154, 200)
Y2, Y1, Y3 = 15, 25, 30
X1 = -(10 + LEG); X3 = 5 + LEG; XP = -(5 + TM)

o = Scene(790, 20, 380, 740, YO=-6, zs=1.0, tw=1.9)
o.grid(-16, 10, -6, 32)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((-2.0, -1.5), 'Shooting area', 'rm', size=15, col=gray)
o.dashed((0, 0.2), (0, Y3 + 0.4), col=(150, 160, 154, 170))
o.label((0.5, 8), 'centerline', 'lm', size=14, col=gray)
# guides first, so they pass behind the targets
o.dashed((-1.7, 0), (-13.4, 0), col=GUIDE); o.dashed((1.7, 0), (8.4, 0), col=GUIDE)
o.dashed((-LEG - 0.2, Y2), (-3.0, Y2), col=GUIDE)
o.dashed((X1 - LEG - 0.2, Y1), (-13.4, Y1), col=GUIDE); o.dashed((X1 + LEG, Y1 - 0.2), (X1 + LEG, Y1 - 2.4), col=GUIDE)
o.dashed((X3 + LEG + 0.2, Y3), (8.4, Y3), col=GUIDE); o.dashed((X3 - LEG, Y3 - 0.2), (X3 - LEG, Y3 - 2.4), col=GUIDE)
o.dashed((XP + TM, Y3 - 0.9), (XP + TM, Y3 - 2.4), col=GUIDE)
o.popper(XP, Y3, '', mini=True); px_, py_ = o.U(XP, Y3, 4.0 * 0.675); o.d.text((px_, py_ - 6), 'P1', font=F(22), fill=light, anchor='mb')
o.classic(X3, Y3, 'T3'); o.classic(X1, Y1, 'T1')
o.classic(0, Y2, 'T2'); o.classic_face(0, Y2, drop=8 / 12)
# dimensions
o.arrow((-2.6, 0.3), (-2.6, Y2 - 0.3)); o.label((-3.0, 7.5), '15 ft', 'rm', size=18)
o.arrow((-13.0, 0.3), (-13.0, Y1 - 0.3)); o.label((-13.4, 12.5), '25 ft', 'rm')
o.arrow((8.0, 0.3), (8.0, Y3 - 0.3)); o.label((8.4, 15), '30 ft', 'lm')
o.arrow((-0.1, Y1 - 2.0), (X1 + LEG + 0.1, Y1 - 2.0)); o.label((X1 / 2, Y1 - 3.2), '10 ft', size=18)
o.arrow((-0.1, Y3 - 2.0), (XP + TM + 0.1, Y3 - 2.0), sz=9); o.label((XP / 2, Y3 - 3.2), '5 ft', size=17)
o.arrow((0.1, Y3 - 2.0), (X3 - LEG - 0.1, Y3 - 2.0), sz=9); o.label((X3 / 2, Y3 - 3.2), '5 ft', size=17)
o.dashed((-1.5, -3), (-1.5, -5.0)); o.dashed((1.5, -3), (1.5, -5.0)); o.arrow((-1.42, -4.6), (1.42, -4.6), sz=8); o.label((0, -5.6), '3 ft', size=17)
o.dashed((1.7, -3), (3.4, -3)); o.arrow((3.0, -2.9), (3.0, -0.1), sz=8); o.label((3.4, -1.5), '3 ft', 'lm', size=17)
# no caption (D14, user, 2026-11-24): the popper type is in the description and the area's size is dimensioned on the drawing; the
# empty band trimmed
o.img = o.img.crop((0, 0, o.img.width, o.H - 28))
stack([o.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-22-06-setup.png')
