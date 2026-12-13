# Target pictures for the one-target Standards whose scoring zones are not the plain USPSA zones (user, 2026-12-08: "For standards
# such as the candle challenge/norstar, etc., please just provide a visual example of what the target should look like with the
# modified scoring zones"). They replace the whole-course sketches removed the same day; each is the old sketch's "Target (enlarged)"
# view (s_candle_challenge.py, s_norstar_tier_one.py, s_wilson_5x5.py; J3 and P1T drawn the same way), cropped to the target face.
# Sizes and placement as approved in the old sketches: cards at true paper size on a USPSA target; A6 centered on the head, A4 top one
# inch below the shoulder line, A5 centered on the A4; the 3x5 card and the 4x4 head zone centered in the head box; the IDPA target and
# its zones from idpa_art.py.
# Usage: python3 tools/setup-graphics/s_standard_targets.py   (writes all five into assets/ui)
import sys; sys.path.insert(0, 'tools/setup-graphics')
import scene
Z = 2                                     # drawn twice the first size, sharp on a phone (app review S11, user 2026-12-12)
scene.W = 530 * Z
from scene import *

S = 150 * Z                               # px per foot
TOP = 24 * Z                              # margin above the target
CX = 160 * Z                              # the target's center line, labels to its right
LEADER_END = 1.02                         # ft right of center where every leader ends
CARD = (244, 244, 238); EDGE = (30, 34, 32); LEAD = (200, 206, 200)
A4W, A4H = 210 / 304.8, 297 / 304.8
A5W, A5H = 148 / 304.8, 210 / 304.8
A6W, A6H = 105 / 304.8, 148 / 304.8
HEAD = 5.2 * (1 - 17 / 207)               # head center (USPSA art: 207 px tall, head center row 17)
A4T = 5.2 * (1 - 29 / 207) - 1 / 12       # A4 top: one inch below the shoulder line (row 29)
A4C = A4T - A4H / 2
A6X, A4X = 0, 0                           # the redrawn art is symmetric on its center line (the traced art leaned left)
FACE_BOTTOM = 5.2 * (1 - 108 / 207)       # crop just below the face


USP_HD = Image.open('tools/setup-graphics/uspsa-target-stand-hd.png')   # uspsa_art.py: the target redrawn 8x (app review S11)


def usp_scene(cx=CX):
    # the target art is pasted where Scene.target puts it (1.9 ft wide, 5.2 ft tall, feet on the floor line), from the 8x redraw so the
    # enlarged picture stays sharp
    e = Scene(TOP + round(5.2 * S) + 4 * Z, S, cx, TOP + round(5.2 * S), YO=0, dep=0.0, zs=1.0, tw=1.9)
    e.U = lambda x, y, z=0: (e.OX + x * e.S, e.OY - z * e.S)
    sp = USP_HD.resize((round(1.9 * S), round(5.2 * S)), Image.LANCZOS)
    e.img.paste(sp, (round(e.OX - sp.width / 2), round(e.OY - sp.height)), sp)
    return e


def head_center(e):
    """The head's center (x ft, z ft) measured on the drawn art (user, 2026-12-08: J3 and P1T "look a bit off center to the right"
    when centered on the target's center line: the art's head sits 3 px left of it and its middle 4 px below row 14)."""
    import numpy as np
    from cardboard import DARK
    lum = np.array(e.img.convert('RGB')).mean(axis=2) / DARK               # lightness as at full cardboard (mean of R, G, B; cardboard.DARK)
    px = {(x, y): lum[y, x] for y in range(lum.shape[0]) for x in range(lum.shape[1])}
    CX = round(e.OX)                                                        # the target's center line in this picture
    top = next(y for y in range(e.H) if px[CX, y] > 120)
    spans = []
    for y in range(top, top + 200 * Z):
        lit = [x for x in range(CX - 90 * Z, CX + 90 * Z + 1) if px[x, y] > 120]          # the head's light outline, left and right
        if not lit: break
        l, r = min(lit), max(lit)
        if spans and r - l > 1.15 * (spans[0][1] - spans[0][0]): break      # the shoulders
        spans.append((l, r))
    bottom = top + len(spans) - 1
    x = sum(l + r for l, r in spans) / (2 * len(spans))
    return (x - e.OX) / e.S, (e.OY - (top + bottom) / 2) / e.S


def card(e, w, h, zc, cx=0):
    (l, b), (r, t) = e.U(cx - w / 2, 0, zc - h / 2), e.U(cx + w / 2, 0, zc + h / 2)
    e.d.rectangle((round(l), round(t), round(r), round(b)), fill=CARD, outline=EDGE, width=3 * Z)


