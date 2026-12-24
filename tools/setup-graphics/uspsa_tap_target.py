"""Draws the USPSA target used for tap-on-target scoring (assets/ui/uspsa-tap-target.png) from the zone outlines in
src/data/uspsaTargetZones.json, so the picture and the app's scoring always use the same numbers. Run after changing the JSON."""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cardboard import shade   # the cardboard at the app's chosen darkness (cardboard.DARK), as in every setup drawing

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
Z = json.load(open(os.path.join(ROOT, 'src', 'data', 'uspsaTargetZones.json')))
S = 12  # pixels per cm (the app shows it at about 3-4 px per cm; drawn large so it stays sharp)
W, H = int(Z['width'] * S), int(Z['height'] * S)

CARD = shade((196, 160, 112, 255))       # cardboard
CARD_DARK = shade((178, 142, 96, 255))   # D zone, a touch darker so the zones read at a glance
LINE = shade((92, 70, 44, 255))          # perforation lines
BORDER = shade((140, 108, 70, 255))      # non-scoring border
LABEL = shade((110, 84, 52, 255))


def pts(poly):
    return [(x * S, y * S) for x, y in poly]


img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
d.polygon(pts(Z['outline']), fill=BORDER)  # the whole target; the 0.5 cm non-scoring border shows as a darker rim
# the scoring area: the outline drawn again, inset by the border width
# (drawn on a padded canvas, so the edges on the picture's boundary are inset too)
P = 20
inner = Image.new('L', (W + 2 * P, H + 2 * P), 0); ImageDraw.Draw(inner).polygon([(x + P, y + P) for x, y in pts(Z['outline'])], fill=255)
inner = inner.filter(ImageFilter.MinFilter(2 * round(Z['border'] * S) + 1)).crop((P, P, P + W, P + H))
img.paste(Image.new('RGBA', (W, H), CARD_DARK), (0, 0), inner)
c_mask = Image.new('L', (W, H), 0); cm = ImageDraw.Draw(c_mask)
cm.polygon(pts(Z['bodyC']), fill=255); cm.polygon(pts(Z['head']), fill=255)
c_mask = Image.composite(c_mask, Image.new('L', (W, H), 0), inner)
img.paste(Image.new('RGBA', (W, H), CARD), (0, 0), c_mask)
for name in ('bodyC', 'bodyA', 'headA'):
    p = pts(Z[name]); d.line(p + [p[0]], fill=LINE, width=2)


def label(text, x, y):
    d.text((x * S, y * S), text, fill=LABEL, anchor='mm', font_size=int(2.2 * S))


label('A', 22.5, 34); label('A', 22.5, 5); label('C', 22.5, 11.5); label('C', 11, 34); label('C', 34, 34); label('D', 3.8, 40); label('D', 41.2, 40); label('D', 22.5, 67)
out = os.path.join(ROOT, 'assets', 'ui', 'uspsa-tap-target.png')
img.save(out)
print('saved', os.path.abspath(out), img.size, 'aspect', round(W / H, 4))

# The same target with the app's standard no-shoot (white face the size of a target, thin dark edge) hung over it, lowered by
# noShootDrop cm (Distance Changeup's far target, user 2026-12-05). The picture is taller by the drop, since the no-shoot hangs below.
drop = Z['noShootDrop']
ns_img = Image.new('RGBA', (W, int((Z['height'] + drop) * S)), (0, 0, 0, 0))
ns_img.paste(img, (0, 0))
nd = ImageDraw.Draw(ns_img)
ns_pts = [(x * S, (y + drop) * S) for x, y in Z['outline']]
nd.polygon(ns_pts, fill=(240, 240, 234, 255))
nd.line(ns_pts + [ns_pts[0]], fill=(34, 36, 32, 255), width=3)
out_ns = os.path.join(ROOT, 'assets', 'ui', 'uspsa-tap-target-ns.png')
ns_img.save(out_ns)
print('saved', os.path.abspath(out_ns), ns_img.size)

# The same target with hard cover on both sides (Shooting on the Move's first target, p. 197; drawn as Mock Stage Training's T4): the body
# is black left and right of the two hardCover lines, out to the target's edge; the head stays open. One more C label, as the cover hides
# the two beside the A zone.
left, right = Z['hardCover']['left'], Z['hardCover']['right']
neck = max(y for x, y in Z['head'])
hc_img = img.copy()
label_layer = d
d = ImageDraw.Draw(hc_img)
sides = Image.new('L', (W, H), 0); sm = ImageDraw.Draw(sides)
sm.rectangle([0, neck * S, left * S - 1, H], fill=255); sm.rectangle([right * S, neck * S, W, H], fill=255)
body = Image.new('L', (W, H), 0); ImageDraw.Draw(body).polygon(pts(Z['outline']), fill=255)
hc_img.paste(Image.new('RGBA', (W, H), (6, 6, 6, 255)), (0, 0), Image.composite(sides, Image.new('L', (W, H), 0), body))
label('C', 22.5, 54)
d = label_layer
out_hc = os.path.join(ROOT, 'assets', 'ui', 'uspsa-tap-target-hc.png')
hc_img.save(out_hc)
print('saved', os.path.abspath(out_hc), hc_img.size)
