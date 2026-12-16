# Skill builder: Special Challenges (Practical Shooting Training, Stoeger & Park, pp. 225-226, Special Drills), as tiles with a fixed
# setup each (user, 2026-12-16: "under special challenges we could have a tile for table starts, seated starts, leaving positions, etc.";
# "make sure we're providing a specific range setup for each variation. Make the setup appropriate for the specific skill/challenge being
# trained"). Built on scene.py in the movement Skills' look (k_movement.py): positions as short marks, named in gray when there are two;
# the number over a target is the position it is shot from; distances and the 1 yd spacings as on the Rhythm Drill (k_rhythm.py).
# Feet: x across the range, y downrange from the position marks.
# The book prints no numbers. It names off-body starts and awkward positions (leans, crouches, prone), draws a sample (position 1 behind
# a barrel, position 2 with two targets, one with hard cover on both sides), and gives the into-and-out-of-position example (p. 226).
# Interpretations (see QC_TRACKER.md): every distance, size and target count is ours; a barrel is drawn 2 ft across, the stack 3 high.
# Usage: python3 tools/setup-graphics/k_special_challenges.py table|box|seated|lean|port|in-out [out.png]
#   table   Table Start (loaded gun and empty gun): a table in front of the position, three targets at 7 yd
#   box     Box Start: the same with an open box on the table
#   seated  Seated Start: a chair on the position, three targets at 7 yd
#   lean    Barrel Lean: the book's sample; a barrel stack 4 yd in front of position 1 hides its target at 7 yd (checked: at most a
#           sixth of the target shows from anywhere on the mark; leaning 1.5 ft past either end shows most of it); position 2, 5 yd
#           away, has two targets at 10 yd, one with hard cover on both sides
#   port    Low Port: a 4 ft x 6 ft barricade with a 12 in port, its bottom 2 ft up, in front of the position; two targets at 10 yd
#   in-out  Into and Out of Position (p. 226): position 1 with a target at 7 yd; position 2, 5 yd away, is the low port
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
from PIL import ImageFilter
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


# copied from g2204_calm_before_the_storm.py (22-04's table and chair)
def table(s, x0, x1, y0, y1, h=2.5):
    col = (150, 140, 120)
    for (lx, ly) in ((x0 + 0.15, y0 + 0.15), (x1 - 0.15, y0 + 0.15), (x0 + 0.15, y1 - 0.15), (x1 - 0.15, y1 - 0.15)):
        s.d.line((*s.U(lx, ly, 0), *s.U(lx, ly, h)), fill=(110, 104, 92), width=3)
    s.d.polygon([s.U(x0, y0, h), s.U(x1, y0, h), s.U(x1, y1, h), s.U(x0, y1, h)], fill=col, outline=(220, 214, 196))


