"""Angled (perspective) view of a stage, drawn from the same feet-based layout as the plan view.

Usage: render_angled(spec, width) -> PIL.Image. Run from the repository root so the shared target
artwork (assets/ui/uspsa-target-trex-standard.png) can be found.
"""
import glob
import math
from PIL import Image, ImageDraw, ImageFont

fb = [p for p in glob.glob('/usr/share/fonts/**/*.ttf', recursive=True) if 'Bold' in p and 'LiberationSans-' in p][0]
F = lambda n: ImageFont.truetype(fb, n)
AMBER = (246, 173, 40, 255)
LIGHT = (222, 224, 218, 255)
GRAY = (150, 152, 146, 255)


def _bg(w, h):
    im = Image.new('RGB', (w, h))
    px = im.load()
    for y in range(h):
        for x in range(w):
            t = min(1, math.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2)))
            px[x, y] = (int(12 - 8 * t), int(30 - 17 * t), int(26 - 17 * t))
    return im


def cover_sprite(tg, kind=True):
    """Target art with a black hard cover. Default: over the right of the A-zone, through the shaded D-zone ring.
    kind='low': everything below the bottom of the A-zone (full width), stand legs left uncovered."""
    t = tg.copy().convert('RGBA')
    px = t.load()
    mask = Image.new('L', t.size, 0)
    if kind == 'low':
        poly = [(3, 70), (117, 70), (117, 86), (97, 108), (27, 108), (3, 86)]
    else:
        poly = [(82, 25), (87, 25), (87, 23), (105, 25 - 2), (105, 25), (122, 25), (122, 87), (99, 108), (82, 108)]
        poly = [(82, 25), (87, 25), (87, 23), (105, 23), (105, 25), (122, 25), (122, 87), (99, 108), (82, 108)]
    ImageDraw.Draw(mask).polygon(poly, fill=255)
    mk = mask.load()
    for y in range(t.size[1]):
        for x in range(t.size[0]):
            if kind == 'low' and y >= 92 and (x < 22 or x > 98):
                continue
            if mk[x, y] and px[x, y][3] > 150:
                px[x, y] = (6, 6, 6, 255)
    return t


class Camera:
    def __init__(self, pos, look, f, cx, cy):
        self.c = pos
        fw = [look[i] - pos[i] for i in range(3)]
        n = math.sqrt(sum(v * v for v in fw))
        self.fw = [v / n for v in fw]
        up = (0, 0, 1)
        rt = [self.fw[1] * up[2] - self.fw[2] * up[1], self.fw[2] * up[0] - self.fw[0] * up[2], self.fw[0] * up[1] - self.fw[1] * up[0]]
        n = math.sqrt(sum(v * v for v in rt))
        self.rt = [v / n for v in rt]
        self.up = [self.rt[1] * self.fw[2] - self.rt[2] * self.fw[1], self.rt[2] * self.fw[0] - self.rt[0] * self.fw[2], self.rt[0] * self.fw[1] - self.rt[1] * self.fw[0]]
        self.f, self.cx, self.cy = f, cx, cy

    def project(self, p):
        rel = [p[i] - self.c[i] for i in range(3)]
        x = sum(rel[i] * self.rt[i] for i in range(3))
        y = sum(rel[i] * self.up[i] for i in range(3))
        z = sum(rel[i] * self.fw[i] for i in range(3))
        return (self.cx + self.f * x / z, self.cy - self.f * y / z, z)


