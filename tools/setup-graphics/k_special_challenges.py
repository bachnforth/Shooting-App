# Skill builder: Special Challenges (Practical Shooting Training, Stoeger & Park, pp. 225-226, Special Drills), as tiles with a fixed
# setup each (user, 2026-12-16: "under special challenges we could have a tile for table starts, seated starts, leaving positions, etc.";
# "make sure we're providing a specific range setup for each variation. Make the setup appropriate for the specific skill/challenge being
# trained"). Built on scene.py in the movement Skills' look (k_movement.py): positions as short marks, named in gray when there are two;
# the number over a target is the position it is shot from; distances and the 1 yd spacings as on the Rhythm Drill (k_rhythm.py).
# Feet: x across the range, y downrange from the position marks.
# The book prints no numbers. It names off-body starts and awkward positions (leans, crouches, prone), draws a sample (pp. 225 and 327:
# position 1 behind a barrel stack, position 2 with two targets, the left one with hard cover on both sides, the right one with a no-shoot
# over its lower part), and gives the into-and-out-of-position example (p. 226).
# Interpretations (see QC_TRACKER.md): every distance, size and target count is ours; a barrel is drawn 2 ft across, the stack 3 high.
# Usage: python3 tools/setup-graphics/k_special_challenges.py table|box|seated|lean|port|in-out [out.png]
#   table   Table Start (loaded gun and empty gun): a table in front of the position, three targets at 7 yd
#   box     Box Start (the entry was removed 2026-12-25; its drawing is kept): the same with an open box on the table, 2 ft x 1 ft and 8 in tall
#   seated  Seated Start: a chair, three targets at 7 yd from its front feet; the chair is the position, so no mark
#   lean    Barrel Lean: the book's sample, its three targets in its order (since 2026-12-25; before, one with hard cover, on the right);
#           a barrel stack 4 yd in front of position 1 hides its target at 7 yd (checked: at most a seventh of the target shows from
#           anywhere on the mark, half of it from 0.8 ft past either end and all of it from 1.8 ft); position 2, 5 yd away middle to
#           middle, has two targets at 10 yd, 1 yd apart, covered as on Soft Stops (k_movement.py)
#   port    Low Port: a barricade with a low port in front of the position; two targets at 10 yd. Drawn 4 ft x 6 ft with a 12 in port, its
#           top 39 in up: what a 5 ft 10 in shooter sitting on the heel needs to see the targets' A zones through it from 2.5 ft behind (by
#           average body proportions; 48 in kneeling upright). The caption gives no sizes (user, 2026-12-25) but what the exercise needs:
#           you have to kneel to see the targets through it
#   in-out  Into and Out of Position (p. 226): position 1 with a target at 7 yd; position 2, 5 yd away middle to middle, is the low port
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
from PIL import ImageFilter
import math
mode = sys.argv[1]
name = {'table': 'table-start', 'box': 'box-start', 'seated': 'seated-start', 'lean': 'barrel-lean', 'port': 'low-port', 'in-out': 'in-and-out'}[mode]
out = sys.argv[2] if len(sys.argv) > 2 else f'assets/ui/skill-special-{name}-setup.png'
GUIDE = (150, 160, 154, 200)
YD = 3
HALF = 0.75                                    # half the 18-inch target face
HW = 1.6                                       # half width of a position mark
PAIR = 2 * HALF + YD                           # target centres 1 yd apart edge to edge


def scene(H, S, OY):
    o = Scene(H, S, 330, OY, YO=-4, dep=0.38, zs=1.0, tw=1.9)
    o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
    return o


def mark(o, x, label=None):
    o.area([(x - HW, -0.3), (x + HW, -0.3), (x + HW, 0.3), (x - HW, 0.3)])
    if label: o.label((x, -2.3), label, 'mm', size=15, col=gray)


def depth(o, AX, y, words, side, from_x, to_x):
    """Distance from the position line (y 0) to a row at y: dashed guides from from_x (on the line) and to_x (on the row) to the
    arrow at AX; the number on the open side ('l' left of the arrow, 'r' right)."""
    o.arrow((AX, 0.4), (AX, y - 0.4), w=3, sz=10)
    if side == 'l': o.label((AX - 0.45, y / 2), words, 'rm', size=15)
    else: o.label((AX + 0.45, y / 2), words, 'lm', size=15)


