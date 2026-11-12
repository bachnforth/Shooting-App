# CM 24-02 This Is More Better Now. The brief's build picture and every printed number are the same as CM 22-01 Righty Tighty
# (same walls, start stick, side targets, downrange row, and no-shoots on T1, T5 and T9), so this reuses the approved 22-01 drawing.
# Differences are in the text only: targets 5 ft to the top of the head (22-01: at the shoulders) and no strong-hand-only rule.
import sys
sys.path.insert(0, 'tools/setup-graphics')
src = open('tools/setup-graphics/g2201_righty_tighty.py').read()
src = src.replace("'assets/ui/uspsa-22-01-setup.png'", "'assets/ui/uspsa-24-02-setup.png'")
exec(compile(src, 'g2201_righty_tighty.py (for 24-02)', 'exec'))
