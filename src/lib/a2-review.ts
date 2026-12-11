// A2 Transformation Sequence review bank: one generator for every skill in the series, shared by the
// Stretches/Shrinks/Reflections practice, the Review, the 60-second Transformation Sprint and the Quiz.
// Questions are plain JSON so a saved quiz can be restored exactly.
import {familyIds,familyHints,familyNames,familyQuestion,parentEquations,type FamilyQuestion,type FunctionFamily} from './function-family-graphs.ts'
import {equationFamilyQuestion,type EquationKind} from './function-family-equations.ts'
import {makeQuestion,shuffled} from './transformation-notation.ts'
import {a2DoubleQuestion,a2SingleQuestion,type A2RigidQuestion} from './rigid-skills.ts'
import {numTex,numText} from './a2-lesson.ts'

export type ReviewSkill='graphFamily'|'equationFamily'|'parents'|'graphMoves'|'notation'|'stretch'|'equationMoves'
export const reviewSkills:ReviewSkill[]=['graphFamily','equationFamily','parents','graphMoves','notation','stretch','equationMoves']
/** Student-facing section names, with the series widgets each one reviews. */
export const reviewSkillInfo:Record<ReviewSkill,{title:string;from:string}>={
 graphFamily:{title:'Function family from a graph',from:'Widget 1'},
 equationFamily:{title:'Function family from an equation',from:'Widget 2'},
 parents:{title:'Parent function graphs and values',from:'Widget 3'},
 graphMoves:{title:'Transformations from graphs',from:'Widgets 4 and 5'},
 notation:{title:'Transformations from f(x) notation',from:'Widget 6'},
 stretch:{title:'Stretches, shrinks and reflections',from:'Lesson 4 and its practice'},
 equationMoves:{title:'Transformations from equations',from:'Lessons 1–4'},
}
/** pair: a small graph of g(x) = a·f(x) (solid) with its parent f (dashed), for Speed Review. */
export type Choice={id:string;text?:string;tex?:string;graph?:FunctionFamily;pair?:{family:FunctionFamily;a:number}}
export type Display=
 |{kind:'familyGraph';q:FamilyQuestion}
 |{kind:'tex';lines:string[]}
 |{kind:'rigidGraph';q:A2RigidQuestion}
 |{kind:'stretchGraph';family:FunctionFamily;a:number}
export type ReviewQuestion={id:string;skill:ReviewSkill;prompt:string;display:Display;choices:Choice[];answer:string;explain:string;answerTex?:string;stretch?:{family:FunctionFamily;a:number}}

export function seededRng(seed:number){let n=seed>>>0;return ()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^(n>>>15),1|n);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296}}
const pick=<T,>(rng:()=>number,items:readonly T[])=>items[Math.floor(rng()*items.length)]
const familyChoices=():Choice[]=>familyIds.map(f=>({id:f,text:familyNames[f]}))
const minus=(n:number)=>String(n).replace('-','−')

