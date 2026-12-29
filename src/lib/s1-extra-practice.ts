/** 1st Semester Extra Practice (Algebra 2, 2026–27): make-up work for students who finished semester 1 with 50–59%.
 *  30 fundamental problem types in teaching order (Unit 1A, then Unit 1B). Each type must be answered correctly
 *  three times in a row with no help (no hint, no Desmos hint) before the next type unlocks.
 *  Some types reuse the EOC review generators; the rest are new and kept at the fundamentals level.
 *  Self-contained apart from the EOC review module so node tests can import it. */
import {eocGenerator,fracTex,seededRng,type Choice,type GraphSpec,type Question as EocQuestion,type RuleId,type Rng} from './eoc-a2-review.ts'

export type PlotTarget={kind:'points';pts:{x:number;y:number}[]}|{kind:'line';m:number;b:number}|{kind:'vline';x:number}|{kind:'abs'|'quad';a:number;h:number;k:number}
export type Plot={target:PlotTarget;need:number;range:number;instructions:string}
/** The two sides to graph and their complete set of crossings. */
export type SideCheck={lhsTex:string;rhsTex:string;lhs:(x:number)=>number;rhs:(x:number)=>number;rhsHasX:boolean;intersections:Pt[]}
/** prove: after choosing an answer, the student graphs it on the touch grid; credit needs both parts right. */
export type LineShade='none'|'left'|'right'|'between'|'outside'
export type LineAnswer={points:{x:number;closed:boolean}[];shade:LineShade}
export type LineProve={answer:LineAnswer;instructions:string}
export const blankLine=():LineAnswer=>({points:[],shade:'none'})
export function lineCorrect(want:LineAnswer,got:LineAnswer){
 const key=(a:LineAnswer)=>[...a.points].sort((p,q)=>p.x-q.x).map(p=>`${p.x}${p.closed?'c':'o'}`).join('|')+`/${a.shade}`
 return key(want)===key(got)
}
/** proveLine: after answering, the student graphs the answer on a touch number line. */
export type Question=EocQuestion&{plot?:Plot;check?:SideCheck;prove?:Plot;proveLine?:LineProve}
export type Pt={x:number;y:number}

export const xpTitle='1st Semester Extra Practice'
export const xpSlug='beta/s1-extra-practice'
export const xpDescription='Extra work that must be completed by the end of the 1st week in second semester to receive a passing grade for first semester.'
export const passRun=3
/** Due at the end of Friday, January 8, 2027 in Decatur, Illinois (Central Standard Time, UTC−6). */
export const dueAt=Date.UTC(2027,0,9,6,0,0)
export const dueLabel='January 8, 2027'
/** Firebase Realtime Database folder for this school year's records. */
export const xpTerm='s1-2026'
export const districtEmail=(email:string|null|undefined)=>/^[^@\s]+@dps61\.(net|org)$/i.test(email??'')

export const units=[{title:'Unit 1A · Equations and inequalities',from:1,to:14},{title:'Unit 1B · Functions, lines and transformations',from:15,to:30}] as const
export const types:readonly {title:string;rule:RuleId}[]=[
 {title:'Two-step equations',rule:'literal'},
 {title:'Multi-step equations',rule:'literal'},
 {title:'Variables on both sides',rule:'literal'},
 {title:'Solve a formula for y',rule:'literal'},
 {title:'Inequalities: flip the sign',rule:'inequality'},
 {title:'Multi-step inequalities',rule:'inequality'},
 {title:'Match an inequality to its graph',rule:'inequality'},
 {title:'“And” compound inequalities',rule:'inequality'},
 {title:'“Or” compound inequalities',rule:'inequality'},
 {title:'Absolute value equations',rule:'absolute'},
 {title:'Isolate the absolute value first',rule:'absolute'},
 {title:'Absolute value: less than (“and”)',rule:'absolute'},
 {title:'Absolute value: greater than (“or”)',rule:'absolute'},
 {title:'Write an inequality from a situation',rule:'inequality'},
 {title:'Evaluate function notation',rule:'functions'},
 {title:'Substitute an expression into f(x)',rule:'functions'},
 {title:'Slope from two points',rule:'lines'},
 {title:'Slope from an equation',rule:'lines'},
 {title:'Graph a line from y = mx + b',rule:'lines'},
 {title:'Graph from standard form',rule:'lines'},
 {title:'Write a line from a slope and a point',rule:'lines'},
 {title:'Write a line from two points',rule:'lines'},
 {title:'Parallel and perpendicular lines',rule:'parallel'},
 {title:'Linear model from a table',rule:'models'},
 {title:'Identify the parent function',rule:'functions'},
 {title:'Describe the transformations',rule:'transformations'},
 {title:'Graph a transformation from words',rule:'transformations'},
 {title:'Name a transformation from a graph',rule:'transformations'},
 {title:'Graph from vertex form',rule:'quadratics'},
 {title:'Quadratic features: vertex, axis, y-intercept',rule:'quadratics'},
]
export const typeCount=types.length

export const xpInfo=[
 {label:'Purpose',value:xpDescription},
 {label:'Skills',value:'The fundamentals of every semester 1 topic: equations, formulas, inequalities, compound and absolute value inequalities, function notation, slope, graphing and writing lines, parallel and perpendicular lines, linear models, parent functions, transformations and parabolas. 30 problem types in the order they were taught.'},
 {label:'How to pass',value:'Each problem type needs 3 correct in a row with no help. A miss, a hint or a Desmos hint starts the 3 over. Type 1 must be passed before type 2 opens, and so on.'},
 {label:'Saving',value:'No sign-in. Your work is saved only on this device for 3 weeks, so use the same device every time. When you pass all 30 types, save your completion record and show it to your teacher.'},
] as const

/* ---------- helpers (same conventions as the EOC review) ---------- */
const int=(r:Rng,lo:number,hi:number)=>lo+Math.floor(r()*(hi-lo+1))
const pick=<T,>(r:Rng,list:readonly T[]):T=>list[Math.floor(r()*list.length)]
function shuffle<T>(r:Rng,list:T[]):T[]{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const nonzero=(r:Rng,lo:number,hi:number)=>{let v=0;while(!v)v=int(r,lo,hi);return v}
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):Math.abs(a)
/** Put the correct choice (index 0) in a random position. Duplicate texts are dropped, so callers pass spares. */
function place(r:Rng,list:Choice[]):{choices:Choice[];answer:number}{
 const seen=new Set<string>(),kept:Choice[]=[]
 for(const c of list){const k=JSON.stringify(c);if(seen.has(k))continue;seen.add(k);kept.push(c);if(kept.length===4)break}
 const order=shuffle(r,kept.map((_,i)=>i));return {choices:order.map(i=>kept[i]),answer:order.indexOf(0)}
}
const term=(c:number,v='x')=>c===1?v:c===-1?`-${v}`:`${c}${v}`
const signed=(c:number)=>c>0?` + ${c}`:c<0?` - ${-c}`:''
const signedX=(c:number,v='x')=>c===1?` + ${v}`:c===-1?` - ${v}`:c?`${signed(c)}${v}`:''
const shiftX=(h:number)=>h===0?'x':`x${signed(-h)}`
const absTex=(inner:string)=>`\\left|${inner}\\right|`
const pair=(x:number,y:number)=>`(${x}, ${y})`
function fracTerm(n:number,d:number,v='x'){if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;n/=g;d/=g;if(n===0)return '0';if(d===1)return term(n,v);return `${n<0?'-':''}\\frac{${Math.abs(n)}}{${d}}${v}`}
function signedFrac(n:number,d:number){if(d<0){n=-n;d=-d}if(n===0)return '';const t=fracTex(Math.abs(n),d);return n>0?` + ${t}`:` - ${t}`}
/** y = mx + b with m = n/d and b = bn/bd, written the way students write it. */
export function lineTex(n:number,d:number,bn:number,bd=1){const m=fracTerm(n,d);return m==='0'?`y = ${fracTex(bn,bd)}`:`y = ${m}${signedFrac(bn,bd)}`}
function coefTex(a:number){return a===1?'':a===-1?'-':Number.isInteger(a)?String(a):`${a<0?'-':''}\\frac{1}{${Math.round(1/Math.abs(a))}}`}
export function vertexTex(kind:'abs'|'quad',a:number,h:number,k:number){return `${coefTex(a)}${kind==='abs'?absTex(shiftX(h)):`(${shiftX(h)})^2`}${signed(k)}`}
const OPS=['<','>','\\le','\\ge'] as const
type Op=typeof OPS[number]
const flipOp=(op:Op):Op=>({'<':'>','>':'<','\\le':'\\ge','\\ge':'\\le'} as const)[op]
const strict=(op:Op)=>op==='<'||op==='>'
const names=['Jordan','Avery','Maya','Luis','Priya','Darius','Elena','Sam','Kenji','Rosa','Malik','Tess']
type Gen=(r:Rng)=>Omit<Question,'n'|'id'>
const T=(text:string):Choice=>({text})

