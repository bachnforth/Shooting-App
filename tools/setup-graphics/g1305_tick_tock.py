# CM 13-05 Tick-Tock. Built on scene.py: the whole stage, then the target cluster enlarged (front view, true heights).
# Feet: x across the range with the centerline at 0, y up-range from the front fault line (Box A's up-range edge), z up.
# Printed numbers kept as printed: targets 21 ft from the front fault line; T1 and T3 shoulders 4 ft; the no-shoot's edges touch the C-zone
# scoring lines of T1 and T3; the no-shoot's top is 18 in above T2's bottom edge; T4's top is 18 in above the no-shoot's bottom edge;
# Box A 3 ft x 3 ft; standard-height table of any size.
# Interpretations (see QC_TRACKER.md): the no-shoot's shoulders are level with T1's and T3's (the brief's enlarged picture); T2, the no-shoot
# and T4 share one stand on the centerline; the black wedges on the no-shoot's shoulders in the brief's pictures are hard cover; the table
# stands just in front of Box A; the toe marks are on the back edge of Box A, 1 ft apart; plates are the app's metric art at true height.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
import numpy as np
PXH, PXV = 125 / 1.9, 207 / 5.2              # target-art pixels per foot across / up
HEAD, BODY = 18 / PXV, 83 / PXV              # head height, body height (shoulder line to bottom) in feet
HALF, CX = 56.5 / PXH, 41 / PXH              # half the plate's width; half the C zone's width
HEADX = 21 / PXH                             # half the head's width
SH = 4.0                                     # T1 / T3 (and, as drawn, the no-shoot) shoulder height
NS_TOP, NS_BOT = SH + HEAD, SH - BODY
T2_BOT = NS_TOP - 1.5; T2_TOP = T2_BOT + HEAD + BODY
T4_TOP = NS_BOT + 1.5; T4_BOT = T4_TOP - HEAD - BODY
T13X = HALF + CX                             # T1 / T3 centres: the no-shoot's edges on their C-zone lines
ROW = 21

def plate_mask():
    ring = Image.new('L', tg.size, 0); ImageDraw.Draw(ring).polygon(RING_OUTLINE, fill=255)
    head = np.zeros(tg.size[::-1], bool); head[5:23, STEM_LEFT:83] = True
    return (np.array(ring) > 0) | head

def plate_art():
    arr = np.array(tg); arr[~plate_mask()] = 0; return Image.fromarray(arr, 'RGBA')

def put(s, art, x, y, z_top):
    """A plate canvas (same size as the target art) with its head top at height z_top."""
    kx, ky = s.tw * s.S / tg.width, s.zs * s.S / PXV
    sp = art.resize((max(1, int(art.width * kx)), max(1, int(art.height * ky))), Image.LANCZOS)
    bx, by = s.U(x, y, z_top); s.img.paste(sp, (int(bx - 62.5 * kx), int(by - 5 * ky)), sp)

def posts(s, x, y, top, bar=0.6):
    """A plain stand: two posts and a crossbar, drawn behind the plates."""
    w = max(2, int(0.07 * s.S)); col = (130, 128, 120)
    for dx in (-0.73, 0.73):
        s.d.line((*s.U(x + dx, y, 0), *s.U(x + dx, y, top)), fill=col, width=w)
    s.d.line((*s.U(x - 0.73, y, bar), *s.U(x + 0.73, y, bar)), fill=col, width=w)

def wedge(s, x, y, side):
    """Black hard cover on the no-shoot's shoulder, from its shoulder corner down to the side of T4's head (the brief's picture)."""
    A, B = (side * HALF, NS_TOP - 26 / PXV), (side * 50 / PXH, NS_TOP - HEAD)
    C, D = (side * HEADX, T4_TOP), (side * HEADX, T4_TOP - 0.25)
    s.d.polygon([s.U(x + px, y, pz) for px, pz in (A, B, C, D)], fill=(8, 8, 8, 255))

