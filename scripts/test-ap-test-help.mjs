import assert from 'node:assert/strict'
import katex from 'katex'
import {reviewDeck,freshReview,recordReviewAnswer,reviewTotals,saveReview,loadReview,validReview} from '../src/lib/ap-test-review.ts'
import {helpFor,recordHelp,helpCounts,freshHelpView,readHelpView} from '../src/lib/ap-test-review-help.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {reviewMathTex} from '../src/lib/ap-test-review-presentation.ts'
const ids={first:'Help',last:'Student',hour:'3'},seen=new Set()
for(const version of[1,2])for(const q of reviewDeck(42,version)){
 const help=helpFor(q);assert.equal(help.hints.length,2);assert(help.steps.length>=3)
 for(const text of [...help.hints,...help.steps.flatMap(s=>[s.label,s.explanation])])assert.notEqual(spanishText(text),text,`Missing Spanish: ${text}`)
 for(const step of help.steps)for(const lang of ['en','es']){
  const tex=reviewMathTex(step.tex,lang==='es'?spanishText:undefined);katex.renderToString(tex,{throwOnError:true})
  for(const [,text]of step.tex.matchAll(/\\text\{([^}]+)\}/g))assert.notEqual(spanishText(text),text,`Math label: ${text}`)
 }
 seen.add(q.id)
}
assert.equal(seen.size,33)
for(const version of[1,2])for(let seed=0;seed<64;seed++){
 let p={...freshReview(seed),version},old=saveReview(p,ids),base=reviewTotals(p)
 assert.equal(saveReview({...p,help:Array(24).fill(0)},ids),old)
 for(let index=0;index<24;index++){
  p={...p,index};p=recordHelp(p,index%2?'hint':'solution');p=recordHelp(p,index%2?'hint':'solution')
  if(index%3===0)p=recordHelp(p,'hint')
  assert(validReview(p));assert.deepEqual(reviewTotals(p),base)
  const code=saveReview(p,ids),restored=loadReview(code,ids)
  assert.deepEqual(restored.help,p.help);assert.equal(restored.index,index);assert.deepEqual(reviewTotals(restored),base)
  assert.deepEqual(loadReview(code.toLowerCase().replaceAll('-','-\n'),ids).help,p.help)
  assert.throws(()=>loadReview(code.slice(0,-1)+(code.endsWith('2')?'3':'2'),ids))
 }
 const counts=helpCounts(p);assert.equal(counts.hints,16);assert.equal(counts.solutions,12)
 const before=[...p.help],d=reviewDeck(seed,version);p=recordReviewAnswer(p,d[p.index].answer);assert.deepEqual(p.help,before);assert.equal(reviewTotals(p).firstCorrect,1)
 const other=saveReview({...freshReview(seed+100),version},ids);assert.throws(()=>loadReview(other+'~H1-'+saveReview(p,ids).split('~H1-')[1],ids))
}
assert(readHelpView(undefined));assert.equal(readHelpView({...freshHelpView(),scrollTop:-1}),null);assert.equal(readHelpView({...freshHelpView(),mode:'nope'}),null)
assert.deepEqual(readHelpView({mode:'steps',hint:0,step:2,playing:true,elapsed:400,startedAt:1000}),{mode:'solution',hint:0,scrollTop:0})
assert.deepEqual(readHelpView({mode:'solution',hint:0,scrollTop:500}),{mode:'solution',hint:0,scrollTop:500})
console.log('Written solutions: complete bilingual reasoning for all 33 current/legacy items; correct math/KaTeX; help history, 3,072 code round trips, unchanged scores and legacy replay restoration passed.')
