// A2 Transformations Lesson (four widgets): scores, equation lines, question generators, conclusions that match the
// data sheets, the teacher go word, saved progress on the device, and Spanish.
// Run: node --experimental-strip-types scripts/test-a2-lesson.mjs
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import katex from 'katex'
import * as L from '../src/lib/a2-lesson.ts'
import * as G from '../src/lib/a2-go-word.ts'
import * as P from '../src/lib/local-progress.ts'
import {lessonBridgeBootstrap} from '../src/lib/mathboard/lesson-bridge.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'

// Four widgets, each with its own route and data sheet
assert.deepEqual(L.sectionOrder.map(s=>L.sections[s].slug),['beta/a2-vertical-translations','beta/a2-horizontal-translations','beta/a2-reflections','beta/a2-vertical-stretches'])
assert.equal(L.widgetTitle('r'),'Transformations Lesson 3: Reflections');assert.equal(L.headlineTitle('s'),'4. Vertical Stretches and Shrinks')
assert.equal(L.sheetUrl('k'),'/materials/algebra-2/a2-transformations-lesson/1-vertical-translations-data-sheet.pdf')
for(const s of L.sectionOrder)assert.ok(readFileSync(new URL(`../public${L.sheetUrl(s)}`,import.meta.url)).length>1000,s)
assert.equal(L.sectionBySlug('beta/a2-reflections'),'r')
// Score: 6 for the guided steps + 1 per 4 speed points, up to 4
assert.equal(L.sectionScore(true,0),6);assert.equal(L.sectionScore(true,7),7);assert.equal(L.sectionScore(true,40),10)

