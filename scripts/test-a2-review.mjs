// A2 Transformation Sequence review bank: Stretches practice, Review, Sprint and Quiz question generators, scoring helpers,
// the go-word widget 5, the leaderboard rule for the Sprint (section c) and Spanish.
// Run: node --experimental-strip-types scripts/test-a2-review.mjs
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import katex from 'katex'
import * as R from '../src/lib/a2-review.ts'
import {checkGoWord,goWord,localDateKey} from '../src/lib/a2-go-word.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {practiceApps} from '../src/content/practice-apps.ts'
const tex=t=>katex.renderToString(t,{strict:'error',throwOnError:true})
// Every skill: 4+ distinct choices containing the answer, valid KaTeX, Spanish for every text choice
let checked=0
for(let seed=1;seed<160;seed++)for(const skill of R.reviewSkills)for(const i of [0,3,8]){
 const q=R.reviewQuestion(skill,seed*7919,i)
 assert.ok(q.choices.length>=4,`${skill} has at least 4 choices`)
 assert.equal(new Set(q.choices.map(c=>c.id)).size,q.choices.length,`${skill} choices are distinct`)
 assert.ok(q.choices.some(c=>c.id===q.answer),`${skill} answer is a choice`)
 if(q.display.kind==='tex')q.display.lines.forEach(tex)
 if(q.answerTex)tex(q.answerTex)
 for(const c of q.choices)if(c.text&&!/^[−\d]+$/.test(c.text))assert.notEqual(spanishText(c.text),c.text,`Spanish for "${c.text}"`)
 assert.notEqual(spanishText(q.prompt),q.prompt,`Spanish for "${q.prompt}"`)
 if(q.explain)assert.notEqual(spanishText(q.explain),q.explain,`Spanish for "${q.explain}"`)
 checked++
}
// Stretch problems: stretches only 2 or 3 (teacher rule), shrinks 1/2, 1/4, 3/4; the answer label matches a
const rng=R.seededRng(42)
for(let i=0;i<600;i++){const q=R.stretchQuestion(`t${i}`,rng),a=q.display.kind==='stretchGraph'?q.display.a:null;if(a!==null){assert.ok([2,3,.5,.25,.75].includes(Math.abs(a))||Math.abs(a)===1);assert.equal(q.answer,R.scaleLabel(a))}assert.doesNotMatch(q.answer,/factor of (3\/2|5\/2|4)\b/)}
assert.equal(R.scaleLabel(-2),'Reflected over the x-axis; then vertically stretched by a factor of 2')
assert.equal(R.scaleLabel(.25),'Vertically shrunk by a factor of 1/4')
// Sprint: 10 single moves, then 6 double, then 1–3 moves; equations and labels agree
const r2=R.seededRng(7)
for(let i=0;i<40;i++){const q=R.sprintQuestion(i,r2),n=q.answer.split('; then ').length;if(i<10)assert.equal(n,1);else if(i<16)assert.equal(n,2);else assert.ok(n>=1&&n<=3);assert.equal(q.choices.length,4)}
assert.equal(R.movesTex('quadratic',{r:true,s:2,h:3,k:-1}),'g(x)=-2(x-3)^2-1')
assert.equal(R.movesLabel({r:true,s:2,h:3,k:-1}),'Reflected over the x-axis; then vertically stretched by a factor of 2; then translated right 3 units; then translated down 1 unit')
assert.equal(R.movesTex('absolute',{r:false,s:.5,h:-2,k:0}),'g(x)=\\tfrac{1}{2}\\left|x+2\\right|')
// Quiz: 20 questions in teaching order, reproducible from the seed
const quiz=R.quizQuestions(123);assert.equal(quiz.length,20);assert.equal(R.quizLength,20);assert.deepEqual(R.quizQuestions(123),quiz);assert.equal(new Set(quiz.map(q=>q.id)).size,20)
assert.deepEqual([...new Set(quiz.map(q=>q.skill))],R.reviewSkills)
// Mixed review covers all seven skills in each block of seven
for(let b=0;b<5;b++)assert.equal(new Set(Array.from({length:7},(_,i)=>R.mixedSkill(99,b*7+i))).size,7)
// Go word widget 5 (Sprint) differs from the lesson widgets
const d=new Date(2026,11,4),key=localDateKey(d);assert.ok(checkGoWord(goWord(key,'3',5),'3',5,d));assert.notEqual(goWord(key,'3',5)+goWord(key,'3',1),goWord(key,'3',1)+goWord(key,'3',1))
// Leaderboard rule accepts the Sprint section
const rules=JSON.parse(readFileSync(new URL('../docs/apcalc-survey.rules.json',import.meta.url),'utf8')).rules.a2LessonBoard.$id.section['.validate'];assert.match(rules,/'c'/)
// Directory cards
for(const slug of ['beta/a2-stretch-reflect','beta/a2-transformations-review','beta/a2-transformation-sprint','beta/a2-transformations-quiz'])assert.ok(practiceApps.some(a=>a.slug===slug&&a.category==='Transformations'),slug)
console.log(`Passed: ${checked} generated review questions across 7 skills (choices, KaTeX, Spanish), stretch values, Sprint stages, 20-question quiz, mixed review, go word 5, leaderboard rule, cards.`)

// Quiz-level review sections (December 4): same question types as the quiz, harder sections always multi-move
{
 assert.deepEqual(R.quizLevelSections,['quizStyle','graphTwo','equationMulti','notationCombined'])
 for(let seed=1;seed<=40;seed++){
  const quiz=R.quizQuestions(seed*31)
  for(let i=0;i<40;i++){
   const qs=R.quizLevelQuestion('quizStyle',seed*31,i);assert.equal(qs.skill,quiz[i%20].skill,'quiz practice follows the quiz order')
   for(const section of R.quizLevelSections){const q=R.quizLevelQuestion(section,seed,i);assert.ok(q.choices.some(c=>c.id===q.answer),`${section} answer present`);assert.equal(new Set(q.choices.map(c=>c.id)).size,q.choices.length,`${section} distinct choices`)
    if(section!=='quizStyle')assert.ok(q.answer.includes('; then'),`${section} must have two or more moves: ${q.answer}`)
    if(q.display.kind==='tex')q.display.lines.forEach(t=>tex(t))}
  }
 }
 console.log('Quiz-level review sections: quiz order, multi-move challenges, distinct choices.')
}
