# CM 22-04 Calm Before the Storm. Built on scene.py: one whole-stage drawing at true height.
# Feet: x across the range with the centerline at 0, y downrange from the shooting area's rear fault line.
# Printed numbers kept as printed: shooting area 3 ft x 3 ft; the table's edge 1 ft from the shooting area; targets 25 ft away; the side
# targets' inside stand legs 3 ft from the centerline; targets 5 ft at the shoulders; centre array: the no-shoot's top 2 inches below the
# top of the upper target's lower A-zone perforation, the lower target's top 2 inches below the no-shoot's shoulders.
# Interpretations (see QC_TRACKER.md): the 25 ft runs from the middle of the shooting area (where the brief's arrow ends) to the target
# row (marked with a dot at the area's centre); the shooting area is centred on the centerline; the chair stands 1.8 ft behind the rear fault line; the table is 3 ft x 3 ft, centred (its size is not printed); T1's and T4's hard
# covers are traced from the brief's picture (T1 below a line from its left shoulder to its bottom right, T4 the mirror image); the
# centre array's no-shoot is upright and stapled between its two targets on one stand.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
from PIL import ImageFilter
ZS, DEP = 0.7, 0.8                                # heights at 70 percent, depth at 80 percent: the chair's back stays clear of the shooting area
LEG = 0.73
HALF = 56.5 / 125 * 1.9
GUIDE = (150, 160, 154, 200)
PXV = 207 / 5.2                                   # target-art pixels per foot, up
MID, ROW = 1.5, 26.5                              # the middle of the shooting area; the target row, 25 ft beyond it
XS = 3 + LEG                                      # side targets' centres: inside legs 3 ft from the centerline
NS_DROP = (TOP_OF_A - 5) / PXV + 2 / 12           # no-shoot head top: 2 in below the upper target's A-zone top
T3_DROP = NS_DROP + (SHOULDER_Y - 5) / PXV + 2 / 12   # lower target's head top: 2 in below the no-shoot's shoulders

def table(s, x0, x1, y0, y1, h=2.5):
    col = (150, 140, 120)
    for (lx, ly) in ((x0 + 0.15, y0 + 0.15), (x1 - 0.15, y0 + 0.15), (x0 + 0.15, y1 - 0.15), (x1 - 0.15, y1 - 0.15)):
        s.d.line((*s.U(lx, ly, 0), *s.U(lx, ly, h)), fill=(110, 104, 92), width=3)
    s.d.polygon([s.U(x0, y0, h), s.U(x1, y0, h), s.U(x1, y1, h), s.U(x0, y1, h)], fill=col, outline=(220, 214, 196))

def chair(s, x, y0, ss=4):
    """A folding chair facing downrange, seen from behind (the shooter's start). y0: the line of its rear posts.
    Drawn on a 4x layer and scaled down so the thin tubes and panel edges are smooth."""
    hw, seat, depth = 0.72, 1.5, 1.35
    def P(px, py, pz): return s.U(px, py, pz)
    # bounding box of the chair on screen, padded
    corners = [P(x + dx, y0 + dy, z) for dx in (-0.9, 0.9) for dy in (-0.3, depth + 0.4) for z in (0, 3.1)]
    bx0 = int(min(c[0] for c in corners)) - 6; by0 = int(min(c[1] for c in corners)) - 6
    bx1 = int(max(c[0] for c in corners)) + 6; by1 = int(max(c[1] for c in corners)) + 6
    W, H = (bx1 - bx0) * ss, (by1 - by0) * ss
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    def Q(px, py, pz):
        u, v = P(px, py, pz); return ((u - bx0) * ss, (v - by0) * ss)
    tube, tube_hi, panel, panel_edge, seat_col = (128, 134, 132, 255), (176, 182, 178, 255), (38, 42, 41, 255), (150, 156, 152, 255), (84, 90, 88, 255)
    def rod(a, b, w=2.2):
        d.line((*Q(*a), *Q(*b)), fill=tube, width=int(w * ss))
        d.line((*Q(*a), *Q(*b)), fill=tube_hi, width=max(1, int(0.8 * ss)))
    # soft floor shadow
    shl = Image.new('L', (W, H), 0)
    ImageDraw.Draw(shl).polygon([Q(x - hw, y0 - 0.1, 0), Q(x + hw + 0.1, y0 - 0.1, 0), Q(x + hw + 0.1, y0 + depth + 0.3, 0), Q(x - hw, y0 + depth + 0.3, 0)], fill=110)
    shl = shl.filter(ImageFilter.GaussianBlur(3 * ss))
    lay.paste((0, 0, 0, 255), (0, 0), shl)
    # front legs (farthest), splaying forward to the floor, with a low stretcher
    for sx in (-1, 1):
        rod((x + sx * (hw - 0.06), y0 + depth - 0.1, seat), (x + sx * (hw - 0.06), y0 + depth + 0.2, 0))
    rod((x - hw + 0.05, y0 + depth + 0.15, 0.35), (x + hw - 0.05, y0 + depth + 0.15, 0.35), w=1.8)
    # seat: a panel with a thin rim, its front edge slightly rounded by a second, inset outline
    seat_poly = [Q(x - hw, y0 + 0.05, seat), Q(x + hw, y0 + 0.05, seat), Q(x + hw, y0 + depth, seat), Q(x - hw, y0 + depth, seat)]
    d.polygon(seat_poly, fill=seat_col, outline=panel_edge, width=int(1.2 * ss))
    # rear posts: from the floor, leaning back slightly, up past the backrest
    for sx in (-1, 1):
        rod((x + sx * hw, y0 + 0.05, 0), (x + sx * hw, y0 - 0.12, 3.0), w=2.6)
    rod((x - hw, y0 + 0.02, 0.45), (x + hw, y0 + 0.02, 0.45), w=1.8)          # rear stretcher
    # backrest: a panel with rounded corners between the posts (it faces the viewer, so it is a plain rectangle on screen)
    (l, t), (r, b) = Q(x - hw + 0.02, y0 - 0.1, 2.88), Q(x + hw - 0.02, y0 - 0.06, 2.12)
    d.rounded_rectangle((min(l, r), min(t, b), max(l, r), max(t, b)), radius=int(3 * ss), fill=panel, outline=panel_edge, width=int(1.3 * ss))
    lay = lay.resize((bx1 - bx0, by1 - by0), Image.LANCZOS)
    s.img.paste(lay, (bx0, by0), lay)

