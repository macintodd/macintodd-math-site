// node --experimental-strip-types scripts/test-pc-final-review.mjs
import assert from 'node:assert/strict'
import katex from 'katex'
import {reviewQuestion,questionCount,concepts,ruleForQuestion,typedCorrect,parseTyped,famValue} from '../src/lib/pc-final-review.ts'

assert.equal(concepts.length,questionCount)
assert.equal(ruleForQuestion.length,questionCount)
const tex=text=>{const parts=String(text).split(/(?<!\\)\$/);assert.equal(parts.length%2,1,`unbalanced $ in ${text}`);for(let i=1;i<parts.length;i+=2)katex.renderToString(parts[i],{throwOnError:true})}
const clean=text=>assert.ok(!/undefined|NaN|Infinity|\[object|\+ -|- -|\^1(?!\d)|[^\d.]1x|[a-z)] [+-] 0(?![.\d])/.test(text),`clean text: ${text}`)
const key=c=>JSON.stringify(c)
let count=0
for(let n=1;n<=questionCount;n++){
 const seen=new Set()
 for(let seed=1;seed<=60;seed++)for(let v=0;v<12;v++){
  const q=reviewQuestion(n,seed*7919,v);count++
  assert.equal(q.n,n)
  for(const t of [q.prompt,...q.hints,...q.solution,...(q.desmosHints??[]),...q.choices.map(c=>c.text??'')]){tex(t);clean(t)}
  if(q.typed){
   assert.equal(q.choices.length,0);assert.ok(Number.isFinite(q.typed.value),`q${n} typed value`)
   assert.ok(typedCorrect(q,q.typed.display??String(q.typed.value)),`q${n} accepts its own display ${q.typed.display} for ${q.typed.value}`)
   assert.ok(!typedCorrect(q,String(q.typed.value+1)))
   katex.renderToString(q.typed.label,{throwOnError:true})
  }else{
   assert.ok(q.choices.length===3||q.choices.length===4,`q${n} choice count`)
   assert.ok(q.answer>=0&&q.answer<q.choices.length)
   assert.equal(new Set(q.choices.map(key)).size,q.choices.length,`q${n} distinct choices: ${q.choices.map(key).join(' | ')}`)
  }
  for(const g of [q.graph,...q.choices.map(c=>c.graph)].filter(Boolean)){
   for(const p of g.points??[])assert.ok(Math.abs(p.x)<=g.range&&Math.abs(p.y)<=g.range,`q${n} point in window`)
   for(const c of g.curves)for(const p of g.points??[]){/* marked points lie on the curve */const y=famValue(c,p.x);if(g.curves.length===1)assert.ok(Math.abs(y-p.y)<1e-9,`q${n} point (${p.x},${p.y}) on curve`)}
  }
  if(q.table)for(const row of q.table.rows)assert.ok(row.values.every(v=>v!==''&&!/NaN|undefined/.test(v)))
  seen.add(q.prompt+key(q.choices))
 }
 assert.ok(seen.size>60,`q${n} has variety (${seen.size})`)
}
assert.equal(parseTyped('-3/4'),-0.75);assert.equal(parseTyped('x = 2.5'),2.5);assert.equal(parseTyped('f(-2)=7'),7);assert.equal(parseTyped('abc'),null)
console.log(`Precalculus final review: ${count} generated questions passed`)
