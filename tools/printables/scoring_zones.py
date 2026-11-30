"""Chuting Depot printable scoring zones (user, 2026-11-30): true-size outlines to print on US Letter paper, cut out and staple on a
USPSA target, placed as the standards' setup drawings show. Run: python3 tools/printables/scoring_zones.py
Output: assets/resources/Chuting Depot/*.pdf. Sizes: 3x5 in, 4x4 in, A6 105 x 148 mm, A4 210 x 297 mm (A4 is split over two pages,
because it is taller than Letter and too wide for a printer's margins on a Letter sheet).

Branding (user, 2026-11-30: "add some creative flair"): the app's colors (dark green #101714, amber #E5A94E), a header band with the
Chuting Depot emblem (an amber target ring with a CD monogram), amber corner marks and a size tag on each zone, a 1-inch check ruler,
and a footer. The scoring zones themselves stay plain white with a black cut line: nothing is printed inside a zone, so nothing in
it can become an aiming point. Every mark sits at least 0.4 in from the paper edge so home printers do not clip it."""
import math
import os

from reportlab.lib.pagesizes import landscape, letter
from reportlab.lib.units import inch, mm
from reportlab.pdfgen import canvas

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'resources', 'Chuting Depot')

GREEN = (0x10 / 255, 0x17 / 255, 0x14 / 255)
GREEN_2 = (0x20 / 255, 0x2B / 255, 0x26 / 255)
AMBER = (0xE5 / 255, 0xA9 / 255, 0x4E / 255)
AMBER_DARK = (0xB8 / 255, 0x7A / 255, 0x22 / 255)  # amber that still reads on white paper
INK = (0.1, 0.1, 0.1)
GRAY = (0.40, 0.40, 0.40)
PALE = (0.95, 0.94, 0.91)

M = 0.4 * inch      # printable margin
BAND = 0.62 * inch  # header band height
TAGLINE = 'TRAIN  ·  LOG  ·  IMPROVE'


def emblem(c, cx, cy, r):
    """The Chuting Depot emblem: an amber target ring with crosshair ticks and a CD monogram."""
    c.setStrokeColorRGB(*AMBER); c.setLineWidth(r * 0.12); c.circle(cx, cy, r)
    c.setLineWidth(r * 0.05); c.circle(cx, cy, r * 0.72)
    c.setLineWidth(r * 0.1)
    for a in range(0, 360, 90):
        dx, dy = math.cos(math.radians(a)), math.sin(math.radians(a))
        c.line(cx + dx * r * 0.82, cy + dy * r * 0.82, cx + dx * r * 1.22, cy + dy * r * 1.22)
    c.setFillColorRGB(*AMBER); c.setFont('Helvetica-Bold', r * 0.78)
    c.drawCentredString(cx, cy - r * 0.27, 'CD')


def band(c, w, h, kicker):
    """Dark header band across the top: emblem, wordmark, tagline, and what the sheet is on the right."""
    y = h - M - BAND
    c.setFillColorRGB(*GREEN); c.roundRect(M, y, w - 2 * M, BAND, 8, fill=1, stroke=0)
    # a thin amber stripe along the band's lower edge
    c.setFillColorRGB(*AMBER); c.rect(M + 8, y, w - 2 * M - 16, 2.2, fill=1, stroke=0)
    emblem(c, M + 0.4 * inch, y + BAND / 2 + 1, 0.16 * inch)
    c.setFillColorRGB(*AMBER); c.setFont('Helvetica-Bold', 16)
    c.drawString(M + 0.75 * inch, y + BAND / 2 + 1, 'CHUTING DEPOT')
    c.setFillColorRGB(0.78, 0.80, 0.78); c.setFont('Helvetica', 7.5)
    c.drawString(M + 0.76 * inch, y + BAND / 2 - 10, TAGLINE)
    c.setFillColorRGB(0.78, 0.80, 0.78); c.setFont('Helvetica-Bold', 8)
    c.drawRightString(w - M - 0.25 * inch, y + BAND / 2 + 6, 'PRINTABLE SCORING ZONE')
    c.setFillColorRGB(*AMBER); c.setFont('Helvetica', 8)
    c.drawRightString(w - M - 0.25 * inch, y + BAND / 2 - 6, kicker)
    return y


def ruler(c, x, y):
    """A 1-inch check ruler: print at the right size and this bar measures exactly 1 inch, ticks every 1/8 inch."""
    c.setStrokeColorRGB(*INK); c.setLineWidth(0.8)
    c.line(x, y, x + inch, y)
    for i in range(9):
        t = 9 if i in (0, 8) else 6 if i == 4 else 3.5
        c.line(x + i * inch / 8, y, x + i * inch / 8, y + t)
    c.setFont('Helvetica-Bold', 7); c.setFillColorRGB(*INK)
    c.drawCentredString(x + inch / 2, y - 10, '1 INCH')
    c.setFont('Helvetica', 6.5); c.setFillColorRGB(*GRAY)
    c.drawCentredString(x + inch / 2, y - 19, 'measure to check')


