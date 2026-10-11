"""Shared oblique setup-drawing toolkit (the 03-09 / 25-0x look).
Feet: x right, y downrange from the front of the shooting area. Walls are tall panels, targets stand upright,
dimensions run along the slanted depth lines. Extras used on every stage that has vision barriers:
  grid()            faint floor grid every 4 ft
  shadow_*()        soft ground shadows under stands and walls
  blocked(S, walls) amber shading of the floor that is out of sight from the point S (what the walls hide)
  person(S)         5 ft 10 in silhouette at the start point, for scale
"""
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import glob, math, sys
sys.path.insert(0, 'tools/setup-graphics')
from angled import cover_sprite
W = 660; SH = -0.17; DEP = 0.8; ZS = 0.75
fb = [p for p in glob.glob('/usr/share/fonts/**/*.ttf', recursive=True) if 'Bold' in p and 'LiberationSans-' in p][0]
F = lambda n: ImageFont.truetype(fb, n)
amber = (246, 173, 40); light = (222, 224, 218); gray = (150, 152, 146); line = (125, 135, 130)
tg = Image.open('assets/ui/uspsa-target-trex-standard.png').crop((14, 10, 139, 217))
cov_right = cover_sprite(tg); cov_low = cover_sprite(tg, 'low')
# Sprite coordinates: the target body spans x 5..115, y 5..107 of the 125 x 207 art; the stand legs start near y 90.
_COVER_POLYS = {
    'diag': [(115, 31), (115, 88), (95, 107), (25, 107)],           # 25-08 T1: diagonal hard cover over the lower right
    'left': [(3, 28), (42, 28), (42, 108), (25, 108), (3, 87)],      # 25-08 T3: hard cover left of the A zone
}
_sprite_cache = {}


def make_sprite(cover=None, inverted=False, ns_white=False):
    """Target art with an optional hard cover; optionally upside down with a white no-shoot over the upper part (25-08 T5)."""
    key = (cover, inverted, ns_white)
    if key in _sprite_cache: return _sprite_cache[key]
    if cover is True or cover == 'right': art = cov_right
    elif cover == 'low': art = cov_low
    elif cover in _COVER_POLYS:
        art = tg.copy().convert('RGBA'); px = art.load(); m = Image.new('L', art.size, 0)
        ImageDraw.Draw(m).polygon(_COVER_POLYS[cover], fill=255); mk = m.load()
        for y in range(art.size[1]):
            for x in range(art.size[0]):
                if y >= 92 and (x < 22 or x > 98): continue
                if mk[x, y] and px[x, y][3] > 150: px[x, y] = (6, 6, 6, 255)
    else: art = tg
    if inverted:
        art = art.copy().convert('RGBA'); w, h = art.size
        body = art.crop((0, 0, w, 112)); lp = body.load()
        for y in range(88, 112):  # take the stand legs off the body before flipping it
            for x in range(w):
                if x < 20 or x > 100: lp[x, y] = (0, 0, 0, 0)
        flipped = body.transpose(Image.FLIP_TOP_BOTTOM)
        base = art.copy(); bp = base.load()
        for y in range(0, 112):
            for x in range(w): bp[x, y] = (0, 0, 0, 0) if 20 <= x <= 100 or y < 88 else bp[x, y]
        shift = 82  # shoulders at 3 ft instead of 5 ft: the body hangs 2 ft lower on the stand
        out = Image.new('RGBA', (w, h + shift - 40), (0, 0, 0, 0))
        out.paste(base, (0, shift - 40)); out.alpha_composite(flipped, (0, shift - 40))
        if ns_white:  # white paper no-shoot over the body silhouette, from the top down to 7 in above the (now lower) shoulder line
            cut = shift - 40 + 60
            op = out.load()
            for y in range(out.size[1]):
                for x in range(21, 100):
                    r, g, b_, a_ = op[x, y]
                    if a_ > 150 and y <= cut and (r + g + b_) / 3 > 120:  # the light body face, not the dark frame
                        k = 0.15 * ((r + g + b_) / 3 / 255)
                        op[x, y] = (int(236 - 30 * k), int(236 - 30 * k), int(230 - 30 * k), 255)
        art = out
    _sprite_cache[key] = art
    return art



