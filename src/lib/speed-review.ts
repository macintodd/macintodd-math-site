// Speed Review (teacher request, December 11, 2026): a 60-second competition over everything on the Unit 1B test except systems:
// parent functions and families, transformations with b = 1 (never shown), and writing g from a described transformation of f.
// Every question is multiple choice. Reuses the A2 review bank and adds three generators that match the test's wording:
// a constant or linear translation (g(x) = −3 from the constant parent f(x) = 1), choosing the graph of a·f with its parent,
// and “Let f(x) = … Write a function g whose graph is …”.
import {shuffled} from './transformation-notation.ts'
import {a2DoubleQuestion,a2SingleQuestion} from './rigid-skills.ts'
import {movesQuestion,parentsQuestion,reviewQuestion,seededRng,stretchQuestion,type ReviewQuestion} from './a2-review.ts'

export type SpeedKind='equationFamily'|'graphFamily'|'parents'|'graphMoves'|'stretch'|'stretchPick'|'equationMoves'|'simpleShift'|'writeG'
/** One block of 12: about half the test is writing g, so writeG appears three times per block. */
export const speedBlock:SpeedKind[]=['equationFamily','graphFamily','parents','graphMoves','graphMoves','stretch','stretchPick','equationMoves','simpleShift','writeG','writeG','writeG']
export const speedKindNames:Record<SpeedKind,string>={equationFamily:'Family from an equation',graphFamily:'Family from a graph',parents:'Parent functions',graphMoves:'Transformations from a graph',stretch:'Stretch, shrink or reflection',stretchPick:'Graph of a stretch or shrink',equationMoves:'Transformations from an equation',simpleShift:'Constant and linear translations',writeG:'Write g(x)'}

const pick=<T,>(rng:()=>number,items:readonly T[])=>items[Math.floor(rng()*items.length)]
const units=(n:number)=>`${n} ${n===1?'unit':'units'}`

// ── Numbers: thirds and fifths appear after a shrink, so fractions are found up to twelfths ───────────────
function fraction(n:number):[number,number]|null{for(let d=1;d<=12;d++){const t=Math.round(n*d);if(Math.abs(n*d-t)<1e-9)return [t,d]}return null}
export function texNum(n:number){const f=fraction(n);if(!f)return String(Number(n.toFixed(3)));const [t,d]=f;return d===1?String(t):`${t<0?'-':''}\\tfrac{${Math.abs(t)}}{${d}}`}
export function textNum(n:number){const f=fraction(n);if(!f)return String(n);const [t,d]=f;return d===1?String(t):`${Math.abs(t)}/${d}`}
const coef=(a:number)=>a===1?'':a===-1?'-':texNum(a)
const signed=(n:number)=>Math.abs(n)<1e-12?'':n>0?`+${texNum(n)}`:`-${texNum(-n)}`
const inside=(h:number)=>Math.abs(h)<1e-12?'x':h>0?`x-${texNum(h)}`:`x+${texNum(-h)}`

