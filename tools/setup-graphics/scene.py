"""Shared oblique setup-drawing toolkit (the 03-09 / 25-0x look).
Feet: x right, y downrange from the front of the shooting area. Walls are tall panels, targets stand upright,
dimensions run along the slanted depth lines. Extras used on every stage that has vision barriers:
  grid()            faint floor grid every 4 ft
  shadow_*()        soft ground shadows under stands and walls
  blocked(S, walls) amber shading of the floor that is out of sight from the point S (what the walls hide)
  person(S)         5 ft 10 in silhouette at the start point, for scale
"""
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
import glob, math, sys
sys.path.insert(0, 'tools/setup-graphics')
from angled import cover_sprite
from cardboard import tint, make_sprite as cardboard_sprite   # scene.py has its own make_sprite (covers, no-shoots)
W = 660; SH = -0.17; DEP = 0.8; ZS = 0.75
fb = [p for p in glob.glob('/usr/share/fonts/**/*.ttf', recursive=True) if 'Bold' in p and 'LiberationSans-' in p][0]
F = lambda n: ImageFont.truetype(fb, n)
amber = (246, 173, 40); light = (222, 224, 218); gray = (150, 152, 146); line = (125, 135, 130)
tg = cardboard_sprite('standard').crop((14, 10, 139, 217))   # cardboard brown since 2026-12-08 (cardboard.py; the file assets/ui/uspsa-target-trex-standard.png)
# Every lightness test below (the face lighter than 100, outlines darker than 50) reads the art at full lightness (cardboard.DARK = 1), so
# a darker brown finds exactly the same pixels.
def _tg_lum():
    import numpy as np
    return np.array(cardboard_sprite('standard', dark=1.0).crop((14, 10, 139, 217)))[..., :3].mean(axis=2)
TG_LUM = _tg_lum()
cov_right = cover_sprite(tg); cov_low = cover_sprite(tg, 'low')
# ---- target art helpers (hard covers and the upside-down T5 are built from the brief's own pictures) ----
# The sprite is the app's stylized target: a light cardboard "face" (head box on top, octagon body) on a dark holder
# frame and two legs. Hard covers cover ONLY the face, never the holder.
def _face_mask():
    import numpy as np
    from collections import deque
    arr = np.array(tg); lum = TG_LUM; al = arr[..., 3]
    cand = (al > 150) & (lum > 100); cand[:, :18] = False; cand[:, 108:] = False; cand[97:] = False
    seen = np.zeros(cand.shape, bool); q = deque([(60, 60)]); seen[60, 60] = True
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            yy, xx = y + dy, x + dx
            if 0 <= yy < cand.shape[0] and 0 <= xx < cand.shape[1] and cand[yy, xx] and not seen[yy, xx]:
                seen[yy, xx] = True; q.append((yy, xx))
    for _ in range(2):   # drop stray single pixels on the face edge
        nb = seen[1:-1, 1:-1].astype(int) * 0
        cnt = np.zeros(seen.shape, int)
        cnt[1:-1, 1:-1] = seen[:-2, 1:-1].astype(int) + seen[2:, 1:-1] + seen[1:-1, :-2] + seen[1:-1, 2:]
        seen = seen & (cnt >= 3)
    return seen
_FACE = _face_mask()
_ys, _xs = _FACE.nonzero(); FACE_BOX = (int(_xs.min()), int(_ys.min()), int(_xs.max()), int(_ys.max()))  # x0, y0, x1, y1
STEM_LEFT = int(_xs[_ys < 15].min())          # left edge of the head box
BOTTOM_OF_A = 70                              # y of the bottom of the A zone (64 percent down the target, measured from the brief's picture)
TOP_OF_A = 32                                 # y of the top of the A zone (27 percent down the target, measured from the 25-01 picture)
STEM_RIGHT = 82                               # right edge of the head box (the mirror of STEM_LEFT)
SHOULDER_Y = 25                               # where the head box meets the body
# Outer edge of the dark ring (the D zone) around the face, measured from the art: 45-degree corners at the top, straight
# sides, and a 45-degree chamfer at the bottom that ends at the plate's bottom edge. The corner posts and the legs lie outside it.
RING_OUTLINE = [(12, 23), (111, 23), (118, 31), (118, 84), (96, 106), (27, 106), (5, 84), (5, 31)]
_sprite_cache = {}


def _below_line(x, y, p1, p2):
    return (p2[0] - p1[0]) * (y - p1[1]) - (p2[1] - p1[1]) * (x - p1[0]) < 0


def make_sprite(cover=None, inverted=False, ns_white=False):
    """Target art with an optional hard cover; or the upside-down T5 with the white upright no-shoot hanging over it.
    cover: True/'right' (right of the A zone, approved on 25-02), 'low' (below the A zone), 'diag' (25-08 T1: diagonal
    from the right shoulder to the bottom-left of the base), 'diagm' (its mirror image: from the left shoulder to the bottom-right; 03-07 T2), 'left' (25-08 T3: left of the A zone, stopping at the head box's left edge), 'lowx' (everything below the bottom of the A zone, on the exact ring outline; 25-04 T1), 'highx' (everything below the top of the A zone; 25-01 T4), 'sides' (left AND right of the A zone, leaving only the centre strip; 25-07 T3), 'rside' (right of the A zone, stopping at the head box's right edge, on the exact ring outline; the older True/'right' cover used by 25-02 is looser at the shoulder), 'body' (the whole body below the head; only the head scores; 13-06 T3), 'midx' (everything below the middle of the A zone; 99-57 T3), 'hip' (99-57 T1: below a line from the top of the left shoulder to the top of the right hip, where the side meets the bottom chamfer) and 'hipm' (its mirror image, 99-57 T4)."""
    key = (cover, inverted, ns_white)
    if key in _sprite_cache: return _sprite_cache[key]
    if cover is True or cover == 'right': art = cov_right
    elif cover == 'low': art = cov_low
    elif cover in ('diag', 'diagm', 'left', 'rside', 'lowx', 'sides', 'highx', 'body', 'midx', 'hip', 'hipm'):
        # The dark ring around the light face is the D zone, so a cover runs through it to the outer edge (as on 25-02's T4);
        # the head box, the two corner posts and the legs stay uncovered.
        import numpy as np
        art = tg.copy().convert('RGBA'); px = art.load()
        m = Image.new('L', art.size, 0)
        ImageDraw.Draw(m).polygon(RING_OUTLINE, fill=255); mk = m.load()
        covered = np.zeros((art.size[1], art.size[0]), bool)
        for y in range(art.size[1]):
            for x in range(art.size[0]):
                if not mk[x, y] or px[x, y][3] <= 150: continue
                hit = (y >= (TOP_OF_A + BOTTOM_OF_A) / 2) if cover == 'midx' else _below_line(x, y, (118, 84), (5, 31)) if cover == 'hip' else _below_line(x, y, (118, 31), (5, 84)) if cover == 'hipm' else (y >= 23) if cover == 'body' else (y >= TOP_OF_A) if cover == 'highx' else (x <= STEM_LEFT - 1 or x >= STEM_RIGHT + 2) if cover == 'sides' else (x <= STEM_LEFT - 1) if cover == 'left' else (x >= STEM_RIGHT + 2) if cover == 'rside' else (y >= BOTTOM_OF_A) if cover == 'lowx' else _below_line(x, y, (96, 106), (5, 31)) if cover == 'diagm' else _below_line(x, y, (118, 31), (27, 106))
                if hit: px[x, y] = (6, 6, 6, 255); covered[y, x] = True
        # The art has a thin black outline around the whole target. Against a black cover that outline merges with the cover and
        # makes it look a few pixels bigger than the target, so remove the outline right next to the covered edges: the cover
        # then ends exactly on the plate's edge. The head box, the corner posts and the legs keep their outlines.
        arr = np.array(art); lum = np.where(covered, 6.0, TG_LUM); H_, W_ = covered.shape   # covered pixels are (6, 6, 6)
        near = covered.copy()
        for _ in range(5):
            g = near.copy(); g[1:] |= near[:-1]; g[:-1] |= near[1:]; g[:, 1:] |= near[:, :-1]; g[:, :-1] |= near[:, 1:]; near = g
        yy, xx = np.mgrid[0:H_, 0:W_]
        keep = ((yy < 24) & (xx >= STEM_LEFT - 7) & (xx <= STEM_RIGHT + 7)) | ((yy < 24) & ((xx < 18) | (xx > 105))) | ((yy >= 88) & ((xx < 24) | (xx > 100)))
        clear = near & ~(np.array(m) > 0) & (lum < 50) & (arr[..., 3] > 0) & ~keep
        arr[clear] = (0, 0, 0, 0)
        art = Image.fromarray(arr, 'RGBA')
    else: art = tg
    if inverted:
        import numpy as np
        P = 32; W_, H_ = tg.size
        # the "target" = the light face, the dark D-zone ring around it, and the head box; posts and legs belong to the stand
        ring = Image.new('L', tg.size, 0); ImageDraw.Draw(ring).polygon(RING_OUTLINE, fill=255)
        head = np.zeros_like(_FACE); head[5:23, STEM_LEFT:83] = True       # the head box as a clean rectangle
        U = (np.array(ring) > 0) | head
        sprite = np.array(tg)
        # stand layer: the original with the target (and its dark outline halo) removed
        lum = TG_LUM
        grown = U.copy()
        for _ in range(2):
            g = grown.copy(); g[1:] |= grown[:-1]; g[:-1] |= grown[1:]; g[:, 1:] |= grown[:, :-1]; g[:, :-1] |= grown[:, 1:]; grown = g
        wide = U.copy()
        for _ in range(6):
            g = wide.copy(); g[1:] |= wide[:-1]; g[:-1] |= wide[1:]; g[:, 1:] |= wide[:, :-1]; g[:, :-1] |= wide[:, 1:]; wide = g
        halo = (grown & ~U & (lum < 50)) | (wide & ~U & (np.arange(H_)[:, None] < 22) & (np.arange(W_)[None, :] > 30) & (np.arange(W_)[None, :] < 95))
        stand = sprite.copy(); stand[U | halo] = (0, 0, 0, 0)
        out = Image.new('RGBA', (W_, H_ + P), (0, 0, 0, 0))
        out.alpha_composite(Image.fromarray(stand, 'RGBA'), (0, P))

        def outlined(mask_arr, color_arr, dy):
            """RGBA layer from a mask and colors, moved down by dy rows (plus the padding), with a 1 px dark outline."""
            lay = np.zeros((H_ + P, W_, 4), np.uint8)
            ys, xs = np.nonzero(mask_arr)
            for y, x in zip(ys, xs):
                ty = y + dy + P
                if 0 <= ty < H_ + P: lay[ty, x] = color_arr[y, x] if color_arr is not None else (240, 240, 234, 255)
            op = lay[..., 3] > 0; edge = np.zeros_like(op)
            for dy_, dx_ in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                sh = np.roll(np.roll(op, dy_, 0), dx_, 1); edge |= sh & ~op
            lay[edge] = (34, 36, 32, 255)
            return Image.fromarray(lay, 'RGBA')

        top, bottom, junction = 5, 106, 24
        # the scoring target upside down: flipped about its centre, then moved so the shoulders (the head-box junction) are 3 ft up
        flip_mask = np.zeros_like(U); flip_col = np.zeros_like(sprite)
        for y in range(H_):
            fy = (top + bottom) - y
            if 0 <= fy < H_: flip_mask[fy] = U[y]; flip_col[fy] = sprite[y]
        shift = 97 - ((top + bottom) - junction)
        out.alpha_composite(outlined(flip_mask, flip_col, shift))
        if ns_white:
            # the white no-shoot: an upright target of the same outline, its flat bottom edge 7 in (21 px) above the shoulders
            out.alpha_composite(outlined(U, None, (97 - 21) - bottom))
        art = out
    _sprite_cache[key] = art
    return art