/* ---------- Unit 1A ---------- */
/** 1. ax + b = c */
const t1:Gen=r=>{
 const a=pick(r,[2,3,4,5,6,-2,-3,-4,-5]),x=nonzero(r,-9,9),b=nonzero(r,-12,12),c=a*x+b,lhs=`${term(a)}${signed(b)}`
 return {prompt:`Solve: $${lhs} = ${c}$`,givens:[],choices:[],answer:-1,typed:{value:x,label:'x ='},rule:'literal',desmos:[`y=${lhs}`,`y=${c}`],
  check:{lhsTex:lhs,rhsTex:String(c),lhs:v=>a*v+b,rhs:()=>c,rhsHasX:false,intersections:[{x,y:c}]},
  desmosHints:[`Graph the left side: $y = ${lhs}$. Graph the right side: $y = ${c}$.`,'Tap the point where the two graphs cross. Its x-value is the answer.'],
  hints:[`Undo the $${signed(b).trim()}$ first: ${b>0?'subtract':'add'} ${Math.abs(b)} on both sides.`,`Then divide both sides by $${a}$.`],
  solution:[`$${term(a)} = ${c-b}$`,`$x = \\frac{${c-b}}{${a}} = ${x}$`]}
}
/** 2. a(x + p) + qx = c, distribute and combine like terms */
const t2:Gen=r=>{
 let a=0,q=0;do{a=pick(r,[2,3,4,5,-2,-3]);q=nonzero(r,-4,5)}while(a+q===0)
 const p=nonzero(r,-6,6),x=nonzero(r,-8,8),c=a*(x+p)+q*x,lhs=`${a}(${shiftX(-p)})${signedX(q)}`
 return {prompt:`Solve: $${lhs} = ${c}$`,givens:[],choices:[],answer:-1,typed:{value:x,label:'x ='},rule:'literal',desmos:[`y=${lhs}`,`y=${c}`],
  check:{lhsTex:lhs,rhsTex:String(c),lhs:v=>a*(v+p)+q*v,rhs:()=>c,rhsHasX:false,intersections:[{x,y:c}]},
  desmosHints:[`Graph $y = ${lhs}$ and $y = ${c}$.`,'Tap the point where they cross. Its x-value is the answer.'],
  hints:[`Distribute the $${a}$: $${term(a)}${signed(a*p)}${signedX(q)}$.`,`Combine the x terms: $${term(a+q)}${signed(a*p)} = ${c}$. Then solve the two-step equation.`],
  solution:[`$${term(a)}${signed(a*p)}${signedX(q)} = ${c}$`,`$${term(a+q)}${signed(a*p)} = ${c}$`,`$${term(a+q)} = ${c-a*p}$`,`$x = ${x}$`]}
}
/** 3. ax + b = cx + d */
const t3:Gen=r=>{
 let a=0,c=0;do{a=nonzero(r,-7,9);c=nonzero(r,-7,9)}while(a===c||Math.abs(a-c)>9)
 const x=nonzero(r,-9,9),b=int(r,-15,15),d=a*x+b-c*x,lhs=`${term(a)}${signed(b)}`,rhs=`${term(c)}${signed(d)}`
 return {prompt:`Solve: $${lhs} = ${rhs}$`,givens:[],choices:[],answer:-1,typed:{value:x,label:'x ='},rule:'literal',desmos:[`y=${lhs}`,`y=${rhs}`],
  check:{lhsTex:lhs,rhsTex:rhs,lhs:v=>a*v+b,rhs:v=>c*v+d,rhsHasX:true,intersections:[{x,y:a*x+b}]},
  desmosHints:[`Graph each side as its own line: $y = ${lhs}$ and $y = ${rhs}$.`,'Tap the point where the lines cross. Its x-value is the answer.'],
  hints:[`Get the x terms on one side: ${c>0?'subtract':'add'} $${term(Math.abs(c))}$ on both sides.`,`Then get the numbers on the other side and divide by $${a-c}$.`],
  solution:[`$${term(a-c)}${signed(b)} = ${d}$`,`$${term(a-c)} = ${d-b}$`,`$x = ${x}$`]}
}
/** 4. Solve for y: Ax + By = C or x = (1/n)y + k */
const t4:Gen=r=>{
 const y=(t:string)=>T(`$y = ${t}$`)
 if(r()<0.6){
  let A=0,B=0;do{A=nonzero(r,-6,6);B=pick(r,[2,3,4,5,-2,-3,-4])}while(Math.abs(A)===Math.abs(B));const C=nonzero(r,-12,12)
  const right=lineTex(-A,B,C,B),list=[y(right.slice(4)),y(lineTex(A,B,C,B).slice(4)),y(lineTex(-A,B,-C,B).slice(4)),y(`${term(-A)}${signed(C)}`),y(lineTex(-A,1,C,B).slice(4)),y(lineTex(-B,A,C,A).slice(4))]
  const {choices,answer}=place(r,list),eq=`${term(A)}${signedX(B,'y')} = ${C}`
  return {prompt:`Solve for $y$: $${eq}$`,givens:[],choices,answer,rule:'literal',desmos:[eq],
   desmosHints:[`Type $${eq}$ into Desmos.`,'Type each answer choice on its own line. The correct one lands exactly on top of the first line.'],
   hints:[`Move the x term: ${A>0?'subtract':'add'} $${term(Math.abs(A))}$ on both sides: $${term(B,'y')} = ${term(-A)}${signed(C)}$.`,`Divide **every** term by $${B}$.`],
   solution:[`$${term(B,'y')} = ${term(-A)}${signed(C)}$`,`$y = \\frac{${term(-A)}${signed(C)}}{${B}}$`,`$${right}$`]}
 }
 const n=pick(r,[2,3,4]),k=nonzero(r,-8,8),eq=`x = \\frac{1}{${n}}y${signed(k)}`
 const {choices,answer}=place(r,[y(`${n}x${signed(-n*k)}`),y(`${n}x${signed(-k)}`),y(`${n}x${signed(n*k)}`),y(`\\frac{1}{${n}}x${signed(-k)}`),y(`${n}x${signed(k)}`)])
 return {prompt:`Solve for $y$: $${eq}$`,givens:[],choices,answer,rule:'literal',desmos:[eq],
  desmosHints:[`Type $${eq}$ into Desmos.`,'Type each answer choice on its own line. The correct one lands exactly on top of the first line.'],
  hints:[`Undo the $${signed(k).trim()}$ first: $x${signed(-k)} = \\frac{1}{${n}}y$.`,`Multiply **both** sides by ${n}. Every term on the left gets multiplied.`],
  solution:[`$x${signed(-k)} = \\frac{1}{${n}}y$`,`$y = ${n}(x${signed(-k)})$`,`$y = ${n}x${signed(-n*k)}$`]}
}
const ineqChoices=(r:Rng,op:Op,k:number)=>place(r,[T(`$x ${op} ${k}$`),T(`$x ${flipOp(op)} ${k}$`),T(`$x ${op} ${-k}$`),T(`$x ${flipOp(op)} ${-k}$`)])
/** 5. ax + b op c, often with a negative a */
const t5:Gen=r=>{
 const a=pick(r,[-2,-3,-4,-5,-6,2,3,-1]),x=nonzero(r,-9,9),b=int(r,-10,10),c=a*x+b,op=pick(r,OPS),after=a<0?flipOp(op):op,lhs=`${term(a)}${signed(b)}`
 const {choices,answer}=ineqChoices(r,after,x)
 return {prompt:`Solve: $${lhs} ${op} ${c}$`,givens:[],choices,answer,rule:'inequality',desmos:[`${lhs}${op==='\\le'?'\\le':op==='\\ge'?'\\ge':op}${c}`],
  desmosHints:[`Type the inequality into Desmos exactly as written. (For $\\le$ type <=, for $\\ge$ type >=.)`,'Look at the boundary line and which side is shaded. Shaded left means $x$ is less; shaded right means $x$ is greater.'],
  proveLine:{answer:{points:[{x,closed:!strict(after)}],shade:after==='<'||after==='\\le'?'left':'right'},instructions:'**Prove it:** graph your answer on the number line. Tap a number for a closed dot, tap again for an open dot, then shade.'},
  hints:[b?`Undo the $${signed(b).trim()}$ first: $${term(a)} ${op} ${c-b}$.`:`Divide both sides by $${a}$.`,a<0?`Divide by $${a}$. Dividing by a **negative** number **flips** the sign.`:`Divide by $${a}$. The sign stays the same because $${a}$ is positive.`],
  solution:[`$${term(a)} ${op} ${c-b}$`,a<0?`Divide by $${a}$ and flip: $x ${after} ${x}$`:`Divide by $${a}$: $x ${after} ${x}$`]}
}
/** 6. a(bx + c) op d */
const t6:Gen=r=>{
 const a=pick(r,[2,3,4,-2,-3]),b=pick(r,[1,2,-1,-2]),x=nonzero(r,-8,8),c=nonzero(r,-6,6),d=a*(b*x+c),op=pick(r,OPS),after=a*b<0?flipOp(op):op,inner=`${term(b)}${signed(c)}`
 const {choices,answer}=ineqChoices(r,after,x)
 return {prompt:`Solve: $${a}(${inner}) ${op} ${d}$`,givens:[],choices,answer,rule:'inequality',desmos:[`${a}(${inner})${op}${d}`],
  desmosHints:['Type the inequality into Desmos exactly as written. (For $\\le$ type <=, for $\\ge$ type >=.)','Look at the boundary line and which side is shaded. Shaded left means $x$ is less; shaded right means $x$ is greater.'],
  proveLine:{answer:{points:[{x,closed:!strict(after)}],shade:after==='<'||after==='\\le'?'left':'right'},instructions:'**Prove it:** graph your answer on the number line. Tap a number for a closed dot, tap again for an open dot, then shade.'},
  hints:[`Distribute: $${term(a*b)}${signed(a*c)} ${op} ${d}$.`,`Undo the $${signed(a*c).trim()}$, then divide by $${a*b}$.${a*b<0?' Dividing by a negative **flips** the sign.':''}`],
  solution:[`$${term(a*b)}${signed(a*c)} ${op} ${d}$`,`$${term(a*b)} ${op} ${d-a*c}$`,`$x ${after} ${x}$`]}
}
/** 7. Match an inequality to its number-line graph */
const t7:Gen=r=>{
 const k=int(r,-7,7),op=pick(r,OPS),open=strict(op),dir:'left'|'right'=op==='<'||op==='\\le'?'left':'right',other=dir==='left'?'right':'left'
 const g=(boundary:number,o:boolean,d:'left'|'right'):Choice=>({graph:{kind:'numberline',boundary,open:o,dir:d}})
 const {choices,answer}=place(r,shuffle(r,[g(k,!open,dir),g(k,open,other),g(k,!open,other)]).reduce((l,c)=>[...l,c],[g(k,open,dir)]))
 const backwards=r()<0.35,shown=backwards?`${k} ${flipOp(op)} x`:`x ${op} ${k}`
 return {prompt:`Which graph shows $${shown}$?`,givens:[],choices,answer,rule:'inequality',
  hints:[backwards?`Read it with $x$ first: $${shown}$ means the same as $x ${op} ${k}$.`:`$${op}$ ${open?'does not include':'includes'} ${k}.`,`${open?'$<$ and $>$: open circle':'$\\le$ and $\\ge$: closed (filled) circle'}. Less than shades left; greater than shades right.`],
  solution:[backwards?`$${shown}$ is the same as $x ${op} ${k}$.`:`$x ${op} ${k}$`,`${open?'Open':'Closed'} circle at ${k}, shaded to the ${dir}.`]}
}
/** 8. c ≤ ax + b < d */
const t8:Gen=r=>{
 const a=pick(r,[2,3,4,5]),b=int(r,-9,9);let lo=0,hi=0;do{lo=int(r,-8,5);hi=lo+int(r,2,7)}while(hi>9)
 const l1=pick(r,['<','\\le'] as const),l2=pick(r,['<','\\le'] as const),L=a*lo+b,H=a*hi+b,mid=`${term(a)}${signed(b)}`
 const s=(x:number,o1:string,y:number,o2:string)=>T(`$${x} ${o1} x ${o2} ${y}$`)
 const sw=(o:string)=>o==='<'?'\\le':'<'
 const {choices,answer}=place(r,[s(lo,l1,hi,l2),s(lo,sw(l1),hi,sw(l2)),s(L-b,l1,H-b,l2),s(lo,l1,H,l2),s(lo-1,l1,hi+1,l2),s(-hi,l1,-lo,l2)])
 return {prompt:`Solve: $${L} ${l1} ${mid} ${l2} ${H}$`,givens:[],choices,answer,rule:'inequality',
  desmosHints:[`Type $${L} ${l1} ${mid} ${l2} ${H}$ into Desmos (type <= for $\\le$).`,'The shaded band is the answer. Tap where each boundary line crosses the x-axis.'],
  proveLine:{answer:{points:[{x:lo,closed:l1==='\\le'},{x:hi,closed:l2==='\\le'}],shade:'between'},instructions:'**Prove it:** graph your answer on the number line. Tap a number for a closed dot, tap again for an open dot, then shade.'},
  hints:['Do the same step to **all three** parts.',`${b>0?'Subtract':'Add'} ${Math.abs(b)} from all three parts, then divide all three parts by ${a}.`],
  solution:[`$${L-b} ${l1} ${term(a)} ${l2} ${H-b}$`,`$${lo} ${l1} x ${l2} ${hi}$`]}
}
/** 9. ax + b < c or dx + e > f */
const t9:Gen=r=>{
 const lo=int(r,-8,1),hi=lo+int(r,2,7),a=pick(r,[1,2,3]),b=int(r,-6,6),d=pick(r,[1,2,4]),e=int(r,-6,6),o1=pick(r,['<','\\le'] as const),o2=o1==='<'?'>':'\\ge'
 const p1=`${term(a)}${signed(b)} ${o1} ${a*lo+b}`,p2=`${term(d)}${signed(e)} ${o2} ${d*hi+e}`
 const or=(x:number,y:number,q1:string,q2:string)=>T(`$x ${q1} ${x}$ or $x ${q2} ${y}$`)
 const {choices,answer}=place(r,[or(lo,hi,o1,o2),T(`$${lo} ${o1} x ${o1} ${hi}$`),or(lo,hi,o2,o1),or(a*lo,d*hi,o1,o2),or(-lo,-hi,o1,o2)])
 return {prompt:`Solve: $${p1}$ or $${p2}$`,givens:[],choices,answer,rule:'inequality',
  desmosHints:[`Type each inequality on its own line: $${p1}$ and $${p2}$.`,'Each one shades one side. "Or" means every value shaded by either one.'],
  proveLine:{answer:{points:[{x:lo,closed:o1==='\\le'},{x:hi,closed:o1==='\\le'}],shade:'outside'},instructions:'**Prove it:** graph your answer on the number line. Tap a number for a closed dot, tap again for an open dot, then shade.'},
  hints:['Solve each inequality by itself. "Or" keeps both answers.',`Left: $${term(a)} ${o1} ${a*lo}$. Right: $${term(d)} ${o2} ${d*hi}$.`],
  solution:[`$${term(a)} ${o1} ${a*lo}$ → $x ${o1} ${lo}$`,`$${term(d)} ${o2} ${d*hi}$ → $x ${o2} ${hi}$`,`$x ${o1} ${lo}$ or $x ${o2} ${hi}$`]}
}
const pairs=(p:number,q:number)=>{const [s,t]=[p,q].sort((x,y)=>x-y);return `$x = ${s}$ or $x = ${t}$`}
/** 10. |x − a| = b or |ax − b| = c with whole-number answers */
const t10:Gen=r=>{
 const a=pick(r,[1,1,2,3]),s=nonzero(r,-4,4),m=int(r,1,5)*a,b=a*s,c=m,inner=`${term(a)}${signed(-b)}`
 const x1=(b+c)/a,x2=(b-c)/a
 const {choices,answer}=place(r,[T(pairs(x1,x2)),T(pairs(-x1,-x2)),T(`$x = ${x1}$ only`),T(pairs((-b+c)/a,(-b-c)/a)),T('No solution')])
 return {prompt:`Solve: $${absTex(inner)} = ${c}$`,givens:[],choices,answer,rule:'absolute',desmos:[`y=\\left|${inner}\\right|`,`y=${c}`],
  desmosHints:[`Graph $y = ${absTex(inner)}$ and $y = ${c}$. Use the $|a|$ key for the bars.`,'Tap each point where they cross. The x-values are the two answers.'],
  check:{lhsTex:absTex(inner),rhsTex:String(c),lhs:x=>Math.abs(a*x-b),rhs:()=>c,rhsHasX:false,intersections:[{x:x1,y:c},{x:x2,y:c}]},
  proveLine:{answer:{points:[{x:x1,closed:true},{x:x2,closed:true}],shade:'none'},instructions:'**Prove it:** put a closed dot on the number line at each solution. No shading: an equation has just these points.'},
  hints:['Write two equations: the inside equals the number, or the inside equals the **negative** of the number.',`$${inner} = ${c}$ or $${inner} = -${c}$`],
  solution:[`$${inner} = ${c}$ → $x = ${x1}$`,`$${inner} = -${c}$ → $x = ${x2}$`]}
}
/** 11. Isolate first (reuses EOC question 9: two solutions, one, or none) */
const t11:Gen=r=>{
 const question=eocGenerator(9)(r)
 return {...question,desmosHints:['Graph the left and right sides as separate y equations.','Read the x-value at every crossing. If the graphs never meet, there is no solution.']}
}
/** 12–13. |x − c| op d, "and" (less than) or "or" (greater than) */
function absIneq(r:Rng,and:boolean){
 const a=pick(r,[1,1,2]);let lo=0,hi=0,b=0;do{lo=int(r,-8,4);hi=lo+pick(r,[2,4,6,8]);b=a*(lo+hi)/2}while(b===0||hi>9)
 const c=a*(hi-lo)/2,op=and?pick(r,['<','\\le'] as const):pick(r,['>','\\ge'] as const),inc=strict(op)?'<':'\\le',ex=strict(op)?'>':'\\ge',inner=`${term(a)}${signed(-b)}`
 const between=`$${lo} ${inc} x ${inc} ${hi}$`,outside=`$x ${inc} ${lo}$ or $x ${ex} ${hi}$`
 const {choices,answer}=place(r,and?[T(between),T(outside),T(`$x ${inc} ${hi}$`),T(`$${-hi} ${inc} x ${inc} ${-lo}$`)]:[T(outside),T(between),T(`$x ${ex} ${hi}$`),T(`$x ${inc} ${-hi}$ or $x ${ex} ${-lo}$`)])
 return {prompt:`Solve: $${absTex(inner)} ${op} ${c}$`,givens:[],choices,answer,rule:'absolute' as RuleId,
  desmosHints:[`Type $${absTex(inner)} ${op} ${c}$ into Desmos (use the $|a|$ key; type <= or >= for $\\le$ or $\\ge$).`,'One shaded band in the middle is an "and" answer. Two shaded sides is an "or" answer. Tap where each boundary crosses the x-axis.'],
  proveLine:{answer:{points:[{x:lo,closed:!strict(op)},{x:hi,closed:!strict(op)}],shade:(and?'between':'outside') as LineShade},instructions:'**Prove it:** graph your answer on the number line. Tap a number for a closed dot, tap again for an open dot, then shade.'},
  hints:[and?'Less than: the inside is **between** $-c$ and $c$, an "and" answer.':'Greater than: the inside is **outside** $-c$ and $c$, an "or" answer.',and?`$-${c} ${op} ${inner} ${op} ${c}$`:`$${inner} ${op} ${c}$ or $${inner} ${flipOp(op)} -${c}$`],
  solution:[and?`$-${c} ${op} ${inner} ${op} ${c}$`:`$${inner} ${op} ${c}$ or $${inner} ${flipOp(op)} -${c}$`,`Answer: ${and?between:outside}`]}
}
const t12:Gen=r=>absIneq(r,true)
const t13:Gen=r=>absIneq(r,false)
/** 14. Write an inequality from a situation (EOC question 7) */
const t14:Gen=r=>eocGenerator(7)(r)

