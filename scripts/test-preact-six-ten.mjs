// PreACT Practice Lab · Skills 6–10: every generated answer is checked independently.
import assert from 'node:assert/strict'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {preactSixDesmos,preactSixQuestion as Q,correlation,inequalityTex,quadrantOf,preactSixSkills,preactSixInfo} from '../src/lib/preact-six-ten.ts'
const pt=p=>`(${p[0]},${p[1]})`,roman=['I','II','III','IV']
const holds=(f,[x,y])=>{const d=y-(f.m*x+f.b);return f.strict?(f.above?d>0:d<0):(f.above?d>=0:d<=0)}
const parsePt=s=>s.slice(1,-1).split(',').map(Number)
const seen=Array.from({length:5},()=>new Set());let checked=0
assert.equal(preactSixSkills.length,5);assert.equal(preactSixInfo.length,3)
for(let seed=1;seed<=160;seed++)for(let topic=0;topic<5;topic++)for(let version=0;version<16;version++){
 const q=Q(topic,version,seed),answer=q.choices[q.answer],d=q.data;checked++;seen[topic].add(q.variant)
 assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4);assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.solution.length>=2)
 assert.ok(!/\\(ge|le)(?!ft)[a-z]/.test(q.prompt+q.givens.join('')+q.choices.join('')+q.solution.join('')),'inequality symbol runs into letters')
 if(topic===0){
  const {M,E,S,mode}=d;assert.deepEqual([(S[0]+E[0])/2,(S[1]+E[1])/2],M,'M is the midpoint')
  assert.equal(answer,mode<2?pt(S):mode===2?pt(M):pt(E));if(mode===0)assert.equal(S[0],E[0])
  for(const c of q.choices)assert.match(c,/^\(-?\d+,-?\d+\)$/)
 }
 if(topic===1){
  const {a,b,quad,mode}=d;assert.ok(a!==0&&b!==0);assert.equal(quad,quadrantOf([a,b]))
  if(mode===2){const [x,y]=answer.replace(/\\ /g,'').match(/-?\d+/g).map(Number);assert.equal(quadrantOf([x,y]),quad);assert.match(q.prompt,new RegExp(`Quadrant ${roman[quad]}\\?$`))}
  else{assert.equal(answer,`\\mathrm{${roman[quad]}}`);assert.deepEqual(q.choices,roman.map(r=>`\\mathrm{${r}}`))}
  assert.equal(q.figure.kind,'quadrants')
 }
 if(topic===2){
  const {sectors,given,x,answer:value,mode}=d,f=q.figure;assert.equal(f.kind,'diameters')
  assert.equal(sectors[0]+sectors[1]+sectors[2],180);for(let i=0;i<3;i++)assert.equal(sectors[i],sectors[i+3])
  assert.equal(new Set(sectors).size,3);assert.ok(Math.min(...sectors)>=28)
  assert.equal(answer,`${value}^\\circ`);assert.equal(value,sectors[x]);assert.equal(f.labels.filter(Boolean).length,3);assert.equal(f.labels[x],'x')
  const [g1,g2]=given.map(g=>sectors[g]);assert.equal(new Set(given.map(g=>g%3)).size,2,'given angles from different pairs')
  if(mode===2)assert.equal(value,g1);else assert.equal(value,180-g1-g2)
 }
 if(topic===3){
  const f=d.figure
  if(q.choiceFigures){
   assert.equal(q.choiceFigures.length,4);q.choiceFigures.forEach((g,i)=>assert.equal(q.choices[i],inequalityTex(g)))
   assert.deepEqual(q.choiceFigures[q.answer],f)
   if(d.mode===0){const m=q.prompt.match(/a (positive|negative) value of \$p\$ and a (positive|negative) value of \$n\$/),rel=q.prompt.match(/\$y (\\ge|\\le|>|<) px\+n\$/)[1]
    const ok=q.choiceFigures.filter(g=>(g.m>0)===(m[1]==='positive')&&(g.b>0)===(m[2]==='positive')&&g.above===(rel==='\\ge'||rel==='>')&&g.strict===(rel==='>'||rel==='<'));assert.equal(ok.length,1);assert.deepEqual(ok[0],f)}
   if(d.mode===1)assert.equal(q.givens[0],inequalityTex(f))
  }else if(d.mode===2){assert.deepEqual(q.figure,f);assert.equal(answer,inequalityTex(f))}
  else{assert.equal(q.givens[0],inequalityTex(f));const good=q.choices.filter(c=>holds(f,parsePt(c)));assert.equal(good.length,1);assert.equal(good[0],answer)}
 }
 if(topic===4){
  if(q.choiceFigures){
   const rs=q.choiceFigures.map(g=>correlation(g.points));for(const g of q.choiceFigures){assert.ok(g.points.length>=10);for(const [x,y] of g.points)assert.ok(x>=0&&x<=10&&y>=0&&y<=10)}
   const r=rs[q.answer]
   if(q.variant==='negative-one')assert.ok(r<-0.99999);else if(q.variant==='positive-one')assert.ok(r>0.99999)
   else{assert.ok(Math.abs(r)<0.12);rs.forEach((v,i)=>{if(i!==q.answer)assert.ok(Math.abs(v)>0.75,'other plots are clearly linear')})}
   if(q.variant!=='near-zero')rs.forEach((v,i)=>{if(i!==q.answer)assert.ok(Math.abs(v-r)>0.04,'only one perfect plot of that sign')})
  }else{
   const r=correlation(q.figure.points),k=d.kinds[0]
   if(k==='1'||k==='-1')assert.ok(Math.abs(r-Number(k))<1e-9);else if(k==='0')assert.ok(Math.abs(r)<0.12);else{assert.ok(Math.sign(r)===Math.sign(Number(k))&&Math.abs(r)>0.8&&Math.abs(r)<0.95)}
   const values=q.choices.map(c=>Number(c.replace('r\\approx','').replace('r=','')));assert.deepEqual([...values].sort((x,y)=>x-y),values,'number-line order')
  }
 }
 const n=Q(topic,version+1,seed);assert.notEqual(JSON.stringify([n.prompt,n.givens,n.choices,n.figure]),JSON.stringify([q.prompt,q.givens,q.choices,q.figure]),'next version differs')
}
assert.deepEqual(seen.map(s=>s.size),[4,4,3,4,4])
// Spanish page mode translates text nodes one at a time, so every prose piece between $…$ math must translate.
for(let seed=1;seed<=40;seed++)for(let topic=0;topic<5;topic++)for(let version=0;version<8;version++){const q=Q(topic,version,seed)
 for(const line of [q.prompt,...q.solution])line.split('$').forEach((part,i)=>{if(i%2)return;part.split('**').forEach(piece=>{if(!/[a-z]{2}/i.test(piece))return;assert.notEqual(spanishText(piece),piece,`Spanish for "${piece.trim()}" in: ${line}`)})})
 const tip=preactSixDesmos(q);if(topic===0||topic===1||topic===3){assert.ok(tip,'Desmos tip for '+q.variant);for(const t of [tip.before,tip.after])assert.notEqual(spanishText(t),t,`Spanish for Desmos tip "${t}"`)
  // Desmos lines use only numbers from this problem
  if(topic===0)for(const t of tip.type.slice(0,2))assert.ok(q.prompt.includes(t),`${t} is in the prompt`)
  if(topic===3&&q.givens.length)assert.equal(tip.type[0],q.givens[0])}}
for(const t of ['Draw this sketch:','Start','Midpoint','Stop','The jump from the start to the midpoint is the same as the jump from the midpoint to the stop.','Sketch: start, midpoint and stop on one line with equal jumps'])assert.notEqual(spanishText(t),t,'Spanish for '+t)
console.log(`PASS ${checked} PreACT 6–10 questions: midpoint/endpoint, quadrants, diameter angles, inequality graphs (signs, shading, dashed), test points and correlation (perfect, strong, none, curved); 19 modes.`)