def chair(s, x, y0, ss=4):
    """A folding chair facing downrange, seen from behind. y0: the line of its rear posts."""
    hw, seat, depth_ = 0.72, 1.5, 1.35
    def P(px, py, pz): return s.U(px, py, pz)
    corners = [P(x + dx, y0 + dy, z) for dx in (-0.9, 0.9) for dy in (-0.3, depth_ + 0.4) for z in (0, 3.1)]
    bx0 = int(min(c[0] for c in corners)) - 6; by0 = int(min(c[1] for c in corners)) - 6
    bx1 = int(max(c[0] for c in corners)) + 6; by1 = int(max(c[1] for c in corners)) + 6
    W_, H_ = (bx1 - bx0) * ss, (by1 - by0) * ss
    lay = Image.new('RGBA', (W_, H_), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    def Q(px, py, pz):
        u, v = P(px, py, pz); return ((u - bx0) * ss, (v - by0) * ss)
    tube, tube_hi, panel, panel_edge, seat_col = (128, 134, 132, 255), (176, 182, 178, 255), (38, 42, 41, 255), (150, 156, 152, 255), (84, 90, 88, 255)
    def rod(a, b, w=2.2):
        d.line((*Q(*a), *Q(*b)), fill=tube, width=int(w * ss))
        d.line((*Q(*a), *Q(*b)), fill=tube_hi, width=max(1, int(0.8 * ss)))
    shl = Image.new('L', (W_, H_), 0)
    ImageDraw.Draw(shl).polygon([Q(x - hw, y0 - 0.1, 0), Q(x + hw + 0.1, y0 - 0.1, 0), Q(x + hw + 0.1, y0 + depth_ + 0.3, 0), Q(x - hw, y0 + depth_ + 0.3, 0)], fill=110)
    shl = shl.filter(ImageFilter.GaussianBlur(3 * ss))
    lay.paste((0, 0, 0, 255), (0, 0), shl)
    for sx in (-1, 1):
        rod((x + sx * (hw - 0.06), y0 + depth_ - 0.1, seat), (x + sx * (hw - 0.06), y0 + depth_ + 0.2, 0))
    rod((x - hw + 0.05, y0 + depth_ + 0.15, 0.35), (x + hw - 0.05, y0 + depth_ + 0.15, 0.35), w=1.8)
    seat_poly = [Q(x - hw, y0 + 0.05, seat), Q(x + hw, y0 + 0.05, seat), Q(x + hw, y0 + depth_, seat), Q(x - hw, y0 + depth_, seat)]
    d.polygon(seat_poly, fill=seat_col, outline=panel_edge, width=int(1.2 * ss))
    for sx in (-1, 1):
        rod((x + sx * hw, y0 + 0.05, 0), (x + sx * hw, y0 - 0.12, 3.0), w=2.6)
    rod((x - hw, y0 + 0.02, 0.45), (x + hw, y0 + 0.02, 0.45), w=1.8)
    (l, t), (r, b) = Q(x - hw + 0.02, y0 - 0.1, 2.88), Q(x + hw - 0.02, y0 - 0.06, 2.12)
    d.rounded_rectangle((min(l, r), min(t, b), max(l, r), max(t, b)), radius=int(3 * ss), fill=panel, outline=panel_edge, width=int(1.3 * ss))
    lay = lay.resize((bx1 - bx0, by1 - by0), Image.LANCZOS)
    s.img.paste(lay, (bx0, by0), lay)


def open_box(s, x0, x1, y0, y1, z0, h):
    """An open box standing on a table top at height z0: its far and side walls, the dark inside, then the near wall."""
    side, inside, edge = (58, 62, 64), (24, 26, 27), (150, 156, 152)
    s.d.polygon([s.U(x0, y1, z0), s.U(x1, y1, z0), s.U(x1, y1, z0 + h), s.U(x0, y1, z0 + h)], fill=side, outline=edge)
    s.d.polygon([s.U(x0, y0, z0 + h), s.U(x1, y0, z0 + h), s.U(x1, y1, z0 + h), s.U(x0, y1, z0 + h)], fill=inside, outline=edge)
    s.d.polygon([s.U(x0, y0, z0), s.U(x1, y0, z0), s.U(x1, y0, z0 + h), s.U(x0, y0, z0 + h)], fill=side, outline=edge)


def port_barricade(s, cx, y=1.0):
    """The low port (copied from 99-53's Port B): a barricade 4 ft wide and 6 ft tall, a 12 in square port centred, its bottom 2 ft up."""
    s.wall(cx - 2, y, cx + 2, y, h=6)
    q = [s.U(cx - 0.5, y, 2), s.U(cx + 0.5, y, 2), s.U(cx + 0.5, y, 3), s.U(cx - 0.5, y, 3)]
    s.d.polygon(q, fill=(10, 14, 12)); s.d.line(q + [q[0]], fill=(232, 234, 228), width=1)


def side_note(o, x, y, z, words, anchor='lm'):
    px, py = o.U(x, y, z); o.d.text((px, py), words, font=F(14), fill=gray, anchor=anchor)


if mode in ('table', 'box', 'seated'):
    # one position, three targets at 7 yd, 1 yd apart (the Rhythm Drill's row)
    ROW = 7 * YD
    T = (-PAIR, 0.0, PAIR)
    o = scene(400, 21, 350)
    o.grid(-14, 14, -4, 28)
    AX = -9.5
    guides(o, AX, ROW, -HW - 0.3, T[0] - HALF - 0.3)
    for x in T: o.target(x, ROW, '')
    depth(o, AX, ROW, '7 yd', 'l', 0, 0)
    for xa, xb in zip(T, T[1:]): spacing(o, xa, xb, ROW)
    if mode == 'seated':
        mark(o, 0)
        chair(o, 0, -1.6)
        side_note(o, 1.1, -1.4, 1.6, 'chair')
    else:
        mark(o, 0)
        table(o, -2, 2, 0.6, 2.6)
        if mode == 'box':
            open_box(o, -1.0, 1.0, 1.0, 2.2, 2.5, 0.7)
            side_note(o, 2.3, 2.0, 2.5, 'table')
            side_note(o, 1.2, 1.6, 3.5, 'box')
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
    o.grid(-18, 16, -4, 32)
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
        o.target(P2 - PAIR / 2, R2, ''); number(o, T2[0], R2, '2')
        o.target(P2 + PAIR / 2, R2, '', cover='sides'); number(o, T2[1], R2, '2')     # in front of its neighbour: drawn after it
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
    mark(o, P1, 'Position 1'); mark(o, P2, 'Position 2')
    o.arrow((P1 + HW + 0.4, 0), (P2 - HW - 0.4, 0), w=3, sz=10)
    o.label(((P1 + P2) / 2, 2.2), '5 yd', 'mm', size=15)

stack([o.img], out)
