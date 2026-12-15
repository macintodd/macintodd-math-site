// node --experimental-strip-types scripts/test-ap-precalc-eoc-review.mjs
// Every generated question renders, has four distinct choices (or a typed answer), and its marked answer is checked
// independently by evaluating the prompt's own function numerically.
import assert from 'node:assert/strict'
import katex from 'katex'
import {reviewQuestion,questionCount,concepts,ruleForQuestion,typedCorrect,parseTyped,firstCalculatorQuestion,apcInfo} from '../src/lib/ap-precalc-eoc-review.ts'
import {apcReportMetadata} from '../src/lib/ap-precalc-eoc-report.ts'

assert.equal(concepts.length,questionCount);assert.equal(ruleForQuestion.length,questionCount);assert.equal(apcInfo.length,4)
const tex=text=>{const parts=String(text).split(/(?<!\\)\$/);assert.equal(parts.length%2,1,`unbalanced $ in ${text}`);for(let i=1;i<parts.length;i+=2)katex.renderToString(parts[i],{throwOnError:true})}
const key=c=>JSON.stringify(c)
/** Small TeX → JavaScript translator for the expressions these generators write. */
function js(t){
 let s=t.replace(/\\dfrac/g,'\\frac').replace(/\\left|\\right/g,'').replace(/\s+/g,'')
 for(let i=0;i<10&&/\\frac/.test(s);i++)s=s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,'(($1)/($2))')
 s=s.replace(/\^\{(\d+)\}/g,'**$1').replace(/\^(\d)/g,'**$1')
 s=s.replace(/(\d)([x(])/g,'$1*$2').replace(/\)([x(\d])/g,')*$1').replace(/x\(/g,'x*(').replace(/x(\d)/g,'x*$1')
 s=s.replace(/(^|[(=+*/])-(?=[x(\d])/g,'$1-1*')
 return Function('x',`return ${s}`)
}
const fnFrom=(prompt,name)=>{const m=prompt.match(new RegExp(`${name}\\(x\\) = (.+?)\\$`));assert.ok(m,prompt);return js(m[1])}
const parseSet=text=>[...text.matchAll(/([[(])(-?\\infty|-?\d+), (\\infty|-?\d+)([\])])/g)].map(m=>({lo:m[2].includes('infty')?-Infinity:Number(m[2]),hi:m[3].includes('infty')?Infinity:Number(m[3]),loC:m[1]==='[',hiC:m[4]===']'}))
const inSet=(set,x)=>set.some(t=>(x>t.lo||t.loC&&x===t.lo)&&(x<t.hi||t.hiC&&x===t.hi))
const rel=(v,op)=>op==='<'?v<0:op==='>'?v>0:op==='\\le'?v<=1e-12:v>=-1e-12

let count=0
for(let n=1;n<=questionCount;n++){
 const seen=new Set()
 for(let seed=1;seed<=50;seed++)for(let v=0;v<10;v++){
  const q=reviewQuestion(n,seed*7919+13,v);count++
  assert.equal(q.n,n);tex(q.prompt);q.hints.forEach(tex);q.solution.forEach(tex);q.choices.forEach(c=>c.text&&tex(c.text))
  for(const s of [q.prompt,...q.hints,...q.solution,...q.choices.map(c=>c.text??'')])assert.ok(!/undefined|NaN|\+ -|- -/.test(s),`q${n} text: ${s}`)
  if(n>=firstCalculatorQuestion){assert.ok(q.desmosHints?.length>=2,`q${n} has Desmos hints`);q.desmosHints.forEach(tex)}else assert.ok(!q.desmosHints?.length,`q${n} has no Desmos hint (no calculator)`)
  if(q.typed){assert.equal(q.choices.length,0);assert.ok(Number.isFinite(q.typed.value));assert.ok(typedCorrect(q,String(q.typed.value)))}
  else{assert.equal(q.choices.length,4,`q${n} four choices`);assert.ok(q.answer>=0&&q.answer<4,`q${n} answer index`);assert.equal(new Set(q.choices.map(key)).size,4,`q${n} distinct: ${q.choices.map(key).join(' | ')}`)}
  for(const g of [q.graph,...q.choices.map(c=>c.graph)].filter(Boolean)){
   if(g.kind==='plane')for(const p of g.points??[])assert.ok(p.x>=g.x[0]&&p.x<=g.x[1]&&p.y>=g.y[0]&&p.y<=g.y[1],`q${n} point in window`)
   else for(const [x,y] of g.pts)assert.ok(x>=0&&x<=g.xMax&&y>=0,`q${n} context point`)
  }
  const right=q.choices[q.answer]?.text??''
  if(n===1){const f=fnFrom(q.prompt,'p'),op=q.prompt.match(/p\(x\) (<|>|\\le|\\ge) 0/)[1],set=parseSet(right)
   for(let x=-8;x<=8;x+=0.25)assert.equal(inSet(set,x),rel(f(x),op),`q1 ${q.prompt} x=${x}`)}
  if(n===2){const m=q.prompt.match(/f\(x\) = (.+?)\. Which/),f=js(m[1].replace(/\$$/,'')),g=js(right.slice(1,-1));for(const x of [-7.3,0.4,5.1])assert.ok(Math.abs(f(x)-g(x))<1e-6,`q2 ${q.prompt} ${right}`)}
  if(n===3){const c=q.graph.curves[0].coef,d1=x=>c[1]+2*c[2]*x+3*c[3]*x*x,d2=x=>2*c[2]+6*c[3]*x,pts=q.graph.points.map(p=>p.x),mid=(pts[q.answer]+pts[q.answer+1])/2
   const inc=/interval is \$f\$ increasing/.test(q.prompt),up=/concave up|rate of change of \$f\$ increasing/.test(q.prompt)
   assert.equal(d1(mid)>0,inc,`q3 direction ${q.prompt}`);assert.equal(d2(mid)>0,up,`q3 concavity`)}
  if(n===4){const f=fnFrom(q.prompt,'f'),[L,R]=[...right.matchAll(/= (-?\\infty)/g)].map(m=>m[1].startsWith('-')?-1:1);assert.equal(Math.sign(f(-1e4)),L,q.prompt);assert.equal(Math.sign(f(1e4)),R,q.prompt)}
  if(n===5){const m=q.prompt.match(/p\(x\) = \(x ([+-]) (\d+)\)\((.+?)\)\$/),a=(m[1]==='-'?1:-1)*Number(m[2]),quad=js(m[3])
   const A=1,B=quad(1)-quad(0)-1,C=quad(0),D=B*B-4*C,real=new Set([a]);if(D>=0){real.add(Math.round((-B+Math.sqrt(D))/2*1e6)/1e6);real.add(Math.round((-B-Math.sqrt(D))/2*1e6)/1e6)}
   const expect=D<0?3:real.size===3?0:real.size===2?1:2;assert.equal(q.answer,expect,`q5 ${q.prompt}`);void A}
  if(n===6){const c=Number(q.prompt.match(/asymptote at \$x = (-?\d+)\$/)[1]),f=js(right.slice(1,-1));assert.ok(Math.abs(f(c+1e-7))>1e4,`q6 ${right}`)
   for(const [i,ch] of q.choices.entries())if(i!==q.answer){const g=js(ch.text.slice(1,-1));assert.ok(!(Math.abs(g(c+1e-7))>1e4),`q6 distractor ${ch.text}`)}}
  if(n===8){const f=fnFrom(q.prompt,'r'),dir=right.includes('x \\to -\\infty')?-1:1,big=f(dir*1e7),m=right.match(/r\(x\) \\to (.+?)\$/)[1]
   if(m.includes('infty'))assert.equal(Math.sign(big),m.startsWith('-')?-1:1,q.prompt);else assert.ok(Math.abs(big-js(m)(0))<1e-3,`q8 ${q.prompt} ${right}`)}
  if(n===9){const f=fnFrom(q.prompt,'r'),x0=Number(q.prompt.match(/approaches \$(-?\d+)\$/)[1]),near=f(x0+1e-7)
   if(right.includes('without bound'))assert.ok(Math.abs(near)>1e4);else{const val=js(right.match(/approaches \$(.+?)\$/)[1])(0);assert.ok(Math.abs(near-val)<1e-4,`q9 ${q.prompt} ${right}`)}}
  if(n===10){const ys=q.table.columns[1].map(Number),d=ys.slice(1).map((y,i)=>y-ys[i]),dd=d.slice(1).map((y,i)=>y-d[i]),linear=dd.every(x=>x===0),quad=!linear&&dd.every(x=>x===dd[0]);assert.ok(linear||quad);assert.equal(q.answer,linear?0:3)}
  if(n===11){const f=fnFrom(q.prompt,'r'),op=q.prompt.match(/r\(x\) (<|>) 0/)[1],set=parseSet(right);for(let x=-7;x<=7;x+=0.25){const val=f(x);if(!Number.isFinite(val))assert.ok(!inSet(set,x));else assert.equal(inSet(set,x),rel(val,op),`q11 ${q.prompt} x=${x}`)}}
  if(n===15){const ys=q.table.columns[1].map(Number),least=ys.filter(y=>y===0).length+ys.slice(1).filter((y,i)=>y&&ys[i]&&Math.sign(y)!==Math.sign(ys[i])).length;assert.equal(Number(right.replace(/\$/g,'')),least)}
  if(n===16){const m=q.prompt.match(/([hR])\((t|x)\) = (.+?)\$/),f=js(m[3].replace(/t/g,'x')),[,a,b]=q.prompt.match(/\$(-?\d+) \\le [tx] \\le (-?\d+)\$/).map(Number),rate=(f(b)-f(a))/(b-a)
   if(q.typed)assert.equal(q.typed.value,rate);else assert.equal(Number(right.match(/\$(-?[\d.]+)\$/)[1]),rate,q.prompt)}
  if(n===19){const m=q.prompt.match(/\\dfrac\{(.+?)\}\{(.+?)\}\$/),part=js(q.prompt.includes('asymptotes')?m[2]:m[1]),xs=[...right.matchAll(/x = (-?[\d.]+)/g)].map(x=>Number(x[1]));assert.equal(xs.length,2)
   for(const x of xs)assert.ok(Math.abs(part(x))<0.05,`q19 ${q.prompt} ${right}`)}
  if(n===20){const m=q.prompt.match(/R\(t\) = (.+?)\$/),f=js(m[1].replace(/t/g,'x')),t=Number(right.match(/t = (-?[\d.]+)/)[1]),h=1e-4,d=x=>(f(x+h)-f(x-h))/(2*h),wantMax=q.prompt.includes('increasing to decreasing')
   assert.ok(Math.abs(d(t))<0.05,`q20 turning point ${q.prompt}`);assert.equal(d(t-0.3)>0,wantMax,`q20 direction`)}
  seen.add(q.prompt+key(q.choices)+key(q.graph??null)+key(q.table??null))
 }
 assert.ok(seen.size>60,`q${n} has variety (${seen.size})`)
}
assert.equal(parseTyped('-3/4'),-0.75);assert.equal(parseTyped('abc'),null)

// Report metadata never contains the name or class hour.
const meta=apcReportMetadata({stats:{1:{tries:4,own:3,helped:0,missed:1,run:3,best:3,gold:true,version:4,hints:0,triesToGold:4}},savers:{quarters:5,used:0},startedAt:Date.UTC(2026,11,15,14),finishedAt:Date.UTC(2026,11,15,15),reflection:{question:'How well can you do this?',confidence:4,difficulty:3}})
assert.ok(Object.values(meta.metadata).every(v=>typeof v==='string'));assert.equal(meta.score,1);assert.equal(meta.possible,20)
assert.ok(!JSON.stringify(meta).match(/name|hour/i),'no name or class hour in the MathBoard record')
console.log(`AP Precalculus EOC review: ${count} generated questions passed`)