def guides(o, AX, y, from_x, to_x):
    o.dashed((from_x, 0), (AX + (0.4 if AX > from_x else -0.4), 0), col=GUIDE)
    o.dashed((to_x, y), (AX + (0.4 if AX > to_x else -0.4), y), col=GUIDE)


def spacing(o, xa, xb, y):
    """1 yd between the edges of neighbouring targets centred at xa < xb: guides toward the shooter, the arrow in front of the row."""
    ya = y - 4.0
    a, b = xa + HALF, xb - HALF
    o.dashed((a, y - 0.6), (a, ya - 0.6), col=GUIDE)
    o.dashed((b, y - 0.6), (b, ya - 0.6), col=GUIDE)
    o.arrow((a + 0.15, ya), (b - 0.15, ya), w=3, sz=9)
    o.label(((a + b) / 2 + 0.2, ya - 2.8), '1 yd', 'mm', size=15)


def number(o, x, y, n):
    o.label((x, y + 0.2, 5.6), n, 'mb', size=17, col=light)


# The table (user, 2026-12-16: "In comparison with the target art, the table looks very unprofessional. Please spend sometime improving
# the design to give it a good finished result"): drawn in the target art's look, on a 4x layer scaled down (smooth edges): the stand's
# warm gray, light faces with darker sides, a dark outline round the whole piece, and a soft blurred shadow under it on the floor. A
# folding range table: a top 2 in thick on two leg frames inset from the ends, each two legs with a brace.
SS = 4
OUTLINE = (20, 24, 21, 255)
LEG, LEG_HI = (116, 112, 104, 255), (150, 146, 136, 255)


def _layer(s, pts):
    """A clear 4x layer over the screen box round these points (x, y, z), and the point-to-layer function."""
    sc = [s.U(*p) for p in pts]
    bx0 = int(min(c[0] for c in sc)) - 10; by0 = int(min(c[1] for c in sc)) - 10
    bx1 = int(max(c[0] for c in sc)) + 10; by1 = int(max(c[1] for c in sc)) + 10
    lay = Image.new('RGBA', ((bx1 - bx0) * SS, (by1 - by0) * SS), (0, 0, 0, 0))
    def Q(px, py, pz):
        u, v = s.U(px, py, pz); return ((u - bx0) * SS, (v - by0) * SS)
    return lay, Q, (bx0, by0, bx1, by1)


def _finish(s, obj, Q, box, shadow, alpha=125, blur=2.5):
    """Shadow (a floor polygon, blurred), then the dark outline round the piece (as the target art's), then the piece, pasted down."""
    out = Image.new('RGBA', obj.size, (0, 0, 0, 0))
    m = Image.new('L', obj.size, 0); ImageDraw.Draw(m).polygon([Q(*p) for p in shadow], fill=alpha)
    out.paste((0, 0, 0, 255), (0, 0), m.filter(ImageFilter.GaussianBlur(blur * SS)))
    ring = obj.getchannel('A').point(lambda a: 255 if a > 40 else 0).filter(ImageFilter.MaxFilter(2 * SS + 1))
    out.paste(OUTLINE, (0, 0), ring)
    out.alpha_composite(obj)
    bx0, by0, bx1, by1 = box
    out = out.resize((bx1 - bx0, by1 - by0), Image.LANCZOS)
    s.img.paste(out, (bx0, by0), out)


def _post(d, Q, a, b, w=2.2):
    d.line((*Q(*a), *Q(*b)), fill=LEG, width=int(w * SS))
    off = 0.35 * w * SS                                                 # a lit left side, as on the stand legs
    (ax, ay), (bx, by) = Q(*a), Q(*b)
    d.line((ax - off, ay, bx - off, by), fill=LEG_HI, width=max(1, int(0.6 * SS)))