/* ---------- Unit 1B ---------- */
/** 15. Evaluate function notation (linear or quadratic) */
const t15:Gen=r=>{
 if(r()<0.4){
  const m=nonzero(r,-6,6),b=int(r,-9,9),n=nonzero(r,-6,6),name=pick(r,['f','g','h']),fx=`${term(m)}${signed(b)}`
  return {prompt:`If $${name}(x) = ${fx}$, find $${name}(${n})$.`,givens:[],choices:[],answer:-1,typed:{value:m*n+b,label:`${name}(${n}) =`},rule:'functions',desmos:[`${name}(x)=${fx}`,`${name}(${n})`],
   desmosHints:[`Type $${name}(x) = ${fx}$ into Desmos.`,`On the next line type $${name}(${n})$. Desmos shows its value.`],
   hints:[`Replace $x$ with $(${n})$: $${m}(${n})${signed(b)}$.`,'Multiply first, then add or subtract.'],
   solution:[`$${name}(${n}) = ${m}(${n})${signed(b)}$`,`$= ${m*n}${signed(b)} = ${m*n+b}$`]}
 }
 const a=pick(r,[1,2,3,-1,-2]),b=nonzero(r,-6,6),c=int(r,-9,9),n=nonzero(r,-4,4),name=pick(r,['f','g','h']),fx=`${term(a,'x^2')}${signedX(b)}${signed(c)}`,v=a*n*n+b*n+c
 const sub=`${a===1?'':a===-1?'-':a}(${n})^2 ${b<0?'-':'+'} ${Math.abs(b)===1?'':Math.abs(b)}(${n})${signed(c)}`
 return {prompt:`If $${name}(x) = ${fx}$, find $${name}(${n})$.`,givens:[],choices:[],answer:-1,typed:{value:v,label:`${name}(${n}) =`},rule:'functions',desmos:[`${name}(x)=${fx}`,`${name}(${n})`],
  desmosHints:[`Type $${name}(x) = ${fx}$ into Desmos.`,`On the next line type $${name}(${n})$. Desmos shows its value.`],
  hints:[`Replace every $x$ with $(${n})$: $${sub}$.`,`Square first: $(${n})^2 = ${n*n}$. Then multiply, then add and subtract.`],
  solution:[`$${name}(${n}) = ${sub}$`,`$= ${a*n*n}${signed(b*n)}${signed(c)}$`,`$= ${v}$`]}
}
/** 16. f(x + k), f(x − k), f(−x) or f(2x) for a linear f */
const t16:Gen=r=>{
 const m=nonzero(r,-5,5),b=nonzero(r,-8,8),k=int(r,1,6),mode=pick(r,['plus','minus','neg','double'] as const),fx=`${term(m)}${signed(b)}`
 const arg=mode==='plus'?`x + ${k}`:mode==='minus'?`x - ${k}`:mode==='neg'?'-x':'2x'
 const f=(t:string)=>T(`$${t}$`)
 let list:Choice[],steps:string[]
 if(mode==='plus'||mode==='minus'){const s=mode==='plus'?k:-k;list=[f(`${term(m)}${signed(m*s+b)}`),f(`${term(m)}${signed(s+b)}`),f(`${term(m)}${signed(m*s)}`),f(`${term(m+s)}${signed(b)}`),f(`${term(m)}${signed(b-m*s)}`),f(`${term(-m)}${signed(m*s+b)}`),f(`${term(m)}${signed(m*s-b)}`),f(`${term(m)}${signed(m*s+b+1)}`)];steps=[`$f(${arg}) = ${m}(${arg})${signed(b)}$`,`$= ${term(m)}${signed(m*s)}${signed(b)}$`,`$= ${term(m)}${signed(m*s+b)}$`]}
 else if(mode==='neg'){list=[f(`${term(-m)}${signed(b)}`),f(`${term(-m)}${signed(-b)}`),f(`${term(m)}${signed(-b)}`),f(`${term(m)}${signed(b)}`)];steps=[`$f(-x) = ${m}(-x)${signed(b)}$`,`$= ${term(-m)}${signed(b)}$`]}
 else{list=[f(`${term(2*m)}${signed(b)}`),f(`${term(2*m)}${signed(2*b)}`),f(`${term(m)}${signed(b+2)}`),f(`${term(m+2)}${signed(b)}`),f(`${term(-2*m)}${signed(b)}`),f(`${term(m)}${signed(2*b)}`)];steps=[`$f(2x) = ${m}(2x)${signed(b)}$`,`$= ${term(2*m)}${signed(b)}$`]}
 const {choices,answer}=place(r,list)
 return {prompt:`If $f(x) = ${fx}$, find $f(${arg})$.`,givens:[],choices,answer,rule:'functions',
  desmosHints:[`Type $f(x) = ${fx}$, then type $y = f(${arg})$.`,'Type each answer choice. The correct one lands exactly on top of $y = f('+arg+')$.'],
  hints:[`Replace every $x$ in $f$ with $(${arg})$, in parentheses.`,mode==='plus'||mode==='minus'?`Distribute the $${m}$, then combine the numbers.`:'Multiply, then simplify.'],
  solution:steps}
}
/** 17. Slope from two points (EOC question 16, typed) */
const t17:Gen=r=>{
 let x1=0,y1=0,x2=0,y2=0;do{x1=int(r,-7,7);y1=int(r,-7,7);x2=int(r,-7,7);y2=int(r,-7,7)}while(x1===x2||y1===y2||Math.abs(y2-y1)===Math.abs(x2-x1))
 return {prompt:`Find the slope of the line that passes through $${pair(x1,y1)}$ and $${pair(x2,y2)}$.`,givens:[],choices:[],answer:-1,typed:{value:(y2-y1)/(x2-x1),label:'m ='},rule:'lines',desmos:[`(${x1},${y1})`,`(${x2},${y2})`],
  prove:{target:{kind:'points',pts:[{x:x1,y:y1},{x:x2,y:y2}]},need:2,range:8,instructions:'**Prove it:** plot both points. Then count: up or down (rise), then right (run). Does $\\frac{rise}{run}$ match your slope?'},
  desmosHints:[`Plot both points in Desmos: type $${pair(x1,y1)}$ and $${pair(x2,y2)}$.`,'From the left point, count how far up (+) or down (−) and how far right you go to reach the other point.'],
  hints:['$m = \\frac{y_2 - y_1}{x_2 - x_1}$ (change in y over change in x).','Subtract in the same order on top and bottom. A fraction such as -3/4 is a fine answer.'],
  solution:[`$m = \\frac{${y2} - (${y1})}{${x2} - (${x1})}$`,`$= \\frac{${y2-y1}}{${x2-x1}} = ${fracTex(y2-y1,x2-x1)}$`]}
}
/** 18. Slope from y = mx + b or Ax + By = C (typed) */
const t18:Gen=r=>{
 if(r()<0.45){
  const [n,d]=pick(r,[[1,1],[-1,1],[2,1],[-3,1],[4,1],[1,2],[-1,2],[2,3],[-2,3],[3,4],[-3,4],[5,2],[-5,8]] as const),b=int(r,-9,9),eq=lineTex(n,d,b)
  return {prompt:`Find the slope of the line $${eq}$.`,givens:[],choices:[],answer:-1,typed:{value:n/d,label:'m ='},rule:'lines',desmos:[eq],
   prove:{...linePlot(n/d,b),range:10,instructions:'**Prove it:** graph the line. Plot **2 points** on it, using the slope from one to the other.'},
   desmosHints:[`Type $${eq}$ into Desmos.`,'From any point on the line, move right 1. How far up (+) or down (−) is the line? That is the slope.'],
   hints:['In $y = mx + b$, the slope is $m$, the number multiplied by $x$.','Keep its sign. Fractions such as -2/3 are fine.'],
   solution:[`$m = ${fracTex(n,d)}$`]}
 }
 let A=0,B=0;do{A=nonzero(r,-8,8);B=nonzero(r,-8,8)}while(Math.abs(A)===Math.abs(B))
 let C=0;do{C=nonzero(r,-12,12)}while(C%B!==0&&C%A!==0)
 const eq=`${term(A)}${signedX(B,'y')} = ${C}`
 return {prompt:`Find the slope of the line $${eq}$.`,givens:[],choices:[],answer:-1,typed:{value:-A/B,label:'m ='},rule:'lines',desmos:[eq],
  prove:{...linePlot(-A/B,C/B),range:10,instructions:'**Prove it:** graph the line. Plot **2 points** on it (the intercepts are a good choice).'},
  desmosHints:[`Type $${eq}$ into Desmos.`,'From any point on the line, move right 1. How far up (+) or down (−) is the line? That is the slope.'],
  hints:['Solve for $y$ first, to get $y = mx + b$.',`$${term(B,'y')} = ${term(-A)}${signed(C)}$, then divide every term by $${B}$.`],
  solution:[`$${term(B,'y')} = ${term(-A)}${signed(C)}$`,`$${lineTex(-A,B,C,B)}$`,`$m = ${fracTex(-A,B)}$`]}
}
const linePlot=(m:number,b:number):Plot=>({target:{kind:'line',m,b},need:2,range:8,instructions:'Tap the grid to plot **2 points** on the line. Tap a point again to remove it.'})
/** 19. Plot y = mx + b, y = k or x = k */
const t19:Gen=r=>{
 const mode=r()<0.75?'slope':r()<0.5?'horizontal':'vertical'
 if(mode==='slope'){
  const [n,d]=pick(r,[[1,1],[-1,1],[2,1],[-2,1],[3,1],[1,2],[-1,2],[2,3],[-2,3],[3,2],[-3,2],[1,3],[-1,3]] as const),b=int(r,-4,4),eq=lineTex(n,d,b)
  return {prompt:`Graph $${eq}$.`,givens:[],choices:[],answer:-1,plot:linePlot(n/d,b),rule:'lines',desmos:[eq],
   desmosHints:[`Type $${eq}$ into Desmos.`,'Tap the line to see points on it. Plot two of those points.'],
   hints:[`Start at the y-intercept $(0, ${b})$.`,`Slope $${fracTex(n,d)}$: ${n>0?'up':'down'} ${Math.abs(n)}, right ${d}. Plot that second point.`],
   solution:[`y-intercept: $(0, ${b})$`,`Slope $${fracTex(n,d)}$: from $(0, ${b})$ go ${n>0?'up':'down'} ${Math.abs(n)} and right ${d} to $(${d}, ${b+n})$.`,'Draw the line through those points.']}
 }
 const k=nonzero(r,-6,6)
 if(mode==='horizontal')return {prompt:`Graph $y = ${k}$.`,givens:[],choices:[],answer:-1,plot:linePlot(0,k),rule:'lines',desmos:[`y=${k}`],
  desmosHints:[`Type $y = ${k}$ into Desmos.`,'Tap two points on the line and plot them.'],
  hints:[`Every point has a y-value of ${k}, whatever x is.`,`For example $(0, ${k})$ and $(2, ${k})$. The line is **horizontal**.`],solution:[`$y = ${k}$ is a horizontal line through $(0, ${k})$.`]}
 return {prompt:`Graph $x = ${k}$.`,givens:[],choices:[],answer:-1,plot:{target:{kind:'vline',x:k},need:2,range:8,instructions:'Tap the grid to plot **2 points** on the line. Tap a point again to remove it.'},rule:'lines',desmos:[`x=${k}`],
  desmosHints:[`Type $x = ${k}$ into Desmos.`,'Tap two points on the line and plot them.'],
  hints:[`Every point has an x-value of ${k}, whatever y is.`,`For example $(${k}, 0)$ and $(${k}, 3)$. The line is **vertical**.`],solution:[`$x = ${k}$ is a vertical line through $(${k}, 0)$.`]}
}
/** 20. Plot Ax + By = C using intercepts */
const t20:Gen=r=>{
 let xi=0,yi=0;do{xi=nonzero(r,-6,6);yi=nonzero(r,-6,6)}while(Math.abs(xi)===Math.abs(yi)&&r()<0.7)
 const L=Math.abs(xi*yi)/gcd(xi,yi),A=L/xi,B=L/yi,C=L,s=pick(r,[1,-1]),eq=`${term(s*A)}${signedX(s*B,'y')} = ${s*C}`
 return {prompt:`Graph $${eq}$.`,givens:[],choices:[],answer:-1,plot:linePlot(-yi/xi,yi),rule:'lines',desmos:[eq],
  desmosHints:[`Type $${eq}$ into Desmos.`,'Tap where the line crosses each axis. Plot those two points.'],
  hints:['Find the intercepts. x-intercept: let $y = 0$. y-intercept: let $x = 0$.',`$x = 0$: $${term(s*B,'y')} = ${s*C}$, so $y = ${yi}$. $y = 0$: $${term(s*A)} = ${s*C}$, so $x = ${xi}$.`],
  solution:[`x-intercept: $(${xi}, 0)$`,`y-intercept: $(0, ${yi})$`,'Draw the line through the two intercepts.']}
}
/** 21. Line from a slope and a point */
const t21:Gen=r=>{
 const [n,d]=pick(r,[[1,1],[-1,1],[2,1],[-2,1],[3,1],[-4,1],[1,2],[-1,2],[2,3],[-3,2]] as const);let x1=0,y1=0,b=0;do{x1=d*nonzero(r,-3,3);y1=int(r,-8,8);b=y1-n*x1/d}while(Math.abs(b)>6)
 const L=(m1:number,m2:number,bb:number)=>T(`$${lineTex(m1,m2,bb)}$`)
 const {choices,answer}=place(r,[L(n,d,b),L(n,d,y1+n*x1/d),L(n,d,y1),L(d,n,y1-d*x1/n),L(n,d,-b),L(n,d,b+1),L(n,d,b-1),L(-n,d,b),L(n,d,b+2)].filter(c=>!/frac\{\d+\}\{\d+\}$/.test(c.text??'')))
 return {prompt:`Write the equation of the line with slope $${fracTex(n,d)}$ that passes through $${pair(x1,y1)}$.`,givens:[],choices,answer,rule:'lines',desmos:[`(${x1},${y1})`],
  desmosHints:[`Plot the point $${pair(x1,y1)}$ in Desmos.`,'Type each answer choice. Find the one that goes through the point and has the right slope.'],
  prove:{...linePlot(n/d,b),instructions:'**Prove it:** graph the equation you chose. Plot **2 points** on it.'},
  hints:[`Substitute into $y = mx + b$: $${y1} = ${fracTex(n,d)}(${x1}) + b$.`,`$${y1} = ${n*x1/d} + b$. Solve for $b$.`],
  solution:[`$${y1} = ${n*x1/d} + b$`,`$b = ${b}$`,`$${lineTex(n,d,b)}$`]}
}
/** 22. Line from two points */
const t22:Gen=r=>{
 const [n,d]=pick(r,[[1,1],[-1,1],[2,1],[-2,1],[3,1],[-3,1],[1,2],[-1,2],[2,3],[-2,3],[3,2]] as const),b=int(r,-6,6),x1=d*int(r,-3,0),x2=x1+d*int(r,1,3),y1=b+n*x1/d,y2=b+n*x2/d
 const L=(m1:number,m2:number,bb:number)=>T(`$${lineTex(m1,m2,bb)}$`)
 const {choices,answer}=place(r,[L(n,d,b),L(d,n,b),L(-n,d,b),L(n,d,y1),L(n,d,-b),L(n,d,b+2),L(n,d,b-1),L(-n,d,-b),L(n,d,b+1)])
 return {prompt:`Write the equation of the line through $${pair(x1,y1)}$ and $${pair(x2,y2)}$.`,givens:[],choices,answer,rule:'lines',desmos:[`(${x1},${y1})`,`(${x2},${y2})`],
  desmosHints:['Plot both points in Desmos.','Type each answer choice. The correct line passes through both points.'],
  prove:{...linePlot(n/d,b),instructions:'**Prove it:** graph the equation you chose. Plot **2 points** on it.'},
  hints:[`Slope first: $m = \\frac{${y2} - (${y1})}{${x2} - (${x1})} = ${fracTex(n,d)}$.`,`Then substitute one point into $y = ${fracTerm(n,d)} + b$ to find $b$.`],
  solution:[`$m = \\frac{${y2-y1}}{${x2-x1}} = ${fracTex(n,d)}$`,`$${y1} = ${fracTex(n,d)}(${x1}) + b$ → $b = ${b}$`,`$${lineTex(n,d,b)}$`]}
}
/** 23. Parallel and perpendicular (EOC question 8) */
const t23:Gen=r=>{
 const [n,d]=pick(r,[[1,2],[-1,2],[2,1],[-2,1],[1,3],[-1,3],[3,1],[-3,1],[2,3],[-2,3],[3,2],[-3,2],[1,1],[-1,1]] as const),perp=r()<0.5
 const [mn,md]=perp?[-d,n]:[n,d],den=Math.abs(md),sgn=md<0?-1:1,b0=nonzero(r,-6,6)
 let x1=0,y1=0,b=0;do{x1=den*nonzero(r,-3,3);y1=int(r,-7,7);b=y1-sgn*mn*x1/den}while(Math.abs(b)>6||b===b0)
 const M=sgn*mn,given=lineTex(n,d,b0),L=(a1:number,a2:number,bb:number)=>T(`$${lineTex(a1,a2,bb)}$`)
 const {choices,answer}=place(r,[L(M,den,b),L(perp?n:-d,perp?d:n,b),L(M,den,b0),L(M,den,-b),L(M,den,y1+M*x1/den),L(-M,den,b),L(M,den,b+1)])
 return {prompt:`Write the equation of the line through $${pair(x1,y1)}$ that is **${perp?'perpendicular':'parallel'}** to $${given}$.`,givens:[],choices,answer,rule:'parallel',desmos:[given,`(${x1},${y1})`],
  prove:{...linePlot(M/den,b),instructions:'**Prove it:** graph the equation you chose. Plot **2 points** on it. It should go through the given point.'},
  desmosHints:[`Type the given line $${given}$ and the point $${pair(x1,y1)}$ into Desmos.`,`Type each answer choice. Find the one that is ${perp?'perpendicular (square corner)':'parallel (never meets)'} and goes through the point.`],
  hints:[perp?'Perpendicular slopes are **opposite reciprocals**: flip the fraction and change the sign.':'Parallel lines have the **same** slope.',`New slope: $${fracTex(M,den)}$. Substitute the point: $${y1} = ${fracTex(M,den)}(${x1}) + b$.`],
  solution:[`Given slope $${fracTex(n,d)}$, so the new slope is $${fracTex(M,den)}$.`,`$${y1} = ${M*x1/den} + b$ → $b = ${b}$`,`$${lineTex(M,den,b)}$`]}
}
/** 24. Linear model from a table (EOC question 18) */
const t24:Gen=r=>eocGenerator(18)(r)
/** 25. Parent function: constant, linear, absolute value, quadratic, cubic */
const t25:Gen=r=>{
 const fams=['Constant','Linear','Absolute value','Quadratic','Cubic'] as const,fam=int(r,0,4),A=nonzero(r,-5,5),h=nonzero(r,-5,5),k=nonzero(r,-8,8)
 const forms=[[`y = ${k}`,`f(x) = ${A}`],[`y = ${term(A)}${signed(k)}`,`g(x) = ${A}(${shiftX(h)})${signed(k)}`],[`y = ${coefTex(A)}${absTex(shiftX(h))}${signed(k)}`,`h(x) = ${absTex(`${term(A)}${signed(k)}`)}`],[`y = ${term(A,'x^2')}${signedX(k)} + 1`,`y = ${coefTex(A)}(${shiftX(h)})^2${signed(k)}`],[`y = ${term(A,'x^3')}${signed(k)}`,`k(x) = (${shiftX(h)})^3`]]
 const eq=pick(r,forms[fam])
 const others=shuffle(r,fams.filter((_,i)=>i!==fam)).slice(0,3)
 const {choices,answer}=place(r,[T(fams[fam]),...others.map(T)])
 return {prompt:`Identify the parent function of $${eq}$.`,givens:[],choices,answer,rule:'functions',desmos:[eq],
  desmosHints:[`Type $${eq}$ into Desmos.`,'Look at the shape: flat line = constant, slanted line = linear, V = absolute value, U = quadratic, S-curve = cubic.'],
  hints:['Ignore the numbers that shift or stretch the graph. Look at what happens to $x$.','No $x$ at all: constant. $x$ to the first power: linear. Bars: absolute value. Squared: quadratic. Cubed: cubic.'],
  solution:[`$${eq}$`,`Parent function: ${fams[fam].toLowerCase()}, $y = ${['c','x','|x|','x^2','x^3'][fam]}$.`]}
}
const hWords=(h:number)=>h>0?`right ${h}`:`left ${-h}`,kWords=(k:number)=>k>0?`up ${k}`:`down ${-k}`
/** 26. Describe the transformations of g(x) = a|x − h| + k or a(x − h)² + k from its parent */
const t26:Gen=r=>{
 const kind=pick(r,['abs','quad'] as const),a=pick(r,[1,-1,2,3,-2,0.5]),h=nonzero(r,-6,6),k=nonzero(r,-6,6),parent=kind==='abs'?'|x|':'x^2'
 const aw=(A:number)=>A===1?'':A===-1?'reflected over the x-axis, ':`${A<0?'reflected over the x-axis, ':''}${Math.abs(A)>1?'stretched':'shrunk'} vertically by ${Math.abs(A)>=1?Math.abs(A):'1/2'}, `
 const say=(A:number,H:number,K:number)=>T(`${aw(A)}shifted ${hWords(H)} and ${kWords(K)}`.replace(/^./,c=>c.toUpperCase()))
 const {choices,answer}=place(r,[say(a,h,k),say(a,-h,k),say(a,h,-k),say(a,-h,-k),say(-a,h,k)])
 const g=`g(x) = ${vertexTex(kind,a,h,k)}`
 return {prompt:`Describe the transformations from the parent $f(x) = ${parent}$ to $${g}$.`,givens:[],choices,answer,rule:'transformations',desmos:[`f(x)=${kind==='abs'?'\\left|x\\right|':'x^2'}`,g],
  desmosHints:[`Graph the parent $f(x) = ${parent}$ and $${g}$ in Desmos.`,'Tap each vertex. How far did it move left or right, and up or down? Is the new graph upside down or steeper?'],
  prove:{target:{kind,a,h,k},need:3,range:10,instructions:'**Prove it:** graph $g(x)$. Plot **the vertex** and **one point on each side** of it.'},
  hints:['In $a\\,f(x - h) + k$: $h$ moves left/right, $k$ moves up/down, and $a$ stretches or reflects.',`Inside, $${shiftX(h)}$ moves the graph the **opposite** way of the sign: ${hWords(h)}.`],
  solution:[`$h = ${h}$: ${hWords(h)}. $k = ${k}$: ${kWords(k)}.`,a===1?'$a = 1$: no stretch or reflection.':`$a = ${a===0.5?'\\frac{1}{2}':a}$: ${aw(a).replace(/, $/,'')}.`]}
}
const curvePlot=(kind:'abs'|'quad',a:number,h:number,k:number):Plot=>({target:{kind,a,h,k},need:3,range:8,instructions:'Plot **the vertex** and **2 more points**, one on each side of the vertex. Tap a point again to remove it.'})
function vertexParams(r:Rng){const a=pick(r,[1,1,-1,2,-2]);let h=0,k=0;do{h=int(r,-4,4);k=int(r,-4,4)}while(Math.abs(k+a)>8||(h===0&&k===0))
 return {a,h,k}}
