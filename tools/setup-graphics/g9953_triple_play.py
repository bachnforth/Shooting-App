# CM 99-53 Triple Play. Built on scene.py: whole stage (true height), then the three arrays enlarged side by side.
# Feet: x across the range with the centerline at 0, y downrange from Box A's front edge.
# Printed numbers kept as printed: every target on one row 34 ft from Box A; 1 ft between neighbors in each array; 16 ft from PP1 to
# the centerline and from the centerline to T3; barricade 2 ft x 6 ft with Port B, a 12 in square port 6 in from each side, its bottom
# 4 ft above the ground; Box A 2 ft x 3 ft; paper targets 5 ft at the shoulders; plates 2 ft above the ground on a standard plate stand.
# Interpretations (see QC_TRACKER.md): the 16 ft run between centers (PP1's center, the centerline through PP2's center, T3's center:
# where the brief's guides start); the 1 ft gaps run between stand legs, popper foot tabs and plate-stand feet (the brief's guides);
# the plate stand is drawn with a foot bar about 10 in wide and the plate's bottom edge 2 ft up; targets square to Box A ("at right
# angles to the shooter"); the barricade on Box A's front edge, as wide as the box; the 34 ft runs from Box A's front edge.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-99-53-setup.png'
LEG = 0.73                       # centre of a stand leg from the target centre (art 1.9 ft wide)
TAB = 0.082 * 4.0                # half width of a popper's foot tab
FOOT = 0.8                       # plate-stand foot bar
GUIDE = (150, 160, 154, 200)
ROW = 34
# centers: left array T1 PP1 P1; middle T2 PP2 P2 (PP2 on the centerline); right P3 T3 PP3
PP1, PP2, T3 = -16.0, 0.0, 16.0
X = {'T1': PP1 - TAB - 1 - LEG, 'PP1': PP1, 'P1': PP1 + TAB + 1 + FOOT / 2,
     'T2': PP2 - TAB - 1 - LEG, 'PP2': PP2, 'P2': PP2 + TAB + 1 + FOOT / 2,
     'P3': T3 - LEG - 1 - FOOT / 2, 'T3': T3, 'PP3': T3 + LEG + 1 + TAB}
GROUPS = [('T1', 'PP1', 'P1'), ('T2', 'PP2', 'P2'), ('P3', 'T3', 'PP3')]
# the 1 ft gaps: (left end, right end) of each
EDGE = {'T': (-LEG, LEG), 'P': (-FOOT / 2, FOOT / 2), 'PP': (-TAB, TAB)}
def kind(n): return 'PP' if n.startswith('PP') else n[0]
def gaps():
    for g in GROUPS:
        for a, b in zip(g, g[1:]): yield X[a] + EDGE[kind(a)][1], X[b] + EDGE[kind(b)][0]

def draw(s, n, x, labels):
    k = kind(n)
    if k == 'T':
        s.target(x, ROW, '')
        if labels: px, py = s.U(x, ROW, 5.2); s.d.text((px, py - 4), n, font=F(17), fill=light, anchor='mb')
    elif k == 'PP':
        s.popper(x, ROW, '')
        if labels: px, py = s.U(x, ROW, 4.1); s.d.text((px, py), n, font=F(16), fill=light, anchor='mb')
    else:
        s.plate(x, ROW, '')
        if labels: px, py = s.U(x, ROW, 2.0 + 8 / 12 + 0.25); s.d.text((px, py), n, font=F(16), fill=light, anchor='mb')

def port_barricade(s):
    s.wall(-1, 0, 1, 0, h=6)
    q = [s.U(-0.5, 0, 4), s.U(0.5, 0, 4), s.U(0.5, 0, 5), s.U(-0.5, 0, 5)]
    s.d.polygon(q, fill=(10, 14, 12)); s.d.line(q + [q[0]], fill=(232, 234, 228), width=1)

