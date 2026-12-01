#!/usr/bin/env python3
"""Generate the blank worksheet that goes with /apps/beta/a2-transformation-explorer (teacher-requested, no answers)."""
from pathlib import Path
import argparse
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter

ROOT = Path(__file__).resolve().parents[1]
DEFAULT = ROOT / 'public/materials/algebra-2/a2-transformation-explorer/worksheet.pdf'
URL = 'macintodd.net/apps/beta/a2-transformation-explorer'
BLANK = '_' * 34

def generate(output=DEFAULT):
    output = Path(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    c = canvas.Canvas(str(output), pagesize=letter, invariant=1)
    c.setTitle('7. Transformation Explorer Worksheet')
    c.setAuthor('MacIntodd Math')
    c.setSubject('Blank worksheet for the A2 Transformation Sequence Transformation Explorer')
    state = {'y': 0, 'page': 0}

    def text(x, y, s, size=11, font='Helvetica'):
        c.setFont(font, size)
        c.drawString(x, y, s)

    def wrap(s, x, width, size=11, font='Helvetica', leading=15):
        c.setFont(font, size)
        line = ''
        for word in s.split():
            nxt = (line + ' ' + word).strip()
            if line and c.stringWidth(nxt, font, size) > width:
                text(x, state['y'], line, size, font)
                state['y'] -= leading
                line = word
            else:
                line = nxt
        if line:
            text(x, state['y'], line, size, font)
            state['y'] -= leading

    def page():
        if state['page']:
            c.showPage()
        state['page'] += 1
        text(40, 752, '7. Transformation Explorer  -  Worksheet', 15, 'Helvetica-Bold')
        text(40, 728, 'Name: ________________________________   Hour: ______   Date: ______________')
        text(40, 32, f'MacIntodd Math | A2 Transformation Sequence | Page {state["page"]} of 2', 9)
        state['y'] = 698

    def heading(s):
        state['y'] -= 14
        c.setLineWidth(.8)
        c.line(40, state['y'] + 16, 572, state['y'] + 16)
        text(40, state['y'], s, 13, 'Helvetica-Bold')
        state['y'] -= 18

    def step(s):
        wrap(s, 52, 510, size=10.5, leading=14)

    def blank(prompt, lines=0):
        state['y'] -= 6
        wrap(prompt, 52, 510, size=11, font='Helvetica', leading=15)
        for _ in range(lines):
            state['y'] -= 8
            c.setLineWidth(.5)
            c.line(64, state['y'], 560, state['y'])
            state['y'] -= 14

    page()
    wrap(f'Open {URL} on your iPad. Enter your first name, last name and class hour, then tap Start Exploring. '
         'On each part below, choose only the variable named, answer the questions in the app\'s Questions panel, '
         'then fill in this worksheet. Tap New questions for another round whenever you want more practice.', 40, 530, size=10.5, leading=14)
    wrap('Tip: tap a point where a graph crosses grid lines. The matching point appears on the other graph and follows the slider.', 40, 530, size=10.5, leading=14, font='Helvetica-Oblique')

    heading('Part 1:  k     g(x) = f(x) + k')
    step('1. Tap Change variables and choose only k. Use the Quadratic function. Tap Explore.')
    step('2. In the Questions panel, move the k slider to the value each question asks for, then answer it.')
    blank('What does k do?', 2)
    blank(f'If k is positive, then the graph will {BLANK}.')
    blank(f'If k is negative, then the graph will {BLANK}.')
    blank('In g(x) = f(x) + 5, the point (2, 4) on f moves to (______, ______) on g.')

    heading('Part 2:  h     g(x) = f(x - h)')
    step('1. Tap Change variables and choose only h. Try the Quadratic and Absolute value functions.')
    step('2. Answer the questions in the Questions panel. Watch the sign inside the parentheses.')
    blank('What does h do?', 2)
    blank(f'If h is positive, then the graph will {BLANK}.')
    blank(f'If h is negative, then the graph will {BLANK}.')
    blank('g(x) = f(x - 3) moves the graph ____________ 3 units, and g(x) = f(x + 3) moves it ____________ 3 units.')

    page()
    heading('Part 3:  a     g(x) = a f(x)')
    step('1. Tap Change variables and choose only a. Try the Linear, Square root and Quadratic functions.')
    step('2. Reflection: set a = 1, then a = -1, as the questions direct. Tap points on f to compare.')
    blank(f'When a = -1, every y-value {BLANK},')
    blank(f'so the graph reflects over the {BLANK}.')
    step('3. Vertical stretch: answer the three point questions. Tap New questions for another round until you see the pattern.')
    blank('When a = 2, the point (2, 4) on f moves to (______, ______) on g.')
    blank(f'The y-value of a point on g is {BLANK} the y-value on f.')
    blank(f'If a is greater than 1, then the graph will {BLANK}.')
    blank(f'If a is between 0 and 1, then the graph will {BLANK}.')

    heading('Part 4:  b     g(x) = f(bx), with b = 1 or b = -1')
    step('1. Tap Change variables and choose only b. Use the Square root or Cubic function so the flip is easy to see.')
    step('2. Answer the questions in the Questions panel.')
    blank(f'When b = -1, every x-value {BLANK},')
    blank(f'so the graph reflects over the {BLANK}.')
    blank('With b = -1, the point (4, 2) on f(x) = square root of x moves to (______, ______) on g.')
    blank('Why do |x| and x squared look the same after b = -1?', 2)

    heading('Finish')
    wrap('Tap Get my report, answer both reflection questions, and save your completion record. Turn in this worksheet with the record.', 40, 530, size=10.5, leading=14)
    c.save()
    return output

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--output', default=str(DEFAULT))
    print(generate(parser.parse_args().output))
