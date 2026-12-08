"""Cardboard brown for every USPSA / IPSC target in the setup drawings (user, 2026-12-08: "change the appearance to all the
USPSA/ipsc targets in the app to a cardboard brown color").

The hue is the tap-to-score target's cardboard (uspsa_tap_target.py, CARD = (196, 160, 112)). Each gray pixel keeps its exact
lightness (the mean of R, G and B), so every lightness test in scene.py (the face found as pixels lighter than 100, outlines darker
than 50) finds the same pixels as on the gray art, and hard covers, no-shoots and turned targets land exactly where they did. The dark
D-zone ring becomes dark cardboard, the face light cardboard; black outlines, hard covers and white no-shoots are not touched.

DARK darkens the brown as a whole (1 = the tap target's cardboard as first drawn; 0.75 since the user chose sample C on 2026-12-08). Every lightness test that finds a target's parts
(scene.py, s_standard_targets.py) measures the art at DARK = 1, so a darker brown moves nothing. To preview another shade without
changing this file, set CARDBOARD_DARK, e.g. CARDBOARD_DARK=0.8.

Run once to rebuild the art (reads the gray originals kept in this folder):
    python3 tools/setup-graphics/cardboard.py
"""
import os
import numpy as np
from PIL import Image, ImageDraw

CARD = (196, 160, 112)
K = np.array(CARD, float) / (sum(CARD) / 3)           # the brown's share of each channel, averaging 1 (lightness kept)
DARK = float(os.environ.get('CARDBOARD_DARK', 0.75))   # two shades darker than the tap target's first cardboard (user's pick C, 2026-12-08)


def shade(color):
    """A fixed cardboard color (the tap target's, the icon's) at the chosen darkness; alpha kept."""
    return tuple(int(round(v * DARK)) for v in color[:3]) + tuple(color[3:])


def tint_array(rgb, mask=None, dark=None):
    """rgb: H x W x 3 array of gray art. Returns it in cardboard brown at lightness x DARK (dark overrides); pixels darker than 50
    (outlines) unchanged."""
    rgb = np.asarray(rgb, float); L = rgb.mean(axis=-1, keepdims=True)
    strength = np.clip((250 - L) / 70, 0.4, 1.0)      # full brown up to 180, fading toward cream in the bright bevel
    out = (L + strength * (L * K - L)) * (DARK if dark is None else dark)
    keep = (L[..., 0] < 50)
    if mask is not None: keep |= ~mask
    out[keep] = rgb[keep]
    return np.clip(np.round(out), 0, 255).astype(np.uint8)


def tint(color):
    """One RGB or RGBA color, tinted the same way (for art drawn with fixed colors, like the IPSC Classic)."""
    rgb = tint_array(np.array(color[:3], float)[None, None, :])[0, 0]
    return tuple(int(v) for v in rgb) + tuple(color[3:])


def _grow(m, n):
    for _ in range(n):
        g = m.copy(); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]; m = g
    return m


def upright_plate_mask(size):
    """The plate of the upright art (the face, the D-zone ring and the head box), not the corner posts or the legs. Measured in the
    art's crop coordinates (scene.py: crop (14, 10, ...), RING_OUTLINE and the head box rows 5-23 from column 40 to 83)."""
    ring = [(12, 23), (111, 23), (118, 31), (118, 84), (96, 106), (27, 106), (5, 84), (5, 31)]
    m = Image.new('L', size, 0); d = ImageDraw.Draw(m)
    d.polygon([(x + 14, y + 10) for x, y in ring], fill=255)
    d.rectangle((40 + 14, 5 + 10, 83 + 14, 23 + 10), fill=255)
    return _grow(np.array(m) > 0, 2)


def canted_plate_mask(arr):
    """The plate of the turned art: the upright plate outline mapped onto it with the affine fit scene.py uses for hard covers on a
    turned target (eight matching corners of the light face, _UP upright -> _CA turned)."""
    UP = [(40, 5), (82, 5), (21, 33), (103, 33), (21, 72), (103, 72), (43, 92), (82, 92)]
    CA = [(48, 8), (83, 3), (28, 40), (102, 27), (28, 83), (100, 70), (46, 97), (84, 90)]
    A = np.array([[x, y, 1] for x, y in UP], float)
    cx, cy = (np.linalg.lstsq(A, np.array([p[i] for p in CA], float), rcond=None)[0] for i in (0, 1))
    f = lambda x, y: (cx[0] * x + cx[1] * y + cx[2], cy[0] * x + cy[1] * y + cy[2])
    ring = [(12, 23), (111, 23), (118, 31), (118, 84), (96, 106), (27, 106), (5, 84), (5, 31)]
    head = [(40, 5), (83, 5), (83, 23), (40, 23)]
    m = Image.new('L', (arr.shape[1], arr.shape[0]), 0); d = ImageDraw.Draw(m)
    d.polygon([f(x, y) for x, y in ring], fill=255); d.polygon([f(x, y) for x, y in head], fill=255)
    return _grow(np.array(m) > 0, 2)


def make_sprite(kind, dark=None):
    """The 'standard' (upright) or 'canted' target art in cardboard brown, from the gray original kept in this folder."""
    src = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uspsa-target-gray.png' if kind == 'standard' else 'uspsa-target-canted-gray.png')
    arr = np.array(Image.open(src).convert('RGBA'))
    mask = upright_plate_mask(arr.shape[1::-1]) if kind == 'standard' else canted_plate_mask(arr)
    arr[..., :3] = tint_array(arr[..., :3], mask, dark)
    return Image.fromarray(arr, 'RGBA').copy()     # .copy(): fromarray's image is read-only, and scene.py draws into the canted art


def build():
    for kind in ('standard', 'canted'):
        out = f'assets/ui/uspsa-target-trex-{kind}.png'
        make_sprite(kind).save(out); print(out)


if __name__ == '__main__':
    build()