def _shaded(lay, Q, poly, top, bottom):
    """A face filled with a gradient from its highest screen row (top) to its lowest (bottom)."""
    q = [Q(*p) for p in poly]
    m = Image.new('L', lay.size, 0); ImageDraw.Draw(m).polygon(q, fill=255)
    y0 = int(min(p[1] for p in q)); y1 = max(y0 + 1, int(max(p[1] for p in q)))
    grad = Image.new('RGBA', lay.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(grad)
    for y in range(y0, y1 + 1):
        t = (y - y0) / (y1 - y0)
        gd.line((0, y, lay.size[0], y), fill=tuple(int(top[k] + (bottom[k] - top[k]) * t) for k in range(3)) + (255,))
    lay.paste(grad, (0, 0), m)


def _seam(d, Q, a, b, col=(52, 50, 46, 255), w=0.9):
    d.line((*Q(*a), *Q(*b)), fill=col, width=max(1, int(w * SS)))


def table(s, x0, x1, y0, y1, h=2.5, t=0.17):
    obj, Q, box = _layer(s, [(x0, y0, 0), (x1, y1, 0), (x0, y1, h), (x1, y0, h), (x0 - 0.6, y0 - 0.6, 0), (x1 + 0.8, y1 + 0.4, 0)])
    d = ImageDraw.Draw(obj)
    lx = (x0 + 0.5, x1 - 0.5); fy = (y0 + 0.2, y1 - 0.2)
    for x in lx:                                                        # the frames: far leg, the brace, near leg
        _post(d, Q, (x, fy[1], 0), (x, fy[1], h - t))
        _post(d, Q, (x, fy[0], h - t - 0.5), (x, fy[1], h - t - 0.5), w=1.6)
        _post(d, Q, (x, fy[0], 0), (x, fy[0], h - t))
    # the top: the right end and the near edge (2 in thick), then the top face, lighter toward the far side, with a lit near edge
    _shaded(obj, Q, [(x1, y0, h - t), (x1, y1, h - t), (x1, y1, h), (x1, y0, h)], (104, 100, 92), (92, 88, 81))
    _shaded(obj, Q, [(x0, y0, h - t), (x1, y0, h - t), (x1, y0, h), (x0, y0, h)], (128, 123, 113), (108, 104, 96))
    _shaded(obj, Q, [(x0, y0, h), (x1, y0, h), (x1, y1, h), (x0, y1, h)], (176, 170, 156), (156, 150, 137))
    _seam(d, Q, (x0, y0, h), (x1, y0, h), col=(206, 200, 186, 255), w=1.1)
    _seam(d, Q, (x1, y0, h), (x1, y0, h - t))
    # a soft oval shadow under the top, as under the targets
    cx, cy, rx, ry = (x0 + x1) / 2 + 0.15, (y0 + y1) / 2, (x1 - x0) / 2 + 0.3, (y1 - y0) / 2 + 0.2
    shadow = [(cx + rx * math.cos(a), cy + ry * math.sin(a), 0) for a in [k * math.pi / 18 for k in range(36)]]
    _finish(s, obj, Q, box, shadow, alpha=105, blur=3.5)


def chair(s, x, y, w=1.5, d=1.35, seat=1.45, top=2.75, t=0.13):
    """A folding chair facing downrange, seen from behind, in the table's look (outline, shaded faces, soft shadow). y: the line of its
    front feet. The back frame runs from the front feet up behind the seat to the top of the backrest; the rear legs from under the
    front of the seat down to the rear feet."""
    h = w / 2; ry = y - d - 0.1                                         # half its width; the rear feet's line
    obj, Q, box = _layer(s, [(x - h - 0.4, ry - 0.5, 0), (x + h + 0.6, y + 0.4, 0), (x - h, ry, top + 0.1), (x + h, y, top + 0.1)])
    dr = ImageDraw.Draw(obj)
    by = lambda z: y - (y - ry) * z / top                               # the back frame leans back as it rises
    for sx in (-1, 1):                                                  # the back frame below the seat, its cross-bar, then the rear legs
        _post(dr, Q, (x + sx * (h - 0.05), y, 0), (x + sx * (h - 0.05), by(seat), seat), w=2.0)
    _post(dr, Q, (x - h + 0.05, by(0.45), 0.45), (x + h - 0.05, by(0.45), 0.45), w=1.5)
    # the seat: its rear edge, then its top, lighter toward the far side, with a lit rear edge (as the table's)
    y0, y1 = y - d, y - 0.05
    _shaded(obj, Q, [(x - h, y0, seat - t), (x + h, y0, seat - t), (x + h, y0, seat), (x - h, y0, seat)], (128, 123, 113), (108, 104, 96))
    _shaded(obj, Q, [(x - h, y0, seat), (x + h, y0, seat), (x + h, y1, seat), (x - h, y1, seat)], (176, 170, 156), (150, 144, 131))
    _seam(dr, Q, (x - h, y0, seat), (x + h, y0, seat), col=(206, 200, 186, 255), w=1.0)
    for sx in (-1, 1):
        _post(dr, Q, (x + sx * (h - 0.16), ry, 0), (x + sx * (h - 0.16), y0, seat - t), w=2.2)
    _post(dr, Q, (x - h + 0.16, ry + 0.02, 0.4), (x + h - 0.16, ry + 0.02, 0.4), w=1.5)
    # the back frame above the seat, and the backrest on it: a panel with a lit top edge
    for sx in (-1, 1):
        _post(dr, Q, (x + sx * (h - 0.05), by(seat), seat - t), (x + sx * (h - 0.05), ry, top), w=2.2)
    z0, z1 = top - 0.72, top
    _shaded(obj, Q, [(x - h, by(z0), z0), (x + h, by(z0), z0), (x + h, ry, z1), (x - h, ry, z1)], (150, 144, 132), (118, 113, 104))
    _seam(dr, Q, (x - h, ry, z1), (x + h, ry, z1), col=(206, 200, 186, 255), w=1.1)
    cx, cy, rx, ryy = x + 0.12, (y + ry) / 2, h + 0.3, (y - ry) / 2 + 0.25
    shadow = [(cx + rx * math.cos(a), cy + ryy * math.sin(a), 0) for a in [k * math.pi / 18 for k in range(36)]]
    _finish(s, obj, Q, box, shadow, alpha=105, blur=3.5)


def open_box(s, x0, x1, y0, y1, z0, h, t=0.07):
    """An open cardboard box on the table top at height z0, in the target art's cardboard browns and outline: the opening, going dark
    toward the floor, inside a lit rim (the board's edge, t thick), so that it reads as open at phone size, and the near wall."""
    z1 = z0 + h
    obj, Q, box = _layer(s, [(x0, y0, z0), (x1, y1, z1), (x0 - 0.3, y0 - 0.3, z0), (x1 + 0.4, y1, z1)])
    d = ImageDraw.Draw(obj)
    _shaded(obj, Q, [(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], (96, 73, 47), (20, 15, 10))          # the far wall's inside
    _shaded(obj, Q, [(x0, y0, z0), (x0, y1, z0), (x0, y1, z1), (x0, y0, z1)], (122, 94, 61), (102, 78, 50))        # the left wall's outside
    for a, b in ((x0, x0 + t), (x1, x1 - t)):                           # the side walls' rims
        _shaded(obj, Q, [(a, y0, z1), (a, y1, z1), (b, y1, z1), (b, y0, z1)], (150, 118, 79), (168, 132, 90))
    _shaded(obj, Q, [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], (168, 132, 90), (146, 113, 74))      # the near wall
    _seam(d, Q, (x0, y1, z1), (x1, y1, z1), col=(176, 144, 101, 255), w=1.1)
    _seam(d, Q, (x0, y0, z1), (x1, y0, z1), col=(214, 182, 136, 255), w=1.2)
    _finish(s, obj, Q, box, [(x0 + 0.05, y0 - 0.02, z0), (x1 + 0.25, y0, z0), (x1 + 0.25, y1 + 0.05, z0), (x0 + 0.05, y1, z0)], alpha=90, blur=1.5)


def port_barricade(s, cx, y=2.0, w=4.0, h=6.0, port=(2.25, 3.25), t=0.3, b=0.3):
    """The low port (since 2026-12-25 in the table's look, before that the classifiers' flat wall): a barricade w wide and h tall on two
    feet, a panel in a frame of boards (b wide, t thick), and the opening, framed the same way, that the floor shows through. It stands a
    step in front of the position, so that the mark stays clear. The opening is named beside it, on a line as on the Standards' target
    pictures (s_standard_targets.py), so that "port" does not read as the barricade."""
    x0, x1, hp = cx - w / 2, cx + w / 2, (port[1] - port[0]) / 2
    p0, p1 = port
    obj, Q, box = _layer(s, [(x0 - 0.6, y - 1.2, 0), (x1 + 0.8, y + 1.4, 0), (x0, y + t, h), (x1, y, h)])
    d = ImageDraw.Draw(obj)
    face = lambda a0, z0, a1, z1: [(a0, y, z0), (a1, y, z0), (a1, y, z1), (a0, y, z1)]
    for x in (x0 + 0.45, x1 - 0.45):                                    # the feet, flat on the floor: the top, then the near end
        _shaded(obj, Q, [(x - 0.14, y - 0.9, 0.16), (x + 0.14, y - 0.9, 0.16), (x + 0.14, y + 0.9, 0.16), (x - 0.14, y + 0.9, 0.16)], (164, 158, 145), (150, 144, 131))
        _shaded(obj, Q, [(x - 0.14, y - 0.9, 0), (x + 0.14, y - 0.9, 0), (x + 0.14, y - 0.9, 0.16), (x - 0.14, y - 0.9, 0.16)], (122, 117, 108), (104, 100, 92))
    _shaded(obj, Q, [(x0, y, h), (x1, y, h), (x1, y + t, h), (x0, y + t, h)], (196, 190, 176), (184, 178, 164))      # the top edge
    _shaded(obj, Q, face(x0, 0.1, x1, h), (156, 150, 138), (122, 117, 108))                                         # the boards
    shade = lambda z: tuple(int(104 + 30 * z / h - c) for c in (0, 5, 14))
    for a0, z0, a1, z1 in ((x0 + b, 0.1 + b, x1 - b, p0 - b / 2), (x0 + b, p1 + b / 2, x1 - b, h - b),              # the panel between them, a
                           (x0 + b, p0 - b / 2, cx - hp - b / 2, p1 + b / 2), (cx + hp + b / 2, p0 - b / 2, x1 - b, p1 + b / 2)):   # little darker
        _shaded(obj, Q, face(a0, z0, a1, z1), shade(z1), shade(z0))
    _seam(d, Q, (x0, y, h), (x1, y, h), col=(212, 206, 192, 255), w=1.1)
    # the opening: cut right through, then the two sides of its boards that show, the sill lit and the right side dark
    hole = Image.new('L', obj.size, 0); ImageDraw.Draw(hole).polygon([Q(*q) for q in face(cx - hp, p0, cx + hp, p1)], fill=255)
    obj.paste((0, 0, 0, 0), (0, 0), hole)
    inside = Image.new('RGBA', obj.size, (0, 0, 0, 0))
    _shaded(inside, Q, [(cx - hp, y, p0), (cx + hp, y, p0), (cx + hp, y + t, p0), (cx - hp, y + t, p0)], (176, 170, 156), (190, 184, 170))
    _shaded(inside, Q, [(cx + hp, y, p0), (cx + hp, y + t, p0), (cx + hp, y + t, p1), (cx + hp, y, p1)], (92, 88, 81), (104, 100, 92))
    obj.paste(inside, (0, 0), Image.composite(inside.getchannel('A'), Image.new('L', obj.size, 0), hole))
    cy, rx, ry = y + 0.1, w / 2 + 0.35, 1.05
    shadow = [(cx + 0.15 + rx * math.cos(a), cy + ry * math.sin(a), 0) for a in [k * math.pi / 18 for k in range(36)]]
    _finish(s, obj, Q, box, shadow, alpha=105, blur=3.5)
    zc = (p0 + p1) / 2
    s.d.line((*s.U(cx + hp + 0.22, y, zc), *s.U(x1 + 0.45, y, zc)), fill=(200, 206, 200), width=1)
    side_note(s, x1 + 0.6, y, zc, 'port')


def side_note(o, x, y, z, words, anchor='lm'):
    px, py = o.U(x, y, z); o.d.text((px, py), words, font=F(14), fill=gray, anchor=anchor)


if mode in ('table', 'box', 'seated'):
    # one position, three targets at 7 yd, 1 yd apart (the Rhythm Drill's row)
    ROW = 7 * YD
    T = (-PAIR, 0.0, PAIR)
    o = scene(400, 21, 350)
    o.grid(-14, 14, -4, 28)
    AX = -9.5
    guides(o, AX, ROW, -(0.75 if mode == 'seated' else HW) - 0.3, T[0] - HALF - 0.3)   # from the chair's front feet, or the mark
    for x in T: o.target(x, ROW, '')
    depth(o, AX, ROW, '7 yd', 'l', 0, 0)
    for xa, xb in zip(T, T[1:]): spacing(o, xa, xb, ROW)
    if mode == 'seated':
        chair(o, 0, 0)
        side_note(o, 1.1, -1.4, 1.75, 'chair')
    else:
        mark(o, 0)
        table(o, -2, 2, 0.6, 2.6)
        if mode == 'box':
            open_box(o, -1.0, 1.0, 1.1, 2.1, 2.5, 8 / 12)
            side_note(o, 2.3, 2.0, 2.5, 'table')
            side_note(o, -1.25, 1.6, 3.45, 'box', 'rm')      # on its own side, clear of the table's name
        else:
            side_note(o, 2.3, 2.0, 2.5, 'table')

elif mode == 'port':
    ROW = 10 * YD
    T = (-PAIR / 2, PAIR / 2)
    o = scene(470, 21, 420)
    o.grid(-12, 12, -4, 32)
    AX = -6.5
    guides(o, AX, ROW, -HW - 0.3, T[0] - HALF - 0.3)
    for x in T: o.target(x, ROW, '')
    depth(o, AX, ROW, '10 yd', 'l', 0, 0)
    spacing(o, T[0], T[1], ROW)
    mark(o, 0)
    port_barricade(o, 0)

else:
    # two positions 5 yd apart, centre to centre
    P1, P2 = -9.0, 6.0
    o = scene(430, 18, 390)
    o.grid(-18, 16, -4 if mode == 'lean' else -8, 32)                    # on in-out the names stand farther down
    R2 = 10 * YD
    T2 = (P2 - PAIR / 2, P2 + PAIR / 2)
    AR = P2 + 5.5
    guides(o, AR, R2, P2 + HW + 0.3, T2[1] + HALF + 0.3)
    if mode == 'lean':
        BY, R1 = 4 * YD, 7 * YD
        # 7 yd to position 1's target and 4 yd to the barrels, on the open floor at the left
        A7, A4 = -14.5, -12.5
        o.dashed((P1 - HW - 0.3, 0), (A7 - 0.4, 0), col=GUIDE)
        o.dashed((P1 - HALF - 0.3, R1), (A7 - 0.4, R1), col=GUIDE)
        o.dashed((P1 - 1.2, BY), (A4 - 0.4, BY), col=GUIDE)
        o.target(T2[0], R2, '', cover='sides'); number(o, T2[0], R2, '2')
        o.target(T2[1], R2, ''); o.ns_face(T2[1], R2, drop=5.2 * (23 - 5) / 207); number(o, T2[1], R2, '2')   # one head height, as k_distance_changeup.py
        o.target(P1, R1, ''); number(o, P1, R1, '1')
        o.barrels(P1, BY, n=3, r=1.0)
        o.arrow((A7, 0.4), (A7, R1 - 0.4), w=3, sz=10); o.label((A7 - 0.45, R1 / 2 + 1.5), '7 yd', 'rm', size=15)
        o.arrow((A4, 0.4), (A4, BY - 0.4), w=3, sz=9); o.label((A4 + 0.45, BY / 2), '4 yd', 'lm', size=15)
    else:
        R1 = 7 * YD
        A7 = P1 - 4.5
        guides(o, A7, R1, P1 - HW - 0.3, P1 - HALF - 0.3)
        for x in T2: o.target(x, R2, ''); number(o, x, R2, '2')
        o.target(P1, R1, ''); number(o, P1, R1, '1')
        depth(o, A7, R1, '7 yd', 'l', 0, 0)
    spacing(o, T2[0], T2[1], R2)
    depth(o, AR, R2, '10 yd', 'r', 0, 0)
    if mode == 'in-out': port_barricade(o, P2)
    if mode == 'lean':                                                   # from the middle of each mark, as on Soft Stops
        yp = 3.4
        for x in (P1, P2): o.dashed((x, 0.6), (x, yp + 0.6), col=GUIDE)
        o.arrow((P1 + 0.15, yp), (P2 - 0.15, yp), w=3, sz=10)
        o.label(((P1 + P2) / 2 + 0.2, yp + 2.4), '5 yd', 'mm', size=15)
        mark(o, P1, 'Position 1'); mark(o, P2, 'Position 2')
    else:                                                                # the same, in front of the marks and over their names, as on
        mark(o, P1); mark(o, P2)                                         # Hitting the Spot: the barricade stands right behind position 2's
        yp = -3.2
        for x in (P1, P2): o.dashed((x, -0.8), (x, yp - 0.3), col=GUIDE)
        o.arrow((P1 + 0.15, yp), (P2 - 0.15, yp), w=3, sz=10)
        o.label(((P1 + P2) / 2, yp - 2.6), '5 yd', 'mm', size=15)
        for i, x in enumerate((P1, P2)): o.label((x, yp - 2.6), f'Position {i + 1}', 'mm', size=15, col=gray)

stack([o.img], out)
