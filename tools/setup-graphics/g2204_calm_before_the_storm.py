# CM 22-04 Calm Before the Storm. Built on scene.py: one whole-stage drawing at true height.
# Feet: x across the range with the centerline at 0, y downrange from the shooting area's rear fault line.
# Printed numbers kept as printed: shooting area 3 ft x 3 ft; the table's edge 1 ft from the shooting area; targets 25 ft away; the side
# targets' inside stand legs 3 ft from the centerline; targets 5 ft at the shoulders; centre array: the no-shoot's top 2 inches below the
# top of the upper target's lower A-zone perforation, the lower target's top 2 inches below the no-shoot's shoulders.
# Interpretations (see QC_TRACKER.md): the 25 ft runs from the middle of the shooting area (where the brief's arrow ends) to the target
# row; the shooting area is centred on the centerline; the table is 3 ft x 3 ft, centred (its size is not printed); T1's and T4's hard
# covers are traced from the brief's picture (T1 below a line from its left shoulder to its bottom right, T4 the mirror image); the
# centre array's no-shoot is upright and stapled between its two targets on one stand.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
LEG = 0.73
HALF = 56.5 / 125 * 1.9
GUIDE = (150, 160, 154, 200)
PXV = 207 / 5.2                                   # target-art pixels per foot, up
MID, ROW = 1.5, 26.5                              # the middle of the shooting area; the target row, 25 ft beyond it
XS = 3 + LEG                                      # side targets' centres: inside legs 3 ft from the centerline
NS_DROP = (TOP_OF_A - 5) / PXV + 2 / 12           # no-shoot head top: 2 in below the upper target's A-zone top
T3_DROP = NS_DROP + (SHOULDER_Y - 5) / PXV + 2 / 12   # lower target's head top: 2 in below the no-shoot's shoulders

def table(s, x0, x1, y0, y1, h=2.5):
    col = (150, 140, 120)
    for (lx, ly) in ((x0 + 0.15, y0 + 0.15), (x1 - 0.15, y0 + 0.15), (x0 + 0.15, y1 - 0.15), (x1 - 0.15, y1 - 0.15)):
        s.d.line((*s.U(lx, ly, 0), *s.U(lx, ly, h)), fill=(110, 104, 92), width=3)
    s.d.polygon([s.U(x0, y0, h), s.U(x1, y0, h), s.U(x1, y1, h), s.U(x0, y1, h)], fill=col, outline=(220, 214, 196))

def chair(s, x, y):                                # a folding chair as a floor outline (the brief's overhead view): seat, and its back on the rear side
    s.poly([(x - 0.7, y - 0.55), (x + 0.7, y - 0.55), (x + 0.7, y + 0.75), (x - 0.7, y + 0.75)], fill=(46, 50, 48, 255), outline=(150, 156, 152))
    s.poly([(x - 0.8, y - 0.85), (x + 0.8, y - 0.85), (x + 0.8, y - 0.55), (x - 0.8, y - 0.55)], fill=(110, 116, 112, 255), outline=(170, 176, 172))

o = Scene(800, 30, 390, 758, YO=-4, dep=0.6, zs=1.0, tw=1.9)
o.grid(-10, 8, -4, 28)
o.area([(-1.5, 0), (1.5, 0), (1.5, 3), (-1.5, 3)])
chair(o, 0, -1.2)
lx_, ly_ = o.U(1.9, -1.2); o.d.text((lx_, ly_), 'chair', font=F(14), fill=gray, anchor='lm')
o.dashed((0, 7.4), (0, ROW - 0.4), col=(150, 160, 154, 170))
o.label((0.5, 13), 'centerline', 'lm', size=14, col=gray)
# guides first, so they pass behind targets and the table
o.dashed((-1.7, MID), (-7.4, MID), col=GUIDE); o.dashed((-XS - LEG - 0.2, ROW), (-7.4, ROW), col=GUIDE)
o.dashed((1.7, 0), (3.4, 0), col=GUIDE); o.dashed((1.7, 3), (3.4, 3), col=GUIDE); o.dashed((1.7, 4), (3.4, 4), col=GUIDE)
for sx in (-1, 1): o.dashed((sx * 3, ROW), (sx * 3, ROW - 2.6), col=GUIDE)
o.target(-XS, ROW, 'T1', cover='diagm'); o.target(XS, ROW, 'T4', cover='diag')
o.target(0, ROW, '', shadow=True); o.ns_face(0, ROW, drop=NS_DROP); o.target(0, ROW - 0.05, '', drop=T3_DROP, shadow=False)
px, py = o.U(0, ROW, 5.2); o.d.text((px, py - 4), 'T2', font=F(26), fill=light, anchor='mb')
px, py = o.U(HALF + 0.25, ROW, 5.2 - T3_DROP - 1.0); o.d.text((px, py), 'T3', font=F(22), fill=light, anchor='lm')
table(o, -1.5, 1.5, 4, 7)
lx_, ly_ = o.U(1.7, 6.2, 2.5); o.d.text((lx_, ly_), 'table', font=F(13), fill=gray, anchor='lm')
# dimensions
o.arrow((-7.0, MID + 0.3), (-7.0, ROW - 0.3)); o.label((-7.5, 14), '25 ft', 'rm')
o.arrow((3.0, 3.08), (3.0, 3.92), sz=6); o.label((3.8, 3.5), '1 ft', 'lm', size=16)
o.arrow((3.0, 0.1), (3.0, 2.9), sz=7); o.label((3.8, 1.5), '3 ft', 'lm', size=17)
for sx in (-1, 1):
    o.arrow((sx * 0.08, ROW - 2.2), (sx * 2.92, ROW - 2.2), sz=8); o.label((sx * 1.5, ROW - 3.3), '3 ft', size=17)
o.dashed((-1.5, 0), (-1.5, -2.9)); o.dashed((1.5, 0), (1.5, -2.9)); o.arrow((-1.42, -2.5), (1.42, -2.5), sz=8); o.label((0, -3.5), '3 ft', size=17)
stack([o.img], 'assets/ui/uspsa-22-04-setup.png')
