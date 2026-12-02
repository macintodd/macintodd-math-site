#!/usr/bin/env python3
"""Generate the blank Transformations Guide (student notes/recording sheet) for /apps/beta/a2-transformations-lesson.
Cover: notation summary and access codes. Section 1 (k): boxes that match the app's steps. Sections 2 (h) and 3 (a) are added when built."""
from pathlib import Path
import argparse
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import HexColor, black

ROOT = Path(__file__).resolve().parents[1]
DEFAULT = ROOT / 'public/materials/algebra-2/a2-transformations-lesson/transformations-guide.pdf'
BLUE, BROWN, GREEN, PURPLE, GOLD = (HexColor(h) for h in ('#245ecb', '#b84d13', '#1f8a4c', '#7a3fb0', '#c07a00'))
GRAY = HexColor('#9aa7b4')
LINE = '_' * 30

def generate(output=DEFAULT):
    output = Path(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    c = canvas.Canvas(str(output), pagesize=letter, invariant=1)
    c.setTitle('Transformations Guide')
    c.setAuthor('MacIntodd Math')
    c.setSubject('Blank student notes and recording sheet for the A2 Transformations Lesson')
    page = {'n': 0}

    def text(x, y, s, size=11, font='Helvetica', color=black):
        c.setFillColor(color); c.setFont(font, size); c.drawString(x, y, s); c.setFillColor(black)

    def colored(x, y, parts, size=12, font='Helvetica'):
        """Draw [(text, color), ...] left to right; returns the end x."""
        for s, color in parts:
            text(x, y, s, size, font, color)
            x += c.stringWidth(s, font, size)
        return x

    def header(title):
        if page['n']:
            c.showPage()
        page['n'] += 1
        text(40, 752, title, 15, 'Helvetica-Bold')
        text(40, 730, 'Name: ________________________   Partner: ________________________   Hour: _____')
        text(40, 28, f'MacIntodd Math | A2 Transformations Lesson | Transformations Guide | Page {page["n"]}', 8.5)

    def box(x, y, w, h, label, color=black):
        c.setStrokeColor(color); c.setLineWidth(1); c.roundRect(x, y, w, h, 6); c.setStrokeColor(black)
        text(x + 8, y + h - 15, label, 10.5, 'Helvetica-Bold', color)

    def grid(x, y, size=150, n=10):
        """Coordinate grid from -n to n with numbers every 2 along the axes."""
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

    def writing_line(x, y, w):
        c.setLineWidth(.5); c.line(x, y, x + w, y)

    # Cover: notation summary
    header('Transformations Guide')
    text(40, 700, 'Your notes for the A2 Transformations Lesson. Fill in each part as the app tells you.', 11)
    x = colored(40, 668, [('The model:   ', black), ('g(x)', BROWN), (' = ', black), ('a', GOLD), (' · ', black), ('f', BLUE), ('(x - ', black), ('h', PURPLE), (')', black), (' + ', black), ('k', GREEN)], 18, 'Helvetica-Bold')
    text(40, 646, 'Color key:', 10.5, 'Helvetica-Bold')
    colored(104, 646, [('f and the parent rule = blue     ', BLUE), ('g = brown-red     ', BROWN), ('k = green     ', GREEN), ('h = purple     ', PURPLE), ('a = gold', GOLD)], 10.5)
    rows = [('k', GREEN, 'Vertical translation', 'g(x) = f(x) + k', ['What does k do?', 'If k is positive, the graph moves', 'If k is negative, the graph moves', 'Example: g(x) = f(x) - 6 is']),
            ('h', PURPLE, 'Horizontal translation', 'g(x) = f(x - h)', ['What does h do?', 'If h is positive, the graph moves', 'If h is negative, the graph moves', 'Example: g(x) = f(x + 4) has h =         and moves']),
            ('a', GOLD, 'Reflection, stretch, shrink', 'g(x) = a · f(x)', ['If a = -1, the graph', 'If |a| > 1, the graph is a vertical', 'If 0 < |a| < 1, the graph is a vertical', 'Each y-value is'])]
    y = 612
    for letter_, color, name, model, prompts in rows:
        box(40, y - 150, 532, 150, f'{letter_}:  {name}', color)
        text(330, y - 15, model, 11, 'Helvetica-Bold', color)
        yy = y - 40
        for p in prompts:
            text(56, yy, p, 10.5)
            writing_line(56 + c.stringWidth(p, 'Helvetica', 10.5) + 6, yy - 2, 470 - c.stringWidth(p, 'Helvetica', 10.5))
            yy -= 27
        y -= 166
    text(40, 92, 'Access codes (from each checkpoint record):', 11, 'Helvetica-Bold')
    text(56, 70, 'Section 2, Horizontal Translations:  H - ______________', 10.5)
    text(56, 50, 'Section 3, Reflections, Stretches and Shrinks:  A - ______________', 10.5)

    # Section 1 (k), page 1: parent, model, question 1
    header('Section 1: Vertical Translations (k)')
    box(40, 520, 532, 190, 'Box 1: Parent', BLUE)
    colored(52, 668, [('f(x)', BLUE), (' = ', black), ('______________________', BLUE)], 14)
    text(52, 636, 'Graph f with at least 5 points:', 10.5)
    text(52, 620, 'the origin and two points on each side of the y-axis.', 10.5)
    text(52, 596, 'Points:  ______________________________', 10.5)
    grid(395, 532, 165)
    box(40, 422, 262, 86, 'Box 2: Model', black)
    colored(52, 462, [('g(x)', BROWN), (' = ', black), ('____________________', black)], 13)
    text(52, 438, 'Color it: f blue, g brown-red, k green.', 9.5)
    box(310, 422, 262, 86, 'Your badge (speed round)', black)
    text(322, 466, 'Color: __________   Icon: __________', 10.5)
    text(322, 440, 'Points: ________   Best streak: ________', 10.5)

    def question(y, n):
        box(40, y - 220, 532, 220, f'Question {n}', BROWN)
        colored(52, y - 38, [('k', GREEN), (' = ________', black)], 12)
        colored(52, y - 64, [('Your values:  ', black), ('g(x)', BROWN), (' = ______________________', black)], 11.5)
        colored(52, y - 90, [('Equation:  ', black), ('g(x)', BROWN), (' = ______________________', black)], 11.5)
        text(52, y - 116, 'Answer: every point moves ______________________', 11)
        text(52, y - 146, 'Label your graph:  g(x) = ______________', 11)
        text(52, y - 170, 'Describe how g is transformed from f:', 11)
        writing_line(52, y - 192, 250); writing_line(52, y - 212, 250)
        text(326, y - 30, 'Move each parent point, then draw g.', 9)
        grid(380, y - 210, 160)
    question(408, 1)

    # Section 1 (k), page 2: question 2, conclusions, summary, checkpoint
    header('Section 1: Vertical Translations (k), continued')
    question(712, 2)
    box(40, 250, 532, 220, 'Conclusions and notation practice', GREEN)
    prompts = ['g(x) = f(x) + k is a ________________________________ of f(x).',
               'If k > 0, the graph moves ______________________. If k < 0, the graph moves ______________________.',
               'g(x) = f(x) - 6 is a translation ______________________________.',
               'g(x) = x - 5 is a vertical translation of y = x, ________ units ____________.',
               'f(x) = 1 and g(x) = -3: g is a vertical translation ________ units ____________.',
               'Let f(x) = -2x + 5. Write g, a translation 3 units up:   g(x) = ______________________',
               'f(x) = 8 belongs to the ______________________ family.']
    yy = 430
    for p in prompts:
        text(52, yy, p, 10.5); yy -= 25
    box(40, 90, 532, 140, 'Section 1 checkpoint', black)
    text(52, 196, 'Section 1 score: ________ / 10     Question sets to pass: ________     Conclusions first try: ______ / 6', 10.5)
    text(52, 168, 'Turn in your completion record with this guide.', 10.5)
    text(52, 140, 'Section 2 access code (from your record):   H - ____________', 12, 'Helvetica-Bold')
    text(52, 112, 'Partner check: my partner and I compared our graphs and labels.  Initials: ________', 10.5)
    c.save()
    return output

BLACK = black
if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--output', default=str(DEFAULT))
    print(generate(parser.parse_args().output))
