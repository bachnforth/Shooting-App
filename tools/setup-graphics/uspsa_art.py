# Builds uspsa-target-stand-hd.png: the app's USPSA target on its stand, redrawn as shapes 8x larger than the 155 px traced art
# (uspsa-target-gray.png), so the Standards' enlarged target pictures stay sharp on a phone (app review S11, user 2026-12-12: "I'm ok
# with you redrawing for the USPSA target artwork. Do the best job that you can."). Same canvas as the art crop scene.py uses
# (125 x 207 px = 1.9 ft wide x 5.2 ft tall), every part measured on the traced art: the head box (columns 40-84, rows 5-24), the light
# face with its bright bevel, the dark D-zone rim (the ring polygon), the two posts with their light caps, the crossbar, and the dark
# edge around everything. Drawn symmetric on the center line (the traced art leans a pixel or two left). The plate is in cardboard
# brown (the traced art's own colors, the shade of every other target); the stand stays gray.
#     python3 tools/setup-graphics/uspsa_art.py
import sys; sys.path.insert(0, 'tools/setup-graphics')
from PIL import Image, ImageDraw, ImageFilter

K = 8
W, H = 125, 207
C = 62.5                                          # the center line, art px


def sym(pts):
    """Right half (x measured from the center line) mirrored into a closed outline, clockwise from the top."""
    right = [(C + dx, y) for dx, y in pts]
    left = [(C - dx, y) for dx, y in reversed(pts)]
    return right + left


def S(pts): return [(x * K, y * K) for x, y in pts]


EDGE = (17, 24, 18, 255)                          # the dark edge around every part (the traced art's halo)
BLACK = (6, 8, 6, 255)
# colors sampled from the brown traced art (assets/ui/uspsa-target-trex-standard.png), so the redraw matches every other target
FACE, BEVEL = (132, 108, 76, 255), (192, 171, 144, 255)
RIM = (62, 51, 36, 255)
POST, POST_HI, CAP = (103, 102, 94, 255), (150, 145, 136, 255), (166, 158, 144, 255)

# outlines in art px (right half, x from the center line)
HEAD_FACE = [(22, 5), (22, 24.5), (41.5, 32.5), (41.5, 72), (23.5, 90.5)]                    # the light face, head box and body
PLATE = [(50, 23.5), (57, 30), (57, 84.5), (35, 107)]                                      # the dark D-zone rim
PLATE_TOP = [(C + 50, 23.5), (C - 50, 23.5)]

img = Image.new('RGBA', (W * K, H * K), (0, 0, 0, 0))
d = ImageDraw.Draw(img)

# the stand: two posts (light left edge, dark right edge, a light cap on top) and the crossbar between them
POSTS = [(8, 17, 18.5, 204), (106.5, 17, 117, 204)]
BAR = (18.5, 136.5, 106.5, 147.5)
halo = Image.new('L', img.size, 0); hd = ImageDraw.Draw(halo)
for x0, y0, x1, y1 in POSTS + [BAR]: hd.rectangle(S([(x0, y0), (x1, y1)]), fill=255)
hd.polygon(S(sym(PLATE) + PLATE_TOP), fill=255); hd.polygon(S(sym(HEAD_FACE)), fill=255)
halo = halo.filter(ImageFilter.MaxFilter(2 * 3 * K + 1)).filter(ImageFilter.GaussianBlur(K * 0.6))
edge = Image.new('RGBA', img.size, EDGE); edge.putalpha(halo); img.alpha_composite(edge)
d = ImageDraw.Draw(img)
for x0, y0, x1, y1 in POSTS:
    d.rectangle(S([(x0, y0), (x1, y1)]), fill=POST, outline=BLACK, width=K)
    d.rectangle(S([(x0 + 1, y0 + 1), (x0 + 2.4, y1 - 1)]), fill=POST_HI)               # light left edge
    d.rectangle(S([(x1 - 2.4, y0 + 1), (x1 - 1, y1 - 1)]), fill=POST_HI)               # light right edge, as on the traced art
    d.rectangle(S([(x0 + 1, y0 + 1), (x1 - 1, y0 + 6)]), fill=CAP)                     # the cap above the plate
d.rectangle(S([(BAR[0], BAR[1]), (BAR[2], BAR[3])]), fill=(80, 80, 73, 255), outline=BLACK, width=K)
d.rectangle(S([(BAR[0], BAR[1] + 0.8), (BAR[2], BAR[1] + 2.6)]), fill=(210, 204, 194, 255))   # the bar's lit top edge
d.rectangle(S([(BAR[0], BAR[3] - 2.2), (BAR[2], BAR[3] - 1)]), fill=(104, 102, 94, 255))

# the plate: dark D-zone rim with a lighter cut edge, then the light face with its bright bevel and a dark rim line
d.polygon(S(sym(PLATE) + PLATE_TOP), fill=RIM)
d.line(S(sym(PLATE) + PLATE_TOP + [sym(PLATE)[0]]), fill=BLACK, width=int(1.2 * K), joint='curve')
edge_hi = [(49.2, 24.6), (55.9, 30.6), (55.9, 84), (34.5, 105.9)]                          # the plate's lighter cut edge
d.line(S(sym(edge_hi) + [sym(edge_hi)[0]]), fill=(104, 85, 60, 255), width=int(1.3 * K), joint='curve')
d.polygon(S(sym(HEAD_FACE)), fill=FACE)
d.line(S(sym(HEAD_FACE) + [sym(HEAD_FACE)[0]]), fill=BLACK, width=int(1.6 * K), joint='curve')    # the cut between face and rim
bevel = [(dx - 1.6, y + (1.6 if i == 0 else 0)) for i, (dx, y) in enumerate(HEAD_FACE)]
bevel[-1] = (bevel[-1][0] + 0.6, bevel[-1][1] - 1.4)
d.line(S(sym(bevel) + [sym(bevel)[0]]), fill=BEVEL, width=int(1.7 * K), joint='curve')

out = 'tools/setup-graphics/uspsa-target-stand-hd.png'
img.save(out); print(out, img.size)
