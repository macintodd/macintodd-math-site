// A2 Transformations Lesson: access codes, scores, equation lines, question generators and Spanish.
// Run: node --experimental-strip-types scripts/test-a2-lesson.mjs
import assert from 'node:assert/strict'
import katex from 'katex'
import * as L from '../src/lib/a2-lesson.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'

// Access codes: section letter + letter sum of first and last name (A = 1 … Z = 26)
assert.equal(L.nameSum('Ava','Lee'),46)
assert.equal(L.accessCode('h','Ava','Lee'),'H-46')
assert.equal(L.readAccessCode(' h 46 ','Ava','Lee'),'h')
assert.equal(L.readAccessCode('A46','Ava','Lee'),'a')
assert.equal(L.readAccessCode('H-47','Ava','Lee'),null)
// Score: 6 for the guided steps + 1 per 4 speed points, up to 4
assert.equal(L.sectionScore(true,0),6);assert.equal(L.sectionScore(true,7),7);assert.equal(L.sectionScore(true,40),10)

const tex=t=>katex.renderToString(t,{throwOnError:true,strict:'error',trust:false})
const plain=t=>t.replace(/\\textcolor\{#[0-9a-f]{6}\}/g,'').replace(/[{}]/g,'')
// Equation lines: = and signs black; h shows the sign emphasis f(x − (−2)) before (x + 2)
assert.ok(L.sectionLines('k','quadratic',3).equation.includes('\\textcolor{#111111}{=}'))
assert.equal(plain(L.sectionLines('k','quadratic',-3).equation),'g(x)=x^2-3')
assert.equal(plain(L.sectionLines('h','quadratic',-2).values),'g(x)=f(x-(-2))')
assert.equal(plain(L.sectionLines('h','quadratic',-2).equation),'g(x)=\\left(x+2\\right)^2')
assert.equal(plain(L.sectionLines('h','absolute',3).equation),'g(x)=\\left|x-3\\right|')
assert.equal(plain(L.sectionLines('a','absolute',-1).equation),'g(x)=-\\left|x\\right|')
assert.equal(plain(L.sectionLines('a','quadratic',.5).equation),'g(x)=\\tfrac12x^2')
for(const sec of L.sectionOrder)for(const f of ['absolute','quadratic'])for(const v of L.sliderValues[sec])Object.values(L.sectionLines(sec,f,v)).forEach(tex)
assert.equal(L.plainEquation('quadratic',{h:-2}),'g(x) = (x + 2)²')
assert.equal(L.plainEquation('absolute',{a:.5}),'g(x) = (1/2)|x|')

// Generators: the answer is always a choice, choices are distinct, TeX renders, speed choices grow 2 → 3 → 4,
// and each speed equation is built from the same values as the graph that is drawn
let seed=7;const rng=()=>{seed=seed*16807%2147483647;return seed/2147483647}
for(let i=0;i<2000;i++)for(const sec of L.sectionOrder){
 for(const q of [...L.sectionPair(sec,i,rng),...L.sectionClosing(sec,rng)]){const ids=q.choices.map(c=>c.id);assert.ok(ids.includes(q.answer),q.id);assert.equal(new Set(ids).size,ids.length,q.id);q.choices.forEach(c=>c.tex&&tex(c.tex));if(q.promptTex)tex(q.promptTex)}
 const g=L.speedGraph(sec,'t',i%6,rng),ids=g.equationChoices.map(c=>c.id)
 assert.ok(ids.includes(g.answer));assert.equal(new Set(ids).size,ids.length);assert.equal(ids.length,i%6<2?2:i%6<4?3:4);ids.forEach(tex)
 assert.equal(g.answer,L.eqTex(g.family,{a:g.vars.a,h:g.vars.h,k:g.vars.k}))
 assert.equal(L.paperSteps(sec,'quadratic',sec==='a'?[-1,2]:[3,-2]).length,6)
}
// Each section's pair uses its own variable; a starts with the ±1 toggle, then the slider
const aPair=L.sectionPair('a',1,rng);assert.equal(aPair[0].target.control,'toggle');assert.equal(aPair[0].target.value,-1);assert.equal(aPair[1].target.control,'slider')
assert.ok(L.sectionPair('h',1,rng).every(q=>q.target.key==='h'))

// Spanish: fixed and numbered strings
for(const [en,es] of [['Begin Section 2','Comenzar la Sección 2'],['Section 3 access code: A-46','Código de acceso para la Sección 3: A-46'],['1. Vertical Translations','1. Traslaciones verticales'],['Every point moves left 3 units','Todos los puntos se mueven 3 unidades hacia la izquierda'],['Set the slider: h = −2','Ajusta el control: h = −2'],['Cancel','Cancelar']])assert.equal(spanishText(en),es)
assert.notEqual(spanishText('Question 1: Move the purple h slider to −3. On your guide, write the values and equation lines for h = −3. How do the points of g compare with the points of f?').slice(0,12),'Question 1: ')
console.log('a2 lesson checks passed')