def leader(e, z, edge_x, name, end=LEADER_END):
    x0, y0 = e.U(edge_x, 0, z); x1, _ = e.U(end, 0, z)
    e.d.line((x0, y0, x1, y0), fill=LEAD, width=3 * Z)
    e.d.ellipse((x0 - 4 * Z, y0 - 4 * Z, x0 + 4 * Z, y0 + 4 * Z), fill=LEAD)
    rows = name.split('\n')                # a long name goes on two lines, stacked on the leader's height
    for i, row in enumerate(rows):
        e.d.text((x1 + 8 * Z, y0 + (i - (len(rows) - 1) / 2) * 29 * Z), row, font=F(26 * Z), fill=light, anchor='lm')


def save(e, out):
    bottom = round(e.U(0, 0, FACE_BOTTOM)[1]) + 16 * Z
    stack([e.img.crop((0, 0, scene.W, bottom))], out)


# Norstar Tier 1 Challenge: A6 on the head, A4 on the body
e = usp_scene()
card(e, A6W, A6H, HEAD, A6X); card(e, A4W, A4H, A4C, A4X)
leader(e, HEAD, A6X + A6W / 2, 'A6'); leader(e, A4C, A4X + A4W / 2, 'A4')
save(e, 'assets/ui/norstar-tier-one-target.png')

# Candle Challenge: A6 on the head, A4 on the body, A5 centered on the A4 (the A4 leader ends on its own edge above the A5)
e = usp_scene()
card(e, A6W, A6H, HEAD, A6X); card(e, A4W, A4H, A4C, A4X); card(e, A5W, A5H, A4C, A4X)
leader(e, HEAD, A6X + A6W / 2, 'A6'); leader(e, A4T - 0.07, A4X + A4W / 2, 'A4'); leader(e, A4C, A4X + A5W / 2, 'A5')
save(e, 'assets/ui/candle-challenge-target.png')

# J3 Tactical Pistol Standards: the 3x5 card (5 in wide, 3 in high) centered on the head. The target is centered in the picture (user,
# 2026-12-09: "please center the sketch on J3"); its one label is at head height, where only the stand's posts reach out (to 0.81 ft),
# so the leader ends at 0.9 ft and "3×5 card" still fits to the right.
e = usp_scene(scene.W // 2); hx, hz = head_center(e)
card(e, 5 / 12, 3 / 12, hz, hx)
leader(e, hz, hx + 5 / 24, '3×5 card', end=0.9)
save(e, 'assets/ui/j3-pistol-standards-target.png')

# P1T Elite Performance Standards: the 4x4 head zone centered on the head. The target is centered in the picture like J3 (user,
# 2026-12-13: "Can you fix the centering of this image"); "4×4 head zone" is too long for one line there, so it goes on two lines
# ("4×4" over "head zone") at the end of a leader that stops at 0.82 ft, just past the right post, so the text keeps clear of the post and the picture's edge.
e = usp_scene(scene.W // 2); hx, hz = head_center(e)
card(e, 4 / 12, 4 / 12, hz, hx)
leader(e, hz, hx + 4 / 24, '4×4\nhead zone', end=0.82)
save(e, 'assets/ui/p1t-elite-standards-target.png')

# Wilson 5x5 Skill Test: the IDPA target with its zones named (s_wilson_5x5.py's enlarged view)
art = Image.open('tools/setup-graphics/idpa-target-stand.png')
kx, ky = 1.9 * S / 125, 5.2 * S / 207
big = art.resize((round(125 * kx), round(207 * ky)), Image.LANCZOS).crop((0, 0, round(125 * kx), round(108 * ky)))
e = Scene(big.height + TOP + 16 * Z, S, CX, 0, YO=0, dep=0.0, zs=1.0, tw=1.9)
bx0, by0 = round(scene.W / 2 - big.width / 2), TOP
e.img.paste(big, (bx0, by0), big)
X0, PW, PH = (125 - 1.5 / (1.9 / 125)) / 2, 1.5 / (1.9 / 125), 2.5 / (5.2 / 207)
for fx, fy, name in ((0.493, 0.105, '−0'), (0.496, 0.428, '−0'), (0.497, 0.25, '−1'), (0.497, 0.66, '−1'), (0.075, 0.5, '−3'), (0.925, 0.5, '−3')):
    e.d.text((bx0 + (X0 + fx * PW) * kx, by0 + fy * PH * ky), name, font=F(30 * Z), fill=(236, 238, 232), anchor='mm')
stack([e.img], 'assets/ui/wilson-5x5-target.png')
