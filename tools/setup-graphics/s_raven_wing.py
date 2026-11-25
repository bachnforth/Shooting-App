# Raven Wing Limited Patch Standards. Built on scene.py: two titled panels (Unkindness, Treachery) in the AP / J3 standards look.
# Feet: x across the range, y downrange from the shooter's firing position.
# Printed numbers kept as printed: Unkindness 5 yd; Treachery T1 7 yd, T2 15 yd (left of T1), T3 25 yd (right of T1), all from the shooter.
# Interpretations (see QC_TRACKER.md): "offset on either side of T1 by about 1 yard" drawn as T2 and T3 centered 3 ft left and right
# of T1's center (no arrow, since the source gives it as "about"; a caption says it); firing positions drawn as 6 ft lines; no target
# height in the source, standard 5 ft art, no height written in the app.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/raven-wing-limited-setup.png'
GUIDE = (150, 160, 154, 200)


def shear(o):
    o.U = lambda x, y, z=0: (o.OX + (x - 0.02 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)


def tname(o, x, y, n):
    px, py = o.U(x, y, 5.2); o.d.text((px, py - 4), n, font=F(17), fill=light, anchor='mb')


def strip(o, y):
    o.area([(-3, y - 0.35), (3, y - 0.35), (3, y + 0.35), (-3, y + 0.35)])


# Unkindness: one target at 5 yd
u = Scene(300, 21, 320, 262, title='Unkindness', YO=-3, dep=0.26, zs=1.0, tw=1.9)
shear(u)
u.grid(-12, 12, -3, 16)
strip(u, 0)
u.dashed((-5.9, 15), (-1.2, 15), col=GUIDE); u.dashed((-5.9, 0), (-3.2, 0), col=GUIDE)
u.target(0, 15, '')
u.arrow((-5.5, 0.4), (-5.5, 14.6), w=3, sz=10); u.label((-6.0, 7.5), '5 yd', 'rm', size=16)

# Treachery: T1 7 yd, T2 15 yd left, T3 25 yd right
T1, T2, T3 = (0, 21), (-3, 45), (3, 75)
t = Scene(660, 21, 335, 612, title='Treachery', YO=-3, dep=0.26, zs=1.0, tw=1.9)
shear(t)
t.grid(-12, 12, -3, 76)
strip(t, 0)
# guides from the firing position and each target to its arrow
t.dashed((-8.4, 0), (-3.2, 0), col=GUIDE); t.dashed((3.2, 0), (7.4, 0), col=GUIDE)
t.dashed((-6.4, T1[1]), (T1[0] - 1.2, T1[1]), col=GUIDE)
t.dashed((-8.4, T2[1]), (T2[0] - 1.2, T2[1]), col=GUIDE)
t.dashed((T3[0] + 1.2, T3[1]), (7.4, T3[1]), col=GUIDE)
for n, (x, y) in (('T3', T3), ('T2', T2), ('T1', T1)):      # far targets first
    t.target(x, y, ''); tname(t, x, y, n)
t.arrow((-6.0, 0.4), (-6.0, T1[1] - 0.4), w=3, sz=10); t.label((-5.5, 10.5), '7 yd', 'lm', size=16)
t.arrow((-8.0, 0.4), (-8.0, T2[1] - 0.4), w=3, sz=10); t.label((-8.5, 33), '15 yd', 'rm', size=16)
t.arrow((7.0, 0.4), (7.0, T3[1] - 0.4), w=3, sz=10); t.label((7.5, 37.5), '25 yd', 'lm', size=16)
t.d.text((14, t.H - 16), 'T2 and T3 stand about 1 yard to either side of T1.', font=F(14), fill=gray, anchor='lm')
stack([u.img, t.img], out)