const tex=t=>katex.renderToString(t,{throwOnError:true,strict:'error',trust:false})
const plain=t=>t.replace(/\\textcolor\{#[0-9a-f]{6}\}/g,'').replace(/[{}]/g,'')
// Equation lines: = and signs black; h shows the sign emphasis f(x − (−2)) before (x + 2)
assert.ok(L.sectionLines('k','quadratic',3).equation.includes('\\textcolor{#111111}{=}'))
assert.equal(plain(L.sectionLines('k','quadratic',-3).equation),'g(x)=x^2-3')
assert.equal(plain(L.sectionLines('h','quadratic',-2).values),'g(x)=f(x-(-2))')
assert.equal(plain(L.sectionLines('h','quadratic',-2).equation),'g(x)=\\left(x+2\\right)^2')
assert.equal(plain(L.sectionLines('r','absolute',-1).equation),'g(x)=-\\left|x\\right|')
assert.equal(plain(L.sectionLines('s','quadratic',.5).equation),'g(x)=\\tfrac12x^2')
assert.equal(L.lineLabels.values,'“f” notation equation')
for(const sec of L.sectionOrder)for(const f of ['absolute','quadratic'])for(const v of L.sliderValues[sec])Object.values(L.sectionLines(sec,f,v)).forEach(tex)
assert.deepEqual(L.lessonVars('r',-1),{a:-1,b:1,h:0,k:0});assert.deepEqual(L.lessonVars('h',3),{a:1,b:1,h:3,k:0})

// Generators: the answer is always a choice, choices are distinct, and the target is on the control
let seed=7;const rng=()=>{seed=seed*16807%2147483647;return seed/2147483647}
for(let i=0;i<2000;i++)for(const sec of L.sectionOrder){
 const family=i%2?'quadratic':'absolute'
 for(const index of [0,1]){
  const q=L.lessonQuestion(sec,index,family,i,rng),ids=q.choices.map(c=>c.id)
  assert.ok(ids.includes(q.answer),q.id);assert.equal(new Set(ids).size,ids.length,q.id);assert.ok(L.sliderValues[sec].includes(q.target.value),q.id)
  assert.ok(!/green|purple|gold|blue/i.test(q.prompt),'no color words: '+q.prompt)
  if(sec==='k'||sec==='h')assert.ok(index===0?q.target.value>0:q.target.value<0)
  if(sec==='r'){assert.equal(q.target.value,-1);assert.equal(q.target.control,'toggle');assert.equal(q.family,index?L.otherParent(family):family)}
  if(sec==='s')assert.ok(index===0?q.target.value>1:q.target.value>0&&q.target.value<1)
  const task=L.writeTask(sec,index,q,family);assert.equal(task.items.length,4);assert.ok(task.message.includes(`Question ${index+1}`))
 }
 const g=L.speedGraph(sec,'t',i%6,rng),gids=g.equationChoices.map(c=>c.id)
 assert.ok(gids.includes(g.answer));assert.equal(new Set(gids).size,gids.length);assert.equal(gids.length,i%6<2?2:i%6<4?3:4);gids.forEach(tex)
 assert.equal(g.answer,L.eqTex(g.family,{a:g.vars.a,h:g.vars.h,k:g.vars.k}))
 for(const which of [1,2]){const w=L.warmUp(sec,which,family,rng);assert.equal(w.equationChoices.length,4);assert.ok(w.equationChoices.some(c=>c.id===w.answer))}
}
assert.equal(L.writeTask('k',0,{...L.lessonQuestion('k',0,'quadratic',1,rng),target:{key:'k',value:6}},'quadratic').message,'Write your k value of 6 in Question 1 on your data sheet, answer the question, and graph the parent function f(x) and the translated function g(x).')

// Conclusions: fixed, numbered, and worded exactly like side 2 of each data sheet
const sheetScript=readFileSync(new URL('./create-a2-transformations-data-sheets.py',import.meta.url),'utf8').replace(/\\u00b2/g,'²').replace(/\\u00b7/g,'·')
for(const sec of L.sectionOrder){
 const qs=L.sectionClosing(sec,rng);assert.equal(qs.length,7)
 for(const q of qs){const ids=q.choices.map(c=>c.id);assert.ok(ids.includes(q.answer));assert.equal(new Set(ids).size,4);q.choices.forEach(c=>c.tex&&tex(c.tex))}
 assert.deepEqual(qs.map(q=>q.prompt),L.conclusionSheet(sec))
 for(const line of L.conclusionSheet(sec))assert.ok(sheetScript.includes(`'${line.replace(/−/g,'-')}'`),`data sheet is missing: ${line}`)
 const lists=L.sheetChecklists(sec);assert.ok(lists.side1.length>=5&&lists.side2.length>=5)
}

// Go word: same word for the same date, hour and widget; checked without case or spaces
const day=new Date(2026,11,3,9,30)
assert.equal(G.localDateKey(day),'2026-12-03')
const word=G.goWord('2026-12-03','3',1);assert.ok(G.goWords.includes(word))
assert.ok(G.checkGoWord(` ${word.toLowerCase()} `,'3',1,day));assert.ok(!G.checkGoWord(word,'3',1,new Date(2026,11,4,9)))
const hours=new Set(Array.from({length:8},(_,h)=>G.goWord('2026-12-03',String(h+1),1)));assert.ok(hours.size>=6,'hours mostly get different words')
assert.ok(lessonBridgeBootstrap.includes('a2-go-word'))

// Saved progress: on this device only, until finished or 7 days
const store=new Map();globalThis.localStorage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k),key:i=>[...store.keys()][i]??null,get length(){return store.size}}
const t0=Date.UTC(2026,11,3)
assert.ok(P.saveProgress('beta/a2-reflections',{step:'q1'},t0))
assert.deepEqual(P.loadProgress('beta/a2-reflections',t0+3*864e5).data,{step:'q1'})
P.saveProgress('beta/a2-reflections',{step:'q2'},t0+6*864e5) // a later save does not extend the 7 days
assert.equal(P.loadProgress('beta/a2-reflections',t0+7*864e5+1),null);assert.equal(store.size,0)
P.saveProgress('beta/a2-reflections',{step:'q1'},t0);P.clearProgress('beta/a2-reflections');assert.equal(P.loadProgress('beta/a2-reflections',t0),null)

