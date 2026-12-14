/** Precalculus Semester 1 Final Review 2026: one generator per question on the semester 1 final (16 questions,
 *  Larson Precalculus 1.1–1.9). Every problem is new and each generator mixes function types (linear, quadratic,
 *  cubic, absolute value, square root, cube root, rational, piecewise, tables, real data), so students practice the
 *  concept rather than one look-alike equation. Rich strings: plain text with inline TeX between $…$ and **bold**.
 *  Self-contained so node tests can import it. */

export type Rng=()=>number
export type Family='line'|'const'|'quad'|'abs'|'sqrt'|'cubic'|'recip'|'cbrt'
/** y = a·base(x − h) + k, optionally drawn only for from ≤ x ≤ to. For 'line' the slope is a; for 'const' y = k. */
export type Curve={family:Family;a:number;h:number;k:number;from?:number;to?:number;dashed?:boolean;tone?:'blue'|'red'|'ink'}
export type PlanePoint={x:number;y:number;label?:string;open?:boolean}
export type GraphSpec={kind:'plane';range:number;curves:Curve[];points?:PlanePoint[]}
export type Choice={text?:string;graph?:GraphSpec}
export type Table={rows:{label:string;values:string[]}[]}
export type RuleId='coordinate'|'lines'|'piecewise'|'domain'|'rate'|'parents'|'transformations'|'combos'|'symmetry'|'inverse'
export type Question={n:number;id:string;prompt:string;givens:string[];graph?:GraphSpec;table?:Table;choices:Choice[];answer:number;
 typed?:{value:number;label:string;unit?:string;display?:string};hints:string[];solution:string[];desmos?:string[];rule:RuleId;desmosHints?:string[]}

export const pcfTitle='Precalculus Semester 1 Final Review 2026'
export const pcfSlug='beta/precalc-final-review'
export const questionCount=16
export const goldRun=3
export const concepts:readonly string[]=[
 'Midpoint and distance',
 'Equations of lines',
 'Evaluate a piecewise function',
 'Domain of a function',
 'Average rate of change',
 'Parent functions',
 'Describe a transformation',
 'Combine and compose functions',
 'Find the error: parallel and perpendicular lines',
 'Even, odd or neither',
 'Rate of change in context',
 'Piecewise functions in context',
 'Equation from a graph',
 'f(g(x)) versus g(f(x))',
 'Does it have an inverse?',
 'Find an inverse function',
]
export const ruleForQuestion:readonly RuleId[]=['coordinate','lines','piecewise','domain','rate','parents','transformations','combos','lines','symmetry','rate','piecewise','transformations','combos','inverse','inverse']

export const pcfInfo=[
 {label:'Skills',value:'Precalculus semester 1 final review (Larson 1.1–1.9): midpoint and distance, equations of lines, parallel and perpendicular lines, piecewise functions, domain, average rate of change, parent functions, transformations, even and odd functions, combinations and compositions, and inverse functions. 16 question types, one for each final exam question.'},
 {label:'Scoring',value:'Gold stars out of 16. Three correct in a row on a question type, with no hint, fills its three blue stars and earns a big gold star. Number correct counts every correct answer.'},
 {label:'Streak Keepers',value:'Start with 1 and earn ¼ for each blue star. After a miss that breaks 2 blue stars in a row, a student may spend one to keep the 2 stars; the next correct answer earns the gold star. The miss still counts as missed.'},
 {label:'Special Features',value:'A new problem of the same type after every answer, with different kinds of functions each time; jump to any question, free hints and worked solutions, Desmos, scratch paper, a keypad, a rules sheet, saving on this device, MathBoard scoring and a completion record.'},
] as const