class Scene:
    def __init__(s, H, S, OX, OY, title=None, YO=0, dep=DEP, zs=ZS, tw=None):
        s.H, s.S, s.OX, s.OY, s.YO, s.dep, s.zs, s.tw = H, S, OX, OY, YO, dep, zs, tw  # tw: target art width in feet (set when height is drawn at true scale, so the art is not stretched)
        s.img = Image.new('RGB', (W, H)); px = s.img.load()
        for y in range(H):
            for x in range(W):
                t = min(1, math.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2)))
                px[x, y] = (int(12 - 8 * t), int(30 - 17 * t), int(26 - 17 * t))
        s.d = ImageDraw.Draw(s.img, 'RGBA'); s.TH = int(5.2 * zs * S)
        if title:
            s.d.line((0, 1, W, 1), fill=line, width=2); s.d.text((14, 22), title, font=F(22), fill=amber, anchor='lm'); s.d.line((0, 40, W, 40), fill=line, width=2)

    def U(s, x, y, z=0): return (s.OX + (x + SH * y) * s.S, s.OY - ((y - s.YO) * s.dep + z * s.zs) * s.S)
    def poly(s, pts, fill=None, outline=None, w=2): 
        P = [s.U(*p) for p in pts]
        if fill: s.d.polygon(P, fill=fill)
        if outline: s.d.line(P + [P[0]], fill=outline, width=w)

    def dashed(s, p0, p1, col=line, dash=12, gap=8, w=2):
        (x0, y0), (x1, y1) = s.U(*p0), s.U(*p1); L = math.hypot(x1 - x0, y1 - y0)
        if L == 0: return
        n = int(L // (dash + gap)) + 1; ux, uy = (x1 - x0) / L, (y1 - y0) / L
        for i in range(n):
            a = i * (dash + gap); b = min(L, a + dash); s.d.line((x0 + ux * a, y0 + uy * a, x0 + ux * b, y0 + uy * b), fill=col, width=w)

    def head(s, tip, frm, col=amber, sz=11):
        (tx, ty), (fx, fy) = tip, frm; a = math.atan2(ty - fy, tx - fx)
        s.d.polygon([(tx, ty), (tx - sz * math.cos(a - 0.4), ty - sz * math.sin(a - 0.4)), (tx - sz * math.cos(a + 0.4), ty - sz * math.sin(a + 0.4))], fill=col)

    def arrow(s, p0, p1, w=3, sz=11):
        a, b = s.U(*p0), s.U(*p1); s.d.line((*a, *b), fill=amber, width=w); s.head(b, a, sz=sz); s.head(a, b, sz=sz)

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
    def target(s, x, y, name, cover=None, dx=0, shadow=True, inverted=False, ns_white=False, squash=1.0):
        """squash < 1 narrows the art for a target turned away from square-on (angled targets)."""
        if shadow: s.shadow_target(x, y)
        art = make_sprite(cover, inverted, ns_white)
        hh = int(s.TH * art.size[1] / tg.size[1])
        ww = (int(s.tw * s.S) if s.tw else int(tg.width * s.TH / tg.height)) * 1.0
        sp = art.resize((max(8, int(ww * squash)), hh), Image.LANCZOS)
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

    def wall(s, x0, y0, x1, y1, h=6, a=235, shadow=True):
        if shadow: s.shadow_wall(x0, y0, x1, y1)
        q = [s.U(x0, y0), s.U(x1, y1), s.U(x1, y1, h), s.U(x0, y0, h)]
        s.d.polygon(q, fill=(150, 153, 148, a)); s.d.line(q + [q[0]], fill=(232, 234, 228), width=2)

    def person(s, p):
        bx, by = s.U(*p); h = 5.83 * s.zs * s.S
        s.d.ellipse((bx - 0.55 * s.S, by - 0.16 * s.S, bx + 0.55 * s.S, by + 0.16 * s.S), fill=(0, 0, 0, 130))
        body = [(-0.11, -0.80), (-0.17, -0.78), (-0.20, -0.52), (-0.15, -0.50), (-0.12, -0.62), (-0.09, -0.55), (-0.09, 0), (-0.01, 0), (0, -0.42), (0.01, 0),
                (0.09, 0), (0.09, -0.55), (0.12, -0.62), (0.15, -0.50), (0.20, -0.52), (0.17, -0.78), (0.11, -0.80)]
        P = [(bx + u * h, by + v * h) for u, v in body]
        s.d.polygon(P, fill=(196, 200, 194, 235), outline=(60, 66, 62)); 
        s.d.ellipse((bx - 0.075 * h, by - 0.975 * h, bx + 0.075 * h, by - 0.825 * h), fill=(196, 200, 194, 235), outline=(60, 66, 62))
        s.d.text((bx, by + 18), 'X', font=F(20), fill=amber, anchor='mm')


def stack(parts, out):
    final = Image.new('RGB', (W, sum(p.size[1] for p in parts))); y = 0
    for p in parts: final.paste(p, (0, y)); y += p.size[1]
    final.save(out); print(out, final.size, round(final.size[0] / final.size[1], 3))
