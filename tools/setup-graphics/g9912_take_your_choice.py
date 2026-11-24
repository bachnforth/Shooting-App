# CM 99-12 Take Your Choice. Built on scene.py: one whole-stage drawing at true height, the 99-08 view.
# Distances: 40 ft on the right, 29 ft on the left (outside the rows), so neither runs under a target.
# Feet: x across the range with the centerline at 0, y downrange from Box A's front edge (the brief's lower dashed line).
# Printed numbers kept as printed: the target rows 40 ft from Box A; the center no-shoot 29 ft in front of the rows; T3's and T4's
# outer edges 2.5 ft each side of the centerline; Box A 2 ft x 3 ft behind a barricade 2 ft wide and 6 ft high; targets 5 ft at the shoulders.
# Interpretations (see QC_TRACKER.md): each row is target, no-shoot, target, no-shoot, target butted edge to edge (the brief's
# picture), each on its own stand; the 2.5 ft runs to the plate edges; mirrored stage (03-03 rule): one 5 ft arrow between T3's and
# T4's plate edges in place of the two printed 2.5 ft, and a caption that the placement is mirrored; the barricade stands on Box A's
# front edge, as wide as the box, drawn see-through (as on 03-03) so the center no-shoot behind it stays visible; the 29 ft runs to the
# no-shoot's stand; Box A is 2 ft wide and 3 ft deep (the barricade's width); the no-shoots are drawn at the targets' height.
import sys; sys.path.insert(0, 'tools/setup-graphics')
from scene import *
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/ui/uspsa-99-12-setup.png'
P = 56.5 / 125 * 1.9             # half the plate's width (outer edge of the ring) in feet
GUIDE = (150, 160, 154, 200)
ROW, NSY = 40, 11                # the target rows; the center no-shoot (29 ft in front of the rows)
IN = 2.5                         # T3's right edge / T4's left edge from the centerline
LEFT = [('T3', 'T'), ('', 'N'), ('T2', 'T'), ('', 'N'), ('T1', 'T')]   # from the centerline outward

o = Scene(500, 19, 360, 440, YO=-4, dep=0.36, zs=1.0, tw=1.9)
o.U = lambda x, y, z=0: (o.OX + (x - 0.12 * y) * o.S, o.OY - ((y - o.YO) * o.dep + z * o.zs) * o.S)
o.grid(-16, 18, -4, 41)
o.dashed((0, 0.4), (0, NSY - 0.6), col=(150, 160, 154, 170)); o.dashed((0, NSY + 0.6), (0, ROW - 3.4), col=(150, 160, 154, 170))
o.label((0.6, 30), 'centerline', 'lm', size=14, col=gray)
o.dashed((13.0, ROW), (IN + 10 * P + 0.3, ROW), col=GUIDE); o.dashed((1.2, 0), (13.0, 0), col=GUIDE)
o.dashed((-0.8, NSY), (-12.5, NSY), col=GUIDE); o.dashed((-IN - 10 * P - 0.3, ROW), (-12.5, ROW), col=GUIDE)
o.area([(-1, -3), (1, -3), (1, 0), (-1, 0)])
o.label((-1.5, -1.5), 'Box A', 'rm', size=17, col=light)
# the rows: outermost first, so each nearer-the-middle stand overlaps its outer neighbor's frame the same way on both sides
for i in range(4, -1, -1):
    for sx in (-1, 1):
        x = sx * (IN + (2 * i + 1) * P)
        o.target(x, ROW, '')
        if LEFT[i][1] == 'N': o.ns_face(x, ROW)
        else:
            n = LEFT[i][0] if sx < 0 else 'T%d' % (7 - int(LEFT[i][0][1]))
            px, py = o.U(x, ROW, 5.2); o.d.text((px, py - 4), n, font=F(17), fill=light, anchor='mb')
# the center no-shoot on its stand, then the see-through barricade in front of it
o.target(0, NSY, ''); o.ns_face(0, NSY)
o.wall(-1, 0, 1, 0, h=6, a=90, shadow=False)
# 5 ft between T3's and T4's plate edges
for e in (-IN, IN): o.dashed((e, ROW), (e, ROW - 3.0), dash=6, gap=4)
o.arrow((-IN + 0.05, ROW - 2.4), (IN - 0.05, ROW - 2.4), w=3, sz=9); o.label((-1.2, ROW - 4.4), '5 ft', size=15)
o.arrow((13.0, 0.3), (13.0, ROW - 0.3)); o.label((13.5, 20), '40 ft', 'lm', size=18)
o.arrow((-12.5, NSY + 0.3), (-12.5, ROW - 0.3)); o.label((-12.0, 25), '29 ft', 'lm', size=18)
o.d.text((14, o.H - 36), 'Target placement is mirrored across the centerline.', font=F(14), fill=gray, anchor='lm')
o.d.text((14, o.H - 16), 'Box A is 2 ft x 3 ft. The 2 ft x 6 ft barricade stands at its front edge.', font=F(14), fill=gray, anchor='lm')
stack([o.img], out)
