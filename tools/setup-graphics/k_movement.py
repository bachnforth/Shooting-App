# Skill builders with shooting positions (Practical Shooting Training, Stoeger & Park, Level 3): Unmounted Movement (p. 189), Mounted
# Movement (p. 193), Shooting on the Move (p. 197) and Go / Stop (p. 205). One generator for all four, so the drawings stay the same.
# Built on scene.py in the Accelerator look.
# Also Movement (Level 2, p. 117) and Soft Stops (Level 4, p. 303).
# Usage: python3 tools/setup-graphics/k_movement.py unmounted|mounted|on-move|go-stop|movement|soft-stops [out.png]
# Feet: x across the range with the centerline at 0, y downrange from the shooting positions.
# The six fixed setups below turn the book's words into yards (at least five steps: 8 yd; 1 to 4 steps: 3 yd; about 10 yards: 10 yd;
# Go / Stop's, Movement's and Soft Stops' pages give no distance). In all of them the book's cones are drawn as the short firing line of the
# other Skills, named in gray; the number over a target is the position it is shot from (none over the targets of Shooting on the Move's
# free fire zone).
# Interpretations (see QC_TRACKER.md): target count, kinds and placement are ours; a step is drawn as about 2.5 ft; the arrows run
# between the position marks.
# Unmounted Movement is a fixed setup since 2026-12-16 (user: "we need to provide a specific setup for the user"; "make sure we're
# providing a specific range setup for each variation"): the book's sample (two paper targets for position 1; two paper targets and a
# popper for position 2) with our numbers: positions 8 yd apart (the book: at least five steps), each pair of paper 7 yd downrange,
# 1 yd apart edge to edge, centred on its position; the popper 10 yd downrange, right of position 2's pair. The 1 yd is drawn on
# position 1's pair only (mirrored-stage rule) and the caption says the paper is mirrored.
# Mounted Movement is a fixed setup since 2026-12-24, after Unmounted Movement: the book's sample targets in its order (pp. 193 and 287;
# near, far, near, popper, far with a no-shoot over its lower part) with our numbers: positions 3 yd apart centre to centre (the book: 1
# to 4 steps), the near targets 7 yd and the far ones 10 yd downrange, 1 yd apart edge to edge, the no-shoot lowered one head height as on
# Distance Changeup. The spacings are drawn as on the Accelerator (k_accelerator.py): guides from each target's edge to one line in front
# of the near row. The 3 yd runs from the middle of each position mark: the marks are 3.2 ft wide, so an arrow between their inner ends,
# as on Unmounted Movement's 8 yd, would look shorter than two of the 1 yd arrows.
# Shooting on the Move is a fixed setup since 2026-12-24, after Mounted Movement: the book's five sample targets in its order (pp. 197 and
# 295): position 1's with hard cover on both sides (as Mock Stage Training's T4), three open ones for the free fire zone (near, far, near),
# position 2's with a no-shoot over its lower part. Our numbers: positions 10 yd apart centre to centre (the book: about 10 yards), each
# straight behind its own target; the near targets 7 yd and the far ones 10 yd downrange; the five targets evenly spaced, 2 yd edge to edge.
# Go / Stop is a fixed setup since 2026-12-24, after Shooting on the Move: the book's four positions in a line, one sample target each in
# its order (pp. 205 and 307): near, far with a no-shoot over its lower part, near, far. Our numbers: positions 4 yd apart centre to
# centre, so the order 1 2 1 3 1 4 1 runs 4, 8 and 12 yd, there and back; each target straight in front of its position (the dashed lines),
# the near ones at 7 yd and the far ones at 10 yd.
# Movement is a fixed setup since 2026-12-25, after Unmounted Movement: the book's five sample targets in its order (p. 117): near and far
# with a no-shoot over its lower part for position 1; near, far, near for position 2. Our numbers: positions 8 yd apart centre to centre,
# as Unmounted Movement's (its page asks for a run, "aggressively enough that you get winded quickly"); each position's targets 1 yd apart
# edge to edge, centred on it, the near ones 7 yd and the far ones 10 yd downrange. The rightmost target is a near one, so the guide to the
# 10 yd arrow breaks where it would run behind it.
# Soft Stops is a fixed setup since 2026-12-25, after Shooting on the Move: the book's five sample targets in its order (p. 303): position
# 1's with hard cover on both sides, position 2's two open ones, position 3's open one and one with a no-shoot over its lower part. Our
# numbers: positions 5 yd apart centre to centre, so the course is as wide as Shooting on the Move's; positions 1 and 3's targets ("set so
# that you must be stopped and stable") 10 yd downrange, position 2's ("without completely stopping") 7 yd; each pair 1 yd apart edge to
# edge, centred on its position.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
mode = sys.argv[1]
name = {'unmounted': 'unmounted-movement', 'mounted': 'mounted-movement', 'on-move': 'shooting-on-move', 'go-stop': 'go-stop', 'movement': 'movement', 'soft-stops': 'soft-stops'}[mode]
out = sys.argv[2] if len(sys.argv) > 2 else f'assets/ui/skill-{name}-setup.png'
HW = 1.6                                       # half width of each position mark

