import assert from 'node:assert/strict'
import {day8Question,day8Types} from '../src/lib/act-training-day8.ts'
import {beatDrill,beatKinds,day8SkillSet,spotDrill,coordDrill} from '../src/lib/act-training-day8-lesson.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'
// Independent checks: read the numbers back out of each prompt and recompute the answer.
const nums=s=>(s.replace(/−/g,'-').match(/-?\d+(\.\d+)?/g)??[]).map(Number)
const pair=t=>nums(t.replace(/\\\s/g,' '))
const fracVal=t=>{t=t.replace(/−/g,'-');let m;if((m=t.match(/^(-?)\\frac\{(\d+)\}\{(\d+)\}$/)))return (m[1]?-1:1)*+m[2]/+m[3];if((m=t.match(/^(-?)(\d+)\/(\d+)$/)))return (m[1]?-1:1)*+m[2]/+m[3];return t===''?1:t==='-'?-1:Number(t)}
const es=(t,what)=>{if(/[a-z]{3}/i.test(t))assert.notEqual(spanishText(t),t,'Spanish '+what+': '+t)}
let count=0
for(let seed=1;seed<500;seed+=7)for(let type=0;type<6;type++)for(let version=0;version<8;version++){
 const q=day8Question(type,version,seed);assert.deepEqual(q,day8Question(type,version,seed))
 assert.equal(new Set(q.choices.map(c=>c.math??c.text)).size,4,q.id);assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.solution.length>=1)
 es(q.prompt,'prompt');for(const s of q.solution)if(s.text)es(s.text,'step')
 const P=q.prompt,A=q.choices[q.answer].math,p=nums(P)
 if(type===0){const [x1,y1,x2,y2]=p,n=(x2-x1)**2+(y2-y1)**2,root=Math.sqrt(n);assert.equal(A,Number.isInteger(root)?String(root):`\\sqrt{${n}}`,q.id)}
 if(type===1){const [mx,my,x1,y1]=p,[bx,by]=pair(A);assert.equal(bx,2*mx-x1,q.id);assert.equal(by,2*my-y1,q.id)}
 if(type===2){const [x0,y0]=p;const m0=P.replace(/−/g,'-').match(/y = (\(?-?[\d/]*\)?)x/)[1].replace(/[()]/g,''),M=m0===''?1:m0==='-'?-1:fracVal(m0)
  const mm=A.match(/^y=(.*?)x([+-]\d+)?$/),slope=fracVal(mm[1]),bb=Number(mm[2]??0);assert.ok(Math.abs(slope*M+1)<1e-9,q.id+' '+P+' '+A);assert.ok(Math.abs(slope*x0+bb-y0)<1e-9,q.id+' '+A)}
 if(type===3){const [h,k,R]=p,mm=A.match(/^(?:\(x([+-])(\d+)\)|x)\^\{2\}\+(?:\(y([+-])(\d+)\)|y)\^\{2\}=(\d+)$/);const H=mm[1]?(mm[1]==='-'?1:-1)*+mm[2]:0,K=mm[3]?(mm[3]==='-'?1:-1)*+mm[4]:0;assert.equal(H,h,q.id);assert.equal(K,k,q.id);assert.equal(+mm[5],R*R,q.id)}
 if(type===4){const [h,k,px,py]=p;assert.equal(Number(A)**2,(px-h)**2+(py-k)**2,q.id)}
 if(type===5){if(/rectangle/.test(P)){const [x1,y1,x2,,,y3]=p;assert.equal(Number(A),Math.abs(x2-x1)*Math.abs(y3-y1),q.id)}else{const [x1,y1,x2,,,y3]=p;assert.equal(Number(A),Math.abs(x2-x1)*Math.abs(y3-y1)/2,q.id)}}
 count++
}
let drills=0
for(let seed=1;seed<300;seed++){for(const kind of ['distance','midpoint','endpoint','slope','parallel','perp','center','radius']){const d=coordDrill(kind,seed)
  assert.equal(new Set(d.choices).size,4,d.id);for(const t of [...d.segs.map(g=>g.t),d.ask,d.why,...d.choices])es(t,'drill')
  const p=nums(d.segs.map(g=>g.t).join('')),ans=d.choices[d.answer]
  if(kind==='distance')assert.equal(Number(ans)**2,(p[2]-p[0])**2+(p[3]-p[1])**2,d.id)
  if(kind==='midpoint'){const [x,y]=nums(ans);assert.equal(x,(p[0]+p[2])/2);assert.equal(y,(p[1]+p[3])/2)}
  if(kind==='endpoint'){const [x,y]=nums(ans);assert.equal(x,2*p[2]-p[0]);assert.equal(y,2*p[3]-p[1])}
  if(kind==='slope')assert.ok(Math.abs(fracVal(ans)-(p[3]-p[1])/(p[2]-p[0]))<1e-9,d.id)
  if(kind==='parallel'||kind==='perp'){const m=fracVal(d.segs[1].t);assert.ok(Math.abs(kind==='parallel'?fracVal(ans)-m:fracVal(ans)*m+1)<1e-9,d.id+' '+ans)}
  if(kind==='radius'){assert.equal(Number(ans)**2,p[p.length-1],d.id)}
  drills++}
 for(let n=0;n<3;n++)spotDrill(n,seed);for(let g=0;g<2;g++)for(let k=0;k<beatKinds.length;k++)beatDrill(g,k,seed);assert.equal(day8SkillSet(seed).length,10)}
assert.equal(beatDrill(0,3,1).choices[beatDrill(0,3,1).answer],'15 ft','scouted problem: 15 ft from the basket')
assert.equal(day8Types.length,6)
console.log(`ACT Training Day 8: ${count} generated questions and ${drills} lesson drills checked`)
