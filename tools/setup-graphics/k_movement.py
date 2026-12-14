# Skill builders with shooting positions (Practical Shooting Training, Stoeger & Park, Level 3): Unmounted Movement (p. 189), Mounted
# Movement (p. 193), Shooting on the Move (p. 197) and Go / Stop (p. 205). One generator for all four, so the drawings stay the same.
# Built on scene.py in the Accelerator look.
# Also Movement (Level 2, p. 117): two positions with the book's sample targets, no spacing printed.
# Also Soft Stops (Level 4, p. 303): three positions, no spacing printed; positions 1 and 3 get farther targets (the book: hard enough
# that you must stop to shoot them), position 2 two close ones (shot without fully stopping).
# Usage: python3 tools/setup-graphics/k_movement.py unmounted|mounted|on-move|go-stop|movement|soft-stops [out.png]
# Feet: x across the range with the centerline at 0, y downrange from the shooting positions.
# Printed numbers kept as printed and labelled as the book gives them: positions at least five steps apart (unmounted), 1 to 4 steps
# apart (mounted), about 10 yards apart (shooting on the move).
# Drawn as examples after the book's pictures: the book's cones drawn as the short firing line of the other Skills, named in gray;
# the number over a target is the position it is shot from (none over Shooting on the Move's free-fire targets).
# Interpretations (see QC_TRACKER.md): target count, kinds and placement are ours; a step is drawn as about 2.5 ft; the arrows run
# between the position marks.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
mode = sys.argv[1]
name = {'unmounted': 'unmounted-movement', 'mounted': 'mounted-movement', 'on-move': 'shooting-on-move', 'go-stop': 'go-stop', 'movement': 'movement', 'soft-stops': 'soft-stops'}[mode]
out = sys.argv[2] if len(sys.argv) > 2 else f'assets/ui/skill-{name}-setup.png'
HW = 1.6                                       # half width of each position mark
S = 21
FREE = None
if mode in ('unmounted', 'mounted'):
    POS = (-9.5, 6.5) if mode == 'unmounted' else (-5.0, 3.0)
    ARROW = '5 steps or more' if mode == 'unmounted' else '1 to 4 steps'
    TGT = ((11.5, 17, '2', 't'), (-6.5, 16, '1', 't'), (7.0, 14, '2', 'p'), (-12.0, 12, '1', 't'), (2.0, 12, '2', 't'))
elif mode == 'on-move':
    S = 18
    POS, ARROW, FREE = (-15.0, 15.0), 'About 10 yd', 'Free-fire zone'
    TGT = ((0.5, 18, '', 't'), (-6.0, 15, '', 't'), (15.5, 14, '2', 't'), (6.5, 14, '', 't'), (-15.5, 12, '1', 't'))
elif mode == 'soft-stops':
    POS, ARROW = (-12.0, 0.0, 12.0), None
    TGT = ((11.0, 18, '3', 't'), (-12.5, 17, '1', 't'), (15.0, 15, '3', 't'), (-3.2, 11, '2', 't'), (3.2, 11, '2', 't'))
elif mode == 'movement':
    POS, ARROW = (-8.0, 4.0), None
    TGT = ((9.0, 18, '2', 't'), (-2.0, 17, '1', 't'), (-10.5, 14, '1', 't'), (2.5, 13, '2', 't'), (12.0, 12, '2', 't'))
else:
    POS, ARROW = (-10.5, -3.5, 3.5, 10.5), None
    TGT = ((-3.5, 17, '2', 't'), (11.0, 16, '4', 't'), (-11.0, 13, '1', 't'), (4.0, 12, '3', 't'))

o = Scene(345, S, 330, 324, YO=-4, dep=0.38, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-19, 19, -4, 20)
for x, y, n, kind in TGT:                      # far ones first
    if kind == 'p':
        o.popper(x, y, '')
        if n: o.label((x, y, 4.5), n, 'mb', size=17, col=light)
    else:
        o.target(x, y, '')
        if n: o.label((x, y + 0.2, 5.6), n, 'mb', size=17, col=light)
for i, x in enumerate(POS):
    o.area([(x - HW, -0.3), (x + HW, -0.3), (x + HW, 0.3), (x - HW, 0.3)])
    o.label((x, -2.3), f'Position {i + 1}', 'mm', size=15, col=gray)
if ARROW:
    o.arrow((POS[0] + HW + 0.4, 0), (POS[1] - HW - 0.4, 0), w=3, sz=10)
    o.label(((POS[0] + POS[1]) / 2, 2.2), ARROW, 'mm', size=15)
if FREE:
    o.label(((POS[0] + POS[1]) / 2, -2.3), FREE, 'mm', size=15, col=gray)
stack([o.img], out)
