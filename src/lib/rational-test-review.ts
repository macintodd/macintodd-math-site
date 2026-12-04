/** Rational Functions Test Review (Topics 1.7–1.11): one generator per multiple-choice test question, 1–17.
 *  Every problem is new (never the test's own numbers) but follows the same question type and answer-choice style.
 *  Rich strings: plain text with inline TeX between $…$. Self-contained so node tests can import it directly. */

export type Rng=()=>number
export type RationalSketch={k:number;c:number;a:number;hole?:number}
export type TestReviewQuestion={n:number;id:string;prompt:string;givens:string[];graph?:RationalSketch;after?:string;choices:string[];answer:number;hints:string[];solution:string[]}

export const questionCount=17
export const testReviewTitle='Rational Functions Test Review'
export const questionSkills:readonly string[]=[
 'Which functions have a horizontal asymptote',
 'Vertical asymptote or hole from repeated factors',
 'Choose an expression with a given horizontal asymptote',
 'One-sided limit at a vertical asymptote (graph)',
 'End behavior limit (graph)',
 'Limit at a hole (graph)',
 'Increasing or decreasing, and at what rate (graph)',
 'Find the zeros after comparing factors',
 'Match a graph to its expression',
 'Slant asymptote by division',
 'Solve a rational inequality: r(x) > 0',
 'Rational inequality with a repeated factor',
 'Count holes and vertical asymptotes',
 'Build an expression from a hole and a vertical asymptote',
 'Horizontal asymptote after expanding',
 'Zero, hole or vertical asymptote at one x-value',
 'Limit at a hole (algebra)',
]