if mode == 'unmounted':
    # the fixed setup: feet, x across with the centerline between the positions, y downrange from the positions
    YD, HALF = 3, 0.75                         # yards in feet; half the 18-inch target face
    GUIDE = (150, 160, 154, 200)
    P1, P2, ROW, STEEL = -12.0, 12.0, 7 * 3, 10 * 3
    PAIR = 2 * HALF + YD                       # centre to centre: 1 yd between the edges
    PAPER = ((P1 - PAIR / 2, '1'), (P1 + PAIR / 2, '1'), (P2 - PAIR / 2, '2'), (P2 + PAIR / 2, '2'))
    PX = 17.5                                  # the popper, right of position 2's pair
    o = Scene(318, 15, 318, 302, YO=-5, dep=0.38, zs=1.0, tw=1.9)
    o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
    o.grid(-20, 20, -4, 32)
    # 10 yd to the popper, on the open floor at the right
    AR = 19.6
    o.dashed((P2 + HW + 0.3, 0), (AR + 0.3, 0), col=GUIDE)
    o.dashed((PX + 0.9, STEEL), (AR + 0.4, STEEL), col=GUIDE)
    o.popper(PX, STEEL, '')
    o.label((PX, STEEL, 4.5), '2', 'mb', size=17, col=light)
    # 7 yd to the paper row, on the open floor at the left
    AL = -17.2
    o.dashed((P1 - HW - 0.3, 0), (AL - 0.3, 0), col=GUIDE)
    o.dashed((PAPER[0][0] - HALF - 0.3, ROW), (AL - 0.4, ROW), col=GUIDE)
    for x, n in PAPER:
        o.target(x, ROW, '')
        o.label((x, ROW + 0.2, 5.6), n, 'mb', size=17, col=light)
    o.arrow((AL, 0.4), (AL, ROW - 0.4), w=3, sz=10)
    o.label((AL - 0.45, ROW / 2), '7 yd', 'rm', size=15)
    o.arrow((AR, 0.4), (AR, STEEL - 0.4), w=3, sz=10)
    o.label((AR + 0.45, STEEL / 2), '10 yd', 'lm', size=15)
    # 1 yd between position 1's pair: guides toward the shooter, the arrow just in front of the row
    ya = ROW - 4.0
    x0, x1 = PAPER[0][0] + HALF, PAPER[1][0] - HALF
    o.dashed((x0, ROW - 0.6), (x0, ya - 0.6), col=GUIDE)
    o.dashed((x1, ROW - 0.6), (x1, ya - 0.6), col=GUIDE)
    o.arrow((x0 + 0.15, ya), (x1 - 0.15, ya), w=3, sz=9)
    o.label(((x0 + x1) / 2 + 0.2, ya - 2.8), '1 yd', 'mm', size=15)
    # the positions, 8 yd apart centre to centre
    for i, x in enumerate((P1, P2)):
        o.area([(x - HW, -0.3), (x + HW, -0.3), (x + HW, 0.3), (x - HW, 0.3)])
        o.label((x, -2.3), f'Position {i + 1}', 'mm', size=15, col=gray)
    o.arrow((P1 + HW + 0.4, 0), (P2 - HW - 0.4, 0), w=3, sz=10)
    o.label((0, 2.2), '8 yd', 'mm', size=15)
    stack([o.img], out)
    sys.exit()