// ── Vertical stretches, shrinks and x-axis reflections (g(x) = a · f(x)) ──────────────────────────────
// Teacher rule (December 4, 2026): stretches in problems use only 2 or 3; shrinks use 1/2, 1/4 or 3/4.
export const stretchFamilies=['linear','absolute','quadratic','cubic'] as const
const stretchValues=[2,3],shrinkValues=[.5,.25,.75]
/** “Reflected over the x-axis; then vertically stretched by a factor of 2”. A single a carries both moves. */
export function scaleLabel(a:number){
 const m=Math.abs(a),parts:string[]=[]
 if(a<0)parts.push('Reflected over the x-axis')
 if(m>1)parts.push(`vertically stretched by a factor of ${numText(m)}`)
 if(m<1)parts.push(`vertically shrunk by a factor of ${numText(m)}`)
 const text=parts.join('; then ');return text.charAt(0).toUpperCase()+text.slice(1)
}
function coefficientTex(a:number){return a===1?'':a===-1?'-':numTex(a)}
function bodyTex(f:FunctionFamily,h=0){const inside=h===0?'x':h>0?`x-${h}`:`x+${-h}`;return f==='constant'?'1':f==='linear'?(h?`(${inside})`:'x'):f==='absolute'?`\\left|${inside}\\right|`:f==='quadratic'?(h?`(${inside})^2`:'x^2'):(h?`(${inside})^3`:'x^3')}
export function stretchQuestion(id:string,rng:()=>number,demo=false):ReviewQuestion{
 const family:FunctionFamily=demo?'quadratic':pick(rng,stretchFamilies)
 const kind=demo?0:Math.floor(rng()*5)
 const a=demo?2:kind===0?pick(rng,stretchValues):kind===1?pick(rng,shrinkValues):kind===2?-1:kind===3?-pick(rng,stretchValues):-pick(rng,shrinkValues)
 const asGraph=demo||rng()<.55,notation=!asGraph&&rng()<.5
 // Near misses first (sign, reciprocal), then any other allowed value. Only halves and quarters print as fractions.
 const allowed=[2,3,4,.5,.25,.75,-1,-2,-3,-4,-.5,-.25,-.75],near=[-a,1/a,-1/a].filter(v=>allowed.some(w=>Math.abs(w-v)<1e-9))
 const answer=scaleLabel(a),labels=[answer]
 for(const v of [...near,...shuffled(allowed,rng)]){const l=scaleLabel(v);if(Math.abs(v-a)>1e-9&&!labels.includes(l))labels.push(l);if(labels.length===4)break}
 const display:Display=asGraph?{kind:'stretchGraph',family,a}:{kind:'tex',lines:notation?[parentEquations[family],`g(x)=${coefficientTex(a)}f(x)`]:[`g(x)=${coefficientTex(a)}${bodyTex(family)}`]}
 const m=Math.abs(a),why=[a<0?'The negative sign reflects the graph over the x-axis.':'',m>1?`|a| = ${numText(m)} is greater than 1, so the graph stretches away from the x-axis.`:m<1?`|a| = ${numText(m)} is between 0 and 1, so the graph shrinks toward the x-axis.`:''].filter(Boolean).join(' ')
 return {id,skill:'stretch',stretch:{family,a},prompt:asGraph?'Compare the parent f and transformed g. Describe the change.':'Describe the transformation from f to g.',display,choices:shuffled(labels,rng).map(text=>({id:text,text})),answer,
  explain:`a = ${numText(a)}: every y-value is multiplied by ${numText(a)}. ${why}`,answerTex:`g(x)=${coefficientTex(a)}${bodyTex(family)}`}
}

