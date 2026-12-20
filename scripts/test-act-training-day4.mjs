import assert from 'node:assert/strict'
import {day4Question,day4Types} from '../src/lib/act-training-day4.ts'
import {beatDrill,beatKinds,day4SkillSet,spotDrill,makeRatio,ratioDrill,ctxs} from '../src/lib/act-training-day4-lesson.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'
// Independent checks: read the numbers back out of each prompt and recompute the answer.
const nums=s=>(s.replace(/(\d),(\d{3})/g,'$1$2').match(/\d+(\.\d+)?/g)??[]).map(Number)
const val=t=>Number(String(t).replace(/\{,\}/g,'').replace(/[^\d.]/g,''))
const close=(x,y,msg)=>assert.ok(Math.abs(x-y)<0.006,msg)
const es=(t,what)=>{if(/[a-z]{3}/i.test(t))assert.notEqual(spanishText(t),t,'Spanish '+what+': '+t)}
let count=0
for(let seed=1;seed<500;seed+=7)for(let type=0;type<6;type++)for(let version=0;version<8;version++){
 const q=day4Question(type,version,seed);assert.deepEqual(q,day4Question(type,version,seed))
 assert.equal(new Set(q.choices.map(c=>c.math??c.text)).size,4,q.id);assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.solution.length>=1)
 es(q.prompt,'prompt');for(const c of q.choices)if(c.text)es(c.text,'choice');for(const s of q.solution)if(s.text)es(s.text,'step')
 const P=q.prompt,c=q.choices[q.answer],A=c.math??c.text,p=nums(P)
 if(type===0){const [n1,c1,n2,c2]=p,u1=c1/n1,u2=c2/n2,best=u1<u2?'A':'B';assert.notEqual(u1,u2);assert.match(A,new RegExp(`^Store ${best}, \\$${Math.min(u1,u2).toFixed(2).replace('.','\\.')} per`),q.id+' '+P+' '+A)}
 if(type===1){const [x1,y1,x2]=p;close(val(A),x1*x2/y1,q.id+' '+P+' '+A)}
 if(type===2){const [T,a,b]=p,k=T/(a+b);assert.ok(Number.isInteger(k));assert.notEqual(a%2+b%2,0,'simplified '+P);close(val(A),/How many more/.test(P)?Math.abs(a-b)*k:b*k,q.id+' '+P)}
 if(type===3){if(/banner/.test(P))assert.equal(val(A),p[0]*36,q.id)
  else if(/cooler/.test(P))assert.equal(val(A),Math.floor(p[0]*128/p[2]),q.id+' '+P+' '+A)
  else if(/faucet/.test(P))close(val(A),p[0]*24*p[2]/16,q.id+' '+P+' '+A)
  else close(val(A),p[0]*3600/5280,q.id+' '+P+' '+A)}
 if(type===4){if(/model/.test(P))close(val(A),p[1]*p[2]/12,q.id+' '+P+' '+A);else close(val(A),p[1]/p[0]*p[2],q.id+' '+P+' '+A)}
 if(type===5){const [d1,t1,x]=p,r=d1/t1;close(val(A),/how many/.test(P)?x/r:r*x,q.id+' '+P+' '+A)
  if(/cyclist/.test(P))assert.ok(r<=20,'cyclist speed '+P)}
 count++
}
let drills=0
for(let seed=1;seed<300;seed++){for(const kind of ['order','unit','scaleA','scaleB','factor','total','proportion']){const R=makeRatio(seed),d=ratioDrill(kind,R,seed)
  assert.equal(new Set(d.choices).size,4,d.id);for(const t of [...d.segs.map(g=>g.t),d.ask,d.why,...d.choices])es(t,'drill')
  const ans=d.choices[d.answer]
  if(kind==='order')assert.equal(ans,`${R.a} : ${R.bb}`);if(kind==='scaleA')assert.equal(Number(ans),R.a*R.k);if(kind==='scaleB'||kind==='total')assert.equal(Number(ans),R.bb*R.k)
  if(kind==='factor')assert.equal(ans,`× ${R.k}`);if(kind==='unit'){const [n,dd]=ans.split('/').map(Number);close(n/(dd??1),R.a/R.bb,d.id)}
  drills++}
 for(let n=0;n<3;n++)spotDrill(n,seed);for(let g=0;g<2;g++)for(let k=0;k<beatKinds.length;k++)beatDrill(g,k,seed);assert.equal(day4SkillSet(seed).length,10)}
assert.equal(beatDrill(0,3,1).choices[beatDrill(0,3,1).answer],'30','scouted problem: 30 scoops')
assert.equal(day4Types.length,6);assert.ok(ctxs.length>=5)
console.log(`ACT Training Day 4: ${count} generated questions and ${drills} lesson drills checked`)
