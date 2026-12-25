"""Draws the USPSA target used for tap-on-target scoring (assets/ui/uspsa-tap-target.png) from the zone outlines in
src/data/uspsaTargetZones.json, so the picture and the app's scoring always use the same numbers. Run after changing the JSON.
The pictures are the whole cardboard: the outline is the outer scoring line, and the non-scoring border lies outside it, so every picture
reaches `border` cm past the zones on each side (HitPatterns.tsx draws it that much larger, so the zones sit where the hits are scored)."""
import json
import math
import os
import sys

from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cardboard import shade   # the cardboard at the app's chosen darkness (cardboard.DARK), as in every setup drawing

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
Z = json.load(open(os.path.join(ROOT, 'src', 'data', 'uspsaTargetZones.json')))
S = 12  # pixels per cm (the app shows it at about 3-4 px per cm; drawn large so it stays sharp)
RIM = Z['border']  # the non-scoring border, outside the scoring lines
W, H = int((Z['width'] + 2 * RIM) * S), int((Z['height'] + 2 * RIM) * S)

CARD = shade((196, 160, 112, 255))       # cardboard
CARD_DARK = shade((178, 142, 96, 255))   # D zone, a touch darker so the zones read at a glance
LINE = shade((92, 70, 44, 255))          # perforation lines
BORDER = shade((140, 108, 70, 255))      # non-scoring border
LABEL = shade((110, 84, 52, 255))
NS_FACE, NS_BORDER, NS_EDGE = (240, 240, 234, 255), (206, 206, 199, 255), (34, 36, 32, 255)  # the no-shoot, its own border, its thin dark edge


def pts(poly, drop=0):
    return [((x + RIM) * S, (y + drop + RIM) * S) for x, y in poly]


def outset(poly, by):
    """The outline moved outward by `by` cm on every side, its corners kept square (the cardboard round the scoring lines)."""
    sides = []
    for (ax, ay), (bx, by_) in zip(poly, poly[1:] + poly[:1]):
        length = math.hypot(bx - ax, by_ - ay); nx, ny = (by_ - ay) / length, -(bx - ax) / length   # outward, for a clockwise outline
        sides.append((nx, ny, nx * ax + ny * ay + by))
    out = []
    for (a1, b1, c1), (a2, b2, c2) in zip(sides[-1:] + sides[:-1], sides):
        det = a1 * b2 - a2 * b1; out.append([(c1 * b2 - c2 * b1) / det, (a1 * c2 - a2 * c1) / det])
    return out


CARDBOARD = outset(Z['outline'], RIM)
img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
d.polygon(pts(CARDBOARD), fill=BORDER)   # the whole target; the 0.5 cm non-scoring border shows as a darker rim
d.polygon(pts(Z['outline']), fill=CARD_DARK)
d.polygon(pts(Z['bodyC']), fill=CARD); d.polygon(pts(Z['head']), fill=CARD)
for name in ('bodyC', 'bodyA', 'headA'):
    p = pts(Z[name]); d.line(p + [p[0]], fill=LINE, width=2)


def label(on, text, x, y):
    on.text(((x + RIM) * S, (y + RIM) * S), text, fill=LABEL, anchor='mm', font_size=int(2.2 * S))


for text, x, y in (('A', 22.5, 34), ('A', 22.5, 5), ('C', 22.5, 11.5), ('C', 11, 34), ('C', 34, 34), ('D', 3.8, 40), ('D', 41.2, 40), ('D', 22.5, 67)):
    label(d, text, x, y)
out = os.path.join(ROOT, 'assets', 'ui', 'uspsa-tap-target.png')
img.save(out)
print('saved', os.path.abspath(out), img.size, 'aspect', round(W / H, 4))

# The same target with the app's standard no-shoot (white face the size of a target, thin dark edge) hung over it, lowered by
# noShootDrop cm (Distance Changeup's far target, user 2026-12-05). The picture is taller by the drop, since the no-shoot hangs below.
# Its own non-scoring border is a darker rim too.
drop = Z['noShootDrop']
ns_img = Image.new('RGBA', (W, H + drop * S), (0, 0, 0, 0))
ns_img.paste(img, (0, 0))
nd = ImageDraw.Draw(ns_img)
edge = pts(CARDBOARD, drop)
nd.polygon(edge, fill=NS_BORDER)
nd.polygon(pts(Z['outline'], drop), fill=NS_FACE)
nd.line(edge + [edge[0]], fill=NS_EDGE, width=3)
out_ns = os.path.join(ROOT, 'assets', 'ui', 'uspsa-tap-target-ns.png')
ns_img.save(out_ns)
print('saved', os.path.abspath(out_ns), ns_img.size)

# The same target with hard cover on both sides (Shooting on the Move's first target, p. 197; drawn as Mock Stage Training's T4): the body
# is black left and right of the two hardCover lines, out to the cardboard's edge; the head stays open. One more C label, as the cover
# hides the two beside the A zone.
left, right = Z['hardCover']['left'], Z['hardCover']['right']
neck = max(y for x, y in Z['head']) - RIM   # where the shoulders' cardboard starts
hc_img = img.copy()
sides = Image.new('L', (W, H), 0); sm = ImageDraw.Draw(sides)
top = round((neck + RIM) * S)
sm.rectangle([0, top, round((left + RIM) * S) - 1, H], fill=255); sm.rectangle([round((right + RIM) * S), top, W, H], fill=255)
board = Image.new('L', (W, H), 0); ImageDraw.Draw(board).polygon(pts(CARDBOARD), fill=255)
hc_img.paste(Image.new('RGBA', (W, H), (6, 6, 6, 255)), (0, 0), Image.composite(sides, Image.new('L', (W, H), 0), board))
label(ImageDraw.Draw(hc_img), 'C', 22.5, 54)
out_hc = os.path.join(ROOT, 'assets', 'ui', 'uspsa-tap-target-hc.png')
hc_img.save(out_hc)
print('saved', os.path.abspath(out_hc), hc_img.size)
