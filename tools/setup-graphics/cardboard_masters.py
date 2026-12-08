"""Cardboard brown for the targets in the eight setup drawings that have no generator script (the T.REX assessments and XRay Alpha
CQB; user, 2026-12-08). Reads each drawing's gray original from git (commit GRAY, the last one before the cardboard change) and
writes the brown version to assets/ui, so it can be rerun after any change to cardboard.py (its shade, DARK).
Each target's light face is found as a large light-gray area; its bevel (the bright edge) and its dark D-zone ring are the gray
pixels around it, tinted with cardboard.py's brown, lightness kept, as in the scripted drawings. The stand (lighter gray legs and
posts), labels, lines and the amber outlines are not touched. T.REX 50-Round Carbine draws its targets as dark silhouettes; their
faces are lifted to the same light cardboard as the other drawings.
    python3 tools/setup-graphics/cardboard_masters.py
"""
import io
import subprocess
import sys
from collections import deque
import numpy as np
from PIL import Image
sys.path.insert(0, 'tools/setup-graphics')
from cardboard import tint_array, _grow

LIGHT = ['trex-50-pistol-setup', 'trex-carry-pistol-setup', 'trex-close-quarters-rifle-setup', 'trex-intermediate-carbine-setup',
         'trex-scrambler-setup', 'trex-secondary-pistol-setup', 'xray-alpha-cqb-setup-v2']
SILHOUETTE = ['trex-50-carbine-setup']
GRAY = 'cf33fdf'   # the commit before the cardboard change: the gray originals


def components(mask, min_area):
    H, W = mask.shape; seen = np.zeros_like(mask); out = []
    for y0, x0 in zip(*np.nonzero(mask)):
        if seen[y0, x0]: continue
        q = deque([(y0, x0)]); seen[y0, x0] = True; pts = []
        while q:
            y, x = q.popleft(); pts.append((y, x))
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                yy, xx = y + dy, x + dx
                if 0 <= yy < H and 0 <= xx < W and mask[yy, xx] and not seen[yy, xx]: seen[yy, xx] = True; q.append((yy, xx))
        pts = np.array(pts); (y0_, x0_), (y1_, x1_) = pts.min(0), pts.max(0); h, w = y1_ - y0_ + 1, x1_ - x0_ + 1
        # up to 4.5 times as tall as wide: a face covered on both sides shows only its centre strip (T.REX Secondary Pistol)
        if len(pts) >= min_area and 0.6 < h / w < 4.5 and len(pts) / (h * w) > 0.5: out.append(pts)
    return out


def recolor(name, dark):
    path = f'assets/ui/{name}.png'
    gray = subprocess.run(['git', 'show', f'{GRAY}:{path}'], capture_output=True, check=True).stdout
    a = np.array(Image.open(io.BytesIO(gray)).convert('RGB')).astype(float)
    lum = a.mean(axis=2); sat = a.max(axis=2) - a.min(axis=2)
    faces = components(((lum > 55) & (lum < 95) if dark else (lum > 110) & (lum < 215)) & (sat < 22), 300 if dark else 800)
    for pts in faces:
        (y0, x0), (y1, x1) = pts.min(0), pts.max(0); r = round(0.24 * (x1 - x0 + 1))
        Y0, X0, Y1, X1 = max(0, y0 - r - 2), max(0, x0 - r - 2), min(a.shape[0], y1 + r + 3), min(a.shape[1], x1 + r + 3)
        face = np.zeros((Y1 - Y0, X1 - X0), bool); face[pts[:, 0] - Y0, pts[:, 1] - X0] = True
        L, Sa, rgb = lum[Y0:Y1, X0:X1], sat[Y0:Y1, X0:X1], a[Y0:Y1, X0:X1]
        if dark:
            lifted = np.clip(rgb + (143 - 72), 0, 255)                         # the silhouette face up to the art's light face
            rgb[face] = tint_array(lifted)[face]
            continue
        bevel = _grow(face, 4) & (L >= 200) & (Sa < 30)
        ring = _grow(face, r) & (L >= 45) & (L <= 118) & (Sa < 25)
        m = face | bevel | ring
        rgb[m] = tint_array(rgb)[m]
    Image.fromarray(a.astype(np.uint8), 'RGB').save(path); print(path, len(faces), 'targets')


if __name__ == '__main__':
    for n in LIGHT: recolor(n, False)
    for n in SILHOUETTE: recolor(n, True)
