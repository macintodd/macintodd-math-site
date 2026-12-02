// A2 Transformations Lesson: guided, task-oriented sections that prepare students for the Unit 1B transformation test
// (every skill except Q18, systems). Section 1 k (vertical translations), Section 2 h (horizontal translations),
// Section 3 a (reflections in the x-axis, vertical stretches and shrinks). No b section: b is not on the test.
import {numberLabel,parentY,type ExplorerFamily,type Vars} from './a2-explorer.ts'

export const lessonSlug='beta/a2-transformations-lesson'
export const lessonTitle='A2 Transformations Lesson'
export const lessonGuideUrl='/materials/algebra-2/a2-transformations-lesson/transformations-guide.pdf'
export const lessonBoardPath='/apps/beta/a2-transformations-lesson/board'
export type SectionId='k'|'h'|'a'
export const sectionOrder:SectionId[]=['k','h','a']
export const sections:Record<SectionId,{number:number;name:string;codePrefix:string;colorName:string}>={
 k:{number:1,name:'Vertical Translations',codePrefix:'K',colorName:'green'},
 h:{number:2,name:'Horizontal Translations',codePrefix:'H',colorName:'purple'},
 a:{number:3,name:'Reflections, Stretches and Shrinks',codePrefix:'A',colorName:'gold'},
}
export const lessonInfo=[
 {label:'Skills',value:'Graph a parent function, connect f(x), the model and g(x), then identify and write vertical translations (k), horizontal translations (h), and reflections, stretches and shrinks (a).'},
 {label:'Scoring',value:'Each section: 6 points for completing the guided steps plus up to 4 points from the 60-second speed round (1 point for every 4 speed points).'},
 {label:'Special Features',value:'Partner work with the Transformations Guide, color-coded equations, tappable matching points, anonymous live leaderboard, section access codes.'},
] as const

// Access codes: the letters of the first and last name added (A = 1 … Z = 26), with the section letter. A code opens that section.
export function nameSum(first:string,last:string){return [...`${first}${last}`.toUpperCase()].reduce((sum,c)=>c>='A'&&c<='Z'?sum+c.charCodeAt(0)-64:sum,0)}
export function accessCode(section:SectionId,first:string,last:string){return `${sections[section].codePrefix}-${nameSum(first,last)}`}
export function readAccessCode(code:string,first:string,last:string):SectionId|null{
 const clean=code.trim().toUpperCase().replace(/\s+/g,'').replace(/^([KHA])(\d)/,'$1-$2')
 return (Object.keys(sections) as SectionId[]).find(s=>accessCode(s,first,last)===clean)??null
}
export const nextSection:Partial<Record<SectionId,SectionId>>={k:'h',h:'a'}
// 6 for completing the guided steps, plus 1 for every 4 speed-round points, up to 4
export function sectionScore(stepsDone:boolean,speedPoints:number){return (stepsDone?6:0)+Math.min(4,Math.floor(Math.max(0,speedPoints)/4))}

// Colors shared by the graph, sliders and equations. The = sign and operation signs stay black.
export const lessonColors={parent:'#245ecb',child:'#b84d13',k:'#1f8a4c',h:'#7a3fb0',a:'#c07a00'}
/** Darker slider handles, one per variable */
export const handleColors:Record<SectionId,string>={k:'#0f5a30',h:'#4f2479',a:'#7f5000'}
const BLACK='#111111'
const c=(color:string,tex:string)=>`\\textcolor{${color}}{${tex}}`
const blk=(tex:string)=>c(BLACK,tex)

// Slider values. a starts at 1; its first stops either side of 1 are the reflection −1 and the half stretches.
export const sliderValues:Record<SectionId,number[]>={k:[-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6],h:[-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6],a:[-4,-3,-2,-1,-.5,.5,1,2,3,4]}
export const startValue:Record<SectionId,number>={k:0,h:0,a:1}
export const lessonVars=(sec:SectionId,value:number):Vars=>({a:sec==='a'?value:1,b:1,h:sec==='h'?value:0,k:sec==='k'?value:0})

/** TeX for a number: halves as \tfrac12, negatives with a minus. */
export function numTex(n:number){const r=Math.round(n*2)/2;return Number.isInteger(r)?String(r):`${r<0?'-':''}\\tfrac{${Math.abs(r*2)}}{2}`}
/** Plain text: −3, 1/2, −1/2 */
export const numText=(n:number)=>Math.abs(n)===.5?`${n<0?'−':''}1/2`:n<0?`−${-n}`:String(n)

