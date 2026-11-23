# CM 09-10 Life's Little Problems. Built on scene.py: one whole-stage drawing at true height.
# Seen with a stronger sideways slant (SH -0.3) and a little more from above (dep 1.2) than other stages, so the U-shaped barricade reads as walls.
# Feet: x across the range with the centerline at 0, y up-range from the barricade's front wall (the up-range edge of the shooting area).
# Printed numbers kept as printed: shooting area 4 ft deep in front of the barricade; side walls 8 ft x 8 ft; port 18 in wide, 21 in tall,
# 14 in above the ground, centered in the 8 ft front wall; T2-T5 row 3 ft in front of the T1/T6 row, which is 11 ft from the front wall;
# T2 and T5 8 ft either side of the centerline; T1's no-shoot (far edge) and T6 14 ft either side of it; shoulders T3/T4 32 in, others 5 ft.
# Interpretations (see QC_TRACKER.md): the barricade is a U: the 8 ft front wall plus the two 8 x 8 ft side walls running up-range from its
# ends, so the T2-T5 row is level with the side walls' far ends (8 ft); the front wall is drawn 8 ft tall like the side walls; the shooting
# area is the 8 ft x 4 ft strip in front of the wall with two heel marks 1 ft apart at its back; T3 and T4 stand with their plate edges
# 1 in inside the side walls; the 8 ft and 14 ft run to inside stand legs (T6) or the no-shoot's far edge (T1); T1 is tilted 45 degrees (head to the left)
# on one stand with its no-shoot, which covers its right side (user, 2026-10-19); T5's no-shoot overlaps its right side with the C-zone lines together (as on 06-04).
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
import numpy as np
import scene as _sc
_sc.SH = -0.3   # a stronger sideways slant than other stages, so the barricade's side walls read as walls
LEG = 0.73                                   # centre of a stand leg from the target centre (art 1.9 ft wide)
HALF = 56.5 / 125 * 1.9                      # half a plate's width (outer edge) in feet
C = 41 / 125 * 1.9                           # half the C zone's width in feet
GUIDE = (150, 160, 154, 200)
ROW8, ROW11 = 8, 11
NS1 = -14 + HALF                             # T1's no-shoot: far (left) edge 14 ft from the centerline
T1X = NS1 - 1.2                              # T1 behind it, sticking out on the left
T2X, T5X, T6X = -(8 + LEG), 8 + LEG, 14 + LEG

def plate_mask():
    ring = Image.new('L', tg.size, 0); ImageDraw.Draw(ring).polygon(RING_OUTLINE, fill=255)
    head = np.zeros(tg.size[::-1], bool); head[5:23, STEM_LEFT:83] = True
    return (np.array(ring) > 0) | head

def tilted_sprite(angle=45, pad=90, shift=0):
    """T1: the target plate turned in its own plane (head to the left), stapled to an upright stand. shift (art px) moves the plate
    sideways on the stand, so T1 and its no-shoot can share one stand."""
    m = plate_mask(); arr = np.array(tg)
    plate = arr.copy(); plate[~m] = 0
    stand = arr.copy(); stand[m] = 0
    post = stand[118].copy(); cols = post[:, 3] > 0               # carry the stand's posts up behind the plate
    for yy in range(30, 118): stand[yy][cols] = post[cols]
    W_, H_ = tg.size; out = Image.new('RGBA', (W_ + 2 * pad, H_), (0, 0, 0, 0))
    out.alpha_composite(Image.fromarray(stand, 'RGBA'), (pad, 0))
    pl = Image.new('RGBA', (W_ + 2 * pad, H_), (0, 0, 0, 0)); pl.alpha_composite(Image.fromarray(plate, 'RGBA'), (pad + shift, 0))
    out.alpha_composite(pl.rotate(angle, center=(pad + shift + 62, 55), resample=Image.BICUBIC))
    return out, pad

def paste(s, art, x, y, name='', pad=0, dx=0):
    s.shadow_target(x, y)
    W_ = tg.width; ww = s.tw * s.S
    sp = art.resize((int(ww * art.width / W_), s.TH), Image.LANCZOS)
    bx, by = s.U(x, y); s.img.paste(sp, (int(bx - sp.width / 2), int(by - sp.height)), sp)
    if name: s.d.text((bx + dx, by - s.TH - 16), name, font=F(26), fill=light, anchor='mm')

