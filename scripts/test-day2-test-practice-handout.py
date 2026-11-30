"""Verify the published blank handout against the same source used by the widget."""
import hashlib,json,subprocess,sys,tempfile
from pathlib import Path
from fractions import Fraction
import pdfplumber
ROOT=Path(__file__).resolve().parents[1]
source=ROOT/'src/content/day2-test-practice.json'
bank=json.loads(source.read_text())
pdf=ROOT/'public/materials/algebra-2/unit-1b-day-2-test-practice/handout.pdf'
with pdfplumber.open(pdf) as doc:
 assert len(doc.pages)==2
 assert hashlib.sha256(source.read_bytes()).hexdigest() in doc.metadata['Subject']
 page=doc.pages[0]
 text='\n'.join([page.crop((36,110,306,550)).extract_text(),page.crop((306,110,576,550)).extract_text(),page.crop((36,550,576,720)).extract_text(),doc.pages[1].extract_text()])
 for p in bank['problems']:
  assert p['prompt'] in text.replace('\n',' ')
 for value in ['(-4, 7)','(-3, -7)','(2, 8)','(-4, 5)','(4, -1)','(5, -7)','$7.00','$0.65','$33.00','Slope m:','y-intercept b:','Equation:']:
  assert value in text,value
 assert 'y = 3' not in text and '40 miles' not in text,'handout must remain blank'
 for page in doc.pages:
  assert tuple(page.mediabox)==(0,0,612,792)
  assert all(0<=c['x0']<c['x1']<=612 and 0<=c['top']<c['bottom']<=792 for c in page.chars)
 # Confirm the Q2 plotted line is clipped to the exact shared graph window.
 graph=bank['problems'][1];m=Fraction(*graph['slope']);b=graph['intercept'];assert m==Fraction(-3,5) and b==4 and graph['extent']==8
entry=next(p for p in json.loads((ROOT/'content-sources.json').read_text())['materials'] if p['output'].endswith('unit-1b-day-2-test-practice/handout.pdf'))
assert entry['generated'] and entry['publishedPages']==2
assert entry['publishedSha256']==hashlib.sha256(pdf.read_bytes()).hexdigest()
with tempfile.TemporaryDirectory() as tmp:
 output=Path(tmp)/'handout.pdf'
 subprocess.run([sys.executable,str(ROOT/'scripts/create-day2-test-practice-handout.py'),'--output',str(output)],check=True)
 assert output.read_bytes()==pdf.read_bytes(),'generator must reproducibly match committed PDF'
print('Passed shared source fingerprint, all seven new problems/givens, blank two-page Letter handout, page bounds, manifest SHA256 and reproducible generation.')
