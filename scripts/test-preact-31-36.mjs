// PreACT Practice Lab · Skills 31–36: every generated answer is checked independently.
import assert from 'node:assert/strict'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {round7Question as Q,round7Skills,round7Info} from '../src/lib/preact-31-36.ts'
const seen=Array.from({length:6},()=>new Set());let checked=0
assert.equal(round7Skills.length,6);assert.equal(round7Info.length,3)
const val=t=>{const f=t.match(/^(-?)\\frac\{(\d+)\}\{(\d+)\}(\\pi)?$/);if(f)return (f[1]?-1:1)*Number(f[2])/Number(f[3])*(f[4]?Math.PI:1);if(t==='\\pi')return Math.PI;const p=t.match(/^(-?\d+)\\pi$/);if(p)return Number(p[1])*Math.PI;return Number(t)}
const close=(a,b)=>Math.abs(a-b)<1e-9
// evaluate a polynomial / rational TeX expression in one variable
const eval1=(tex,v,x)=>Function(v,`return ${tex.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g,'(($1)/($2))').replace(new RegExp(`(\\d)${v}`,'g'),`$1*${v}`).replace(/\^2/g,'**2').replace(/\)\(/g,')*(')}`)(x)
for(let seed=1;seed<=160;seed++)for(let topic=0;topic<6;topic++)for(let version=0;version<16;version++){
 const q=Q(topic,version,seed),answer=q.choices[q.answer],d=q.data;checked++;seen[topic].add(q.variant)
 assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4,q.choices.join(' | '));assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.solution.length>=2)
 if(topic===0){
  if(d.mode===0){const side=d.P-d.a-d.b-d.c;assert.ok(close(val(answer),(side-d.c0)/d.k));assert.equal(q.choices.filter(c=>close(val(c),(side-d.c0)/d.k)).length,1)}
  else{const x=(d.s-d.q)/(d.p-d.r);if(d.mode===1)assert.equal(Number(answer),d.p*x+d.q);else{assert.equal(Number(answer),x);assert.ok(d.p*x+d.q<180&&d.p*x+d.q>0)}}
 }
 if(topic===1){
  const {k,h,c,d:rhs}=d,f=x=>k*(x+h)**2-c-rhs,roots=[];for(let x=-60;x<=60;x++)if(f(x)===0)roots.push(x)
  assert.equal(roots.length,2)
  if(d.mode===0)assert.equal(Number(answer),roots[0]+roots[1]);else if(d.mode===1)assert.equal(Number(answer),roots[0]*roots[1])
  else{assert.equal(answer,`$${roots[0]}$ and $${roots[1]}$`);assert.equal(q.choices.filter(c=>{const n=c.match(/-?\d+/g).map(Number);return n.every(x=>f(x)===0)}).length,1)}
 }
 if(topic===2){
  const {r}=d,s=2*r,want=[4/3*Math.PI*r**3,4*Math.PI*r*r,s**3][d.mode];assert.ok(close(val(answer),want),answer)
  assert.equal(q.choices.filter(c=>close(val(c),want)).length,1)
 }
 if(topic===3){
  assert.ok(q.textChoices)
  const {b,A,pct,grow,mode}=d
  if(mode===0)assert.ok(answer.includes(`multiplied by $${b}$ each`),answer)
  if(mode===1){assert.ok(close(b,grow?1+pct/100:1-pct/100));assert.ok(answer.includes(`${grow?'increases':'decreases'} by $${pct}\\%$ each`),answer)}
  if(mode===2)assert.ok(answer.includes(`at the start is $${A}$`),answer)
  assert.ok(q.prompt.includes(`${A}\\left(${b}^{t}\\right)`))
 }
 if(topic===4){
  const {a,b,c,mode}=d,f=x=>x+a,g=x=>b*x
  if(mode===0)assert.ok(close(f(g(val(answer))),c));else if(mode===1)assert.ok(close(g(f(val(answer))),c))
  else assert.equal(Number(answer),(d.n+d.q)**2-d.p)
  if(mode<2)assert.equal(q.choices.filter(ch=>close((mode===0?f(g(val(ch))):g(f(val(ch)))),c)).length,1)
 }
 if(topic===5){
  const {p,B,C,v,k,mode}=d,top=x=>p*x*x+B*x+C+(mode===1?d.R:0)
  const xs=[1.3,-2.7,4.1,0.6]
  if(mode<2){const ok=q.choices.map(ch=>xs.every(x=>close(eval1(ch,v,x),top(x)/(x+k))));assert.equal(ok.filter(Boolean).length,1,q.choices.join(' | '));assert.ok(ok[q.answer])}
  else{const isFactor=ch=>{const m=ch.match(new RegExp(`^(\\d*)${v}([+-]\\d+)$`)),a=Number(m[1]||1),bb=Number(m[2]);return close(top(-bb/a),0)};const ok=q.choices.map(isFactor);assert.equal(ok.filter(Boolean).length,1,q.choices.join(' | '));assert.ok(ok[q.answer])}
 }
 const nx=Q(topic,version+1,seed);assert.notEqual(JSON.stringify([nx.prompt,nx.givens,nx.choices]),JSON.stringify([q.prompt,q.givens,q.choices]),'next version differs')
}
assert.deepEqual(seen.map(s=>s.size),[3,3,3,3,3,3])
for(let seed=1;seed<=40;seed++)for(let topic=0;topic<6;topic++)for(let version=0;version<8;version++){const q=Q(topic,version,seed)
 for(const line of [q.prompt,...q.solution,...(q.textChoices?q.choices:[])])line.split('$').forEach((piece,i)=>{if(i%2||!/[a-z]{2}/i.test(piece))return;assert.notEqual(spanishText(piece),piece,`Spanish for "${piece.trim()}" in: ${line}`)})
 if(q.textChoices)for(const c of q.choices)assert.notEqual(spanishText(c),c,c)}
for(const s of [...round7Skills,...round7Info.map(i=>i.value),'Six skills. Three in a row.','Get a gold star on all 6 skills!','Six gold stars. All six skills secured!','All six skills secured.','Round 7 champion! All six gold stars.'])assert.notEqual(spanishText(s),s,s)
console.log(`PASS ${checked} PreACT 31–36 questions: congruent parts, roots found by search, sphere/cube measures, exponential meanings, compositions plugged back in, quotients checked at sample points and factors by the factor theorem.`)
