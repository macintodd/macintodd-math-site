#!/usr/bin/env python3
"""Generate the four blank two-sided data sheets for the A2 Transformations Lesson widgets:
1 Vertical Translations (k), 2 Horizontal Translations (h), 3 Reflections (a = -1), 4 Vertical Stretches and Shrinks (a).
Side 1: names, badge, Box 1 parent, Box 2 model, Question 1. Side 2: Question 2, speed round, Conclusions, checkpoint.
The Conclusions are worded exactly like the app's conclusion cards (src/lib/a2-lesson.ts, checked by scripts/test-a2-lesson.mjs).
Printed in black and white: letters may be colored, but the sheet never refers to color."""
from pathlib import Path
import argparse
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import HexColor, black

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / 'public/materials/algebra-2/a2-transformations-lesson'
BLUE, BROWN, GREEN, PURPLE, GOLD = (HexColor(h) for h in ('#245ecb', '#b84d13', '#1f8a4c', '#7a3fb0', '#c07a00'))
GRAY = HexColor('#9aa7b4')

# Keep in sync with sections and conclusions in src/lib/a2-lesson.ts (the test compares them; '-' here is '−' in the app)
WIDGETS = [
    {'sec': 'k', 'number': 1, 'name': 'Vertical Translations', 'file': '1-vertical-translations', 'letter': 'k', 'color': GREEN,
     'model': [('g(x)', BROWN), (' = ', black), ('f(x)', BLUE), (' + ', black), ('k', GREEN)],
     'answer': ['Answer: every point moves ______________________'] * 2,
     'conclusions': [
         'g(x) = f(x) + k is a ____________ of f(x).',
         'If k > 0, the graph moves ________. If k < 0, the graph moves ________.',
         'g(x) = f(x) - 4 is a translation ____________.',
         'g(x) = x - 3 is a vertical translation of y = x, ______ units ________.',
         'f(x) = 1 and g(x) = -2: g is a vertical translation ______ units ________.',
         'Let f(x) = -3x + 4. Write g, a translation 2 units up: g(x) = ____________',
         'f(x) = 6 belongs to the ____________ family.']},
    {'sec': 'h', 'number': 2, 'name': 'Horizontal Translations', 'file': '2-horizontal-translations', 'letter': 'h', 'color': PURPLE,
     'model': [('g(x)', BROWN), (' = ', black), ('f(x', BLUE), (' - ', black), ('h', PURPLE), (')', BLUE)],
     'answer': ['Answer: every point moves ______________________'] * 2,
     'conclusions': [
         'g(x) = f(x - h) is a ____________ of f(x).',
         'If h > 0, the graph moves ________. If h < 0, the graph moves ________.',
         'g(x) = f(x + 2) is a translation ____________.',
         'g(x) = |x + 6| is a horizontal translation of y = |x|, ______ units ________.',
         'g(x) = (x - 5)²:  h = ______, and the graph moves ____________.',
         'Let f(x) = 3x + 5. Write g, a translation 2 units left: g(x) = ____________',
         'Let f(x) = -4x + 1. Write g, a translation 5 units right: g(x) = ____________']},
    {'sec': 'r', 'number': 3, 'name': 'Reflections', 'file': '3-reflections', 'letter': 'a', 'color': GOLD,
     'model': [('g(x)', BROWN), (' = ', black), ('a', GOLD), (' · ', black), ('f(x)', BLUE)],
     'answer': ['Answer: every point ______________________________',
                'Answer: ( ____ , ____ ) on f moves to ( ____ , ____ ) on g'],
     'conclusions': [
         'g(x) = -f(x) is a ____________ of f(x).',
         'When g(x) = -f(x), every point (x, y) on f moves to ____________ on g.',
         'The graph of f(x) = x² opens up. The graph of g(x) = -x² opens ________.',
         'Points on the ____________ do not move when a graph is reflected in the x-axis.',
         'Let f(x) = 3(x - 2)². Write g, a reflection in the x-axis: g(x) = ____________',
         'Let f(x) = 2x - 5. Write g, a reflection in the x-axis: g(x) = ____________',
         'g(x) = -|x| belongs to the ____________ family.']},
    {'sec': 's', 'number': 4, 'name': 'Vertical Stretches and Shrinks', 'file': '4-vertical-stretches-shrinks', 'letter': 'a', 'color': GOLD,
     'model': [('g(x)', BROWN), (' = ', black), ('a', GOLD), (' · ', black), ('f(x)', BLUE)],
     'answer': ['Answer: every y-value is ______________________'] * 2,
     'conclusions': [
         'If |a| > 1, the graph is a vertical ________. If 0 < |a| < 1, it is a vertical ________.',
         'g(x) = 3|x| is a vertical ____________ by a factor of ______.',
         'g(x) = (1/4)x² is a vertical ____________ by a factor of ______.',
         'When g(x) = 2 · f(x), every point (x, y) on f moves to ____________ on g.',
         'Let f(x) = 9x + 6. Write g, a vertical shrink by a factor of 1/3: g(x) = ____________',
         'Let f(x) = x - 1. Write g, a vertical stretch by a factor of 2: g(x) = ____________',
         'f(x) = x + 5 belongs to the ____________ family.']},
]