def title_block(c, w, top, title, lines):
    """Title with an amber accent bar, the instructions, and the check ruler at the right."""
    y = top - 0.36 * inch
    c.setFillColorRGB(*AMBER); c.rect(M, y - 4, 4, 22, fill=1, stroke=0)
    c.setFillColorRGB(*INK); c.setFont('Helvetica-Bold', 17)
    c.drawString(M + 12, y, title)
    y -= 17
    c.setFont('Helvetica', 9); c.setFillColorRGB(*GRAY)
    for line in lines:
        c.drawString(M + 12, y, line); y -= 12
    ruler(c, w - M - inch - 0.1 * inch, top - 0.36 * inch)
    return y


def scissors(c, x, y, size=9):
    c.setFont('ZapfDingbats', size); c.setFillColorRGB(*AMBER_DARK); c.drawString(x, y, '"')


def footer(c, w, credit):
    y = M + 4
    c.setStrokeColorRGB(*AMBER); c.setLineWidth(0.8); c.line(M, y + 10, w - M, y + 10)
    emblem(c, M + 6, y + 1, 4.2)
    c.setFont('Helvetica-Bold', 7); c.setFillColorRGB(*INK)
    c.drawString(M + 16, y - 1, 'CHUTING DEPOT')
    c.setFont('Helvetica', 7); c.setFillColorRGB(*GRAY)
    c.drawRightString(w - M, y - 1, credit)


def zone(c, x, y, w, h, tag):
    """A scoring zone: plain white inside a black cut line, amber corner marks just outside it, and a size tag below."""
    c.setStrokeColorRGB(*INK); c.setLineWidth(1.2); c.rect(x, y, w, h)
    g, L = 5, 14  # corner marks: gap from the zone, arm length
    c.setStrokeColorRGB(*AMBER_DARK); c.setLineWidth(1.6)
    for cx, cy, sx, sy in ((x, y, -1, -1), (x + w, y, 1, -1), (x, y + h, -1, 1), (x + w, y + h, 1, 1)):
        c.line(cx + sx * g, cy + sy * g, cx + sx * (g + L), cy + sy * g)
        c.line(cx + sx * g, cy + sy * g, cx + sx * g, cy + sy * (g + L))
    size_tag(c, x + w / 2, y - 20, tag)


def size_tag(c, cx, y, tag):
    """A small rounded tag: emblem dot, the size in bold."""
    c.setFont('Helvetica-Bold', 7.5)
    tw = c.stringWidth(tag, 'Helvetica-Bold', 7.5) + 26
    c.setFillColorRGB(*PALE); c.setStrokeColorRGB(*AMBER_DARK); c.setLineWidth(0.6)
    c.roundRect(cx - tw / 2, y - 3, tw, 13, 6.5, fill=1, stroke=1)
    c.setFillColorRGB(*AMBER_DARK); c.circle(cx - tw / 2 + 8, y + 3.5, 2.3, fill=1, stroke=0)
    c.setFillColorRGB(*INK); c.drawString(cx - tw / 2 + 15, y, tag)


PRINT = 'Print at 100% ("Actual size"), not "Fit to page". The ruler must measure exactly 1 inch.'


def new_page(c, size, kicker, title, lines, credit):
    w, h = size
    c.setPageSize(size)
    top = band(c, w, h, kicker)
    below = title_block(c, w, top, title, lines)
    footer(c, w, credit)
    return w, h, below


def edge_note(c, x, cy, text):
    """A note set sideways just outside a piece's left edge."""
    c.saveState(); c.translate(x, cy); c.rotate(90)
    c.setFont('Helvetica', 7.5); c.setFillColorRGB(*AMBER_DARK); c.drawCentredString(0, 0, text); c.restoreState()


def cut_line(c, x, y, text):
    scissors(c, x, y - 1)
    c.setFont('Helvetica', 9); c.setFillColorRGB(*GRAY); c.drawString(x + 14, y, text)


def three_by_five():
    c = canvas.Canvas(os.path.join(OUT, 'Chuting Depot 3x5 Card.pdf'), pagesize=letter)
    c.setTitle('Chuting Depot 3x5 Card'); c.setAuthor('Chuting Depot')
    w, h, below = new_page(c, letter, 'J3 TACTICAL PISTOL STANDARDS', '3 × 5-inch card', [
        PRINT, 'Staple one card centered on the target\'s head, long side across.'],
        'For use with the J3 Tactical Pistol Standards. Not affiliated with J3 Tactical.')
    cut_line(c, M + 12, below - 2, 'Two cards per sheet. Cut on the black line.')
    zw, zh = 5 * inch, 3 * inch
    top, bottom = below - 0.3 * inch, M + 0.4 * inch
    gap = (top - bottom - 2 * zh) / 2
    for i in range(2):
        zone(c, (w - zw) / 2, top - gap / 2 - zh - i * (zh + gap), zw, zh, '3 × 5 IN')
    c.showPage(); c.save()


