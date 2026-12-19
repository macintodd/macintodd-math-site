// PreACT Practice Lab · Skills 26–30: every generated answer is checked independently.
import assert from 'node:assert/strict'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {round6Question as Q,round6Skills,round6Info} from '../src/lib/preact-26-30.ts'
const seen=Array.from({length:5},()=>new Set());let checked=0
assert.equal(round6Skills.length,5);assert.equal(round6Info.length,3)
const fracVal=t=>{const m=t.match(/^\\frac\{(\d+)\}\{(\d+)\}$/);return m?Number(m[1])/Number(m[2]):Number(t)}
const exps=tex=>[...tex.matchAll(/\^\{((?:\\frac\{\d+\}\{\d+\})|\d+)\}/g)].map(m=>fracVal(m[1]))
const evalCurve=(tex,x,h,v)=>Function('x',`return ${tex.slice(2).replace(/h/g,`(${h})`).replace(/v/g,`(${v})`).replace(/\|([^|]+)\|/g,'Math.abs($1)').replace(/\)\^(\d)/g,')**$1').replace(/x\^(\d)/g,'x**$1')}`)(x)
for(let seed=1;seed<=160;seed++)for(let topic=0;topic<5;topic++)for(let version=0;version<16;version++){
 const q=Q(topic,version,seed),answer=q.choices[q.answer],d=q.data;checked++;seen[topic].add(q.variant)
 assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4,q.choices.join(' | '));assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.solution.length>=2)
 if(topic===0){
  const {a,mode}=d,apex=180-2*a,ecd=(180-a)/2;assert.ok(a>0&&apex>0&&a!==60)
  assert.equal(answer,`${[ecd,apex,a][mode]}^\\circ`)
 }
 if(topic===1){
  const {b,k,n,m,p,mode}=d,x=mode===0?10:1.7,target=(m/n)*(Math.log(k)+p*Math.log(x))
  const ok=q.choices.map(c=>{const [e1,e2]=exps(c);return Math.abs(e1*Math.log(b)+e2*Math.log(x)-target)<1e-9})
  assert.equal(ok.filter(Boolean).length,1,q.choices.join(' | '));assert.ok(ok[q.answer])
 }
 if(topic===2){
  const {parent,up,right,H,V}=d,h=H==='h'?2.3:Number(H),v=V==='v'?1.7:Number(V),f={'x^2':x=>x*x,'x^3':x=>x**3,'|x|':Math.abs}[parent]
  const xs=[-3.1,-0.4,0.9,2.6,4.2],ok=q.choices.map(c=>xs.every(x=>Math.abs(evalCurve(c,x,h,v)-(f(x-(right?h:-h))+(up?v:-v)))<1e-9))
  assert.equal(ok.filter(Boolean).length,1,q.choices.join(' | '));assert.ok(ok[q.answer])
 }
 if(topic===3){
  const {W,L,b,mode}=d,outer=(W+2*b)*(L+2*b);assert.equal(answer,String([outer-W*L,outer,W*L][mode]))
 }
 if(topic===4){
  const {a,b,digits,greatest}=d,lo=10**(digits-1),hi=10**digits-1,list=[];for(let v=lo;v<=hi;v++)if(v%a===0&&v%b===0)list.push(v)
  assert.equal(answer,String(greatest?list[list.length-1]:list[0]))
 }
 const nx=Q(topic,version+1,seed);assert.notEqual(JSON.stringify([nx.prompt,nx.givens,nx.choices,nx.figure]),JSON.stringify([q.prompt,q.givens,q.choices,q.figure]),'next version differs')
}
assert.deepEqual(seen.map(s=>s.size),[3,2,3,3,3])
for(let seed=1;seed<=40;seed++)for(let topic=0;topic<5;topic++)for(let version=0;version<8;version++){const q=Q(topic,version,seed)
 for(const line of [q.prompt,...q.solution])line.split('$').forEach((piece,i)=>{if(i%2||!/[a-z]{2}/i.test(piece))return;assert.notEqual(spanishText(piece),piece,`Spanish for "${piece.trim()}" in: ${line}`)})}
for(const s of [...round6Skills,...round6Info.map(i=>i.value)])assert.notEqual(spanishText(s),s,s)
console.log(`PASS ${checked} PreACT 26–30 questions: isosceles/bisector angles, power-of-a-product exponents checked numerically, translations evaluated at sample points, border areas and common multiples by brute force.`)