def generate(widget, output):
    output = Path(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    c = canvas.Canvas(str(output), pagesize=letter, invariant=1)
    title = f'{widget["number"]}: {widget["name"]}'
    c.setTitle(f'Transformations Lesson {title} - Data Sheet')
    c.setAuthor('MacIntodd Math')
    c.setSubject(f'Blank two-sided data sheet for Transformations Lesson {title}')
    L, color = widget['letter'], widget['color']

    def text(x, y, s, size=11, font='Helvetica', col=black):
        c.setFillColor(col); c.setFont(font, size); c.drawString(x, y, s); c.setFillColor(black)

    def colored(x, y, parts, size=12, font='Helvetica'):
        for s, col in parts:
            text(x, y, s, size, font, col)
            x += c.stringWidth(s, font, size)
        return x

    def header(side):
        text(40, 752, f'Transformations Lesson {title}  |  Data Sheet, Side {side}', 15, 'Helvetica-Bold')
        text(40, 28, f'MacIntodd Math | A2 Transformations Lesson {title} | Side {side}', 8.5)

    def box(x, y, w, h, label):
        c.setLineWidth(1); c.roundRect(x, y, w, h, 6)
        text(x + 8, y + h - 15, label, 10.5, 'Helvetica-Bold')

    def grid(x, y, size=150, n=10):
        step = size / (2 * n)
        c.setStrokeColor(GRAY); c.setLineWidth(.35)
        for i in range(2 * n + 1):
            c.line(x + i * step, y, x + i * step, y + size); c.line(x, y + i * step, x + size, y + i * step)
        c.setStrokeColor(black); c.setLineWidth(1)
        mx, my = x + size / 2, y + size / 2
        c.line(x - 4, my, x + size + 4, my); c.line(mx, y - 4, mx, y + size + 4)
        c.setFont('Helvetica', 5.5)
        for v in range(-n + 2, n, 2):
            if v:
                c.drawCentredString(mx + v * step, my - 7, str(v)); c.drawRightString(mx - 2, my + v * step - 2, str(v))

    def line(x, y, w):
        c.setLineWidth(.5); c.line(x, y, x + w, y)

    def question(y, n):
        box(40, y - 228, 532, 228, f'Question {n}')
        if widget['sec'] == 'r' and n == 2:
            colored(52, y - 38, [('a', color), (' = -1       New parent:  ', black), ('f(x)', BLUE), (' = __________', black)], 12)
        else:
            colored(52, y - 38, [(L, color), (' = ________', black)], 12)
        colored(52, y - 64, [('"f" notation equation:  ', black), ('g(x)', BROWN), (' = ______________', black)], 11)
        colored(52, y - 90, [('Equation:  ', black), ('g(x)', BROWN), (' = ______________________', black)], 11)
        text(52, y - 116, widget['answer'][n - 1], 10.5)
        text(52, y - 146, 'Label your graph:  g(x) = ______________', 11)
        text(52, y - 172, 'Describe how g is transformed from f:', 11)
        line(52, y - 196, 260); line(52, y - 218, 260)
        text(380, y - 30, 'Graph f and g. Label g.', 9)
        grid(380, y - 218, 168)

    # Side 1
    header(1)
    text(40, 728, 'Name: ________________________   Partner: ________________________   Hour: _____', 11)
    text(40, 706, 'Badge (from the app): ______________________', 11, 'Helvetica-Bold')
    box(40, 500, 532, 190, 'Box 1: Parent')
    colored(52, 648, [('f(x)', BLUE), (' = ', black), ('______________________', black)], 14)
    text(52, 616, 'Graph f with at least 5 points:', 10.5)
    text(52, 600, 'the origin and two points on each side of the y-axis.', 10.5)
    text(52, 576, 'Points:  ______________________________', 10.5)
    grid(395, 512, 165)
    box(40, 420, 532, 70, 'Box 2: Model')
    colored(52, 440, [('Model:  ', black)] + widget['model'], 14, 'Helvetica-Bold')
    text(330, 442, 'Copy the Model line from the app.', 9.5)
    question(406, 1)
    c.showPage()

    # Side 2
    header(2)
    question(738, 2)
    box(40, 440, 532, 58, 'Speed round')
    text(52, 452, 'Points: ________        Best streak: ________', 11.5)
    n = len(widget['conclusions'])
    box(40, 170, 532, 258, f'Conclusions 1-{n}  (the same questions as the app)')
    yy = 388
    for i, p in enumerate(widget['conclusions'], 1):
        text(52, yy, f'{i}. {p}', 10.5); yy -= 30
    box(40, 62, 532, 96, 'Checkpoint')
    text(52, 120, f'Score: ________ / 10        Conclusions right on the first try: ______ / {n}', 10.5)
    text(52, 96, 'Turn in your completion record with this data sheet.', 10.5)
    text(52, 74, 'Partner check: my partner and I compared our graphs and labels.  Initials: ________', 10.5)
    c.save()
    return output


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--out-dir', default=str(OUT_DIR))
    args = parser.parse_args()
    for w in WIDGETS:
        print(generate(w, Path(args.out_dir) / f'{w["file"]}-data-sheet.pdf'))
