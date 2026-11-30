#!/usr/bin/env python3
"""Generate only the teacher-requested new blank practice handout, never the original tests."""
from pathlib import Path
import argparse,hashlib,json,shutil
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/'src/content/day2-test-practice.json'
DEFAULT=ROOT/'public/materials/algebra-2/unit-1b-day-2-test-practice/handout.pdf'

def generate(output=DEFAULT):
 data=json.loads(DATA.read_text());p={q['number']:q for q in data['problems']}
 output=Path(output);output.parent.mkdir(parents=True,exist_ok=True)
 c=canvas.Canvas(str(output),pagesize=letter,invariant=1)
 c.setTitle(data['title']+' - Form '+data['formId'])
 c.setAuthor('MacIntodd Math')
 c.setSubject('Blank matching handout; source SHA256 '+hashlib.sha256(DATA.read_bytes()).hexdigest())
 def text(x,y,s,size=10,font='Helvetica'):
  c.setFont(font,size);c.setFillColorRGB(0,0,0);c.drawString(x,y,s)
 def wrap(s,x,y,width,size=10,leading=14,bold=False):
  font='Helvetica-Bold' if bold else 'Helvetica';c.setFont(font,size);line=''
  for word in s.split():
   nxt=(line+' '+word).strip()
   if line and c.stringWidth(nxt,font,size)>width:text(x,y,line,size,font);y-=leading;line=word
   else:line=nxt
  if line:text(x,y,line,size,font)
  return y-leading
 def fraction(x,y,n,d,size=12):
  if d==1:text(x,y,str(n),size,'Helvetica-Oblique');return c.stringWidth(str(n),'Helvetica-Oblique',size)
  neg=n<0;n=abs(n);left=x
  if neg:text(x,y,'-',size);x+=7
  width=max(c.stringWidth(str(n),'Helvetica',size-1),c.stringWidth(str(d),'Helvetica',size-1))+6
  c.setFont('Helvetica',size-1);c.drawCentredString(x+width/2,y+7,str(n));c.drawCentredString(x+width/2,y-8,str(d));c.setLineWidth(.7);c.line(x,y+3,x+width,y+3)
  return x+width-left
 def header(page):
  text(36,758,data['title']+' - Form '+data['formId'],14,'Helvetica-Bold')
  text(36,732,'Name: ____________________________________   Hour: ______   Date: ______________',10)
  text(36,38,f'MacIntodd Math | Form {data["formId"]} | Page {page} of 2',9)
 def prompt(num,x,y,width):return wrap(f'{num}. '+p[num]['prompt'],x,y,width,size=10.5,leading=14,bold=True)
 def point(t):return f'({t[0]}, {t[1]})'
 def graph(x,y,size,q):
  extent=q['extent'];step=size/(2*extent);sx=lambda v:x+(v+extent)*step;sy=lambda v:y+(v+extent)*step
  c.setStrokeColorRGB(.78,.81,.84);c.setLineWidth(.35)
  for n in range(-extent,extent+1):c.line(sx(n),y,sx(n),y+size);c.line(x,sy(n),x+size,sy(n))
  c.setStrokeColorRGB(0,0,0);c.setLineWidth(.9);c.line(x-4,sy(0),x+size+5,sy(0));c.line(sx(0),y-4,sx(0),y+size+5)
  for n in range(-extent,extent+1,2):
   if n:
    c.setFont('Helvetica',6.8);c.drawCentredString(sx(n),sy(0)-10,str(n));c.drawRightString(sx(0)-4,sy(n)-2,str(n))
  text(x+size+6,sy(0)-3,'x',8,'Helvetica-Oblique');text(sx(0)+4,y+size+5,'y',8,'Helvetica-Oblique')
  # Clip the exact line to the plotted square; draw no teaching annotations/answers.
  path=c.beginPath();path.rect(x,y,size,size);c.saveState();c.clipPath(path,stroke=0)
  m=q['slope'][0]/q['slope'][1];b=q['intercept'];c.setStrokeColorRGB(0,0,0);c.setLineWidth(1.5);c.line(sx(-extent),sy(-extent*m+b),sx(extent),sy(extent*m+b));c.restoreState()
 header(1)
 wrap(data['directions'],36,708,540,size=9.5,leading=13)
 c.setStrokeColorRGB(0,0,0);c.setLineWidth(.7)
 c.rect(36,75,540,600);c.line(306,195,306,675);c.line(36,550,306,550);c.line(36,415,576,415);c.line(36,195,576,195)
 y=prompt(1,46,656,249);text(46,y-15,'m =',12,'Helvetica-Oblique');w=fraction(73,y-15,*p[1]['slope']);text(73+w+24,y-15,f'b = {p[1]["intercept"]}',12,'Helvetica-Oblique')
 y=prompt(2,316,656,249);graph(360,457,165,p[2]);text(316,440,'Slope m: __________   y-intercept b: __________',9);text(316,422,'Equation: ___________________________________',9)
 y=prompt(3,46,531,249);prefix=point(p[3]['point'])+'   with slope m = ';text(46,y-5,prefix,12,'Helvetica-Oblique');fraction(46+c.stringWidth(prefix,'Helvetica-Oblique',12),y-5,*p[3]['slope'])
 for num,x in [(4,46),(5,316)]:
  y=prompt(num,x,396,249);text(x,y-4,point(p[num]['points'][0])+' and '+point(p[num]['points'][1]),12,'Helvetica-Oblique')
 y=prompt(6,46,176,510);text(46,y-4,point(p[6]['point']),12,'Helvetica-Oblique')
 c.showPage();header(2)
 text(36,703,'Writing a linear function from a situation',13,'Helvetica-Bold')
 wrap('Show your work. Write a complete function and include units in your final answer.',36,681,540,10,14)
 c.setStrokeColorRGB(0,0,0);c.setLineWidth(.7);c.rect(36,145,540,505);c.line(36,592,576,592);c.line(36,370,576,370)
 prompt(7,46,630,518)
 wrap('a. '+p[7]['partA'],46,571,515,11,16)
 wrap('b. '+p[7]['partB'],46,349,515,11,16)
 c.save()
 return output
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--output',type=Path,default=DEFAULT);parser.add_argument('--export',type=Path)
 args=parser.parse_args();result=generate(args.output)
 if args.export:args.export.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(result,args.export)
 print(result)