if mode == 'mounted':
    YD, HALF, STEEL_HALF = 3, 0.75, 0.5        # yards in feet; half the 18-inch target face; half the 12-inch popper
    GUIDE = (150, 160, 154, 200)
    P1, P2, NEAR, FAR = -4.5, 4.5, 7 * YD, 10 * YD
    # left to right: x, y, kind, the position it is shot from (4.5 ft centre to centre between paper, 4.25 ft to the popper: 1 yd clear)
    TGT = ((-8.75, NEAR, 't', '1'), (-4.25, FAR, 't', '1'), (0.25, NEAR, 't', '2'), (4.5, FAR, 'p', '2'), (8.75, FAR, 'ns', '2'))
    half = lambda kind: STEEL_HALF if kind == 'p' else HALF
    o = Scene(424, 20, 332, 408, YO=-4, dep=0.38, zs=1.0, tw=1.9)
    o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
    o.grid(-16, 16, -4, 32)
    AL, AR = -12.4, 12.4                       # 7 yd on the open floor at the left, 10 yd at the right
    o.dashed((P1 - HW - 0.3, 0), (AL - 0.3, 0), col=GUIDE)
    o.dashed((TGT[0][0] - HALF - 0.3, NEAR), (AL - 0.3, NEAR), col=GUIDE)
    o.dashed((P2 + HW + 0.3, 0), (AR + 0.3, 0), col=GUIDE)
    o.dashed((TGT[-1][0] + HALF + 0.3, FAR), (AR + 0.3, FAR), col=GUIDE)
    for x, y, kind, n in sorted(TGT, key=lambda t: -t[1]):         # far ones first
        if kind == 'p':
            o.popper(x, y, '')
            o.label((x, y, 4.5), n, 'mb', size=17, col=light)
            continue
        o.target(x, y, '')
        if kind == 'ns': o.ns_face(x, y, drop=5.2 * (23 - 5) / 207)   # one head height, as k_distance_changeup.py
        o.label((x, y + 0.2, 5.6), n, 'mb', size=17, col=light)
    o.arrow((AL, 0.4), (AL, NEAR - 0.4), w=3, sz=10)
    o.label((AL - 0.45, NEAR / 2), '7 yd', 'rm', size=15)
    o.arrow((AR, 0.4), (AR, FAR - 0.4), w=3, sz=10)
    o.label((AR + 0.45, FAR / 2), '10 yd', 'lm', size=15)
    # 1 yd between neighbours, edge to edge: guides toward the shooter, the arrows on one line in front of the near row
    ya = NEAR - 4.0
    for (xa, y0, ka, _), (xb, y1, kb, _) in zip(TGT, TGT[1:]):
        a, b = xa + half(ka), xb - half(kb)
        clear = lambda kind: 1.4 if kind == 'p' else 0.6           # past the popper's rails, so the guides do not merge with them
        o.dashed((a, y0 - clear(ka)), (a, ya - 0.6), col=GUIDE)
        o.dashed((b, y1 - clear(kb)), (b, ya - 0.6), col=GUIDE)
        o.arrow((a + 0.15, ya), (b - 0.15, ya), w=3, sz=9)
        o.label(((a + b) / 2 + 0.2, ya - 2.8), '1 yd', 'mm', size=15)
    # the positions, 3 yd apart from the middle of each mark
    yp = 3.4
    for i, x in enumerate((P1, P2)):
        o.dashed((x, 0.6), (x, yp + 0.6), col=GUIDE)
        o.area([(x - HW, -0.3), (x + HW, -0.3), (x + HW, 0.3), (x - HW, 0.3)])
        o.label((x, -2.3), f'Position {i + 1}', 'mm', size=15, col=gray)
    o.arrow((P1 + 0.15, yp), (P2 - 0.15, yp), w=3, sz=10)
    o.label((0.2, yp + 2.4), '3 yd', 'mm', size=15)
    stack([o.img], out)
    sys.exit()