export function seededRng(seed:number):Rng{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
const int=(r:Rng,lo:number,hi:number)=>lo+Math.floor(r()*(hi-lo+1))
const pick=<T,>(r:Rng,list:readonly T[]):T=>list[Math.floor(r()*list.length)]
function shuffle<T>(r:Rng,list:T[]):T[]{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const nonzero=(r:Rng,lo:number,hi:number)=>{let v=0;while(!v)v=int(r,lo,hi);return v}
function distinct(r:Rng,count:number,lo:number,hi:number,avoid:number[]=[]):number[]{const out:number[]=[];while(out.length<count){const v=int(r,lo,hi);if(v!==0&&!out.includes(v)&&!avoid.includes(v))out.push(v)}return out}
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):Math.abs(a)

/* ---------- TeX helpers ---------- */
export function fracTex(n:number,d:number){if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;n/=g;d/=g;if(d===1)return `${n}`;return `${n<0?'-':''}\\frac{${Math.abs(n)}}{${d}}`}
/** x − r as text: x-3, x+2, or x */
const lin=(root:number)=>root===0?'x':`x${root>0?'-':'+'}${Math.abs(root)}`
/** (x−r)^p, written x^p when r = 0 */
function pf(root:number,p=1){if(root===0)return p===1?'x':`x^{${p}}`;return p===1?`(${lin(root)})`:`(${lin(root)})^{${p}}`}
/** (ax+b)^p for a linear factor with any leading coefficient */
function axb(a:number,b:number,p=1){const body=`${a===1?'':a===-1?'-':a}x${b<0?'-':'+'}${Math.abs(b)}`;return p===1?`(${body})`:`(${body})^{${p}}`}
/** polynomial from coefficients, highest degree first */
export function poly(c:number[]){let s='';c.forEach((v,i)=>{const d=c.length-1-i;if(!v)return;const mag=Math.abs(v),coef=mag===1&&d>0?'':`${mag}`,x=d===0?'':d===1?'x':`x^{${d}}`;s+=s?(v<0?'-':'+'):(v<0?'-':'');s+=coef+x});return s||'0'}
const line=(m:number,b:number)=>`y=${poly([m,b])}`
const fn=(name:string,top:string,bottom:string)=>`${name}(x)=\\dfrac{${top}}{${bottom}}`
const dfrac=(top:string,bottom:string)=>`$\\dfrac{${top}}{${bottom}}$`
const list=(xs:number[])=>xs.length===1?`$x=${xs[0]}$`:xs.length===2?`$x=${xs[0]}$ and $x=${xs[1]}$`:`$x=${xs.slice(0,-1).join('$, $x=')}$, and $x=${xs[xs.length-1]}$`
const roman=['I','II','III']

/* ---------- 1. Which have a horizontal asymptote ---------- */
type Poly1={tex:string;deg:number;lead:number}
function expanded(r:Rng,deg:number,sparse=false):Poly1{const lead=pick(r,[1,1,2,3,-1,-2,4,5]);const c=[lead,...Array.from({length:deg},()=>sparse&&r()<.5?0:int(r,-9,9))];if(!c[c.length-1])c[c.length-1]=nonzero(r,-9,9);return {tex:poly(c),deg,lead}}
function factored(r:Rng,deg:number):Poly1{const parts=deg===1?[1]:deg===2?pick(r,[[2],[1,1]]):deg===3?pick(r,[[1,2],[2,1],[3]]):pick(r,[[2,2],[1,3],[3,1]]);let tex='',lead=1;const used=new Set<string>();for(const p of parts){let a=1,b=0;do{a=pick(r,[1,1,1,2,3]);b=nonzero(r,-9,9)}while(used.has(`${a},${b}`)||gcd(a,b)!==1);used.add(`${a},${b}`);tex+=axb(a,b,p);lead*=a**p}return {tex,deg,lead}}
function haFunction(r:Rng,style:number,has:boolean){
 const dd=int(r,style===1?1:2,3),dn=has?int(r,Math.max(0,dd-1),dd):dd+int(r,1,dd<3?2:1)
 const top=style===1?factored(r,Math.max(1,dn)):expanded(r,dn,style===2),bottom=style===1?factored(r,dd):expanded(r,dd,style===2)
 const deg=style===1?Math.max(1,dn):dn
 return {top,bottom,has:deg<=bottom.deg,ha:deg<bottom.deg?'0':deg===bottom.deg?fracTex(top.lead,bottom.lead):''}
}
const subsetText=(s:number[])=>s.length===3?'I, II, and III':s.length===1?`${roman[s[0]]} only`:`${roman[s[0]]} and ${roman[s[1]]} only`
function q1(r:Rng,id:string):TestReviewQuestion{
 const subsets=[[0],[0,1],[0,2],[0,1,2],[1],[2],[1,2]],target=pick(r,subsets),styles=shuffle(r,[0,1,2])
 const fs=[0,1,2].map(i=>{let f=haFunction(r,styles[i],target.includes(i));while(f.has!==target.includes(i))f=haFunction(r,styles[i],target.includes(i));return f})
 const others=shuffle(r,subsets.filter(s=>s.join()!==target.join())).slice(0,3),choices=[target,...others].sort((a,b)=>subsets.findIndex(s=>s.join()===a.join())-subsets.findIndex(s=>s.join()===b.join()))
 const names=['f','g','h']
 return {n:1,id,prompt:'Which of the following rational functions have a horizontal asymptote?',givens:fs.map((f,i)=>`\\text{${roman[i]}. }\\;${fn(names[i],f.top.tex,f.bottom.tex)}`),choices:choices.map(subsetText),answer:choices.indexOf(target),
  hints:['A rational function has a horizontal asymptote when the degree of the numerator is **less than or equal to** the degree of the denominator.','Find each degree. In factored form, add the powers: $(x+1)(2x-3)^{2}$ has degree $1+2=3$.','Top degree ≤ bottom degree → horizontal asymptote. Top degree bigger → no horizontal asymptote.'],
  solution:fs.map((f,i)=>{const dn=f.top.deg;return `${roman[i]}: degree ${dn} over degree ${f.bottom.deg} → ${f.has?`horizontal asymptote $y=${f.ha}$`:'no horizontal asymptote (top degree is bigger)'}.`}).concat(`Answer: ${subsetText(target)}.`)}
}

/* ---------- 2. VA or hole from repeated factors ---------- */
function q2(r:Rng,id:string):TestReviewQuestion{
 const [a,b]=distinct(r,2,-6,6),status=[r()<.5,r()<.5] // true = hole
 const pw=(hole:boolean)=>{if(hole){const den=int(r,1,3);return {num:int(r,den,4),den}}const den=int(r,2,4);return {num:int(r,1,den-1),den}}
 const pa=pw(status[0]),pb=pw(status[1])
 const choices=[`The graph of $k$ has a vertical asymptote at $x=${a}$ and a hole at $x=${b}$.`,`The graph of $k$ has a vertical asymptote at $x=${b}$ and a hole at $x=${a}$.`,`The graph of $k$ has vertical asymptotes at $x=${a}$ and $x=${b}$.`,`The graph of $k$ has holes at $x=${a}$ and $x=${b}$.`]
 const answer=!status[0]&&status[1]?0:status[0]&&!status[1]?1:!status[0]&&!status[1]?2:3
 const say=(root:number,p:{num:number;den:number})=>`$${pf(root)}$: power ${p.num} on top, ${p.den} on the bottom → ${p.num>=p.den?`it cancels out of the denominator → hole at $x=${root}$`:`${p.den-p.num===1?'one factor stays':`${p.den-p.num} factors stay`} in the denominator → vertical asymptote at $x=${root}$`}.`
 return {n:2,id,prompt:'Let $k$ be the rational function defined below. Which of the following statements about the graph of $k$ is correct?',givens:[fn('k',pf(a,pa.num)+pf(b,pb.num),pf(a,pa.den)+pf(b,pb.den))],choices,answer,
  hints:['Look at one factor at a time. Compare its power on top with its power on the bottom.','If the bottom power is **bigger**, a copy of the factor is left in the denominator after simplifying → vertical asymptote.','If the top power is **at least as big**, the factor cancels out of the denominator → hole.'],
  solution:[say(a,pa),say(b,pb)]}
}

/* ---------- 3. Expression with a given horizontal asymptote ---------- */
function q3(r:Rng,id:string):TestReviewQuestion{
 const c=pick(r,[-5,-4,-3,-2,2,3,4,5]),d=int(r,2,3)
 const lower=(deg:number)=>Array.from({length:deg},()=>r()<.35?0:int(r,-9,9)).map((v,i,arr)=>i===arr.length-1&&!v?nonzero(r,-9,9):v)
 const make=(topLead:number,topDeg:number,botLead:number)=>({tex:dfrac(poly([topLead,...lower(topDeg)]),poly([botLead,...lower(d)])),value:topDeg>d?'none':fracTex(topLead,botLead)})
 const a=pick(r,[1,2,3])
 const right=make(a*c,d,a),options=[right,make(a,d,a*c),make(-a*c,d,a),make(a*c,d+1,a)]
 const order=shuffle(r,[0,1,2,3])
 return {n:3,id,prompt:`The graph of the rational function $h$ has a horizontal asymptote of $y=${c}$. Which of the following could be an expression for $h(x)$?`,givens:[],choices:order.map(i=>options[i].tex),answer:order.indexOf(0),
  hints:['When the top and bottom have the **same degree**, the horizontal asymptote is $y=\\dfrac{\\text{leading coefficient of top}}{\\text{leading coefficient of bottom}}$.','If the top degree is bigger, there is no horizontal asymptote, so that choice is out.',`Check each choice: is the ratio of leading coefficients exactly $${c}$? Watch the sign.`],
  solution:order.map((i,k)=>`(${'ABCD'[k]}) ${options[i].value==='none'?'top degree is bigger → no horizontal asymptote':`$y=${options[i].value}$`}`).concat(`Only (${'ABCD'[order.indexOf(0)]}) gives $y=${c}$.`)}
}

/* ---------- 4–7. Read a graph ---------- */
export function sketchValue(g:RationalSketch,x:number){return g.k+g.c/(x-g.a)}
function sketch(r:Rng,sign?:1|-1):{g:RationalSketch;holeY:number}{
 for(;;){const a=int(r,-3,3),k=nonzero(r,-3,3),c=(sign??pick(r,[1,-1]))*pick(r,[1,2,2,3,4]),steps=[-4,-3,-2,-1,1,2,3,4].filter(s=>c%s===0),s=pick(r,steps),h=a+s,holeY=k+c/s
  if(h<-5||h>5||Math.abs(holeY)>5||holeY===0||Math.abs(s)<1)continue
  return {g:{k,c,a,hole:h},holeY}}
}
const graphPrompt='The graph of the rational function $f$ is shown. Dashed lines are asymptotes; the open circle is a hole.'
const limitChoices=(nums:number[])=>[...[...new Set(nums)].sort((x,y)=>x-y).map(v=>`$${v}$`),'$-\\infty$','$\\infty$']
function q4(r:Rng,id:string):TestReviewQuestion{
 const {g,holeY}=sketch(r),side=pick(r,['+','-'] as const),up=(side==='+')===(g.c>0),choices=limitChoices([g.k,holeY])
 return {n:4,id,prompt:graphPrompt,givens:[],graph:g,after:`$\\displaystyle\\lim_{x\\to ${g.a}^{${side}}} f(x)=$`,choices,answer:choices.indexOf(up?'$\\infty$':'$-\\infty$'),
  hints:[`Find the vertical asymptote: the dashed line $x=${g.a}$.`,`The little ${side==='+'?'plus':'minus'} sign means come in from the ${side==='+'?'right (bigger x-values)':'left (smaller x-values)'}.`,'As you trace toward the asymptote, does the graph shoot up (∞) or down (−∞)?'],
  solution:[`Approaching $x=${g.a}$ from the ${side==='+'?'right':'left'}, the graph goes ${up?'up without bound':'down without bound'}.`,`So $\\lim_{x\\to ${g.a}^{${side}}} f(x)=${up?'\\infty':'-\\infty'}$.`]}
}
function q5(r:Rng,id:string):TestReviewQuestion{
 const {g,holeY}=sketch(r),dir=pick(r,['\\infty','-\\infty']),choices=limitChoices([g.k,holeY])
 return {n:5,id,prompt:graphPrompt,givens:[],graph:g,after:`$\\displaystyle\\lim_{x\\to ${dir}} f(x)=$`,choices,answer:choices.indexOf(`$${g.k}$`),
  hints:[`$x\\to ${dir}$ means look at the far ${dir==='\\infty'?'right':'left'} end of the graph.`,'End behavior of a rational function levels off at the horizontal asymptote.','Read the y-value of the horizontal dashed line.'],
  solution:[`On the far ${dir==='\\infty'?'right':'left'}, the graph levels off at the horizontal asymptote $y=${g.k}$.`,`So $\\lim_{x\\to ${dir}} f(x)=${g.k}$.`]}
}
function q6(r:Rng,id:string):TestReviewQuestion{
 const {g,holeY}=sketch(r),side=pick(r,['^{-}','^{+}','']),choices=limitChoices([g.k,holeY])
 return {n:6,id,prompt:graphPrompt,givens:[],graph:g,after:`$\\displaystyle\\lim_{x\\to ${g.hole}${side}} f(x)=$`,choices,answer:choices.indexOf(`$${holeY}$`),
  hints:[`Find $x=${g.hole}$ on the graph. What is there?`,'There is an open circle (a hole). The point is missing, but the graph still heads toward it.','A limit is the y-value the graph approaches. Read the y-value of the open circle.'],
  solution:[`At $x=${g.hole}$ the graph has a hole at $(${g.hole}, ${holeY})$.`,`The graph approaches $y=${holeY}$ from both sides, so the limit is $${holeY}$ even though $f(${g.hole})$ is undefined.`]}
}
const rateChoices=['decreasing at a decreasing rate.','decreasing at an increasing rate.','increasing at a decreasing rate.','increasing at an increasing rate.']
function q7(r:Rng,id:string):TestReviewQuestion{
 // Rising branches only (c < 0): the meaning of "increasing at a decreasing/increasing rate" is unambiguous.
 const {g}=sketch(r,-1),right=r()<.5,interval=right?`(${g.a}, \\infty)`:`(-\\infty, ${g.a})`
 return {n:7,id,prompt:graphPrompt,givens:[],graph:g,after:`On the interval $${interval}$, the graph of $f$ is`,choices:rateChoices.map(c=>c),answer:right?2:3,
  hints:['Trace the branch from left to right. Is it going up (increasing) or down (decreasing)?','Now look at the steepness. Getting flatter means the rate is decreasing; getting steeper means the rate is increasing.','Rising and flattening out = increasing at a decreasing rate. Rising and getting steeper = increasing at an increasing rate.'],
  solution:[`On $${interval}$ the graph rises from left to right, so $f$ is increasing.`,right?'It starts very steep next to the asymptote and flattens toward $y='+g.k+'$, so it is increasing at a decreasing rate (concave down).':'It starts nearly flat near $y='+g.k+'$ and gets steeper as it nears the asymptote, so it is increasing at an increasing rate (concave up).']}
}

/* ---------- 8. Zeros ---------- */
type Status='zero'|'hole'|'va'
function q8(r:Rng,id:string):TestReviewQuestion{
 const [a,b,c]=distinct(r,3,-5,5),st:Status[]=[pick(r,['zero','hole','va','hole']),pick(r,['zero','hole','va','va'])]
 const power=(s:Status)=>s==='zero'?{num:int(r,1,2),den:0}:s==='va'?{num:int(r,1,2),den:3}:pick(r,[{num:3,den:2},{num:2,den:2},{num:3,den:1}])
 const pa=power(st[0]),pb=power(st[1]),pc=int(r,1,2)
 let den=(pa.den?pf(a,pa.den):'')+(pb.den?pf(b,pb.den):''),extra:number|null=null
 if(!den){extra=distinct(r,1,-5,5,[a,b,c])[0];den=pf(extra)}
 const zeros=[c,...(st[0]==='zero'?[a]:[]),...(st[1]==='zero'?[b]:[])]
 const key=(s:number[])=>[...s].sort((x,y)=>x-y).join()
 const pool=[[c],[c,b],[c,a],[a,b],[c,a,b]],options=[pool.find(s=>key(s)===key(zeros))!,...shuffle(r,pool.filter(s=>key(s)!==key(zeros))).slice(0,3)].sort((x,y)=>x.length-y.length||pool.indexOf(x)-pool.indexOf(y))
 const text=(s:number[])=>s.length===3?`${list(s)}`:`${list(s)} only`
 const why=(root:number,s:Status,p:{num:number;den:number})=>s==='zero'?`$${pf(root)}$ is only on top and $x=${root}$ keeps the denominator nonzero → zero at $x=${root}$.`:s==='va'?`$${pf(root)}$: power ${p.num} on top, ${p.den} on the bottom → a factor stays in the denominator → vertical asymptote at $x=${root}$, not a zero.`:`$${pf(root)}$: power ${p.num} on top, ${p.den} on the bottom → it cancels out of the denominator, but $x=${root}$ still makes the original denominator 0, so $g(${root})$ is undefined → hole at $x=${root}$, not a zero.`
 return {n:8,id,prompt:'Let $g$ be the rational function below. The graph of $g$ has zeros at which of the following values of $x$?',givens:[fn('g',pf(a,pa.num)+pf(b,pb.num)+pf(c,pc),den)],choices:options.map(text),answer:options.findIndex(s=>key(s)===key(zeros)),
  hints:['A zero is an x-value where the **numerator is 0** and the function is **defined**.',`Compare each factor's power on top and bottom. Any $x$ that makes the original denominator 0 cannot be a zero: it is a hole or a vertical asymptote.`,'Zeros come from factors that are only in the numerator.'],
  solution:[why(a,st[0],pa),why(b,st[1],pb),`$${pf(c)}$ is only on top → zero at $x=${c}$.`,...(extra!==null?[`$${pf(extra)}$ is only on the bottom → vertical asymptote at $x=${extra}$.`]:[]),`Zeros: ${list([...zeros].sort((x,y)=>x-y))}.`]}
}

/* ---------- 9. Graph → expression ---------- */
function q9(r:Rng,id:string):TestReviewQuestion{
 for(;;){const [z,m,v]=distinct(r,3,-4,4),holeY=(m-z)/(m-v);if(Math.abs(holeY)>5||Math.abs(v-z)>5)continue
  const e=(top:string,bottom:string)=>dfrac(top,bottom)
  const options=[e(pf(z)+pf(m),pf(m)+pf(v)),e(pf(v)+pf(m),pf(m)+pf(z)),e(pf(m),pf(m)+pf(v)),e(pf(z)+pf(v),pf(m)+pf(v))]
  const order=shuffle(r,[0,1,2,3]),g:RationalSketch={k:1,c:v-z,a:v,hole:m}
  return {n:9,id,prompt:'The graph of the rational function $h$ is shown. Which of the following could be the expression for $h$?',givens:[],graph:g,choices:order.map(i=>options[i]),answer:order.indexOf(0),
   hints:['Read three things from the graph: the vertical asymptote, the hole (open circle) and the x-intercept.',`Vertical asymptote at $x=${v}$ → $${pf(v)}$ stays in the denominator. Hole at $x=${m}$ → $${pf(m)}$ on top **and** bottom.`,`x-intercept at $x=${z}$ → $${pf(z)}$ stays in the numerator. Also check the horizontal asymptote $y=1$: equal degrees after canceling.`],
   solution:[`Hole at $x=${m}$: $${pf(m)}$ cancels from top and bottom.`,`Vertical asymptote at $x=${v}$: $${pf(v)}$ remains in the denominator.`,`Zero at $x=${z}$ and horizontal asymptote $y=1$: $${pf(z)}$ remains in the numerator.`,`So $h(x)=\\dfrac{${pf(z)+pf(m)}}{${pf(m)+pf(v)}}$.`]}}
}

/* ---------- 10. Slant asymptote ---------- */
function q10(r:Rng,id:string):TestReviewQuestion{
 const a=pick(r,[2,3,4,-2,-3]),b=nonzero(r,-9,9),c=nonzero(r,-15,15),d=nonzero(r,-5,5),k=b-a*d
 const cands=[k,b+a*d,b-d,b+d,b].filter((v,i,arr)=>arr.indexOf(v)===i),wrong=shuffle(r,cands.slice(1)).slice(0,3)
 while(wrong.length<3){const v=k+nonzero(r,-6,6);if(v!==k&&!wrong.includes(v))wrong.push(v)}
 const values=[k,...wrong].sort((x,y)=>y-x),rem=c-d*k
 return {n:10,id,prompt:'Let $k$ be the function below. Which of the following is the equation of the slant asymptote for the graph of $k$?',givens:[fn('k',poly([a,b,c]),lin(-d))],choices:values.map(v=>`$${line(a,v)}$`),answer:values.indexOf(k),
  hints:['The top degree is exactly one more than the bottom degree, so there is a slant asymptote: the **quotient** of the division.',`Divide by $${lin(-d)}$. For synthetic division use $${-d}$, the value that makes $${lin(-d)}=0$.`,'Bring down the first coefficient, multiply, add. The quotient (not the remainder) is the asymptote.'],
  solution:[`Synthetic division by $${-d}$ with coefficients $${a},\\ ${b},\\ ${c}$:`,`Bring down $${a}$. Multiply: $${a}\\cdot(${-d})=${-a*d}$. Add: $${b}+(${-a*d})=${k}$.`,`Multiply: $${k}\\cdot(${-d})=${-d*k}$. Add: $${c}+(${-d*k})=${rem}$ (remainder).`,`Quotient: $${poly([a,k])}$, so the slant asymptote is $${line(a,k)}$.`]}
}

/* ---------- 11–12. Rational inequalities by sign chart ---------- */
type Factor={root:number;power:number;den:boolean}
type Rel='>'|'<'|'\\ge'|'\\le'
const relText:Record<Rel,string>={'>':'> 0','<':'< 0','\\ge':'\\ge 0','\\le':'\\le 0'}
function signAt(lead:number,fs:Factor[],x:number){let s=Math.sign(lead);for(const f of fs)s*=Math.sign(x-f.root)**f.power;return s}
/** Solution set as TeX, or null when it has an isolated point (avoided). */
export function solveSign(lead:number,fs:Factor[],rel:Rel):string|null{
 const pts=[...new Set(fs.map(f=>f.root))].sort((x,y)=>x-y),want=(v:number)=>rel==='>'?v>0:rel==='<'?v<0:rel==='\\ge'?v>=0:v<=0
 const tests=[pts[0]-1,...pts.slice(1).map((p,i)=>(p+pts[i])/2),pts[pts.length-1]+1]
 // atoms: interval 0, point 0, interval 1, point 1, …, interval n
 const atoms:{kind:'gap'|'point';i:number;on:boolean}[]=[]
 tests.forEach((x,i)=>{atoms.push({kind:'gap',i,on:want(signAt(lead,fs,x))});if(i<pts.length)atoms.push({kind:'point',i,on:!fs.some(f=>f.den&&f.root===pts[i])&&want(0)})})
 const pieces:string[]=[];let start=-1
 atoms.forEach((atom,j)=>{if(atom.on&&start<0)start=j;const ends=atom.on&&(j===atoms.length-1||!atoms[j+1].on);if(!ends)return
  const first=atoms[start],last=atom;start=-1
  if(first===last&&first.kind==='point'){pieces.push('ISOLATED');return}
  const left=first.kind==='point'?`[${pts[first.i]}`:first.i===0?'(-\\infty':`(${pts[first.i-1]}`
  const right=last.kind==='point'?`${pts[last.i]}]`:last.i===pts.length?'\\infty)':`${pts[last.i]})`
  pieces.push(`${left}, ${right}`)})
 if(!pieces.length||pieces.includes('ISOLATED'))return null
 return pieces.join('\\cup ')
}
function signChart(lead:number,fs:Factor[]){const pts=[...new Set(fs.map(f=>f.root))].sort((x,y)=>x-y),ends=['-\\infty',...pts,'\\infty'],tests=[pts[0]-1,...pts.slice(1).map((p,i)=>(p+pts[i])/2),pts[pts.length-1]+1];return tests.map((x,i)=>`$(${ends[i]}, ${ends[i+1]})$: test $x=${x}$ → ${signAt(lead,fs,x)>0?'positive':'negative'}`)}
function inequality(r:Rng,n:11|12,id:string,lead:number,fs:Factor[],rel:Rel,display:string,name:string):TestReviewQuestion|null{
 const right=solveSign(lead,fs,rel);if(!right)return null
 const flip:Record<Rel,Rel>={'>':'\\le','<':'\\ge','\\ge':'<','\\le':'>'},strict:Record<Rel,Rel>={'>':'\\ge','<':'\\le','\\ge':'>','\\le':'<'}
 const variants=[solveSign(lead,fs,flip[rel]),solveSign(-lead,fs,rel),solveSign(lead,fs.map(f=>({...f,power:1})),rel),solveSign(lead,fs.map(f=>({...f,root:-f.root})),rel),solveSign(lead,fs,strict[rel])]
 const wrong=shuffle(r,[...new Set(variants.filter((v):v is string=>!!v&&v!==right))]).slice(0,3)
 const roots=[...new Set(fs.map(f=>f.root))].sort((x,y)=>x-y)
 while(wrong.length<3){const p=pick(r,roots),v=pick(r,[`(${p}, \\infty)`,`(-\\infty, ${p})`,`(${roots[0]}, ${roots[roots.length-1]})`,`[${p}, \\infty)`]);if(v!==right&&!wrong.includes(v))wrong.push(v)}
 const choices=shuffle(r,[right,...wrong])
 const zeros=fs.filter(f=>!f.den).map(f=>f.root),vas=fs.filter(f=>f.den).map(f=>f.root)
 return {n,id,prompt:`A rational function $${name}$ is given below. What are all intervals on which $${name}(x)${relText[rel]}$?`,givens:[display],choices:choices.map(c=>`$${c}$`),answer:choices.indexOf(right),
  hints:[`Mark the zeros of the numerator (${list(zeros)}) and of the denominator (${list(vas)}) on a number line.`,`Pick a test x-value in each interval and find the sign.${n===12?' A squared factor never changes sign, and watch the negative leading coefficient.':''}`,rel==='>'||rel==='<'?'Strict inequality: use parentheses everywhere.':'Or equal to 0: the numerator zeros get brackets. A vertical asymptote always gets a parenthesis.'],
  solution:[...signChart(lead,fs),`Keep the intervals where $${name}(x)${relText[rel]}$: $${right}$.`]}
}
function q11(r:Rng,id:string):TestReviewQuestion{
 for(;;){const [a,b]=distinct(r,2,-6,6),rel=pick(r,['>','>','<','\\ge','\\le'] as Rel[])
  const q=inequality(r,11,id,1,[{root:a,power:1,den:false},{root:b,power:1,den:true}],rel,fn('r',lin(a),lin(b)),'r');if(q)return q}
}
function q12(r:Rng,id:string):TestReviewQuestion{
 for(;;){const [p,q,v]=distinct(r,3,-7,7),c=pick(r,[-3,-2,-1,1,2,3]),rel=pick(r,['\\le','\\le','\\ge','<','>'] as Rel[])
  const top=`${c===1?'':c===-1?'-':c}${pf(p,2)}${pf(q)}`
  const out=inequality(r,12,id,c,[{root:p,power:2,den:false},{root:q,power:1,den:false},{root:v,power:1,den:true}],rel,fn('k',top,pf(v)),'k');if(out)return out}
}

/* ---------- 13. Count holes and VAs ---------- */
const countChoices=['The graph of $h$ has one hole and one vertical asymptote.','The graph of $h$ has two holes and no vertical asymptotes.','The graph of $h$ has no holes and two vertical asymptotes.','The graph of $h$ has one hole and two vertical asymptotes.']
function q13(r:Rng,id:string):TestReviewQuestion{
 const target=int(r,0,3),[a,b,d]=distinct(r,3,-6,6)
 const holeP=()=>pick(r,[{num:2,den:1},{num:1,den:1},{num:2,den:2},{num:3,den:2}]),vaP=()=>pick(r,[{num:1,den:2},{num:1,den:3},{num:2,den:3}])
 const [pa,pb]=target===0?shuffle(r,[holeP(),vaP()]):target===1?[holeP(),holeP()]:target===2?[vaP(),vaP()]:shuffle(r,[holeP(),vaP()])
 const top=pf(a,pa.num)+pf(b,pb.num),bottom=pf(b,pb.den)+pf(a,pa.den)+(target===3?pf(d):'')
 const say=(root:number,p:{num:number;den:number})=>`$${pf(root)}$: power ${p.num} on top, ${p.den} on the bottom → ${p.num>=p.den?`cancels out of the denominator → hole at $x=${root}$`:`stays in the denominator → vertical asymptote at $x=${root}$`}.`
 return {n:13,id,prompt:'Let $h$ be the function below. Which of the following statements about the graph of $h$ is correct?',givens:[fn('h',top,bottom)],choices:countChoices,answer:target,
  hints:['Each factor that is in the denominator makes a hole or a vertical asymptote.','Compare the power of the factor on top and bottom. Bottom power bigger → vertical asymptote. Top power at least as big → hole.','Count the holes and the vertical asymptotes separately.'],
  solution:[say(a,pa),say(b,pb),...(target===3?[`$${pf(d)}$ is only on the bottom → vertical asymptote at $x=${d}$.`]:[]),`So: ${countChoices[target].replace('The graph of $h$ has ','')}`]}
}

/* ---------- 14. Expression from a hole and a VA ---------- */
function q14(r:Rng,id:string):TestReviewQuestion{
 let h=0,v=0,z=0;for(;;){[h,v,z]=distinct(r,3,-6,6);if(![h,v,z].some(x=>[h,v,z].includes(-x)))break}
 const options=[dfrac(pf(h)+pf(z),pf(h)+pf(v)),dfrac(pf(z)+pf(v),pf(h)+pf(v)),dfrac(pf(h)+pf(v),pf(h)+pf(z)),dfrac(pf(-h)+pf(z),pf(-h)+pf(-v))],order=shuffle(r,[0,1,2,3])
 return {n:14,id,prompt:`The graph of the rational function $f$ has a hole at $x=${h}$ and a vertical asymptote at $x=${v}$. Which of the following could be the expression for $f$?`,givens:[],choices:order.map(i=>options[i]),answer:order.indexOf(0),
  hints:[`A hole at $x=${h}$ needs $${pf(h)}$ on the top **and** the bottom, so it cancels.`,`A vertical asymptote at $x=${v}$ needs $${pf(v)}$ left over in the denominator.`,`Watch the signs: $x=${h}$ comes from $${pf(h)}$, not $${pf(-h)}$.`],
  solution:[`$${pf(h)}$ appears on top and bottom → cancels → hole at $x=${h}$.`,`$${pf(v)}$ remains in the denominator → vertical asymptote at $x=${v}$.`,`So $f(x)=\\dfrac{${pf(h)+pf(z)}}{${pf(h)+pf(v)}}$ works.`]}
}

/* ---------- 15. HA after expanding ---------- */
function q15(r:Rng,id:string):TestReviewQuestion{
 const a=pick(r,[-3,-2,-1,1,2,3]),p=pick(r,[1,2,3,4,6]),q=nonzero(r,-7,7),s=nonzero(r,-9,9)
 const vals=[fracTex(-3*a,p),fracTex(3*a,p),fracTex(-a,p)],order=shuffle(r,[0,1,2])
 const choices=[...order.map(i=>`The graph of $g$ has a horizontal asymptote of $y=${vals[i]}$.`),'The graph of $g$ does not have a horizontal asymptote.']
 return {n:15,id,prompt:'Let $g$ be the function below. Which of the following statements about the graph of $g$ is correct?',givens:[fn('g',`${pf(a,3)}-x^{3}`,poly([p,q,s]))],choices,answer:order.indexOf(0),
  hints:[`Do not count degree 3 yet! Expand $${pf(a,3)}$ first.`,`$${pf(a,3)}=${poly([1,-3*a,3*a*a,-(a**3)])}$. Subtracting $x^{3}$ cancels the $x^{3}$ terms.`,'Now the top and bottom both have degree 2: divide the leading coefficients.'],
  solution:[`$${pf(a,3)}=${poly([1,-3*a,3*a*a,-(a**3)])}$`,`Numerator: $${pf(a,3)}-x^{3}=${poly([-3*a,3*a*a,-(a**3)])}$ (degree 2).`,`Degrees are equal, so the horizontal asymptote is $y=\\dfrac{${-3*a}}{${p}}=${vals[0]}$.`]}
}

/* ---------- 16. Zero, hole or VA at one x ---------- */
function q16(r:Rng,id:string):TestReviewQuestion{
 const [m,n,s,t]=distinct(r,4,-6,6),kind=pick(r,['va','hole','zero'] as Status[])
 const top=poly([1,-(m+n),m*n,0])
 const bottomRoots=kind==='va'?[m,m]:kind==='hole'?[m,s]:[s,t],bottom=poly([1,-(bottomRoots[0]+bottomRoots[1]),bottomRoots[0]*bottomRoots[1]])
 const answer=kind==='zero'?0:kind==='hole'?1:2,bf=kind==='va'?pf(m,2):pf(bottomRoots[0])+pf(bottomRoots[1])
 const choices=[`The graph of $h$ only has a zero when $x=${m}$.`,`The graph of $h$ only has a hole when $x=${m}$.`,`The graph of $h$ only has a vertical asymptote when $x=${m}$.`,`The graph of $h$ has both a zero and a vertical asymptote when $x=${m}$.`]
 return {n:16,id,prompt:`Let $h$ be the function below. Which of the following statements about the graph of $h$ is correct when $x=${m}$?`,givens:[fn('h',top,bottom)],choices,answer,
  hints:['Factor the numerator: take out the common $x$ first, then factor the quadratic.','Factor the denominator too.',`Now compare the $${pf(m)}$ factors on top and bottom.`],
  solution:[`$h(x)=\\dfrac{x${pf(m)}${pf(n)}}{${bf}}$`,kind==='zero'?`$${pf(m)}$ is only on top and the denominator is not 0 at $x=${m}$ → only a zero.`:kind==='hole'?`$${pf(m)}$ appears once on top and once on the bottom → it cancels → only a hole.`:`$${pf(m)}$: once on top, twice on the bottom → one copy stays in the denominator → only a vertical asymptote.`,'A graph can never have a zero and a vertical asymptote at the same x-value.']}
}

/* ---------- 17. Limit at a hole ---------- */
function q17(r:Rng,id:string):TestReviewQuestion{
 for(;;){const [h,a,b]=distinct(r,3,-6,6),c=pick(r,[-5,-4,-3,-2,2,3,4,5]),num=c*(h-a),den=h-b;if(num%den)continue
  const L=num/den;if(L===c||Math.abs(L)>40)continue
  const values=[L,c,0].sort((x,y)=>x-y),choices=[...values.map(v=>`$${v}$`),'$\\infty$']
  return {n:17,id,prompt:'Let $m$ be the function below. Find the limit.',givens:[fn('m',`${c===1?'':c===-1?'-':c}${pf(a)}${pf(h)}`,pf(h)+pf(b))],after:`$\\displaystyle\\lim_{x\\to ${h}} m(x)=$`,choices,answer:choices.indexOf(`$${L}$`),
   hints:[`Plug in $x=${h}$: the top and bottom are both 0. That means $${pf(h)}$ is a common factor — a hole, not an asymptote.`,`Cancel $${pf(h)}$ from top and bottom.`,`Substitute $x=${h}$ into what is left.`],
   solution:[`For $x\\ne ${h}$: $m(x)=\\dfrac{${c}${pf(a)}}{${pf(b)}}$`,`$\\displaystyle\\lim_{x\\to ${h}} m(x)=\\frac{${c}(${h}${-a<0?'-':'+'}${Math.abs(a)})}{${h}${-b<0?'-':'+'}${Math.abs(b)}}=\\frac{${num}}{${den}}=${L}$`]}}
}

const generators=[q1,q2,q3,q4,q5,q6,q7,q8,q9,q10,q11,q12,q13,q14,q15,q16,q17]
/** Problem `index` of test question `n` (1–17) for a session seed. Deterministic, so saves store only indexes. */
export function testReviewQuestion(n:number,seed:number,index:number):TestReviewQuestion{
 const r=seededRng((seed^Math.imul(n,0x9E3779B1)^Math.imul(index+1,0x85EBCA77))>>>0)
 return generators[n-1](r,`${n}-${index}`)
}
