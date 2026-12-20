import assert from 'node:assert/strict'
import {day7Question,day7Types} from '../src/lib/act-training-day7.ts'
import {beatDrill,beatKinds,day7SkillSet,spotDrill,geoDrill} from '../src/lib/act-training-day7-lesson.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'
// Independent checks: read the numbers back out of each prompt and recompute the answer.
const nums=s=>(s.match(/\d+(\.\d+)?/g)??[]).map(Number)
const piVal=t=>{t=t.replace('^\\circ','');let m;if((m=t.match(/^(\d*)\\pi$/)))return [0,m[1]===''?1:+m[1]];if((m=t.match(/^(\d+)\+(\d*)\\pi$/)))return [+m[1],m[2]===''?1:+m[2]];if((m=t.match(/^(\d+)\+\\frac\{(\d+)\}\{2\}\\pi$/)))return [+m[1],+m[2]/2];return [Number(t),0]}
const es=(t,what)=>{if(/[a-z]{3}/i.test(t))assert.notEqual(spanishText(t),t,'Spanish '+what+': '+t)}
let count=0
for(let seed=1;seed<500;seed+=7)for(let type=0;type<6;type++)for(let version=0;version<8;version++){
 const q=day7Question(type,version,seed);assert.deepEqual(q,day7Question(type,version,seed))
 assert.equal(new Set(q.choices.map(c=>c.math??c.text)).size,4,q.id);assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.solution.length>=1)
 es(q.prompt,'prompt');for(const s of q.solution)if(s.text)es(s.text,'step')
 const P=q.prompt,A=q.choices[q.answer].math,p=nums(P),[c0,cpi]=piVal(A)
 if(type===0){if(/isosceles/.test(P))assert.equal(c0,(180-p[0])/2,q.id);else if(/ratio/.test(P)){const parts=p.slice(0,3);assert.equal(c0,Math.max(...parts)*180/parts.reduce((a,v)=>a+v,0),q.id)}else{assert.equal(c0,180-p[0],q.id);for(const ch of q.choices)if(ch.math!==A)assert.notEqual(piVal(ch.math)[0],p[0],q.id)}}
 if(type===1){if(/ladder/.test(P)){const [c,a]=p;assert.equal(c0*c0+a*a,c*c,q.id)}else{const [a,b]=p;assert.equal(c0*c0,a*a+b*b,q.id)}}
 if(type===2){const C=p[0];assert.equal(cpi,(C/2)**2,q.id)}
 if(type===3){const [L,W]=p;assert.equal(c0,L*W,q.id);assert.equal(cpi,(W/2)**2/2,q.id)}
 if(type===4){if(/cylindrical/.test(P)){const [r,h]=p;assert.equal(cpi,r*r*h,q.id)}else{const [s,l,w,h]=p;assert.equal(c0,l*w*h/s**3,q.id)}}
 if(type===5){if(/player/.test(P)){const [ph,ps,S]=p;assert.equal(c0,ph*S/ps,q.id)}else{const [ab,bc,de]=p;assert.equal(c0,bc*de/ab,q.id)}}
 count++
}
let drills=0
for(let seed=1;seed<300;seed++){for(const kind of ['triangle','straight','hyp','leg','circArea','circum','volume','similar']){const d=geoDrill(kind,seed)
  assert.equal(new Set(d.choices).size,4,d.id);for(const t of [...d.segs.map(g=>g.t),d.ask,d.why,...d.choices])es(t,'drill')
  const segText=d.segs.map(g=>g.t).join(''),p=nums(segText),ans=d.choices[d.answer],v=Number(ans.replace(/[°πft ]/g,''))
  if(kind==='triangle')assert.equal(v,180-p[0]-p[1]);if(kind==='straight')assert.equal(v,180-p[0])
  if(kind==='hyp')assert.equal(v*v,p[0]**2+p[1]**2);if(kind==='leg')assert.equal(v*v,p[0]**2-p[1]**2)
  if(kind==='circArea'){const r=/diameter/.test(segText)?p[0]/2:p[0];assert.equal(v,r*r)}
  if(kind==='circum'){const r=/diameter/.test(segText)?p[0]/2:p[0];assert.equal(v,2*r)}
  if(kind==='volume')assert.equal(v,/cylinder/.test(segText)?p[0]*p[0]*p[1]:p[0]*p[1]*p[2])
  if(kind==='similar')assert.equal(v,p[0]*p[2]/p[1])
  drills++}
 for(let n=0;n<3;n++)spotDrill(n,seed);for(let g=0;g<2;g++)for(let k=0;k<beatKinds.length;k++)beatDrill(g,k,seed);assert.equal(day7SkillSet(seed).length,10)}
assert.equal(beatDrill(0,3,1).choices[beatDrill(0,3,1).answer],'20 ft','scouted problem: 20 ft diagonal')
assert.equal(day7Types.length,6)
console.log(`ACT Training Day 7: ${count} generated questions and ${drills} lesson drills checked`)
