"""Cuts the top cartridge out of the app's loaded-magazine picture (assets/ui/magazine-loaded-card-v2.png, the one the Magazine
loadout card shows) for the magazine loading screen (pwa/loading-magazine.mjs): the loading screen drops copies of this very round
into the empty magazine picture, so both stay the app's own artwork. Writes pwa/loading/magazine-round.png and its place in the
loaded picture. Rerun it if the magazine pictures are redrawn."""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
LOADED = ROOT / 'assets/ui/magazine-loaded-card-v2.png'
OUT = ROOT / 'pwa/loading'

im = Image.open(LOADED).convert('RGBA')
px = im.load()
W, H = im.size

def orange(p):
    r, g, b, _ = p
    return r > 150 and r - b > 90 and g > 60

# the round: every orange pixel in the top of the picture, plus the dark outline pixels touching it
TOP = 26
core = {(x, y) for y in range(TOP) for x in range(W) if orange(px[x, y])}
keep = set(core)
for (x, y) in core:
    for dx in (-2, -1, 0, 1, 2):
        for dy in (-2, -1, 0, 1, 2):
            X, Y = x + dx, y + dy
            if 0 <= X < W and 0 <= Y < TOP and (X, Y) not in keep:
                r, g, b, _ = px[X, Y]
                if max(r, g, b) < 75 and abs(r - 24) + abs(g - 33) + abs(b - 29) > 12:  # outline, not the card background
                    keep.add((X, Y))
xs = [x for x, _ in keep]; ys = [y for _, y in keep]
x0, y0, x1, y1 = min(xs), min(ys), max(xs) + 1, max(ys) + 1
sprite = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 0, 0, 0))
for (x, y) in keep:
    sprite.putpixel((x - x0, y - y0), px[x, y])
OUT.mkdir(exist_ok=True)
sprite.save(OUT / 'magazine-round.png')
(OUT / 'magazine-round.json').write_text(json.dumps({'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0, 'picture': [W, H]}) + '\n')
print('round', x0, y0, x1 - x0, y1 - y0)