def four_by_four():
    # landscape, so the two squares sit side by side with room for the header
    c = canvas.Canvas(os.path.join(OUT, 'Chuting Depot 4x4 Head Zone.pdf'), pagesize=landscape(letter))
    c.setTitle('Chuting Depot 4x4 Head Zone'); c.setAuthor('Chuting Depot')
    w, h, below = new_page(c, landscape(letter), 'P1T ELITE PERFORMANCE STANDARDS', '4 × 4-inch head zone', [
        PRINT, 'Staple one square centered on the target\'s head.'],
        'For use with the P1T Elite Performance Standards. Not affiliated with P1T.')
    cut_line(c, M + 12, below - 2, 'Two zones per sheet. Cut on the black line.')
    z = 4 * inch
    gap = 0.9 * inch
    y = (below - 0.3 * inch + M + 0.4 * inch) / 2 - z / 2
    for i in range(2):
        zone(c, (w - 2 * z - gap) / 2 + i * (z + gap), y, z, z, '4 × 4 IN')
    c.showPage(); c.save()


def norstar():
    credit = 'For use with the Norstar Tier 1 Challenge. Not affiliated with Norstar Kinetics.'
    c = canvas.Canvas(os.path.join(OUT, 'Chuting Depot A6 and A4 Cards.pdf'), pagesize=letter)
    c.setTitle('Chuting Depot A6 and A4 Cards'); c.setAuthor('Chuting Depot')
    # page 1: A6 card, upright
    w, h, below = new_page(c, letter, 'NORSTAR TIER 1 CHALLENGE  ·  1 OF 3', 'A6 card (head)', [
        PRINT, 'Staple the card upright, centered on the target\'s head. The A4 card for the body is on pages 2 and 3.'], credit)
    cut_line(c, M + 12, below - 2, 'Cut on the black line.')
    zw, zh = 105 * mm, 148 * mm
    zone(c, (w - zw) / 2, (below - 0.3 * inch + M + 0.4 * inch) / 2 - zh / 2, zw, zh, 'A6  ·  105 × 148 MM  ·  4.1 × 5.8 IN')
    c.showPage()
    # pages 2 and 3: the A4 card in two halves, each turned on its side on an upright page (a half is 8.3 in wide, too wide for
    # a Letter page's printable width, but fits turned 90 degrees). The top half's join edge is on its right, with the tape tab.
    zl, half, tab = 210 * mm, 148.5 * mm, 0.4 * inch
    for n, part in ((2, 'top'), (3, 'bottom')):
        w, h, below = new_page(c, letter, f'NORSTAR TIER 1 CHALLENGE  ·  {n} OF 3', f'A4 card (body), {part} half', [
            'Print at 100% ("Actual size"). This half is turned on its side. Cut on the black lines.',
            'Lay the bottom half\'s cut edge on the top half\'s dashed line, then tape. Have A4 paper? Use a plain sheet.'], credit)
        y = (below - 6 + M + 22) / 2 - zl / 2
        if part == 'top':
            x = (w - half - tab) / 2
            jx = x + half  # the join line
            c.setFillColorRGB(*PALE); c.rect(jx, y, tab, zl, fill=1, stroke=0)
            c.saveState(); p = c.beginPath(); p.rect(jx, y, tab, zl); c.clipPath(p, stroke=0)
            c.setStrokeColorRGB(*AMBER); c.setLineWidth(0.5)
            for i in range(-5, int(zl / 9) + 5):
                c.line(jx, y + i * 9, jx + tab, y + i * 9 + tab)
            c.restoreState()
            c.setStrokeColorRGB(*INK); c.setLineWidth(1.2)
            c.rect(x, y, half + tab, zl)
            c.setDash(6, 4); c.setLineWidth(1); c.line(jx, y, jx, y + zl); c.setDash()
            c.saveState(); c.translate(jx + tab / 2, y + zl / 2); c.rotate(90)
            c.setFont('Helvetica-Bold', 7.5); tw = c.stringWidth('TAPE TAB', 'Helvetica-Bold', 7.5) + 12
            c.setFillColorRGB(1, 1, 1); c.rect(-tw / 2, -5, tw, 12, fill=1, stroke=0)
            c.setFillColorRGB(*AMBER_DARK); c.drawCentredString(0, -2, 'TAPE TAB'); c.restoreState()
            edge_note(c, x - 9, y + zl / 2, 'Top of the card (toward the target\'s shoulders)')
        else:
            x = (w - half) / 2
            c.setStrokeColorRGB(*INK); c.setLineWidth(1.2); c.rect(x, y, half, zl)
            edge_note(c, x - 9, y + zl / 2, 'This edge goes on the top half\'s dashed line')
        c.showPage()
    c.save()


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    three_by_five()
    four_by_four()
    norstar()
    print('written to', os.path.abspath(OUT))
