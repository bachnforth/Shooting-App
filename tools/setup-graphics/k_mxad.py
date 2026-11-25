# Skill builder: MXAD, Matt Xray Alpha Drill (Practical Shooting Training, Stoeger & Park, p. 113). Built on scene.py in the
# Accelerator look.
# Feet: x across the range with the centerline at 0, y downrange from the firing position.
# Printed numbers kept as printed: a target at 5 yards and a target at 12 yards, set so the gun barely swings between them.
# Interpretations (see QC_TRACKER.md): the book gives no sideways offset, so none is dimensioned; the far target is drawn just to the
# right of the near one (2.8 ft center to center), as in the book's picture; the book marks the start with a cone, drawn here as the
# app's usual short 6 ft firing line.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/skill-mxad-setup.png'
GUIDE = (150, 160, 154, 200)
YD = 3
HALF = 0.75
NEAR, FAR = 5 * YD, 12 * YD
XN, XF = -1.4, 1.4

o = Scene(500, 21, 360, 450, YO=-3, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-16, 12, -3, 40)
o.area([(-3, -0.3), (3, -0.3), (3, 0.3), (-3, 0.3)])

AX = {5: -6.6, 12: -9.2}
o.dashed((-3.2, 0), (AX[12] - 0.4, 0), col=GUIDE)
o.dashed((XN - HALF - 0.3, NEAR), (AX[5] - 0.4, NEAR), col=GUIDE)
o.dashed((XF - HALF - 0.3, FAR), (AX[12] - 0.4, FAR), col=GUIDE)
o.target(XF, FAR, '')
o.target(XN, NEAR, '')
o.arrow((AX[5], 0.4), (AX[5], NEAR - 0.4), w=3, sz=10)
o.label((AX[5] - 0.45, NEAR / 2), '5 yd', 'rm', size=15)
o.arrow((AX[12], 0.4), (AX[12], FAR - 0.4), w=3, sz=10)
o.label((AX[12] - 0.45, FAR / 2 + 4), '12 yd', 'rm', size=15)
stack([o.img], out)
