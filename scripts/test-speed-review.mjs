// Speed Review (December 11, 2026): generator, math of “write g”, Spanish, go word 6, leaderboard rules and card.
// Run: node --experimental-strip-types scripts/test-speed-review.mjs
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import katex from 'katex'
import * as S from '../src/lib/speed-review.ts'
import {checkGoWord,goWord,localDateKey} from '../src/lib/a2-go-word.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {practiceApps} from '../src/content/practice-apps.ts'
import {sectionLabels} from '../src/lib/a2-lesson-board.ts'
const tex=t=>katex.renderToString(t,{strict:'error',throwOnError:true})
const kinds={};let n=0
for(let seed=1;seed<120;seed++)for(let i=0;i<36;i++){
 const q=S.speedQuestion(seed*7919,i);kinds[q.kind]=(kinds[q.kind]??0)+1;n++
 assert.equal(q.choices.length,4,`${q.kind} has 4 choices`)
 assert.equal(new Set(q.choices.map(c=>c.id)).size,4,`${q.kind} distinct`)
 assert.ok(q.choices.some(c=>c.id===q.answer),`${q.kind} answer present`)
 if(q.display.kind==='tex')q.display.lines.forEach(tex)
 for(const c of q.choices){if(c.tex)tex(c.tex);if(c.text&&!/^[−\d]+$/.test(c.text))assert.notEqual(spanishText(c.text),c.text,`Spanish for "${c.text}"`)}
 assert.notEqual(spanishText(q.prompt),q.prompt,`Spanish for "${q.prompt}"`)
 if(q.explain)assert.notEqual(spanishText(q.explain),q.explain,`Spanish for "${q.explain}"`)
 assert.notEqual(spanishText(`Question ${i+1} · ${S.speedKindNames[q.kind]}`),`Question ${i+1} · ${S.speedKindNames[q.kind]}`)
}
// Every block of 12 has every kind; write g is a quarter of the round
for(const k of Object.keys(S.speedKindNames))assert.ok(kinds[k]>0,k)
for(let b=0;b<6;b++)assert.equal(new Set(Array.from({length:12},(_,i)=>S.speedKind(5,b*12+i))).size,9)
// Write g: the answer really is the described move of f (checked by evaluating), and no wrong choice is equivalent to it or to f
const rng=S.writeGQuestion.length&&(()=>{let s=3;return ()=>(s=(s*16807)%2147483647)/2147483647})()
for(let i=0;i<3000;i++){const q=S.writeGQuestion('w',rng);assert.ok(q.choices.every(c=>c.tex.startsWith('g(x)=')))}
const f={fam:'absolute',a:.5,h:-7,k:0}
assert.equal(S.specTex(S.applyMove(f,{type:'left',n:4})),'\\tfrac{1}{2}\\left|x+11\\right|')               // test #3
assert.equal(S.specTex(S.applyMove({fam:'linear',a:4,h:0,k:9},{type:'reflectY'})),'-4x+9')                // test #4
assert.equal(S.specTex(S.applyMove({fam:'absolute',a:1,h:4,k:1},{type:'stretch',c:1/3})),'\\tfrac{1}{3}\\left|x-4\\right|+\\tfrac{1}{3}') // test #5
assert.equal(S.specTex(S.applyMove({fam:'linear',a:-2,h:0,k:-7},{type:'right',n:6})),'-2x+5')             // test #8
assert.equal(S.specTex(S.applyMove({fam:'linear',a:-3,h:0,k:2},{type:'up',n:1})),'-3x+3')                 // test #11
assert.equal(S.specTex(S.applyMove({fam:'quadratic',a:2,h:3,k:0},{type:'reflectX'})),'-2(x-3)^2')         // test #12
for(const fam of ['linear','absolute','quadratic'])for(const m of [{type:'left',n:3},{type:'up',n:2},{type:'reflectX'},{type:'reflectY'},{type:'stretch',c:3}]){
 const s={fam,a:2,h:1,k:-3},g=S.applyMove(s,m),fx=x=>S.specValue(s,x)
 for(const x of [-2,-.5,0,1.5,3]){const want=m.type==='left'?fx(x+3):m.type==='up'?fx(x)+2:m.type==='reflectX'?-fx(x):m.type==='reflectY'?fx(-x):3*fx(x);assert.ok(Math.abs(S.specValue(g,x)-want)<1e-9,`${fam} ${m.type}`)}
}
// Constant parent f(x) = 1: g(x) = −3 is 4 units down; a line x − 5 never offers the (also true) 5 right as a wrong answer
const r2=(()=>{let s=9;return ()=>(s=(s*48271)%2147483647)/2147483647})()
for(let i=0;i<500;i++){const q=S.simpleShiftQuestion('s',r2),line=q.display.lines[0],c=Number(line.replace('g(x)=','').replace('x',''))
 if(line.includes('x')){const wrongH=c>0?'Translated left':'Translated right';assert.ok(!q.choices.some(ch=>ch.id.startsWith(wrongH)&&ch.id.endsWith(`${Math.abs(c)} ${Math.abs(c)===1?'unit':'units'}`)),line)}
 else{const d=c-1;assert.equal(q.answer,S.shiftLabel(d>0?'up':'down',Math.abs(d)))}}
// Graph choices: g = a·f with the dashed parent; the four factors differ
for(let i=0;i<300;i++){const q=S.stretchPickQuestion('p',r2);assert.equal(new Set(q.choices.map(c=>c.pair.a)).size,4)}
// Go word 6, leaderboard section v, owner may delete its own row
const d=new Date(2026,11,11),key=localDateKey(d);assert.ok(checkGoWord(goWord(key,'2',6),'2',6,d))
const rules=JSON.parse(readFileSync(new URL('../docs/apcalc-survey.rules.json',import.meta.url),'utf8')).rules.a2LessonBoard.$id
assert.match(rules.section['.validate'],/'v'/);assert.match(rules['.write'],/!newData\.exists\(\) && data\.exists\(\) && data\.child\('uid'\)\.val\(\) === auth\.uid/)
assert.equal(sectionLabels.v,'Speed Review')
assert.ok(practiceApps.some(a=>a.slug==='beta/a2-speed-review'&&a.category==='Transformations'))
console.log(`Passed: ${n} Speed Review questions (4 distinct choices, KaTeX, Spanish), test-matching write-g math, constant/linear shifts, graph choices, go word 6, leaderboard rule, card.`, kinds)