/** 27. Graph a transformation described in words */
const t27:Gen=r=>{
 const kind=pick(r,['abs','quad'] as const),{a,h,k}=vertexParams(r),parent=kind==='abs'?'|x|':'x^2'
 const moves=[a<0?'reflect it over the x-axis':'',Math.abs(a)===2?'stretch it vertically by a factor of 2':'',h?`shift it ${hWords(h)}`:'',k?`shift it ${kWords(k)}`:''].filter(Boolean)
 const said=moves.length>1?`${moves.slice(0,-1).join(', ')} and ${moves.at(-1)}`:moves[0]
 return {prompt:`Start with $f(x) = ${parent}$. ${said.replace(/^./,c=>c.toUpperCase())}. Graph the new function $g(x)$.`,givens:[],choices:[],answer:-1,plot:curvePlot(kind,a,h,k),rule:'transformations',desmos:[`g(x)=${vertexTex(kind,a,h,k)}`],
  desmosHints:[`Write $g(x)$ first: $g(x) = ${vertexTex(kind,a,h,k)}$. Type it into Desmos.`,'Tap the vertex and two other points, then plot those same points.'],
  hints:[`The parent's vertex is $(0, 0)$. Move it: ${h?hWords(h):'no left/right shift'}, ${k?kWords(k):'no up/down shift'}. New vertex: $${pair(h,k)}$.`,`From the vertex, go 1 left and 1 right. The parent goes up 1; this graph goes ${a>0?'up':'down'} ${Math.abs(a)}. Plot $${pair(h-1,k+a)}$ and $${pair(h+1,k+a)}$.`],
  solution:[`$g(x) = ${vertexTex(kind,a,h,k)}$`,`Vertex: $${pair(h,k)}$`,`Points: $${pair(h-1,k+a)}$ and $${pair(h+1,k+a)}$`]}
}
/** 28. Name a transformation from a graph (EOC question 3) */
const t28:Gen=r=>eocGenerator(3)(r)
/** 29. Graph from vertex form */
const t29:Gen=r=>{
 const kind=pick(r,['abs','quad'] as const),{a,h,k}=vertexParams(r),g=`g(x) = ${vertexTex(kind,a,h,k)}`
 return {prompt:`Graph $${g}$.`,givens:[],choices:[],answer:-1,plot:curvePlot(kind,a,h,k),rule:'quadratics',desmos:[g],
  desmosHints:[`Type $${g}$ into Desmos.`,'Tap the vertex and two other points, then plot those same points.'],
  hints:[`In $a${kind==='abs'?'|x - h|':'(x - h)^2'} + k$, the vertex is $(h, k)$. Careful with the sign inside: the vertex is $${pair(h,k)}$.`,`From the vertex go 1 right and 1 left. The graph goes ${a>0?'up':'down'} ${Math.abs(a)}: $${pair(h-1,k+a)}$ and $${pair(h+1,k+a)}$.`],
  solution:[`Vertex: $${pair(h,k)}$`,`$a = ${a}$: it opens ${a>0?'up':'down'}${Math.abs(a)===2?' and is stretched by 2':''}.`,`Points: $${pair(h-1,k+a)}$ and $${pair(h+1,k+a)}$`]}
}
/** 30. y = ax² + bx + c: x of the vertex (x = −b/2a), the vertex's y, or the y-intercept */
const t30:Gen=r=>{
 let a=0,h=0,c=0;do{a=pick(r,[1,-1,2,-2,3]);h=nonzero(r,-4,4);c=int(r,-9,9)}while(Math.abs(c-a*h*h)>9)
 const b=-2*a*h,k=a*h*h+b*h+c,f=`f(x) = ${term(a,'x^2')}${signedX(b)}${signed(c)}`,mode=pick(r,['axis','axis','vy','yint'] as const)
 const name=pick(r,names),common={givens:[],choices:[],answer:-1,rule:'quadratics' as RuleId,desmos:[f],
  prove:{target:{kind:'points',pts:[{x:h,y:k}]},need:1,range:10,instructions:'**Prove it:** find the vertex (in Desmos, tap the highest or lowest point to see its coordinates) and plot it on this grid.'} as Plot}
 if(mode==='axis')return {...common,prompt:`The formula $x = -\\frac{b}{2a}$ gives the x-coordinate of the vertex of $y = ax^2 + bx + c$. Find the **axis of symmetry** of $${f}$.`,typed:{value:h,label:'x ='},
  desmosHints:[`Type $${f}$ into Desmos.`,'Tap the vertex (the highest or lowest point). The axis of symmetry is $x =$ its x-value.'],
  hints:[`Here $a = ${a}$ and $b = ${b}$.`,`$x = -\\frac{${b}}{2(${a})} = -\\frac{${b}}{${2*a}}$`],
  solution:[`$a = ${a}$, $b = ${b}$`,`$x = -\\frac{${b}}{${2*a}} = ${h}$`,`Axis of symmetry: $x = ${h}$`]}
 if(mode==='vy')return {...common,prompt:`${name} found that the vertex of $${f}$ has x-coordinate $${h}$. Find the **y-coordinate** of the vertex.`,typed:{value:k,label:'y ='},
  desmosHints:[`Type $${f}$ into Desmos.`,'Tap the vertex. Its y-value is the answer.'],
  hints:[`Substitute $x = ${h}$ into $f(x)$.`,`$f(${h}) = ${a}(${h})^2${signed(b)}(${h})${signed(c)}$`],
  solution:[`$f(${h}) = ${a*h*h}${signed(b*h)}${signed(c)}$`,`$= ${k}$`,`Vertex: $${pair(h,k)}$`]}
 return {...common,prompt:`Find the **y-intercept** of $${f}$. Give the y-value.`,typed:{value:c,label:'y ='},
  desmosHints:[`Type $${f}$ into Desmos.`,'Tap where the graph crosses the y-axis. Its y-value is the answer.'],
  hints:['The y-intercept is where $x = 0$.','Every $x$ term becomes 0. Only $c$ is left.'],
  solution:[`$f(0) = ${a}(0)^2${signed(b)}(0)${signed(c)} = ${c}$`,`y-intercept: $(0, ${c})$`]}
}

