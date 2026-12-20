import assert from 'node:assert/strict'
import {day3Question,day3Types} from '../src/lib/act-training-day3.ts'
import {beatDrill,beatKinds,day3SkillSet,spotDrill,makeLine,lineDrill,ctxs} from '../src/lib/act-training-day3-lesson.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'
// Independent checks: read the numbers back out of each prompt and recompute the answer.
const nums=s=>(s.replace(/−/g,'-').match(/-?\d+(\.\d+)?/g)??[]).map(Number)
const fracVal=t=>{t=t.replace(/\{,\}/g,'');const m=t.match(/^(-?)\\frac\{(\d+)\}\{(\d+)\}$/);return m?(m[1]?-1:1)*Number(m[2])/Number(m[3]):Number(t)}
const es=(t,what)=>{if(/[a-z]{3}/i.test(t))assert.notEqual(spanishText(t),t,'Spanish '+what+': '+t)}
let count=0
for(let seed=1;seed<500;seed+=7)for(let type=0;type<6;type++)for(let version=0;version<8;version++){
 const q=day3Question(type,version,seed);assert.deepEqual(q,day3Question(type,version,seed))
 assert.equal(new Set(q.choices.map(c=>c.math??c.text)).size,4,q.id);assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.solution.length>=1)
 es(q.prompt,'prompt');for(const c of q.choices)if(c.text)es(c.text,'choice');for(const s of q.solution)if(s.text)es(s.text,'step')
 const P=q.prompt,c=q.choices[q.answer],p=nums(P)
 if(type===0){const eq=P.match(/= (\d+) ([−+]) (\d+)[a-z]\./),k=eq[3],down=eq[2]==='−';assert.match(c.text,new RegExp(`\\b${k}\\b`));assert.match(c.text,down?/loses|drops|burns down|costs|spends|shrinks/:/saves|grows|gains|rises/,q.id+' '+c.text);assert.doesNotMatch(c.text,/after|start|was|when it/)}
 if(type===1){const s=P.match(/= (\d+) [−+]/)[1];assert.match(c.text,new RegExp(`\\b${s}\\b`));assert.match(c.text,/start|was|when it/,q.id+' '+c.text)}
 if(type===2){const pts=P.includes('table')?p.slice(0,4):p;const [x1,y1,x2,y2]=pts;assert.ok(Math.abs(fracVal(c.math)-(y2-y1)/(x2-x1))<1e-9,q.id+' '+P+' '+c.math)}
 if(type===3){const m=P.replace(/−/g,'-').replace(/\s/g,'').match(/line(\d*)x([+-])(\d*)y=(-?\d+)\?/),a=Number(m[1]||1),b=(m[2]==='-'?-1:1)*Number(m[3]||1),cc=Number(m[4])
  assert.ok(Math.abs(fracVal(c.math)-(/y-intercept/.test(P)?cc/b:-a/b))<1e-9,q.id+' '+P+' '+c.math)}
 if(type===4){const [x1,y1,x2,y2]=p,m=(y2-y1)/(x2-x1),b=y1-m*x1,mm=c.math.match(/^y=(-?\d*)x([+-]\d+)?$/),M=mm[1]===''?1:mm[1]==='-'?-1:Number(mm[1]),B=Number(mm[2]??0);assert.equal(M,m,q.id);assert.equal(B,b,q.id)}
 if(type===5){const dx=p[p.length-1];if(/^For the line/.test(P)){const m=P.replace(/−/g,'-').replace(/\s/g,'').match(/y=(-?\d+)x/)[1];assert.equal(Number(c.math),Number(m)*dx,q.id)}
  else{const m=P.match(/= \d+ ([−+]) (\d+)[a-z]\./),v=Number(m[2])*dx;assert.equal(c.text,m[1]==='−'?`It decreases by ${v}.`:`It increases by ${v}.`,q.id)}}
 count++
}
let drills=0
for(let seed=1;seed<300;seed++){for(const kind of ['start','slope','meaning','startMeaning','change','zero','value','points']){const L=makeLine(seed),d=lineDrill(kind,L,seed)
  assert.equal(new Set(d.choices).size,4,d.id);for(const t of [...d.segs.map(g=>g.t),d.ask,d.why,...d.choices])es(t,'drill')
  const ans=d.choices[d.answer].replace(/−/g,'-').replace(/[$%]/g,'')
  if(kind==='start')assert.equal(Number(ans),L.s);if(kind==='slope'||kind==='points')assert.equal(Number(ans),L.m)
  if(kind==='zero'&&L.c.down)assert.match(ans,new RegExp(`after ${L.s/L.k} `));drills++}
 assert.ok(makeLine(seed).c.down?makeLine(seed).s%makeLine(seed).k===0:true,'whole-number zero')
 for(let n=0;n<3;n++)spotDrill(n,seed);for(let g=0;g<2;g++)for(let k=0;k<beatKinds.length;k++)beatDrill(g,k,seed);assert.equal(day3SkillSet(seed).length,10)}
assert.match(beatDrill(0,4,1).choices[beatDrill(0,4,1).answer],/after 12 hours/,'scouted problem: dies after 12 hours')
assert.equal(day3Types.length,6);assert.ok(ctxs.length>=5)
console.log(`ACT Training Day 3: ${count} generated questions and ${drills} lesson drills checked`)