if mode == 'on-move':
    YD, HALF = 3, 0.75                         # yards in feet; half the 18-inch target face
    GUIDE = (150, 160, 154, 200)
    P1, P2, NEAR, FAR = -15.0, 15.0, 7 * YD, 10 * YD
    # left to right: x, y, cover, the position it is shot from; 7.5 ft centre to centre, so 2 yd between the edges
    TGT = ((P1, FAR, 'sides', '1'), (-7.5, NEAR, None, ''), (0.0, FAR, None, ''), (7.5, NEAR, None, ''), (P2, FAR, 'ns', '2'))
    o = Scene(337, 15, 334, 321, YO=-5, dep=0.38, zs=1.0, tw=1.9)
    o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
    o.grid(-20, 20, -4, 32)
    AL, AR = -18.6, 18.6                       # 7 yd on the open floor at the left, 10 yd at the right
    o.dashed((P1 - HW - 0.3, 0), (AL - 0.3, 0), col=GUIDE)
    cross = P1 + HALF                          # position 1's target's own guide comes down here: the 7 yd one leaves it a gap
    o.dashed((TGT[1][0] - HALF - 0.3, NEAR), (cross + 0.7, NEAR), col=GUIDE)
    o.dashed((cross - 0.7, NEAR), (AL - 0.3, NEAR), col=GUIDE)
    o.dashed((P2 + HW + 0.3, 0), (AR + 0.3, 0), col=GUIDE)
    o.dashed((TGT[-1][0] + HALF + 0.3, FAR), (AR + 0.3, FAR), col=GUIDE)
    for x, y, cover, n in sorted(TGT, key=lambda t: -t[1]):        # far ones first
        o.target(x, y, '', cover='sides' if cover == 'sides' else None)
        if cover == 'ns': o.ns_face(x, y, drop=5.2 * (23 - 5) / 207)   # one head height, as k_distance_changeup.py
        if n: o.label((x, y + 0.2, 5.6), n, 'mb', size=17, col=light)
    o.arrow((AL, 0.4), (AL, NEAR - 0.4), w=3, sz=10)
    o.label((AL - 0.45, NEAR / 2), '7 yd', 'rm', size=15)
    o.arrow((AR, 0.4), (AR, FAR - 0.4), w=3, sz=10)
    o.label((AR + 0.45, FAR / 2), '10 yd', 'lm', size=15)
    # 2 yd between neighbours, edge to edge, drawn as mounted's 1 yd
    ya = NEAR - 4.0
    for (xa, y0, _, _), (xb, y1, _, _) in zip(TGT, TGT[1:]):
        a, b = xa + HALF, xb - HALF
        o.dashed((a, y0 - 0.6), (a, ya - 0.6), col=GUIDE)
        o.dashed((b, y1 - 0.6), (b, ya - 0.6), col=GUIDE)
        o.arrow((a + 0.15, ya), (b - 0.15, ya), w=3, sz=9)
        o.label(((a + b) / 2 + 0.2, ya - 2.8), '2 yd', 'mm', size=15)
    # the positions, 10 yd apart from the middle of each mark, and the zone between them
    yp = 3.4
    for i, x in enumerate((P1, P2)):
        o.dashed((x, 0.6), (x, yp + 0.6), col=GUIDE)
        o.area([(x - HW, -0.3), (x + HW, -0.3), (x + HW, 0.3), (x - HW, 0.3)])
        o.label((x, -2.3), f'Position {i + 1}', 'mm', size=15, col=gray)
    o.arrow((P1 + 0.15, yp), (P2 - 0.15, yp), w=3, sz=10)
    o.label((0.2, yp + 2.4), '10 yd', 'mm', size=15)
    o.label((0, -2.3), 'Free fire zone', 'mm', size=15, col=gray)
    stack([o.img], out)
    sys.exit()

if mode == 'go-stop':
    YD, HALF = 3, 0.75                         # yards in feet; half the 18-inch target face
    GUIDE = (150, 160, 154, 200)
    NEAR, FAR, STEP = 7 * YD, 10 * YD, 4 * YD
    POS = tuple((i - 1.5) * STEP for i in range(4))
    # left to right: each position's target straight in front of it; position 2's behind a no-shoot
    TGT = tuple((x, NEAR if i % 2 == 0 else FAR, 'ns' if i == 1 else None, str(i + 1)) for i, x in enumerate(POS))
    o = Scene(304, 13, 335, 288, YO=-5, dep=0.38, zs=1.0, tw=1.9)
    o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
    o.grid(-24, 24, -4, 32)
    AL, AR = POS[0] - 3.6, POS[-1] + 3.6       # 7 yd on the open floor at the left, 10 yd at the right
    o.dashed((POS[0] - HW - 0.3, 0), (AL - 0.3, 0), col=GUIDE)
    o.dashed((POS[0] - HALF - 0.3, NEAR), (AL - 0.3, NEAR), col=GUIDE)
    o.dashed((POS[-1] + HW + 0.3, 0), (AR + 0.3, 0), col=GUIDE)
    o.dashed((POS[-1] + HALF + 0.3, FAR), (AR + 0.3, FAR), col=GUIDE)
    for x, y, cover, n in TGT: o.dashed((x, 0.6), (x, y - 0.6), col=GUIDE)       # from the middle of each mark to its target
    for x, y, cover, n in sorted(TGT, key=lambda t: -t[1]):        # far ones first
        o.target(x, y, '')
        if cover == 'ns': o.ns_face(x, y, drop=5.2 * (23 - 5) / 207)   # one head height, as k_distance_changeup.py
        o.label((x, y + 0.2, 5.6), n, 'mb', size=17, col=light)
    o.arrow((AL, 0.4), (AL, NEAR - 0.4), w=3, sz=10)
    o.label((AL - 0.45, NEAR / 2), '7 yd', 'rm', size=15)
    o.arrow((AR, 0.4), (AR, FAR - 0.4), w=3, sz=10)
    o.label((AR + 0.45, FAR / 2), '10 yd', 'lm', size=15)
    # the positions, 4 yd apart from the middle of each mark
    yp = 3.4
    for i, x in enumerate(POS):
        o.area([(x - HW, -0.3), (x + HW, -0.3), (x + HW, 0.3), (x - HW, 0.3)])
        o.label((x, -2.3), f'Position {i + 1}', 'mm', size=15, col=gray)
    for a, b in zip(POS, POS[1:]):
        o.arrow((a + 0.15, yp), (b - 0.15, yp), w=3, sz=10)
        o.label(((a + b) / 2 + 0.2, yp + 2.9), '4 yd', 'mm', size=15)
    stack([o.img], out)
    sys.exit()