const generators:Gen[]=[t1,t2,t3,t4,t5,t6,t7,t8,t9,t10,t11,t12,t13,t14,t15,t16,t17,t18,t19,t20,t21,t22,t23,t24,t25,t26,t27,t28,t29,t30]
/** Deterministic: the same seed, type and version always give the same problem. */
export function xpQuestion(n:number,seed:number,version:number):Question{
 const r=seededRng(((seed>>>0)^Math.imul(n,0x9E3779B1)^Math.imul(version+1,0x85EBCA6B)^0x5bd1e995)>>>0)
 return {...generators[n-1](r),n,id:`${n}-${version}`}
}

/* ---------- plotting ---------- */
export function onTarget(t:PlotTarget,p:Pt){
 if(t.kind==='points')return t.pts.some(q=>q.x===p.x&&q.y===p.y)
 if(t.kind==='vline')return p.x===t.x
 const y=t.kind==='line'?t.m*p.x+t.b:t.kind==='quad'?t.a*(p.x-t.h)**2+t.k:t.a*Math.abs(p.x-t.h)+t.k
 return Math.abs(y-p.y)<1e-9
}
/** Plotted points are right when every one is on the graph and they are distinct; curves also need the vertex and a point on each side. */
export function plotCorrect(plot:Plot,pts:Pt[]){
 if(pts.length!==plot.need||new Set(pts.map(p=>`${p.x},${p.y}`)).size!==pts.length||!pts.every(p=>onTarget(plot.target,p)))return false
 const t=plot.target;if(t.kind==='points')return t.pts.every(q=>pts.some(p=>p.x===q.x&&p.y===q.y));if(t.kind==='line'||t.kind==='vline')return true
 return pts.some(p=>p.x===t.h&&p.y===t.k)&&pts.some(p=>p.x<t.h)&&pts.some(p=>p.x>t.h)
}
/** Curve to draw on the plot after checking (the correct graph). */
export function targetGraph(plot:Plot):GraphSpec{
 const t=plot.target
 if(t.kind==='vline'||t.kind==='points')return {kind:'plane',range:plot.range,curves:[]}
 return {kind:'plane',range:plot.range,curves:[t.kind==='line'?{kind:'line',m:t.m,b:t.b,tone:'blue'}:{kind:t.kind,a:t.a,h:t.h,k:t.k,tone:'blue'}]}
}