function familyTex(f:ExplorerFamily,input='x'){const simple=input==='x';return f==='constant'?'1':f==='linear'?input:f==='absolute'?`\\left|${input}\\right|`:f==='quadratic'?(simple?'x^2':`\\left(${input}\\right)^2`):f==='cubic'?(simple?'x^3':`\\left(${input}\\right)^3`):f==='squareRoot'?`\\sqrt{${input}}`:`\\frac{1}{${input}}`}
const signed=(n:number,color:string)=>n===0?'':`${blk(n>0?'+':'-')}${c(color,numTex(Math.abs(n)))}`
/** The parent rule in blue with h inside: |x − 3| shows x and the bars in blue, the minus black and 3 purple. */
function parentWithH(f:ExplorerFamily,h:number){
 const P=lessonColors.parent,inside=h===0?'x':`x${blk(h>0?'-':'+')}${c(lessonColors.h,String(Math.abs(h)))}`
 return h===0?c(P,familyTex(f)):c(P,familyTex(f,inside))
}
/** The four equation lines for a section: parent, model, your values, equation. */
export function sectionLines(sec:SectionId,f:ExplorerFamily,value:number){
 const P=lessonColors.parent,g=c(lessonColors.child,'g(x)'),fx=c(P,'f(x)'),eq=blk('='),parent=`${fx}${eq}${c(P,familyTex(f))}`
 if(sec==='k'){
  const body=f==='constant'?(value===0?c(P,'1'):`${c(P,'1')}${signed(value,lessonColors.k)}`):`${c(P,familyTex(f))}${signed(value,lessonColors.k)}`
  return {parent,model:`${g}${eq}${fx}${blk('+')}${c(lessonColors.k,'k')}`,values:`${g}${eq}${fx}${signed(value,lessonColors.k)}`,equation:`${g}${eq}${body}`}
 }
 if(sec==='h'){
  const H=lessonColors.h,model=`${g}${eq}${c(P,'f(x')}${blk('-')}${c(H,'h')}${c(P,')')}`
  // Sign emphasis: h = −2 is shown as f(x − (−2)) before it becomes f(x + 2)
  const values=value===0?`${g}${eq}${fx}`:value>0?`${g}${eq}${c(P,'f(x')}${blk('-')}${c(H,String(value))}${c(P,')')}`:`${g}${eq}${c(P,'f(x')}${blk('-')}${blk('(')}${c(H,`-${-value}`)}${blk(')')}${c(P,')')}`
  return {parent,model,values,equation:`${g}${eq}${parentWithH(f,value)}`}
 }
 const A=lessonColors.a,model=`${g}${eq}${c(A,'a')}${blk('\\cdot')}${fx}`
 const values=`${g}${eq}${c(A,numTex(value))}${blk('\\cdot')}${fx}`
 const coefficient=value===1?'':value===-1?blk('-'):c(A,numTex(value))
 return {parent,model,values,equation:`${g}${eq}${coefficient}${c(P,familyTex(f))}`}
}
export const familyNames:Record<ExplorerFamily,string>={constant:'Constant',linear:'Linear',absolute:'Absolute value',quadratic:'Quadratic',cubic:'Cubic',squareRoot:'Square root',rational:'Rational'}
/** Plain-text g(x) for the paper steps: g(x) = x² + 3, g(x) = |x + 2|, g(x) = −x², g(x) = 1/2|x| */
export function plainEquation(f:ExplorerFamily,v:Partial<Vars>){
 const a=v.a??1,h=v.h??0,k=v.k??0,inside=h===0?'x':h>0?`x − ${h}`:`x + ${-h}`
 const base=f==='constant'?'1':f==='linear'?inside:f==='absolute'?`|${inside}|`:h===0?'x²':`(${inside})²`
 if(f==='constant')return `g(x) = ${numberLabel(a+k)}`
 const coefficient=a===1?'':a===-1?'−':a===.5?'(1/2)':a===-.5?'−(1/2)':numText(a)
 return `g(x) = ${coefficient}${base}${k===0?'':k>0?` + ${k}`:` − ${-k}`}`
}
export const parentPlain=(f:ExplorerFamily)=>`f(x) = ${f==='quadratic'?'x²':f==='absolute'?'|x|':f==='linear'?'x':'1'}`

