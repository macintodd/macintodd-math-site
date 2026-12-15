/** AP Precalculus EOC Semester 1 Review 2026: one generator per question on the AP Precalculus semester 1 final (20 questions).
 *  Every problem is new: none reuses the exam's functions, numbers or wording. Each practices the same AP concept
 *  (polynomial and rational functions, transformations, rates of change). Questions 18–20 are the calculator section.
 *  Rich strings: plain text with inline TeX between $…$ and **bold**. Self-contained so node tests can import it. */

export type Rng=()=>number
export type Pt=[number,number]
export type Piece={seg:Pt[]}|{arc:{cx:number;cy:number;r:number;upper:boolean}}
export type Curve={kind:'poly';coef:number[];from:number;to:number;tone?:'blue'|'red'|'ink'}
 |{kind:'path';pieces:Piece[];tone?:'blue'|'red'|'ink'}
export type PlanePoint={x:number;y:number;label?:string}
export type GraphSpec={kind:'plane';x:[number,number];y:[number,number];curves:Curve[];points?:PlanePoint[];caption?:string}
 |{kind:'context';xMax:number;pts:Pt[];xLabel:string;yLabel:string}
export type Choice={text?:string;graph?:GraphSpec}
export type Table={rowLabels:[string,string];columns:[string[],string[]]}
export type RuleId='polynomials'|'division'|'graphs'|'zeros'|'rational'|'transformations'|'rates'|'calculator'
export type Question={n:number;id:string;prompt:string;graph?:GraphSpec;table?:Table;choices:Choice[];answer:number;
 typed?:{value:number;label:string;unit?:string};hints:string[];solution:string[];desmos?:string[];rule:RuleId
 /** Steps for checking or solving with Desmos (calculator questions 18–20 only). */
 desmosHints?:string[]}

export const apcTitle='AP Precalculus EOC Semester 1 Review 2026'
export const apcSlug='beta/ap-precalc-eoc-review'
/** Assignment code MathBoard uses for browser reporting (browserWidgetIndex/{code}). */
export const apcMathBoardCode='ap-precalc-eoc-review'
export const questionCount=20
export const goldRun=3
/** Desmos is available only on the calculator section, as on the exam. */
export const firstCalculatorQuestion=18
export const concepts:readonly string[]=[
 'Where a polynomial is positive or negative',
 'Polynomial division',
 'Increasing, decreasing and concavity',
 'End behavior of a polynomial',
 'Real and non-real zeros',
 'Vertical asymptotes',
 'Transform a graph',
 'End behavior of a rational function',
 'Limits near holes and asymptotes',
 'Linear or quadratic? Rates of change',
 'Rational function inequalities',
 'Additive and multiplicative transformations',
 'Sequences of transformations',
 'Holes or vertical asymptotes',
 'Intermediate Value Theorem',
 'Average rate of change',
 'Complex zeros and conjugates',
 'Graph a situation (calculator section)',
 'Asymptotes and zeros (calculator)',
 'Turning points of a model (calculator)',
]
export const ruleForQuestion:readonly RuleId[]=['polynomials','division','graphs','polynomials','zeros','rational','transformations','rational','rational','rates','rational','transformations','transformations','rational','zeros','rates','zeros','rates','calculator','calculator']

export const apcInfo=[
 {label:'Skills',value:'AP Precalculus semester 1 final review: polynomial and rational functions (zeros, sign, division, end behavior, holes and asymptotes, limits), concavity, complex zeros, the Intermediate Value Theorem, additive and multiplicative transformations, and rates of change. 20 question types, one for each final exam question.'},
 {label:'Scoring',value:'Gold stars out of 20. Three correct in a row on a question, with no help, fills its three blue stars and earns its gold star. Number correct counts every correct answer.'},
 {label:'Streak Savers',value:'Start with 1 and earn ¼ for each blue star. After a miss that breaks 2 blue stars in a row, a student may spend one to keep the 2 stars; the next correct answer earns the gold star. The miss still counts as missed.'},
 {label:'Special Features',value:'A new problem after every answer, jump to any question, free hints and worked solutions, Desmos only on the calculator section (questions 18–20), scratch paper, a keypad, an AP rules sheet, saving on this device, optional Macintodd ID for MathBoard, and a completion record.'},
] as const

