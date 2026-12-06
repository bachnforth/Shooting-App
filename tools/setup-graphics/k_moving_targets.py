# Skill builder: Moving Targets (Practical Shooting Training, Stoeger & Park, p. 115). Built on scene.py in the Accelerator look.
# Feet: x across the range with the centerline at 0, y downrange from the firing position.
# The book: any simple scenario with the props and activated targets you have (swingers, drop turners, max traps, windmills).
# Drawn as an example after the book's picture: a paper target, a drop turner that swings out from behind a barrel (curved arrow), a
# popper and the start. No distances (the book gives none), so no dimension arrows.
# Interpretations (see QC_TRACKER.md): positions and spacing are ours; the book's picture shows a cone for the start, drawn here as the
# short 6 ft firing line of the other Skills; what activates the drop turner is not stated, so nothing links the popper to it.
import math, sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-moving-targets-setup.png'
ROW = 21

o = Scene(460, 21, 330, 410, YO=-3, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-14, 14, -3, 30)
o.area([(-3, -0.3), (3, -0.3), (3, 0.3), (-3, 0.3)])
o.target(-8, ROW, '')
o.target(-1.3, ROW + 1.5, '')                        # the drop turner, swung out to the left of the barrel
o.barrels(0.4, ROW - 0.5, n=2, r=1.1)
o.popper(8, ROW, '')
# curved arrow: the drop turner swings out to the left
cx, cy = o.U(0.4, ROW - 0.5, 6.9); R = 2.4 * o.S
o.d.arc((cx - R, cy - R * 0.55, cx + R, cy + R * 0.55), 200, 330, fill=amber, width=3)
a = math.radians(200); tip = (cx + R * math.cos(a), cy + R * 0.55 * math.sin(a))
a2 = math.radians(212); frm = (cx + R * math.cos(a2), cy + R * 0.55 * math.sin(a2))
o.head(tip, frm, sz=12)
o.label((-8.4, ROW - 4.2), 'Paper', 'mm', size=15)
o.label((0.2, ROW - 4.2), 'Drop turner', 'mm', size=15)
o.label((8.2, ROW - 4.2), 'Popper', 'mm', size=15)
stack([o.img], out)
