// PreACT Practice Lab · Skills 16–20: every generated answer is checked independently.
import assert from 'node:assert/strict'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {round4Question as Q,iPower,round4Skills,round4Info} from '../src/lib/preact-16-20.ts'
const seen=Array.from({length:5},()=>new Set());let checked=0
assert.equal(round4Skills.length,5);assert.equal(round4Info.length,3)
// evaluate TeX at x (fractions, square roots, implicit products)
const texFn=tex=>{const js=tex.replace(/\\left|\\right|\\,|\?|=\s*$/g,'').replace(/=\\?,?$/,'').replace(/\\cdot/g,'*').replace(/\\sqrt\{(\d+)\}/g,'Math.sqrt($1)').replace(/(\d)Math/g,'$1*Math').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g,'(($1)/($2))').replace(/(\d)x/g,'$1*x').replace(/x\^2/g,'(x*x)').replace(/x\^3/g,'(x*x*x)').replace(/\)\(/g,')*(').replace(/(\d)\(/g,'$1*(').replace(/\)x/g,')*x');return Function('x',`return ${js}`)}
for(let seed=1;seed<=160;seed++)for(let topic=0;topic<5;topic++)for(let version=0;version<16;version++){
 const q=Q(topic,version,seed),answer=q.choices[q.answer],d=q.data;checked++;seen[topic].add(q.variant)
 assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4,q.choices.join(' | '));assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.solution.length>=2)
 if(topic===0||topic===1){
  const given=texFn(q.givens[0].replace(/=\\,\?$/,'')),vals=q.choices.map(texFn)
  for(const x of [1.7,2.9,-3.3]){const g=given(x),same=vals.map(f=>Math.abs(f(x)-g)<1e-9);assert.ok(same[q.answer],`answer equals expression: ${q.givens[0]} vs ${answer}`);if(x===1.7)assert.equal(same.filter(Boolean).length,1,'only one equivalent: '+q.choices.join(' | '))}
 }
 if(topic===2){
  const x=Number(answer),eq=q.givens[0].split('=');const L=texFn(eq[0].replace(/\\sqrt\{([^{}]+)\}/g,'Math.sqrt($1)').replace(/(\d)\\?Math/g,'$1*Math')),R=Number(eq[1])
  assert.ok(Math.abs(L(x)-R)<1e-9,`${q.givens[0]} at ${x}`);for(const c of q.choices){if(c!==answer){const v=L(Number(c));assert.ok(!(Math.abs(v-R)<1e-9))}}
 }
 if(topic===3){
  const pow=n=>iPower[n%4],[a,b]=q.givens[0].match(/\d+/g).map(Number)
  const C=s=>({'1':[1,0],'i':[0,1],'-1':[-1,0],'-i':[0,-1]})[s]
  if(q.variant==='single-power')assert.equal(answer,pow(a));else if(q.variant==='product')assert.equal(answer,pow(a+b))
  else{const [r1,i1]=C(pow(a)),[r2,i2]=C(pow(b)),parse=s=>{const k=Math.max(s.lastIndexOf('+'),s.lastIndexOf('-'));const [re,im]=s.endsWith('i')?(k>0?[s.slice(0,k),s.slice(k)]:['0',s]):[s,'0i'];const t=im.replace('i','');return [Number(re),t===''||t==='+'?1:t==='-'?-1:Number(t)]};const [r,i]=parse(answer);assert.deepEqual([r,i],[r1+r2,i1+i2])}
 }
 if(topic===4){
  const {total,nx,ny,R,mode,mult,diff}=d,[n1,n2]=q.prompt.match(/ratio of .*? is expected to be (\d+):(\d+)/).slice(1).map(Number)
  assert.equal(nx+ny,total);assert.equal(nx*n2,ny*n1);assert.ok(answer.includes(`${nx}`)&&answer.indexOf(`${nx}`)<answer.indexOf(`${ny}`,answer.indexOf('\\\\')))
  assert.ok(answer.includes(mode===0?`\\le ${mult}`:`\\ge`)&&answer.includes(`\\ge ${R.toLocaleString('en-US').replace(',','{,}')}`))
  void diff
 }
 const n=Q(topic,version+1,seed);assert.notEqual(JSON.stringify([n.prompt,n.givens,n.choices]),JSON.stringify([q.prompt,q.givens,q.choices]),'next version differs')
}
assert.deepEqual(seen.map(s=>s.size),[3,3,3,3,2])
for(let seed=1;seed<=40;seed++)for(let topic=0;topic<5;topic++)for(let version=0;version<8;version++){const q=Q(topic,version,seed)
 for(const line of [q.prompt,...q.solution])line.split('$').forEach((piece,i)=>{if(i%2||!/[a-z]{2}/i.test(piece))return;assert.notEqual(spanishText(piece),piece,`Spanish for "${piece.trim()}" in: ${line}`)})}
for(const s of [...round4Skills,...round4Info.map(i=>i.value)])assert.notEqual(spanishText(s),s,s)
console.log(`PASS ${checked} PreACT 16–20 questions: rational expressions and radical sums checked numerically, radical equations solved by substitution, powers of i, systems from word problems.`)