// ── Write g(x): f is linear a(x−h)+k (shown simplified as mx+b), a|x−h|+k or a(x−h)²+k ───────────────────
export type WriteFamily='linear'|'absolute'|'quadratic'
export type Spec={fam:WriteFamily;a:number;h:number;k:number}
export type Move={type:'left';n:number}|{type:'right';n:number}|{type:'up';n:number}|{type:'down';n:number}|{type:'reflectX'}|{type:'reflectY'}|{type:'stretch';c:number}
export function specValue(s:Spec,x:number){const u=x-s.h;return s.a*(s.fam==='linear'?u:s.fam==='absolute'?Math.abs(u):u*u)+s.k}
export function sameSpec(p:Spec,q:Spec){for(let i=-16;i<=16;i++){const x=i/2+.25;if(Math.abs(specValue(p,x)-specValue(q,x))>1e-7)return false}return true}
export function specTex(s:Spec){
 if(s.fam==='linear'){const b=s.k-s.a*s.h;return `${coef(s.a)}x${signed(b)}`}
 if(s.fam==='absolute')return `${coef(s.a)}\\left|${inside(s.h)}\\right|${signed(s.k)}`
 return `${coef(s.a)}${Math.abs(s.h)<1e-12?'x^2':`(${inside(s.h)})^2`}${signed(s.k)}`
}
export function applyMove(s:Spec,m:Move):Spec{
 if(m.type==='left')return {...s,h:s.h-m.n}
 if(m.type==='right')return {...s,h:s.h+m.n}
 if(m.type==='up')return {...s,k:s.k+m.n}
 if(m.type==='down')return {...s,k:s.k-m.n}
 if(m.type==='reflectX')return {...s,a:-s.a,k:-s.k}
 // f(−x): a(−x−h) = −a(x+h) for a line; |−x−h| = |x+h| and (−x−h)² = (x+h)²
 if(m.type==='reflectY')return s.fam==='linear'?{...s,a:-s.a,h:-s.h}:{...s,h:-s.h}
 return {...s,a:s.a*m.c,k:s.k*m.c}
}
/** Test wording: “a translation 4 units to the left of the graph of f”, “a vertical shrink of the graph of f by a factor of 1/3”. */
export function movePhrase(m:Move){
 if(m.type==='left'||m.type==='right')return `a translation ${units(m.n)} to the ${m.type} of the graph of f`
 if(m.type==='up'||m.type==='down')return `a translation ${units(m.n)} ${m.type} from the graph of f`
 if(m.type==='reflectX')return 'a reflection in the x-axis of the graph of f'
 if(m.type==='reflectY')return 'a reflection in the y-axis of the graph of f'
 return `a vertical ${m.c>1?'stretch':'shrink'} of the graph of f by a factor of ${textNum(m.c)}`
}
function randomSpec(rng:()=>number):Spec{
 const fam=pick(rng,['linear','absolute','quadratic'] as const),n=(lo:number,hi:number)=>lo+Math.floor(rng()*(hi-lo+1)),nz=(lo:number,hi:number)=>{const v=n(lo,hi);return v===0?1:v}
 if(fam==='linear')return {fam,a:pick(rng,[-4,-3,-2,-1,2,3,4,5]),h:0,k:nz(-9,9)}
 return {fam,a:pick(rng,[1,1,1,-1,2,3,.5]),h:rng()<.8?nz(-7,7):0,k:rng()<.6?n(-5,5):0}
}
function randomMove(rng:()=>number,s:Spec):Move{
 const type=pick(rng,['left','right','up','down','reflectX','reflectY','stretch','shrink'] as const)
 if(type==='stretch')return {type,c:pick(rng,[2,3,4,5])}
 if(type==='shrink')return {type:'stretch',c:pick(rng,[.5,1/3,.25])}
 if(type==='reflectX'||type==='reflectY')return {type}
 // A horizontal shift of a line is shown simplified, so keep it visibly different from f; any n works
 return {type,n:1+Math.floor(rng()*(s.fam==='linear'?7:6))} as Move
}
/** Near misses: the opposite direction, the other axis, forgetting to stretch/negate k, the reciprocal factor. */
function writeDistractors(s:Spec,m:Move):Spec[]{
 const out:Spec[]=[]
 if(m.type==='left'||m.type==='right'){const n=m.n;out.push(applyMove(s,{type:m.type==='left'?'right':'left',n}),applyMove(s,{type:'up',n}),applyMove(s,{type:'down',n}))}
 else if(m.type==='up'||m.type==='down'){const n=m.n;out.push(applyMove(s,{type:m.type==='up'?'down':'up',n}),applyMove(s,{type:'left',n}),applyMove(s,{type:'right',n}))}
 else if(m.type==='reflectX')out.push({...s,a:-s.a},applyMove(s,{type:'reflectY'}),{...s,k:-s.k},applyMove(applyMove(s,{type:'reflectX'}),{type:'reflectY'}))
 else if(m.type==='reflectY')out.push(applyMove(s,{type:'reflectX'}),{...s,a:-s.a},{...s,k:-s.k},applyMove(applyMove(s,{type:'reflectX'}),{type:'reflectY'}))
 else out.push({...s,a:s.a*m.c},applyMove(s,{type:'stretch',c:1/m.c}),{...s,a:s.a/m.c},{...s,k:s.k*m.c},applyMove(s,{type:'stretch',c:-m.c}))
 return out
}
export function writeGQuestion(id:string,rng:()=>number):ReviewQuestion{
 for(;;){
  const s=randomSpec(rng),m=randomMove(rng,s),g=applyMove(s,m)
  // y-axis reflection of an even graph changes nothing; skip anything that leaves f unchanged
  if(sameSpec(s,g))continue
  const picked:Spec[]=[g]
  const add=(c:Spec)=>{if(picked.length<4&&!sameSpec(c,s)&&!picked.some(p=>sameSpec(p,c)))picked.push(c)}
  for(const c of shuffled(writeDistractors(s,m),rng))add(c)
  for(let i=0;picked.length<4&&i<60;i++)add(applyMove(s,randomMove(rng,s)))
  if(picked.length<4)continue
  const tex=picked.map(p=>`g(x)=${specTex(p)}`),answer=tex[0]
  const why=m.type==='left'||m.type==='right'?`Replace x with x ${m.type==='left'?'+':'−'} ${m.n}: inside goes the opposite way.`:m.type==='up'||m.type==='down'?`Add ${m.type==='up'?m.n:-m.n} to the whole function: outside does what it says.`:m.type==='reflectX'?'g(x) = −f(x): every y-value changes sign, including the constant.':m.type==='reflectY'?'g(x) = f(−x): replace every x with −x.':`g(x) = ${textNum(m.c)} · f(x): multiply the whole function, including the constant.`
  return {id,skill:'equationMoves',prompt:`Write a function g whose graph is ${movePhrase(m)}.`,display:{kind:'tex',lines:[`f(x)=${specTex(s)}`]},choices:shuffled(tex,rng).map(t=>({id:t,tex:t})),answer,explain:why,answerTex:answer}
 }
}

