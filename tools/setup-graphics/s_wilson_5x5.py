# Wilson 5x5 Skill Test. Built on scene.py: one whole-course drawing at true height, the AP / J3 standards look.
# Feet: x across the range with the centerline at 0, y downrange from the firing line.
# Printed numbers kept as printed: one IDPA silhouette 10 yd from the firing line.
# The IDPA target art (idpa-target.png) is traced from the target pictured on the Lucky Gunner sheet (rendered at 600 dpi; outline
# filled with the face colour of the shared USPSA art, zone lines kept). Drawn at the IDPA target's true size, 18 x 30 in (the sheet's
# picture has the same 0.6 proportion), on a plain two-leg stand.
# Interpretations (see QC_TRACKER.md): no target height is given; the face top is drawn as high as the USPSA art's top (5.2 ft) and no
# height is written in the app; the firing position drawn as a 6 ft line.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/wilson-5x5-setup.png'
GUIDE = (150, 160, 154, 200)
ROW = 30                                  # the target, 10 yd from the firing line
TW, THT, TOP = 1.5, 2.5, 5.2              # IDPA target 18 x 30 in; top of the face (ft)

o = Scene(400, 21, 330, 345, YO=-3, dep=0.3, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-12, 12, -3, 32)
o.dashed((0, 0.6), (0, ROW - 0.6), col=(150, 160, 154, 170))
o.label((0.5, 10), 'centerline', 'lm', size=13, col=gray)
o.area([(-3, -0.3), (3, -0.3), (3, 0.3), (-3, 0.3)])
o.dashed((-6.8, ROW), (-1.0, ROW), col=GUIDE); o.dashed((-6.8, 0), (-3.2, 0), col=GUIDE)

# the target: soft shadow, two legs up to the face, then the IDPA face at true size
o.shadow_target(0, ROW)
for lx in (-0.45, 0.45):
    (x0, y0), (x1, y1) = o.U(lx, ROW, 0), o.U(lx, ROW, TOP - THT + 0.15)
    o.d.line((x0, y0, x1, y1), fill=(118, 120, 114), width=3)
(x0, y0), (x1, y1) = o.U(-0.45, ROW, 1.2), o.U(0.45, ROW, 1.2)
o.d.line((x0, y0, x1, y1), fill=(118, 120, 114), width=3)
art = Image.open('tools/setup-graphics/idpa-target.png')
(l, t), (r, b) = o.U(-TW / 2, ROW, TOP), o.U(TW / 2, ROW, TOP - THT)
sp = art.resize((round(r - l), round(b - t)), Image.LANCZOS)
o.img.paste(sp, (round(l), round(t)), sp)

o.arrow((-6.4, 0.4), (-6.4, ROW - 0.4), w=3, sz=10); o.label((-5.9, 15), '10 yd', 'lm', size=15)

# enlarged view: the scoring zones (-0, -1, -3) are too small to read at course scale
e = Scene(490, 160, 330, 465, title='Target (enlarged)', YO=0, dep=0.0, zs=1.0, tw=1.9)
big = art.resize((round(TW * e.S), round(THT * e.S)), Image.LANCZOS)
bx0, by0 = round(e.OX - TW * e.S / 2), round(e.OY - THT * e.S)
e.img.paste(big, (bx0, by0), big)
# zone names over the zones, at their places on the art (fractions of its width and height)
for fx, fy, name in ((0.493, 0.105, '−0'), (0.493, 0.428, '−0'), (0.497, 0.250, '−1'), (0.497, 0.633, '−1'), (0.088, 0.455, '−3'), (0.901, 0.455, '−3')):
    e.d.text((bx0 + fx * big.width, by0 + fy * big.height), name, font=F(20), fill=(236, 238, 232), anchor='mm')
stack([o.img, e.img], out)