/* ---------- Desmos check (types 1–3) ---------- */
export type DesmosExpr={id:string;latex:string;value?:number}
const close=(a:number|undefined,b:number)=>typeof a==='number'&&Number.isFinite(a)&&Math.abs(a-b)<1e-6
/** An expression counts as "a side with your x substituted" when it has no x, does some arithmetic (not just the
 *  final number), contains the student's x, and Desmos evaluates it to that side's value. */
export function sideTyped(e:DesmosExpr,xs:number,target:number){
 const l=e.latex.replace(/\\left|\\right|\s/g,'')
 if(!l||/x/i.test(l)||!close(e.value,target))return false
 if(!/[+*()\-]|\\cdot|\\times|\\frac/.test(l.replace(/^-/,'')))return false
 return l.includes(String(Math.abs(xs)))
}
export function desmosFinds(check:SideCheck,xs:number,exprs:DesmosExpr[]){
 const L=exprs.filter(e=>sideTyped(e,xs,check.lhs(xs)))
 if(!check.rhsHasX)return {left:L.length>0,right:true}
 const R=exprs.filter(e=>sideTyped(e,xs,check.rhs(xs)))
 const both=L.some(l=>R.some(r=>r.id!==l.id))
 return {left:L.length>0,right:R.length>0&&(both||L.length===0)}
}


/** Recognize the two displayed equations without evaluating student-supplied code. */
export function equationGraphsFound(graph:Pick<SideCheck,'lhsTex'|'rhsTex'>,expressions:{id:string;latex?:string;hidden?:boolean}[]){
 const normalize=(latex:string)=>latex.replace(/\\(?:left|right|cdot|times)|[\s*]/g,'').replace(/−/g,'-')
 const matches=(side:string)=>expressions.filter(e=>!e.hidden&&normalize(e.latex??'')===normalize('y='+side))
 const left=matches(graph.lhsTex),right=matches(graph.rhsTex)
 return {left:left.length>0,right:right.some(r=>left.length===0||left.some(l=>l.id!==r.id))}
}