/* ---------- random and formatting helpers ---------- */
export function seededRng(seed:number):Rng{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
const int=(r:Rng,lo:number,hi:number)=>lo+Math.floor(r()*(hi-lo+1))
const pick=<T,>(r:Rng,list:readonly T[]):T=>list[Math.floor(r()*list.length)]
function shuffle<T>(r:Rng,list:T[]):T[]{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const nonzero=(r:Rng,lo:number,hi:number)=>{let v=0;while(!v)v=int(r,lo,hi);return v}
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):Math.abs(a)
/** Shuffle with the correct choice first in `list`. */
function place(r:Rng,list:Choice[]):{choices:Choice[];answer:number}{const order=shuffle(r,list.map((_,i)=>i));return {choices:order.map(i=>list[i]),answer:order.indexOf(0)}}
/** Keep the given order (for answer sets that read best in order). */
const fixed=(list:Choice[],answer:number)=>({choices:list,answer})
const distinct=(list:Choice[])=>new Set(list.map(c=>JSON.stringify(c))).size===list.length
export function fracTex(n:number,d:number){if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;n/=g;d/=g;if(d===1)return `${n}`;return `${n<0?'-':''}\\frac{${Math.abs(n)}}{${d}}`}
const r3=(v:number)=>(Math.round(v*1000)/1000).toFixed(3).replace(/^-0\.000$/,'0.000')
/** Descending coefficients → TeX, e.g. [2,0,-3,1] → 2x^3 - 3x + 1. */
export function polyTex(coefs:number[],v='x'){
 const n=coefs.length-1;let s=''
 coefs.forEach((c,i)=>{if(!c)return;const p=n-i,abs=Math.abs(c),body=p===0?String(abs):`${abs===1?'':abs}${v}${p>1?`^${p}`:''}`
  s+=s?(c<0?` - ${body}`:` + ${body}`):(c<0?`-${body}`:body)})
 return s||'0'
}
/** (x - a) as a factor; x alone when a = 0. */
const factor=(a:number,v='x')=>a===0?v:`(${v} ${a>0?'-':'+'} ${Math.abs(a)})`
const factorBare=(a:number,v='x')=>a===0?v:`${v} ${a>0?'-':'+'} ${Math.abs(a)}`
/** Ascending-coefficient polynomial arithmetic. */
const pmul=(a:number[],b:number[])=>{const out=Array(a.length+b.length-1).fill(0);a.forEach((x,i)=>b.forEach((y,j)=>{out[i+j]+=x*y}));return out}
const peval=(asc:number[],x:number)=>asc.reduceRight((acc,c)=>acc*x+c,0)
const fromRoots=(roots:number[])=>roots.reduce((p,r)=>pmul(p,[-r,1]),[1])
const desc=(asc:number[])=>[...asc].reverse()
const par=(v:number)=>v<0?`(${v})`:String(v)

type Interval={lo:number;hi:number;loC:boolean;hiC:boolean}
type Rel='<'|'>'|'\\le'|'\\ge'
const holds=(v:number,rel:Rel)=>rel==='<'?v<0:rel==='>'?v>0:rel==='\\le'?v<=0:v>=0
/** Where f(x) rel 0, from the points where f is zero or undefined (null). */
export function solveSet(points:number[],f:(x:number)=>number|null,rel:Rel):Interval[]{
 const pts=[...new Set(points)].sort((a,b)=>a-b),edges=[-Infinity,...pts,Infinity],out:Interval[]=[]
 for(let i=0;i<edges.length-1;i++){const lo=edges[i],hi=edges[i+1],mid=lo===-Infinity?hi-1:hi===Infinity?lo+1:(lo+hi)/2,v=f(mid);if(v!==null&&holds(v,rel))out.push({lo,hi,loC:false,hiC:false})}
 for(const p of pts){const v=f(p);if(v===null||!holds(v,rel))continue
  const left=out.find(t=>t.hi===p),right=out.find(t=>t.lo===p)
  if(left&&right){left.hi=right.hi;left.hiC=right.hiC;out.splice(out.indexOf(right),1)}else if(left)left.hiC=true;else if(right)right.loC=true}
 return out
}
export function intervalsTex(list:Interval[]){
 if(!list.length)return '\\text{no solution}'
 return list.map(t=>`${t.loC?'[':'('}${t.lo===-Infinity?'-\\infty':t.lo}, ${t.hi===Infinity?'\\infty':t.hi}${t.hiC?']':')'}`).join(' \\cup ')
}
const relWords:Record<Rel,string>={'<':'<','>':'>','\\le':'\\le','\\ge':'\\ge'}

type Gen=Omit<Question,'n'|'id'>

/* ---------- 1. Where a factored polynomial is positive or negative ---------- */
function q1(r:Rng):Gen{
 for(;;){
  const roots=shuffle(r,[-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6]).slice(0,3).sort((a,b)=>a-b),s=pick(r,[1,-1]),k=pick(r,[1,1,2,3]),rel=pick(r,['<','>','\\le','\\ge'] as const)
  const mirror=roots.map(x=>-x).sort((a,b)=>a-b)
  if(mirror.join()===roots.join()||s===-1&&roots.join()==='-2,0,4')continue
  const f=(rs:number[])=>(x:number)=>s*k*rs.reduce((p,a)=>p*(x-a),1)
  const set=(rs:number[],rl:Rel)=>`$${intervalsTex(solveSet(rs,f(rs),rl))}$`
  const opp:Rel=({'<':'\\ge','>':'\\le','\\le':'>','\\ge':'<'} as const)[rel]
  const list=[set(roots,rel),set(roots,opp),set(mirror,rel),set(mirror,opp)].map(text=>({text}))
  if(!distinct(list))continue
  const lead=s*k===1?'':s*k===-1?'-':String(s*k)
  const expr=`${lead}${roots.map(a=>factor(a)).join('')}`
  const {choices,answer}=place(r,list)
  const sign=(x:number)=>f(roots)(x)>0?'+':'−'
  const tests=[roots[0]-1,(roots[0]+roots[1])/2,(roots[1]+roots[2])/2,roots[2]+1]
  return {prompt:`The polynomial function $p$ is given by $p(x) = ${expr}$. On which intervals is $p(x) ${relWords[rel]} 0$?`,choices,answer,rule:'polynomials',
   hints:[`The zeros are $x = ${roots.join(',\\ ')}$. They split the number line into four intervals.`,`Test one input in each interval. The leading coefficient is ${s*k>0?'positive':'negative'}, so $p(x)$ is ${s*k>0?'positive':'negative'} for large $x$, and the sign alternates at each zero.`],
   solution:[`Zeros: $${roots.join(',\\ ')}$ (each multiplicity 1, so the sign changes at each).`,`Signs from left to right: ${tests.map(sign).join(', ')} (testing $x = ${tests.map(t=>Number.isInteger(t)?t:t.toFixed(1)).join(',\\ ')}$).`,`${rel==='\\le'||rel==='\\ge'?'The zeros are included (closed brackets). ':'The zeros are not included (open parentheses). '}Answer: ${list[0].text}`]}
 }
}

/* ---------- 2. Polynomial division: quotient + remainder/(x - a) ---------- */
function q2(r:Rng):Gen{
 for(;;){
  const p=pick(r,[1,2,3]),q1v=nonzero(r,-5,5),q0=nonzero(r,-6,6),a=nonzero(r,-3,3),R=nonzero(r,-12,12)
  const N=[p,q1v-a*p,q0-a*q1v,-a*q0+R]
  if(N.some(c=>Math.abs(c)>30)||N[1]===0||N[2]===0)continue
  if(N.join()==='2,3,-5,4'&&a===-2)continue
  const den=factorBare(a)
  const b0=N[0],b1=N[1]-a*b0,b2=N[2]-a*b1,R2=N[3]-a*b2
  const form=(qq:number[],rem:number)=>`$${polyTex(qq)}${rem>0?` + \\frac{${rem}}{${den}}`:rem<0?` - \\frac{${-rem}}{${den}}`:''}$`
  const list=[form([p,q1v,q0],R),form([p,q1v,q0],0),form([b0,b1,b2],R2),form([p,q1v,q0],-R)].map(text=>({text}))
  if(!distinct(list))continue
  const {choices,answer}=place(r,list)
  return {prompt:`The function $f$ is given by $f(x) = \\dfrac{${polyTex(N)}}{${den}}$. Which expression is equivalent to $f(x)$ for $x \\ne ${a}$?`,choices,answer,rule:'division',
   hints:[`Divide with synthetic division using $${a}$, the zero of $${den}$ (or use long division).`,'The last number in synthetic division is the remainder. Write it over the divisor: quotient $+ \\frac{\\text{remainder}}{\\text{divisor}}$.'],
   solution:[`Synthetic division by $${a}$ with coefficients $${N.join(',\\ ')}$:`,`Bring down $${N[0]}$. Then multiply by $${a}$ and add: $${par(a)} \\cdot ${par(N[0])} + ${par(N[1])} = ${q1v}$, $${par(a)} \\cdot ${par(q1v)} + ${par(N[2])} = ${q0}$, $${par(a)} \\cdot ${par(q0)} + ${par(N[3])} = ${R}$.`,`Quotient $${polyTex([p,q1v,q0])}$, remainder $${R}$, so $f(x) =$ ${list[0].text}`]}
 }
}

/* ---------- 3. Increasing/decreasing and concavity on a graph ---------- */
function q3(r:Rng):Gen{
 for(;;){
  const s=pick(r,[1,-1]),D=pick(r,[2,3,4]),m1=int(r,-3,1),H=pick(r,[4,5]),inc=r()<0.5,cu=r()<0.5,words=r()<0.5
  if(s===1&&inc&&!cu)continue
  const C=s===1?H+1:1,m2=m1+D
  // f(x) = s·H·(2u³ − 3u²) + C with u = (x − m1)/D: extrema at m1 and m2, inflection at their midpoint.
  const u=[-m1/D,1/D],u2=pmul(u,u),u3=pmul(u2,u),coef=[0,0,0,0].map((_,i)=>s*H*(2*(u3[i]??0)-3*(u2[i]??0))+(i===0?C:0))
  const xs=[m1-0.45*D,m1,m1+D/2,m2,m2+0.45*D],ys=xs.map(x=>peval(coef,x)),labels=['A','B','C','D','E']
  const lo=Math.min(...ys),hi=Math.max(...ys)
  const props=s===1?[[true,false],[false,false],[false,true],[true,true]]:[[false,true],[true,true],[true,false],[false,false]]
  const answer=props.findIndex(([i,c])=>i===inc&&c===cu)
  const ask=words?`$f$ ${inc?'increasing':'decreasing'} and the rate of change of $f$ ${cu?'increasing':'decreasing'}`:`$f$ ${inc?'increasing':'decreasing'} and the graph of $f$ concave ${cu?'up':'down'}`
  const list=['A to B','B to C','C to D','D to E'].map(t=>({text:`the interval from $${t.replace(' to ','$ to $')}$`}))
  return {prompt:`The graph of $f$ is shown. $A$ and $E$ are the endpoints, $f$ has relative extrema at $B$ and $D$, and $C$ is the point of inflection. Let $A$, $B$, $C$, $D$ and $E$ be the x-coordinates of those points. On which interval is ${ask}?`,
   graph:{kind:'plane',x:[Math.floor(xs[0])-1,Math.ceil(xs[4])+1],y:[Math.min(-1,Math.floor(lo)-1),Math.ceil(hi)+1],curves:[{kind:'poly',coef,from:xs[0],to:xs[4],tone:'ink'}],points:xs.map((x,i)=>({x,y:ys[i],label:labels[i]}))},
   ...fixed(list,answer),rule:'graphs',
   hints:['Increasing means the graph goes up from left to right. Between $B$ and $D$ the direction is the opposite of the outer pieces.',`Concave ${s===1?'down':'up'} (bending like ${s===1?'∩':'∪'}) is to the left of the inflection point $C$; concave ${s===1?'up':'down'} is to the right.${words?' The rate of change is increasing where the graph is concave up.':''}`],
   solution:[`From $A$ to $B$: ${s===1?'increasing, concave down':'decreasing, concave up'}. From $B$ to $C$: ${s===1?'decreasing, concave down':'increasing, concave up'}.`,`From $C$ to $D$: ${s===1?'decreasing, concave up':'increasing, concave down'}. From $D$ to $E$: ${s===1?'increasing, concave up':'decreasing, concave down'}.`,'Concave up means the rate of change is increasing; concave down means it is decreasing.',`Answer: ${list[answer].text}.`]}
 }
}

/* ---------- 4. End behavior of a polynomial (limits) ---------- */
function q4(r:Rng):Gen{
 for(;;){
  const factored=r()<0.4
  let expr='',lead=0,deg=0
  if(factored){const a=nonzero(r,-4,4),m=int(r,1,3),k=int(r,1,3),p=nonzero(r,-5,5),q=nonzero(r,-5,5);if(p===q)continue;lead=a;deg=m+k
   expr=`${a===1?'':a===-1?'-':a}${factor(p)}${m>1?`^${m}`:''}${factor(q)}${k>1?`^${k}`:''}`}
  else{deg=int(r,3,7);lead=pick(r,[-7,-6,-5,-4,-3,-2,2,3,4,5,6,7]);const c1=nonzero(r,-9,9),c0=nonzero(r,-9,9),d1=int(r,1,deg-1);if(lead===5&&deg===6)continue
   const coefs=Array(deg+1).fill(0);coefs[0]=lead;coefs[deg-d1]=c1;coefs[deg]=c0;expr=polyTex(coefs)}
  const right=lead>0?'\\infty':'-\\infty',left=(deg%2===0)===(lead>0)?'\\infty':'-\\infty'
  const opt=(L:string,R:string)=>({text:`$\\lim\\limits_{x \\to -\\infty} f(x) = ${L}$ and $\\lim\\limits_{x \\to \\infty} f(x) = ${R}$`})
  const combos:[string,string][]=[['-\\infty','-\\infty'],['\\infty','\\infty'],['-\\infty','\\infty'],['\\infty','-\\infty']]
  const answer=combos.findIndex(([L,R])=>L===left&&R===right)
  const leadTerm=`${lead===1?'':lead===-1?'-':lead}x^{${deg}}`
  return {prompt:`The function $f$ is given by $f(x) = ${expr}$. Which of the following describes the end behavior of $f$?`,...fixed(combos.map(([L,R])=>opt(L,R)),answer),rule:'polynomials',
   hints:[factored?'Multiply only the highest-power terms of each factor to find the leading term.':'Only the leading term matters for end behavior.',`The leading term is $${leadTerm}$. Is the degree even or odd? Is the coefficient positive or negative?`],
   solution:[`Leading term: $${leadTerm}$ (degree ${deg}, ${deg%2?'odd':'even'}; coefficient ${lead>0?'positive':'negative'}).`,`As $x \\to \\infty$: $f(x) \\to ${right}$. As $x \\to -\\infty$: ${deg%2?'odd degree, so the opposite':'even degree, so the same'}: $f(x) \\to ${left}$.`]}
 }
}

/* ---------- 5. Real and non-real zeros of (x - a)(quadratic) ---------- */
const zeroStatements=['$p$ has exactly three distinct real zeros.','$p$ has exactly two distinct real zeros.','$p$ has exactly one distinct real zero and no non-real zeros.','$p$ has exactly one distinct real zero and two non-real zeros.']
function q5(r:Rng):Gen{
 for(;;){
  const a=nonzero(r,-6,6),kind=pick(r,['three','shared','double','complex','complex','triple'] as const)
  let quad:number[]=[],answer=0,why=''
  if(kind==='three'){const r1=nonzero(r,-7,7),r2=nonzero(r,-7,7);if(r1===r2||r1===a||r2===a)continue;quad=desc(fromRoots([r1,r2]));answer=0;why=`The quadratic factors as $${factor(r1)}${factor(r2)}$, so the zeros are $${a},\\ ${r1},\\ ${r2}$: three different real numbers.`}
  else if(kind==='shared'){const r2=nonzero(r,-7,7);if(r2===a)continue;quad=desc(fromRoots([a,r2]));answer=1;why=`The quadratic factors as $${factor(a)}${factor(r2)}$. The zero $${a}$ appears twice, so the distinct real zeros are $${a}$ and $${r2}$.`}
  else if(kind==='double'){const r1=nonzero(r,-6,6);if(r1===a)continue;quad=desc(fromRoots([r1,r1]));answer=1;why=`The quadratic is $${factor(r1)}^2$, so the distinct real zeros are $${a}$ and $${r1}$.`}
  else if(kind==='triple'){quad=desc(fromRoots([a,a]));answer=2;why=`The quadratic is $${factor(a)}^2$, so $p(x) = ${factor(a)}^3$: one distinct real zero, $${a}$, with multiplicity 3, and no non-real zeros.`}
  else{const b=int(r,-6,6),c=int(r,2,20);if(b*b-4*c>=0)continue;quad=[1,b,c];answer=3;why=`For the quadratic, $b^2 - 4ac = ${b*b-4*c} < 0$, so it has two non-real zeros. The only real zero is $${a}$.`}
  const B=quad[1],Cc=quad[2]
  if(a===-3&&B===-2&&Cc===-15)continue
  return {prompt:`The polynomial function $p$ is given by $p(x) = ${factor(a)}(${polyTex(quad)})$. Which of the following describes the zeros of $p$?`,...fixed(zeroStatements.map(text=>({text})),answer),rule:'zeros',
   hints:[`One zero comes from $${factor(a)}$. Then find the zeros of $${polyTex(quad)}$ by factoring or with the discriminant $b^2 - 4ac$.`,'Distinct means different: a zero that repeats counts once. A degree-3 polynomial has 3 zeros in all, counting repeats and non-real zeros.'],
   solution:[why,`Answer: ${zeroStatements[answer]}`]}
 }
}

/* ---------- 6. Which rational function has a vertical asymptote at x = c ---------- */
const ratTex=(num:string,den:string)=>`\\dfrac{${num}}{${den}}`
function q6(r:Rng):Gen{
 for(;;){
  const c=nonzero(r,-6,6),p=nonzero(r,-6,6),q=nonzero(r,-6,6),s=nonzero(r,-6,6),k=pick(r,[2,3,4])
  if(new Set([c,-c,p,q,s]).size<5||c===-5)continue
  const right={text:`$${ratTex(`${factor(p)}${factor(q)}`,`${factor(c)}${factor(s)}`)}$`}
  const hole={text:`$${ratTex(`${factor(c)}${factor(p)}`,`${k}${factor(c)}`)}$`}
  const signErr={text:`$${ratTex(`${factor(p)}${factor(c)}`,`${factor(-c)}${factor(s)}`)}$`}
  const zero={text:`$${ratTex(`${factor(c)}${factor(q)}`,`${factor(p)}${factor(s)}`)}$`}
  const both={text:`$${ratTex(`${factor(c)}${factor(q)}`,`${factor(c)}${factor(s)}`)}$`}
  const list=[right,...shuffle(r,[hole,signErr,zero,both]).slice(0,3)]
  if(!distinct(list))continue
  const {choices,answer}=place(r,list)
  return {prompt:`In the xy-plane, the graph of a rational function $f$ has a vertical asymptote at $x = ${c}$. Which of the following could be an expression for $f(x)$?`,choices,answer,rule:'rational',
   hints:[`A vertical asymptote at $x = ${c}$ needs a factor $${factor(c)}$ in the **denominator**.`,'If the same factor also cancels with the numerator, the graph has a hole there instead. Watch the signs: $x = '+c+'$ is a zero of $'+factorBare(c)+'$, not of $'+factorBare(-c)+'$.'],
   solution:[`Only ${right.text} has $${factor(c)}$ in the denominator without a matching factor in the numerator.`,`The choices with $${factor(c)}$ in both the numerator and the denominator have a hole at $x = ${c}$. A factor $${factor(c)}$ only in the numerator gives a zero there. $${factor(-c)}$ in the denominator gives an asymptote at $x = ${-c}$.`]}
 }
}

/* ---------- 7. Graph of y = f(x + h) + k (segments and a semicircle) ---------- */
function baseShape(r:Rng):Piece[]{
 for(;;){
  const ys=[int(r,-2,2)];for(let i=1;i<5;i++)ys.push(Math.max(-2,Math.min(2,ys[i-1]+pick(r,[-2,-1,0,0,1,2]))))
  if(!ys.slice(1).some((y,i)=>y===ys[i])||new Set(ys).size<3)continue
  const upper=r()<0.5,flipX=r()<0.5
  const seg:Pt[]=ys.map((y,i)=>[i-3,y]),last=ys[4]
  if(upper?last+1>3:last-1<-3)continue
  const pieces:Piece[]=[{seg},{arc:{cx:2,cy:last,r:1,upper}}]
  return flipX?pieces.map(p=>'seg' in p?{seg:p.seg.map(([x,y])=>[-x,y] as Pt).reverse()}:{arc:{...p.arc,cx:-p.arc.cx}}):pieces
 }
}
const movePieces=(ps:Piece[],dx:number,dy:number,sy=1):Piece[]=>ps.map(p=>'seg' in p?{seg:p.seg.map(([x,y])=>[x+dx,sy*y+dy] as Pt)}:{arc:{cx:p.arc.cx+dx,cy:sy*p.arc.cy+dy,r:p.arc.r,upper:sy>0?p.arc.upper:!p.arc.upper}})
function shapePoints(ps:Piece[]):PlanePoint[]{const out:PlanePoint[]=[];for(const p of ps){if('seg' in p)p.seg.forEach(([x,y])=>out.push({x,y}));else{out.push({x:p.arc.cx-1,y:p.arc.cy},{x:p.arc.cx+1,y:p.arc.cy},{x:p.arc.cx,y:p.arc.cy+(p.arc.upper?1:-1)})}}return out.filter((pt,i)=>out.findIndex(o=>o.x===pt.x&&o.y===pt.y)===i)}
function q7(r:Rng):Gen{
 for(;;){
  const base=baseShape(r),reflect=r()<0.25,h=pick(r,[-2,-1,1,2]),k=pick(r,[-2,-1,1,2])
  if(!reflect&&h===1&&k===-2)continue
  const g=(ps:Piece[]):GraphSpec=>({kind:'plane',x:[-6,6],y:[-6,6],curves:[{kind:'path',pieces:ps,tone:'blue'}],points:shapePoints(ps)})
  let list:Choice[],eq:string,steps:string[]
  if(reflect){
   eq=`y = -f(x)${k>0?` + ${k}`:` - ${-k}`}`
   const mirrorX=(ps:Piece[])=>ps.map(p=>'seg' in p?{seg:p.seg.map(([x,y])=>[-x,y] as Pt)}:{arc:{...p.arc,cx:-p.arc.cx}})
   list=[g(movePieces(base,0,k,-1)),g(movePieces(mirrorX(base),0,k)),g(movePieces(base,0,-k,-1)),g(movePieces(base,0,k))].map(graph=>({graph}))
   steps=['$-f(x)$ reflects the graph over the x-axis: every y-value changes sign.',`Then $${k>0?'+':'-'} ${Math.abs(k)}$ moves it ${Math.abs(k)} ${k>0?'up':'down'}.`]
  }else{
   eq=`y = f(x ${h>0?'+':'-'} ${Math.abs(h)})${k>0?` + ${k}`:` - ${-k}`}`
   list=[g(movePieces(base,-h,k)),g(movePieces(base,h,k)),g(movePieces(base,-h,-k)),g(movePieces(base,h,-k))].map(graph=>({graph}))
   steps=[`$f(x ${h>0?'+':'-'} ${Math.abs(h)})$ moves the graph ${Math.abs(h)} unit${Math.abs(h)>1?'s':''} ${h>0?'left':'right'} (the opposite of the sign inside).`,`$${k>0?'+':'-'} ${Math.abs(k)}$ outside moves it ${Math.abs(k)} unit${Math.abs(k)>1?'s':''} ${k>0?'up':'down'}.`]
  }
  if(!distinct(list))continue
  const {choices,answer}=place(r,list)
  return {prompt:`The graph of $y = f(x)$, made of four line segments and a semicircle, is shown for $-3 \\le x \\le 3$. Which graph shows $${eq}$?`,graph:g(base),choices,answer,rule:'transformations',
   hints:['Follow one point you can read exactly, such as an endpoint or the top or bottom of the semicircle.',reflect?'Reflect over the x-axis first (change the sign of each y-value), then move up or down.':'Inside the parentheses works opposite: $+$ moves left, $-$ moves right. Outside works as written.'],
   solution:[...steps,'Pick the graph where every labeled point moved that way.']}
 }
}

/* ---------- 8. End behavior of a rational function, with the reason ---------- */
function q8(r:Rng):Gen{
 for(;;){
  const kind=pick(r,['equal','equal','lower','higher'] as const),a=nonzero(r,-9,9),b=pick(r,[2,3,4,5,7]),n=int(r,2,4)
  const m=kind==='equal'?n:kind==='lower'?n+1:n-1
  const toNeg=kind==='equal'&&r()<0.4
  if(a===b||Math.abs(a)<=1&&kind!=='lower'||a%b===0&&kind==='equal'&&Math.abs(a/b)===1)continue
  const num=[a,...Array(n).fill(0)],den=[b,...Array(m).fill(0)]
  num[1]=nonzero(r,-6,6);num[n]=nonzero(r,-9,9);den[m]=nonzero(r,-9,9);if(m>=2)den[m-1]=nonzero(r,-6,6)
  if(kind==='equal'&&n===3&&a===6&&b===2)continue
  const ratio=fracTex(a,b),dir=toNeg?'-\\infty':'\\infty'
  const inf=kind==='higher'?(a/b>0?'\\infty':'-\\infty'):''
  const lim=(v:string)=>`As $x \\to ${dir}$, $r(x) \\to ${v}$`
  const reasons={
   equal:`${lim(ratio)}, because the degrees are equal and the ratio of the leading coefficients is $${ratio}$.`,
   zeroEq:`${lim('0')}, because the degree of the numerator equals the degree of the denominator.`,
   lead:`${lim(String(a))}, because the leading term of the numerator is $${polyTex([a,...Array(n).fill(0)])}$.`,
   bigger:`${lim(a>b?'\\infty':'-\\infty')}, because the leading coefficient of the ${a>b?'numerator is greater than':'denominator is greater than'} that of the ${a>b?'denominator':'numerator'}.`,
   lower:`${lim('0')}, because the degree of the denominator is greater than the degree of the numerator.`,
   lowerWrong:`${lim(ratio)}, because $${ratio}$ is the ratio of the leading coefficients.`,
   higher:`${lim(inf)}, because the degree of the numerator is greater than the degree of the denominator.`,
   higherWrong:`${lim(ratio)}, because $${ratio}$ is the ratio of the leading coefficients.`,
   higherOpp:`${lim(inf==='\\infty'?'-\\infty':'\\infty')}, because the degree of the numerator is greater than the degree of the denominator.`,
   higherZero:`${lim('0')}, because the degree of the numerator is greater than the degree of the denominator.`,
  }
  const set=kind==='equal'?[reasons.equal,reasons.zeroEq,reasons.lead,reasons.bigger]:kind==='lower'?[reasons.lower,reasons.lowerWrong,reasons.lead,reasons.bigger]:[reasons.higher,reasons.higherWrong,reasons.higherOpp,reasons.higherZero]
  const list=set.map(text=>({text}))
  if(!distinct(list))continue
  const {choices,answer}=place(r,list)
  return {prompt:`The rational function $r$ is given by $r(x) = \\dfrac{${polyTex(num)}}{${polyTex(den)}}$. Which of the following statements is true?`,choices,answer,rule:'rational',
   hints:['Compare the degree of the numerator with the degree of the denominator.',kind==='equal'?'Equal degrees: the horizontal asymptote is the ratio of the leading coefficients.':kind==='lower'?'A bigger denominator degree makes the fraction shrink toward 0.':'A bigger numerator degree makes the fraction grow without bound. Check the sign of the leading terms.'],
   solution:[`Degree of numerator: ${n}. Degree of denominator: ${m}.`,kind==='equal'?`Equal degrees, so $r(x) \\to \\frac{${a}}{${b}} = ${ratio}$ as $x \\to \\pm\\infty$.`:kind==='lower'?'The denominator grows faster, so $r(x) \\to 0$.':`The numerator grows faster; $\\frac{${a}x^{${n}}}{${b}x^{${m}}} = ${ratio}x$, so $r(x) \\to ${inf}$.`,`Answer: ${set[0]}`]}
 }
}

/* ---------- 9. Limit of a rational function at a hole, an asymptote or a zero ---------- */
function q9(r:Rng):Gen{
 for(;;){
  const a=nonzero(r,-5,5),b=nonzero(r,-6,6),c=nonzero(r,-6,6),target=pick(r,['hole','hole','hole','asymptote','zero'] as const)
  if(new Set([a,b,c]).size<3||a-b===0||Math.abs(a-b)===Math.abs(a-c))continue
  const num=desc(fromRoots([a,b])),den=desc(fromRoots([a,c]))
  if(num.join()==='1,0,-4'&&den.join()==='1,1,-6')continue
  const x0=target==='hole'?a:target==='asymptote'?c:b
  const value=fracTex(a-b,a-c),recip=fracTex(a-c,a-b),plain=fracTex(num[2],den[2])
  const opts={hole:`$r(x)$ approaches $${value}$.`,zero:'$r(x)$ approaches $0$.',inf:'$r(x)$ increases or decreases without bound.',recip:`$r(x)$ approaches $${recip}$.`,plain:`$r(x)$ approaches $${plain}$.`}
  const correct=target==='hole'?opts.hole:target==='asymptote'?opts.inf:opts.zero
  const pool=[opts.hole,opts.zero,opts.inf,opts.recip,opts.plain].filter(t=>t!==correct)
  const list=[correct,...shuffle(r,pool).slice(0,3)].map(text=>({text}))
  if(!distinct(list))continue
  const {choices,answer}=place(r,list)
  const simp=`\\frac{${factorBare(b)}}{${factorBare(c)}}`
  return {prompt:`The function $r$ is given by $r(x) = \\dfrac{${polyTex(num)}}{${polyTex(den)}}$. As $x$ approaches $${x0}$, which of the following describes the behavior of $r(x)$?`,choices,answer,rule:'rational',
   hints:['Factor the numerator and the denominator first.',`$r(x) = \\frac{${factor(a)}${factor(b)}}{${factor(a)}${factor(c)}}$. Is $x = ${x0}$ a canceled factor, a zero of the denominator only, or a zero of the numerator only?`],
   solution:[`$r(x) = \\frac{${factor(a)}${factor(b)}}{${factor(a)}${factor(c)}} = ${simp}$ for $x \\ne ${a}$.`,
    target==='hole'?`$x = ${a}$ cancels (a hole). Substitute into the simplified form: $\\frac{${a} - (${b})}{${a} - (${c})} = ${value}$.`:target==='asymptote'?`$x = ${c}$ makes only the denominator zero, so there is a vertical asymptote: $r(x)$ grows without bound.`:`$x = ${b}$ makes only the numerator zero, so $r(x) \\to 0$.`,`Answer: ${correct}`]}
 }
}

/* ---------- 10. Linear or quadratic from a table (claim and reason) ---------- */
function q10(r:Rng):Gen{
 for(;;){
  const quad=r()<0.6,step=pick(r,[1,1,2]),x0=pick(r,[0,0,1,2]),start=int(r,10,60),d1=int(r,6,30)*pick(r,[1,1,-1]),d2=quad?nonzero(r,-8,8):0
  const xs=[0,1,2,3,4].map(i=>x0+i*step),ys=[start];for(let i=1;i<5;i++)ys.push(ys[i-1]+d1+d2*(i-1))
  if(ys.some(v=>v<=0)||ys.join()==='53,78,97,110,117')continue
  const diffs=ys.slice(1).map((v,i)=>v-ys[i]),second=diffs.slice(1).map((v,i)=>v-diffs[i])
  const linA='$g$ is best modeled by a linear function, because its rates of change over consecutive equal-length input intervals are constant.'
  const linB='$g$ is best modeled by a linear function, because the rates of change over consecutive equal-length input intervals change by a constant amount.'
  const quadA='$g$ is best modeled by a quadratic function, because its rates of change over consecutive equal-length input intervals are constant.'
  const quadB='$g$ is best modeled by a quadratic function, because the rates of change over consecutive equal-length input intervals change by a constant amount.'
  return {prompt:'The table shows values of a function $g$ at selected values of $x$. Which claim and explanation best fit these data?',table:{rowLabels:['$x$','$g(x)$'],columns:[xs.map(String),ys.map(String)]},...fixed([linA,linB,quadA,quadB].map(text=>({text})),quad?3:0),rule:'rates',
   hints:['Find the change in $g(x)$ between each pair of neighboring columns. The inputs are equally spaced, so these show the rates of change.','Are those changes the same (linear)? If not, do the changes themselves change by the same amount each time (quadratic)?'],
   solution:[`Changes in $g(x)$: $${diffs.join(',\\ ')}$.`,quad?`They are not constant, but they change by $${second[0]}$ each time: the rate of change changes at a constant rate, so $g$ is quadratic.`:'They are all the same: the rate of change is constant, so $g$ is linear.',`Answer: ${quad?quadB:linA}`]}
 }
}

/* ---------- 11. Rational function inequality with a sign chart ---------- */
function q11(r:Rng):Gen{
 for(;;){
  const pts=shuffle(r,[-5,-4,-3,-2,-1,0,1,2,3,4,5]).slice(0,3),[a,b]=[pts[0],pts[1]].sort((x,y)=>x-y),c=pts[2],sq=r()<0.6,rel=pick(r,['<','>'] as const)
  if(sq&&a===-1&&b===3&&c===2)continue
  const num=(x:number)=>(x-a)*(x-b),f=(x:number)=>x===c?null:num(x)/(sq?(x-c)**2:(x-c))
  const correct=solveSet([a,b,c],f,rel),opp=solveSet([a,b,c],f,rel==='<'?'>':'<')
  const forgot=sq?solveSet([a,b],num,rel):solveSet([a,b,c],x=>x===c?null:num(x),rel)
  const neg=solveSet([-a,-b,-c],x=>x===-c?null:(x+a)*(x+b)/(sq?(x+c)**2:(x+c)),rel)
  const list=[correct,forgot,opp,neg].map(s=>({text:`$${intervalsTex(s)}$`}))
  if(!distinct(list)||!correct.length)continue
  const {choices,answer}=place(r,list)
  const den=sq?`${factor(c)}^2`:factorBare(c)
  return {prompt:`The function $r$ is given by $r(x) = \\dfrac{${factor(a)}${factor(b)}}{${den}}$. What are all intervals on which $r(x) ${rel} 0$?`,choices,answer,rule:'rational',
   hints:[`Mark the zeros of the numerator ($${a}$ and $${b}$) and where $r$ is not defined ($${c}$) on a number line.`,sq?`$${factor(c)}^2$ is never negative, so it does not change the sign, but $x = ${c}$ is still excluded.`:`Each of the three factors changes sign at its zero. Test one value in each interval.`],
   solution:[`Critical values: $${[a,b,c].sort((x,y)=>x-y).join(',\\ ')}$ ($x = ${c}$ is not in the domain).`,`Test a value in each interval and keep the intervals where $r(x) ${rel} 0$ (strict, so no endpoints).`,`Answer: ${list[0].text}`]}
 }
}

/* ---------- 12. Additive vs multiplicative transformations (with reasons) ---------- */
function q12(r:Rng):Gen{
 for(;;){
  const A=pick(r,[1,2,3,4,-2]),B=nonzero(r,-5,5),C=nonzero(r,-6,6),k=pick(r,[2,3,4]),ask=pick(r,['vdil','hdil','vtr','htrL','htrR'] as const)
  if(A===3&&B===2&&C===1&&ask==='vdil'&&k===2)continue
  const f=polyTex([A,B,C]),names=shuffle(r,['g','h','m','q'])
  const sh=ask==='htrR'?-k:k
  const multIn={text:`$${names[0]}(x) = ${polyTex([A*k*k,B*k,C])}$, because this is a multiplicative transformation of $f$ that results from multiplying each input value $x$ by ${k}.`}
  const multOut={text:`$${names[1]}(x) = ${polyTex([A*k,B*k,C*k])}$, because this is a multiplicative transformation of $f$ that results from multiplying $f(x)$ by ${k}.`}
  const inner=sh>0?`x + ${sh}`:`x - ${-sh}`
  const addIn={text:`$${names[2]}(x) = ${A===1?'':A===-1?'-':A}(${inner})^2 ${B<0?'-':'+'} ${Math.abs(B)===1?'':Math.abs(B)}(${inner}) ${C<0?'-':'+'} ${Math.abs(C)}$, because this is an additive transformation of $f$ that results from ${sh>0?`adding ${sh} to`:`subtracting ${-sh} from`} each input value $x$.`}
  const addOut={text:`$${names[3]}(x) = ${polyTex([A,B,C+k])}$, because this is an additive transformation of $f$ that results from adding ${k} to $f(x)$.`}
  const all=[multIn,multOut,addIn,addOut]
  const answer={vdil:1,hdil:0,vtr:3,htrL:2,htrR:2}[ask]
  const what={vdil:`a vertical dilation of the graph of $f$ by a factor of ${k}`,hdil:`a horizontal dilation of the graph of $f$ by a factor of $\\frac{1}{${k}}$`,vtr:`a vertical translation of the graph of $f$ by ${k} units`,htrL:`a horizontal translation of the graph of $f$ by $-${k}$ units`,htrR:`a horizontal translation of the graph of $f$ by ${k} units`}[ask]
  return {prompt:`The function $f$ is given by $f(x) = ${f}$. The graph of which function is the image of the graph of $f$ after ${what}?`,...fixed(all,answer),rule:'transformations',
   hints:['Vertical changes act on the **output** $f(x)$; horizontal changes act on the **input** $x$.','Dilations multiply; translations add. A horizontal translation by $h$ replaces $x$ with $x - h$. A horizontal dilation by a factor of $\\frac{1}{k}$ replaces $x$ with $kx$.'],
   solution:[{vdil:`Vertical dilation by ${k}: multiply every output by ${k}: $${k}f(x)$.`,hdil:`Horizontal dilation by $\\frac{1}{${k}}$: multiply every input by ${k}: $f(${k}x)$.`,vtr:`Vertical translation by ${k}: add ${k} to every output: $f(x) + ${k}$.`,htrL:`Horizontal translation by $-${k}$: replace $x$ with $x + ${k}$.`,htrR:`Horizontal translation by ${k}: replace $x$ with $x - ${k}$.`}[ask],`Answer: ${all[answer].text}`]}
 }
}

/* ---------- 13. Sequence of transformations ---------- */
function q13(r:Rng):Gen{
 for(;;){
  const horizontal=r()<0.6
  if(horizontal){
   const b=pick(r,[2,3,4]),h=nonzero(r,-5,5)
   if(b===2&&h===4)continue
   const inner=`${b}(x ${h>0?'-':'+'} ${Math.abs(h)})`
   const opt=(fac:string,t:number)=>({text:`A horizontal dilation of the graph of $f$ by a factor of $${fac}$, followed by a horizontal translation of the graph by $${t}$ units`})
   const list=[opt(`\\frac{1}{${b}}`,h),opt(`\\frac{1}{${b}}`,-h),opt(String(b),h),opt(String(b),b*h)]
   const {choices,answer}=place(r,list)
   return {prompt:`The functions $f$ and $g$ are defined for all real numbers such that $g(x) = f(${inner})$. Which sequence of transformations maps the graph of $f$ to the graph of $g$ in the same xy-plane?`,choices,answer,rule:'transformations',
    hints:[`Multiplying the input by ${b} squeezes the graph horizontally: the dilation factor is $\\frac{1}{${b}}$, not ${b}.`,`After the dilation, $x ${h>0?'-':'+'} ${Math.abs(h)}$ moves the graph ${Math.abs(h)} units ${h>0?'right':'left'} (a translation by $${h}$).`],
    solution:[`$g(x) = f(${b}(x ${h>0?'-':'+'} ${Math.abs(h)}))$: first replace $x$ with $${b}x$ (horizontal dilation by $\\frac{1}{${b}}$), then replace $x$ with $x ${h>0?'-':'+'} ${Math.abs(h)}$ (translation by $${h}$).`,`Answer: ${list[0].text}.`]}
  }
  const a=pick(r,[2,3,4,5]),k=nonzero(r,-6,6)
  const dt=(f:string,t:number)=>({text:`A vertical dilation of the graph of $f$ by a factor of $${f}$, followed by a vertical translation of the graph by $${t}$ units`})
  const list=[dt(String(a),k),{text:`A vertical translation of the graph of $f$ by $${k}$ units, followed by a vertical dilation of the graph by a factor of $${a}$`},dt(`\\frac{1}{${a}}`,k),dt(String(a),-k)]
  const {choices,answer}=place(r,list)
  return {prompt:`The functions $f$ and $g$ are defined for all real numbers such that $g(x) = ${a}f(x) ${k>0?'+':'-'} ${Math.abs(k)}$. Which sequence of transformations maps the graph of $f$ to the graph of $g$?`,choices,answer,rule:'transformations',
   hints:['Order of operations on the output: first multiply $f(x)$ by '+a+', then add '+k+'.',`Translating first by ${k} and then dilating by ${a} would also multiply the ${k} by ${a}.`],
   solution:[`Multiply the outputs by ${a} (vertical dilation by ${a}), then add $${k}$ (vertical translation by $${k}$).`,`Answer: ${list[0].text}.`]}
 }
}

/* ---------- 14. Holes vs vertical asymptotes from multiplicities ---------- */
function q14(r:Rng):Gen{
 for(;;){
  const p=nonzero(r,-8,8),q=nonzero(r,-8,8),rel=pick(r,['equal','greater','less'] as const)
  if(p===q||p===1&&q===7)continue
  const relText={equal:'are equal',greater:'is greater in the numerator than in the denominator',less:'is less in the numerator than in the denominator'}[rel]
  const pHole=rel!=='less'
  const S=(holeP:boolean,holeQ:boolean)=>holeP&&holeQ?`The graph of $f$ has holes at both $x = ${p}$ and $x = ${q}$.`:!holeP&&!holeQ?`The graph of $f$ has vertical asymptotes at both $x = ${p}$ and $x = ${q}$.`:holeP?`The graph of $f$ has a hole at $x = ${p}$ and a vertical asymptote at $x = ${q}$.`:`The graph of $f$ has a vertical asymptote at $x = ${p}$ and a hole at $x = ${q}$.`
  const list=[S(true,true),S(false,true),S(true,false),S(false,false)].map(text=>({text}))
  const answer=pHole?2:3
  return {prompt:`Let $f$ be a rational function graphed in the xy-plane. The polynomial in the numerator of $f$ has a zero at $x = ${p}$ but not at $x = ${q}$. The polynomial in the denominator has zeros at both $x = ${p}$ and $x = ${q}$. The multiplicity of the zero at $x = ${p}$ ${relText}. Which of the following statements is true?`,...fixed(list,answer),rule:'rational',
   hints:[`At $x = ${q}$ only the denominator is zero. What does that make?`,`At $x = ${p}$ both are zero. If the numerator's multiplicity is at least the denominator's, the factor cancels completely: a hole. If it is smaller, a factor stays in the denominator: a vertical asymptote.`],
   solution:[`$x = ${q}$: zero of the denominator only, so a vertical asymptote.`,`$x = ${p}$: numerator multiplicity ${rel==='equal'?'equals':rel==='greater'?'is greater than':'is less than'} the denominator's, so ${pHole?'the factor cancels completely: a hole':'a factor remains in the denominator: a vertical asymptote'}.`,`Answer: ${list[answer].text}`]}
 }
}

/* ---------- 15. Intermediate Value Theorem: least number of zeros from a table ---------- */
function q15(r:Rng):Gen{
 for(;;){
  const cols=pick(r,[5,5,6]),x0=pick(r,[-3,-2,-1,0]),xs=Array.from({length:cols},(_,i)=>x0+i)
  const ys=xs.map(()=>nonzero(r,-9,9));if(r()<0.25)ys[int(r,1,cols-2)]=0
  if(ys.join()==='5,-1,-3,2,4')continue
  const zeros=ys.filter(v=>v===0).length,changes=ys.slice(1).filter((v,i)=>v!==0&&ys[i]!==0&&Math.sign(v)!==Math.sign(ys[i])).length,least=zeros+changes
  const opts=least<=3?[0,1,2,3]:[least-3,least-2,least-1,least]
  const lo=xs[0],hi=xs[cols-1],fn=pick(r,['p','g','h'])
  return {prompt:`The table gives values of a polynomial function $${fn}$ at selected values of $x$. What is the least number of real zeros that $${fn}$ must have on the interval $${lo} \\le x \\le ${hi}$?`,table:{rowLabels:['$x$',`$${fn}(x)$`],columns:[xs.map(String),ys.map(String)]},...fixed(opts.map(n=>({text:`$${n}$`})),opts.indexOf(least)),rule:'zeros',
   hints:['A polynomial is continuous. By the Intermediate Value Theorem, if the outputs change sign between two neighboring inputs, there is a zero between them.','Count the sign changes from one column to the next. An output of exactly 0 is a zero itself.'],
   solution:[`Signs: ${ys.map(v=>v>0?'+':v<0?'−':'0').join(', ')}.`,`${changes} sign change${changes===1?'':'s'} between neighboring columns${zeros?` and ${zeros} output equal to 0`:''}.`,`So $${fn}$ must have at least ${least} real zero${least===1?'':'s'} on the interval.`]}
 }
}

/* ---------- 16. Average rate of change of a quadratic model ---------- */
function q16(r:Rng):Gen{
 for(;;){
  const ctx=pick(r,['ball','rocket','diver','revenue'] as const),typed=r()<0.35
  const t1=int(r,0,3),len=pick(r,[1,2,2,3]),t2=t1+len
  let a=-16,v=0,h0=0,fn='h',unit='feet per second',vars='t',story=''
  if(ctx==='revenue'){a=-pick(r,[2,3,4,5]);v=pick(r,[40,48,60,72]);h0=pick(r,[100,150,200]);fn='R';unit='hundreds of dollars per dollar';story=`A store's weekly revenue, in hundreds of dollars, when an item is priced at $x$ dollars is modeled by $R(x) = ${polyTex([a,v,h0])}$.`;vars='x'}
  else{v=pick(r,[32,40,48,56,64,80]);h0=pick(r,[0,3,5,6,10]);if(ctx==='diver'){v=pick(r,[8,16,24]);h0=pick(r,[10,16,30])}
   story=ctx==='ball'?`A ball is thrown straight up. Its height, in feet, $t$ seconds after it is thrown is given by $h(t) = ${polyTex([a,v,h0],'t')}$.`:ctx==='rocket'?`A model rocket is launched. Its height, in feet, $t$ seconds after launch is given by $h(t) = ${polyTex([a,v,h0],'t')}$.`:`A diver jumps from a platform. The diver's height above the water, in feet, $t$ seconds after she jumps is given by $h(t) = ${polyTex([a,v,h0],'t')}$.`}
  if(ctx==='revenue'&&t1===0)continue
  const F=(x:number)=>a*x*x+v*x+h0,s1=ctx==='revenue'?t1*4+2:t1,s2=ctx==='revenue'?s1+len*2:t2
  if(F(s1)<0||F(s2)<0)continue
  const rate=(F(s2)-F(s1))/(s2-s1),raw=F(s2)-F(s1)
  if(!Number.isInteger(rate)||a===-16&&v===48&&h0===4&&s1===1&&s2===3)continue
  const list=[rate,-rate,raw===rate?(F(s2)+F(s1))/2:raw,F(s2)/s2].map(n=>Math.round(n*100)/100)
  if(new Set(list).size<4)continue
  const prompt=`${story} What is the average rate of change of $${fn}$ over the interval $${s1} \\le ${vars} \\le ${s2}$?`
  const sol=[`$${fn}(${s1}) = ${F(s1)}$ and $${fn}(${s2}) = ${F(s2)}$.`,`Average rate of change $= \\frac{${fn}(${s2}) - ${fn}(${s1})}{${s2} - ${s1}} = \\frac{${F(s2)} - ${par(F(s1))}}{${s2-s1}} = ${rate}$ ${unit}.`]
  const hints=[`Find $${fn}(${s1})$ and $${fn}(${s2})$.`,'Average rate of change = (change in output) ÷ (change in input). Keep the same order on top and bottom.']
  if(typed)return {prompt,choices:[],answer:0,typed:{value:rate,label:'\\text{average rate of change}',unit},rule:'rates',hints,solution:sol}
  const {choices,answer}=place(r,list.map(n=>({text:`$${n}$ ${unit}`})))
  return {prompt,choices,answer,rule:'rates',hints,solution:sol}
 }
}

/* ---------- 17. Complex zeros, conjugates and x-intercepts ---------- */
function q17(r:Rng):Gen{
 const deg=pick(r,[3,4]),re=(r()<0.5?-1:1)*(int(r,100,900)/1000),im=int(r,200,1500)/1000,xr=(r()<0.5?-1:1)*(int(r,1000,19000)/1000)
 const z=`${re.toFixed(3)} ${'+'} ${im.toFixed(3)}i`,zbar=`${re.toFixed(3)} - ${im.toFixed(3)}i`,neg=`${(-re).toFixed(3)} - ${im.toFixed(3)}i`
 const form=deg===3?`ax^3 + bx + ${int(r,2,20)}`:`ax^4 + bx^2 ${r()<0.5?'+':'-'} cx + ${int(r,2,20)}`
 const consts=deg===3?'$a$ and $b$ are':'$a$, $b$ and $c$ are'
 const real=deg===3?1:2
 const trueSet=[`$${zbar}$ is a zero of $k$.`,`The graph of $k$ has exactly ${real===1?'one x-intercept':'two x-intercepts'}.`]
 const falseSet=[`The graph of $k$ has ${deg===3?'three':'three'} x-intercepts.`,`The equation $k(x) = 0$ has ${deg===3?'three':'four'} real solutions.`,`The graph of $k$ is tangent to the x-axis at $x = ${xr.toFixed(3)}$.`,`$${neg}$ is a zero of $k$.`,...(deg===4?['The graph of $k$ has exactly one x-intercept.']:['The graph of $k$ has exactly two x-intercepts.'])]
 const correct=pick(r,trueSet),list=[correct,...shuffle(r,falseSet).slice(0,3)].map(text=>({text}))
 const {choices,answer}=place(r,list)
 return {prompt:`The polynomial function $k$ is given by $k(x) = ${form}$, where ${consts} nonzero real constants. Each zero of $k$ has multiplicity 1. In the xy-plane, $(${xr.toFixed(3)}, 0)$ is an x-intercept of the graph of $k$, and $${z}$ is a zero of $k$. Which of the following statements must be true?`,choices,answer,rule:'zeros',
  hints:['A polynomial with real coefficients has non-real zeros in conjugate pairs: if $a + bi$ is a zero, so is $a - bi$.',`$k$ has degree ${deg}, so it has ${deg} zeros in all. Take away the non-real pair. How many real zeros (x-intercepts) are left?`],
  solution:[`The conjugate $${zbar}$ is also a zero (real coefficients).`,`Degree ${deg}: ${deg} zeros, 2 of them non-real, so ${real} real zero${real>1?'s':''}, all with multiplicity 1: exactly ${real===1?'one x-intercept':'two x-intercepts'}, and the graph crosses (is not tangent to) the x-axis.`,`Answer: ${correct}`]}
}

/* ---------- 18. (calculator section) Graph a situation with piecewise constant rates ---------- */
function q18(r:Rng):Gen{
 for(;;){
  const fill=r()<0.4,t1=pick(r,[1,2,3]),t2=pick(r,[1,2]),T=int(r,5,8),fast=T-t1-t2
  if(fast<1||!fill&&t1===2&&t2===2&&T===6)continue
  const V=8,slow=pick(r,[1.5,2,2.5])
  if(slow/t1>=(V-slow)/fast)continue
  const shape=(a:number,b:number,c:number,drop:number):Pt[]=>{const pts:Pt[]=[[0,V],[a,V-drop],[b,V-drop],[c,0]];return fill?pts.map(([x,y])=>[x,V-y] as Pt):pts}
  const ctx=fill?{y:'Volume (gallons)',what:'A pump fills an empty water tank.',slowWhy:`During the first ${t1} hour${t1>1?'s':''}, the pump works more slowly than usual because a hose is kinked.`,stop:`Then the pump is turned off for ${t2} hour${t2>1?'s':''} while the hose is replaced.`,end:`After that, the pump works at its usual rate until the tank is full.`,total:`Filling the tank takes ${T} hours in all.`}
   :pick(r,[{y:'Volume (gallons)',what:'A pump drains a hot tub that is full of water. When the pump runs, the volume of water decreases at a constant rate.',slowWhy:`During the first ${t1} hour${t1>1?'s':''}, the pump runs more slowly than usual because its filter is clogged.`,stop:`Then the pump is shut off for ${t2} hour${t2>1?'s':''} while the filter is cleaned.`,end:'After that, the pump runs at its usual rate until the hot tub is empty.',total:`Emptying the hot tub takes ${T} hours in all.`},
    {y:'Charge (percent)',what:'A tablet starts the morning fully charged. While it is used, its charge decreases at a constant rate.',slowWhy:`For the first ${t1} hour${t1>1?'s':''}, it is used lightly, so the charge drops slowly.`,stop:`Then it sits switched off for ${t2} hour${t2>1?'s':''}.`,end:'After that, it streams video, so the charge drops faster at a constant rate until it is empty.',total:`From full to empty takes ${T} hours in all.`}])
  const g=(pts:Pt[]):GraphSpec=>({kind:'context',xMax:10,pts,xLabel:'Time (hours)',yLabel:ctx.y})
  const longer=Math.min(10,T+3)
  const pool=[shape(t1,t1+t2,longer,slow),shape(t1,t1+t2,T,V-1.5),shape(t1+1,t1+1+t2,T,slow),shape(t1,t1,T,slow)].filter(p=>p[3][0]>p[2][0]&&p[2][0]<=p[3][0]-0.5)
  const list=[g(shape(t1,t1+t2,T,slow)),...shuffle(r,pool.map(g)).slice(0,3)].map(graph=>({graph}))
  if(list.length<4||!distinct(list))continue
  const {choices,answer}=place(r,list)
  return {prompt:`${ctx.what} ${ctx.slowWhy} ${ctx.stop} ${ctx.end} ${ctx.total} Which graph could show this situation, with time in hours as the independent variable?`,choices,answer,rule:'rates',
   desmosHints:['You do not need to graph a function here. Use the slopes: on each graph, find how much the output changes per hour in each piece.','The slow part should have a smaller slope (less steep) than the last part, the flat part should last exactly the stop time, and the graph should reach the end at the total time.'],
   hints:['Constant rate means each piece is a straight line segment. A stop means a horizontal segment.',`Check three things: the first segment lasts ${t1} hour${t1>1?'s':''} and is less steep than the last one; the flat part lasts ${t2} hour${t2>1?'s':''}; the graph ends at ${T} hours.`],
   solution:[`From $0$ to ${t1}: a gentle ${fill?'increase':'decrease'} (slow rate).`,`From ${t1} to ${t1+t2}: horizontal (stopped).`,`From ${t1+t2} to ${T}: a steeper ${fill?'increase':'decrease'} to ${fill?'full':'empty'} at ${T} hours.`]}
 }
}

/* ---------- 19. (calculator) Vertical asymptotes or zeros with irrational values ---------- */
function q19(r:Rng):Gen{
 for(;;){
  const a=pick(r,[1,2,3]),b=nonzero(r,-6,6),c=nonzero(r,-8,8),d=nonzero(r,-6,6),e=nonzero(r,-8,8),ask=r()<0.7?'asymptotes':'zeros'
  const Dn=b*b-4*a*c,Dd=d*d-4*e
  if(Dn<=0||Dd<=0||Number.isInteger(Math.sqrt(Dn))||Number.isInteger(Math.sqrt(Dd))||d===-2&&e===-4)continue
  const den=[(-d-Math.sqrt(Dd))/2,(-d+Math.sqrt(Dd))/2],num=[(-b-Math.sqrt(Dn))/(2*a),(-b+Math.sqrt(Dn))/(2*a)].sort((x,y)=>x-y)
  if(num.some(x=>den.some(y=>Math.abs(x-y)<0.01)))continue
  const xs=(v:number[])=>`$x = ${r3(v[0])}$ and $x = ${r3(v[1])}$`
  const negD=den.map(x=>-x).sort((x,y)=>x-y),negN=num.map(x=>-x).sort((x,y)=>x-y)
  const correct=ask==='asymptotes'?xs(den):xs(num),list=[correct,ask==='asymptotes'?xs(num):xs(den),ask==='asymptotes'?xs(negD):xs(negN),`$y = ${a}$`].map(text=>({text}))
  if(!distinct(list))continue
  const {choices,answer}=place(r,list)
  const nt=polyTex([a,b,c]),dt=polyTex([1,d,e])
  return {prompt:`The rational function $r$ is given by $r(x) = \\dfrac{${nt}}{${dt}}$. Which of the following gives ${ask==='asymptotes'?'the equations of all vertical asymptotes of the graph of $r$':'all zeros of $r$'}?`,choices,answer,rule:'calculator',desmos:[`r(x)=\\frac{${nt}}{${dt}}`],
   desmosHints:[ask==='asymptotes'?`Vertical asymptotes come from the denominator. Type $y = ${dt}$ into Desmos.`:`Zeros come from the numerator. Type $y = ${nt}$ into Desmos.`,'Tap the gray points where that graph crosses the x-axis and read the x-values to three decimal places.',`Check with "Put this problem in Desmos": ${ask==='asymptotes'?'the graph of $r$ shoots up or down at those x-values.':'the graph of $r$ crosses the x-axis at those x-values.'}`],
   hints:[ask==='asymptotes'?'A vertical asymptote is where the denominator is 0 (and the numerator is not).':'A zero of $r$ is where the numerator is 0 (and the denominator is not).',ask==='asymptotes'?`Solve $${dt} = 0$ with the quadratic formula or a calculator.`:`Solve $${nt} = 0$ with the quadratic formula or a calculator.`],
   solution:[ask==='asymptotes'?`$${dt} = 0$ when $x = \\frac{${-d} \\pm \\sqrt{${Dd}}}{2}$, so $x \\approx ${r3(den[0])}$ and $x \\approx ${r3(den[1])}$.`:`$${nt} = 0$ when $x = \\frac{${-b} \\pm \\sqrt{${Dn}}}{${2*a}}$, so $x \\approx ${r3(num[0])}$ and $x \\approx ${r3(num[1])}$.`,ask==='asymptotes'?'The numerator is not zero there, so these are vertical asymptotes. ($y = '+a+'$ is the horizontal asymptote, not a vertical one.)':'The denominator is not zero there, so these are zeros of $r$.',`Answer: ${correct}`]}
 }
}

/* ---------- 20. (calculator) When a cubic model changes from increasing to decreasing ---------- */
function q20(r:Rng):Gen{
 for(;;){
  const T=pick(r,[12,16,20,24]),t1=int(r,1500,Math.round(T*400))/1000,t2=t1+int(r,3000,Math.max(3000,Math.round((T-1-t1)*1000)))/1000,A=int(r,8,60)/1000,ask=r()<0.6?'max':'min'
  if(t2>T-1||t2-t1<2.5)continue
  const a=Math.round(A*1000)/1000,b=Math.round(-1.5*a*(t1+t2)*1000)/1000,c=Math.round(3*a*t1*t2*1000)/1000
  const disc=4*b*b-12*a*c;if(disc<=0)continue
  const e1=(-2*b-Math.sqrt(disc))/(6*a),e2=(-2*b+Math.sqrt(disc))/(6*a),infl=-b/(3*a)
  const F=(t:number)=>a*t**3+b*t**2+c*t,d=Math.round((Math.max(2,-Math.min(F(0),F(e2),F(T))+int(r,2,9)))*1000)/1000
  if(e1<=0.5||e2>=T-0.5)continue
  const ctx=pick(r,[{what:'cars entering a parking garage',unit:'cars per hour',start:'the garage opened'},{what:'customers entering a store',unit:'customers per hour',start:'the store opened'},{what:'water flowing into a reservoir',unit:'thousand gallons per hour',start:'midnight'}])
  const target=ask==='max'?e1:e2,list=[target,ask==='max'?e2:e1,infl,T].map(v=>({text:`$t = ${Number.isInteger(v)?v:r3(v)}$`}))
  if(!distinct(list))continue
  const {choices,answer}=place(r,list)
  const model=`${a}t^3 ${b<0?'-':'+'} ${Math.abs(b)}t^2 + ${c}t + ${d}`
  return {prompt:`The rate of ${ctx.what} on a particular day is modeled by the function $R$, where $R(t) = ${model}$ for $0 \\le t \\le ${T}$. $R(t)$ is measured in ${ctx.unit}, and $t$ is measured in hours since ${ctx.start}. Based on the model, at what value of $t$ does the rate change from ${ask==='max'?'increasing to decreasing':'decreasing to increasing'}?`,choices,answer,rule:'calculator',
   desmos:[`R(x)=${a}x^{3}${b<0?'-':'+'}${Math.abs(b)}x^{2}+${c}x+${d}\\left\\{0\\le x\\le ${T}\\right\\}`],
   desmosHints:['Use "Put this problem in Desmos" (Desmos uses $x$ for $t$). Zoom out so you can see the whole graph from 0 to '+T+'.',`Tap the turning points. Increasing to decreasing is a **relative maximum** (top of a hill); decreasing to increasing is a **relative minimum** (bottom of a valley).`,'Read the x-value of that point to three decimal places.'],
   hints:[`Where a function changes from ${ask==='max'?'increasing to decreasing':'decreasing to increasing'}, it has a relative ${ask==='max'?'maximum':'minimum'}.`,'This needs a graphing calculator: graph $R$ and find that turning point.'],
   solution:[`The graph of $R$ rises to a relative maximum at $t \\approx ${r3(e1)}$, falls to a relative minimum at $t \\approx ${r3(e2)}$, then rises.`,`The change from ${ask==='max'?'increasing to decreasing':'decreasing to increasing'} happens at the relative ${ask==='max'?'maximum':'minimum'}: $t \\approx ${r3(target)}$.`,`$t \\approx ${r3(infl)}$ is the point of inflection, where the rate of change of $R$ is greatest or least, not where $R$ turns.`]}
 }
}

const generators=[q1,q2,q3,q4,q5,q6,q7,q8,q9,q10,q11,q12,q13,q14,q15,q16,q17,q18,q19,q20]
/** Deterministic: the same seed, question number and version always give the same problem. */
export function reviewQuestion(n:number,seed:number,version:number):Question{
 const r=seededRng(((seed>>>0)^Math.imul(n,0x9E3779B1)^Math.imul(version+1,0x85EBCA6B))>>>0)
 return {...generators[n-1](r),n,id:`${n}-${version}`}
}

/** Accepts integers, decimals and fractions (e.g. -3/4). Decimals for non-terminating values are accepted to the hundredth. */
export function parseTyped(input:string):number|null{
 const s=input.replace(/[−–]/g,'-').replace(/\s+/g,'')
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