// ── Transformations read from an equation (Lessons 1–4 and the Sprint) ───────────────────────────────
// Moves: x-axis reflection, a vertical stretch (2 or 3) or shrink (1/2), a horizontal and a vertical translation.
// No reflection over the y-axis and no b (Algebra 2 has not reached them in equation form).
export type Moves={r:boolean;s:number;h:number;k:number}
export const sprintFamilies=['absolute','quadratic','cubic'] as const
const units=(n:number)=>`${Math.abs(n)} ${Math.abs(n)===1?'unit':'units'}`
export function movesLabel(m:Moves){
 const parts:string[]=[]
 if(m.r)parts.push('Reflected over the x-axis')
 if(m.s>1)parts.push(`vertically stretched by a factor of ${numText(m.s)}`)
 if(m.s<1)parts.push(`vertically shrunk by a factor of ${numText(m.s)}`)
 if(m.h)parts.push(`translated ${m.h>0?'right':'left'} ${units(m.h)}`)
 if(m.k)parts.push(`translated ${m.k>0?'up':'down'} ${units(m.k)}`)
 const text=parts.join('; then ');return text.charAt(0).toUpperCase()+text.slice(1)
}
export const moveCount=(m:Moves)=>Number(m.r)+Number(m.s!==1)+Number(m.h!==0)+Number(m.k!==0)
export function movesTex(f:FunctionFamily,m:Moves){const a=(m.r?-1:1)*m.s;return `g(x)=${coefficientTex(a)}${bodyTex(f,m.h)}${m.k>0?`+${m.k}`:m.k<0?`-${-m.k}`:''}`}
function randomMoves(count:number,rng:()=>number):Moves{
 const kinds=shuffled(['r','s','h','k'] as const,rng).slice(0,count),m:Moves={r:false,s:1,h:0,k:0}
 for(const kind of kinds){if(kind==='r')m.r=true;if(kind==='s')m.s=pick(rng,[2,3,.5]);if(kind==='h')m.h=pick(rng,[-5,-4,-3,-2,-1,1,2,3,4,5]);if(kind==='k')m.k=pick(rng,[-6,-5,-4,-3,-2,-1,1,2,3,4,5,6])}
 return m
}
/** Near misses first: the inside-goes-opposite mistake, a sign slip, a missed reflection, stretch↔shrink. */
function movesDistractors(m:Moves,rng:()=>number):Moves[]{
 const out:Moves[]=[]
 if(m.h)out.push({...m,h:-m.h})
 if(m.k)out.push({...m,k:-m.k})
 out.push({...m,r:!m.r})
 if(m.s!==1)out.push({...m,s:m.s===.5?2:.5})
 if(m.h&&m.k)out.push({...m,h:-m.h,k:-m.k},{...m,h:m.k,k:m.h})
 if(m.h&&!m.k)out.push({...m,h:0,k:m.h},{...m,h:0,k:-m.h})
 if(m.k&&!m.h)out.push({...m,k:0,h:m.k},{...m,k:0,h:-m.k})
 if(m.s===1&&!m.r&&moveCount(m)>1)out.push({...m,s:2})
 return shuffled(out,rng)
}
export function movesQuestion(id:string,count:number,rng:()=>number,skill:ReviewSkill='equationMoves'):ReviewQuestion{
 const family=pick(rng,sprintFamilies),m=randomMoves(count,rng),answer=movesLabel(m),labels=[answer]
 for(const d of movesDistractors(m,rng)){const l=movesLabel(d);if(l&&!labels.includes(l))labels.push(l);if(labels.length===4)break}
 // Top up with other moves of the same size (a single move can run out of near misses)
 for(let i=0;labels.length<4&&i<80;i++){const l=movesLabel(randomMoves(count,rng));if(!labels.includes(l))labels.push(l)}
 const hint=[m.r?'A minus sign in front reflects over the x-axis.':'',m.s!==1?`The factor ${numText(m.s)} ${m.s>1?'stretches':'shrinks'} the graph vertically.`:'',m.h?`Inside goes the opposite way: x ${m.h>0?'−':'+'} ${Math.abs(m.h)} moves ${m.h>0?'right':'left'}.`:'',m.k?`Outside does what it says: ${m.k>0?'+':'−'} ${Math.abs(m.k)} moves ${m.k>0?'up':'down'}.`:''].filter(Boolean).join(' ')
 return {id,skill,prompt:'Which description matches g(x)?',display:{kind:'tex',lines:[movesTex(family,m)]},choices:shuffled(labels,rng).map(text=>({id:text,text})),answer,explain:hint,answerTex:movesTex(family,m)}
}
/** Sprint order: 10 single moves, then 6 double moves, then a mix of 1, 2 and 3 moves. */
export const sprintCount=(index:number,rng:()=>number)=>index<10?1:index<16?2:1+Math.floor(rng()*3)
export function sprintQuestion(index:number,rng:()=>number){return movesQuestion(`s${index}`,sprintCount(index,rng),rng)}
export const sprintStage=(index:number)=>index<10?'Single moves':index<16?'Two moves':'Mixed: 1, 2 or 3 moves'