/* ---------- random helpers ---------- */
export function seededRng(seed:number):Rng{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
const int=(r:Rng,lo:number,hi:number)=>lo+Math.floor(r()*(hi-lo+1))
const pick=<T,>(r:Rng,list:readonly T[]):T=>list[Math.floor(r()*list.length)]
function shuffle<T>(r:Rng,list:T[]):T[]{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const nonzero=(r:Rng,lo:number,hi:number)=>{let v=0;while(!v)v=int(r,lo,hi);return v}
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):Math.abs(a)
/** Correct text first, then candidate wrong texts. Keeps the first three distinct wrong ones (fewer if fewer exist). */
function choose(r:Rng,correct:string,wrong:string[],count=4):{choices:Choice[];answer:number}|null{
 const list=[correct];for(const w of wrong)if(!list.includes(w)&&list.length<count)list.push(w)
 if(list.length<count)return null
 const order=shuffle(r,list.map((_,i)=>i));return {choices:order.map(i=>({text:list[i]})),answer:order.indexOf(0)}
}
const names=['Jordan','Avery','Maya','Luis','Priya','Darius','Elena','Sam','Kenji','Rosa','Malik','Tess']

/* ---------- TeX helpers ---------- */
export function fracTex(n:number,d:number){if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;n/=g;d/=g;if(d===1)return `${n}`;return `${n<0?'-':''}\\frac{${Math.abs(n)}}{${d}}`}
/** Exact display of a rational value n/d as plain text for the feedback line (e.g. 3/4). */
function fracText(n:number,d:number){if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;n/=g;d/=g;return d===1?`${n}`:`${n}/${d}`}
function term(c:number,v='x'){return c===1?v:c===-1?`-${v}`:`${c}${v}`}
function fracTerm(n:number,d:number,v='x'){if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;n/=g;d/=g;if(d===1)return term(n,v);return `${n<0?'-':''}\\frac{${Math.abs(n)}}{${d}}${v}`}
function signed(c:number){return c>0?` + ${c}`:c<0?` - ${-c}`:''}
/** Coefficient in front of parentheses: 1 → '', −1 → '-'. */
const cm=(n:number,d=1)=>n/d===1?'':n/d===-1?'-':fracTex(n,d)
const pair=(x:number,y:number)=>`(${x}, ${y})`
const absTex=(inner:string)=>`\\left|${inner}\\right|`
function shiftX(h:number){return h===0?'x':`x${signed(-h)}`}
/** Polynomial from [coefficient, exponent] terms, highest power first; zero terms dropped. */
function polyTex(terms:[number,number][],v='x'){
 const t=terms.filter(([c])=>c!==0).sort((a,b)=>b[1]-a[1]);if(!t.length)return '0'
 return t.map(([c,e],i)=>{const body=e===0?`${Math.abs(c)}`:`${Math.abs(c)===1?'':Math.abs(c)}${e===1?v:`${v}^${e}`}`;return i===0?(c<0?`-${body}`:body):(c<0?` - ${body}`:` + ${body}`)}).join('')
}
/** Coefficient array (index = power) → TeX. */
const coefTex=(p:number[],v='x')=>polyTex(p.map((c,e)=>[c,e] as [number,number]),v)
const padd=(p:number[],q:number[])=>Array.from({length:Math.max(p.length,q.length)},(_,i)=>(p[i]??0)+(q[i]??0))
function pmul(p:number[],q:number[]){const out=new Array(p.length+q.length-1).fill(0);p.forEach((a,i)=>q.forEach((b,j)=>{out[i+j]+=a*b}));return out}
/** p(q(x)) */
function pcomp(p:number[],q:number[]){let out=[0],pow=[1];for(const c of p){out=padd(out,pow.map(x=>x*c));pow=pmul(pow,q)}return out}
const pval=(p:number[],x:number)=>p.reduce((s,c,e)=>s+c*x**e,0)
/** a·base(x − h) + k in TeX. */
function famTex(f:Family,a:number,h:number,k:number){
 const inner=shiftX(h),base=f==='quad'?(h?`(${inner})^2`:'x^2'):f==='cubic'?(h?`(${inner})^3`:'x^3'):f==='abs'?absTex(inner):f==='sqrt'?`\\sqrt{${inner}}`:f==='cbrt'?`\\sqrt[3]{${inner}}`:f==='recip'?`\\frac{1}{${inner}}`:inner
 if(f==='const')return `${k}`
 const coef=a===1?'':a===-1?'-':Number.isInteger(a)?`${a}`:`${a<0?'-':''}\\frac{1}{${Math.round(1/Math.abs(a))}}`
 if(f==='line')return `${term(a,h?`(${inner})`:'x').replace(/^1\(/,'(')}${signed(k)}`
 return `${coef}${base}${signed(k)}`
}
export function famValue(c:Curve,x:number){
 const u=x-c.h
 switch(c.family){
  case 'const':return c.k
  case 'line':return c.a*u+c.k
  case 'quad':return c.a*u*u+c.k
  case 'abs':return c.a*Math.abs(u)+c.k
  case 'sqrt':return u<0?NaN:c.a*Math.sqrt(u)+c.k
  case 'cubic':return c.a*u**3+c.k
  case 'recip':return u===0?NaN:c.a/u+c.k
  case 'cbrt':return c.a*Math.cbrt(u)+c.k
 }
}
const familyName:Record<Family,string>={cbrt:'cube root',const:'constant',line:'linear',quad:'quadratic (squaring)',abs:'absolute value',sqrt:'square root',cubic:'cubic',recip:'reciprocal'}
const parentTex:Record<Family,string>={cbrt:'\\sqrt[3]{x}',const:'c',line:'x',quad:'x^2',abs:'\\left|x\\right|',sqrt:'\\sqrt{x}',cubic:'x^3',recip:'\\frac{1}{x}'}
/** Simplified square root of n: 12 → 2\sqrt{3}. */
function rootTex(n:number){let out=1,inside=n;for(let f=2;f*f<=inside;f++)while(inside%(f*f)===0){inside/=f*f;out*=f}return inside===1?`${out}`:`${out===1?'':out}\\sqrt{${inside}}`}

/* ---------- interval helpers ---------- */
const INF='\\infty'
const iv=(lo:string,hi:string,loClosed=false,hiClosed=false)=>`${loClosed?'[':'('}${lo}, ${hi}${hiClosed?']':')'}`
const allReals=`(-${INF}, ${INF})`
function except(points:number[]){const p=[...new Set(points)].sort((a,b)=>a-b);const ends=[`-${INF}`,...p.map(String),INF];return ends.slice(0,-1).map((lo,i)=>iv(lo,ends[i+1])).join(' \\cup ')}
const $=(t:string)=>`$${t}$`

type Gen=Omit<Question,'n'|'id'>
/* ---------- 1. Midpoint and distance ---------- */
function q1(r:Rng):Gen{
 for(;;){
  const mode=pick(r,['mid','mid','dist','root','end'] as const)
  if(mode==='mid'||mode==='end'){
   const x1=int(r,-9,9),y1=int(r,-9,9);let x2=0,y2=0;do{x2=x1+2*int(r,-6,6);y2=y1+2*int(r,-6,6)}while(x2===x1||y2===y1||Math.abs(x2)>12||Math.abs(y2)>12)
   const mx=(x1+x2)/2,my=(y1+y2)/2
   if(mode==='mid'){
    const res=choose(r,$(pair(mx,my)),[$(pair((x2-x1)/2,(y2-y1)/2)),$(pair(my,mx)),$(pair(x1+x2,y1+y2)),$(pair(-mx,my))]);if(!res)continue
    return {prompt:`Find the midpoint of the segment with endpoints $${pair(x1,y1)}$ and $${pair(x2,y2)}$.`,givens:[],...res,rule:'coordinate',
     hints:['Midpoint: average the x-coordinates and average the y-coordinates.',`$x$: $\\frac{${x1} + ${x2<0?`(${x2})`:x2}}{2}$`],
     solution:[`$\\left(\\frac{x_1 + x_2}{2}, \\frac{y_1 + y_2}{2}\\right)$`,`$\\left(\\frac{${x1} + ${x2<0?`(${x2})`:x2}}{2}, \\frac{${y1} + ${y2<0?`(${y2})`:y2}}{2}\\right) = ${pair(mx,my)}$`]}
   }
   const askX=r()<0.5,v=askX?x2:y2
   return {prompt:`The midpoint of $\\overline{AB}$ is $M${pair(mx,my)}$. One endpoint is $A${pair(x1,y1)}$. Find the ${askX?'x':'y'}-coordinate of the other endpoint $B$.`,givens:[],choices:[],answer:0,
    typed:{value:v,label:askX?'x_B':'y_B'},rule:'coordinate',
    hints:['The midpoint is halfway, so $B$ is as far past $M$ as $A$ is before it.',askX?`From $A$ to $M$ the x-coordinate changes by $${mx-x1}$. Do it once more.`:`From $A$ to $M$ the y-coordinate changes by $${my-y1}$. Do it once more.`],
    solution:askX?[`$\\frac{${x1} + x_B}{2} = ${mx}$`,`$${x1} + x_B = ${2*mx}$`,`$x_B = ${x2}$`]:[`$\\frac{${y1} + y_B}{2} = ${my}$`,`$${y1} + y_B = ${2*my}$`,`$y_B = ${y2}$`]}
  }
  if(mode==='dist'){
   const [a,b,c]=pick(r,[[3,4,5],[6,8,10],[5,12,13],[8,6,10],[12,5,13],[4,3,5],[8,15,17],[9,12,15]] as const)
   const x1=int(r,-8,6),y1=int(r,-8,6),x2=x1+(r()<0.5?a:-a),y2=y1+(r()<0.5?b:-b)
   return {prompt:`Find the distance between $${pair(x1,y1)}$ and $${pair(x2,y2)}$.`,givens:[],choices:[],answer:0,typed:{value:c,label:'d'},rule:'coordinate',
    desmosHints:['Type the two points into Desmos on separate lines, for example (1, 2).','Count the horizontal and vertical legs of the right triangle between them. The distance is the hypotenuse.'],
    hints:['$d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$',`The legs are $${a}$ and $${b}$.`],
    solution:[`$d = \\sqrt{(${x2} - ${x1<0?`(${x1})`:x1})^2 + (${y2} - ${y1<0?`(${y1})`:y1})^2}$`,`$= \\sqrt{${a*a} + ${b*b}} = \\sqrt{${c*c}} = ${c}$`]}
  }
  const dx=int(r,1,6),dy=int(r,1,6),s=dx*dx+dy*dy;if(Number.isInteger(Math.sqrt(s)))continue
  const x1=int(r,-6,4),y1=int(r,-6,4),x2=x1+(r()<0.5?dx:-dx),y2=y1+(r()<0.5?dy:-dy)
  const wrong=[`\\sqrt{${dx+dy}}`,`${dx+dy}`,dx!==dy?`\\sqrt{${Math.abs(dx*dx-dy*dy)}}`:`\\sqrt{${2*s}}`,`\\sqrt{${(dx+dy)**2}}`,`${s}`].map($)
  const res=choose(r,$(rootTex(s)),wrong);if(!res)continue
  return {prompt:`Find the exact distance between $${pair(x1,y1)}$ and $${pair(x2,y2)}$. Simplify the radical.`,givens:[],...res,rule:'coordinate',
   hints:['$d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$',`The changes are $${dx}$ and $${dy}$. Square each, then add.`],
   solution:[`$d = \\sqrt{${dx}^2 + ${dy}^2} = \\sqrt{${dx*dx} + ${dy*dy}} = \\sqrt{${s}}$`,rootTex(s)!==`\\sqrt{${s}}`?`Simplify: $\\sqrt{${s}} = ${rootTex(s)}$`:`$\\sqrt{${s}}$ does not simplify.`]}
 }
}

/* ---------- 2. Equations of lines ---------- */
const slopes:[number,number][]=[[1,1],[2,1],[3,1],[-1,1],[-2,1],[-3,1],[1,2],[-1,2],[3,2],[-3,2],[2,3],[-2,3],[1,3],[-1,3],[4,1],[-4,1]]
const lineEq=(n:number,d:number,b:number)=>`$y = ${fracTerm(n,d)}${signed(b)}$`
function q2(r:Rng):Gen{
 for(;;){
  const mode=pick(r,['points','parallel','perp','slope'] as const),[n,d]=pick(r,slopes),b=int(r,-6,6)
  if(mode==='points'||mode==='slope'){
   const x1=d*int(r,-3,2),x2=x1+d*int(r,1,3),y1=n*x1/d+b,y2=n*x2/d+b
   if(mode==='slope')return {prompt:`Find the slope of the line through $${pair(x1,y1)}$ and $${pair(x2,y2)}$.`,givens:[],choices:[],answer:0,typed:{value:n/d,label:'m',display:fracText(n,d)},rule:'lines',
    hints:['$m = \\frac{y_2 - y_1}{x_2 - x_1}$','Subtract in the same order on top and bottom. Simplify the fraction.'],
    solution:[`$m = \\frac{${y2} - ${y1<0?`(${y1})`:y1}}{${x2} - ${x1<0?`(${x1})`:x1}} = \\frac{${y2-y1}}{${x2-x1}} = ${fracTex(n,d)}$`]}
   const res=choose(r,lineEq(n,d,b),[lineEq(d,n,b),lineEq(n,d,-b),lineEq(-n,d,b),lineEq(n,d,b+1)]);if(!res||b===0)continue
   return {prompt:`Which equation is the line through $${pair(x1,y1)}$ and $${pair(x2,y2)}$?`,givens:[],...res,rule:'lines',
    desmosHints:['Type both points into Desmos. Then type each answer choice and see which line passes through both points.'],
    hints:['Find the slope first: $m = \\frac{y_2 - y_1}{x_2 - x_1}$.',`$m = ${fracTex(n,d)}$. Use point-slope form $y - y_1 = m(x - x_1)$, then solve for $y$.`],
    solution:[`$m = \\frac{${y2-y1}}{${x2-x1}} = ${fracTex(n,d)}$`,`$y${signed(-y1)} = ${cm(n,d)}(${shiftX(x1)})$`,`$y = ${fracTerm(n,d)}${signed(b)}$`]}
  }
  const perp=mode==='perp',[pn,pd]=perp?[-d,n]:[n,d],x1=(pd<0?-pd:pd)*int(r,-3,3),y1=int(r,-6,6),B=y1-pn*x1/pd,c=int(r,-6,6)
  if(!Number.isInteger(B)||c===B)continue
  const res=choose(r,lineEq(pn,pd,B),[lineEq(perp?n:-d,perp?d:n,B),lineEq(pn,pd,y1+pn*x1/pd),lineEq(n,d,c),lineEq(pd,pn,B),lineEq(-pn,pd,B)]);if(!res)continue
  return {prompt:`Which equation is the line through $${pair(x1,y1)}$ that is **${perp?'perpendicular':'parallel'}** to $y = ${fracTerm(n,d)}${signed(c)}$?`,givens:[],...res,rule:'lines',
   desmosHints:[`Type $y = ${fracTerm(n,d)}${signed(c)}$ and the point $${pair(x1,y1)}$ into Desmos.`,`Graph each choice. The answer passes through the point and is ${perp?'perpendicular to (crosses at a right angle)':'parallel to (never meets)'} the given line.`],
   hints:[perp?`Perpendicular lines have **opposite reciprocal** slopes. The slope of the given line is $${fracTex(n,d)}$.`:`Parallel lines have the **same** slope: $${fracTex(n,d)}$.`,`Use point-slope form with $m = ${fracTex(pn,pd)}$: $y - y_1 = m(x - x_1)$.`],
   solution:[`New slope: $m = ${fracTex(pn,pd)}$ (${perp?'opposite reciprocal':'same slope'}).`,`$y${signed(-y1)} = ${cm(pn,pd)}(${shiftX(x1)})$`,`$y = ${fracTerm(pn,pd)}${signed(B)}$`]}
 }
}

/* ---------- 3. Evaluate a piecewise function ---------- */
type Piece={tex:string;f:(x:number)=>number}
function piece(r:Rng,minX:number):Piece{
 const kind=pick(r,minX>=0?['line','quad','const','abs','sqrt'] as const:['line','quad','const','abs'] as const)
 if(kind==='line'){const a=nonzero(r,-4,4),b=int(r,-6,6);return {tex:`${term(a)}${signed(b)}`,f:x=>a*x+b}}
 if(kind==='quad'){const a=pick(r,[1,-1,2]),c=int(r,-5,5);return {tex:`${term(a,'x^2')}${signed(c)}`,f:x=>a*x*x+c}}
 if(kind==='const'){const c=nonzero(r,-7,7);return {tex:`${c}`,f:()=>c}}
 if(kind==='abs'){const h=int(r,-3,3),c=int(r,-3,3);return {tex:`${absTex(shiftX(h))}${signed(c)}`,f:x=>Math.abs(x-h)+c}}
 const c=int(r,-4,4);return {tex:`\\sqrt{x}${signed(c)}`,f:x=>Math.sqrt(x)+c}
}
function q3(r:Rng):Gen{
 for(;;){
  const three=r()<0.4,c1=int(r,-3,1),c2=c1+int(r,2,4)
  const p1=piece(r,-9),p2=piece(r,three?c1:c1),p3=three?piece(r,c2):null
  if(p2.tex==='\\sqrt{x}'||p1.tex===p2.tex)continue
  const leftClosed=r()<0.5,sym=(closed:boolean)=>closed?'\\le':'<'
  const rows=three?[[p1,`x ${sym(!leftClosed)} ${c1}`],[p2,`${c1} ${sym(leftClosed)} x ${sym(true)} ${c2}`],[p3!,`x > ${c2}`]]:[[p1,`x ${sym(leftClosed)} ${c1}`],[p2,`x ${leftClosed?'>':'\\ge'} ${c1}`]]
  const which=(x:number)=>three?(x<c1||x===c1&&!leftClosed?0:x<=c2?1:2):(x<c1||x===c1&&leftClosed?0:1)
  const cand=[c1,c1-int(r,1,3),three?c2:c1+int(r,1,4),three?c2+int(r,1,3):c1+1,three?c1+1:c1+int(r,2,5)]
  const x=pick(r,cand),i=which(x),pc=(rows[i][0] as Piece),v=pc.f(x)
  if(!Number.isInteger(v)||Math.abs(v)>60)continue
  const fx=`f(x) = \\begin{cases} ${rows.map(([p,cond])=>`${(p as Piece).tex}, & ${cond}`).join(' \\\\ ')} \\end{cases}`
  const sub=pc.tex.replace(/x/g,`(${x})`)
  return {prompt:`Evaluate $f(${x})$.\n$${fx}$`,givens:[],choices:[],answer:0,typed:{value:v,label:`f(${x})`},rule:'piecewise',
   hints:[`Check the conditions. Which one is true when $x = ${x}$?`,`Use only that piece: $${pc.tex}$.`],
   solution:[`$x = ${x}$ fits the condition $${rows[i][1]}$.`,`$f(${x}) = ${sub} = ${v}$`]}
 }
}

/* ---------- 4. Domain ---------- */
function q4(r:Rng):Gen{
 for(;;){
  const mode=pick(r,['sqrt','sqrtneg','rational','diffsq','rootden','poly','cbrt','never'] as const),p=nonzero(r,-6,6)
  let f='',right='',wrong:string[]=[],hints:string[]=[],sol:string[]=[]
  if(mode==='sqrt'||mode==='sqrtneg'){
   const a=mode==='sqrt'?pick(r,[1,2,3]):-pick(r,[1,2,3]),b=-a*p
   f=`\\sqrt{${term(a)}${signed(b)}}`
   right=a>0?iv(`${p}`,INF,true):iv(`-${INF}`,`${p}`,false,true)
   wrong=[a>0?iv(`${p}`,INF):iv(`-${INF}`,`${p}`),a>0?iv(`-${INF}`,`${p}`,false,true):iv(`${p}`,INF,true),iv(`${-p}`,INF,true),allReals,except([p])]
   hints=['A square root needs a radicand that is **not negative**.',`Solve $${term(a)}${signed(b)} \\ge 0$.${a<0?' Dividing by a negative flips the sign.':''}`]
   sol=[`$${term(a)}${signed(b)} \\ge 0$`,`$${term(a)} \\ge ${-b}$`,`$x ${a>0?'\\ge':'\\le'} ${p}$`,`Domain: $${right}$`]
  }else if(mode==='rational'){
   const m=nonzero(r,-6,6);if(m===-p)continue
   f=`\\frac{${shiftX(-m)}}{${shiftX(p)}}`;right=except([p]);wrong=[except([-p]),except([-m]),allReals,iv(`${p}`,INF),except([p,-m])]
   hints=['A fraction cannot have a denominator of 0.',`Solve $${shiftX(p)} = 0$.`];sol=[`$${shiftX(p)} = 0$ when $x = ${p}$.`,'The numerator can be 0; only the denominator matters.',`Domain: all reals except ${p}: $${right}$`]
  }else if(mode==='diffsq'){
   const k=Math.abs(p),c=int(r,1,9);f=`\\frac{${c}}{x^2 - ${k*k}}`;right=except([-k,k]);wrong=[except([k]),except([k*k]),allReals,iv(`-${k}`,`${k}`),except([-k*k,k*k])]
   hints=['Set the denominator equal to 0 and solve.',`$x^2 = ${k*k}$ has **two** solutions.`];sol=[`$x^2 - ${k*k} = 0$`,`$x = \\pm ${k}$`,`Domain: $${right}$`]
  }else if(mode==='rootden'){
   f=`\\frac{1}{\\sqrt{${shiftX(p)}}}`;right=iv(`${p}`,INF);wrong=[iv(`${p}`,INF,true),iv(`-${INF}`,`${p}`),except([p]),iv(`${-p}`,INF)]
   hints=['Two rules at once: the radicand cannot be negative, and the denominator cannot be 0.',`So $${shiftX(p)}$ must be **greater than** 0.`];sol=[`$${shiftX(p)} > 0$`,`$x > ${p}$`,`Domain: $${right}$ (${p} is not included).`]
  }else if(mode==='poly'||mode==='cbrt'){
   f=mode==='poly'?polyTex([[pick(r,[1,-1,2]),3],[nonzero(r,-5,5),1],[p,0]]):`\\sqrt[3]{${shiftX(p)}}`;right=allReals
   wrong=[iv(`${p}`,INF,true),iv('0',INF,true),except([p]),iv(`${-p}`,INF,true)]
   hints=[mode==='poly'?'Polynomials have no denominators and no square roots.':'A **cube** root can take negative numbers: $\\sqrt[3]{-8} = -2$.','Is there any x-value that does not work?']
   sol=[mode==='poly'?'Every real number can be put into a polynomial.':'Cube roots are defined for every real number.',`Domain: $${allReals}$`]
  }else{
   const k=Math.abs(p);f=`\\frac{${int(r,1,9)}}{x^2 + ${k}}`;right=allReals;wrong=[except([-k,k]),except([k]),except([-k]),iv('0',INF)]
   hints=['Can the denominator ever equal 0?',`$x^2$ is never negative, so $x^2 + ${k} \\ge ${k}$.`];sol=[`$x^2 + ${k} = 0$ has no real solution.`,`Domain: $${allReals}$`]
  }
  const res=choose(r,$(right),wrong.map($));if(!res)continue
  return {prompt:`Find the domain of $f(x) = ${f}$.`,givens:[],...res,rule:'domain',hints,solution:sol,desmos:[`f(x)=${f}`],
   desmosHints:[`Type $f(x) = ${f}$ into Desmos.`,'Look left and right: where does the graph exist? Watch for a starting point or a vertical gap (asymptote).']}
 }
}

/* ---------- 5. Average rate of change ---------- */
function q5(r:Rng):Gen{
 for(;;){
  const mode=pick(r,['quad','cubic','sqrt','recip','abs','table'] as const)
  let f='',g:(x:number)=>number,a=0,b=0
  if(mode==='quad'){const A=pick(r,[1,-1,2,-2]),B=int(r,-5,5),C=int(r,-6,6);f=polyTex([[A,2],[B,1],[C,0]]);g=x=>A*x*x+B*x+C;a=int(r,-3,2);b=a+int(r,1,4)}
  else if(mode==='cubic'){const B=int(r,-4,4);f=polyTex([[1,3],[B,1]]);g=x=>x**3+B*x;a=int(r,-2,1);b=a+int(r,1,3)}
  else if(mode==='sqrt'){const c=int(r,-4,4),s1=int(r,0,2),s2=s1+int(r,1,3);f=`\\sqrt{${shiftX(-c)}}`;g=x=>Math.sqrt(x+c);a=s1*s1-c;b=s2*s2-c}
  else if(mode==='recip'){const K=pick(r,[12,24]),ds=[1,2,3,4,6].filter(v=>K%v===0);a=pick(r,ds.slice(0,-1));do{b=pick(r,ds)}while(b<=a);f=`\\frac{${K}}{x}`;g=x=>K/x}
  else if(mode==='abs'){const h=int(r,-3,3),k=int(r,-4,4),A=pick(r,[1,-1,2]);f=`${A===1?'':A===-1?'-':A}${absTex(shiftX(h))}${signed(k)}`;g=x=>A*Math.abs(x-h)+k;a=h-int(r,1,4);b=h+int(r,0,4);if(b<=a)continue}
  else{
   const xs=[-2,-1,0,1,2,3].slice(int(r,0,1)).slice(0,5),A=pick(r,[1,-1,2]),B=int(r,-3,3),C=int(r,-4,4),ys=xs.map(x=>A*x*x+B*x+C)
   a=pick(r,xs.slice(0,3));do{b=pick(r,xs)}while(b<=a)
   const fa=ys[xs.indexOf(a)],fb=ys[xs.indexOf(b)]
   return {prompt:`The table shows values of a function $f$. Find the average rate of change of $f$ from $x = ${a}$ to $x = ${b}$.`,givens:[],table:{rows:[{label:'x',values:xs.map(String)},{label:'f(x)',values:ys.map(String)}]},choices:[],answer:0,
    typed:{value:(fb-fa)/(b-a),label:'\\text{Average rate of change}',display:fracText(fb-fa,b-a)},rule:'rate',
    hints:['Average rate of change $= \\frac{f(b) - f(a)}{b - a}$.',`Read $f(${a}) = ${fa}$ and $f(${b}) = ${fb}$ from the table.`],
    solution:[`$\\frac{f(${b}) - f(${a})}{${b} - ${a<0?`(${a})`:a}} = \\frac{${fb} - ${fa<0?`(${fa})`:fa}}{${b-a}} = \\frac{${fb-fa}}{${b-a}} = ${fracTex(fb-fa,b-a)}$`]}
  }
  const fa=g(a),fb=g(b);if(!Number.isInteger(fa)||!Number.isInteger(fb))continue
  return {prompt:`Find the average rate of change of $f(x) = ${f}$ from $x = ${a}$ to $x = ${b}$.`,givens:[],choices:[],answer:0,typed:{value:(fb-fa)/(b-a),label:'\\text{Average rate of change}',display:fracText(fb-fa,b-a)},rule:'rate',desmos:[`f(x)=${f}`],
   desmosHints:[`Type $f(x) = ${f}$ into Desmos, then type $(f(${b}) - f(${a}))/(${b} - ${a<0?`(${a})`:a})$ on a new line.`],
   hints:['Average rate of change $= \\frac{f(b) - f(a)}{b - a}$: the slope of the secant line.',`Find $f(${a})$ and $f(${b})$ first.`],
   solution:[`$f(${a}) = ${fa}$ and $f(${b}) = ${fb}$`,`$\\frac{${fb} - ${fa<0?`(${fa})`:fa}}{${b} - ${a<0?`(${a})`:a}} = \\frac{${fb-fa}}{${b-a}} = ${fracTex(fb-fa,b-a)}$`]}
 }
}

/* ---------- 6. Parent functions ---------- */
const namedFamilies:Family[]=['const','line','quad','abs','sqrt','cubic','recip']
const parentLabel:Record<Family,string>={cbrt:'Cube root function',const:'Constant function',line:'Identity (linear) function',quad:'Squaring (quadratic) function',abs:'Absolute value function',sqrt:'Square root function',cubic:'Cubic function',recip:'Reciprocal function'}
const domainOf:Record<Family,string>={cbrt:allReals,const:allReals,line:allReals,quad:allReals,abs:allReals,sqrt:iv('0',INF,true),cubic:allReals,recip:except([0])}
const rangeOf:Record<Family,string>={cbrt:allReals,const:'',line:allReals,quad:iv('0',INF,true),abs:iv('0',INF,true),sqrt:iv('0',INF,true),cubic:allReals,recip:except([0])}
function q6(r:Rng):Gen{
 for(;;){
  const mode=pick(r,['name','name','domain','range'] as const),fam=pick(r,namedFamilies)
  if(mode==='name'){
   const moved=r()<0.5&&fam!=='const',a=moved?pick(r,[1,-1,2,-2]):1,h=moved?int(r,-3,3):0,k=fam==='const'?nonzero(r,-4,4):moved?int(r,-3,3):0
   const others=shuffle(r,namedFamilies.filter(x=>x!==fam)).slice(0,3),order=shuffle(r,[fam,...others])
   return {prompt:moved?'The graph shows a transformation of a parent function. Which parent function is it?':'Which parent function is graphed?',givens:[],
    graph:{kind:'plane',range:7,curves:[{family:fam,a:fam==='line'?a:a,h,k,tone:'blue'}]},choices:order.map(x=>({text:parentLabel[x]})),answer:order.indexOf(fam),rule:'parents',
    hints:['Look at the shape: V shape, U shape, S curve, half of a sideways parabola, two branches, a straight line, or a horizontal line.',fam==='recip'?'Two separate branches with asymptotes.':fam==='sqrt'?'It starts at a point and goes one direction only.':fam==='cubic'?'It flattens out in the middle and runs opposite directions at the ends.':'Compare the shape to each parent graph on the rules sheet.'],
    solution:[`The shape is the ${familyName[fam]} parent graph, $f(x) = ${fam==='const'?'c':parentTex[fam]}$${moved?', moved':''}.`,`Answer: ${parentLabel[fam]}.`]}
  }
  if(fam==='const')continue
  const pool=[allReals,iv('0',INF,true),iv('0',INF),except([0])],right=mode==='domain'?domainOf[fam]:rangeOf[fam],order=shuffle(r,pool)
  return {prompt:`What is the **${mode}** of the parent function $f(x) = ${parentTex[fam]}$?`,givens:[],choices:order.map(x=>({text:$(x)})),answer:order.indexOf(right),rule:'parents',desmos:[`f(x)=${parentTex[fam]}`],
   desmosHints:[`Type $f(x) = ${parentTex[fam]}$ into Desmos.`,mode==='domain'?'Domain: which x-values does the graph cover, left to right?':'Range: which y-values does the graph cover, bottom to top?'],
   hints:[mode==='domain'?'Domain = every x-value you can put in.':'Range = every y-value that comes out.',`Picture the graph of $${parentTex[fam]}$. ${fam==='recip'?'Can $\\frac{1}{x}$ ever equal 0?':fam==='sqrt'?'Square roots start at 0.':fam==='quad'||fam==='abs'?'Can the output ever be negative?':'Does the graph keep going up and down forever?'}`],
   solution:[`The ${familyName[fam]} parent function has domain $${domainOf[fam]}$ and range $${rangeOf[fam]}$.`,`Answer: $${right}$`]}
 }
}

/* ---------- 7. Describe a transformation ---------- */
const transFamilies:Family[]=['quad','abs','sqrt','cubic']
function describe(h:number,a:number,k:number){
 const parts:string[]=[]
 if(h)parts.push(`shift ${Math.abs(h)} ${Math.abs(h)===1?'unit':'units'} ${h>0?'right':'left'}`)
 if(a<0)parts.push('reflect in the x-axis')
 if(Math.abs(a)>1)parts.push(`vertical stretch by a factor of ${Math.abs(a)}`)
 if(Math.abs(a)<1)parts.push(`vertical shrink by a factor of 1/${Math.round(1/Math.abs(a))}`)
 if(k)parts.push(`shift ${Math.abs(k)} ${Math.abs(k)===1?'unit':'units'} ${k>0?'up':'down'}`)
 const s=parts.join(', ');return s.charAt(0).toUpperCase()+s.slice(1)
}
function q7(r:Rng):Gen{
 for(;;){
  const fam=pick(r,transFamilies),h=nonzero(r,-5,5),k=r()<0.8?nonzero(r,-6,6):0,a=pick(r,[1,1,-1,-1,2,-2,0.5,-0.5,3]),toEq=r()<0.4
  const g=`g(x) = ${famTex(fam,a,h,k)}`
  if(toEq){
   const res=choose(r,$(`g(x) = ${famTex(fam,a,h,k)}`),[$(`g(x) = ${famTex(fam,a,-h,k)}`),$(`g(x) = ${famTex(fam,a,h,-k)}`),$(`g(x) = ${famTex(fam,-a,h,k)}`),$(`g(x) = ${famTex(fam,a,k,h)}`)]);if(!res)continue
   return {prompt:`The parent function $f(x) = ${parentTex[fam]}$ is transformed: ${describe(h,a,k).toLowerCase()}. Which equation is $g$?`,givens:[],...res,rule:'transformations',
    desmosHints:[`Type $f(x) = ${parentTex[fam]}$ and each choice into Desmos. Which one moved the way the words say?`],
    hints:['Horizontal shifts go **inside** with the opposite sign: right $h$ is $x - h$.','Reflections and stretches multiply the outside; vertical shifts add outside.'],
    solution:[`Right/left ${Math.abs(h)}: $x ${h>0?'-':'+'} ${Math.abs(h)}$ inside.`,a!==1?`Multiply the outside by $${a===-1?'-1':Number.isInteger(a)?a:(a<0?'-':'')+'\\frac{1}{'+Math.round(1/Math.abs(a))+'}'}$${a<0?' (the negative reflects in the x-axis)':''}.`:'No reflection or stretch.',`$${g}$`]}
  }
  const wrong=[describe(-h,a,k),describe(h,a,-k),describe(h,-a,k),describe(0,a,k+h),describe(k,a,h)]
  const res=choose(r,describe(h,a,k),wrong);if(!res)continue
  return {prompt:`Describe how the graph of $${g}$ is related to the graph of $f(x) = ${parentTex[fam]}$.`,givens:[],...res,rule:'transformations',desmos:[`f(x)=${parentTex[fam]}`,`g(x)=${famTex(fam,a,h,k)}`],
   desmosHints:['Put this problem in Desmos to see $f$ and $g$ together.','Compare a key point (vertex or starting point) of each graph. Did it move left, right, up or down? Is $g$ flipped or steeper?'],
   hints:['Inside the function (with $x$): horizontal, and the **opposite** of the sign you see.','Outside: a negative reflects in the x-axis, a number bigger than 1 stretches, a fraction shrinks, and adding moves up or down.'],
   solution:[`$${shiftX(h)}$ inside: shift ${Math.abs(h)} ${h>0?'right':'left'}.`,...(a<0?['Negative outside: reflect in the x-axis.']:[]),...(Math.abs(a)!==1?[`$|a| = ${Math.abs(a)===0.5?'\\frac{1}{2}':Math.abs(a)}$: vertical ${Math.abs(a)>1?'stretch':'shrink'}.`]:[]),...(k?[`$${signed(k).trim()}$ outside: shift ${Math.abs(k)} ${k>0?'up':'down'}.`]:[]),`Answer: ${describe(h,a,k)}.`]}
 }
}

/* ---------- 8. Combine and compose functions ---------- */
type Poly={p:number[];tex:string}
function lin(r:Rng):Poly{const a=nonzero(r,-4,4),b=nonzero(r,-6,6);return {p:[b,a],tex:coefTex([b,a])}}
function quadP(r:Rng):Poly{const a=pick(r,[1,-1,2]),c=nonzero(r,-5,5),b=r()<0.4?nonzero(r,-3,3):0;return {p:[c,b,a],tex:coefTex([c,b,a])}}
function q8(r:Rng):Gen{
 for(;;){
  const mode=pick(r,['table','numeric','numeric','algebra','op'] as const)
  if(mode==='table'){
   const xs=[0,1,2,3,4],fy=xs.map(()=>int(r,0,4)),gy=xs.map(()=>int(r,0,4)),ask=pick(r,['fg','gf','sum','prod','diff'] as const),x=pick(r,xs)
   let v=0,label='',sol:string[]=[]
   if(ask==='fg'){v=fy[gy[x]];label=`f(g(${x}))`;sol=[`$g(${x}) = ${gy[x]}$`,`$f(${gy[x]}) = ${v}$`]}
   else if(ask==='gf'){v=gy[fy[x]];label=`g(f(${x}))`;sol=[`$f(${x}) = ${fy[x]}$`,`$g(${fy[x]}) = ${v}$`]}
   else if(ask==='sum'){v=fy[x]+gy[x];label=`(f + g)(${x})`;sol=[`$f(${x}) + g(${x}) = ${fy[x]} + ${gy[x]} = ${v}$`]}
   else if(ask==='diff'){v=fy[x]-gy[x];label=`(f - g)(${x})`;sol=[`$f(${x}) - g(${x}) = ${fy[x]} - ${gy[x]} = ${v}$`]}
   else{v=fy[x]*gy[x];label=`(fg)(${x})`;sol=[`$f(${x}) \\cdot g(${x}) = ${fy[x]} \\cdot ${gy[x]} = ${v}$`]}
   return {prompt:`Use the table to find $${label}$.`,givens:[],table:{rows:[{label:'x',values:xs.map(String)},{label:'f(x)',values:fy.map(String)},{label:'g(x)',values:gy.map(String)}]},choices:[],answer:0,typed:{value:v,label},rule:'combos',
    hints:[ask==='fg'||ask==='gf'?'Work from the **inside** out: find the inner value first, then use it as the input of the outer function.':'Find each function value in the table, then do the operation.',ask==='fg'?`Find $g(${x})$ in the g row first.`:ask==='gf'?`Find $f(${x})$ in the f row first.`:`Read the f row and the g row in the column $x = ${x}$.`],
    solution:sol}
  }
  const kinds=[()=>lin(r),()=>quadP(r)],F=pick(r,kinds)(),G=pick(r,kinds)()
  if(mode==='numeric'){
   const sq=r()<0.35,x=int(r,-3,3)
   if(sq){const c=int(r,0,6),gx=(x:number)=>pval(G.p,x),k=gx(x)+c;if(k<0||!Number.isInteger(Math.sqrt(k)))continue
    const fT=`\\sqrt{x${signed(c)}}`,v=Math.sqrt(k)
    return {prompt:`$f(x) = ${fT}$ and $g(x) = ${G.tex}$. Find $f(g(${x}))$.`,givens:[],choices:[],answer:0,typed:{value:v,label:`f(g(${x}))`},rule:'combos',
     hints:['Inside first: find $g('+x+')$.',`Then put that number into $f$.`],solution:[`$g(${x}) = ${gx(x)}$`,`$f(${gx(x)}) = \\sqrt{${gx(x)}${signed(c)}} = \\sqrt{${k}} = ${v}$`]}}
   const outerF=r()<0.5,inner=outerF?G:F,outer=outerF?F:G,iv1=pval(inner.p,x),v=pval(outer.p,iv1),lab=outerF?`f(g(${x}))`:`g(f(${x}))`
   if(Math.abs(v)>200)continue
   return {prompt:`$f(x) = ${F.tex}$ and $g(x) = ${G.tex}$. Find $${lab}$.`,givens:[],choices:[],answer:0,typed:{value:v,label:lab},rule:'combos',
    hints:['Work from the inside out.',`First find $${outerF?'g':'f'}(${x}) = ${iv1}$.`],solution:[`$${outerF?'g':'f'}(${x}) = ${iv1}$`,`$${outerF?'f':'g'}(${iv1}) = ${v}$`]}
  }
  if(mode==='op'){
   const op=pick(r,['sum','diff','prod'] as const),x=int(r,-3,3),fx=pval(F.p,x),gx=pval(G.p,x),v=op==='sum'?fx+gx:op==='diff'?fx-gx:fx*gx
   const lab=op==='sum'?`(f + g)(${x})`:op==='diff'?`(f - g)(${x})`:`(fg)(${x})`
   return {prompt:`$f(x) = ${F.tex}$ and $g(x) = ${G.tex}$. Find $${lab}$.`,givens:[],choices:[],answer:0,typed:{value:v,label:lab},rule:'combos',
    hints:[`$${lab}$ means $f(${x}) ${op==='sum'?'+':op==='diff'?'-':'\\cdot'} g(${x})$.`,`$f(${x}) = ${fx}$`],solution:[`$f(${x}) = ${fx}$, $g(${x}) = ${gx}$`,`$${fx} ${op==='sum'?'+':op==='diff'?'-':'\\cdot'} ${gx<0?`(${gx})`:gx} = ${v}$`]}
  }
  const fg=coefTex(pcomp(F.p,G.p)),gf=coefTex(pcomp(G.p,F.p)),prod=coefTex(pmul(F.p,G.p)),sum=coefTex(padd(F.p,G.p))
  const res=choose(r,$(`f(g(x)) = ${fg}`),[$(`f(g(x)) = ${gf}`),$(`f(g(x)) = ${prod}`),$(`f(g(x)) = ${sum}`)]);if(!res)continue
  return {prompt:`$f(x) = ${F.tex}$ and $g(x) = ${G.tex}$. Find $f(g(x))$.`,givens:[],...res,rule:'combos',
   hints:['$f(g(x))$: replace every $x$ in $f$ with the whole expression $g(x)$.',`$f(g(x)) = ${F.tex.replace(/x/g,`(${G.tex})`)}$. Now simplify.`],
   solution:[`$f(g(x)) = ${F.tex.replace(/x/g,`(${G.tex})`)}$`,`$= ${fg}$`]}
 }
}

/* ---------- 9. Find the error: parallel and perpendicular lines ---------- */
function q9(r:Rng):Gen{
 for(;;){
  const perp=r()<0.6,[n,d]=perp?pick(r,[[1,2],[-1,2],[1,3],[-1,3],[1,1],[-1,1],[1,4],[-1,4]] as [number,number][]):pick(r,[[2,1],[-2,1],[3,1],[-3,1],[4,1],[-1,1]] as [number,number][])
  const M=perp?-d/n:n/d,c=int(r,-5,5),x1=nonzero(r,-4,4),y1=nonzero(r,-5,5),B=y1-M*x1,err=pick(r,[1,2,3] as const),who=pick(r,names)
  // student's work
  const Ms=err===1?-M:M,x1s=err===2?-x1:x1,Bs=err===3?y1+Ms*x1s:y1-Ms*x1s
  if(Bs===B)continue
  const steps=[`Step 1: slope $m = ${Ms}$`,`Step 2: $y${signed(-y1)} = ${cm(Ms)}(${shiftX(x1s)})$`,`Step 3: $y = ${term(Ms)}${signed(Bs)}$`]
  const given=`y = ${fracTerm(n,d)}${signed(c)}`,askStep=r()<0.5
  const why=err===1?(perp?`${who} used the reciprocal but did not change its sign. Perpendicular slopes are **opposite reciprocals**. The slope must be $${M}$.`:`${who} changed the sign. Parallel lines have the **same** slope, $${M}$.`)
   :err===2?`Point-slope form is $y - y_1 = m(x - x_1)$, so the point $${pair(x1,y1)}$ gives $(${shiftX(x1)})$, not $(${shiftX(-x1)})$.`
   :`Distributing gives $y${signed(-y1)} = ${term(Ms)}${signed(-Ms*x1s)}$; then ${y1>0?'add':'subtract'} ${Math.abs(y1)} ${y1>0?'to':'from'} both sides, so $b = ${y1-Ms*x1s}$.`
  const base={prompt:`${who} found the line through $${pair(x1,y1)}$ that is **${perp?'perpendicular':'parallel'}** to $${given}$.\n${steps.join('\n')}\n${askStep?'Which step has the **first** error?':'What is the correct equation?'}`,givens:[],rule:'lines' as RuleId,
   hints:[perp?`Perpendicular slope: opposite reciprocal of $${fracTex(n,d)}$.`:`Parallel slope: same as $${fracTex(n,d)}$.`,'Check each step: slope, then point-slope form $y - y_1 = m(x - x_1)$, then the algebra.'],
   solution:[why,`Correct work: $m = ${M}$, $y${signed(-y1)} = ${cm(M)}(${shiftX(x1)})$, $y = ${term(M)}${signed(B)}$.`]}
  if(askStep){const order=shuffle(r,[0,1,2]);return {...base,choices:order.map(i=>({text:`Step ${i+1}`})),answer:order.indexOf(err-1)}}
  const res=choose(r,$(`y = ${term(M)}${signed(B)}`),[$(`y = ${term(Ms)}${signed(Bs)}`),$(`y = ${term(-M)}${signed(y1+M*x1)}`),$(`y = ${term(M)}${signed(-B)}`),$(`y = ${term(M)}${signed(c)}`)]);if(!res)continue
  return {...base,...res}
 }
}

/* ---------- 10. Even, odd or neither ---------- */
function q10(r:Rng):Gen{
 for(;;){
  const kind=pick(r,['poly','poly','poly','absval','rational','shifted'] as const)
  let f='',type:'Even'|'Odd'|'Neither'='Neither',neg='',negWrong:string[]=[],why=''
  if(kind==='poly'){
   const target=pick(r,['Even','Odd','Neither'] as const),exps=target==='Even'?[4,2,0]:target==='Odd'?[5,3,1]:pick(r,[[3,2],[2,1],[3,0],[4,1],[3,1,0]])
   const used=shuffle(r,exps).slice(0,Math.max(2,int(r,2,exps.length))),terms=used.map(e=>[nonzero(r,-5,5),e] as [number,number])
   f=polyTex(terms);neg=polyTex(terms.map(([c,e])=>[e%2?-c:c,e] as [number,number]))
   negWrong=[polyTex(terms.map(([c,e])=>[-c,e] as [number,number])),f,polyTex(terms.map(([c,e])=>[e%2?c:-c,e] as [number,number]))]
   const hasOdd=used.some(e=>e%2===1),hasEven=used.some(e=>e%2===0);type=hasOdd&&hasEven?'Neither':hasOdd?'Odd':'Even'
   if(type!==target)continue
   why=type==='Even'?'Every power is even, so $f(-x) = f(x)$.':type==='Odd'?'Every power is odd (no constant), so $f(-x) = -f(x)$.':'There are odd and even powers, so $f(-x)$ is neither $f(x)$ nor $-f(x)$.'
  }else if(kind==='absval'){
   const c=nonzero(r,-5,5),sq=r()<0.5;f=sq?`x^2 + ${absTex('x')}${signed(c)}`:`${absTex('x')}${signed(c)}`;neg=f;negWrong=[sq?`-x^2 - ${absTex('x')}${signed(-c)}`:`-${absTex('x')}${signed(-c)}`,sq?`x^2 - ${absTex('x')}${signed(c)}`:`${absTex('x')}${signed(-c)}`,sq?`x^2 + ${absTex('x')}${signed(-c)}`:`-${absTex('x')}${signed(c)}`];type='Even';why='$|-x| = |x|$ and $(-x)^2 = x^2$, so $f(-x) = f(x)$.'
  }else if(kind==='rational'){
   const k=int(r,1,9),odd=r()<0.5;f=odd?`\\frac{x}{x^2 + ${k}}`:`\\frac{${k}}{x^2 + 1}`;neg=odd?`\\frac{-x}{x^2 + ${k}}`:f
   negWrong=odd?[f,`\\frac{-x}{-x^2 + ${k}}`,`\\frac{x}{-x^2 - ${k}}`]:[`\\frac{-${k}}{x^2 + 1}`,`\\frac{${k}}{-x^2 + 1}`,`\\frac{${k}}{x^2 - 1}`]
   type=odd?'Odd':'Even';why=odd?'The top changes sign and the bottom does not, so $f(-x) = -f(x)$.':'$(-x)^2 = x^2$, so nothing changes: $f(-x) = f(x)$.'
  }else{
   const h=nonzero(r,-4,4),sq=r()<0.5;f=sq?`(${shiftX(h)})^2`:absTex(shiftX(h));neg=sq?`(-x${signed(-h)})^2`:absTex(`-x${signed(-h)}`)
   negWrong=[f,sq?`-(${shiftX(h)})^2`:`-${absTex(shiftX(h))}`,sq?`(${shiftX(-h)})^2 + 1`:absTex(shiftX(-h))+' + 1'];type='Neither';why=`The graph is shifted ${h>0?'right':'left'}, so it is not symmetric about the y-axis or the origin. Check $x = 1$: $f(1) = ${sq?(1-h)**2:Math.abs(1-h)}$ but $f(-1) = ${sq?(-1-h)**2:Math.abs(-1-h)}$.`
  }
  if(r()<0.35){
   const res=choose(r,$(`f(-x) = ${neg}`),negWrong.map(w=>$(`f(-x) = ${w}`)));if(!res)continue
   return {prompt:`$f(x) = ${f}$. Which expression equals $f(-x)$?`,givens:[],...res,rule:'symmetry',
    hints:['Replace every $x$ with $(-x)$.','An even power of $-x$ is positive; an odd power stays negative.'],solution:[`$f(-x) = ${f.replace(/x/g,'(-x)')}$`,`$= ${neg}$`,`So $f$ is ${type.toLowerCase()}.`]}
  }
  const order=shuffle(r,['Even','Odd','Neither'])
  return {prompt:`Is $f(x) = ${f}$ even, odd or neither?`,givens:[],choices:order.map(t=>({text:t})),answer:order.indexOf(type),rule:'symmetry',desmos:[`f(x)=${f}`],
   desmosHints:[`Type $f(x) = ${f}$ into Desmos.`,'Even: mirror image across the y-axis. Odd: looks the same after turning it upside down (symmetric about the origin).'],
   hints:['Find $f(-x)$. If $f(-x) = f(x)$ it is even; if $f(-x) = -f(x)$ it is odd.','For polynomials: all even powers (a constant counts as even) means even; all odd powers means odd.'],
   solution:[`$f(-x) = ${neg}$`,why,`Answer: ${type}.`]}
 }
}

/* ---------- 11. Rate of change in context ---------- */
const census:[number,number][]=[[1990,248.7],[2000,281.4],[2010,308.7],[2020,331.4]]
function q11(r:Rng):Gen{
 for(;;){
  const mode=pick(r,['thrown','dropped','census','meaning'] as const)
  if(mode==='census'){
   const i=int(r,0,2),j=int(r,i+1,3),[y1,p1]=census[i],[y2,p2]=census[j],v=(p2-p1)/(y2-y1),val=Math.round(v*1e6)/1e6
   return {prompt:`The U.S. Census counts the population every 10 years (in millions). Find the average rate of change of the population from ${y1} to ${y2}. Round to the nearest hundredth.`,givens:[],
    table:{rows:[{label:'Year',values:census.map(c=>String(c[0]))},{label:'Population (millions)',values:census.map(c=>c[1].toFixed(1))}]},choices:[],answer:0,typed:{value:val,label:'\\text{Rate}',unit:'million people per year',display:v.toFixed(2)},rule:'rate',
    hints:['Average rate of change $= \\frac{\\text{change in population}}{\\text{change in years}}$.',`$\\frac{${p2.toFixed(1)} - ${p1.toFixed(1)}}{${y2} - ${y1}}$`],
    solution:[`$\\frac{${p2.toFixed(1)} - ${p1.toFixed(1)}}{${y2} - ${y1}} = \\frac{${(p2-p1).toFixed(1)}}{${y2-y1}} \\approx ${v.toFixed(2)}$`,`The population grew by about ${v.toFixed(2)} million people per year.`]}
  }
  const dropped=mode==='dropped',v0=dropped?0:pick(r,[32,48,64,80,96]),h0=dropped?pick(r,[144,256,400,576]):pick(r,[0,4,5,6,8]),top=Math.floor(Math.sqrt(h0/16)+v0/16)
  const t1=int(r,0,Math.max(0,top-2)),t2=int(r,t1+1,Math.max(t1+1,top-(dropped?0:1))),H=(t:number)=>-16*t*t+v0*t+h0
  if(H(t2)<0)continue
  const rate=(H(t2)-H(t1))/(t2-t1),hTex=`h(t) = -16t^2${v0?` + ${v0}t`:''}${signed(h0)}`
  const story=dropped?`A rock is dropped from a height of ${h0} feet. Its height after $t$ seconds is $${hTex}$.`:`A ball is thrown upward from ${h0?`a height of ${h0} feet`:'the ground'}. Its height after $t$ seconds is $${hTex}$.`
  if(mode==='meaning'){
   if(rate===0)continue
   const sp=Math.abs(rate),dir=rate>0?'increases':'decreases'
   const res=choose(r,`From ${t1} to ${t2} seconds, the height ${dir} by an average of ${sp} feet per second.`,[`From ${t1} to ${t2} seconds, the height ${rate>0?'decreases':'increases'} by an average of ${sp} feet per second.`,`At ${t2} seconds, the object is ${sp} feet high.`,`From ${t1} to ${t2} seconds, the object travels a total of ${sp} feet.`]);if(!res)continue
   return {prompt:`${story} The average rate of change from $t = ${t1}$ to $t = ${t2}$ is $${rate}$ feet per second. What does this mean?`,givens:[],...res,rule:'rate',
    hints:['A rate of change tells how much the output changes **per one unit** of input.',rate<0?'A negative rate means the height is going down.':'A positive rate means the height is going up.'],
    solution:[`$h(${t1}) = ${H(t1)}$ and $h(${t2}) = ${H(t2)}$, so $\\frac{${H(t2)} - ${H(t1)}}{${t2} - ${t1}} = ${rate}$.`,`The sign tells direction (${rate<0?'falling':'rising'}); the units are feet per second.`]}
  }
  return {prompt:`${story} Find the average rate of change of the height from $t = ${t1}$ to $t = ${t2}$ seconds.`,givens:[],choices:[],answer:0,typed:{value:rate,label:'\\text{Rate}',unit:'feet per second'},rule:'rate',desmos:[hTex.replace('h(t)','y').replace(/t/g,'x')],
   desmosHints:[`Type $${hTex.replace('h(t)','h(x)').replace(/t/g,'x')}$ into Desmos (use x for t).`,`On a new line type $(h(${t2}) - h(${t1}))/(${t2} - ${t1})$.`],
   hints:['Average rate of change $= \\frac{h(t_2) - h(t_1)}{t_2 - t_1}$.',`Find $h(${t1})$ and $h(${t2})$ first.`],
   solution:[`$h(${t1}) = ${H(t1)}$, $h(${t2}) = ${H(t2)}$`,`$\\frac{${H(t2)} - ${H(t1)}}{${t2} - ${t1}} = ${rate}$ feet per second`,rate<0?'Negative: the object is falling.':rate>0?'Positive: the object is rising.':'Zero: the object is at the same height at both times.']}
 }
}

/* ---------- 12. Piecewise functions in context ---------- */
function q12(r:Rng):Gen{
 const mode=pick(r,['wage','phone','parking'] as const),who=pick(r,names)
 if(mode==='wage'){
  const rate=pick(r,[12,14,15,16,18,20].filter(x=>x%2===0)),h=int(r,32,50),W=h<=40?rate*h:40*rate+1.5*rate*(h-40)
  return {prompt:`${who} earns $\\$${rate}$ per hour and time-and-a-half ($\\$${1.5*rate}$ per hour) for hours over 40 in a week.\n$W(h) = \\begin{cases} ${rate}h, & 0 \\le h \\le 40 \\\\ ${40*rate} + ${1.5*rate}(h - 40), & h > 40 \\end{cases}$\nFind ${who}'s pay for ${h} hours.`,givens:[],choices:[],answer:0,typed:{value:W,label:`W(${h})`,unit:'dollars'},rule:'piecewise',
   hints:[`Is ${h} hours more than 40?`,h<=40?`Use $W(h) = ${rate}h$.`:`Use the second piece: ${h-40} overtime hours.`],
   solution:h<=40?[`$${h} \\le 40$, so $W(${h}) = ${rate}(${h}) = ${W}$`,`$\\$${W}$`]:[`$${h} > 40$, so use the second piece.`,`$W(${h}) = ${40*rate} + ${1.5*rate}(${h} - 40) = ${40*rate} + ${1.5*rate*(h-40)} = ${W}$`,`$\\$${W}$`]}
 }
 if(mode==='phone'){
  const base=pick(r,[25,30,35,40]),inc=pick(r,[3,5,10]),extra=pick(r,[8,10,15]),d=int(r,Math.max(1,inc-3),inc+6),C=d<=inc?base:base+extra*(d-inc)
  return {prompt:`A phone plan costs $\\$${base}$ a month and includes ${inc} GB of data. Each GB over ${inc} costs $\\$${extra}$.\n$C(d) = \\begin{cases} ${base}, & 0 \\le d \\le ${inc} \\\\ ${base} + ${extra}(d - ${inc}), & d > ${inc} \\end{cases}$\nFind the cost for a month with ${d} GB.`,givens:[],choices:[],answer:0,typed:{value:C,label:`C(${d})`,unit:'dollars'},rule:'piecewise',
   hints:[`Is ${d} GB more than ${inc} GB?`,d<=inc?'The first piece is a constant: the cost does not change.':`Only the ${d-inc} GB over the plan cost extra.`],
   solution:d<=inc?[`$${d} \\le ${inc}$, so $C(${d}) = ${base}$`,`$\\$${C}$`]:[`$${d} > ${inc}$`,`$C(${d}) = ${base} + ${extra}(${d} - ${inc}) = ${base} + ${extra*(d-inc)} = ${C}$`,`$\\$${C}$`]}
 }
 const first=pick(r,[3,4,5]),each=pick(r,[2,3]),t=int(r,1,7),C=t<=1?first:first+each*(t-1)
 return {prompt:`A parking garage charges $\\$${first}$ for the first hour and $\\$${each}$ for each additional hour.\n$P(t) = \\begin{cases} ${first}, & 0 < t \\le 1 \\\\ ${first} + ${each}(t - 1), & t > 1 \\end{cases}$\nFind the cost to park for ${t} ${t===1?'hour':'hours'}.`,givens:[],choices:[],answer:0,typed:{value:C,label:`P(${t})`,unit:'dollars'},rule:'piecewise',
  hints:[`Which condition does $t = ${t}$ fit?`,t<=1?'The first hour is a flat price.':`There are ${t-1} additional hours after the first.`],
  solution:t<=1?[`$0 < 1 \\le 1$, so $P(1) = ${first}$`]:[`$${t} > 1$`,`$P(${t}) = ${first} + ${each}(${t} - 1) = ${C}$`,`$\\$${C}$`]}
}

/* ---------- 13. Equation from a graph ---------- */
function q13(r:Rng):Gen{
 for(;;){
  const fam=pick(r,transFamilies),a=pick(r,fam==='abs'?[1,-1,2,-2]:[1,-1]),h=nonzero(r,-4,4),k=nonzero(r,-4,4)
  if(fam==='cubic'&&Math.abs(k)>3)continue
  const eq=(A:number,H:number,K:number)=>$(`y = ${famTex(fam,A,H,K)}`)
  const res=choose(r,eq(a,h,k),[eq(a,-h,k),eq(a,h,-k),eq(-a,h,k),eq(a,-h,-k)]);if(!res)continue
  const second=fam==='sqrt'?{x:h+4,y:a*2+k}:{x:h+1,y:a+k},key=fam==='sqrt'?'starting point':fam==='cubic'?'center (point of inflection)':'vertex'
  return {prompt:`Which equation matches the graph? It is a transformation of $y = ${parentTex[fam]}$.`,givens:[],graph:{kind:'plane',range:8,curves:[{family:fam,a,h,k,tone:'blue'}],points:[{x:h,y:k},...(Math.abs(second.y)<=8&&Math.abs(second.x)<=8?[second]:[])]},...res,rule:'transformations',
   desmosHints:['Type each answer choice into Desmos. Which graph matches the one shown?'],
   hints:[`Find the ${key}: $${pair(h,k)}$. It tells you $h$ and $k$.`,`$y = a\\,f(x - h) + k$. ${a<0?'The graph is upside down compared to the parent, so $a$ is negative.':'Check if the graph is flipped compared to the parent.'}`],
   solution:[`The ${key} is $${pair(h,k)}$, so $h = ${h}$ and $k = ${k}$: shift ${Math.abs(h)} ${h>0?'right':'left'} and ${Math.abs(k)} ${k>0?'up':'down'}.`,a<0?'It opens the opposite way from the parent: $a$ is negative.':'It opens the same way as the parent: $a$ is positive.',Math.abs(a)===2?`From the vertex, right 1 changes $y$ by $${a}$, so $a = ${a}$.`:`From the ${key}, ${fam==='sqrt'?'right 4 changes $y$ by $'+2*a+'$':'right 1 changes $y$ by $'+a+'$'}, so $a = ${a}$.`,`$y = ${famTex(fam,a,h,k)}$`]}
 }
}

/* ---------- 14. f(g(x)) versus g(f(x)) ---------- */
function q14(r:Rng):Gen{
 for(;;){
  const mode=pick(r,['fg','gf','root','inverse'] as const)
  if(mode==='inverse'){
   const a=pick(r,[2,3,4,5]),b=nonzero(r,-8,8),g=`\\frac{${shiftX(b)}}{${a}}`
   const res=choose(r,$(`x`),[$(`x ${b>0?'-':'+'} ${Math.abs(b)}`),$(`x ${b>0?'+':'-'} ${2*Math.abs(b)}`),$(`\\frac{x}{${a}}`),$(`${a}x`)]);if(!res)continue
   return {prompt:`$f(x) = ${term(a)}${signed(b)}$ and $g(x) = ${g}$. Find $f(g(x))$.`,givens:[],...res,rule:'combos',
    hints:['Replace the $x$ in $f$ with all of $g(x)$.',`$f(g(x)) = ${a}\\left(${g}\\right)${signed(b)}$. The ${a} cancels the denominator.`],
    solution:[`$f(g(x)) = ${a}\\left(${g}\\right)${signed(b)}$`,`$= ${shiftX(b)}${signed(b)} = x$`,'Since $f(g(x)) = x$ (and $g(f(x)) = x$ too), $f$ and $g$ are inverse functions.']}
  }
  if(mode==='root'){
   const c=nonzero(r,-6,6),L=lin(r),sqF=`\\sqrt{x}`,fg=`\\sqrt{${L.tex}}`,gf=coefTex(L.p).replace(/x/g,'\\sqrt{x}')
   const askFG=r()<0.5
   const res=choose(r,$(askFG?fg:gf),[$(askFG?gf:fg),$(`\\sqrt{x}(${L.tex})`),$(`\\sqrt{x} + ${L.tex}`.replace('+ -','- ')),$(`\\sqrt{x${signed(c)}}`)]);if(!res)continue
   return {prompt:`$f(x) = ${sqF}$ and $g(x) = ${L.tex}$. Find $${askFG?'f(g(x))':'g(f(x))'}$.`,givens:[],...res,rule:'combos',
    hints:[askFG?'$f(g(x))$: $g(x)$ goes **inside** the square root.':'$g(f(x))$: replace each $x$ in $g$ with $\\sqrt{x}$.','Order matters: $f(g(x))$ and $g(f(x))$ are usually different.'],
    solution:[askFG?`$f(g(x)) = \\sqrt{g(x)} = ${fg}$`:`$g(f(x)) = ${gf}$`,`Compare: the other order gives $${askFG?gf:fg}$.`]}
  }
  const F=pick(r,[()=>lin(r),()=>quadP(r)])(),G=pick(r,[()=>lin(r),()=>quadP(r)])()
  const fg=coefTex(pcomp(F.p,G.p)),gf=coefTex(pcomp(G.p,F.p)),want=mode==='fg'?fg:gf,other=mode==='fg'?gf:fg
  const res=choose(r,$(want),[$(other),$(coefTex(pmul(F.p,G.p))),$(coefTex(padd(F.p,G.p)))]);if(!res)continue
  const outer=mode==='fg'?F:G,inner=mode==='fg'?G:F
  return {prompt:`$f(x) = ${F.tex}$ and $g(x) = ${G.tex}$. Find $${mode==='fg'?'f(g(x))':'g(f(x))'}$.`,givens:[],...res,rule:'combos',
   hints:[`The **outside** function is $${mode==='fg'?'f':'g'}$. Put the inside function into it.`,`$${outer.tex.replace(/x/g,`(${inner.tex})`)}$. Expand and simplify.`],
   solution:[`$${mode==='fg'?'f(g(x))':'g(f(x))'} = ${outer.tex.replace(/x/g,`(${inner.tex})`)}$`,`$= ${want}$`,`The other order gives $${other}$, so order matters.`]}
 }
}

/* ---------- 15. Does it have an inverse? ---------- */
const hlt=['Yes. Every horizontal line crosses the graph at most once.','No. A horizontal line crosses the graph more than once.','Yes. Every vertical line crosses the graph at most once.','No. A vertical line crosses the graph more than once.']
function q15(r:Rng):Gen{
 for(;;){
  const mode=pick(r,['graph','graph','table','which'] as const)
  if(mode==='graph'){
   const fam=pick(r,['line','quad','abs','sqrt','cubic','recip'] as Family[]),one=['line','sqrt','cubic','recip'].includes(fam),a=pick(r,[1,-1,2]),h=int(r,-3,3),k=int(r,-3,3)
   const order=shuffle(r,[0,1,2,3]),right=one?0:1
   return {prompt:'Does the function graphed have an inverse function?',givens:[],graph:{kind:'plane',range:7,curves:[{family:fam,a:fam==='line'?pick(r,[1,-1,2,-2,0.5]):a,h,k,tone:'blue'}]},choices:order.map(i=>({text:hlt[i]})),answer:order.indexOf(right),rule:'inverse',
    hints:['A function has an inverse function only if it is **one-to-one**.','Use the **horizontal** line test. (The vertical line test only checks that it is a function.)'],
    solution:[one?'No horizontal line hits the graph twice, so it is one-to-one.':`Some horizontal line crosses the ${familyName[fam]} graph twice (on both sides of the vertex).`,`Answer: ${hlt[right]}`]}
  }
  if(mode==='table'){
   const xs=[-2,-1,0,1,2],one=r()<0.5,ys=one?shuffle(r,[int(r,-9,-6),int(r,-5,-2),int(r,-1,2),int(r,3,6),int(r,7,10)]):xs.map(()=>int(r,-5,5))
   if(!one&&new Set(ys).size===5){const i=int(r,0,3);ys[4]=ys[i]}
   const isOne=new Set(ys).size===5
   const texts=['Yes. No two inputs have the same output.','No. Two different inputs have the same output.','Yes. Each input has only one output.','No. One input has two different outputs.'],order=shuffle(r,[0,1,2,3]),right=isOne?0:1
   const dup=ys.find((y,i)=>ys.indexOf(y)!==i)
   return {prompt:'Does the function in the table have an inverse function?',givens:[],table:{rows:[{label:'x',values:xs.map(String)},{label:'f(x)',values:ys.map(String)}]},choices:order.map(i=>({text:texts[i]})),answer:order.indexOf(right),rule:'inverse',
    hints:['The inverse swaps inputs and outputs. That only works if no output repeats.','Look for a repeated value in the $f(x)$ row.'],
    solution:[isOne?'All five outputs are different, so the function is one-to-one.':`The output ${dup} appears twice, so the inverse would send ${dup} to two inputs.`,`Answer: ${texts[right]}`]}
  }
  const c=nonzero(r,-5,5),h=nonzero(r,-4,4)
  const yes=[`f(x) = x^3${signed(c)}`,`f(x) = ${term(pick(r,[2,3,-2,-4]))}${signed(c)}`,`f(x) = \\sqrt{${shiftX(h)}}`,`f(x) = \\sqrt[3]{x}${signed(c)}`,`f(x) = \\frac{1}{${shiftX(h)}}`]
  const no=[`f(x) = (${shiftX(h)})^2`,`f(x) = ${absTex('x')}${signed(c)}`,`f(x) = x^2${signed(c)}`,`f(x) = ${absTex(shiftX(h))}`,`f(x) = x^4${signed(c)}`,`f(x) = ${c}`]
  const flip=r()<0.3,good=flip?pick(r,no):pick(r,yes),bad=shuffle(r,flip?yes:no).slice(0,3),order=shuffle(r,[good,...bad])
  return {prompt:flip?'Which function does **not** have an inverse function?':'Which function has an inverse function?',givens:[],choices:order.map(t=>({text:$(t)})),answer:order.indexOf(good),rule:'inverse',
   hints:['Picture each graph and use the horizontal line test.','U shapes and V shapes (squares, even powers, absolute value) and horizontal lines fail. Lines with a slope, cubes, square roots and $\\frac{1}{x}$ pass.'],
   solution:[`$${good}$ ${flip?'fails':'passes'} the horizontal line test.`,`The others ${flip?'pass':'fail'} it.`],desmosHints:['Type each choice into Desmos, then picture horizontal lines across each graph.']}
 }
}

/* ---------- 16. Find an inverse function ---------- */
function q16(r:Rng):Gen{
 for(;;){
  const mode=pick(r,['linear','frac','cubic','cbrt','sqrt','value'] as const),c=nonzero(r,-7,7)
  let f='',inv='',wrong:string[]=[],steps:string[]=[]
  if(mode==='linear'||mode==='value'){
   const a=pick(r,[2,3,4,5]),b=nonzero(r,-9,9)
   if(mode==='value'){const t=int(r,-5,5),v=a*t+b
    return {prompt:`$f(x) = ${term(a)}${signed(b)}$. Find $f^{-1}(${v})$.`,givens:[],choices:[],answer:0,typed:{value:t,label:`f^{-1}(${v})`},rule:'inverse',
     hints:[`$f^{-1}(${v})$ is the input that gives $f(x) = ${v}$.`,`Solve $${term(a)}${signed(b)} = ${v}$.`],
     solution:[`$${term(a)}${signed(b)} = ${v}$`,`$${term(a)} = ${v-b}$`,`$x = ${t}$, so $f^{-1}(${v}) = ${t}$`,`Check: $f(${t}) = ${v}$`]}}
   f=`${term(a)}${signed(b)}`;inv=`\\frac{${shiftX(b)}}{${a}}`
   wrong=[`\\frac{${shiftX(-b)}}{${a}}`,`\\frac{1}{${f}}`,`${a}x${signed(-b)}`,`\\frac{x}{${a}}${signed(-b)}`]
   steps=[`$y = ${f}$`,`Swap: $x = ${term(a,'y')}${signed(b)}$`,`$${term(a,'y')} = ${shiftX(b)}$`,`$f^{-1}(x) = ${inv}$`]
  }else if(mode==='frac'){
   const q=pick(r,[2,3,4,5]);f=`\\frac{${shiftX(-c)}}{${q}}`;inv=`${q}x${signed(-c)}`;wrong=[`${q}x${signed(c)}`,`\\frac{${shiftX(c)}}{${q}}`,`\\frac{${q}}{${shiftX(-c)}}`]
   steps=[`$y = ${f}$`,`Swap: $x = \\frac{${shiftX(-c).replace('x','y')}}{${q}}$`,`$${q}x = ${shiftX(-c).replace('x','y')}$`,`$f^{-1}(x) = ${inv}$`]
  }else if(mode==='cubic'){
   f=`x^3${signed(c)}`;inv=`\\sqrt[3]{${shiftX(c)}}`;wrong=[`\\sqrt[3]{x}${signed(-c)}`,`\\sqrt[3]{${shiftX(-c)}}`,`(${shiftX(c)})^3`,`\\frac{1}{x^3${signed(c)}}`]
   steps=[`$y = ${f}$`,`Swap: $x = y^3${signed(c)}$`,`$y^3 = ${shiftX(c)}$`,`$f^{-1}(x) = ${inv}$`]
  }else if(mode==='cbrt'){
   f=`\\sqrt[3]{${shiftX(c)}}`;inv=`x^3${signed(c)}`;wrong=[`x^3${signed(-c)}`,`(${shiftX(-c)})^3`,`(${shiftX(c)})^3`]
   steps=[`$y = ${f}$`,`Swap: $x = \\sqrt[3]{${shiftX(c).replace('x','y')}}$`,`Cube both sides: $x^3 = ${shiftX(c).replace('x','y')}$`,`$f^{-1}(x) = ${inv}$`]
  }else{
   const k=Math.abs(c);f=`\\sqrt{x - ${k}}`;inv=`x^2 + ${k}, \\; x \\ge 0`;wrong=[`x^2 + ${k}, \\; x \\ge ${k}`,`x^2 - ${k}, \\; x \\ge 0`,`(x + ${k})^2, \\; x \\ge 0`,`\\sqrt{x + ${k}}, \\; x \\ge 0`]
   steps=[`$y = \\sqrt{x - ${k}}$ has range $y \\ge 0$.`,`Swap: $x = \\sqrt{y - ${k}}$`,`Square: $x^2 = y - ${k}$`,`$f^{-1}(x) = x^2 + ${k}$, with domain $x \\ge 0$ (the range of $f$).`]
  }
  const res=choose(r,$(`f^{-1}(x) = ${inv}`),wrong.map(w=>$(`f^{-1}(x) = ${w}`)));if(!res)continue
  return {prompt:`Find the inverse function of $f(x) = ${f}${mode==='sqrt'?`, \\; x \\ge ${Math.abs(c)}`:''}$.`,givens:[],...res,rule:'inverse',
   desmosHints:[`Type $y = ${f}$ and $y = x$ into Desmos.`,'Type each choice. The inverse is the mirror image of $f$ across $y = x$.'],
   hints:['Write $y = f(x)$, swap $x$ and $y$, then solve for $y$.','Undo the operations in reverse order.'+(mode==='sqrt'?' The domain of the inverse is the range of $f$.':'')],
   solution:[...steps,`Check: $f(f^{-1}(x)) = x$.`]}
 }
}

const generators=[q1,q2,q3,q4,q5,q6,q7,q8,q9,q10,q11,q12,q13,q14,q15,q16]
/** Deterministic: the same seed, question number and version always give the same problem. */
export function reviewQuestion(n:number,seed:number,version:number):Question{
 const r=seededRng(((seed>>>0)^Math.imul(n,0x9E3779B1)^Math.imul(version+1,0x85EBCA6B))>>>0)
 return {...generators[n-1](r),n,id:`${n}-${version}`}
}

/** Accepts integers, decimals and fractions (e.g. -3/4). Decimals for non-terminating values are accepted to the hundredth. */
export function parseTyped(input:string):number|null{
 const s=input.replace(/[−–]/g,'-').replace(/\s+/g,'').replace(/,/g,'').replace(/^\$/,'').replace(/^[a-z]\(?-?\d*\)?=/i,'').replace(/^(x|m|y|d)=/i,'')
 if(/^-?\d+(\.\d+)?$/.test(s)||/^-?\.\d+$/.test(s))return Number(s)
 const f=s.match(/^(-?\d+)\/(-?\d+)$/);if(f&&Number(f[2])!==0)return Number(f[1])/Number(f[2])
 return null
}
export function typedCorrect(q:Question,input:string):boolean{
 const v=parseTyped(input);if(v===null||!q.typed)return false
 const target=q.typed.value;if(Math.abs(v-target)<1e-9)return true
 const decimals=(input.split('.')[1]??'').replace(/\D/g,'').length
 return decimals>=2&&Math.abs(v-target)<=0.005+1e-9
}