// Spanish: fixed and numbered strings
for(const [en,es] of [['1. Vertical Translations','1. Traslaciones verticales'],['Every point moves left 3 units','Todos los puntos se mueven 3 unidades hacia la izquierda'],['Set the slider: h = −2','Ajusta el control: h = −2'],['Cancel','Cancelar'],['Welcome, Ava!','¡Te damos la bienvenida, Ava!'],['Your badge is','Tu insignia es'],['Go word','Palabra de inicio']])assert.equal(spanishText(en),es)
for(const sec of L.sectionOrder){for(const q of L.sectionClosing(sec,rng)){assert.notEqual(spanishText(q.prompt),q.prompt,q.prompt);assert.notEqual(spanishText(q.explain),q.explain,q.explain)}}

// Badges: 12 colors × 28 icons, no card suits; a class period never repeats a badge until all are used
{const B=await import('../src/lib/a2-lesson-board.ts')
 assert.equal(B.allBadges.length,12*28);for(const suit of ['Heart','Diamond','Club','Spade'])assert.ok(!B.badgeIcons.includes(suit))
 const taken=new Set();for(let i=0;i<40;i++){const b=B.pickFreeBadge(taken,rng);assert.ok(!taken.has(B.badgeKey(b)));taken.add(B.badgeKey(b))}
 const all=new Set(B.allBadges.map(B.badgeKey));const last=B.allBadges[7];const almost=new Set([...all].filter(k=>k!==B.badgeKey(last)));assert.deepEqual(B.pickFreeBadge(almost,rng),last)
 assert.deepEqual(B.parseBadgeKey('Sky-Tulip'),{color:'Sky',icon:'Tulip'});assert.equal(B.parseBadgeKey('Sky-Spade'),null)
 assert.deepEqual(['1','2','3','4','8'].map(B.ordinalHour),['1st','2nd','3rd','4th','8th'])
 assert.equal(B.schoolYearStart(new Date(2026,11,4).getTime()),new Date(2026,7,1).getTime());assert.equal(B.schoolYearStart(new Date(2027,4,20).getTime()),new Date(2026,7,1).getTime());assert.equal(B.schoolYearLabel(new Date(2026,11,4).getTime()),'2026–27')
 const entries={old:{points:30,best:9,startedAt:new Date(2025,10,1).getTime(),updatedAt:1},now:{points:12,best:4,startedAt:new Date(2026,9,1).getTime(),updatedAt:2}}
 assert.deepEqual(B.allTimeRecords(entries,'points').map(r=>r.id),['old','now']);assert.deepEqual(B.allTimeRecords(entries,'points',5,B.schoolYearStart(new Date(2026,11,4).getTime())).map(r=>r.id),['now'])
 const rules=JSON.parse((await import('node:fs')).readFileSync(new URL('../docs/apcalc-survey.rules.json',import.meta.url),'utf8')).rules.a2LessonBadges.$day.$hour.$badge
 assert.match(rules['.write'],/!data\.exists\(\)/)}

// Stretch slider: to-scale ticks −3…3 with 0, quarters inside (−1, 1), halves outside; fractions print as fractions
{assert.deepEqual(L.sliderValues.s,[-3,-2.5,-2,-1.5,-1,-.75,-.5,-.25,0,.25,.5,.75,1,1.5,2,2.5,3])
 assert.deepEqual([.25,-.75,1.5,-2.5,.3,2].map(L.numText),['1/4','−3/4','3/2','−5/2','0.3','2'])
 assert.equal(L.numTex(.75),'\\tfrac{3}{4}');assert.equal(L.numTex(-1.5),'-\\tfrac{3}{2}')
 for(let i=0;i<400;i++){const q=L.lessonQuestion('s',0,'quadratic',i);assert.ok([2,3].includes(q.target.value),'Q1 stretch uses only 2 or 3')}
 assert.ok(L.stretchCaption(0).zero);assert.match(L.stretchCaption(.5).text,/shrink/);assert.match(L.stretchCaption(1.5).text,/stretch/);assert.match(L.stretchCaption(-.25).text,/shrink and a reflection/)
 assert.equal(L.plainEquation('quadratic',{a:.75}),'g(x) = (3/4)x²');assert.equal(L.plainEquation('absolute',{a:-1.5}),'g(x) = −(3/2)|x|')
 for(const v of [0,.3,-1.7])Object.values(L.sectionLines('s','quadratic',v)).forEach(t=>katex.renderToString(t,{strict:'error'}))}
console.log('a2 lesson checks passed')