def cluster(s, x, y, labels=True, lsize=22, gap=10, shadow=True):
    if shadow:
        for cx in (x - T13X, x, x + T13X): s.shadow_target(cx, y)
    posts(s, x, y, T2_BOT + 1.0); posts(s, x - T13X, y, NS_BOT + 0.6); posts(s, x + T13X, y, NS_BOT + 0.6)
    pa = plate_art()
    put(s, pa, x, y, T2_TOP)                                       # T2 at the back
    put(s, pa, x - T13X, y, SH + HEAD); put(s, pa, x + T13X, y, SH + HEAD)
    put(s, ns_face_art(), x, y, NS_TOP)                            # the no-shoot over T1, T3 and T2's bottom
    wedge(s, x, y, -1); wedge(s, x, y, 1)
    put(s, pa, x, y, T4_TOP)                                       # T4 in front
    if labels:
        f = F(lsize)
        px, py = s.U(x, y, T2_TOP); s.d.text((px, py - gap), 'T2', font=f, fill=light, anchor='mb')
        px, py = s.U(x - T13X - HALF, y, SH - 0.6); s.d.text((px - gap, py), 'T1', font=f, fill=light, anchor='rm')
        px, py = s.U(x + T13X + HALF, y, SH - 0.6); s.d.text((px + gap, py), 'T3', font=f, fill=light, anchor='lm')
        if s.dep == 0:                                             # front view: under T4, between its stand posts, below the crossbar
            px, py = s.U(x, y, 0.3); s.d.text((px, py), 'T4', font=f, fill=light, anchor='mm')
        else:                                                      # whole stage: under the cluster, left of the centerline
            px, py = s.U(x, y, 0); s.d.text((px - 6, py + gap), 'T4', font=f, fill=light, anchor='rt')

def table(s, x0, x1, y0, y1, h=2.5):
    col = (150, 140, 120)
    for (lx, ly) in ((x0 + 0.15, y0 + 0.15), (x1 - 0.15, y0 + 0.15), (x0 + 0.15, y1 - 0.15), (x1 - 0.15, y1 - 0.15)):
        s.d.line((*s.U(lx, ly, 0), *s.U(lx, ly, h)), fill=(110, 104, 92), width=3)
    s.d.polygon([s.U(x0, y0, h), s.U(x1, y0, h), s.U(x1, y1, h), s.U(x0, y1, h)], fill=col, outline=(220, 214, 196))

# ---------------- whole stage ----------------
o = Scene(700, 22, 330, 650, YO=-5, zs=1.0, tw=1.9)
o.grid(-8, 8, -5, 24)
o.dashed((0, 0.2), (0, ROW - 0.4), col=(150, 160, 154, 170))
o.label((0.5, 8), 'centerline', 'lm', size=14, col=gray)
o.area([(-1.5, -3), (1.5, -3), (1.5, 0), (-1.5, 0)])
o.label((2.0, -1.5), 'Box A', 'lm', size=17, col=light)
for xm in (-0.5, 0.5):                       # toe marks on the back edge of Box A
    px, py = o.U(xm, -3); o.d.text((px, py + 10), 'X', font=F(15), fill=amber, anchor='mm')
o.dashed((-6.4, 0), (-1.6, 0)); o.dashed((-6.4, ROW), (-2.6, ROW))
cluster(o, 0, ROW, lsize=20, gap=6)
table(o, -1.5, 1.5, 0.2, 2.2)
o.arrow((-6.0, 0.3), (-6.0, ROW - 0.3)); o.label((-6.5, ROW / 2), '21 ft', 'rm')
o.d.text((14, o.H - 36), 'Box A is 3 ft x 3 ft. X = toe marks. The table stands in front of Box A.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'The targets are enlarged below.', font=F(14), fill=gray, anchor='lm')
# ---------------- targets, enlarged (front view) ----------------
e = Scene(560, 72, 330, 470, 'Targets, enlarged', YO=0, zs=1.0, tw=1.9, dep=0.0)
e.d.line((*e.U(-3.6, 0, 0), *e.U(3.6, 0, 0)), fill=(120, 140, 132), width=2)   # the ground
cluster(e, 0, 0, lsize=26, gap=12, shadow=False)
# 4 ft: the ground to T1's shoulders (left of T1)
lx = -T13X - HALF - 0.75
gx0, gy0 = e.U(lx - 0.25, 0, SH); gx1, gy1 = e.U(-T13X - HALF + 0.02, 0, SH)
e.d.line((gx0, gy0, gx1, gy1), fill=(150, 160, 154, 200), width=2)
(ax0, ay0), (ax1, ay1) = e.U(lx, 0, 0.05), e.U(lx, 0, SH - 0.05)
e.d.line((ax0, ay0, ax1, ay1), fill=amber, width=3); e.head((ax0, ay0), (ax1, ay1), amber, 11); e.head((ax1, ay1), (ax0, ay0), amber, 11)
e.d.text((ax0 - 12, (ay0 + ay1) / 2), '4 ft', font=F(22), fill=amber, anchor='rm')
e.d.text((14, e.H - 16), 'Front view.', font=F(14), fill=gray, anchor='lm')
stack([o.img, e.img], 'assets/ui/uspsa-13-05-setup.png')