// ── Constant and linear translations (test questions 1 and 14) ───────────────────────────────────────────
// The constant parent is f(x) = 1, so g(x) = −3 is a translation 4 units down (not 3). For a line y = x + c only up/down labels are
// offered as the answer, and the equivalent horizontal move (x − 5 is also 5 right) is never offered as a wrong choice.
export function shiftLabel(dir:'up'|'down'|'left'|'right',n:number){return `Translated ${dir} ${units(n)}`}
export function simpleShiftQuestion(id:string,rng:()=>number):ReviewQuestion{
 const fam:'constant'|'linear'=rng()<.5?'constant':'linear'
 if(fam==='constant'){
  const c=pick(rng,[-6,-5,-4,-3,-2,-1,0,2,3,4,5,6,7,8]),d=c-1,dir=d>0?'up':'down',n=Math.abs(d)
  const answer=shiftLabel(dir,n),labels=[answer]
  for(const l of [shiftLabel(dir==='up'?'down':'up',n),Math.abs(c)!==n&&c!==0?shiftLabel(c>0?'up':'down',Math.abs(c)):'',shiftLabel(dir,n+1),shiftLabel(rng()<.5?'left':'right',n),shiftLabel(dir==='up'?'down':'up',Math.abs(c)||n+1)])if(l&&!labels.includes(l)&&labels.length<4)labels.push(l)
  return {id,skill:'equationMoves',prompt:'Describe the transformation from the parent function to g.',display:{kind:'tex',lines:[`g(x)=${c}`]},choices:shuffled(labels,rng).map(text=>({id:text,text})),answer,explain:`The constant parent is f(x) = 1. From 1 to ${c} is ${units(n)} ${dir}.`,answerTex:`g(x)=1${d>0?`+${d}`:`-${-d}`}`}
 }
 const c=(rng()<.5?-1:1)*(1+Math.floor(rng()*8)),dir=c>0?'up':'down',n=Math.abs(c)
 // Wrong for y = x + c: the opposite vertical move, the matching wrong horizontal move, a different size
 const labels=[shiftLabel(dir,n),shiftLabel(dir==='up'?'down':'up',n),shiftLabel(c>0?'right':'left',n),shiftLabel(dir,n+1)]
 return {id,skill:'equationMoves',prompt:'Describe the transformation from the parent function to g.',display:{kind:'tex',lines:[`g(x)=x${c>0?`+${c}`:`-${-c}`}`]},choices:shuffled(labels,rng).map(text=>({id:text,text})),answer:labels[0],explain:`Outside does what it says: ${c>0?'+':'−'} ${n} moves the line ${dir}.`,answerTex:`g(x)=x${c>0?`+${c}`:`-${-c}`}`}
}

