// node --experimental-strip-types scripts/test-eoc-a2-review.mjs
import assert from 'node:assert/strict'
import katex from 'katex'
import {reviewQuestion,questionCount,concepts,ruleForQuestion,typedCorrect,parseTyped} from '../src/lib/eoc-a2-review.ts'

assert.equal(concepts.length,questionCount)
assert.equal(ruleForQuestion.length,questionCount)
const tex=text=>{const parts=String(text).split(/(?<!\\)\$/);for(let i=1;i<parts.length;i+=2)katex.renderToString(parts[i],{throwOnError:true});assert.equal(parts.length%2,1,`unbalanced $ in ${text}`)}
const key=c=>JSON.stringify(c)
let count=0
for(let n=1;n<=questionCount;n++){
 const seen=new Set()
 for(let seed=1;seed<=60;seed++)for(let v=0;v<12;v++){
  const q=reviewQuestion(n,seed*7919,v);count++
  assert.equal(q.n,n);tex(q.prompt);assert.ok(!/[^\d.]1x/.test(q.prompt),`q${n} no 1x: ${q.prompt}`);q.hints.forEach(tex);q.solution.forEach(tex);q.choices.forEach(c=>c.text&&tex(c.text))
  if(n===3||n===4)assert.ok(!q.desmosHints?.length,`q${n} has no Desmos hint`)
  else{assert.ok(q.desmosHints?.length>=2,`q${n} has Desmos hints`);q.desmosHints.forEach(tex);assert.ok(q.desmosHints.every(h=>!/undefined|NaN/.test(h)),`q${n} Desmos hint text`)}
  if(q.typed){
   assert.equal(q.choices.length,0);assert.ok(Number.isFinite(q.typed.value),`q${n} typed value`)
  }else{
   assert.equal(q.choices.length,4,`q${n} has four choices`)
   assert.ok(q.answer>=0&&q.answer<4)
   assert.equal(new Set(q.choices.map(key)).size,4,`q${n} distinct choices: ${q.choices.map(key).join(' | ')}`)
  }
  for(const g of [q.graph,...q.choices.map(c=>c.graph)].filter(Boolean)){
   if(g.kind==='numberline')assert.ok(Math.abs(g.boundary)<=9,`q${n} boundary on line`)
   else for(const p of g.points??[])assert.ok(Math.abs(p.x)<=g.range&&Math.abs(p.y)<=g.range,`q${n} point in window`)
  }
  if(q.table)assert.ok(q.table.columns[1].every(v=>Number(v)>0),`q${n} table stays positive ${q.table.columns[1]}`)
  seen.add(q.prompt+key(q.choices))
 }
 assert.ok(seen.size>100,`q${n} has variety (${seen.size})`)
}

// Mathematical spot checks
for(let seed=1;seed<400;seed++){
 // Q1: the correct graph satisfies the inequality on both sides of the boundary
 const q1=reviewQuestion(1,seed,0),g=q1.choices[q1.answer].graph,m=q1.prompt.match(/\$(-\d)\((.+)\) (<|>|\\le|\\ge) (-?\d+)\$/)
 assert.ok(m,q1.prompt)
 const a=Number(m[1]),inner=m[2].replace(/(\d)x/,'$1*x').replace(/^x/,'1*x').replace(/ /g,''),op=m[3],d=Number(m[4])
 const f=x=>a*Function('x',`return ${inner}`)(x),holds=x=>op==='<'?f(x)<d:op==='>'?f(x)>d:op==='\\le'?f(x)<=d:f(x)>=d
 const inside=g.dir==='left'?g.boundary-0.5:g.boundary+0.5,outside=g.dir==='left'?g.boundary+0.5:g.boundary-0.5
 assert.ok(holds(inside)&&!holds(outside),`q1 ${q1.prompt}`)
 assert.equal(holds(g.boundary),!g.open,`q1 endpoint ${q1.prompt}`)
 // Q10, Q12, Q16 typed answers
 for(const n of [10,12,16,17,18]){const q=reviewQuestion(n,seed,1);if(q.typed){assert.ok(typedCorrect(q,String(q.typed.value)),`q${n} accepts its value`);assert.ok(!typedCorrect(q,String(q.typed.value+1)))}}
 // Q13 roots really are zeros
 const q13=reviewQuestion(13,seed,2),[,sB,nB,sC]=q13.prompt.match(/x\^2 ([+-]) (\d*)x ([+-] \d+)/),B=Number(sB+(nB||'1')),C=Number(sC.replace(/ /g,'')),roots=q13.choices[q13.answer].text.match(/-?\d+/g).map(Number)
 for(const x of roots)assert.equal(x*x+B*x+C,0,q13.prompt)
}
assert.equal(parseTyped('-3/4'),-0.75);assert.equal(parseTyped('x = 2.5'),2.5);assert.equal(parseTyped('f(-2)=7'),7);assert.equal(parseTyped('abc'),null)
const third={typed:{value:1/3}};assert.ok(typedCorrect(third,'1/3'));assert.ok(typedCorrect(third,'0.33'));assert.ok(!typedCorrect(third,'0.3'))
console.log(`EOC Algebra 2 review: ${count} generated questions passed`)