export type Choice={id:string;tex?:string;text?:string}
export type LessonQuestion={id:string;prompt:string;promptTex?:string;target?:{key:SectionId;value:number;control?:'toggle'|'slider'};choices:Choice[];answer:string;explain:string}
const pick=<T,>(rng:()=>number,list:readonly T[])=>list[Math.floor(rng()*list.length)]
function shuffle<T>(rng:()=>number,list:T[]){const out=[...list];for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
const units=(n:number)=>`${n} ${n===1?'unit':'units'}`
const minus=(n:number)=>n<0?`−${-n}`:String(n)
const textChoices=(rng:()=>number,list:string[])=>shuffle(rng,list).map(t=>({id:t,text:t}))

/** Each student's own pair. Both must be right on the first try. k and h: one positive, one negative. a: −1 with the toggle, then a stretch or shrink with the slider. */
export function sectionPair(sec:SectionId,round:number,rng:()=>number=Math.random):LessonQuestion[]{
 if(sec==='k'){
  const up=1+Math.floor(rng()*6),down=-(1+Math.floor(rng()*6))
  return [up,down].map((k,i)=>{
   const n=Math.abs(k)
   return {id:`k${round}-q${i+1}`,prompt:`Question ${i+1}: Move the green k slider to ${minus(k)}. On your guide, write the values and equation lines for k = ${minus(k)}. How do the points of g compare with the points of f?`,target:{key:'k',value:k},
    choices:textChoices(rng,['up','down','right','left'].map(d=>`Every point moves ${d} ${units(n)}`)),answer:`Every point moves ${k>0?'up':'down'} ${units(n)}`,
    explain:`k = ${minus(k)} is added to every output, so every y-value changes by ${minus(k)}: the graph moves ${k>0?'up':'down'} ${units(n)}.`}
  })
 }
 if(sec==='h'){
  const right=1+Math.floor(rng()*5),left=-(1+Math.floor(rng()*5))
  return shuffle(rng,[right,left]).map((h,i)=>{
   const n=Math.abs(h),inside=h>0?`x − ${n}`:`x + ${n}`
   return {id:`h${round}-q${i+1}`,prompt:`Question ${i+1}: Move the purple h slider to ${minus(h)}. On your guide, write the values and equation lines for h = ${minus(h)}. How do the points of g compare with the points of f?`,target:{key:'h',value:h},
    choices:textChoices(rng,['right','left','up','down'].map(d=>`Every point moves ${d} ${units(n)}`)),answer:`Every point moves ${h>0?'right':'left'} ${units(n)}`,
    explain:h>0?`g(x) = f(${inside}): h = ${n}. Inside you see a minus sign, but every point moves right ${units(n)}. Inside the parentheses, the sign is the opposite of the direction.`
     :`g(x) = f(${inside}) is f(x − (${minus(h)})): h = ${minus(h)}. Inside you see a plus sign, but every point moves left ${units(n)}. Inside the parentheses, the sign is the opposite of the direction.`}
  })
 }
 const stretch=pick(rng,[2,3,.5])
 const describe=(a:number)=>a===.5?'Every y-value is multiplied by 1/2: a vertical shrink by a factor of 1/2':`Every y-value is multiplied by ${a}: a vertical stretch by a factor of ${a}`
 const wrongScale=(a:number)=>a===.5?'Every y-value is multiplied by 1/2: a vertical stretch by a factor of 1/2':`Every y-value is multiplied by ${a}: a vertical shrink by a factor of ${a}`
 return [
  {id:`a${round}-q1`,prompt:'Question 1: Tap a = −1. On your guide, write the values and equation lines for a = −1. How do the points of g compare with the points of f?',target:{key:'a',value:-1,control:'toggle'},
   choices:textChoices(rng,['Every y-value changes sign: a reflection in the x-axis','Every x-value changes sign: a reflection in the y-axis','Every point moves down 1 unit','Every y-value is multiplied by 2: a vertical stretch by a factor of 2']),answer:'Every y-value changes sign: a reflection in the x-axis',
   explain:'a = −1 multiplies every output by −1. Points above the x-axis flip below it and points below flip above: a reflection in the x-axis. Points on the x-axis stay put.'},
  {id:`a${round}-q2`,prompt:`Question 2: Now use the gold a slider. Move it to ${numText(stretch)}. On your guide, write the values and equation lines for a = ${numText(stretch)}. How do the points of g compare with the points of f?`,target:{key:'a',value:stretch,control:'slider'},
   choices:textChoices(rng,[describe(stretch),wrongScale(stretch),`Every point moves up ${numText(stretch)} ${stretch<=1?'unit':'units'}`,`Every point moves right ${numText(stretch)} ${stretch<=1?'unit':'units'}`]),answer:describe(stretch),
   explain:stretch===.5?'a = 1/2 multiplies every y-value by 1/2. The graph is pulled toward the x-axis: a vertical shrink. When 0 < |a| < 1, the graph shrinks.':`a = ${stretch} multiplies every y-value by ${stretch}. The graph is pulled away from the x-axis: a vertical stretch. When |a| > 1, the graph stretches.`},
 ]
}

// Speed round and warm-ups: parent dashed blue, g solid. Name the family, then pick the equation.
export type SpeedGraph={id:string;family:ExplorerFamily;vars:Vars;familyChoices:ExplorerFamily[];equationChoices:Choice[];answer:string}
export const speedFamilies:ExplorerFamily[]=['constant','linear','absolute','quadratic']
/** Plain TeX of g for any mix of a, h and k (no colors). */
export function eqTex(f:ExplorerFamily,v:{a?:number;h?:number;k?:number}){
 const a=v.a??1,h=v.h??0,k=v.k??0
 if(f==='constant')return `g(x)=${numTex(a+k)}`
 const inside=h===0?'x':h>0?`x-${numTex(h)}`:`x+${numTex(-h)}`,coefficient=a===1?'':a===-1?'-':numTex(a)
 const base=f==='linear'&&h!==0&&a!==1?`\\left(${inside}\\right)`:familyTex(f,inside)
 return `g(x)=${coefficient}${base}${k===0?'':k>0?`+${numTex(k)}`:`-${numTex(-k)}`}`
}
type Spec={a?:number;h?:number;k?:number}
/** Look-alike distractors, most tempting first: the sign trap, then the other variables with the same number. */
function distractors(f:ExplorerFamily,v:Spec):Spec[]{
 if(v.h){const n=Math.abs(v.h);return [{h:-v.h},{k:v.h>0?-n:n},{k:v.h>0?n:-n}]}
 if(v.a!==undefined&&v.a!==1){const a=v.a;return [{a:-a},{a:Math.abs(a)===.5?2*Math.sign(a):Math.abs(a)>=2?.5*Math.sign(a):2*Math.sign(a)},{k:a===-1?-1:a},f==='linear'?{k:-a}:{h:a===-1?1:-a}]}
 const k=v.k??0,n=Math.abs(k)
 if(f==='absolute'||f==='quadratic')return [{k:-k},{h:k>0?-n:n},{h:k>0?n:-n}]
 if(f==='linear')return [{k:-k},{k:k+(k>0?1:-1)},{k:2*k},{k:k+(k>0?-1:1)},{k:-2*k}]
 return [{k:-k},{k:k>0?k+1:k-1},{k:k-1},{k:k+1},{k:-k-2},{k:k+2}]
}
export function equationChoices(f:ExplorerFamily,v:Spec,count:2|3|4,rng:()=>number):Choice[]{
 const answer=eqTex(f,v),unique=[...new Set(distractors(f,v).map(d=>eqTex(f,d)).filter(o=>o!==answer))].slice(0,count-1)
 return shuffle(rng,[answer,...unique]).map(tex=>({id:tex,tex}))
}
const nonzero=(rng:()=>number,max:number)=>(rng()<.5?1:-1)*(1+Math.floor(rng()*max))
/** One speed graph. Section h and a rounds mix in earlier variables (one graph in three) as review. */
export function speedGraph(sec:SectionId,id:string,index:number,rng:()=>number,options:{family?:ExplorerFamily;spec?:Spec;count?:2|3|4}={}):SpeedGraph{
 const count=options.count??(index<2?2:index<4?3:4)
 let family=options.family,spec=options.spec
 const review=sec!=='k'&&rng()<1/3
 const kind:SectionId=review?(sec==='a'&&rng()<.5?'h':'k'):sec
 if(!spec){
  if(kind==='k')spec={k:nonzero(rng,5)}
  else if(kind==='h')spec={h:nonzero(rng,5)}
  else spec={a:pick(rng,[-1,-1,2,3,-2,.5,-.5])}
 }
 if(!family)family=spec.h!==undefined?pick(rng,['absolute','quadratic'] as ExplorerFamily[]):spec.a!==undefined?pick(rng,['linear','absolute','quadratic'] as ExplorerFamily[]):pick(rng,speedFamilies)
 const vars={a:spec.a??1,b:1 as const,h:spec.h??0,k:spec.k??0}
 return {id,family,vars,familyChoices:[...speedFamilies],equationChoices:equationChoices(family,spec,count,rng),answer:eqTex(family,spec)}
}
/** Warm-up 1 uses the student's own parent; warm-up 2 uses the other one with the opposite sign. Both show four choices. */
export function warmUp(sec:SectionId,which:1|2,ownFamily:ExplorerFamily,rng:()=>number):SpeedGraph{
 const other:ExplorerFamily=ownFamily==='quadratic'?'absolute':'quadratic',n=2+Math.floor(rng()*3)
 const spec:Spec=sec==='k'?{k:which===1?n:-n}:sec==='h'?{h:which===1?n:-n}:{a:which===1?2:-1}
 return speedGraph(sec,`warm${which}-${Math.floor(rng()*1e9)}`,9,rng,{family:which===1?ownFamily:other,spec,count:4})
}

/** Plain-text form of a TeX linear rule: -2x+5 → −2x + 5 */
const spaced=(t:string)=>t.replace(/-/g,' − ').replace(/\+/g,' + ').replace(/^ − /,'−')
const lin=(mm:number,bb:number)=>`${mm===1?'':mm===-1?'-':mm}x${bb===0?'':bb>0?`+${bb}`:`-${-bb}`}`
/** Closing questions: the rule, numeric examples, and test-style items (writing g from a non-parent f, families). */
export function sectionClosing(sec:SectionId,rng:()=>number=Math.random):LessonQuestion[]{
 if(sec==='k'){
  const six=2+Math.floor(rng()*6),five=2+Math.floor(rng()*6),c0=-(1+Math.floor(rng()*4)),m=pick(rng,[-3,-2,2,3]),b=pick(rng,[-4,2,5]),up=1+Math.floor(rng()*4),constant=pick(rng,[-6,4,8,9])
  return [
   {id:'c1',prompt:'g(x) = f(x) + k is a…',promptTex:'g(x)=f(x)+k',choices:textChoices(rng,['vertical translation of f(x) by k units (up when k > 0, down when k < 0)','horizontal translation of f(x) by k units','vertical stretch of f(x) by a factor of k','reflection of f(x) in the x-axis']),answer:'vertical translation of f(x) by k units (up when k > 0, down when k < 0)',explain:'Adding k outside f changes every output by k, so the graph slides up or down.'},
   {id:'c2',prompt:`g(x) = f(x) − ${six} is a…`,promptTex:`g(x)=f(x)-${six}`,choices:textChoices(rng,[`translation down ${units(six)}`,`translation up ${units(six)}`,`translation right ${units(six)}`,`translation left ${units(six)}`]),answer:`translation down ${units(six)}`,explain:`Subtracting ${six} outside f lowers every y-value by ${six}.`},
   {id:'c3',prompt:`The graph of g(x) = x − ${five} can be described as a…`,promptTex:`g(x)=x-${five}`,choices:textChoices(rng,[`vertical translation ${units(five)} down of the graph of the parent function`,`vertical translation ${units(five)} up of the graph of the parent function`,`horizontal translation ${units(five)} left of the graph of the parent function`,`horizontal stretch by a factor of ${five}`]),answer:`vertical translation ${units(five)} down of the graph of the parent function`,explain:`g(x) = x − ${five} is f(x) = x with ${five} subtracted outside: k = −${five}.`},
   {id:'c4',prompt:`The graph of g(x) = ${minus(c0)} compared with its parent function f(x) = 1 is a…`,promptTex:`g(x)=${c0}`,choices:textChoices(rng,[`vertical translation ${units(1-c0)} down`,`vertical translation ${units(1-c0)} up`,`vertical translation ${units(-c0)} down`,`horizontal translation ${units(-c0)} left`]),answer:`vertical translation ${units(1-c0)} down`,explain:`The constant parent is y = 1. From 1 down to ${minus(c0)} is ${1-c0} units, so k = ${minus(c0-1)}.`},
   {id:'c5',prompt:`Let f(x) = ${spaced(lin(m,b))}. Which function g is a translation ${units(up)} up from the graph of f?`,promptTex:`f(x)=${lin(m,b)}`,choices:shuffle(rng,[`g(x)=${lin(m,b+up)}`,`g(x)=${lin(m,b-up)}`,`g(x)=${m}(x-${up})${b>0?`+${b}`:`-${-b}`}`,`g(x)=${m}(x+${up})${b>0?`+${b}`:`-${-b}`}`]).map(t=>({id:t,tex:t})),answer:`g(x)=${lin(m,b+up)}`,explain:`Add ${up} to the whole function: g(x) = f(x) + ${up} = ${spaced(lin(m,b))} + ${up} = ${spaced(lin(m,b+up))}.`},
   {id:'c6',prompt:`Identify the function family to which f(x) = ${minus(constant)} belongs.`,promptTex:`f(x)=${constant}`,choices:['Constant','Linear','Absolute value','Quadratic'].map(t=>({id:t,text:t})),answer:'Constant',explain:`f(x) = ${minus(constant)} has no x: every output is ${minus(constant)}, a horizontal line. That is the constant family.`},
  ]
 }
 if(sec==='h'){
  const four=2+Math.floor(rng()*5),seven=2+Math.floor(rng()*6),three=1+Math.floor(rng()*5),m1=pick(rng,[2,3,4]),b1=pick(rng,[5,7,9]),left=2+Math.floor(rng()*4),m2=pick(rng,[-2,-3]),b2=pick(rng,[-7,-5,1]),right=2+Math.floor(rng()*5)
  const bTex=(b:number)=>b>0?`+${b}`:`-${-b}`
  return [
   {id:'c1',prompt:'g(x) = f(x − h) is a…',promptTex:'g(x)=f(x-h)',choices:textChoices(rng,['horizontal translation of f(x) by h units (right when h > 0, left when h < 0)','vertical translation of f(x) by h units','horizontal translation of f(x) by h units (left when h > 0, right when h < 0)','reflection of f(x) in the y-axis']),answer:'horizontal translation of f(x) by h units (right when h > 0, left when h < 0)',explain:'Subtracting h inside f moves every point h units sideways: right when h is positive, left when h is negative.'},
   {id:'c2',prompt:`g(x) = f(x + ${four}) is a…`,promptTex:`g(x)=f(x+${four})`,choices:textChoices(rng,[`translation left ${units(four)}`,`translation right ${units(four)}`,`translation up ${units(four)}`,`translation down ${units(four)}`]),answer:`translation left ${units(four)}`,explain:`x + ${four} = x − (−${four}), so h = −${four}. A plus sign inside moves the graph left.`},
   {id:'c3',prompt:`The graph of g(x) = |x + ${seven}| can be described as a…`,promptTex:`g(x)=\\left|x+${seven}\\right|`,choices:textChoices(rng,[`horizontal translation ${units(seven)} left of the graph of the parent function`,`horizontal translation ${units(seven)} right of the graph of the parent function`,`vertical translation ${units(seven)} up of the graph of the parent function`,`vertical stretch by a factor of ${seven}`]),answer:`horizontal translation ${units(seven)} left of the graph of the parent function`,explain:`The ${seven} is inside the absolute value with a plus sign: h = −${seven}, so the graph moves left ${units(seven)}.`},
   {id:'c4',prompt:`For g(x) = (x − ${three})², what is h, and which way does the graph move?`,promptTex:`g(x)=\\left(x-${three}\\right)^2`,choices:textChoices(rng,[`h = ${three}: right ${units(three)}`,`h = −${three}: left ${units(three)}`,`h = ${three}: left ${units(three)}`,`h = −${three}: down ${units(three)}`]),answer:`h = ${three}: right ${units(three)}`,explain:`(x − ${three}) matches x − h with h = ${three}. Positive h moves the graph right.`},
   {id:'c5',prompt:`Let f(x) = ${spaced(lin(m1,b1))}. Write a function g whose graph is a translation ${units(left)} to the left of the graph of f.`,promptTex:`f(x)=${lin(m1,b1)}`,choices:shuffle(rng,[`g(x)=${m1}(x+${left})${bTex(b1)}`,`g(x)=${m1}(x-${left})${bTex(b1)}`,`g(x)=${lin(m1,b1+left)}`,`g(x)=${lin(m1,b1-left)}`]).map(t=>({id:t,tex:t})),answer:`g(x)=${m1}(x+${left})${bTex(b1)}`,explain:`Replace x with x + ${left} everywhere in f: g(x) = f(x + ${left}) = ${m1}(x + ${left}) ${b1>0?'+':'−'} ${Math.abs(b1)}.`},
   {id:'c6',prompt:`Let f(x) = ${spaced(lin(m2,b2))}. Write a function g whose graph is a translation ${units(right)} to the right of the graph of f.`,promptTex:`f(x)=${lin(m2,b2)}`,choices:shuffle(rng,[`g(x)=${m2}(x-${right})${bTex(b2)}`,`g(x)=${m2}(x+${right})${bTex(b2)}`,`g(x)=${lin(m2,b2-right)}`,`g(x)=${lin(m2,b2+right)}`]).map(t=>({id:t,tex:t})),answer:`g(x)=${m2}(x-${right})${bTex(b2)}`,explain:`Replace x with x − ${right} everywhere in f: g(x) = f(x − ${right}) = ${m2}(x − ${right}) ${b2>0?'+':'−'} ${Math.abs(b2)}.`},
  ]
 }
 const five=pick(rng,[3,4,5]),half=pick(rng,[.5,.25]),halfText=half===.5?'1/2':'1/4',halfTex=half===.5?'\\tfrac{1}{2}':'\\tfrac{1}{4}',p=pick(rng,[2,3]),q=pick(rng,[1,2,3]),m=pick(rng,[6,9]),bb=pick(rng,[3,6]),plus=pick(rng,[2,3,4])
 return [
  {id:'c1',prompt:'g(x) = −f(x) is a…',promptTex:'g(x)=-f(x)',choices:textChoices(rng,['reflection of f(x) in the x-axis','reflection of f(x) in the y-axis','vertical translation of f(x) 1 unit down','vertical shrink of f(x)']),answer:'reflection of f(x) in the x-axis',explain:'a = −1 changes the sign of every y-value, so the graph flips over the x-axis.'},
  {id:'c2',prompt:`The graph of g(x) = ${five}|x| is a vertical…`,promptTex:`g(x)=${five}\\left|x\\right|`,choices:textChoices(rng,[`stretch by a factor of ${five}`,`shrink by a factor of ${five}`,`translation ${units(five)} up`,`reflection in the x-axis`]),answer:`stretch by a factor of ${five}`,explain:`a = ${five} and |a| > 1: every y-value is multiplied by ${five}, so the graph stretches away from the x-axis.`},
  {id:'c3',prompt:`The graph of g(x) = (${halfText})x² is a vertical…`,promptTex:`g(x)=${halfTex}x^2`,choices:textChoices(rng,[`shrink by a factor of ${halfText}`,`stretch by a factor of ${halfText}`,`translation ${halfText} unit down`,`reflection in the x-axis`]),answer:`shrink by a factor of ${halfText}`,explain:`a = ${halfText} and 0 < a < 1: every y-value is multiplied by ${halfText}, so the graph shrinks toward the x-axis.`},
  {id:'c4',prompt:`Let f(x) = ${p}(x − ${q})². Write a function g whose graph is a reflection in the x-axis of the graph of f.`,promptTex:`f(x)=${p}\\left(x-${q}\\right)^2`,choices:shuffle(rng,[`g(x)=-${p}\\left(x-${q}\\right)^2`,`g(x)=${p}\\left(x+${q}\\right)^2`,`g(x)=-${p}\\left(x+${q}\\right)^2`,`g(x)=${p}\\left(x-${q}\\right)^2-1`]).map(t=>({id:t,tex:t})),answer:`g(x)=-${p}\\left(x-${q}\\right)^2`,explain:`g(x) = −f(x) = −${p}(x − ${q})². Only the sign of the whole output changes; the inside stays the same.`},
  {id:'c5',prompt:`Let f(x) = ${m}x + ${bb}. Write a function g whose graph is a vertical shrink of the graph of f by a factor of 1/3.`,promptTex:`f(x)=${m}x+${bb}`,choices:shuffle(rng,[`g(x)=${m/3}x+${bb/3}`,`g(x)=${m*3}x+${bb*3}`,`g(x)=${m}x+${bb/3}`,`g(x)=${m/3}x+${bb}`]).map(t=>({id:t,tex:t})),answer:`g(x)=${m/3}x+${bb/3}`,explain:`g(x) = (1/3)·f(x) = (1/3)(${m}x + ${bb}) = ${m/3}x + ${bb/3}. Multiply every term of the output by 1/3.`},
  {id:'c6',prompt:`Identify the function family to which f(x) = x + ${plus} belongs.`,promptTex:`f(x)=x+${plus}`,choices:['Constant','Linear','Absolute value','Quadratic'].map(t=>({id:t,text:t})),answer:'Linear',explain:`f(x) = x + ${plus} is the parent y = x translated up ${units(plus)}: a straight line, the linear family.`},
 ]
}

// Paper steps, one at a time, each with a checklist of what should be on the guide at that point
export type PaperStep={text:string;check:string[]}
const unitWord=(n:number)=>units(Math.abs(n))
export function paperSteps(sec:SectionId,f:ExplorerFamily,passed:number[]):PaperStep[]{
 if(passed.length<2)return []
 const n=sections[sec].number,parent=parentPlain(f),[v1,v2]=passed,spec=(v:number):Partial<Vars>=>({[sec]:v})
 const move=(v:number)=>sec==='k'?`move every parent point ${v>0?'up':'down'} ${unitWord(v)}`:sec==='h'?`move every parent point ${v>0?'right':'left'} ${unitWord(v)}`:v===-1?'change the sign of every parent y-value (flip each point over the x-axis)':`multiply every parent y-value by ${numText(v)}`
 const describe=(v:number)=>sec==='k'?`g(x) is a vertical translation ${unitWord(v)} ${v>0?'up':'down'} of f(x)`:sec==='h'?`g(x) is a horizontal translation ${unitWord(v)} ${v>0?'right':'left'} of f(x)`:v===-1?'g(x) is a reflection in the x-axis of f(x)':Math.abs(v)>1?`g(x) is a vertical stretch of f(x) by a factor of ${numText(v)}`:`g(x) is a vertical shrink of f(x) by a factor of ${numText(v)}`
 const cap=(s:string)=>s[0].toUpperCase()+s.slice(1)
 return [
  {text:`On your Transformations Guide, Section ${n}, Question 1 grid: lightly graph ${parent} with your points.`,check:[`${parent} graphed lightly on the Question 1 grid`,'At least 5 points: the origin and two on each side of the y-axis']},
  {text:`${cap(move(v1))} and draw g through the moved points.`,check:['Each parent point moved','g drawn through the moved points']},
  {text:`Label the graph ${plainEquation(f,spec(v1))}.`,check:[`${sec} = ${numText(v1)}, your values line and equation line written in Question 1`,`Graph labeled ${plainEquation(f,spec(v1))}`]},
  {text:`Question 2 grid: graph ${parent}, ${move(v2)}, draw g and label it ${plainEquation(f,spec(v2))}.`,check:[`${sec} = ${numText(v2)}, your values line and equation line written in Question 2`,`${parent} and g graphed on the Question 2 grid`,`Graph labeled ${plainEquation(f,spec(v2))}`]},
  {text:`Under each graph, describe how g(x) is transformed from f(x). Example: ${describe(v1)}.`,check:['Question 1 description written','Question 2 description written']},
  {text:'Compare your graphs and labels with your partner before you go on.',check:['Graphs and labels compared with your partner']},
 ]
}
export const summaryPrompts:Record<SectionId,string[]>={
 k:['Complete the Section 1 summary on your guide: what k does, and the blanks for k > 0 and k < 0.','Do the notation practice problems in the conclusions box.'],
 h:['Complete the Section 2 summary on your guide: what h does, and the blanks for h > 0 and h < 0.','Do the notation practice problems in the conclusions box.'],
 a:['Complete the Section 3 summary on your guide: what a = −1 does, and the blanks for |a| > 1 and 0 < |a| < 1.','Do the notation practice problems in the conclusions box.'],
}
// Helpers used by tests
export const parentValue=(f:ExplorerFamily,x:number)=>parentY(f,x)
