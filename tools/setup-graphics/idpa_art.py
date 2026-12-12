# Builds idpa-target-stand.png: an IDPA target in the look of the app's shared USPSA art (user, 2026-11-26: "look more like the standard
# that is already in the app"). Same canvas as the USPSA art crop (125 x 207 px = 1.9 ft wide x 5.2 ft tall) drawn 8x larger for sharp
# enlargements. The plate is the IDPA outline at 18 x 30 in: the -3 zone is the dark rim (as the USPSA art's dark rim), the -1 zone and
# head box the light face, the -0 circles (4 in head, 8 in body) thin lines on the face. The stand (legs and crossbar) is the USPSA art's
# own, narrowed to the plate's width. Outline and zone shapes traced from the target pictured on the Lucky Gunner Wilson 5x5 sheet.
from PIL import Image, ImageDraw
K = 8
W, H = 125, 207
FT_X, FT_Y = 1.9 / W, 5.2 / H                 # feet per art pixel across and up
PW, PH = 1.5 / FT_X, 2.5 / FT_Y               # plate 18 x 30 in, in art pixels
X0 = (W - PW) / 2
OUTLINE = [(0.316, 0), (0.674, 0), (0.674, 0.19), (0.872, 0.19), (1.0, 0.295), (1.0, 0.825), (0.842, 1.0), (0.152, 1.0), (0.0, 0.825),
           (0.0, 0.295), (0.122, 0.19), (0.316, 0.19)]
FACE = [(0.333, 0.012), (0.657, 0.012), (0.657, 0.2), (0.825, 0.293), (0.825, 0.617), (0.66, 0.787), (0.33, 0.787), (0.168, 0.617),
        (0.168, 0.293), (0.333, 0.2)]
# cardboard brown like every USPSA target (app review S11, user 2026-12-12: "Can you make the IDPA target brown like all the others as
# well?"): the USPSA redraw's own colors (uspsa_art.py), rim, face, bevel; the -0 circles a darker brown
DARK, EDGE, LIGHT, HIGHLIGHT, ZONE = (62, 51, 36), (22, 23, 21), (132, 108, 76), (192, 171, 144), (92, 74, 51)


def P(fx, fy): return ((X0 + fx * PW) * K, (fy * PH) * K)


img = Image.new('RGBA', (W * K, H * K), (0, 0, 0, 0))
# the stand: the USPSA art below its plate (legs and crossbar), narrowed to the plate's width
# (from the 8x USPSA redraw, uspsa_art.py, on the same canvas, so the posts stay sharp too)
usp = Image.open('tools/setup-graphics/uspsa-target-stand-hd.png').convert('RGBA')
legs = usp.crop((0, 104 * K, W * K, H * K))
lw = round(PW * 0.97)
legs = legs.resize((lw * K, legs.height), Image.LANCZOS)
top = round(PH - 6) * K                       # tuck the top of the posts behind the plate
img.alpha_composite(legs, (round((W * K - legs.width) / 2), top))
img = img.crop((0, 0, W * K, H * K))
d = ImageDraw.Draw(img)
d.polygon([P(*p) for p in OUTLINE], fill=DARK, outline=EDGE)
d.line([P(*p) for p in OUTLINE + OUTLINE[:1]], fill=EDGE, width=int(1.6 * K), joint='curve')
d.polygon([P(*p) for p in FACE], fill=LIGHT)
d.line([P(*p) for p in FACE + FACE[:1]], fill=HIGHLIGHT, width=int(1.0 * K), joint='curve')
for fx, fy, r_in in ((0.493, 0.105, 2), (0.496, 0.428, 4)):   # -0 circles: 4 in and 8 in across
    cx, cy = P(fx, fy); rx, ry = r_in / 12 / FT_X * K, r_in / 12 / FT_Y * K
    d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), outline=ZONE, width=int(0.7 * K))
img.save('tools/setup-graphics/idpa-target-stand.png')
print(img.size, round(PW, 1), round(PH, 1))
