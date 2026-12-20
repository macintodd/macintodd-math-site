import assert from 'node:assert/strict'
import {day5Question,day5Types} from '../src/lib/act-training-day5.ts'
import {beatDrill,beatKinds,day5SkillSet,spotDrill,makeModel,modelDrill,valueAt,ctxs} from '../src/lib/act-training-day5-lesson.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'
// Independent checks: read the numbers back out of each prompt and recompute the answer.
const nums=s=>(s.replace(/(\d),(\d{3})/g,'$1$2').match(/\d+(\.\d+)?/g)??[]).map(Number)
const val=t=>Number(String(t).replace(/\{,\}/g,'').replace(/,/g,'').replace(/[^\d.]/g,''))
const es=(t,what)=>{if(/[a-z]{3}/i.test(t))assert.notEqual(spanishText(t),t,'Spanish '+what+': '+t)}
let count=0
for(let seed=1;seed<500;seed+=7)for(let type=0;type<6;type++)for(let version=0;version<8;version++){
 const q=day5Question(type,version,seed);assert.deepEqual(q,day5Question(type,version,seed))
 assert.equal(new Set(q.choices.map(c=>c.math??c.text)).size,4,q.id);assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.solution.length>=1)
 es(q.prompt,'prompt');for(const c of q.choices)if(c.text)es(c.text,'choice');for(const s of q.solution)if(s.text)es(s.text,'step')
 const P=q.prompt,c=q.choices[q.answer],A=c.math??c.text,p=nums(P)
 if(type===0){const ys=P.match(/y = ([\d, ]+)\./)[1].split(', ').map(Number),f=x=>{let m
   if((m=A.match(/^y=(\d+)\+(\d+)x$/)))return +m[1]+ +m[2]*x;if((m=A.match(/^y=(\d+)\((\d+)\)\^\{x\}$/)))return +m[1]*(+m[2])**x;if((m=A.match(/^y=(\d+)x\^\{2\}\+(\d+)$/)))return +m[1]*x*x+ +m[2];if((m=A.match(/^y=(\d+)x\+(\d+)$/)))return +m[1]*x+ +m[2];throw Error(A)}
  ys.forEach((y,x)=>assert.equal(f(x),y,q.id+' '+P+' '+A))}
 if(type===1){const F=Number(P.match(/\((\d\.\d\d)\)/)[1]),r=Math.round(Math.abs(F-1)*100);assert.equal(A,F>1?`It increases by ${r}% each year.`:`It decreases by ${r}% each year.`,q.id)}
 if(type===2){const r=p[1],grow=/grows/.test(P),F=Math.round((grow?1+r/100:1-r/100)*100)/100;assert.match(A,new RegExp(`\\(${String(F).replace('.','\\.')}\\)\\^\\{t\\}$`),q.id+' '+P+' '+A);assert.equal(val(A.split('(')[0]),p[0],q.id)}
 if(type===3){const [a0,per,tt]=p,k=tt/per;assert.equal(val(A),/half/.test(P)?a0/2**k:a0*2**k,q.id+' '+P)}
 if(type===4){const bq=p[1],c0=p[2],tv=bq/32;assert.equal(Number(A),/seconds after the shot/.test(P)?tv:-16*tv*tv+bq*tv+c0,q.id+' '+P)}
 if(type===5){const [S,dd,s0]=p,w=Number(A);assert.ok(s0*2**w>S+dd*w,q.id);assert.ok(s0*2**(w-1)<=S+dd*(w-1),q.id)}
 count++
}
// Type 0: exactly one choice fits the table.
for(let seed=1;seed<200;seed+=3)for(let version=0;version<8;version++){const q=day5Question(0,version,seed),ys=q.prompt.match(/y = ([\d, ]+)\./)[1].split(', ').map(Number)
 const fits=q.choices.filter(o=>{const A=o.math;let m,f
  if((m=A.match(/^y=(\d+)\+(\d+)x$/)))f=x=>+m[1]+ +m[2]*x;else if((m=A.match(/^y=(\d+)\((\d+)\)\^\{x\}$/)))f=x=>+m[1]*(+m[2])**x;else if((m=A.match(/^y=(\d+)x\^\{2\}\+(\d+)$/)))f=x=>+m[1]*x*x+ +m[2];else if((m=A.match(/^y=(\d+)x\+(\d+)$/)))f=x=>+m[1]*x+ +m[2];else throw Error(A)
  return ys.every((y,x)=>f(x)===y)});assert.equal(fits.length,1,q.id+' '+q.prompt)}
let drills=0
for(let seed=1;seed<300;seed++){for(const kind of ['story','table','start','change','expr','value']){const M=makeModel(seed),n=2+seed%3,d=modelDrill(kind,M,seed,n)
  assert.equal(new Set(d.choices).size,4,d.id);for(const t of [...d.segs.map(g=>g.t),d.ask,d.why,...d.choices])es(t,'drill')
  const ans=d.choices[d.answer]
  if(kind==='story')assert.match(ans,M.c.kind==='exp'?/^Exponential/:/^Linear/)
  if(kind==='start')assert.equal(val(ans),M.a)
  if(kind==='value')assert.ok(Math.abs(val(ans)-valueAt(M,n))<0.006,d.id+' '+ans)
  if(kind==='change')assert.equal(ans,M.c.kind==='exp'?`× ${M.bb}`:`+ ${M.c.money?'$':''}${M.bb}`)
  drills++}
 for(let n=0;n<3;n++)spotDrill(n,seed);for(let g=0;g<2;g++)for(let k=0;k<beatKinds.length;k++)beatDrill(g,k,seed);assert.equal(day5SkillSet(seed).length,10)}
assert.equal(beatDrill(0,4,1).choices[beatDrill(0,4,1).answer],'3,200','scouted problem: 3,200 views on day 6')
assert.equal(day5Types.length,6);assert.ok(ctxs.length>=5)
console.log(`ACT Training Day 5: ${count} generated questions and ${drills} lesson drills checked`)
