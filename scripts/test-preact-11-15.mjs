// PreACT Practice Lab · Skills 11–15: every generated answer is checked independently.
import assert from 'node:assert/strict'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {round3Question as Q,cubicValue,round3Skills,round3Info} from '../src/lib/preact-11-15.ts'
const seen=Array.from({length:5},()=>new Set());let checked=0
assert.equal(round3Skills.length,5);assert.equal(round3Info.length,3)
// tiny TeX evaluator for the number choices of skill 14
const value=tex=>Function(`return ${tex.replace(/(\d)\\sqrt/g,'$1*\\sqrt').replace(/\)\\sqrt/g,')*\\sqrt').replace(/\\sqrt\{(\d+)\}/g,'Math.sqrt($1)').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g,'(($1)/($2))').replace(/\\times/g,'*').replace(/\^2/g,'**2').replace(/\)\(/g,')+(')}`)()
const isInt=v=>Math.abs(v-Math.round(v))<1e-9
for(let seed=1;seed<=160;seed++)for(let topic=0;topic<5;topic++)for(let version=0;version<16;version++){
 const q=Q(topic,version,seed),answer=q.choices[q.answer],d=q.data;checked++;seen[topic].add(q.variant)
 assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4,q.choices.join(' | '));assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.solution.length>=2)
 if(topic===0){
  const f=q.figure;assert.equal(f.kind,'parallelogram')
  const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
  assert.ok(Math.abs(len(f.A,f.D)-d.AD)<1e-6&&Math.abs(len(f.D,f.C)-d.DC)<1e-6,'figure sides match');assert.ok(Math.abs(len(f.A,f.C)**2-4*d.p)<1e-6&&Math.abs(len(f.B,f.D)**2-4*d.q)<1e-6,'figure diagonals match')
  assert.ok(f.A[1]>0&&f.B[1]>0&&f.C[1]<0&&f.D[1]<0&&f.B[0]>f.A[0]&&f.C[0]>f.D[0],'A, B on top; D, C below')
  if(q.variant.startsWith('half')){
   const half=q.prompt.match(/length of \$\\overline\{(\w\w)\}\$/)[1],n=['AE','EC'].includes(half)?d.p:d.q
   assert.equal(answer,q.variant==='half-diagonal-radical'?`\\sqrt{${n}}`:String(Math.sqrt(n)))
  }else if(q.variant==='algebra-halves'){
   const [[h1,e1],[h2,e2]]=Object.entries(f.labels),ev=e=>Function('x',`return ${e.replace(/(\d)x/g,'$1*x')}`)(d.x);assert.equal(ev(e1),ev(e2));assert.equal(answer,String(d.x));assert.ok(ev(e1)>0)
   assert.ok((h1[0]===h2[1]||h1[1]===h2[0]),'halves of one diagonal')
  }else{const n=q.prompt.match(/=\\sqrt\{(\d+)\}/)[1];assert.equal(answer,`2\\sqrt{${n}}`)}
 }
 if(topic===1){
  const f=q.figure,word=d.word,L='abcdef'
  const dir=(i)=>{let up=true,down=true;for(let k=0;k<40;k++){const x=f.marks[i]+(f.marks[i+1]-f.marks[i])*k/40,y=cubicValue(f,x),y2=cubicValue(f,x+(f.marks[i+1]-f.marks[i])/40);if(y2<=y)up=false;if(y2>=y)down=false}return up?'increasing':down?'decreasing':'mixed'}
  const idx=q.choices.map(c=>L.indexOf(c[0]));q.choices.forEach((c,i)=>assert.equal(c,`${L[idx[i]]}<x<${L[idx[i]+1]}`))
  const good=idx.filter(i=>dir(i)===word);assert.equal(good.length,1);assert.equal(idx[q.answer],good[0]);assert.deepEqual([...idx].sort((a,b)=>a-b),idx)
 }
 if(topic===2){
  const {N,A,B,both,neither,mode}=d;assert.equal(N-(A+B-both),neither);assert.ok(both<=Math.min(A,B)&&neither>0)
  assert.equal(answer,String([neither,A-both,both][mode]));for(const c of q.choices)assert.ok(Number(c)>0)
 }
 if(topic===3){
  const vals=q.choices.map(value),rational=vals.map(isInt),want=d.want==='rational'
  assert.equal(rational.filter(r=>r===want).length,1,q.choices.join(' | '));assert.equal(rational[q.answer],want)
 }
 if(topic===4){
  const [x,y]=q.prompt.match(/\d+/g).map(Number),{mode}=d,n=x+y,good=mode===0?y:mode===1?x-1:y-1
  assert.equal(answer,`\\frac{${good}}{${n-1}}`);const vals=q.choices.map(c=>{const [a,b]=c.match(/\d+/g).map(Number);return a/b});assert.equal(new Set(vals.map(v=>v.toFixed(9))).size,4,'different values')
 }
 const n=Q(topic,version+1,seed);assert.notEqual(JSON.stringify([n.prompt,n.choices,n.figure]),JSON.stringify([q.prompt,q.choices,q.figure]),'next version differs')
}
assert.deepEqual(seen.map(s=>s.size),[4,2,3,2,3])
// Spanish page mode translates text nodes one at a time, so every prose piece between $…$ math must translate.
for(let seed=1;seed<=40;seed++)for(let topic=0;topic<5;topic++)for(let version=0;version<8;version++){const q=Q(topic,version,seed)
 for(const line of [q.prompt,...q.solution])line.split('$').forEach((piece,i)=>{if(i%2||!/[a-z]{2}/i.test(piece))return;assert.notEqual(spanishText(piece),piece,`Spanish for "${piece.trim()}" in: ${line}`)})}
for(const s of [...round3Skills,...round3Info.map(i=>i.value)])assert.notEqual(spanishText(s),s,s)
console.log(`PASS ${checked} PreACT 11–15 questions: parallelogram diagonals (figure geometry, halves, algebra), increasing/decreasing intervals checked on the drawn curve, overlapping groups, rational/irrational values, second-pick probability.`)