// ── Choose the graph of g(x) = a·f(x) shown with its dashed parent (test questions 2, 7 and 9) ───────────────
export const pickFamilies=['absolute','quadratic'] as const
export function stretchPickQuestion(id:string,rng:()=>number):ReviewQuestion{
 const family=pick(rng,pickFamilies),a=pick(rng,[2,3,4,5,.5,1/3,.25])
 const values=[a,1/a,-a,a>1?pick(rng,[2,3,4,5].filter(v=>v!==a)):pick(rng,[.5,1/3,.25].filter(v=>v!==a))]
 const body=family==='absolute'?'\\left|x\\right|':'x^2'
 return {id,skill:'stretch',prompt:'Which graph shows g (solid) with its parent function (dashed)?',display:{kind:'tex',lines:[`g(x)=${texNum(a)}${body}`]},
  choices:shuffled(values,rng).map(v=>({id:`${family}:${v}`,pair:{family,a:v}})),answer:`${family}:${a}`,
  explain:a>1?`|a| = ${textNum(a)} is greater than 1, so the graph stretches away from the x-axis.`:`|a| = ${textNum(a)} is between 0 and 1, so the graph shrinks toward the x-axis.`,answerTex:`g(x)=${texNum(a)}${body}`}
}

// ── One question for any kind; the round cycles shuffled blocks so every kind appears every 12 questions ─────────
const toFour=(q:ReviewQuestion,rng:()=>number):ReviewQuestion=>q.choices.length<=4?q:{...q,choices:shuffled([q.choices.find(c=>c.id===q.answer)!,...q.choices.filter(c=>c.id!==q.answer).slice(0,3)],rng)}
export function speedKind(seed:number,index:number):SpeedKind{const block=Math.floor(index/speedBlock.length),order=shuffled(speedBlock,seededRng((seed^Math.imul(block+1,0x27D4EB2F))>>>0));return order[index%speedBlock.length]}
export function speedQuestion(seed:number,index:number):ReviewQuestion&{kind:SpeedKind}{
 const kind=speedKind(seed,index),rng=seededRng((seed^Math.imul(index+1,0x9E3779B9))>>>0),id=`v${index}`
 let q:ReviewQuestion
 if(kind==='graphFamily'||kind==='equationFamily')q=reviewQuestion(kind,seed,index)
 else if(kind==='parents')q=parentsQuestion(id,rng)
 else if(kind==='graphMoves'){const r=rng()<.7?a2SingleQuestion(index,false,rng):a2DoubleQuestion(index,false,rng);q={id,skill:'graphMoves',prompt:r.answer.includes('; then')?'Two moves: how did the graph move? (Reflections first.)':'How did the graph move?',display:{kind:'rigidGraph',q:r},choices:r.choices.map(text=>({id:text,text})),answer:r.answer,explain:r.hint,answerTex:r.tex}}
 else if(kind==='stretch')q=stretchQuestion(id,rng)
 else if(kind==='stretchPick')q=stretchPickQuestion(id,rng)
 else if(kind==='equationMoves')q=movesQuestion(id,1+Math.floor(rng()*2),rng)
 else if(kind==='simpleShift')q=simpleShiftQuestion(id,rng)
 else q=writeGQuestion(id,rng)
 return {...toFour({...q,id},rng),kind}
}
