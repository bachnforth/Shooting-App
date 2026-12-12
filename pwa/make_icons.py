"""Draws the home-screen icon at the sizes iPhone and browsers ask for: a cardboard USPSA target with six hits in the A zone, on the
app's dark green (user, 2026-12-08: "change the app icon to a Target with 6 rounds in the a-zone"). The target is the tap-to-score
target's (tools/setup-graphics/uspsa_tap_target.py): the same outline and zones from src/data/uspsaTargetZones.json and the same
cardboard colors, without the zone letters. The holes are drawn about three times a 9 mm hole so they still show at 180 px.
    python3 pwa/make_icons.py
"""
import json
import os
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools' / 'setup-graphics'))
from cardboard import shade   # the cardboard at the app's chosen darkness (cardboard.DARK)

Z = json.load(open(ROOT / 'src' / 'data' / 'uspsaTargetZones.json'))
BG = (16, 23, 20)
CARD, CARD_DARK, LINE, BORDER = (shade(c) for c in ((196, 160, 112), (178, 142, 96), (92, 70, 44), (140, 108, 70)))
HOLE, GREASE = (26, 19, 13), shade((112, 82, 52))

N = 2048                                   # drawn large, then shrunk for smooth edges
TH = 0.86 * N                              # target height on the icon
K = TH / Z['height']                       # px per cm
OX, OY = (N - Z['width'] * K) / 2, (N - TH) / 2
P = lambda poly: [(OX + x * K, OY + y * K) for x, y in poly]

img = Image.new('RGB', (N, N), BG)
d = ImageDraw.Draw(img)
d.polygon(P(Z['outline']), fill=BORDER)                      # the non-scoring border shows as a darker rim
inner = Image.new('L', (N, N), 0); ImageDraw.Draw(inner).polygon(P(Z['outline']), fill=255)
inner = inner.filter(ImageFilter.MinFilter(2 * round(Z['border'] * K * 1.6) + 1))   # border drawn a little wider so it reads small
img.paste(CARD_DARK, (0, 0), inner)
c = Image.new('L', (N, N), 0); cm = ImageDraw.Draw(c); cm.polygon(P(Z['bodyC']), fill=255); cm.polygon(P(Z['head']), fill=255)
img.paste(CARD, (0, 0), Image.composite(c, Image.new('L', (N, N), 0), inner))
for name in ('bodyC', 'bodyA', 'headA'):
    p = P(Z[name]); d.line(p + [p[0]], fill=LINE, width=round(0.35 * K), joint='curve')

# six hits in the body A zone (15-30 cm across, 20-48 cm down): a natural group around its middle
R = 1.35                                                     # hole radius in cm (a 9 mm hole is 0.45)
HITS = ((20.4, 29.2), (24.6, 28.1), (26.2, 32.6), (21.6, 33.9), (23.9, 36.4), (19.2, 37.8))
for x, y in HITS:
    cx, cy = OX + x * K, OY + y * K
    g = (R + 0.45) * K; d.ellipse((cx - g, cy - g, cx + g, cy + g), fill=GREASE)
    r = R * K; d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=HOLE)

out = Path(os.environ.get('ICON_DIR', Path(__file__).parent / 'icons'))   # ICON_DIR: write somewhere else (a preview)
out.mkdir(exist_ok=True)
for size in (180, 192, 512):
    img.resize((size, size), Image.LANCZOS).save(out / f'icon-{size}.png', optimize=True)
# The loading screen (pwa/loading-screen.mjs) builds this same target, so it reads the colors and hits from here.
hexc = lambda c: '#%02x%02x%02x' % c
json.dump({'card': hexc(CARD), 'cardDark': hexc(CARD_DARK), 'line': hexc(LINE), 'border': hexc(BORDER), 'hole': hexc(HOLE),
           'grease': hexc(GREASE), 'holeRadius': R, 'greaseWidth': 0.45, 'hits': HITS, 'background': hexc(BG)},
          open(out / 'icon-target.json', 'w'), indent=1)
print('icons written to', out)
