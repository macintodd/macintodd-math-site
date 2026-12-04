import assert from 'node:assert/strict'
import katex from 'katex'
import {questionCount,questionSkills,solveSign,sketchValue,testReviewQuestion} from '../src/lib/rational-test-review.ts'

const tex=s=>katex.renderToString(s,{throwOnError:true,displayMode:true})
const inline=s=>{const parts=s.split('$');assert.equal(parts.length%2,1,`unbalanced $ in: ${s}`);parts.forEach((p,i)=>{if(i%2)tex(p)})}
assert.equal(questionSkills.length,questionCount)

// Known cases from the classroom method
assert.equal(solveSign(-2,[{root:-1,power:2,den:false},{root:3,power:1,den:false},{root:7,power:1,den:true}],'\\le'),'(-\\infty, 3]\\cup (7, \\infty)')
assert.equal(solveSign(1,[{root:2,power:1,den:false},{root:-3,power:1,den:true}],'>'),'(-\\infty, -3)\\cup (2, \\infty)')
assert.equal(solveSign(1,[{root:2,power:1,den:false},{root:-3,power:1,den:true}],'\\le'),'(-3, 2]')

let checked=0
for(let n=1;n<=questionCount;n++)for(let seed=1;seed<=60;seed++)for(let index=0;index<4;index++){
 const q=testReviewQuestion(n,seed*7919,index)
 assert.equal(q.n,n);assert.equal(q.choices.length,4,`#${n} needs four choices`)
 assert.ok(q.answer>=0&&q.answer<4,`#${n} answer index`)
 assert.equal(new Set(q.choices).size,4,`#${n} duplicate choices: ${q.choices.join(' | ')}`)
 const all=[q.prompt,q.after??'',...q.choices,...q.hints,...q.solution].join(' ')
 assert.ok(!/(?<!is )undefined|NaN|Infinity(?![a-z])|\+-|--/.test(all.replace(/\\infty/g,'')),`#${n} bad text: ${all}`)
 ;[q.prompt,q.after??'',...q.choices,...q.hints,...q.solution].forEach(inline)
 q.givens.forEach(tex)
 if(q.graph){const g=q.graph;assert.ok(Math.abs(g.a)<=4&&Math.abs(g.k)<=4,`#${n} graph window`);if(g.hole!==undefined){assert.notEqual(g.hole,g.a);assert.ok(Math.abs(sketchValue(g,g.hole))<=5.5,`#${n} hole visible`)}}
 assert.deepEqual(testReviewQuestion(n,seed*7919,index),q,'deterministic')
 checked++
}

// Spot-check the mathematics of each type
for(let seed=1;seed<=200;seed++){
 const q4=testReviewQuestion(4,seed,0),g=q4.graph,side=q4.after.includes('^{+}')?1:-1,y=sketchValue(g,g.a+side*1e-6)
 assert.equal(q4.choices[q4.answer],y>0?'$\\infty$':'$-\\infty$')
 const q5=testReviewQuestion(5,seed,0);assert.equal(q5.choices[q5.answer],`$${q5.graph.k}$`)
 const q6=testReviewQuestion(6,seed,0);assert.equal(q6.choices[q6.answer],`$${sketchValue(q6.graph,q6.graph.hole)}$`)
 const q7=testReviewQuestion(7,seed,0);assert.ok(q7.graph.c<0,'rising branches only')
 const q9=testReviewQuestion(9,seed,0),h=q9.graph;assert.equal(h.k,1)
 const q17=testReviewQuestion(17,seed,0);assert.ok(Number.isInteger(Number(q17.choices[q17.answer].replaceAll('$',''))))
}
// Question 1: the correct choice matches the degree rule shown in the worked solution
for(let seed=1;seed<=200;seed++){const q=testReviewQuestion(1,seed,0),has=q.solution.slice(0,3).map(s=>!s.includes('no horizontal'));const names=['I','II','III'].filter((_,i)=>has[i]);const text=q.choices[q.answer];assert.ok(names.length===3?text==='I, II, and III':text===`${names.join(' and ')} only`,`${text} vs ${names}`)}

console.log(`Rational test review: ${checked} generated questions verified across ${questionCount} question types.`)