def make_stack_sprite():
    """25-06 T1/T2: two upright targets on one stand with an inverted white no-shoot between them (from the brief's 'T1 & T2 Stack with No
    Shoot' picture, measured in inches at 3.37 px per inch of target): the no-shoot's top edge is 5.5 in below the top of the upper target's
    A zone (13.5 in below its head top), the lower target's head box starts 3 in below that edge (16.5 in below the upper head top), and the
    lower target carries the hard cover below its A zone."""
    import numpy as np
    key = ('stack',)
    if key in _sprite_cache: return _sprite_cache[key]
    PX = 3.37; PAD = 70; W_, H_ = tg.size
    out = Image.new('RGBA', (W_, H_ + PAD), (0, 0, 0, 0))
    ring = Image.new('L', tg.size, 0); ImageDraw.Draw(ring).polygon(RING_OUTLINE, fill=255)
    head = np.zeros(tg.size[::-1], bool); head[5:23, STEM_LEFT:83] = True
    U = (np.array(ring) > 0) | head
    # upper target: the plate and head box only (no stand, no corner posts)
    arr = np.array(tg); upper = np.zeros_like(arr); upper[U] = arr[U]
    grown = U.copy()
    for _ in range(2):
        g = grown.copy(); g[1:] |= grown[:-1]; g[:-1] |= grown[1:]; g[:, 1:] |= grown[:, :-1]; g[:, :-1] |= grown[:, 1:]; grown = g
    halo = grown & ~U & (TG_LUM < 50) & (arr[..., 3] > 0)
    upper[halo] = arr[halo]
    off_lower = int(round(16.5 * PX)); off_white = int(round(13.5 * PX))
    base_y = PAD - off_lower                        # y of the upper target's top in the output
    out.alpha_composite(Image.fromarray(upper, 'RGBA'), (0, base_y))
    # the white inverted no-shoot: the target outline flipped top to bottom, white with a dark edge
    flipU = U[::-1]                                  # flip about the sprite's own height
    top_of_U = np.nonzero(U.any(axis=1))[0].min(); bot_of_U = np.nonzero(U.any(axis=1))[0].max()
    wm = np.zeros((H_ + PAD, W_), bool)
    for y in range(H_):
        if U[y].any():
            fy = (top_of_U + bot_of_U) - y + base_y + off_white
            if 0 <= fy < H_ + PAD: wm[fy] = U[y]
    # (the flipped shape starts where its flat narrow edge is: that edge is the top of the no-shoot)
    wl = np.zeros((H_ + PAD, W_, 4), np.uint8); wl[wm] = (240, 240, 234, 255)
    edge = np.zeros_like(wm)
    for dy_, dx_ in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        edge |= np.roll(np.roll(wm, dy_, 0), dx_, 1) & ~wm
    wl[edge] = (34, 36, 32, 255)
    out.alpha_composite(Image.fromarray(wl, 'RGBA'))
    # the lower target (with its hard cover below the A zone) in front, stand included
    lower = make_sprite('lowx')
    out.alpha_composite(lower, (0, PAD))
    _sprite_cache[key] = out
    return out


def make_ns_sprite(side):
    """25-05 T2 / T3: a USPSA target with a white no-shoot beside it. The no-shoot is the same silhouette, level at the shoulders, and
    its near edge lines up with the far side of the target's lower A zone: 0.665 of a target width over to the right (T2, side 'R')
    or the left (T3, side 'L'). The canvas is padded on both sides so the stand stays centred."""
    import numpy as np
    key = ('ns', side)
    if key in _sprite_cache: return _sprite_cache[key]
    SHIFT = 75; W_, H_ = tg.size
    out = Image.new('RGBA', (W_ + 2 * SHIFT, H_), (0, 0, 0, 0))
    out.alpha_composite(tg, (SHIFT, 0))
    ring = Image.new('L', tg.size, 0); ImageDraw.Draw(ring).polygon(RING_OUTLINE, fill=255)
    head = np.zeros(tg.size[::-1], bool); head[5:23, STEM_LEFT:83] = True
    U = (np.array(ring) > 0) | head
    ox = SHIFT + (SHIFT if side == 'R' else -SHIFT)
    lay = np.zeros((H_, W_ + 2 * SHIFT, 4), np.uint8); lay[:, ox:ox + W_][U] = (240, 240, 234, 255)
    op = lay[..., 3] > 0; edge = np.zeros_like(op)
    for dy_, dx_ in ((1, 0), (-1, 0), (0, 1), (0, -1)): edge |= np.roll(np.roll(op, dy_, 0), dx_, 1) & ~op
    lay[edge] = (34, 36, 32, 255)
    out.alpha_composite(Image.fromarray(lay, 'RGBA'))
    _sprite_cache[key] = out
    return out