// ── Parent functions: pick the graph, or evaluate ──────────────────────────────────────────────────
const parentValue=(f:FunctionFamily,x:number)=>f==='constant'?1:f==='linear'?x:f==='absolute'?Math.abs(x):f==='quadratic'?x*x:x*x*x
const evalInputs:Record<FunctionFamily,number[]>={constant:[-5,-3,-2,2,3,5],linear:[-6,-4,-3,3,4,6],absolute:[-6,-5,-4,-3,-2,3,4],quadratic:[-4,-3,-2,2,3,4],cubic:[-3,-2,-1,2,3]}
function workTex(f:FunctionFamily,x:number){const v=parentValue(f,x),p=x<0?`(${x})`:String(x);return f==='constant'?`f(${x})=1`:f==='linear'?`f(${x})=${x}`:f==='absolute'?`f(${x})=\\left|${x}\\right|=${v}`:f==='quadratic'?`f(${x})=${p}^2=${v}`:`f(${x})=${p}^3=${v}`}
export function parentsQuestion(id:string,rng:()=>number):ReviewQuestion{
 const family=pick(rng,familyIds)
 if(rng()<.5){
  const others=shuffled(familyIds.filter(f=>f!==family),rng).slice(0,3)
  return {id,skill:'parents',prompt:'Which graph shows this parent function?',display:{kind:'tex',lines:[parentEquations[family]]},choices:shuffled([family,...others],rng).map(f=>({id:f,graph:f})),answer:family,explain:familyHints[family],answerTex:parentEquations[family]}
 }
 const x=pick(rng,evalInputs[family]),v=parentValue(family,x),wrong=[-v,x,-x,x*x,2*x,3*x,x*x*x,0,v+1,v-1].filter((w,i,all)=>w!==v&&all.indexOf(w)===i)
 const values=[v,...wrong.slice(0,6).filter(()=>rng()<.8),...wrong].filter((w,i,all)=>all.indexOf(w)===i).slice(0,4)
 return {id,skill:'parents',prompt:`Evaluate f(${minus(x)}).`,display:{kind:'tex',lines:[parentEquations[family],`f(${x})=\\,?`]},choices:shuffled(values,rng).map(n=>({id:String(n),text:minus(n)})),answer:String(v),
  explain:family==='constant'?'A constant function gives the same output for every input.':family==='absolute'?'Absolute value is the distance from 0, so it is never negative.':family==='quadratic'?'A negative number squared is positive.':family==='cubic'?'A negative number cubed stays negative.':'The linear parent gives back the input.',answerTex:workTex(family,x)}
}

// ── One question for any skill ────────────────────────────────────────────────────────────────────
export function reviewQuestion(skill:ReviewSkill,seed:number,index:number):ReviewQuestion{
 const rng=seededRng((seed^Math.imul(index+1,0x9E3779B9)^Math.imul(reviewSkills.indexOf(skill)+7,0x85EBCA6B))>>>0),id=`${skill}-${index}`
 if(skill==='graphFamily'){const q=familyQuestion(seed,index);return {id,skill,prompt:'Which function family is this graph?',display:{kind:'familyGraph',q},choices:familyChoices(),answer:q.family,explain:familyHints[q.family],answerTex:q.equation}}
 if(skill==='equationFamily'){const kind:EquationKind=pick(rng,['parent','single','multi','multi']),q=equationFamilyQuestion(seed,index,kind);return {id,skill,prompt:'Which function family is this equation?',display:{kind:'tex',lines:[q.equation]},choices:familyChoices(),answer:q.family,explain:`It is built from the ${familyNames[q.family].toLowerCase()} parent function.`,answerTex:parentEquations[q.family]}}
 if(skill==='parents')return parentsQuestion(id,rng)
 if(skill==='notation'){const q=makeQuestion(rng()<.5?2:3,index,rng);return {id,skill,prompt:'Describe the transformation from f to g.',display:{kind:'tex',lines:[q.tex]},choices:q.choices.map(text=>({id:text,text})),answer:q.answer,explain:q.hint}}
 if(skill==='graphMoves'){const q=rng()<.55?a2SingleQuestion(index,false,rng):a2DoubleQuestion(index,false,rng);return {id,skill,prompt:q.answer.includes('; then')?'Two moves: how did the graph move? (Reflections first.)':'How did the graph move?',display:{kind:'rigidGraph',q},choices:q.choices.map(text=>({id:text,text})),answer:q.answer,explain:q.hint,answerTex:q.tex}}
 if(skill==='stretch')return stretchQuestion(id,rng)
 return movesQuestion(id,1+Math.floor(rng()*3),rng)
}
/** Mixed review cycles through every skill in a shuffled order, so each block of seven covers all of them. */
export function mixedSkill(seed:number,index:number):ReviewSkill{const block=Math.floor(index/reviewSkills.length),order=shuffled(reviewSkills,seededRng(seed^Math.imul(block+1,0x27D4EB2F)));return order[index%reviewSkills.length]}