# ---------------- whole stage ----------------
o = Scene(560, 15, 395, 500, YO=-4, dep=0.6, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.12 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-22, 22, -4, 35)
o.dashed((0, 6.4), (0, ROW - 0.9), col=(150, 160, 154, 170))
o.label((0.5, 17), 'centerline', 'lm', size=13, col=gray)
o.dashed((-21.0, ROW), (X['T1'] - 1.2, ROW), col=GUIDE); o.dashed((-21.0, 0), (-1.2, 0), col=GUIDE)
o.area([(-1, -3), (1, -3), (1, 0), (-1, 0)])
o.label((-1.5, -1.5), 'Box A', 'rm', size=15, col=light)
for x in (PP1, T3): o.dashed((x, ROW - 0.2), (x, ROW - 3.4), dash=6, gap=4)
o.arrow((PP1 + 0.05, ROW - 2.8), (-0.05, ROW - 2.8), w=2, sz=9); o.arrow((0.05, ROW - 2.8), (T3 - 0.05, ROW - 2.8), w=2, sz=9)
o.label((-8, ROW - 4.6), '16 ft', size=14); o.label((8, ROW - 4.6), '16 ft', size=14)
for g in GROUPS:
    for n in g: draw(o, n, X[n], False)
    px, py = o.U(X[g[1]], ROW, 6.0); o.d.text((px, py), '  '.join(g), font=F(13), fill=light, anchor='mb')
o.arrow((-21.0, 0.3), (-21.0, ROW - 0.3)); o.label((-21.5, 16), '34 ft', 'rm', size=16)
port_barricade(o)
px, py = o.U(1.3, 0, 4.5); o.d.text((px, py), 'Port B', font=F(13), fill=light, anchor='lm')
o.d.text((14, o.H - 56), 'Box A is 2 ft x 3 ft. The 2 ft x 6 ft barricade stands at its front edge.', font=F(13), fill=gray, anchor='lm')
o.d.text((14, o.H - 36), 'Port B is 12 in square, centered, its bottom 4 ft above the ground.', font=F(13), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'The 16 ft run center to center. The three arrays are enlarged below.', font=F(13), fill=gray, anchor='lm')

# ---------------- the three arrays, enlarged side by side ----------------
p = Scene(365, 34, 330, 330, 'Arrays, enlarged', YO=ROW - 5, dep=0.5, zs=1.0, tw=1.9)
p.U = lambda x, y, z=0: (p.OX + (x - 0.12 * (y - ROW)) * p.S, p.OY - ((y - p.YO) * p.dep + z * p.zs) * p.S)
SLOT = 6.4
for i, (g, head) in enumerate(zip(GROUPS, ('Left side', 'Through Port B', 'Right side'))):
    lo = X[g[0]] + EDGE[kind(g[0])][0] - (0.13 if kind(g[0]) == 'T' else 0)
    hi = X[g[-1]] + EDGE[kind(g[-1])][1] + (0.13 if kind(g[-1]) == 'T' else 0.2)
    dx = (i - 1) * SLOT - (lo + hi) / 2
    for a, b in gaps():
        if not (lo - 0.5 <= a <= hi + 0.5): continue
        for e in (a, b): p.dashed((e + dx, ROW), (e + dx, ROW - 1.7), dash=6, gap=4)
        p.arrow((a + dx + 0.04, ROW - 1.25), (b + dx - 0.04, ROW - 1.25), w=3, sz=8); p.label(((a + b) / 2 + dx, ROW - 2.3), '1 ft', size=14)
    for n in g: draw(p, n, X[n] + dx, True)
    px, py = p.U((i - 1) * SLOT, ROW - 3.5); p.d.text((px, py), head, font=F(15), fill=gray, anchor='mm')
for i in (-0.5, 0.5):                       # thin dividers between the arrays, below the title bar
    xs = p.U(i * SLOT, ROW)[0]; p.d.line((xs, 52, xs, p.H - 12), fill=(70, 80, 76), width=1)
stack([o.img, p.img], out)
