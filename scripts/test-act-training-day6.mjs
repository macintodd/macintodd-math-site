import assert from 'node:assert/strict'
import {day6Question,day6Types} from '../src/lib/act-training-day6.ts'
import {beatDrill,beatKinds,day6SkillSet,spotDrill,statDrill,mean,median,ctxs} from '../src/lib/act-training-day6-lesson.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'
// Independent checks: read the numbers back out of each prompt and recompute the answer.
const nums=s=>(s.match(/\d+(\.\d+)?/g)??[]).map(Number)
const fracVal=t=>{const m=t.match(/^\\frac\{(\d+)\}\{(\d+)\}$/);return m?+m[1]/+m[2]:Number(t)}
const close=(x,y,msg)=>assert.ok(Math.abs(x-y)<0.051,msg)
const es=(t,what)=>{if(/[a-z]{3}/i.test(t))assert.notEqual(spanishText(t),t,'Spanish '+what+': '+t)}
let count=0
for(let seed=1;seed<500;seed+=7)for(let type=0;type<6;type++)for(let version=0;version<8;version++){
 const q=day6Question(type,version,seed);assert.deepEqual(q,day6Question(type,version,seed))
 assert.equal(new Set(q.choices.map(c=>c.math??c.text)).size,4,q.id);assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.solution.length>=1)
 es(q.prompt,'prompt');for(const s of q.solution)if(s.text)es(s.text,'step')
 const P=q.prompt,A=q.choices[q.answer].math,p=nums(P)
 if(type===0){const k=p[0],xs=p.slice(1,1+k),goal=p[p.length-1];assert.equal(Number(A),goal*(k+1)-xs.reduce((a,v)=>a+v,0),q.id);assert.ok(Number(A)<=100,q.id)}
 if(type===1){const N=p[0],cnt=[p[2],p[4],p[6],p[8],p[10]];assert.equal(cnt.reduce((a,v)=>a+v,0),N);const data=cnt.flatMap((c,i)=>Array(c).fill(i));assert.equal(Number(A),median(data),q.id+' '+P)}
 if(type===2){const [n,M,X,Y]=p;close(Number(A),(M*n-X+Y)/n,q.id)}
 if(type===3){const [a,b,c,d]=p,tot=a+b+c+d,v=fracVal(A);if(/If one of the/.test(P))close(v,c/(c+d),q.id);else if(/who (prefers|rides)/.test(P))close(v,b/(b+d),q.id+' '+P);else close(v,d/tot,q.id)}
 if(type===4){const [nA,mA,nB,mB]=[p[0],p[1],p[2],p[3]];close(Number(A),(nA*mA+nB*mB)/(nA+nB),q.id+' '+P)}
 if(type===5){const [a0,b0]=p;assert.equal(A,`${Math.round(Math.abs(b0-a0)/a0*100)}\\%`,q.id)}
 count++
}
let drills=0
for(let seed=1;seed<300;seed++){for(const kind of ['mean','median','range','total','missing','outlier','table']){const d=statDrill(kind,seed)
  assert.equal(new Set(d.choices).size,4,d.id);for(const t of [...d.segs.map(g=>g.t),d.ask,d.why,...d.choices])es(t,'drill')
  const segText=d.segs.map(g=>g.t).join(''),ans=d.choices[d.answer]
  if(kind==='mean'||kind==='median'||kind==='range'){const xs=nums(segText.match(/(?:scored|played|are|were|grabbed) ([\d, and]+)/)[1]);const want=kind==='mean'?mean(xs):kind==='median'?median(xs):Math.max(...xs)-Math.min(...xs);close(Number(ans),want,d.id+' '+segText)}
  if(kind==='missing'){const xs=nums(segText.match(/(?:scored|played|are|were|grabbed) ([\d, and]+)/)[1]),goal=nums(segText.match(/average (\d+)/)[1])[0];assert.equal(Number(ans),goal*(xs.length+1)-xs.reduce((a,v)=>a+v,0),d.id)}
  if(kind==='outlier')assert.match(ans,/^The mean/)
  drills++}
 for(let n=0;n<3;n++)spotDrill(n,seed);for(let g=0;g<2;g++)for(let k=0;k<beatKinds.length;k++)beatDrill(g,k,seed);assert.equal(day6SkillSet(seed).length,10)}
assert.equal(beatDrill(0,3,1).choices[beatDrill(0,3,1).answer],'20','scouted problem: 20 points in game 6')
assert.equal(day6Types.length,6);assert.ok(ctxs.length>=5)
console.log(`ACT Training Day 6: ${count} generated questions and ${drills} lesson drills checked`)