// ── Quiz: 20 questions in teaching order ──────────────────────────────────────────────────────────
export const quizBlueprint:[ReviewSkill,number][]=[['graphFamily',3],['equationFamily',3],['parents',3],['graphMoves',3],['notation',3],['stretch',3],['equationMoves',2]]
export const quizLength=quizBlueprint.reduce((n,[,c])=>n+c,0)
export function quizQuestions(seed:number):ReviewQuestion[]{let i=0;return quizBlueprint.flatMap(([skill,count])=>Array.from({length:count},()=>({...reviewQuestion(skill,seed,i++),id:`q${i}`})))}

// ── Quiz-level review sections (teacher request, December 4): practice at quiz conditions ─────────────
export type QuizLevelSection='quizStyle'|'graphTwo'|'equationMulti'|'notationCombined'
export const quizLevelSections:QuizLevelSection[]=['quizStyle','graphTwo','equationMulti','notationCombined']
export const quizLevelInfo:Record<QuizLevelSection,{title:string;from:string}>={
 quizStyle:{title:'Quiz practice: the same mix as the quiz',from:'All 20 quiz question types in quiz order · no rules tab'},
 graphTwo:{title:'Two moves on a graph',from:'Reflection first, then a translation'},
 equationMulti:{title:'Two- and three-move equations',from:'Reflections, stretches, shrinks and translations together'},
 notationCombined:{title:'Combined moves in f(x) notation',from:'Two transformations written in function notation'},
}
/** The quiz's skill order (3, 3, 3, 3, 3, 3, 2), repeated, so quiz practice mirrors a full quiz every 20 problems. */
const quizOrder:ReviewSkill[]=quizBlueprint.flatMap(([skill,count])=>Array.from({length:count},()=>skill))
export function quizLevelQuestion(section:QuizLevelSection,seed:number,index:number):ReviewQuestion{
 const rng=seededRng((seed^Math.imul(index+1,0x2C1B3C6D)^Math.imul(quizLevelSections.indexOf(section)+11,0x297A2D39))>>>0),id=`${section}-${index}`
 if(section==='quizStyle')return {...reviewQuestion(quizOrder[index%quizOrder.length],seed+40503,index),id}
 if(section==='equationMulti')return movesQuestion(id,rng()<.5?2:3,rng)
 if(section==='notationCombined'){let q=makeQuestion(3,index,rng);for(let i=0;i<60&&!q.answer.includes('; then');i++)q=makeQuestion(3,index,rng);return {id,skill:'notation',prompt:'Describe the transformation from f to g.',display:{kind:'tex',lines:[q.tex]},choices:q.choices.map(text=>({id:text,text})),answer:q.answer,explain:q.hint}}
 const q=a2DoubleQuestion(index,false,rng);return {id,skill:'graphMoves',prompt:'Two moves: how did the graph move? (Reflections first.)',display:{kind:'rigidGraph',q},choices:q.choices.map(text=>({id:text,text})),answer:q.answer,explain:q.hint,answerTex:q.tex}
}