if mode == 'movement':
    YD, HALF = 3, 0.75                         # yards in feet; half the 18-inch target face
    GUIDE = (150, 160, 154, 200)
    P1, P2, NEAR, FAR = -12.0, 12.0, 7 * YD, 10 * YD
    STEP = 2 * HALF + YD                       # centre to centre: 1 yd between the edges
    # left to right: x, y, cover, the position it is shot from
    TGT = ((P1 - STEP / 2, NEAR, None, '1'), (P1 + STEP / 2, FAR, 'ns', '1'), (P2 - STEP, NEAR, None, '2'), (P2, FAR, None, '2'), (P2 + STEP, NEAR, None, '2'))
    o = Scene(334, 15, 317, 318, YO=-5, dep=0.38, zs=1.0, tw=1.9)
    o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
    o.grid(-20, 20, -4, 32)
    AL, AR = -17.4, 19.6                       # 7 yd on the open floor at the left, 10 yd at the right
    o.dashed((P1 - HW - 0.3, 0), (AL - 0.3, 0), col=GUIDE)
    o.dashed((TGT[0][0] - HALF - 0.3, NEAR), (AL - 0.3, NEAR), col=GUIDE)
    o.dashed((P2 + HW + 0.3, 0), (AR + 0.3, 0), col=GUIDE)
    behind = TGT[-1][0] + 0.45                 # where the near target hides the 10 yd guide: a gap on each side of it
    o.dashed((P2 + HALF + 0.3, FAR), (behind - 1.5, FAR), col=GUIDE)
    o.dashed((behind + 1.5, FAR), (AR + 0.3, FAR), col=GUIDE)
    for x, y, cover, n in sorted(TGT, key=lambda t: -t[1]):        # far ones first
        o.target(x, y, '')
        if cover == 'ns': o.ns_face(x, y, drop=5.2 * (23 - 5) / 207)   # one head height, as k_distance_changeup.py
        o.label((x, y + 0.2, 5.6), n, 'mb', size=17, col=light)
    o.arrow((AL, 0.4), (AL, NEAR - 0.4), w=3, sz=10)
    o.label((AL - 0.45, NEAR / 2), '7 yd', 'rm', size=15)
    o.arrow((AR, 0.4), (AR, FAR - 0.4), w=3, sz=10)
    o.label((AR + 0.45, FAR / 2), '10 yd', 'lm', size=15)
    # 1 yd between the neighbours of each position, edge to edge, drawn as mounted's
    ya = NEAR - 4.0
    for (xa, y0, _, na), (xb, y1, _, nb) in zip(TGT, TGT[1:]):
        if na != nb: continue
        a, b = xa + HALF, xb - HALF
        o.dashed((a, y0 - 0.6), (a, ya - 0.6), col=GUIDE)
        o.dashed((b, y1 - 0.6), (b, ya - 0.6), col=GUIDE)
        o.arrow((a + 0.15, ya), (b - 0.15, ya), w=3, sz=9)
        o.label(((a + b) / 2 + 0.2, ya - 2.8), '1 yd', 'mm', size=15)
    # the positions, 8 yd apart from the middle of each mark
    yp = 3.4
    for i, x in enumerate((P1, P2)):
        o.dashed((x, 0.6), (x, yp + 0.6), col=GUIDE)
        o.area([(x - HW, -0.3), (x + HW, -0.3), (x + HW, 0.3), (x - HW, 0.3)])
        o.label((x, -2.3), f'Position {i + 1}', 'mm', size=15, col=gray)
    o.arrow((P1 + 0.15, yp), (P2 - 0.15, yp), w=3, sz=10)
    o.label((0.2, yp + 2.4), '8 yd', 'mm', size=15)
    stack([o.img], out)
    sys.exit()