def render_angled(spec, width, height, title='Angled view'):
    """spec: {camera:(pos, look, f), area:[(x,y)...], walls:[(x0,y0,x1,y1,h,label)], targets:[(x,y,name)],
    start_marks:[(x,y)], height_dim:(x,y,h)}"""
    tg = Image.open('assets/ui/uspsa-target-trex-standard.png').crop((14, 10, 139, 217))
    pos, look, f = spec['camera']
    cam = Camera(pos, look, f, width / 2, height / 2 + 14)
    base = _bg(width, height + 40).convert('RGBA')
    TOP = 40
    ov = Image.new('RGBA', base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    P = lambda x, y, z=0: cam.project((x, y, z))[:2]
    P2 = lambda x, y, z=0: (P(x, y, z)[0], P(x, y, z)[1] + TOP)

    def flush():
        nonlocal base, ov, d
        base = Image.alpha_composite(base, ov)
        ov = Image.new('RGBA', base.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)

    d.text((14, TOP / 2), title, font=F(22), fill=AMBER, anchor='lm')
    d.line((0, TOP - 2, width, TOP - 2), fill=(125, 135, 130, 255), width=2)
    # floor: shooting area
    pts = [P2(*p) for p in spec['area']]
    d.polygon(pts, fill=(44, 48, 46, 255), outline=(205, 207, 200, 255))
    d.line(pts + [pts[0]], fill=(205, 207, 200, 255), width=3)
    for (sx, sy) in spec.get('start_marks', []):
        x, y = P2(sx, sy)
        d.text((x, y), 'X', font=F(20), fill=AMBER, anchor='mm')
    flush()

    items = []
    for w in spec['walls']:
        x0, y0, x1, y1, h, label = w
        cx_, cy_ = (x0 + x1) / 2, (y0 + y1) / 2
        items.append((cam.project((cx_, cy_, 0))[2], 'wall', w))
    for t in spec['targets']:
        items.append((cam.project((t[0], t[1], 0))[2], 'target', t))
    items.sort(key=lambda it: -it[0])
    for z, kind, obj in items:
        if kind == 'wall':
            x0, y0, x1, y1, h, label = obj
            quad = [P2(x0, y0, 0), P2(x1, y1, 0), P2(x1, y1, h), P2(x0, y0, h)]
            layer = Image.new('RGBA', base.size, (0, 0, 0, 0))
            ld = ImageDraw.Draw(layer)
            ld.polygon(quad, fill=(150, 153, 148, 150))
            hatch = Image.new('RGBA', base.size, (0, 0, 0, 0))
            hd = ImageDraw.Draw(hatch)
            minx, maxx = min(p[0] for p in quad), max(p[0] for p in quad)
            miny, maxy = min(p[1] for p in quad), max(p[1] for p in quad)
            k = int(minx - (maxy - miny))
            while k < maxx:
                hd.line((k, maxy, k + (maxy - miny), miny), fill=(232, 234, 228, 70), width=1)
                k += 7
            mask = Image.new('L', base.size, 0)
            ImageDraw.Draw(mask).polygon(quad, fill=255)
            hatch.putalpha(Image.composite(hatch.getchannel('A'), Image.new('L', base.size, 0), mask))
            layer = Image.alpha_composite(layer, hatch)
            ld = ImageDraw.Draw(layer)
            ld.line(quad + [quad[0]], fill=(232, 234, 228, 255), width=3)
            base = Image.alpha_composite(base, layer)
            d = ImageDraw.Draw(ov)
            qx = sum(p[0] for p in quad) / 4
            qy = sum(p[1] for p in quad) / 4
            if label:
                tw = d.textlength(label, font=F(16))
                d.rectangle((qx - tw / 2 - 5, qy - 12, qx + tw / 2 + 5, qy + 12), fill=(14, 22, 19, 200))
                d.text((qx, qy), label, font=F(16), fill=LIGHT, anchor='mm')
            flush()
        else:
            x, y, name = obj[0], obj[1], obj[2]
            opts = obj[3] if len(obj) > 3 else {}
            bx, by = P2(x, y, 0)
            tx, ty = P2(x, y, 5.2)
            h = max(20, int(by - ty))
            art = cover_sprite(tg) if opts.get('cover') else tg
            sp = art.resize((int(tg.width * h / tg.height), h), Image.LANCZOS)
            ov.paste(sp, (int(bx - sp.width / 2), int(by - sp.height)), sp)
            d = ImageDraw.Draw(ov)
            d.text((bx + opts.get('dx', 0), by - sp.height - 12 + opts.get('dy', 0)), name, font=F(22), fill=LIGHT, anchor='mm')
            flush()
    hd_ = spec.get('height_dim')
    if hd_:
        x, y, h = hd_
        a, b = P2(x, y, 0), P2(x, y, h)
        d.line((*a, *b), fill=AMBER, width=3)
        for tip, frm in ((b, a), (a, b)):
            ang = math.atan2(tip[1] - frm[1], tip[0] - frm[0])
            d.polygon([tip, (tip[0] - 9 * math.cos(ang - 0.4), tip[1] - 9 * math.sin(ang - 0.4)), (tip[0] - 9 * math.cos(ang + 0.4), tip[1] - 9 * math.sin(ang + 0.4))], fill=AMBER)
        side = spec.get('height_label_side', 'left')
        d.text(((a[0] + b[0]) / 2 + (12 if side == 'right' else -12), (a[1] + b[1]) / 2), "8' tall", font=F(20), fill=AMBER, anchor='lm' if side == 'right' else 'rm')
    flush()
    note = spec.get('footnote')
    if note:
        d.text((14, height + TOP - 8), note, font=F(16), fill=GRAY, anchor='lm')
        flush()
    return base.convert('RGB')


def render_oblique(spec, width, title='Angled view'):
    """Clean oblique (parallel-projection) view, like the brief's drawings: true-size shapes, solid wall slabs,
    tight crop. spec: {area, walls:[(x0,y0,x1,y1,h,label)], targets:[(x,y,name[,opts])], start_marks, footnote,
    shear (x shift per ft of depth), depth (vertical px per ft of depth, relative), zs (vertical px per ft of height)}"""
    tg = Image.open('assets/ui/uspsa-target-trex-standard.png').crop((14, 10, 139, 217))
    shear = spec.get('shear', 0.45)
    dscale = spec.get('depth', 0.42)
    zs = spec.get('zs', 0.95)
    th = spec.get('target_h', 5.2)

    def unit(x, y, z=0):
        return (x + y * shear, -(y * dscale + z * zs))

    areas = spec.get('areas') or [spec['area']]
    pts = [unit(*p) for ar in areas for p in ar]
    for (x0, y0, x1, y1, h, _l) in spec['walls']:
        pts += [unit(x0, y0), unit(x1, y1), unit(x0, y0, h), unit(x1, y1, h)]
    for t in spec['targets']:
        pts += [unit(t[0] - 1.3, t[1]), unit(t[0] + 1.3, t[1]), unit(t[0], t[1], th)]
    minx, maxx = min(p[0] for p in pts), max(p[0] for p in pts)
    miny, maxy = min(p[1] for p in pts), max(p[1] for p in pts)
    margin = 22
    S = (width - 2 * margin) / (maxx - minx)
    TOP = 40
    LABEL = 34
    height = int((maxy - miny) * S) + TOP + LABEL + 50
    ox = margin - minx * S
    oy = TOP + LABEL - miny * S

    def P(x, y, z=0):
        u = unit(x, y, z)
        return (ox + u[0] * S, oy + u[1] * S)

    base = _bg(width, height).convert('RGBA')
    ov = Image.new('RGBA', base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)

    def flush():
        nonlocal base, ov, d
        base = Image.alpha_composite(base, ov)
        ov = Image.new('RGBA', base.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)

    d.line((0, 1, width, 1), fill=(125, 135, 130, 255), width=2)
    d.text((14, TOP / 2 + 2), title, font=F(22), fill=AMBER, anchor='lm')
    d.line((0, TOP - 2, width, TOP - 2), fill=(125, 135, 130, 255), width=2)
    for ar in areas:
        fl = [P(*p) for p in ar]
        d.polygon(fl, fill=(44, 48, 46, 255))
        d.line(fl + [fl[0]], fill=(205, 207, 200, 255), width=3)
    for (sx, sy) in spec.get('start_marks', []):
        x, y = P(sx, sy)
        d.text((x, y), 'X', font=F(20), fill=AMBER, anchor='mm')
    flush()
    items = []
    for w in spec['walls']:
        items.append((-(w[1] + w[3]) / 2 + 0.001 * (w[0] + w[2]), 'wall', w))
    for t in spec['targets']:
        items.append((-t[1] + 0.001 * t[0], 'target', t))
    items.sort(key=lambda it: it[0])
    for _k, kind, obj in items:
        if kind == 'wall':
            x0, y0, x1, y1, h, label = obj
            quad = [P(x0, y0, 0), P(x1, y1, 0), P(x1, y1, h), P(x0, y0, h)]
            d.polygon(quad, fill=(158, 161, 156, 228))
            top = [P(x0, y0, h), P(x1, y1, h)]
            d.line(top, fill=(238, 240, 234, 255), width=4)
            d.line(quad + [quad[0]], fill=(214, 216, 210, 255), width=2)
            if label:
                cx = sum(q[0] for q in quad) / 4
                cy = sum(q[1] for q in quad) / 4
                d.text((cx, cy), label, font=F(15), fill=(20, 28, 24, 255), anchor='mm')
        else:
            x, y, name = obj[0], obj[1], obj[2]
            opts = obj[3] if len(obj) > 3 else {}
            bx, by = P(x, y, 0)
            tx, ty = P(x, y, th)
            h = max(20, int(by - ty))
            art = cover_sprite(tg, opts['cover']) if opts.get('cover') else tg
            sp = art.resize((int(tg.width * h / tg.height), h), Image.LANCZOS)
            d.bitmap((0, 0), Image.new('1', (1, 1), 0))
            ov.paste(sp, (int(bx - sp.width / 2), int(by - sp.height)), sp)
            d.text((bx + opts.get('dx', 0), by - sp.height - 13 + opts.get('dy', 0)), name, font=F(22), fill=LIGHT, anchor='mm')
        flush()
    hd_ = spec.get('height_dim')
    if hd_:
        x, y, h = hd_
        a, b = P(x, y, 0), P(x, y, h)
        d.line((*a, *b), fill=AMBER, width=3)
        for tip, frm in ((b, a), (a, b)):
            ang = math.atan2(tip[1] - frm[1], tip[0] - frm[0])
            d.polygon([tip, (tip[0] - 9 * math.cos(ang - 0.4), tip[1] - 9 * math.sin(ang - 0.4)), (tip[0] - 9 * math.cos(ang + 0.4), tip[1] - 9 * math.sin(ang + 0.4))], fill=AMBER)
        d.text(((a[0] + b[0]) / 2 + 12, (a[1] + b[1]) / 2), "8' tall", font=F(20), fill=AMBER, anchor='lm')
    note = spec.get('footnote')
    if note:
        d.text((14, height - 18), note, font=F(16), fill=GRAY, anchor='lm')
    flush()
    return base.convert('RGB')
