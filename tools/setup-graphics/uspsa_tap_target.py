"""Draws the USPSA target used for tap-on-target scoring (assets/ui/uspsa-tap-target.png) from the zone outlines in
src/data/uspsaTargetZones.json, so the picture and the app's scoring always use the same numbers. Run after changing the JSON."""
import json
import os

from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
Z = json.load(open(os.path.join(ROOT, 'src', 'data', 'uspsaTargetZones.json')))
S = 12  # pixels per cm (the app shows it at about 3-4 px per cm; drawn large so it stays sharp)
W, H = int(Z['width'] * S), int(Z['height'] * S)

CARD = (196, 160, 112, 255)       # cardboard
CARD_DARK = (178, 142, 96, 255)   # D zone, a touch darker so the zones read at a glance
LINE = (92, 70, 44, 255)          # perforation lines
LABEL = (110, 84, 52, 255)


def pts(poly):
    return [(x * S, y * S) for x, y in poly]


img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
d.polygon(pts(Z['body']), fill=CARD_DARK)
d.polygon(pts(Z['head']), fill=CARD)
d.polygon(pts(Z['bodyC']), fill=CARD)
for name in ('body', 'head', 'bodyC', 'bodyA', 'headA'):
    p = pts(Z[name]); d.line(p + [p[0]], fill=LINE, width=3 if name in ('body', 'head') else 2)


def label(text, x, y):
    d.text((x * S, y * S), text, fill=LABEL, anchor='mm', font_size=int(2.2 * S))


label('A', 22.5, 36); label('A', 22.5, 4); label('C', 22.5, 62); label('C', 22.5, 11); label('D', 4.5, 40); label('D', 40.5, 40)
out = os.path.join(ROOT, 'assets', 'ui', 'uspsa-tap-target.png')
img.save(out)
print('saved', os.path.abspath(out), img.size, 'aspect', round(W / H, 4))
