// PreACT Practice Lab · Skills 21–25: every generated answer is checked independently.
import assert from 'node:assert/strict'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {round5Question as Q,relationPoints,functionShapes,nonFunctionShapes,round5Skills,round5Info} from '../src/lib/preact-21-25.ts'
const seen=Array.from({length:5},()=>new Set());let checked=0
assert.equal(round5Skills.length,5);assert.equal(round5Info.length,3)
const isFunction=shape=>{const parts=relationPoints(shape);if(parts.every(p=>p.length===1)){const xs=parts.map(p=>p[0][0]);return new Set(xs).size===xs.length}
 return parts.every(p=>p.every((pt,i)=>i===0||pt[0]>p[i-1][0]))}
for(const s of functionShapes)assert.ok(isFunction(s),s);for(const s of nonFunctionShapes)assert.ok(!isFunction(s),s)
const deg=Math.PI/180,num=tex=>Function(`return ${tex.replace(/\\left|\\right/g,'').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g,'(($1)/($2))').replace(/\\(tan|sin|cos) (\d+)\^\\circ/g,'Math.$1($2*D)').replace(/\\(tan|sin|cos)\((.*)\)\^\\circ/g,'Math.$1(($2)*D)').replace(/(\d)Math/g,'$1*Math').replace(/D/g,String(deg))}`)()
const point=(tex,m)=>tex.slice(1,-1).split(',').map(s=>Function('m',`return ${s.replace(/(\d)\\sqrt\{(\d+)\}/g,'$1*Math.sqrt($2)').replace(/m\\sqrt\{(\d+)\}/g,'m*Math.sqrt($1)').replace(/(\d)m/g,'$1*m')}`)(m))
for(let seed=1;seed<=160;seed++)for(let topic=0;topic<5;topic++)for(let version=0;version<16;version++){
 const q=Q(topic,version,seed),answer=q.choices[q.answer],d=q.data;checked++;seen[topic].add(q.variant)
 assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4,q.choices.join(' | '));assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.solution.length>=2)
 if(topic===0){
  const T=d.d1*d.t1/d.r1+d.d2*(60*d.h+d.mm)/d.r2,vals=q.choices.map(Number),best=vals.reduce((b,v,i)=>Math.abs(v-T)<Math.abs(vals[b]-T)?i:b,0)
  assert.equal(best,q.answer);assert.deepEqual([...vals].sort((a,b)=>a-b),vals);vals.forEach((v,i)=>{if(i!==q.answer)assert.ok(Math.abs(v-T)>2*Math.abs(vals[q.answer]-T)+5,'clearly not closest')})
 }
 if(topic===1){
  const f=q.figure,m=d.s?1:3,base=f.labels.map(l=>point(l,m)),side=Math.hypot(base[1][0]-base[0][0],base[1][1]-base[0][1])
  const ok=q.choices.map(c=>{const p=point(c,m);return base.every(b=>Math.abs(Math.hypot(p[0]-b[0],p[1]-b[1])-side)<1e-9)&&(f.down?p[1]<0:p[1]>0)})
  assert.equal(ok.filter(Boolean).length,1,q.choices.join(' | '));assert.ok(ok[q.answer])
 }
 if(topic===2){
  const {n,M,a,b,mode}=d,sum=Math.round(n*M*10)/10,mean=[(sum-a+b)/n,(sum+b)/(n+1),(sum-a)/(n-1)][mode];assert.equal(answer,(Math.round(mean*10)/10).toFixed(1))
 }
 if(topic===3){
  const ok=q.choiceFigures.map(f=>isFunction(f.shape)===(d.want==='function'));assert.equal(ok.filter(Boolean).length,1);assert.ok(ok[q.answer])
 }
 if(topic===4){
  const {A,k,known,unknown}=d,sides={BC:Math.sin(A*deg),AC:Math.cos(A*deg),AB:1},target=k*sides[unknown]/sides[known]
  const vals=q.choices.map(num);assert.ok(Math.abs(vals[q.answer]-target)<1e-9,answer);assert.equal(vals.filter(v=>Math.abs(v-target)<1e-6).length,1,q.choices.join(' | '))
  assert.equal(q.figure.labels[known],String(k));assert.equal(q.figure.labels[unknown],'?')
 }
 const n=Q(topic,version+1,seed);assert.notEqual(JSON.stringify([n.prompt,n.choices,n.figure,n.choiceFigures]),JSON.stringify([q.prompt,q.choices,q.figure,q.choiceFigures]),'next version differs')
}
assert.deepEqual(seen.map(s=>s.size),[3,4,3,2,4])
for(let seed=1;seed<=40;seed++)for(let topic=0;topic<5;topic++)for(let version=0;version<8;version++){const q=Q(topic,version,seed)
 for(const line of [q.prompt,...q.solution])line.split('$').forEach((piece,i)=>{if(i%2||!/[a-z]{2}/i.test(piece))return;assert.notEqual(spanishText(piece),piece,`Spanish for "${piece.trim()}" in: ${line}`)})}
for(const s of [...round5Skills,...round5Info.map(i=>i.value)])assert.notEqual(spanishText(s),s,s)
console.log(`PASS ${checked} PreACT 21–25 questions: closest total time, equilateral vertex checked by distance, means after a change, vertical line test on the drawn graphs, right-triangle trig checked numerically.`)
