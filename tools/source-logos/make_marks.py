# Source marks for the list tiles (app review S14 look): the logo's symbol only, filled in the accent gold (229, 169, 78) on a clear
# 90 x 90 tile, the symbol fitted to the tile. Originals are the user's pictures in this folder (2026-12-14).
#   python3 tools/source-logos/make_marks.py
from PIL import Image, ImageDraw, ImageFilter
GOLD = (229, 169, 78)

def mark(src, out, box, pick, close=0, keep=None):
    im = Image.open(src).convert('RGB').crop(box)
    m = Image.new('L', im.size)
    m.putdata([pick(*p) for p in im.get_flattened_data()])
    if keep:  # only inside this outline (crop coordinates): leaves out lettering set close around the symbol
        k = Image.new('L', m.size); ImageDraw.Draw(k).polygon(keep, fill=255); m = Image.composite(m, Image.new('L', m.size), k)
    if close: m = m.filter(ImageFilter.MaxFilter(close)).filter(ImageFilter.MinFilter(close))  # fill the print texture's specks
    m = m.crop(m.getbbox())
    w, h = m.size; s = 90 / max(w, h)
    m = m.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)
    tile = Image.new('RGBA', (90, 90), GOLD + (0,))
    a = Image.new('L', (90, 90)); a.paste(m, ((90 - m.size[0]) // 2, (90 - m.size[1]) // 2))
    tile.putalpha(a); tile.save(out); print(out, m.size)

clamp = lambda v: max(0, min(255, int(v)))
# Gateway Defense: the orange arch and lightning bolt on dark gray (redness = red minus blue)
mark('tools/source-logos/gateway-defense-original.jpg', 'assets/ui/source-logos/gateway-defense.png', (0, 0, 240, 312),
     lambda r, g, b: clamp((r - b - 40) * 2.2))
# PSTG: the crosshair with its three hits, orange and black on white (anything not white)
mark('tools/source-logos/pstg-original.jpg', 'assets/ui/source-logos/pstg.png', (60, 180, 212, 338),
     lambda r, g, b: clamp((235 - min(r, g, b)) * 2.0))
# Velox Training Group: the white anvil on black, its rough print texture filled in
mark('tools/source-logos/velox-training-group-original.jpg', 'assets/ui/source-logos/velox-training-group.png', (400, 405, 820, 584),
     lambda r, g, b: clamp((min(r, g, b) - 60) * 1.6), close=7)
# SpecTrain: the white triangle with its three round badges (rifle, pistol, precision rifle), without the FORTUNA / FORTES / JUVAT
# lettering around it (user's screenshot of the white-on-dark logo, 2026-12-14)
mark('tools/source-logos/spectrain-original.jpg', 'assets/ui/source-logos/spectrain.png', (425, 50, 750, 415),
     lambda r, g, b: clamp((min(r, g, b) - 150) * 3), keep=[(6, 12), (6, 354), (318, 182)])
# Modern Samurai Project: the samurai helmet and mask, without the lettered ring around them (user's logo, 2026-12-14); its light
# shading becomes gold, its dark lines stay clear
mark('tools/source-logos/modern-samurai-project-original.jpg', 'assets/ui/source-logos/modern-samurai-project.png', (132, 36, 284, 240),
     lambda r, g, b: clamp((r - 95) * 2.5),
     keep=[(62, 0), (90, 0), (104, 30), (140, 52), (152, 110), (136, 150), (118, 204), (34, 204), (16, 150), (0, 110), (12, 52), (48, 30)])
