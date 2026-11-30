"""Chuting Depot printable scoring zones (user, 2026-11-30): true-size outlines to print on US Letter paper, cut out and staple on a
USPSA target, placed as the standards' setup drawings show. Run: python3 tools/printables/scoring_zones.py
Output: assets/resources/Chuting Depot/*.pdf. Sizes: 3x5 in, 4x4 in, A6 105 x 148 mm, A4 210 x 297 mm (A4 is split over two pages,
because it is taller than Letter and too wide for a printer's margins on a Letter sheet)."""
import os
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib.units import inch, mm
from reportlab.pdfgen import canvas

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'resources', 'Chuting Depot')
INK, GRAY, LIGHT = (0.1, 0.1, 0.1), (0.42, 0.42, 0.42), (0.86, 0.86, 0.86)
AMBER = (0.83, 0.55, 0.13)
M = 0.5 * inch  # page margin, inside every home printer's unprintable edge


def header(c, w, h, title, lines):
    """Wordmark, title, instructions, and the 1-inch check square at the top right."""
    c.setFillColorRGB(*AMBER); c.setFont('Helvetica-Bold', 9)
    c.drawString(M, h - M - 2, 'C H U T I N G   D E P O T')
    c.setFillColorRGB(*INK); c.setFont('Helvetica-Bold', 18)
    c.drawString(M, h - M - 26, title)
    c.setFont('Helvetica', 9.5); c.setFillColorRGB(*GRAY)
    y = h - M - 42
    for line in lines:
        c.drawString(M, y, line); y -= 13
    # 1-inch check square
    x0, y0 = w - M - inch, h - M - inch
    c.setStrokeColorRGB(*INK); c.setLineWidth(0.75); c.rect(x0, y0, inch, inch)
    c.setFont('Helvetica', 7.5); c.setFillColorRGB(*GRAY)
    c.drawCentredString(x0 + inch / 2, y0 + inch / 2 + 2, '1 inch')
    c.drawCentredString(x0 + inch / 2, y0 + inch / 2 - 8, 'check size')
    return y


PRINT = 'Print at 100% ("Actual size"), not "Fit to page". The square at the right must measure exactly 1 inch.'
PRINT_LINES = ['Print at 100% ("Actual size"), not "Fit to page".', 'The square at the right must measure exactly 1 inch.']


def zone(c, x, y, w, h, label):
    """A scoring zone: a plain white area inside a solid cut line, with its size printed just below it, outside the zone."""
    c.setStrokeColorRGB(*INK); c.setLineWidth(1.2); c.rect(x, y, w, h)
    c.setFont('Helvetica', 8); c.setFillColorRGB(*GRAY)
    c.drawCentredString(x + w / 2, y - 12, label)


def two_up(name, title, lines, w, h, label):
    """Two zones on one Letter page, stacked and centered."""
    pw, ph = letter
    c = canvas.Canvas(os.path.join(OUT, name), pagesize=letter)
    c.setTitle(title.replace('×', 'x')); c.setAuthor('Chuting Depot')
    top = header(c, pw, ph, title, lines) - 20
    gap = (top - M - 2 * h) / 2
    for i in range(2):
        y = top - gap / 2 - h - i * (h + gap)
        zone(c, (pw - w) / 2, y, w, h, label)
    c.showPage(); c.save()


def norstar():
    pw, ph = letter
    c = canvas.Canvas(os.path.join(OUT, 'Chuting Depot A6 and A4 Cards.pdf'), pagesize=letter)
    c.setTitle('Chuting Depot A6 and A4 Cards'); c.setAuthor('Chuting Depot')
    # page 1: A6 card, upright
    top = header(c, pw, ph, 'A6 card (head)', [
        'For the Norstar Tier 1 Challenge. ' + PRINT_LINES[0], PRINT_LINES[1],
        'Cut on the solid line. Staple the card upright, centered on the target\'s head.',
        'The A4 card for the body is on pages 2 and 3.'])
    w, h = 105 * mm, 148 * mm
    zone(c, (pw - w) / 2, (top - 20 + M) / 2 - h / 2, w, h, 'A6 · 105 × 148 mm (4.1 × 5.8 in)')
    c.showPage()
    # pages 2 and 3: A4 card in two halves, on landscape pages
    c.setPageSize(landscape(letter)); lw, lh = landscape(letter)
    w, half = 210 * mm, 148.5 * mm
    tab = 0.5 * inch
    for part in ('top', 'bottom'):
        top = header(c, lw, lh, f'A4 card (body), {part} half', [
            PRINT,
            'Cut on the solid lines. Lay the bottom half\'s top edge on the dashed line of the top half, then tape them together.',
            'The card is upright and centered on the target\'s body, its top 1 inch below the shoulders. Have A4 paper? Use a plain sheet.'])
        x = (lw - w) / 2
        if part == 'top':
            y = (top - 20 + M) / 2 - (half + tab) / 2 + tab  # bottom edge of the half; the tab hangs below it
            # tape tab below the join line: light gray, cut on its outer edge
            c.setFillColorRGB(0.93, 0.93, 0.93); c.setStrokeColorRGB(*INK); c.setLineWidth(1.2)
            c.rect(x, y - tab, w, tab, fill=1, stroke=0)
            c.line(x, y - tab, x + w, y - tab); c.line(x, y - tab, x, y + half); c.line(x + w, y - tab, x + w, y + half)
            c.line(x, y + half, x + w, y + half)
            c.setDash(6, 4); c.setLineWidth(1); c.line(x, y, x + w, y); c.setDash()
            c.setFont('Helvetica', 8); c.setFillColorRGB(*GRAY)
            c.drawCentredString(x + w / 2, y - tab / 2 - 3, 'Tape tab: the bottom half goes over this, its top edge on the dashed line')
            c.drawCentredString(x + w / 2, y - tab - 12, 'A4 · 210 × 297 mm (8.3 × 11.7 in), top half')
        else:
            y = (top - 20 + M) / 2 - half / 2
            zone(c, x, y, w, half, 'A4 · 210 × 297 mm (8.3 × 11.7 in), bottom half')
            c.setFont('Helvetica', 8); c.setFillColorRGB(*GRAY)
            c.drawCentredString(x + w / 2, y + half + 5, 'This edge goes on the top half\'s dashed line')
        c.showPage()
    c.save()


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    two_up('Chuting Depot 3x5 Card.pdf', '3 × 5-inch card (head)', [
        'For the J3 Tactical Pistol Standards. ' + PRINT_LINES[0], PRINT_LINES[1],
        'Two cards per page. Cut on the solid line. Staple one card centered on the target\'s head,',
        'long side across.'], 5 * inch, 3 * inch, '3 × 5 in')
    two_up('Chuting Depot 4x4 Head Zone.pdf', '4 × 4-inch head zone', [
        'For the P1T Elite Performance Standards. ' + PRINT_LINES[0], PRINT_LINES[1],
        'Two zones per page. Cut on the solid line. Staple one square centered on the target\'s head.'],
        4 * inch, 4 * inch, '4 × 4 in')
    norstar()
    print('written to', os.path.abspath(OUT))