if mode == 'soft-stops':
    YD, HALF = 3, 0.75                         # yards in feet; half the 18-inch target face
    GUIDE = (150, 160, 154, 200)
    NEAR, FAR = 7 * YD, 10 * YD
    POS = (-5.0 * YD, 0.0, 5.0 * YD)
    STEP = 2 * HALF + YD                       # centre to centre: 1 yd between the edges
    # left to right: x, y, cover, the position it is shot from
    TGT = ((POS[0], FAR, 'sides', '1'), (POS[1] - STEP / 2, NEAR, None, '2'), (POS[1] + STEP / 2, NEAR, None, '2'), (POS[2] - STEP / 2, FAR, None, '3'), (POS[2] + STEP / 2, FAR, 'ns', '3'))
    o = Scene(316, 14, 326, 301, YO=-5, dep=0.38, zs=1.0, tw=1.9)
    o.U = lambda x, y, z=0: (o.OX + (x - 0.05 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
    o.grid(-20, 20, -4, 32)
    AL, AR = -18.6, 20.0                       # 7 yd on the open floor at the left, 10 yd at the right
    o.dashed((POS[0] - HW - 0.3, 0), (AL - 0.3, 0), col=GUIDE)
    o.dashed((TGT[1][0] - HALF - 0.3, NEAR), (AL - 0.3, NEAR), col=GUIDE)
    o.dashed((POS[2] + HW + 0.3, 0), (AR + 0.3, 0), col=GUIDE)
    o.dashed((TGT[-1][0] + HALF + 0.3, FAR), (AR + 0.3, FAR), col=GUIDE)
    for x, y, cover, n in sorted(TGT, key=lambda t: -t[1]):        # far ones first
        o.target(x, y, '', cover='sides' if cover == 'sides' else None)
        if cover == 'ns': o.ns_face(x, y, drop=5.2 * (23 - 5) / 207)   # one head height, as k_distance_changeup.py
        o.label((x, y + 0.2, 5.6), n, 'mb', size=17, col=light)
    o.arrow((AL, 0.4), (AL, NEAR - 0.4), w=3, sz=10)
    o.label((AL - 0.45, NEAR / 2), '7 yd', 'rm', size=15)
    o.arrow((AR, 0.4), (AR, FAR - 0.4), w=3, sz=10)
    o.label((AR + 0.45, FAR / 2), '10 yd', 'lm', size=15)
    # 1 yd between the neighbours of each position, edge to edge, drawn as movement's
    ya = NEAR - 4.0
    for (xa, y0, _, na), (xb, y1, _, nb) in zip(TGT, TGT[1:]):
        if na != nb: continue
        a, b = xa + HALF, xb - HALF
        o.dashed((a, y0 - 0.6), (a, ya - 0.6), col=GUIDE)
        o.dashed((b, y1 - 0.6), (b, ya - 0.6), col=GUIDE)
        o.arrow((a + 0.15, ya), (b - 0.15, ya), w=3, sz=9)
        o.label(((a + b) / 2 + 0.2, ya - 2.8), '1 yd', 'mm', size=15)
    # the positions, 5 yd apart from the middle of each mark
    yp = 3.4
    for i, x in enumerate(POS):
        o.dashed((x, 0.6), (x, yp + 0.6), col=GUIDE)
        o.area([(x - HW, -0.3), (x + HW, -0.3), (x + HW, 0.3), (x - HW, 0.3)])
        o.label((x, -2.3), f'Position {i + 1}', 'mm', size=15, col=gray)
    for a, b in zip(POS, POS[1:]):
        o.arrow((a + 0.15, yp), (b - 0.15, yp), w=3, sz=10)
        o.label(((a + b) / 2 + 0.2, yp + 2.4), '5 yd', 'mm', size=15)
    stack([o.img], out)
