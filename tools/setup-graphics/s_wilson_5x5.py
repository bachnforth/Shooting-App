# Wilson 5x5 Skill Test. Built on scene.py: one whole-course drawing at true height, the AP / J3 standards look.
# Feet: x across the range with the centerline at 0, y downrange from the firing line.
# Printed numbers kept as printed: one IDPA silhouette 10 yd from the firing line.
# The IDPA target (Scene.idpa; art built by idpa_art.py, outline and zones traced from the target pictured on the Lucky Gunner sheet)
# is drawn in the shared USPSA art's look (dark -3 rim, light -1 face, the USPSA stand) at the IDPA target's true size, 18 x 30 in.
# Interpretations (see QC_TRACKER.md): no target height is given; the face top is drawn as high as the USPSA art's top (5.2 ft) and no
# height is written in the app; the firing position drawn as a 6 ft line.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/wilson-5x5-setup.png'
GUIDE = (150, 160, 154, 200)
ROW = 30                                  # the target, 10 yd from the firing line

o = Scene(400, 21, 330, 345, YO=-3, dep=0.3, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-12, 12, -3, 32)
o.dashed((0, 0.6), (0, ROW - 0.6), col=(150, 160, 154, 170))
o.label((0.5, 10), 'centerline', 'lm', size=13, col=gray)
o.area([(-3, -0.3), (3, -0.3), (3, 0.3), (-3, 0.3)])
o.dashed((-6.8, ROW), (-1.0, ROW), col=GUIDE); o.dashed((-6.8, 0), (-3.2, 0), col=GUIDE)

# the IDPA target on its stand, in the shared USPSA art's look (Scene.idpa, art from idpa_art.py)
o.idpa(0, ROW)

o.arrow((-6.4, 0.4), (-6.4, ROW - 0.4), w=3, sz=10); o.label((-5.9, 15), '10 yd', 'lm', size=15)

# enlarged view: the plate with its zones named (the -0, -1 and -3 zones are too small to read at course scale)
S2 = 150
art = Image.open('tools/setup-graphics/idpa-target-stand.png')
kx, ky = 1.9 * S2 / 125, 5.2 * S2 / 207
big = art.resize((round(125 * kx), round(207 * ky)), Image.LANCZOS).crop((0, 0, round(125 * kx), round(108 * ky)))
e = Scene(big.height + 90, S2, 330, 0, title='Target (enlarged)', YO=0, dep=0.0, zs=1.0, tw=1.9)
bx0, by0 = round(330 - big.width / 2), 62
e.img.paste(big, (bx0, by0), big)
X0, PW, PH = (125 - 1.5 / (1.9 / 125)) / 2, 1.5 / (1.9 / 125), 2.5 / (5.2 / 207)
for fx, fy, name in ((0.493, 0.105, '−0'), (0.496, 0.428, '−0'), (0.497, 0.25, '−1'), (0.497, 0.66, '−1'), (0.075, 0.5, '−3'), (0.925, 0.5, '−3')):
    e.d.text((bx0 + (X0 + fx * PW) * kx, by0 + fy * PH * ky), name, font=F(20), fill=(236, 238, 232), anchor='mm')
stack([o.img, e.img], out)
