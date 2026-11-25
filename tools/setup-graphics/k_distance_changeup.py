# Skill builder: Distance Changeup (Practical Shooting Training, Stoeger & Park, p. 109). Built on scene.py in the Accelerator look.
# Feet: x across the range with the centerline at 0, y downrange from the firing position.
# Printed numbers kept as printed: 2 targets at 5 yards, a head-box (or similar) target between them at 15 yards.
# Interpretations (see QC_TRACKER.md): the book gives no sideways spacing, so none is dimensioned (the near targets are drawn 3 yd
# apart center to center, the far target on the centerline between them); the head-box target is a USPSA target with the app's white
# no-shoot face in front of it (user, 2026-11-25: the book shows a no-shoot there), lowered by one head-box height so its head box sits
# right under the target's head box, as in the book's picture (target head and shoulder corners left open); a short 6 ft firing line
# marks where distances run from.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-distance-changeup-setup.png'
GUIDE = (150, 160, 154, 200)
YD = 3
HALF = 0.75
NEAR, FAR = 5 * YD, 15 * YD
XN = 4.5

o = Scene(570, 21, 360, 520, YO=-3, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-16, 12, -3, 50)
o.area([(-3, -0.3), (3, -0.3), (3, 0.3), (-3, 0.3)])

AX = {5: -8.6, 15: -11.2}
o.dashed((-3.2, 0), (AX[15] - 0.4, 0), col=GUIDE)
o.dashed((-XN - HALF - 0.3, NEAR), (AX[5] - 0.4, NEAR), col=GUIDE)
o.dashed((-HALF - 0.3, FAR), (AX[15] - 0.4, FAR), col=GUIDE)
o.target(0, FAR, '')
o.ns_face(0, FAR, drop=5.2 * (23 - 5) / 207)   # one head-box height (art rows 5 to 23 of 207)
o.target(-XN, NEAR, '')
o.target(XN, NEAR, '')
o.arrow((AX[5], 0.4), (AX[5], NEAR - 0.4), w=3, sz=10)
o.label((AX[5] - 0.45, NEAR / 2), '5 yd', 'rm', size=15)
o.arrow((AX[15], 0.4), (AX[15], FAR - 0.4), w=3, sz=10)
o.label((AX[15] - 0.45, FAR / 2 + 4), '15 yd', 'rm', size=15)
stack([o.img], out)
