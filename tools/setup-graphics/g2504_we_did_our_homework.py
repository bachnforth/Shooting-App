# CM 25-04 We Did Our Homework. Built on scene.py. Positions solved from the brief's build diagram.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
LOW = [(0, 0), (8, 0), (8, 8), (0, 8)]; UP = [(8, 12), (16, 12), (16, 20), (8, 20)]
START = (4, 1.2)
s = Scene(930, 22, 202, 790)
s.grid(-6, 26, -4, 36)
s.area(LOW); s.area(UP)
s.label((4, 6.3), 'Shooting area', size=16, col=gray); s.label((12, 16), 'Shooting\narea', size=18, col=gray)
# guides drawn behind the stands
s.dashed((16, 20), (24.4, 20)); s.dashed((16, 28), (24.4, 28)); s.arrow((24, 20.2), (24, 27.8)); s.label((23.6, 24), '8 ft', 'rm')
# T4 to T5: 5 ft between stand centers, measured on the floor in front of the targets (center to center is in the setup notes)
s.dashed((17, 28), (17, 26.5)); s.dashed((22, 28), (22, 26.5)); s.arrow((17.1, 26.8), (21.9, 26.8)); s.label((19.5, 25.6), '5 ft')
s.target(1, 32, 'T2'); s.target(17, 28, 'T4'); s.target(22, 28, 'T5'); s.target(6, 24, 'T3')
s.wall(8, 20, 16, 20); s.wall(8, 12, 8, 20)
s.target(-3, 12, 'T1', cover='lowx'); s.wall(0, 4, 0, 12)
d = s.d
s.dashed((0, 0), (-2.2, 0)); s.dashed((0, 4), (-2.2, 4)); s.arrow((-1.8, 0.1), (-1.8, 3.9)); s.label((-2.3, 2), '4 ft', 'rm')
s.dashed((0, 0), (0, -1.9)); s.dashed((8, 0), (8, -1.9)); s.arrow((0.1, -1.6), (7.9, -1.6)); s.label((4, -3.3), '8 ft')
s.dashed((8, 0), (10.2, 0)); s.dashed((8, 8), (10.2, 8)); s.arrow((9.8, 0.1), (9.8, 7.9)); s.label((10.5, 4), '8 ft', 'lm')
s.dashed((-2, 12), (-2, 10.6)); s.dashed((0, 12), (0, 10.6)); s.arrow((-1.9, 10.9), (-0.1, 10.9)); s.label((-1, 9.5), '2 ft')
s.dashed((0, 12), (0, 32)); s.arrow((0, 12.4), (0, 31.6)); s.label((-0.5, 22), '20 ft', 'rm')
s.dashed((8, 12), (8, 10.2)); s.dashed((16, 12), (16, 10.2)); s.arrow((8.1, 10.5), (15.9, 10.5)); s.label((12, 9.2), '8 ft')
s.dashed((16, 12), (18.3, 12)); s.dashed((16, 20), (18.3, 20)); s.arrow((17.9, 12.1), (17.9, 19.9)); s.label((18.6, 16), '8 ft', 'lm')
s.dashed((8, 20), (8, 24.3)); s.dashed((7, 24), (7, 22.0)); s.arrow((7.04, 22.9), (7.96, 22.9)); s.label((6.45, 22.9), '1 ft', 'rm')
s.dashed((8, 20), (3.2, 20)); s.dashed((7, 24), (3.2, 24)); s.arrow((3.6, 20.1), (3.6, 23.9)); s.label((3.2, 22), '4 ft', 'rm')
# No caption: T1's hard cover is in the setup notes and the start position is in the stage text, so the empty band is trimmed.
for _c in check_overlaps(): print('OVERLAP WARNING:', _c)
s.img = s.img.crop((0, 0, s.img.width, s.H - 40))
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-25-04-setup.png'
s.img.save(out); print(out, s.img.size, round(s.img.size[0] / s.img.size[1], 3))