o = Scene(870, 26, 330, 790, YO=-4, dep=DEP, zs=ZS, tw=1.9)
o.grid(-10, 8, -6, 28)
o.area([(-1.5, 0), (1.5, 0), (1.5, 3), (-1.5, 3)])
chair(o, 0, -3.2)
lx_, ly_ = o.U(1.9, -2.6); o.d.text((lx_, ly_), 'chair', font=F(14), fill=gray, anchor='lm')
o.dashed((0, 7.4), (0, ROW - 3.9), col=(150, 160, 154, 170)); o.dashed((0, ROW - 1.9), (0, ROW - 0.4), col=(150, 160, 154, 170))   # broken around the 6 ft label
o.label((0.5, 13), 'centerline', 'lm', size=14, col=gray)
# guides first, so they pass behind targets and the table
o.dashed((-0.12, MID), (-7.4, MID), col=GUIDE); o.dashed((-XS - LEG - 0.2, ROW), (-7.4, ROW), col=GUIDE)
o.dashed((1.7, 0), (3.4, 0), col=GUIDE); o.dashed((1.7, 3), (3.4, 3), col=GUIDE); o.dashed((1.7, 4), (3.4, 4), col=GUIDE)
for sx in (-1, 1): o.dashed((sx * 3, ROW), (sx * 3, ROW - 2.6), col=GUIDE)
o.target(-XS, ROW, 'T1', cover='diagm'); o.target(XS, ROW, 'T4', cover='diag')
o.target(0, ROW, '', shadow=True); o.ns_face(0, ROW, drop=NS_DROP); o.target(0, ROW - 0.05, '', drop=T3_DROP, shadow=False)
px, py = o.U(0, ROW, 5.2); o.d.text((px, py - 4), 'T2', font=F(26), fill=light, anchor='mb')
px, py = o.U(HALF + 0.25, ROW, 5.2 - T3_DROP - 1.0); o.d.text((px, py), 'T3', font=F(22), fill=light, anchor='lm')
table(o, -1.5, 1.5, 4, 7)
lx_, ly_ = o.U(1.7, 6.2, 2.5); o.d.text((lx_, ly_), 'table', font=F(13), fill=gray, anchor='lm')
# dimensions
o.arrow((-7.0, MID + 0.3), (-7.0, ROW - 0.3)); o.label((-7.5, 14), '25 ft', 'rm')
cx_, cy_ = o.U(0, MID); o.d.ellipse((cx_ - 5, cy_ - 5, cx_ + 5, cy_ + 5), fill=amber, outline=(30, 30, 30))   # the middle of the shooting area
lx_, ly_ = o.U(-4.4, MID + 0.45); o.d.text((lx_, ly_ - 15), 'center of the', font=F(13), fill=gray, anchor='mb'); o.d.text((lx_, ly_), 'shooting area', font=F(13), fill=gray, anchor='mb')
o.arrow((3.0, 3.08), (3.0, 3.92), sz=6); o.label((3.8, 3.5), '1 ft', 'lm', size=16)
o.arrow((3.0, 0.1), (3.0, 2.9), sz=7); o.label((3.8, 1.5), '3 ft', 'lm', size=17)
# mirrored stage (user, 2026-11-24, as on 24-06 and 03-03): one 6 ft between T1's and T4's inside stand legs in place of the two printed
# 3 ft from the centerline; the caption says the placement is mirrored
o.arrow((-2.92, ROW - 2.2), (2.92, ROW - 2.2), sz=8); o.label((0, ROW - 3.3), '6 ft', size=17)
o.dashed((-1.5, 0), (-1.5, -4.9)); o.dashed((1.5, 0), (1.5, -4.9)); o.arrow((-1.42, -4.5), (1.42, -4.5), sz=8); o.label((0, -5.6), '3 ft', size=17)
o.d.text((14, o.H - 16), 'Target placement is mirrored across the centerline.', font=F(14), fill=gray, anchor='lm')
stack([o.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-22-04-setup.png')