def wall_with_port(s, h=8):
    """The 8 ft front wall, see-through like the stage's other walls, with the 18 x 21 in port cut through it 14 in above the ground."""
    lay = Image.new('RGBA', s.img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    q = [s.U(-4, 0), s.U(4, 0), s.U(4, 0, h), s.U(-4, 0, h)]
    d.polygon(q, fill=(150, 153, 148, 150))
    port = [s.U(-0.75, 0, 14 / 12), s.U(0.75, 0, 14 / 12), s.U(0.75, 0, 35 / 12), s.U(-0.75, 0, 35 / 12)]
    d.polygon(port, fill=(0, 0, 0, 0))
    s.img.paste(lay, (0, 0), lay)
    s.d.line(q + [q[0]], fill=(232, 234, 228), width=2); s.d.line(port + [port[0]], fill=(232, 234, 228), width=2)

o = Scene(590, 18, 392, 550, YO=-5, zs=1.0, tw=1.9, dep=1.2)
o.grid(-18, 18, -6, 16)
o.area([(-4, -4), (4, -4), (4, 0), (-4, 0)])
o.label((0, -2.3), 'Shooting area', size=16, col=gray)
for xm in (-0.5, 0.5):                       # heel marks at the back of the shooting area
    px, py = o.U(xm, -4); o.d.text((px, py - 9), 'X', font=F(16), fill=amber, anchor='mm')
o.dashed((0, 0.2), (0, ROW8 - 0.2), col=(150, 160, 154, 170)); o.dashed((0, ROW11 + 2.4), (0, ROW11 + 5.2), col=(150, 160, 154, 170))   # broken behind T3 and T4's labels
o.dashed((-16.4, ROW11), (-3.6, ROW11), col=GUIDE); o.dashed((4.8, ROW11), (16.9, ROW11), col=GUIDE);   # broken behind T3 and T4's labels
o.dashed((-12.6, ROW8), (16.9, ROW8), col=GUIDE)
o.dashed((-16.4, 0), (-4.2, 0), col=GUIDE)
for x_ in (-14.0, 14.0): o.dashed((x_, ROW11), (x_, ROW11 + 5.2))   # 14 ft guides, drawn first so they pass behind the targets
# far row: T1 tilted behind its no-shoot, T6
ST1 = (T1X + NS1) / 2                        # T1 and its no-shoot share one stand, centred between them
tl, pad = tilted_sprite(shift=int((T1X - ST1) * 125 / 1.9)); paste(o, tl, ST1, ROW11, pad=pad)
o.ns_face(NS1, ROW11)
tx_, ty_ = o.U(T1X, ROW11); o.d.text((tx_ - 40, ty_ - int(o.TH * 0.62)), 'T1', font=F(26), fill=light, anchor='mm')
o.target(T6X, ROW11, 'T6')
# near row: T2, T3, T4, T5 and T5's no-shoot
o.target(T2X, ROW8, 'T2', dx=22); T34 = 4 - HALF - 1 / 12                      # T3 / T4: plate edges 1 in inside the side walls (user, 2026-10-19: nearly touching, as in the brief)
o.target(-T34, ROW8, 'T3', drop=5 - 32 / 12, dx=32); o.target(T34, ROW8, 'T4', drop=5 - 32 / 12, dx=-16)   # labels kept off the wall panels
o.target(T5X, ROW8, 'T5'); o.ns_face(T5X + 2 * C, ROW8)
# the barricade: side walls, then the front wall with its port
o.wall(-4, 0, -4, 8, h=8, a=150, shadow=False); o.wall(4, 0, 4, 8, h=8, a=150, shadow=False)
wall_with_port(o)
# dimensions
o.arrow((-13.92, ROW11 + 4.8), (-0.08, ROW11 + 4.8)); o.label((-7.0, ROW11 + 5.6), '14 ft', size=18)
o.arrow((0.08, ROW11 + 4.8), (13.92, ROW11 + 4.8)); o.label((7.0, ROW11 + 5.6), '14 ft', size=18)
# 4 ft from each side wall out to T2's / T5's inside leg (derived: the brief's 8 ft from the centerline less the side wall's 4 ft; user, 2026-10-20)
for sx in (-1, 1):
    o.dashed((sx * 8.0, ROW8), (sx * 8.0, ROW8 - 1.0))
    o.arrow((sx * 4.06, ROW8 - 0.6), (sx * 7.94, ROW8 - 0.6)); o.label((sx * (6.3 if sx < 0 else 7.2), ROW8 - 1.5), '4 ft', size=18)   # the right label clear of the right wall's edge
o.arrow((16.5, ROW8 + 0.15), (16.5, ROW11 - 0.15)); o.label((16.1, 9.5), '3 ft', 'rm', size=18)
o.arrow((-16.0, 0.2), (-16.0, ROW11 - 0.2)); o.label((-16.4, 5.5), '11 ft', 'rm')
o.dashed((-4, -4), (-6.0, -4))
o.arrow((-5.6, -3.85), (-5.6, -0.15)); o.label((-6.0, -2), '4 ft', 'rm', size=18)
o.d.text((14, o.H - 36), 'Each side wall is 8 ft wide and 8 ft tall. The port is 18 in wide and 21 in tall,', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), '14 in above the ground, centered in the 8 ft front wall. X = heel marks.', font=F(14), fill=gray, anchor='lm')
stack([o.img], 'assets/ui/uspsa-09-10-setup.png')
