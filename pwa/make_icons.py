"""Draws the home-screen icon (amber target on the app's dark green) at the sizes iPhone and browsers ask for."""
from pathlib import Path
from PIL import Image, ImageDraw

BG, AMBER, TEXT = (16, 23, 20), (229, 169, 78), (242, 245, 240)
S = 2048  # draw large, then shrink for smooth edges
img = Image.new("RGB", (S, S), BG)
d = ImageDraw.Draw(img)
c = S / 2
for r, w in [(700, 70), (480, 70), (260, 70)]:
    d.ellipse([c - r, c - r, c + r, c + r], outline=AMBER, width=w)
d.ellipse([c - 95, c - 95, c + 95, c + 95], fill=AMBER)
for a, b in [((c, c - 880), (c, c - 340)), ((c, c + 340), (c, c + 880)),
             ((c - 880, c), (c - 340, c)), ((c + 340, c), (c + 880, c))]:
    d.line([a, b], fill=TEXT, width=56)

out = Path(__file__).parent / "icons"
out.mkdir(exist_ok=True)
for size in (180, 192, 512):
    img.resize((size, size), Image.LANCZOS).save(out / f"icon-{size}.png", optimize=True)
