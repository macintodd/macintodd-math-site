import assert from 'node:assert/strict'
import katex from 'katex'
import {explorerFamilies,equationLines,identityVars,mapPoint,parentY,childY,parentInput,questionSet,targetsMet,toggleVar,activeVars,curveSegments,varOrder} from '../src/lib/a2-explorer.ts'
// Equation panel: parent, model, values, substituted equation (teacher's examples)
const v=(o)=>({...identityVars,...o})
assert.deepEqual(equationLines('quadratic',['k'],v({k:6})),{parent:'f(x)=x^2',model:'g(x)=f(x)+k',withValues:'g(x)=f(x)+6',equation:'g(x)=x^2+6'})
assert.deepEqual(equationLines('quadratic',['a','b'],v({a:3,b:-1})),{parent:'f(x)=x^2',model:'g(x)=af(bx)',withValues:'g(x)=3f(-x)',equation:'g(x)=3\\left(-x\\right)^2'})
assert.equal(equationLines('quadratic',['h'],v({h:3})).equation,'g(x)=\\left(x-3\\right)^2')
assert.equal(equationLines('quadratic',['h','k'],v({h:-2,k:-4})).withValues,'g(x)=f(x+2)-4')
assert.equal(equationLines('rational',['a'],v({a:2})).equation,'g(x)=2\\left(\\frac{1}{x}\\right)')
assert.equal(equationLines('constant',['a','k'],v({a:3,k:6})).equation,'g(x)=3\\left(1\\right)+6')
assert.equal(equationLines('linear',['a','h'],v({a:-1,h:3})).equation,'g(x)=-\\left(x-3\\right)')
assert.equal(equationLines('squareRoot',['a'],v({a:.5})).withValues,'g(x)=\\tfrac{1}{2}f(x)')
for(const f of explorerFamilies)for(const sel of [['k'],['h'],['a'],['b'],['a','k'],['h','k'],['a','b','k']])for(const vals of [v({}),v({a:-2,k:3,h:4,b:-1}),v({a:.5,k:-5,h:-6})]){const lines=equationLines(f,sel,vals);for(const tex of Object.values(lines))katex.renderToString(tex,{throwOnError:true})}
// h and b are never combined
assert.deepEqual(toggleVar(['h','k'],'b'),['k','b']);assert.deepEqual(toggleVar(['b'],'h'),['h']);assert.equal(activeVars(['b'],v({h:5,b:-1})).h,0)
// Point mapping and its inverse agree with the curves
for(const f of explorerFamilies)for(const vals of [v({a:2,k:-3,h:4}),v({a:-1,b:-1,k:2}),v({a:.5})])for(let t=-6;t<=6;t++){const m=mapPoint(f,t,vals);if(!m)continue;assert(Math.abs(childY(f,m.child.x,vals)-m.child.y)<1e-9);assert.equal(parentInput(m.child.x,vals),t);assert.equal(parentY(f,t),m.parent.y)}
assert.equal(curveSegments('constant',v({a:-1,k:2}))[0],'M-10,-1 H10')
// Questions: valid answers, unique choices, targets reachable on the sliders, sets per variable
let seed=7;const rng=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32
for(let round=0;round<300;round++)for(const f of explorerFamilies)for(const sel of [['k'],['h'],['a'],['b'],['k','h'],['k','a'],['a','b'],['k','h','a']]){
 const qs=questionSet(sel,f,round,rng)
 assert.equal(qs.length,sel.length>1?sel.length:{k:2,h:2,a:5,b:2}[sel[0]])
 assert.equal(new Set(qs.map(q=>q.id)).size,qs.length)
 for(const q of qs){assert(q.choices.includes(q.answer),q.id);assert.equal(new Set(q.choices).size,q.choices.length,q.prompt);assert(q.choices.length>=4,q.prompt);assert(sel.includes(q.variable))
  const target={...identityVars,...q.targets};assert(targetsMet(q,sel,target));assert(Number.isInteger(target.k)&&Math.abs(target.k)<=6&&Number.isInteger(target.h)&&Math.abs(target.h)<=6)
  if(q.section==='Vertical stretch'&&q.id.endsWith('a4')){const [x,y]=q.answer.replace(/[()]/g,'').split(', ').map(s=>Number(s.replace('−','-').replace(/^(-?\d+)\/2$/,(_,n)=>String(n/2))));assert(Math.abs(childY(f,x,{...identityVars,a:q.targets.a})-y)<1e-9,`${f} ${q.answer}`)}}
}
assert.deepEqual(varOrder,['k','h','a','b'])
console.log('Passed A2 explorer: equation lines/KaTeX, h-b exclusion, point mapping, 16,800 guided question sets.')
// Spanish: every A2 sequence phrase translates without leftover English (widgets 4, 5, 6 and the explorer)
{const {spanishText}=await import('../src/lib/beta-spanish.ts'),{a2DoubleQuestion,a2SingleQuestion,rigidQuestion}=await import('../src/lib/rigid-skills.ts')
 const leftovers=/\b(the|and|every|points?|moves|graph|your|with|value|on f|is)\b/
 const check=s=>{if(!/[A-Za-z]{3}/.test(s))return;const t=spanishText(s);assert.notEqual(t,s,s);assert(!leftovers.test(t),`${s} → ${t}`)}
 for(let r=0;r<40;r++)for(const f of explorerFamilies)for(const sel of [['k'],['h'],['a'],['b'],['k','h','a']])for(const q of questionSet(sel,f,r,rng)){check(q.prompt);check(q.explain);q.choices.forEach(check)}
 for(let i=0;i<60;i++)for(const q of [a2SingleQuestion(i),a2DoubleQuestion(i),rigidQuestion(1,i,false,0)]){check(`Correct answer: ${q.answer}. ${q.hint}`);q.choices.forEach(check)}
 assert.equal(spanishText('Translated up 1 unit'),'Traslación 1 unidad hacia arriba')
 console.log('Passed A2 sequence Spanish for explorer questions and rigid widget feedback.')}