def make_classic_sprite(white=False, cover=None):
    """06-05: an IPSC Classic target on the app's stand, traced from the user's photo of a real one (2026-10-16): 1.28 times as tall as
    wide, long 45-degree corners (a third of the width across and a third of the height down), an elongated-octagon A zone and a C zone
    inside a D-zone border. Same width as the metric plate (both 18 in), top at the metric head-top height (5 ft). The stand is the
    metric art's, drawn 85 percent as wide so targets set edge to edge do not tangle their legs. white=True gives a Classic no-shoot.
    cover: 'diag' (08-02 T1: black below a line from the right shoulder to the bottom-left corner of the straight side) or 'diagm' (its mirror)."""
    import numpy as np
    key = ('classic2', white, cover)
    if key in _sprite_cache: return _sprite_cache[key]
    W_, H_ = tg.size
    ring = Image.new('L', tg.size, 0); ImageDraw.Draw(ring).polygon(RING_OUTLINE, fill=255)
    head = np.zeros((H_, W_), bool); head[5:23, STEM_LEFT:83] = True
    U = (np.array(ring) > 0) | head
    sprite = np.array(tg); lum = sprite[..., :3].mean(axis=2)
    grown = U.copy()
    for _ in range(2):
        g = grown.copy(); g[1:] |= grown[:-1]; g[:-1] |= grown[1:]; g[:, 1:] |= grown[:, :-1]; g[:, :-1] |= grown[:, 1:]; grown = g
    # the stand: the metric art's two posts and crossbar (rows 115 down), with the posts carried up behind the plate so they hold it
    stand = sprite.copy(); stand[:115] = (0, 0, 0, 0)
    post = stand[118].copy(); cols = post[:, 3] > 0
    for yy in range(40, 118): stand[yy][cols] = post[cols]
    st = Image.fromarray(stand, 'RGBA'); sw = int(W_ * 0.85)
    out = Image.new('RGBA', (W_, H_), (0, 0, 0, 0)); out.alpha_composite(st.resize((sw, H_), Image.LANCZOS), ((W_ - sw) // 2, 0))
    # plate geometry in art pixels: 65.8 per ft across, 39.8 per ft down; u, v are shares of the plate's width and height
    X0, PW, Y0, PH = 5, 113, 5, 87.6
    def P(u, v): return (X0 + u * PW, Y0 + v * PH)
    outer = [P(.334, 0), P(.666, 0), P(1, .327), P(1, .666), P(.666, 1), P(.334, 1), P(0, .666), P(0, .327)]
    czone = [P(.335, .02), P(.665, .02), P(.829, .327), P(.829, .578), P(.66, .778), P(.34, .778), P(.171, .578), P(.171, .327)]
    azone = [P(.446, .05), P(.554, .05), P(.666, .138), P(.666, .481), P(.554, .606), P(.446, .606), P(.334, .481), P(.334, .138)]
    d = ImageDraw.Draw(out)
    if white:
        d.polygon(outer, fill=(240, 240, 234, 255), outline=(34, 36, 32, 255))
        line_col = (196, 198, 190, 255)
    else:
        # cardboard brown like the metric art (user, 2026-12-08), each gray's lightness kept (cardboard.py)
        d.polygon(outer, fill=tint((68, 69, 62, 255)), outline=(20, 24, 20, 255))  # D zone (dark border, as on the metric art)
        d.polygon(czone, fill=tint((148, 146, 139, 255)))                           # C zone (light face)
        line_col = tint((104, 102, 95, 255))
    pts = azone + [azone[0]]                                                       # A zone: a dotted perforation line
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(x2 - x1, y2 - y1) // 3))
        for i in range(0, n, 2):
            t0, t1 = i / n, min(1, (i + 1) / n)
            d.line((x1 + (x2 - x1) * t0, y1 + (y2 - y1) * t0, x1 + (x2 - x1) * t1, y1 + (y2 - y1) * t1), fill=line_col, width=1)
    if cover in ('diag', 'diagm'):                                               # the hard cover, on the plate's exact outline
        (ax_, ay_), (bx_, by_) = (P(1, .327), P(0, .666)) if cover == 'diag' else (P(0, .327), P(1, .666))
        m = Image.new('L', (W_, H_), 0); ImageDraw.Draw(m).polygon(outer, fill=255)
        hp = Image.new('L', (W_, H_), 0); ImageDraw.Draw(hp).polygon([(ax_, ay_), (bx_, by_), (bx_, H_), (ax_, H_)], fill=255)
        mk = Image.fromarray((np.array(m) > 0) & (np.array(hp) > 0))
        out.paste(Image.new('RGBA', (W_, H_), (8, 8, 8, 255)), (0, 0), mk.convert('L'))
    if white:
        cpts = czone + [czone[0]]
        for (x1, y1), (x2, y2) in zip(cpts, cpts[1:]):
            n = max(1, int(math.hypot(x2 - x1, y2 - y1) // 3))
            for i in range(0, n, 2):
                t0, t1 = i / n, min(1, (i + 1) / n)
                d.line((x1 + (x2 - x1) * t0, y1 + (y2 - y1) * t0, x1 + (x2 - x1) * t1, y1 + (y2 - y1) * t1), fill=line_col, width=1)
    _sprite_cache[key] = out
    return out


def ns_face_art():
    """The app's standard no-shoot (03-08, 06-05; user's preference 2026-10-16): a white face exactly the size of a target (full
    outline: head box, body and the dark-ring area), a thin dark edge, no stand. Same canvas as the target art, so it scales the same."""
    import numpy as np
    key = 'nsface_full'
    if key not in _sprite_cache:
        ring = Image.new('L', tg.size, 0); ImageDraw.Draw(ring).polygon(RING_OUTLINE, fill=255)
        head = np.zeros(tg.size[::-1], bool); head[5:23, STEM_LEFT:83] = True
        op = (np.array(ring) > 0) | head
        lay = np.zeros((*tg.size[::-1], 4), np.uint8); lay[op] = (240, 240, 234, 255)
        edge = np.zeros_like(op)
        for dy_, dx_ in ((1, 0), (-1, 0), (0, 1), (0, -1)): edge |= np.roll(np.roll(op, dy_, 0), dx_, 1) & ~op
        lay[edge] = (34, 36, 32, 255)
        _sprite_cache[key] = Image.fromarray(lay, 'RGBA')
    return _sprite_cache[key]


# ---- canted (turned) target, cut from the approved T.REX Close Quarters Rifle drawing (user's request 2026-10-16) ----
# It faces right; mirror it for a target turned to face left. Hard covers and no-shoots are mapped onto it with an affine fit of
# eight matching corners of the light face (upright art -> canted art).
cant_art = cardboard_sprite('canted')   # the file assets/ui/uspsa-target-trex-canted.png
_UP = [(40, 5), (82, 5), (21, 33), (103, 33), (21, 72), (103, 72), (43, 92), (82, 92)]
_CA = [(48, 8), (83, 3), (28, 40), (102, 27), (28, 83), (100, 70), (46, 97), (84, 90)]


def _affine(src, dst):
    """Least-squares affine (a, b, c, d, e, f) with dst = (a*x + b*y + c, d*x + e*y + f)."""
    import numpy as np
    A = np.array([[x, y, 1] for x, y in src], float)
    bx, *_ = np.linalg.lstsq(A, np.array([p[0] for p in dst], float), rcond=None)
    by, *_ = np.linalg.lstsq(A, np.array([p[1] for p in dst], float), rcond=None)
    return (*bx, *by)


_CA_TO_UP = _affine(_CA, _UP)          # PIL's transform wants output (canted) -> input (upright)
# The standard art's crossbar runs across rows 132 to 151 of its 207 rows: its center sits 65.5 art pixels above the feet.
STD_BAR_RISE = 207 - (132 + 151) / 2
CANT_PAD = 60                          # canvas padding each side, so a no-shoot beside the target fits


def _warp_to_cant(img_up, dx=0):
    """Map an upright-art-sized RGBA/L image (shifted dx art pixels along the plate) onto the padded canted canvas."""
    a, b, c, d, e, f = _CA_TO_UP
    W_, H_ = cant_art.size; P = CANT_PAD
    # output pixel (X, Y) on the padded canvas -> canted (X - P, Y) -> upright, then shift by -dx
    coeffs = (a, b, c - a * P - dx, d, e, f - d * P)
    return img_up.transform((W_ + 2 * P, H_), Image.AFFINE, coeffs, resample=Image.BICUBIC)


# The canted art's crossbar climbs about 0.225 px per px to the right (center rows 158 at column 26, 142.5 at column 95): 20 art pixels
# between the post centers (columns 16.5 and 106.5, 90 pixels apart). That is the drawing's own turn.
CANT_BAR_RISE = 20
CANT_POSTS = 90


def _straight_leg_art(back_extra=0):
    """The canted art with its splayed feet taken off and both posts run straight down, like the square-on art's legs (user, 2026-11-23,
    25-08 T3: "remove the feet from T3 and extend the legs down to the same grid line that the legs of T1 and T2 rest on").
    The left post (columns 10-23) and right post (columns 100-112) are rebuilt from one clean row of each. The left (front) post runs
    down to row 222: the crossbar's left end (row 157) plus the square-on art's 65.5-pixel crossbar-to-floor drop, so with
    level_bar=True it ends on the target row's line. The right (back) post is the same length below the crossbar, so it stops
    CANT_BAR_RISE pixels higher. The slanted foot bar that crosses the left post, and the right leg's outward bend, are erased.
    Scene.target can then tilt the whole stand so the back leg lands where the floor puts it (straight_legs=ft). back_extra (art pixels)
    runs the back post further down (25-08 T3: the user's "extend T3's right leg half the distance ... to where its left leg is")."""
    import numpy as np
    src = np.array(cant_art); W_, H_ = cant_art.size
    END = int(round(157 + STD_BAR_RISE))                 # 222: the last row of the front post
    BACK_END = END - CANT_BAR_RISE + int(round(back_extra))   # a steeply turned stand's back post can run below the front foot's row
    a = np.zeros((max(END, BACK_END) + 1, W_, 4), np.uint8); a[:H_] = src
    a[108:, :10] = 0                                     # the slanted left foot bar, above and beside the post
    a[166:, :40] = 0                                     # ... and below the crossbar
    a[150:, 113:] = 0                                    # the right leg's outward bend below the crossbar
    a[166:, 40:100] = 0
    for (c0, c1), r0, end in (((10, 24), 119, END), ((100, 113), 123, BACK_END)):
        a[r0:, c0:c1] = 0
        a[r0:end + 1, c0:c1] = src[r0, c0:c1]            # one clean row of the post, repeated down to the floor
        a[end, c0:c1, :3] = (a[end, c0:c1, :3] * 0.35).astype(np.uint8)   # a dark bottom edge, like the square-on legs' ends
    return Image.fromarray(a, 'RGBA')


def make_cant_sprite(cover=None, side='R', ns_dx=None, ns_inv=None, straight_legs=False, back_extra=0):
    """The canted target on a padded canvas. cover: any make_sprite cover name, mapped onto the canted face. ns_dx: draw the app's white
    no-shoot in front, shifted that many upright-art pixels along the plate (negative = to the target's left as seen in the brief).
    ns_inv: an upside-down white no-shoot hung over the plate (23-02 T5), its top edge lowered that many upright-art pixels below the
    target's head top, as Scene.ns_face(..., inverted=True, drop=...) does on an upright target."""
    import numpy as np
    key = ('cant', cover, side, ns_dx, ns_inv, straight_legs, back_extra)
    if key in _sprite_cache: return _sprite_cache[key]
    if cover == 'stack':                                 # 25-06 T1/T2: the stack (upper target and its inverted no-shoot) mapped onto the
        st = make_stack_sprite(); SPAD = st.height - tg.height   # canted lower target, which carries the hard cover and the stand
        upper = st.copy(); a_ = np.array(upper); a_[SPAD:][np.array(make_sprite('lowx'))[..., 3] > 0] = 0; upper = Image.fromarray(a_, 'RGBA')
        a, b, c, d, e, f = _CA_TO_UP; W_, H_ = cant_art.size; P = CANT_PAD
        coeffs = (a, b, c - a * P - b * SPAD, d, e, f - d * P - e * SPAD + SPAD)
        lower = make_cant_sprite('lowx', 'R', None, None, straight_legs, back_extra)   # straight legs: the lower target's posts run to the floor
        out = Image.new('RGBA', (W_ + 2 * P, lower.height + SPAD), (0, 0, 0, 0))
        out.alpha_composite(upper.transform(out.size, Image.AFFINE, coeffs, resample=Image.BICUBIC))
        out.alpha_composite(lower, (0, SPAD))
        if side == 'L': out = out.transpose(Image.FLIP_LEFT_RIGHT)
        _sprite_cache[key] = out
        return out
    W_, H_ = cant_art.size; P = CANT_PAD
    base = _straight_leg_art(back_extra) if straight_legs else cant_art     # straight posts make the canvas taller; covers map onto the top rows
    out = Image.new('RGBA', (W_ + 2 * P, base.height), (0, 0, 0, 0)); out.alpha_composite(base, (P, 0))
    if cover:
        cov = (np.array(make_sprite(cover))[..., :3] <= 8).all(axis=2) & ~(np.array(tg)[..., :3] <= 8).all(axis=2)
        m = np.array(_warp_to_cant(Image.fromarray((cov * 255).astype(np.uint8), 'L'))) > 120
        m = np.pad(m, ((0, out.height - m.shape[0]), (0, 0)))
        arr = np.array(out); m &= arr[..., 3] > 0; arr[m] = (6, 6, 6, 255); out = Image.fromarray(arr, 'RGBA')
    if ns_dx is not None:
        out.alpha_composite(_warp_to_cant(ns_face_art(), ns_dx))
    if ns_inv is not None:
        art = ns_face_art(); flipped = Image.new('RGBA', art.size, (0, 0, 0, 0))
        flipped.paste(art.crop((0, 5, art.width, 107)).transpose(Image.FLIP_TOP_BOTTOM), (0, 5 + int(round(ns_inv))))
        out.alpha_composite(_warp_to_cant(flipped))
    if side == 'L': out = out.transpose(Image.FLIP_LEFT_RIGHT)
    _sprite_cache[key] = out
    return out


_SCENES = []


class Scene:
    def __init__(s, H, S, OX, OY, title=None, YO=0, dep=DEP, zs=ZS, tw=None):
        s.H, s.S, s.OX, s.OY, s.YO, s.dep, s.zs, s.tw = H, S, OX, OY, YO, dep, zs, tw  # tw: target art width in feet (set when height is drawn at true scale, so the art is not stretched)
        s.img = Image.new('RGB', (W, H)); px = s.img.load()
        for y in range(H):
            for x in range(W):
                t = min(1, math.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2)))
                px[x, y] = (int(12 - 8 * t), int(30 - 17 * t), int(26 - 17 * t))
        s.d = ImageDraw.Draw(s.img, 'RGBA'); s.TH = int(5.2 * zs * S)
        # overlap check (user, 2026-10-18): every text drawn and every dimension arrow / dashed guide is recorded, and stack() warns
        # when a line runs through a label
        # (a label set on its own filled box, drawn after the line, interrupts the line on purpose and is not flagged)
        s._texts, s._segs, s._boxes, s._n = [], [], [], 0; _draw_text, _draw_rect = s.d.text, s.d.rectangle
        def _text(xy, text, *a, **k):
            try: s._texts.append((s.d.textbbox(xy, text, font=k.get('font'), anchor=k.get('anchor')), text, s._tick()))
            except Exception: pass
            return _draw_text(xy, text, *a, **k)
        def _rect(xy, *a, **k):
            if k.get('fill') is not None: s._boxes.append((tuple(xy), s._tick()))
            return _draw_rect(xy, *a, **k)
        s.d.text, s.d.rectangle = _text, _rect; _SCENES.append(s)
        if title:
            s.d.line((0, 1, W, 1), fill=line, width=2); s.d.text((14, 22), title, font=F(22), fill=amber, anchor='lm'); s.d.line((0, 40, W, 40), fill=line, width=2)

    def U(s, x, y, z=0): return (s.OX + (x + SH * y) * s.S, s.OY - ((y - s.YO) * s.dep + z * s.zs) * s.S)
    def poly(s, pts, fill=None, outline=None, w=2): 
        P = [s.U(*p) for p in pts]
        if fill: s.d.polygon(P, fill=fill)
        if outline: s.d.line(P + [P[0]], fill=outline, width=w)

    def _tick(s):
        s._n += 1; return s._n

    def dashed(s, p0, p1, col=line, dash=12, gap=8, w=2):
        (x0, y0), (x1, y1) = s.U(*p0), s.U(*p1); L = math.hypot(x1 - x0, y1 - y0)
        if L == 0: return
        n = int(L // (dash + gap)) + 1; ux, uy = (x1 - x0) / L, (y1 - y0) / L
        for i in range(n):
            a = i * (dash + gap); b = min(L, a + dash); s.d.line((x0 + ux * a, y0 + uy * a, x0 + ux * b, y0 + uy * b), fill=col, width=w)
        s._segs.append(((x0, y0), (x1, y1), 'dashed line', s._tick()))

    def head(s, tip, frm, col=amber, sz=11):
        (tx, ty), (fx, fy) = tip, frm; a = math.atan2(ty - fy, tx - fx)
        s.d.polygon([(tx, ty), (tx - sz * math.cos(a - 0.4), ty - sz * math.sin(a - 0.4)), (tx - sz * math.cos(a + 0.4), ty - sz * math.sin(a + 0.4))], fill=col)

    def aim_line(s, p0, p1, start=20, step=22, sz=11, screen=False, avoid=()):
        """Where a turned target points (user, 2026-11-23: every aim line looks the same and ends in an arrowhead): faint round dots
        from the target's base p0 toward its aim point p1, and a light arrowhead whose tip is on p1. start/step (screen pixels): where
        the first dot sits and the spacing; stages approved with dotted lines keep their own so the dots do not move. screen=True:
        p0 and p1 are already screen points. avoid: screen boxes (l, t, r, b), e.g. labels drawn later; no dot is put inside one."""
        (ax0, ay0), (ax1, ay1) = (p0, p1) if screen else (s.U(*p0), s.U(*p1))
        L_ = math.hypot(ax1 - ax0, ay1 - ay0); ux_, uy_ = (ax1 - ax0) / L_, (ay1 - ay0) / L_
        t = start
        while t <= L_ - sz - 6:                   # no dot under the arrowhead
            cx_, cy_ = ax0 + ux_ * t, ay0 + uy_ * t
            if not any(l - 5 <= cx_ <= r + 5 and t_ - 5 <= cy_ <= b + 5 for l, t_, r, b in avoid):
                s.d.ellipse((cx_ - 2.1, cy_ - 2.1, cx_ + 2.1, cy_ + 2.1), fill=(222, 224, 218, 170))
            t += step
        s.head((ax1, ay1), (ax0, ay0), light, sz)

    def arrow(s, p0, p1, w=3, sz=11):
        a, b = s.U(*p0), s.U(*p1); s.d.line((*a, *b), fill=amber, width=w); s.head(b, a, sz=sz); s.head(a, b, sz=sz)
        s._segs.append((a, b, 'arrow', s._tick()))

    def label(s, p, t, anchor='mm', size=22, col=amber): s.d.text(s.U(*p), t, font=F(size), fill=col, anchor=anchor)

    # ---- floor extras ----
    def grid(s, x0, x1, y0, y1, step=4):
        col = (120, 140, 132, 26)
        for x in range(int(x0), int(x1) + 1, step): s.d.line((*s.U(x, y0), *s.U(x, y1)), fill=col, width=1)
        for y in range(int(y0), int(y1) + 1, step): s.d.line((*s.U(x0, y), *s.U(x1, y)), fill=col, width=1)

    def area(s, pts):
        s.poly(pts, fill=(40, 44, 42, 255), outline=(205, 207, 200))

    def blocked(s, S0, walls, ymax):
        """Shade the floor behind each wall as seen from S0 (x, y). walls: [(x0,y0,x1,y1)]."""
        for w in walls:
            x0, y0, x1, y1 = w[:4]
            if len(w) > 4 and w[4] < 7: continue  # a low wall only hides part of a target, so it is not shaded
            a, b = (x0, y0), (x1, y1)
            if a[1] > b[1]: a, b = b, a
            if b[1] <= S0[1] + 0.6: continue
            if a[1] < S0[1] + 0.6:  # clip the part that is level with or behind the viewer
                t = (S0[1] + 0.6 - a[1]) / (b[1] - a[1]); a = (a[0] + t * (b[0] - a[0]), S0[1] + 0.6)
            far = []
            for p in (b, a):
                k = (ymax - p[1]) / (p[1] - S0[1]); far.append((p[0] + k * (p[0] - S0[0]), ymax))
            zone = [a, b, far[0], far[1]]
            s.poly(zone, fill=(246, 173, 40, 46))
            s.dashed(b, far[0], (246, 173, 40, 150), dash=9, gap=7, w=2); s.dashed(a, far[1], (246, 173, 40, 150), dash=9, gap=7, w=2)

    def shadow_target(s, x, y):
        cx, cy = s.U(x, y); rx, ry = 1.5 * s.S, 0.42 * s.S
        s.d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=(0, 0, 0, 120))

    def shadow_wall(s, x0, y0, x1, y1):
        s.poly([(x0 - 0.35, y0 - 0.35), (x1 - 0.35, y1 - 0.35), (x1 + 0.9, y1 - 0.2), (x0 + 0.9, y0 - 0.2)], fill=(0, 0, 0, 95))

    # ---- objects ----
    def idpa(s, x, y, shadow=True):
        """An IDPA target on its stand, in the look of the shared USPSA art (idpa-target-stand.png, built by idpa_art.py), placed
        square-on the same way as target(): stand base centred on (x, y)."""
        art = Image.open('tools/setup-graphics/idpa-target-stand.png')
        ww = int(s.tw * s.S) if s.tw else int(tg.width * s.TH / tg.height)
        if shadow: s.shadow_target(x, y)
        sp = art.resize((ww, s.TH), Image.LANCZOS); bx, by = s.U(x, y)
        s.img.paste(sp, (int(bx - ww / 2), int(by - s.TH)), sp)

    def target(s, x, y, name, cover=None, dx=0, shadow=True, inverted=False, ns_white=False, squash=1.0, drop=0.0, cant=None, ns_dx=None, back_foot=False, outline=False, anchor=None, ns_inv=None, level_bar=False, straight_legs=False, back_leg_ft=None, foot=None, dry=False):
        """squash < 1 narrows the art for a target turned away from square-on (angled targets). drop (ft) lowers the shoulders below
        the standard 5 ft by shortening the stand legs (03-07: 0.5 for 4 1/2 ft shoulders, 1.0 for 4 ft)."""
        if cant:                                       # a turned target: the canted T.REX art ('R' faces right, 'L' faces left)
            # straight_legs=d (ft): straight posts (see _straight_leg_art), and the whole stand tilted so its back leg lands d ft further down
            # range than its front leg, as the floor puts it (user, 2026-11-23, 25-08 T3). The crossbar, the plate and the back leg all
            # rise together, so both legs keep the same length; the anchored point does not move.
            # back_leg_ft: where the back foot lands instead (ft down range of the front foot); its post is lengthened to reach it.
            # straight_legs=True: straight posts but no extra tilt, the art's own turn (user, 2026-11-24, 18-09 T1/T6: "the same cant as
            # originally approved"); the back foot then sits CANT_BAR_RISE art pixels higher, which is that depth on the floor.
            if straight_legs is True: back_ft = CANT_BAR_RISE * (s.TH / tg.height) / (s.dep * s.S) if s.dep else 0.0   # a front view has no depth
            else: back_ft = float(straight_legs or 0)
            leg_ft = back_ft if back_leg_ft is None else float(back_leg_ft)
            ky0 = s.TH / tg.height
            back_extra = round((back_ft - leg_ft) * s.dep * s.S / ky0, 1) if straight_legs else 0
            art = make_cant_sprite(cover, cant, ns_dx, ns_inv, bool(straight_legs), back_extra)
            kx, ky = (s.tw * s.S if s.tw else tg.width * s.TH / tg.height) / tg.width, s.TH / tg.height
            sp = art.resize((int(art.width * kx), int(art.height * ky)), Image.LANCZOS)
            if drop:
                cut, foot = int(drop * s.zs * s.S), int(0.10 * s.TH); w_, h_ = sp.size
                short = Image.new('RGBA', (w_, h_ - cut), (0, 0, 0, 0))
                short.paste(sp.crop((0, 0, w_, h_ - cut - foot)), (0, 0)); short.paste(sp.crop((0, h_ - foot, w_, h_)), (0, h_ - cut - foot)); sp = short
            if straight_legs and foot:                 # foot='front'/'back': put that straight leg's foot on (x, y) (user, 2026-11-24, 18-09:
                # the measured leg may be the back one). The front foot is the bottom of the front post (crossbar's left end, row 157, plus
                # the square-on art's 65.5-pixel crossbar-to-floor drop); the back foot is CANT_BAR_RISE higher, plus its lengthening.
                anchor = (16, 157 + STD_BAR_RISE) if foot == 'front' else (106, 157 + STD_BAR_RISE - CANT_BAR_RISE + back_extra)
                if cover == 'stack':                   # the stack's canvas has the upper target above the lower one: count its rows too
                    anchor = (anchor[0], anchor[1] + make_stack_sprite().height - tg.height)
                level_bar = False
            bx, by = s.U(x, y)
            # The canted stand is seen at an angle: its back foot sits 19 art pixels higher than its front foot. back_foot=True places the
            # stand by its back foot (when the measured leg is the back one, e.g. 25-01 T1 1 ft in front of a wall), not by its front foot.
            lift = int(19 * ky * float(back_foot))     # back_foot=0.5 places the stand by the middle of its base
            sx_, sy_ = 0.0, lift
            if anchor:                                 # anchor=(ax, ay): put this pixel of the (unmirrored, unpadded) canted art on (x, y)
                ax_ = anchor[0] if cant != 'L' else cant_art.width - 1 - anchor[0]   # 'L' art is the mirror image
                sx_ = sp.width / 2 - (ax_ + CANT_PAD) * kx; sy_ = sp.height - anchor[1] * ky
                if level_bar:                          # the anchored crossbar point sits level with a square-on target's crossbar on the same row
                    sy_ -= STD_BAR_RISE * ky           # (user, 2026-11-23, 25-08 T3: the turned stand's crossbar is even with T1's and T2's)
                if drop and straight_legs and foot:    # shortened legs (drop): the slice taken out of the legs lifts the foot by that much
                    sy_ += int(drop * s.zs * s.S)      # (06-03 T1/T4, 4 ft shoulders)
            # the middle of the stand on the floor: (sx_, sy_) on screen back to feet on the floor. The shadow goes there, and dry=True
            # returns it without drawing (user, 2026-11-24: an aim line starts at the middle of the stand, not at a measured leg).
            if dry or shadow:                          # only then: a front view (dep = 0) has no floor depth to work back to
                (ux0, uy0), (ux1, uy1), (ux2, uy2) = s.U(0, 0), s.U(1, 0), s.U(0, 1)
                if straight_legs and foot:             # placed by a foot: centered between the feet, leg_ft apart front to back
                    base = (x + sx_ / (ux1 - ux0), y + (leg_ft if foot == 'front' else -leg_ft) / 2)
                else:
                    fy = sy_ / (uy0 - uy2) if uy0 != uy2 else 0.0; fx = (sx_ + fy * (ux2 - ux0)) / (ux1 - ux0)
                    base = (x + fx, y - fy + leg_ft / 2)   # straight legs: centered between the front and back feet
                if dry: return base
                if shadow: s.shadow_target(*base)
            bx += sx_; by += sy_
            top = by - sp.height                       # where the label goes, above the untilted art
            if back_ft and straight_legs is not True:
                need = back_ft * s.dep * s.S                                   # the back foot's rise on screen
                tilt = (need - CANT_BAR_RISE * ky) / (CANT_POSTS * kx)         # extra rise per screen pixel toward the back leg
                if cant == 'L': tilt = -tilt                                   # mirrored: the back leg is on the left
                x0 = sp.width / 2 - sx_ if anchor else sp.width / 2            # the tilt pivots on the anchored column
                M = int(abs(tilt) * sp.width) + 2
                # output (X, Y) takes input (X, Y - M + tilt * (X - x0)): columns right of x0 move up when tilt > 0
                sp = sp.transform((sp.width, sp.height + 2 * M), Image.AFFINE, (1, 0, 0, tilt, 1, -M - tilt * x0), resample=Image.BICUBIC)
                by += M
                top -= tilt * (sp.width / 2 - x0)
            if outline:                                # a thin dark edge so the gray stand reads against a gray wall behind it
                edge = Image.new('RGBA', sp.size, (8, 14, 12, 255)); edge.putalpha(sp.getchannel('A').filter(ImageFilter.MaxFilter(5)))
                s.img.paste(edge, (int(bx - sp.width / 2), int(by - sp.height)), edge)
            s.img.paste(sp, (int(bx - sp.width / 2), int(by - sp.height)), sp)
            if name: s.d.text((bx + dx, top - 16), name, font=F(26), fill=light, anchor='mm')
            return
        if shadow: s.shadow_target(x, y)
        art = make_stack_sprite() if cover == 'stack' else make_ns_sprite(cover[-1]) if cover in ('nsR', 'nsL') else make_sprite(cover, inverted, ns_white)
        hh = int(s.TH * art.size[1] / tg.size[1])
        ww = (int(s.tw * s.S) if s.tw else int(tg.width * s.TH / tg.height)) * 1.0
        sp = art.resize((max(8, int(ww * squash * art.size[0] / tg.size[0])), hh), Image.LANCZOS)
        if drop:                                       # remove a slice from the middle of the legs, keeping the plate and the feet
            cut, foot = int(drop * s.zs * s.S), int(0.10 * s.TH); w_, h_ = sp.size
            plate_bottom = int(0.535 * h_)             # the plate ends about halfway down the art; a big drop (09-10: 32 in shoulders) may
            if h_ - cut - foot < plate_bottom:          # take the whole leg but never the plate, so shorten the kept foot instead
                foot = max(2, h_ - cut - plate_bottom)
            short = Image.new('RGBA', (w_, h_ - cut), (0, 0, 0, 0))
            short.paste(sp.crop((0, 0, w_, h_ - cut - foot)), (0, 0)); short.paste(sp.crop((0, h_ - foot, w_, h_)), (0, h_ - cut - foot))
            sp = short
        bx, by = s.U(x, y); s.img.paste(sp, (int(bx - sp.width / 2), int(by - sp.height)), sp)
        if name: s.d.text((bx + dx, by - sp.height - 16), name, font=F(26), fill=light, anchor='mm')


    def classic(s, x, y, name, white=False, dx=0, cover=None, drop=0.0):
        """An IPSC Classic target (or, white=True, a Classic no-shoot) on its stand, top 5 ft high (06-05). drop (ft) lowers the top by
        shortening the stand legs (08-02: 0.5 for a 4 1/2 ft top, 1.0 for 4 ft); cover: see make_classic_sprite."""
        s.shadow_target(x, y)
        art = make_classic_sprite(white, cover)
        ww = int(s.tw * s.S) if s.tw else int(tg.width * s.TH / tg.height)
        sp = art.resize((ww, s.TH), Image.LANCZOS)
        if drop:                                       # remove a slice from the middle of the legs, keeping the plate and the feet
            cut, foot = int(drop * s.zs * s.S), int(0.10 * s.TH); w_, h_ = sp.size
            short = Image.new('RGBA', (w_, h_ - cut), (0, 0, 0, 0))
            short.paste(sp.crop((0, 0, w_, h_ - cut - foot)), (0, 0)); short.paste(sp.crop((0, h_ - foot, w_, h_)), (0, h_ - cut - foot)); sp = short
        bx, by = s.U(x, y); s.img.paste(sp, (int(bx - sp.width / 2), int(by - sp.height)), sp)
        if name: s.d.text((bx + dx, by - sp.height - 16), name, font=F(26), fill=light, anchor='mm')

    def no_shoot(s, x, y, label='No-shoot', label_dx=0):
        """The approved no-shoot look from 03-09: the target dimmed to 60 percent, a compact amber X across its upper body,
        and an amber 'No-shoot' label above. Draw it BEFORE any target that should stand in front of it."""
        sp = tg.resize((int(tg.width * s.TH / tg.height), s.TH), Image.LANCZOS)
        a = sp.split()[3]; sp = ImageEnhance.Brightness(sp.convert('RGB')).enhance(0.6).convert('RGBA'); sp.putalpha(a)
        s.shadow_target(x, y)
        bx, by = s.U(x, y); s.img.paste(sp, (int(bx - sp.width / 2), int(by - sp.height)), sp)
        cx, cy, hw, hh = bx, by - sp.height * 0.62, sp.height * 0.26, sp.height * 0.19
        s.d.line((cx - hw, cy - hh, cx + hw, cy + hh), fill=amber, width=6); s.d.line((cx + hw, cy - hh, cx - hw, cy + hh), fill=amber, width=6)
        if label: s.d.text((bx + label_dx, by - sp.height - 16), label, font=F(22), fill=amber, anchor='mm')

    def ns_face(s, x, y, drop=0.0, inverted=False):
        """03-03: a white no-shoot stapled over two neighbouring targets. Only the face (head box and body) is drawn, with no stand,
        at the same size and shoulder height as the target art standing at (x, y). Draw it after the two targets. inverted=True hangs it
        upside down (19-01): the head box points down and the flat base becomes the top edge, at the height the head top would have had."""
        art = ns_face_art()
        if inverted:                                              # flip only the plate (rows 5 to 106), so its top edge stays on row 5
            flipped = Image.new('RGBA', art.size, (0, 0, 0, 0))
            flipped.paste(art.crop((0, 5, art.width, 107)).transpose(Image.FLIP_TOP_BOTTOM), (0, 5)); art = flipped
        ww = int(s.tw * s.S) if s.tw else int(tg.width * s.TH / tg.height)
        sp = art.resize((ww, s.TH), Image.LANCZOS)
        bx, by = s.U(x, y); by += int(drop * s.zs * s.S)          # drop: level with a target whose shoulders are lowered the same amount
        s.img.paste(sp, (int(bx - sp.width / 2), int(by - sp.height)), sp)

    def classic_face(s, x, y, drop=0.0):
        """19-02: a white Classic no-shoot stapled over a Classic target, with no stand of its own: the white Classic plate only, the same
        size as the Classic art standing at (x, y), its top lowered by drop (ft). Draw it after the target it covers."""
        import numpy as np
        art = make_classic_sprite(white=True)
        X0, PW, Y0, PH = 5, 113, 5, 87.6
        P = lambda u, v: (X0 + u * PW, Y0 + v * PH)
        m = Image.new('L', art.size, 0)
        ImageDraw.Draw(m).polygon([P(.334, 0), P(.666, 0), P(1, .327), P(1, .666), P(.666, 1), P(.334, 1), P(0, .666), P(0, .327)], fill=255, outline=255)
        face = art.copy(); a_ = np.array(face); a_[np.array(m) == 0] = 0; face = Image.fromarray(a_, 'RGBA')
        ww = int(s.tw * s.S) if s.tw else int(tg.width * s.TH / tg.height)
        sp = face.resize((ww, s.TH), Image.LANCZOS)
        bx, by = s.U(x, y); by += int(drop * s.zs * s.S)
        s.img.paste(sp, (int(bx - sp.width / 2), int(by - sp.height)), sp)

    def wall(s, x0, y0, x1, y1, h=6, a=235, shadow=True):
        if shadow: s.shadow_wall(x0, y0, x1, y1)
        q = [s.U(x0, y0), s.U(x1, y1), s.U(x1, y1, h), s.U(x0, y0, h)]
        s.d.polygon(q, fill=(150, 153, 148, a)); s.d.line(q + [q[0]], fill=(232, 234, 228), width=2)

    def popper(s, x, y, name, mini=False):
        """A falling steel popper, drawn from the user's photo (2026-10-15): a long head with a rounded top, a round body, a straight stem
        that widens slightly to a foot tab with two bolts, held between angled brackets on two galvanized rails that run toward the
        shooter, with a black rubber stop block behind. mini = the smaller mini-popper (two thirds the size)."""
        k = 1.0 if not mini else 0.675                                      # size factor; the full popper is drawn 4 ft tall
        cx, cy = s.U(x, y); h = 4.0 * k * s.zs * s.S
        steel, edge, hi, galv, galv_d = (118, 122, 126), (34, 38, 40), (156, 160, 164), (176, 182, 180), (96, 102, 100)
        def pt(u, v): return (cx + u * h, cy - v * h)                       # u across, v up, both in plate heights
        # soft ground shadow under the rails
        sx, sy = s.U(x + 0.1 * k, y - 0.2 * k); rx, ry = 0.6 * k * s.S, 0.22 * k * s.S
        s.d.ellipse((sx - rx, sy - ry, sx + rx, sy + ry), fill=(0, 0, 0, 105))
        # rails: two galvanized strips on the ground, running from just behind the plate toward the shooter
        RX, R0, R1 = 0.30 * k, 0.40 * k, -0.85 * k                           # rail offset across, back end, front end (feet)
        rw = max(2, int(0.035 * h))
        blk = [s.U(x - RX, y + R0), s.U(x + RX, y + R0)]
        bh = 0.07 * h                                                        # rubber stop block between the back ends of the rails
        s.d.polygon([blk[0], blk[1], (blk[1][0], blk[1][1] - bh), (blk[0][0], blk[0][1] - bh)], fill=(22, 24, 24), outline=(60, 64, 64))
        for sd in (-1, 1):
            p0, p1 = s.U(x + sd * RX, y + R0), s.U(x + sd * RX, y + R1)
            s.d.line((*p0, *p1), fill=galv, width=rw); s.d.line((p0[0], p0[1] + rw * 0.6, p1[0], p1[1] + rw * 0.6), fill=galv_d, width=max(1, rw // 2))
        # plate: one outline traced from the photo, as shares of the plate height (head 13 percent wide with a rounded top; round body
        # 25 percent across, centred 63 percent up; stem a little wider than the head, narrowing slightly to the foot tab)
        hw, cr, cv = 0.065, 0.127, 0.634
        stem = [(-0.082, 0.0), (-0.082, 0.13), (-0.077, 0.15), (-0.075, 0.30), (-0.083, 0.52), (-0.083, 0.60),
                (0.083, 0.60), (0.083, 0.52), (0.075, 0.30), (0.077, 0.15), (0.082, 0.13), (0.082, 0.0)]
        SS = 4; mw, mh = int(0.34 * h * SS) + 8, int(1.02 * h * SS) + 8; ox, oy = mw / 2, mh - 4
        def m(u, v): return (ox + u * h * SS, oy - v * h * SS)
        mk = Image.new('L', (mw, mh), 0); md = ImageDraw.Draw(mk)
        md.polygon([m(u, v) for u, v in stem], fill=255)
        md.rectangle((*m(-hw, 1.0 - hw), *m(hw, 0.6)), fill=255)
        c0, c1 = m(-hw, 1.0), m(hw, 1.0 - 2 * hw); md.ellipse((c0[0], c0[1], c1[0], c1[1]), fill=255)
        b0, b1 = m(-cr, cv + cr), m(cr, cv - cr); md.ellipse((b0[0], b0[1], b1[0], b1[1]), fill=255)
        ring = mk.filter(ImageFilter.MaxFilter(2 * SS + 1))
        sz = (max(1, mw // SS), max(1, mh // SS)); mk_s, ring_s = mk.resize(sz, Image.LANCZOS), ring.resize(sz, Image.LANCZOS)
        plate = Image.new('RGBA', sz, (*edge, 0)); plate.putalpha(ring_s)
        face = Image.new('RGBA', sz, (*steel, 255)); face.putalpha(mk_s)
        plate.alpha_composite(face)
        px0, py0 = int(cx - ox / SS), int(cy - oy / SS); s.img.paste(plate, (px0, py0), plate)
        s.d.line((pt(-hw + 0.014, 0.96), pt(-hw + 0.014, cv + cr * 0.9)), fill=hi, width=1)                                   # light left edge
        # brackets each side of the foot tab, and the two bolts
        for sd in (-1, 1):
            s.d.polygon([pt(sd * 0.085, 0.0), pt(sd * 0.125, 0.0), pt(sd * 0.105, 0.16), pt(sd * 0.085, 0.16)], fill=galv, outline=galv_d)
        for bu in (-0.032, 0.032):
            q = pt(bu, 0.05); r_ = max(1.6, 0.017 * h); s.d.ellipse((q[0] - r_, q[1] - r_, q[0] + r_, q[1] + r_), fill=(206, 210, 212), outline=edge)
        if name: s.d.text((cx, cy - 1.02 * h - 14), name, font=F(22), fill=light, anchor='mm')

    def plate(s, x, y, name='', up=2.0, d_in=8, foot=0.8):
        """A round steel plate on a plain plate stand (99-53, the first stage with plates): a foot bar on the ground (foot ft wide, across),
        a post up the middle, and the plate (d_in inches across) with its bottom edge up ft above the ground. Same steel and galvanized
        colors as the popper."""
        steel, edge, hi, galv, galv_d = (118, 122, 126), (34, 38, 40), (156, 160, 164), (176, 182, 180), (96, 102, 100)
        r = d_in / 24.0                                                     # radius in feet
        sx, sy = s.U(x, y); rx, ry = 0.55 * s.S, 0.18 * s.S
        s.d.ellipse((sx - rx, sy - ry, sx + rx, sy + ry), fill=(0, 0, 0, 105))
        a, b = s.U(x - foot / 2, y), s.U(x + foot / 2, y)
        fw = max(3, int(0.09 * s.S))
        s.d.line((*a, *b), fill=galv, width=fw); s.d.line((a[0], a[1] + fw * 0.6, b[0], b[1] + fw * 0.6), fill=galv_d, width=max(1, fw // 2))
        p0, p1 = s.U(x, y), s.U(x, y, up + r)
        pw = max(2, int(0.06 * s.S)); s.d.line((*p0, *p1), fill=galv, width=pw)
        cx, cy = s.U(x, y, up + r); R = r * s.S
        s.d.ellipse((cx - R - 1.5, cy - R * s.zs - 1.5, cx + R + 1.5, cy + R * s.zs + 1.5), fill=edge)
        s.d.ellipse((cx - R, cy - R * s.zs, cx + R, cy + R * s.zs), fill=steel)
        s.d.arc((cx - R + 2, cy - R * s.zs + 2, cx + R - 2, cy + R * s.zs - 2), 150, 250, fill=hi, width=1)
        if name: s.d.text((cx, cy - R * s.zs - 14), name, font=F(18), fill=light, anchor='mm')

    def barrels(s, x, y, n=3, r=1.0, each=2.2):
        """A stack of blue barrels (25-07): n barrels, each `each` ft tall and 2r ft across, standing on the floor at (x, y)."""
        cx, cy = s.U(x, y); rx, ry = r * s.S, r * s.dep * s.S * 0.8; hh = each * s.zs * s.S
        s.d.ellipse((cx - rx * 1.3, cy - ry * 0.9, cx + rx * 1.3, cy + ry * 0.9), fill=(0, 0, 0, 110))
        dark, mid, hi = (20, 82, 150), (32, 120, 205), (86, 176, 240)
        for i in range(n):
            by = cy - i * hh
            s.d.rectangle((cx - rx, by - hh, cx + rx, by), fill=mid)
            s.d.ellipse((cx - rx, by - ry, cx + rx, by + ry), fill=mid, outline=dark, width=2)
            s.d.line((cx - rx, by - hh, cx - rx, by), fill=dark, width=2); s.d.line((cx + rx, by - hh, cx + rx, by), fill=dark, width=2)
            s.d.arc((cx - rx, by - ry - hh * 0.5, cx + rx, by + ry - hh * 0.5), 0, 180, fill=dark, width=2)   # the rib around each barrel
        top = cy - (n - 1) * hh - hh
        s.d.ellipse((cx - rx, top - ry, cx + rx, top + ry), fill=hi, outline=dark, width=2)

    def swinger(s, x, y, name='', lean=52):
        """A target on a swinging arm (Moving Targets, 2026-12-24, after the book's picture): the target art turned `lean` degrees to the left
        about its foot at (x, y), drawn four times larger and then reduced, with a light curved arrow the way it swings (amber stays for
        distances) and its name over the arrow. Draw the barrels that hide its foot after it, so both come out from behind them."""
        k = 4; w, h = int((s.tw * s.S if s.tw else tg.width * s.TH / tg.height) * k), int(s.TH * k)
        art = tg.resize((w, h), Image.LANCZOS)
        box = Image.new('RGBA', (2 * h, 2 * h), (0, 0, 0, 0)); box.paste(art, (h - w // 2, 0), art)
        box = box.rotate(lean, resample=Image.BICUBIC).resize((2 * h // k, 2 * h // k), Image.LANCZOS)
        px, py = s.U(x, y); s.img.paste(box, (int(px - box.width / 2), int(py - box.height / 2)), box)
        far = 6.1 * s.S                                                     # just past the target's top
        at = lambda deg: (px + far * math.cos(math.radians(deg)), py - far * math.sin(math.radians(deg)))
        s.d.arc((px - far, py - far, px + far, py + far), 360 - (90 + lean - 4), 360 - 90, fill=light, width=3)
        s.head(at(90 + lean + 1), at(90 + lean - 7), col=light, sz=13)
        if name:
            mx, my = at(90 + lean / 2); s.d.text((mx - 3, my - 7), name, font=F(17), fill=light, anchor='rb')

    def person(s, p):
        bx, by = s.U(*p); h = 5.83 * s.zs * s.S
        s.d.ellipse((bx - 0.55 * s.S, by - 0.16 * s.S, bx + 0.55 * s.S, by + 0.16 * s.S), fill=(0, 0, 0, 130))
        body = [(-0.11, -0.80), (-0.17, -0.78), (-0.20, -0.52), (-0.15, -0.50), (-0.12, -0.62), (-0.09, -0.55), (-0.09, 0), (-0.01, 0), (0, -0.42), (0.01, 0),
                (0.09, 0), (0.09, -0.55), (0.12, -0.62), (0.15, -0.50), (0.20, -0.52), (0.17, -0.78), (0.11, -0.80)]
        P = [(bx + u * h, by + v * h) for u, v in body]
        s.d.polygon(P, fill=(196, 200, 194, 235), outline=(60, 66, 62)); 
        s.d.ellipse((bx - 0.075 * h, by - 0.975 * h, bx + 0.075 * h, by - 0.825 * h), fill=(196, 200, 194, 235), outline=(60, 66, 62))
        s.d.text((bx, by + 18), 'X', font=F(20), fill=amber, anchor='mm')


def _seg_hits_box(p, q, box, pad=-3):
    """True when the segment p-q passes through or touches the box (grown by 3 px for the line's own width; user, 2026-10-20: a label touching an arrow counts)."""
    l, t, r, b = box[0] + pad, box[1] + pad, box[2] - pad, box[3] - pad
    if l >= r or t >= b: return False
    (x0, y0), (x1, y1) = p, q
    for i in range(41):                        # sample along the segment: plenty for label-sized boxes
        x, y = x0 + (x1 - x0) * i / 40, y0 + (y1 - y0) * i / 40
        if l <= x <= r and t <= y <= b: return True
    n = int(math.hypot(x1 - x0, y1 - y0) // 3) + 1
    return any(l <= x0 + (x1 - x0) * i / n <= r and t <= y0 + (y1 - y0) * i / n <= b for i in range(n + 1))


def check_overlaps(scenes=None):
    """Lists every label that a dimension arrow or dashed guide line runs through. Run on every drawing before it goes to the user."""
    found = []
    for k, sc in enumerate(scenes if scenes is not None else _SCENES):
        for box, text, _ in sc._texts:
            for p, q, kind, n in sc._segs:
                masked = any(bn > n and bb[0] <= box[0] + 1 and bb[1] <= box[1] + 1 and bb[2] >= box[2] - 1 and bb[3] >= box[3] - 1 for bb, bn in sc._boxes)
                if not masked and _seg_hits_box(p, q, box): found.append(f'panel {k + 1}: {kind} runs through the label "{text}"')
        for i, (b1, t1, _) in enumerate(sc._texts):     # labels on top of each other
            for b2, t2, _ in sc._texts[i + 1:]:
                if t1.strip() and t2.strip() and min(b1[2], b2[2]) - max(b1[0], b2[0]) > 2 and min(b1[3], b2[3]) - max(b1[1], b2[1]) > 2:
                    found.append(f'panel {k + 1}: the labels "{t1}" and "{t2}" overlap')
    return found


def stack(parts, out):
    clashes = check_overlaps()
    for c in clashes: print('OVERLAP WARNING:', c)
    if not clashes: print('overlap check: no line runs through a label')
    final = Image.new('RGB', (W, sum(p.size[1] for p in parts))); y = 0
    for p in parts: final.paste(p, (0, y)); y += p.size[1]
    final.save(out); print(out, final.size, round(final.size[0] / final.size[1], 3))
