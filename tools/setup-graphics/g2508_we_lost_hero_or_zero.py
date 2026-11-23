# CM 25-08 We Lost Hero or Zero. Built on scene.py. Positions solved from the brief's build diagram (feet).
# Shooting area: 12 ft wide, 4 ft deep, with an 8-ft wall along its back edge (2 ft in from each side).
# Long wall (two 8-ft walls) runs from the area's back edge at x = 2, 16 ft up-range to the target row at y = 20.
# T1, T2 (touching stands) left of the wall, T3 right of it and angled at the area's front right corner.
# T4 and T5 further up-range, measured from the wall's line.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
import math
AREA = [(0, 0), (12, 0), (12, 4), (0, 4)]
T = {'T1': (-2, 20), 'T2': (0, 20), 'T3': (4, 20), 'T4': (7, 34), 'T5': (11, 29)}
s = Scene(1060, 24, 250, 850)
s.grid(-8, 16, -4, 36)
s.area(AREA); s.label((6, 0.9), 'Shooting area', size=17, col=gray)
# T3 is pointed at the front right corner of the shooting area: a row of round dots with an arrowhead at the corner
(ax0, ay0), (ax1, ay1) = s.U(*T['T3']), s.U(12, 4)
L_ = math.hypot(ax1 - ax0, ay1 - ay0); ux_, uy_ = (ax1 - ax0) / L_, (ay1 - ay0) / L_
for i_ in range(int((L_ - 30) // 13) + 1):
    cx_, cy_ = ax0 + ux_ * (26 + i_ * 13), ay0 + uy_ * (26 + i_ * 13)
    s.d.ellipse((cx_ - 2.6, cy_ - 2.6, cx_ + 2.6, cy_ + 2.6), fill=light)
s.head((ax1, ay1), (ax0, ay0), light, 12)
# guides behind the stands
s.dashed((2, 20), (2, 29)); s.dashed((2, 29), (10, 29)); s.dashed((2, 29), (2, 34)); s.dashed((2, 34), (6, 34))
s.target(7, 34, 'T4'); s.target(11, 29, 'T5', inverted=True, ns_white=True)
# T3 is turned to face the front right corner (12, 4) from (4, 20). Its stand (2 ft leg to leg, like T2's legs at -1 and +1) runs at right
# angles to that, so its right (back) leg lands 2 x 8 / sqrt(8^2 + 16^2) = 0.89 ft further down range than its left leg (user, 2026-11-23).
T3_BACK = 2 * 8 / math.hypot(8, 16)
s.target(-2, 20, 'T1', cover='diag'); s.target(0, 20, 'T2'); s.target(3, 20, 'T3', cover='left', cant='R', anchor=(16, 157), level_bar=True, straight_legs=T3_BACK, back_leg_ft=T3_BACK / 2)   # left leg 1 ft from the wall; crossbar even with T1's and T2's; front leg on the row line, back leg further down range
s.wall(2, 4, 2, 20); s.wall(2, 4, 10, 4)
# dimensions
s.dashed((0, 0), (0, -1.9)); s.dashed((12, 0), (12, -1.9)); s.arrow((0.1, -1.6), (11.9, -1.6)); s.label((6, -3.2), '12 ft')
s.dashed((12, 0), (14.2, 0)); s.dashed((12, 4), (14.2, 4)); s.arrow((13.8, 0.1), (13.8, 3.9)); s.label((14.3, 2), '4 ft', 'lm', size=20)
s.arrow((0.1, 3.2), (1.9, 3.2)); s.label((1, 2.2), '2 ft', size=17)
s.arrow((2.1, 3.2), (9.9, 3.2)); s.label((6, 2.2), '8 ft', size=17)
s.arrow((10.1, 3.2), (11.9, 3.2)); s.label((11, 2.2), '2 ft', size=17)
s.dashed((0, 4), (-4.6, 4)); s.dashed((-2.9, 20), (-4.6, 20)); s.arrow((-4.3, 4.2), (-4.3, 19.8)); s.label((-4.7, 12), '16 ft', 'rm')
s.arrow((2.0, 20.4), (2.0, 28.6)); s.label((2.4, 26.6), '9 ft', 'lm', size=20)
s.arrow((2.1, 29.0), (9.9, 29.0)); s.label((6, 28.0), '8 ft', size=20)
s.arrow((2.0, 29.4), (2.0, 33.6)); s.label((2.4, 31.5), '5 ft', 'lm', size=20)
s.arrow((2.1, 34.0), (5.9, 34.0)); s.label((4, 33.0), '4 ft', size=20)
d = s.d
# T5's height and the T1/T2 stands are in the setup notes; one caption line, so the empty band is trimmed.
d.text((14, s.H - 56), 'Dotted line shows where T3 points.', font=F(15), fill=gray, anchor='lm')
whole = s.img.crop((0, 0, s.img.width, s.H - 40))
# ---- enlarged: T1, T2, T3 at the wall ----
e = Scene(565, 52, 393, 400, 'Targets at the wall, enlarged', YO=18)
e.dashed((-3.4, 20), (5.6, 20), col=(150, 160, 154, 200))
e.target(-2, 20, 'T1', cover='diag'); e.target(0, 20, 'T2')
# Its right leg is run down half the way from there to the left leg's line, which looks more natural (user, 2026-11-23).
t3 = dict(cover='left', cant='R', anchor=(16, 157), level_bar=True, straight_legs=T3_BACK, back_leg_ft=T3_BACK / 2)
e.target(3, 20, 'T3', **t3); e.wall(2, 14.8, 2, 20); e.target(3, 20, None, shadow=False, **t3)   # the wall hides the part of T3's shadow behind it
for x_ in (-1,): e.dashed((x_, 19.9), (x_, 16.6))
e.dashed((1, 19.9), (1, 18.3))
# T3's legs run straight down to the row line like T1's and T2's (user, 2026-11-23), so its guide starts at its left leg's foot.
e.dashed((3, 19.9), (3, 17.4))
e.arrow((1.04, 18.5), (1.96, 18.5), sz=8); e.label((0.8, 18.5), '1 ft', 'rm', size=20)      # T2's right leg to the wall
e.arrow((2.04, 17.6), (2.96, 17.6), sz=8); e.label((3.2, 17.6), '1 ft', 'lm', size=20)      # the wall to T3's left leg
e.arrow((-0.95, 16.7), (1.95, 16.7)); e.label((0.5, 16.0), '3 ft', size=22)                 # T2's left leg to the wall
# No leg dots (user, 2026-11-23): the guides start at the measured legs, and the caption names which leg.
e.d.text((14, e.H - 16), "Spacings run from the wall to each target's nearer stand leg.", font=F(15), fill=gray, anchor='lm')
stack([whole, e.img], sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-25-08-setup.png')
