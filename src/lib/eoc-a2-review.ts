/** EOC 1st Semester Algebra 2 Review 2026: one generator per concept on the semester 1 final (22 questions).
 *  Every problem is new. None reuses the exam's numbers or wording; each practices the same concept, and some
 *  use a different answer form (typed answers instead of choices) on purpose.
 *  Rich strings: plain text with inline TeX between $…$ and **bold**. Self-contained so node tests can import it. */

export type Rng=()=>number
export type Curve={kind:'line';m:number;b:number;dashed?:boolean;tone?:'blue'|'red'|'ink';label?:string}
 |{kind:'quad'|'abs';a:number;h:number;k:number;dashed?:boolean;tone?:'blue'|'red'|'ink';label?:string}
export type PlanePoint={x:number;y:number;label?:string}
export type GraphSpec={kind:'plane';range:number;curves:Curve[];points?:PlanePoint[]}
 |{kind:'numberline';boundary:number;open:boolean;dir:'left'|'right'}
export type Choice={text?:string;graph?:GraphSpec}
export type Table={rowLabels:[string,string];columns:[string[],string[]]}
export type RuleId='inequality'|'lines'|'parallel'|'absolute'|'literal'|'functions'|'quadratics'|'transformations'|'models'
export type Question={n:number;id:string;prompt:string;givens:string[];graph?:GraphSpec;table?:Table;choices:Choice[];answer:number;
 typed?:{value:number;label:string;unit?:string};hints:string[];solution:string[];desmos?:string[];rule:RuleId
 /** Steps for checking or solving with Desmos (none for questions 3 and 4). */
 desmosHints?:string[]
 /** Graphs and crossings for the absolute-value equation. */
 equationGraph?:{lhsTex:string;rhsTex:string;intersections:PlanePoint[]}}

export const eocTitle='EOC 1st Semester Algebra 2 Review 2026'
export const eocSlug='beta/eoc-algebra-2-review'
export const questionCount=22
export const goldRun=3
export const concepts:readonly string[]=[
 'Solve and graph a linear inequality',
 'Graph a line in slope-intercept form',
 'Name a transformation from a graph',
 'Key features of a parabola',
 'Identify the parent function',
 'Solve a formula for a variable',
 'Write an inequality from a situation',
 'Parallel and perpendicular lines',
 'Absolute value equations',
 'Evaluate function notation',
 'Absolute value inequalities',
 'Multi-step equations',
 'x-intercepts of a quadratic',
 'Falling object model',
 'Vertex from vertex form',
 'Slope from two points',
 'How a changes a parabola',
 'Linear model from a table',
 'True or false: transformations',
 'Find the error: absolute value graph',
 'Write a transformed function',
 'Vertex form from a graph',
]
export const ruleForQuestion:readonly RuleId[]=['inequality','lines','transformations','quadratics','functions','literal','inequality','parallel','absolute','functions','absolute','literal','quadratics','quadratics','quadratics','lines','quadratics','models','transformations','transformations','transformations','quadratics']

export const eocInfo=[
 {label:'Skills',value:'Semester 1 final review: linear equations and inequalities, formulas, absolute value equations and inequalities, function notation, slope and lines, parallel and perpendicular lines, linear models, parent functions, transformations and parabolas in vertex form. 22 question types, one for each final exam question.'},
 {label:'Scoring',value:'Gold stars out of 22. Three correct in a row on a question, with no help, fills its three blue stars and earns its gold star. Number correct counts every correct answer.'},
 {label:'Streak Savers',value:'Start with 1 and earn ¼ for each blue star. After a miss that breaks 2 blue stars in a row, a student may spend one to keep the 2 stars; the next correct answer earns the gold star. The miss still counts as missed.'},
 {label:'Special Features',value:'A new problem of the same type after every answer, jump to any question, free hints and worked solutions, Desmos, scratch paper, a calculator keypad, a rules sheet, saving on this device, MathBoard scoring and a completion record.'},
] as const

/* ---------- random helpers ---------- */
export function seededRng(seed:number):Rng{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
const int=(r:Rng,lo:number,hi:number)=>lo+Math.floor(r()*(hi-lo+1))
const pick=<T,>(r:Rng,list:readonly T[]):T=>list[Math.floor(r()*list.length)]
function shuffle<T>(r:Rng,list:T[]):T[]{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const nonzero=(r:Rng,lo:number,hi:number)=>{let v=0;while(!v)v=int(r,lo,hi);return v}
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):Math.abs(a)
/** Put the correct choice (index 0 of the list) in a random position. */
function place(r:Rng,list:Choice[]):{choices:Choice[];answer:number}{const order=shuffle(r,list.map((_,i)=>i));return {choices:order.map(i=>list[i]),answer:order.indexOf(0)}}
const names=['Jordan','Avery','Maya','Luis','Priya','Darius','Elena','Sam','Kenji','Rosa','Malik','Tess']

/* ---------- TeX helpers ---------- */
export function fracTex(n:number,d:number){if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;n/=g;d/=g;if(d===1)return `${n}`;return `${n<0?'-':''}\\frac{${Math.abs(n)}}{${d}}`}
/** Coefficient times a variable: 1x → x, −1x → −x. */
function term(c:number,v='x'){return c===1?v:c===-1?`-${v}`:`${c}${v}`}
function fracTerm(n:number,d:number,v='x'){if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;n/=g;d/=g;if(d===1)return term(n,v);return `${n<0?'-':''}\\frac{${Math.abs(n)}}{${d}}${v}`}
function signed(c:number){return c>0?` + ${c}`:c<0?` - ${-c}`:''}
/** Signed x term: + x, - x, + 3x (never 1x). */
function signedX(c:number){return c===1?' + x':c===-1?' - x':`${signed(c)}x`}
function signedFrac(n:number,d:number){if(d<0){n=-n;d=-d}if(n===0)return '';const t=fracTex(Math.abs(n),d);return n>0?` + ${t}`:` - ${t}`}
const dec=(v:number)=>String(Math.round(v*100)/100)
const money=(v:number)=>Number.isInteger(v)?String(v):v.toFixed(2)
const pair=(x:number,y:number)=>`(${x}, ${y})`
const absTex=(inner:string)=>`\\left|${inner}\\right|`
function shiftX(h:number){return h===0?'x':`x${signed(-h)}`}
function vertexForm(a:number,h:number,k:number,kind:'quad'|'abs'='quad'){const inner=kind==='quad'?`(${shiftX(h)})^2`:absTex(shiftX(h));const coef=a===1?'':a===-1?'-':Number.isInteger(a)?String(a):fracTex(Math.round(a*2),2);return `${coef}${inner}${signed(k)}`}
function lineTex(m:[number,number],b:[number,number]){return `y = ${fracTerm(m[0],m[1])}${signedFrac(b[0],b[1])}`}
const ineqWords:Record<string,string>={'<':'<','>':'>','\\le':'\\le','\\ge':'\\ge'}
const flip=(op:string)=>({'<':'>','>':'<','\\le':'\\ge','\\ge':'\\le'} as Record<string,string>)[op]
const strict=(op:string)=>op==='<'||op==='>'

/* ---------- 1. Solve a linear inequality and choose its graph ---------- */
function q1(r:Rng):Omit<Question,'n'|'id'>{
 const a=-pick(r,[2,3,4]),b=pick(r,[1,2,3]),x0=nonzero(r,-7,7),c=nonzero(r,-6,6),d=a*(b*x0+c),op=pick(r,['<','>','\\le','\\ge']),after=flip(op)
 const open=strict(op),dir:'left'|'right'=after==='<'||after==='\\le'?'left':'right',other=dir==='left'?'right':'left'
 const line=(boundary:number,way:'left'|'right'):Choice=>({graph:{kind:'numberline',boundary,open,dir:way}})
 const {choices,answer}=place(r,[line(x0,dir),line(x0,other),line(-x0,dir),line(-x0,other)])
 const inner=`${term(b)}${signed(c)}`
 return {prompt:`Select the graph of the solution to $${a}(${inner}) ${ineqWords[op]} ${d}$.`,givens:[],choices,answer,rule:'inequality',
  desmosHints:[`Type the inequality into Desmos exactly as written: $${a}(${inner}) ${ineqWords[op]} ${d}$. (For $\\le$ or $\\ge$, type < or > and then =.)`,'Look at where the boundary line crosses the x-axis and which side is shaded. A dashed line means an open circle; a solid line means a closed circle.'],
  hints:[`Divide both sides by $${a}$ first (or distribute). Dividing by a **negative** number flips the inequality sign.`,`After dividing: $${inner} ${after} ${d/a}$. Now undo the $${c}$.`],
  solution:[`$${a}(${inner}) ${op} ${d}$`,`Divide both sides by $${a}$ and **flip** the sign: $${inner} ${after} ${d/a}$`,b===1?`Subtract ${c}: $x ${after} ${x0}$`:`$${term(b)} ${after} ${d/a-c}$, so $x ${after} ${x0}$`,`${open?'Open':'Closed'} circle at ${x0}, shaded to the ${dir}.`]}
}

/* ---------- 2. Graph a line from slope-intercept form ---------- */
function q2(r:Rng):Omit<Question,'n'|'id'>{
 const [n,d]=pick(r,[[1,2],[-1,2],[1,3],[-1,3],[2,3],[-2,3],[3,2],[-3,2],[3,4],[-3,4],[1,4],[-1,4]] as const),b=nonzero(r,-4,4),m=n/d
 const g=(slope:number,int:number):Choice=>({graph:{kind:'plane',range:6,curves:[{kind:'line',m:slope,b:int,tone:'blue'}]}})
 const {choices,answer}=place(r,[g(m,b),g(-m,b),g(d/n,b),g(m,-b)])
 const eq=lineTex([n,d],[b,1])
 return {prompt:`Which graph shows $${eq}$?`,givens:[],choices,answer,rule:'lines',
  desmosHints:[`Type $${eq}$ into Desmos. (Type / to make the fraction.)`,'Compare y-intercepts: where does your Desmos line cross the y-axis? Which answer graphs cross there too?','Compare slope: does your line rise or fall from left to right, and how steep is it? Pick the graph that matches.'],
  hints:[`Start at the y-intercept $(0, ${b})$.`,`The slope $${fracTex(n,d)}$ means ${n>0?'rise':'go down'} ${Math.abs(n)} and run right ${d}.`],
  solution:[`The y-intercept is $b = ${b}$, so the line crosses the y-axis at $(0, ${b})$.`,`The slope is $m = ${fracTex(n,d)}$: from $(0, ${b})$ ${n>0?'up':'down'} ${Math.abs(n)}, right ${d} to $(${d}, ${b+n})$.`,`The line ${n>0?'rises':'falls'} from left to right.`]}
}

/* ---------- 3. Name the transformation from f to g on a graph ---------- */
function q3(r:Rng):Omit<Question,'n'|'id'>{
 const kind=pick(r,['quad','abs'] as const),h=int(r,-4,4),k=int(r,-3,3),dist=int(r,2,6),move=pick(r,['right','left','up','down','reflect'] as const)
 const g={h:move==='right'?h+dist:move==='left'?h-dist:h,k:move==='up'?k+dist:move==='down'?k-dist:move==='reflect'?-k:k,a:move==='reflect'?-1:1}
 const text:Record<typeof move,string>={right:`Translate ${dist} units right`,left:`Translate ${dist} units left`,up:`Translate ${dist} units up`,down:`Translate ${dist} units down`,reflect:'Reflect over the x-axis'}
 const others=shuffle(r,(['right','left','up','down','reflect'] as const).filter(x=>x!==move)).slice(0,3)
 const {choices,answer}=place(r,[{text:text[move]},...others.map(x=>({text:text[x]}))])
 return {prompt:'Identify the transformation from the graph of $f$ to the graph of $g$. Function $f$ is the **dashed** curve; $g$ is the **solid** curve.',givens:[],
  graph:{kind:'plane',range:10,curves:[{kind,a:1,h,k,dashed:true,tone:'blue',label:'f'},{kind,a:g.a,h:g.h,k:g.k,tone:'red',label:'g'}],points:[{x:h,y:k},{x:g.h,y:g.k}]},choices,answer,rule:'transformations',
  hints:['Find the vertex of each graph and compare them.',move==='reflect'?'Does $g$ open the same direction as $f$?':'Did the vertex move left/right (x changes) or up/down (y changes)? Count the units.'],
  solution:[`Vertex of $f$: $${pair(h,k)}$. Vertex of $g$: $${pair(g.h,g.k)}$.`,move==='reflect'?'$g$ opens the opposite direction and every y-value changes sign: a reflection over the x-axis.':`The vertex moved ${dist} units ${move}, and the shape did not change.`,`Answer: ${text[move]}.`]}
}

/* ---------- 4. Which statement about a parabola is NOT true ---------- */
function q4(r:Rng):Omit<Question,'n'|'id'>{
 let a=0,d=0,r1=0,r2=0,h=0,k=0,yint=0
 for(;;){const up=r()<0.35;[a,d]=pick(r,[[-1,2],[-1,4],[-0.5,4]] as const);if(up)a=-a;r1=int(r,-6,4);if(Math.abs(a)===0.5&&r1%2)continue;r2=r1+d;h=r1+d/2;k=-a*d*d/4;yint=a*r1*r2;if(r2<=6&&Math.abs(yint)<=6&&Math.abs(k)<=6)break}
 yint=yint||0
 const word=a<0?'maximum':'minimum',bad=int(r,0,3)
 const xs=h!==0?[-r2,-r1]:[r1-1,r2+1]
 const statements=[
  bad===0?`The x-intercepts are at ${xs[0]} and ${xs[1]}.`:`The x-intercepts are at ${r1} and ${r2}.`,
  bad===1?`The y-intercept is ${k!==yint?k:yint+2}.`:`The y-intercept is ${yint}.`,
  bad===2?(h!==k?`The ${word} value is ${h}.`:`The ${word} value is ${k+1}.`):`The ${word} value is ${k}.`,
  bad===3?(k!==h?`The axis of symmetry is at $x = ${k}$.`:`The axis of symmetry is at $x = ${h+1}$.`):`The axis of symmetry is at $x = ${h}$.`]
 return {prompt:'Which statement is **not** true about the parabola shown?',givens:[],graph:{kind:'plane',range:6,curves:[{kind:'quad',a,h,k,tone:'blue'}],points:[{x:h,y:k,label:'Vertex'}]},
  choices:statements.map(text=>({text})),answer:bad,rule:'quadratics',
  hints:['Read each feature from the graph: where it crosses the x-axis, where it crosses the y-axis, the highest or lowest point, and the vertical line through the vertex.',`The ${word} value is the **y-coordinate** of the vertex. The axis of symmetry uses the **x-coordinate**.`],
  solution:[`x-intercepts: ${r1} and ${r2}. y-intercept: ${yint}.`,`Vertex: $${pair(h,k)}$, so the ${word} value is ${k} and the axis of symmetry is $x = ${h}$.`,`Statement ${'ABCD'[bad]} does not match the graph.`]}
}

/* ---------- 5. Identify the parent function from an equation ---------- */
function q5(r:Rng):Omit<Question,'n'|'id'>{
 const fam=int(r,0,3),A=nonzero(r,-4,4),B=nonzero(r,-9,9),h=nonzero(r,-5,5),k=nonzero(r,-6,6),c=(int(r,11,89)/10)
 const forms:string[][]=[
  [`y = ${term(A,'x^2')}${signedX(B)} + ${c}`,`y = ${c} - ${term(Math.abs(A),'x^2')}`,`y = ${vertexForm(A,h,k)}`],
  [`y = ${term(A)} + ${c}`,`y = ${k} - \\frac{2}{3}x`,`y = ${A===1?'':A===-1?'-':A}(${shiftX(h)})${signed(k)}`],
  [`y = ${term(A,'x^3')}${signedX(B)}`,`y = (${shiftX(h)})^3${signed(k)}`,`y = ${c} - x^3`],
  [`y = ${vertexForm(A,h,k,'abs')}`,`y = -${absTex(`${term(Math.abs(A))}${signed(B)}`)}`,`y = ${c} + ${absTex(shiftX(h))}`]]
 const families=['Quadratic','Linear','Cubic','Absolute value']
 const eq=pick(r,forms[fam])
 const why=['The highest power of $x$ is 2.','The highest power of $x$ is 1 (no exponent and no absolute value bars).','The highest power of $x$ is 3.','$x$ is inside absolute value bars.'][fam]
 return {prompt:`Identify the parent function of $${eq}$.`,givens:[],choices:families.map(text=>({text})),answer:fam,rule:'functions',
  desmosHints:[`Type $${eq}$ into Desmos. Zoom out (the − button) if you need to see more of the graph.`,'Look at the shape. A straight line is linear, a U is quadratic, a V is absolute value, and an S-shaped curve is cubic.'],
  hints:['Ignore the numbers that stretch or shift the graph. Look at what is done to $x$.','Look for an exponent on $x$ (2 or 3), absolute value bars, or neither.'],
  solution:[why,`The parent function is ${families[fam].toLowerCase()}: $y = ${['x^2','x','x^3','|x|'][fam]}$.`]}
}

/* ---------- 6. Solve a formula for a variable, then use it ---------- */
function q6(r:Rng):Omit<Question,'n'|'id'>{
 if(r()<0.5){
  const ctx=pick(r,[
   {out:'t',v:'w',intro:'The time a crosswalk signal stays on is given by',def:'where $t$ is the time in seconds and $w$ is the width of the street in feet',ask:(o:number)=>`Solve the formula for $w$, then find the width of a street whose signal stays on for ${o} seconds.`,unit:'ft'},
   {out:'h',v:'d',intro:'A sunflower seedling’s height is given by',def:'where $h$ is the height in inches and $d$ is the number of days since it sprouted',ask:(o:number)=>`Solve the formula for $d$, then find how many days it takes to reach ${o} inches.`,unit:'days'},
  ] as const)
  const k=pick(r,[2,3,4,5,6,8]),c=int(r,1,4),x0=k*int(r,3,12),o=x0/k+c
  const f=(t:string,val:number):Choice=>({text:`$${ctx.v} = ${t}$; ${dec(val)} ${ctx.unit}`})
  const {choices,answer}=place(r,[f(`${k}${ctx.out} - ${k*c}`,x0),f(`${k}${ctx.out} - ${c}`,k*o-c),f(`${k}${ctx.out}`,k*o),f(`\\frac{1}{${k}}${ctx.out} - ${c}`,o/k-c)])
  return {prompt:`${ctx.intro} $${ctx.out} = \\frac{1}{${k}}${ctx.v} + ${c}$, ${ctx.def}. ${ctx.ask(o)}`,givens:[],choices,answer,rule:'literal',
   desmosHints:[`Type the formula into Desmos using $y$ for $${ctx.out}$ and $x$ for $${ctx.v}$: $y = \\frac{1}{${k}}x + ${c}$.`,`Type each answer's formula the same way ($y$ for $${ctx.out}$, $x$ for $${ctx.v}$). The correct one lands exactly on top of your first line.`,`Type $y = ${o}$ and tap where it crosses your line. The x-value is the answer. Zoom out (the − button) if you need to see more of the graph.`],
   hints:[`Undo the $+ ${c}$ first: subtract ${c} from both sides.`,`Then multiply **both** sides by ${k}. Every term on that side gets multiplied.`],
   solution:[`$${ctx.out} - ${c} = \\frac{1}{${k}}${ctx.v}$`,`$${ctx.v} = ${k}(${ctx.out} - ${c}) = ${k}${ctx.out} - ${k*c}$`,`$${ctx.v} = ${k}(${o}) - ${k*c} = ${x0}$ ${ctx.unit}`]}
 }
 const ctx=pick(r,[
  {out:'C',v:'m',text:(rate:string,fee:number)=>`A taxi company charges $C = ${rate}m + ${fee}$, where $C$ is the cost in dollars and $m$ is the number of miles.`,ask:(o:string)=>`Solve the formula for $m$, then find how many miles you can ride for \\$${o}.`,unit:'miles'},
  {out:'C',v:'v',text:(rate:string,fee:number)=>`A climbing gym charges $C = ${rate}v + ${fee}$, where $C$ is the cost in dollars and $v$ is the number of visits.`,ask:(o:string)=>`Solve the formula for $v$, then find the number of visits for a total cost of \\$${o}.`,unit:'visits'},
 ] as const)
 const rate=pick(r,[2,3,4,2.5]),fee=int(r,3,9),x0=int(r,4,15),o=rate*x0+fee,rs=money(rate),os=money(o)
 const f=(t:string,val:number):Choice=>({text:`$${ctx.v} = ${t}$; ${dec(val)} ${ctx.unit}`})
 const {choices,answer}=place(r,[f(`\\frac{C - ${fee}}{${rs}}`,x0),f(`\\frac{C}{${rs}} - ${fee}`,o/rate-fee),f(`\\frac{C + ${fee}}{${rs}}`,(o+fee)/rate),f(`${rs}C - ${fee}`,rate*o-fee)])
 return {prompt:`${ctx.text(rs,fee)} ${ctx.ask(os)}`,givens:[],choices,answer,rule:'literal',
  desmosHints:[`Type the formula into Desmos using $y$ for $C$ and $x$ for $${ctx.v}$: $y = ${rs}x + ${fee}$.`,`Type each answer's formula the same way ($y$ for $C$, $x$ for $${ctx.v}$). The correct one lands exactly on top of your first line.`,`Type $y = ${os}$ and tap where it crosses your line. The x-value is the answer. Zoom out (the − button) if you need to see more of the graph.`],
  hints:[`Subtract ${fee} from both sides first.`,`Then divide the **whole** side by ${rs}.`],
  solution:[`$C - ${fee} = ${rs}${ctx.v}$`,`$${ctx.v} = \\frac{C - ${fee}}{${rs}}$`,`$${ctx.v} = \\frac{${os} - ${fee}}{${rs}} = ${x0}$ ${ctx.unit}`]}
}

/* ---------- 7. Write an inequality from a situation ---------- */
function q7(r:Rng):Omit<Question,'n'|'id'>{
 const name=pick(r,names),kind=pick(r,['party','trip','earn'] as const)
 const F=kind==='earn'?pick(r,[10,25,30,35,40]):int(r,4,12)*5,rate=kind==='party'?pick(r,[4.5,5.5,6.5,7.25]):kind==='trip'?pick(r,[8,9.5,12,15]):pick(r,[12,15,18,20]),B=kind==='earn'?int(r,15,30)*10:int(r,10,25)*10
 const atMost=kind!=='earn',rs=money(rate)
 const story=kind==='party'?`A bowling alley charges a \\$${F} flat fee to reserve a lane for a party plus \\$${rs} for each guest. ${name} can spend **no more than** \\$${B}. Let $x$ be the number of guests.`
  :kind==='trip'?`A club pays \\$${F} for a bus to the science museum plus \\$${rs} per student for tickets. The club has **at most** \\$${B} to spend. Let $x$ be the number of students.`
  :`${name} earns \\$${rs} for each lawn mowed plus a one-time \\$${F} bonus from a neighbor. ${name} wants to earn **at least** \\$${B}. Let $x$ be the number of lawns.`
 const o=atMost?'\\le':'\\ge',not=atMost?'\\ge':'\\le'
 const c=(t:string):Choice=>({text:`$${t}$`})
 const {choices,answer}=place(r,[c(`${rs}x + ${F} ${o} ${B}`),c(`${rs}x + ${F} ${not} ${B}`),c(`${F}x + ${rs} ${o} ${B}`),c(`${F}x + ${rs} ${not} ${B}`)])
 return {prompt:`${story} Which inequality represents the situation?`,givens:[],choices,answer,rule:'inequality',
  desmosHints:['Type each answer choice into Desmos on its own line. Each one shades the values of $x$ that make it true. Zoom out (the − button) if you need to see more of the graph.',`Which shading makes sense? ${atMost?`A small number of ${kind==='party'?'guests':'students'} should fit the budget, and a huge number should not.`:'A huge number of lawns should reach the goal, and a very small number should not.'}`,`Still two choices left? Pick a number in the shaded part and work out the real ${atMost?'cost':'earnings'} for that many. Does it really ${atMost?`stay at or under \\$${B}`:`reach \\$${B}`}?`],
  hints:['The amount that is charged (or earned) **for each** one is multiplied by $x$. The one-time amount is added once.',`"${atMost?'No more than / at most':'At least'}" means ${atMost?'less than or equal to ($\\le$)':'greater than or equal to ($\\ge$)'}.`],
  solution:[`Per item: $${rs}x$. One-time amount: $${F}$.`,`Total: $${rs}x + ${F}$.`,`"${atMost?'No more than':'At least'}" → $${o}$: $${rs}x + ${F} ${o} ${B}$`]}
}

/* ---------- 8. Line through a point, parallel or perpendicular ---------- */
function q8(r:Rng):Omit<Question,'n'|'id'>{
 const [n,d]=pick(r,[[1,2],[-1,2],[2,1],[-2,1],[1,3],[-1,3],[3,1],[-3,1],[2,3],[-2,3],[3,2],[-3,2]] as const),perp=r()<0.5
 const m:[number,number]=perp?[-d,n]:[n,d],other:[number,number]=perp?[n,d]:[-d,n]
 const den=Math.abs(m[1]),x1=den*nonzero(r,-2,2),y1=int(r,-6,6),b0=nonzero(r,-6,6)
 const bOf=(s:[number,number]):[number,number]=>[y1*s[1]-s[0]*x1,s[1]]
 const right=bOf(m),wrongSign:[number,number]=[y1*m[1]+m[0]*x1,m[1]]
 const seen=new Set<string>(),list:Choice[]=[]
 for(const [s,b] of [[m,right],[other,bOf(other)],[m,wrongSign],[m,[b0,1]],[m,[right[0]+2*right[1],right[1]]],[other,[b0,1]]] as [[number,number],[number,number]][]){const t=lineTex(s,b);if(seen.has(t)||list.length===4)continue;seen.add(t);list.push({text:`$${t}$`})}
 const {choices,answer}=place(r,list)
 const given=lineTex([n,d],[b0,1]),slope=fracTex(m[0],m[1])
 return {prompt:`Which is the equation of the line that passes through $${pair(x1,y1)}$ and is **${perp?'perpendicular':'parallel'}** to $${given}$?`,givens:[],choices,answer,rule:'parallel',
  desmosHints:[`Type the given line $${given}$ and the point $${pair(x1,y1)}$ into Desmos.`,`Type each answer choice. Find the one that is ${perp?'perpendicular to the given line (they cross at a square corner)':'parallel to the given line (they never meet)'} and goes through the point.`],
  hints:[perp?`Perpendicular slopes are **opposite reciprocals**: flip the fraction and change the sign.`:'Parallel lines have the **same** slope.',`Use $y - y_1 = m(x - x_1)$ with $m = ${slope}$ and the point $${pair(x1,y1)}$, or substitute into $y = mx + b$ to find $b$.`],
  solution:[`Given slope: $${fracTex(n,d)}$, so the new slope is $${slope}$.`,`$${y1} = ${slope}(${x1}) + b$ → $b = ${fracTex(right[0],right[1])}$`,`$${lineTex(m,right)}$`],desmos:[given]}
}

/* ---------- 9. Absolute value equation ---------- */
function q9(r:Rng):Omit<Question,'n'|'id'>{
 const a=pick(r,[1,2,3]),b=nonzero(r,-6,6),c=nonzero(r,-9,9),mode=pick(r,['two','two','none','one'] as const),m=int(r,1,8)
 const d=mode==='two'?m+c:mode==='none'?c-m:c
 const v=(num:number)=>fracTex(num,a),pairText=(p:number,q:number)=>{const [s,t]=[p/a,q/a].sort((x,y)=>x-y);return `$x = ${fracTex(Math.round(s*a),a)}, ${fracTex(Math.round(t*a),a)}$`}
 const left=`${absTex(`${term(a)}${signed(b)}`)}${signed(c)}`
 const lhs=`${left} = ${d}`
 const T=(t:string):Choice=>({text:t})
 let list:Choice[]
 if(mode==='two')list=[T(pairText(m-b,-m-b)),T(pairText(m+b,-m+b)),T(`$x = ${v(m-b)}$ only`),T('No solution')]
 else if(mode==='none')list=[T('No solution'),T(pairText(m-b,-m-b)),T('All real numbers'),T(`$x = ${v(-m-b)}$ only`)]
 else list=[T(`$x = ${v(-b)}$`),T(pairText(-b,b)),T('No solution'),T('All real numbers')]
 const {choices,answer}=place(r,list)
 return {prompt:`Solve: $${lhs}$`,givens:[],choices,answer,rule:'absolute',
  equationGraph:{lhsTex:left,rhsTex:String(d),intersections:(mode==='none'?[]:mode==='one'?[-b/a]:[(m-b)/a,(-m-b)/a]).map(x=>({x,y:d}))},
  desmosHints:[`Type the equation into Desmos exactly as written: $${lhs}$. Use the $|a|$ key for the absolute value bars.`,'Look at what Desmos draws, and read where each line crosses the x-axis. Those x-values are the solutions. If Desmos draws nothing, think about what that means.'],
  hints:[`Isolate the absolute value first: ${c>0?'subtract':'add'} ${Math.abs(c)} on both sides.`,'An absolute value can never be negative. If it equals a positive number, write two equations (positive and negative). If it equals 0, there is one equation.'],
  solution:[`$${absTex(`${term(a)}${signed(b)}`)} = ${d-c}$`,
   mode==='none'?`An absolute value cannot equal $${d-c}$. **No solution.**`
   :mode==='one'?`$${term(a)}${signed(b)} = 0$ → $x = ${v(-b)}$ (one solution)`
   :`$${term(a)}${signed(b)} = ${m}$ or $${term(a)}${signed(b)} = -${m}$ → $x = ${v(m-b)}$ or $x = ${v(-m-b)}$`]}
}

/* ---------- 10. Evaluate function notation (typed) ---------- */
function q10(r:Rng):Omit<Question,'n'|'id'>{
 const p=pick(r,[2,3,4,-2,-3]),q=nonzero(r,-6,6),c=int(r,-9,9),n=pick(r,[-1,-2,-3,-4]),name=pick(r,['f','g','h'])
 const value=p*n*n+q*n+c
 return {prompt:`Find the value of $${name}(${n})$ if $${name}(x) = ${term(p,'x^2')}${signedX(q)}${signed(c)}$.`,givens:[],choices:[],answer:-1,typed:{value,label:`${name}(${n}) =`},rule:'functions',desmos:[`${name}(x)=${term(p,'x^2')}${signedX(q)}${signed(c)}`,`${name}(${n})`],
  desmosHints:[`Type $${name}(x) = ${term(p,'x^2')}${signedX(q)}${signed(c)}$ into Desmos.`,`On the next line, type $${name}(${n})$. Desmos shows its value.`],
  hints:[`Replace every $x$ with $(${n})$, using parentheses.`,`Square first: $(${n})^2 = ${n*n}$, so the first term is $${p}\\cdot${n*n} = ${p*n*n}$.`],
  solution:[`$${name}(${n}) = ${p}(${n})^2 + ${q}(${n})${signed(c)}$`,`$= ${p*n*n}${signed(q*n)}${signed(c)}$`,`$= ${value}$`]}
}

/* ---------- 11. Absolute value inequality ---------- */
function q11(r:Rng):Omit<Question,'n'|'id'>{
 const a=pick(r,[1,2,3]);let x1=0,x2=0,b=0
 do{x1=int(r,-7,4);x2=x1+pick(r,[2,4,6,8]);b=a*(x1+x2)/2}while(b===0||x2>8)
 const c=a*(x2-x1)/2,op=pick(r,['\\ge','>','\\le','<']),isOr=op==='\\ge'||op==='>',lo=strict(op)?'<':'\\le',hi=strict(op)?'>':'\\ge'
 const and=`$${x1} ${lo} x ${lo} ${x2}$`,or=`$x ${lo} ${x1}$ or $x ${hi} ${x2}$`,half=`$x ${hi} ${x2}$`,wrong=`$x ${lo} ${-x2}$ or $x ${hi} ${-x1}$`
 const {choices,answer}=place(r,(isOr?[or,and,half,wrong]:[and,or,half,`$${-x2} ${lo} x ${lo} ${-x1}$`]).map(text=>({text})))
 const expr=`${term(a)}${signed(-b)}`
 return {prompt:`Solve the inequality: $${absTex(expr)} ${op} ${c}$`,givens:[],choices,answer,rule:'absolute',
  desmosHints:[`Type the inequality into Desmos exactly as written: $${absTex(expr)} ${op} ${c}$. Use the $|a|$ key for the absolute value bars.`,'Look at the shaded region and where each boundary line crosses the x-axis. One shaded band in the middle is an "and" answer; two shaded sides is an "or" answer. Dashed boundary lines mean $<$ or $>$; solid lines mean $\\le$ or $\\ge$.'],
  hints:[isOr?'"Greater than" absolute value → the expression is far from 0 in **either** direction: an **or** statement.':'"Less than" absolute value → the expression is trapped between two numbers: an **and** (between) statement.',`Solve $${expr} = ${c}$ and $${expr} = -${c}$ to find the two boundary values.`],
  solution:[isOr?`$${expr} ${op} ${c}$ or $${expr} ${flip(op)} -${c}$`:`$-${c} ${op} ${expr} ${op} ${c}$`,`Solve both equations: the boundaries are $x = ${x1}$ and $x = ${x2}$.`,isOr?`Answer: ${or}`:`Answer: ${and}`]}
}

/* ---------- 12. Multi-step equation (typed) ---------- */
function q12(r:Rng):Omit<Question,'n'|'id'>{
 const p=pick(r,[2,3,4,5]);let s=0;do{s=int(r,1,6)}while(s===p)
 const q=nonzero(r,-5,5),c=int(r,-9,9),N=nonzero(r,-12,12),x0=N/(p-s),t=N-p*q+c
 const lhs=`${p}(${shiftX(q)})${signed(c)}`,rhs=`${term(s)}${signed(t)}`
 return {prompt:`Solve the equation: $${lhs} = ${rhs}$`,givens:[],choices:[],answer:-1,typed:{value:x0,label:'x ='},rule:'literal',
  desmosHints:[`Graph the left side in Desmos: $y = ${lhs}$.`,`Graph the right side: $y = ${rhs}$.`,'Tap the point where the two lines cross. Its x-value is the answer. If it is not a whole number, type it as a fraction or with at least 2 decimal places. Zoom out (the − button) if you need to see more of the graph.'],
  hints:[`Distribute the ${p} first: $${p}x${signed(-p*q)}${signed(c)}$.`,`Get the $x$ terms on one side: subtract $${term(s)}$ from both sides.`],
  solution:[`$${p}x${signed(-p*q+c)} = ${rhs}$`,`$${term(p-s)} = ${t+p*q-c}$`,`$x = ${fracTex(N,p-s)}$`]}
}

/* ---------- 13. x-intercepts of a factorable quadratic ---------- */
function q13(r:Rng):Omit<Question,'n'|'id'>{
 let r1=0,r2=0;do{r1=nonzero(r,-8,6);r2=nonzero(r,-8,6)}while(r1===r2||r1===-r2)
 const B=-(r1+r2),C=r1*r2,fmt=(p:number,q:number)=>`$x = ${Math.min(p,q)}, ${Math.max(p,q)}$`
 const seen=new Set<string>(),list:Choice[]=[]
 for(const [p,q] of [[r1,r2],[-r1,-r2],[B,C],[r1,-r2],[-r1,r2],[r1+1,r2-1]]){const t=fmt(p,q);if(p===q||seen.has(t)||list.length===4)continue;seen.add(t);list.push({text:t})}
 const {choices,answer}=place(r,list)
 const eq=`x^2${signedX(B)}${signed(C)}`
 return {prompt:`Find the x-intercepts of $f(x) = ${eq}$.`,givens:[],choices,answer,rule:'quadratics',desmos:[`f(x)=${eq}`],
  desmosHints:[`Type $f(x) = ${eq}$ into Desmos.`,'Tap the curve. Gray points appear where it crosses the x-axis. Tap each one so it stays highlighted and shows its coordinates.','The x-intercepts are the x-values of those points, where $y = 0$.'],
  hints:[`Factor: find two numbers that multiply to ${C} and add to ${B}.`,'Set each factor equal to 0. The x-intercepts are where $f(x) = 0$.'],
  solution:[`$${eq} = (${shiftX(r1)})(${shiftX(r2)})$`,`$${shiftX(r1)} = 0$ or $${shiftX(r2)} = 0$`,`x-intercepts: $x = ${r1}$ and $x = ${r2}$`]}
}

/* ---------- 14. Falling object: h = −16t² + h₀ ---------- */
function q14(r:Rng):Omit<Question,'n'|'id'>{
 let h0=0;do{h0=int(r,15,90)*10+int(r,0,9)}while(Number.isInteger(Math.sqrt(h0/16)))
 const place2=(v:number)=>(Math.round(v*100)/100).toFixed(2),where=pick(r,['the top of a lookout tower','a bridge over a canyon','the edge of a cliff','a hot-air balloon'])
 const t=Math.sqrt(h0/16),vals=[t,Math.sqrt(h0/8),Math.sqrt(h0/4),h0/16]
 const {choices,answer}=place(r,vals.map(v=>({text:`${place2(v)} seconds`})))
 return {prompt:`A water balloon is dropped from ${where}. Its height is $y = -16t^2 + ${h0}$ feet after $t$ seconds. How long until it hits the ground? Round to the nearest hundredth of a second.`,givens:[],choices,answer,rule:'quadratics',desmos:[`y=-16x^2+${h0}`],
  desmosHints:[`Type $y = -16x^2 + ${h0}$ into Desmos. Here $x$ stands for the time $t$.`,'It hits the ground when the height $y$ is 0. Find the point on the graph with $y = 0$, the x-intercept $(x, 0)$ on the right side. Tap it to see its coordinates.','Round that x-value to the nearest hundredth.'],
  hints:['It hits the ground when the height is 0. Set $y = 0$.',`$0 = -16t^2 + ${h0}$ → $16t^2 = ${h0}$. Divide by 16, then take the square root.`],
  solution:[`$16t^2 = ${h0}$`,`$t^2 = ${dec(h0/16)}$`,`$t = \\sqrt{${dec(h0/16)}} \\approx ${place2(t)}$ seconds (time is positive)`]}
}

/* ---------- 15. Vertex (max/min) from vertex form ---------- */
function q15(r:Rng):Omit<Question,'n'|'id'>{
 let h=0,k=0;do{h=nonzero(r,-6,6);k=nonzero(r,-6,6)}while(Math.abs(h)===Math.abs(k))
 const a=pick(r,[-3,-2,-1,1,2,3]),word=a<0?'maximum (highest point)':'minimum (lowest point)'
 const {choices,answer}=place(r,[[h,k],[-h,k],[h,-k],[k,h]].map(([x,y])=>({text:`$${pair(x,y)}$`})))
 return {prompt:`Find the ${word} on the parabola modeled by $g(x) = ${vertexForm(a,h,k)}$.`,givens:[],choices,answer,rule:'quadratics',desmos:[`g(x)=${vertexForm(a,h,k)}`],
  desmosHints:[`Type $g(x) = ${vertexForm(a,h,k)}$ into Desmos.`,`Tap the ${a<0?'highest':'lowest'} point of the parabola to see its coordinates.`],
  hints:['In $y = a(x - h)^2 + k$ the vertex is $(h, k)$.',`Careful with the sign inside: $(${shiftX(h)})$ means $h = ${h}$.`],
  solution:[`Compare with $a(x - h)^2 + k$: $a = ${a}$, $h = ${h}$, $k = ${k}$.`,`$a ${a<0?'< 0':'> 0'}$, so the parabola opens ${a<0?'down and the vertex is the highest point':'up and the vertex is the lowest point'}.`,`Vertex: $${pair(h,k)}$`]}
}

/* ---------- 16. Slope from two points (typed) ---------- */
function q16(r:Rng):Omit<Question,'n'|'id'>{
 let x1=0,y1=0,x2=0,y2=0;do{x1=int(r,-8,8);y1=int(r,-8,8);x2=int(r,-8,8);y2=int(r,-8,8)}while(x1===x2||y1===y2||Math.abs(y2-y1)===Math.abs(x2-x1))
 return {prompt:`Find the slope of the line that passes through the points $${pair(x1,y1)}$ and $${pair(x2,y2)}$.`,givens:[],choices:[],answer:-1,typed:{value:(y2-y1)/(x2-x1),label:'m ='},rule:'lines',
  desmosHints:[`Line 1 in Desmos: subtract the y-values, $${y2} - (${y1})$.`,`Line 2: subtract the x-values in the same order, $${x2} - (${x1})$.`,'Line 3: divide the line 1 answer by the line 2 answer (type /). If Desmos shows a decimal, press the fraction button next to it to see a fraction.'],
  hints:['$m = \\frac{y_2 - y_1}{x_2 - x_1}$ (change in y over change in x).','Subtract in the same order on top and bottom. A fraction such as -3/4 is a fine answer.'],
  solution:[`$m = \\frac{${y2} - (${y1})}{${x2} - (${x1})}$`,`$= \\frac{${y2-y1}}{${x2-x1}} = ${fracTex(y2-y1,x2-x1)}$`]}
}

/* ---------- 17. How a changes a parabola in vertex form ---------- */
function q17(r:Rng):Omit<Question,'n'|'id'>{
 if(r()<0.4){
  const h=nonzero(r,-4,4),k=int(r,-5,5),a1=int(r,1,3),a2=a1+int(r,1,3)
  return {prompt:`A parabola is written $f(x) = a(${shiftX(h)})^2${signed(k)}$. When $a$ changes from ${a1} to ${a2}, by how much does the **y-intercept** increase?`,givens:[],choices:[],answer:-1,typed:{value:(a2-a1)*h*h,label:'Increase ='},rule:'quadratics',desmos:[`f(x)=a(${shiftX(h)})^2${signed(k)}`,`a=${a1}`],
   desmosHints:[`Type $f(x) = a(${shiftX(h)})^2${signed(k)}$ into Desmos and tap "add slider" for $a$.`,`Set $a = ${a1}$ (tap the number next to the slider and type it). Tap the y-intercept so it stays highlighted, and write down its y-value.`,`Change $a$ to $${a2}$ and read the y-intercept again. Subtract to find the increase.`],
   hints:['The y-intercept is $f(0)$. Substitute $x = 0$.',`$f(0) = a(${-h})^2${signed(k)} = ${h*h}a${signed(k)}$`],
   solution:[`$f(0) = ${h*h}a${signed(k)}$`,`a = ${a1}: $${h*h*a1+k}$. a = ${a2}: $${h*h*a2+k}$.`,`Increase: $${h*h*a2+k} - ${h*h*a1+k} = ${(a2-a1)*h*h}$`]}
 }
 const v=pick(r,['up','down','vertex'] as const)
 const ask=v==='vertex'?'What happens to the **y-value of the vertex** as $a$ increases?':`What happens to the **y-intercept** of the graph as $a$ ${v==='up'?'increases':'decreases'}?`
 const why='$f(0) = ah^2 + k$ and $h^2 > 0$'
 const list=v==='vertex'?['It stays the same, because the vertex is $(h, k)$ and $a$ does not change $k$.',`It increases, because ${why}.`,'It decreases, because the parabola gets narrower.','It depends on whether $h$ is positive or negative.']
  :v==='up'?[`It increases, because ${why}.`,'It stays the same, because $a$ does not change the vertex.','It decreases, because the parabola gets narrower.','It depends on whether $h$ is positive or negative.']
  :[`It decreases, because ${why}.`,'It stays the same, because $a$ does not change the vertex.','It increases, because the parabola gets wider.','It depends on whether $h$ is positive or negative.']
 const {choices,answer}=place(r,list.map(text=>({text})))
 return {prompt:`A function is written in vertex form, $f(x) = a(x - h)^2 + k$, where $a > 0$ and $h \\ne 0$. ${ask}`,givens:[],choices,answer,rule:'quadratics',desmos:['f(x)=a(x-2)^2','a=1'],
  desmosHints:['Type $f(x) = a(x - 2)^2$ into Desmos and tap "add slider" for $a$. Any $h \\ne 0$ works, so use 2. Let $k = 0$, since $k$ has no restrictions.',`Tap the ${v==='vertex'?'vertex':'y-intercept'} so it stays highlighted.`,`Slide $a$ ${v==='down'?'smaller':'bigger'} (keep it above 0) and watch the ${v==='vertex'?'vertex':'y-intercept'}.`],
  hints:['$a$ controls vertical stretches and shrinks.',v==='vertex'?'At the vertex $x = h$, so $(x - h)^2 = 0$, and $a \\cdot 0 = 0$ no matter how big or small $a$ is.':`If $a$ gets ${v==='up'?'bigger':'smaller'}, every y-value of $(x - h)^2$ is multiplied by a ${v==='up'?'bigger':'smaller'} number. That includes the y-intercept $f(0) = a \\cdot h^2 + k$, where $h^2$ is positive.`],
  solution:v==='vertex'?['The vertex of $f(x) = a(x - h)^2 + k$ is $(h, k)$ for every value of $a$.','So its y-value stays $k$; $a$ only makes the graph narrower or wider.']:['$f(0) = a(0 - h)^2 + k = ah^2 + k$.',`Because $h \\ne 0$, $h^2$ is positive, so $ah^2 + k$ ${v==='up'?'increases':'decreases'} as $a$ ${v==='up'?'increases':'decreases'}.`]}
}

/* ---------- 18. Linear model from a table ---------- */
function q18(r:Rng):Omit<Question,'n'|'id'>{
 const ctx=pick(r,[
  {thing:'The candle',x:'Time (hours), x',y:'Height (cm), y',xu:'hour',yu:'cm',rates:[1.5,2,3],step:2,end:'burn out',T:[11,12,13,14,15,16]},
  {thing:'The water in the tank',x:'Time (minutes), x',y:'Water (gallons), y',xu:'minute',yu:'gallons',rates:[4,5,6,8],step:2,end:'be empty',T:[12,14,15,16,18,20]},
  {thing:'The phone battery',x:'Time (hours), x',y:'Charge (%), y',xu:'hour',yu:'percent',rates:[10,12.5],step:1,end:'reach 0%',T:[]},
 ] as const)
 const rate=pick(r,ctx.rates),T=ctx.T.length?pick(r,ctx.T):100/rate,y0=rate*T,s=ctx.step
 const xs=Array.from({length:6},(_,i)=>i*s),ys=xs.map(x=>y0-rate*x)
 const table:Table={rowLabels:[ctx.x,ctx.y],columns:[xs.map(String),ys.map(dec)]}
 const mode=int(r,0,2),R=dec(rate),RS=dec(rate*s)
 const plot=`Type two points from the table into Desmos, such as $(0, ${dec(y0)})$ and $(${xs[1]}, ${dec(ys[1])})$. Zoom out (the − button) until you see them.`
 if(mode===2)return {prompt:`The table shows a situation that changes at a constant rate. Write a linear function for the data, then use it to predict when ${ctx.thing.toLowerCase()} will ${ctx.end}.`,givens:[],table,choices:[],answer:-1,typed:{value:T,label:'x =',unit:`${ctx.xu}s`},rule:'models',
  desmosHints:[plot,'Type a line $y = mx + b$ and tap "add slider" for $m$ and $b$. Slide them until the line passes through both points.','Tap where the line crosses the x-axis. That x-value is when it reaches 0.'],
  hints:[`Slope: each ${s===1?'':`${s} `}${ctx.xu}${s===1?'':'s'}, y drops by ${RS}${s===1?'':`, so each ${ctx.xu} it drops by ${R}`}. Start value: ${dec(y0)}.`,`Set $-${R}x + ${dec(y0)} = 0$ and solve for $x$.`],
  solution:[`$y = -${R}x + ${dec(y0)}$`,`$0 = -${R}x + ${dec(y0)}$ → $${R}x = ${dec(y0)}$`,`$x = ${dec(T)}$ ${ctx.xu}s`]}
 if(mode===0){const c=(t:string):Choice=>({text:`$${t}$`});const {choices,answer}=place(r,[c(`y = -${R}x + ${dec(y0)}`),c(s===1?`y = ${R}x + ${dec(y0)}`:`y = -${RS}x + ${dec(y0)}`),c(`y = ${dec(y0)}x - ${R}`),c(`y = ${R}x - ${dec(y0)}`)])
  return {prompt:'The table shows a situation that changes at a constant rate. Which linear function models the data?',givens:[],table,choices,answer,rule:'models',
   desmosHints:[plot,'Type each answer choice. Which line passes through both points?'],
   hints:[`Slope = change in y ÷ change in x. Compare two columns: $\\frac{${dec(ys[1])} - ${dec(ys[0])}}{${xs[1]} - ${xs[0]}}$.`,'The y-intercept is the y-value when $x = 0$.'],
   solution:[`$m = \\frac{${dec(ys[1]-ys[0])}}{${s}} = -${R}$`,`When $x = 0$, $y = ${dec(y0)}$, so $b = ${dec(y0)}$.`,`$y = -${R}x + ${dec(y0)}$`]}}
 const T2=(t:string):Choice=>({text:t})
 const {choices,answer}=place(r,[T2(`${ctx.thing} goes down ${R} ${ctx.yu} each ${ctx.xu}.`),T2(s===1?`${ctx.thing} goes up ${R} ${ctx.yu} each ${ctx.xu}.`:`${ctx.thing} goes down ${RS} ${ctx.yu} each ${ctx.xu}.`),T2(`${ctx.thing} starts at ${dec(y0)} ${ctx.yu}.`),T2(`${ctx.thing} will ${ctx.end} after ${dec(T)} ${ctx.xu}s.`)])
 return {prompt:`The table shows a situation that changes at a constant rate. A linear model is $y = -${R}x + ${dec(y0)}$. What does the **slope** mean in this situation?`,givens:[],table,choices,answer,rule:'models',
  desmosHints:[plot,`Type the model $y = -${R}x + ${dec(y0)}$. It goes through your points.`,`Type the point $(1, ${dec(y0-rate)})$ too. From $x = 0$ to $x = 1$, how much did $y$ change?`],
  hints:['The slope is a rate: change in y **per one** unit of x.','The y-intercept is the starting value, not the slope.'],
  solution:[`The slope is $-${R}$: y changes by $-${R}$ ${ctx.yu} for every 1 ${ctx.xu}.`,`So ${ctx.thing.toLowerCase()} goes down ${R} ${ctx.yu} each ${ctx.xu}.`]}
}

/* ---------- 19. True or false, with a counterexample ---------- */
function q19(r:Rng):Omit<Question,'n'|'id'>{
 const n=int(r,2,4),a=pick(r,[2,3]),k=int(r,2,5),h=int(r,2,5),s=int(r,0,5)
 const cases=[
  {claim:'When a function is reflected over the x-axis, every point on its graph moves to a new location.',truth:false,fx:`x^2 - ${n*n}`,gx:'g(x) = -f(x)',about:'A reflection over the x-axis, $-f(x)$, changes the sign of every y-value. The x-values stay the same.',good:`On $f(x) = x^2 - ${n*n}$, the point $(${n}, 0)$ stays at $(${n}, 0)$.`,bad:[`On $f(x) = x^2 - ${n*n}$, the point $(0, ${-n*n})$ stays at $(0, ${-n*n})$.`,`On $f(x) = |x|$, the point $(${n}, ${n})$ stays at $(${n}, ${n})$.`]},
  {claim:`When a function is translated up ${k} units, every point on its graph moves to a new location.`,truth:true,fx:'x^2',gx:`g(x) = f(x) + ${k}`,about:'A translation up, $f(x) + k$, adds $k$ to every y-value. The x-values stay the same.',good:'',bad:['On $f(x) = x^2$, the point $(0, 0)$ stays at $(0, 0)$.',`On $f(x) = |x|$, the point $(${k}, ${k})$ stays at $(${k}, ${k})$.`,`On $f(x) = x - ${k}$, the point $(${k}, 0)$ stays at $(${k}, 0)$.`]},
  {claim:`When a function is stretched vertically by a factor of ${a}, every point on its graph moves to a new location.`,truth:false,fx:`x - ${n}`,gx:`g(x) = ${a}f(x)`,about:'A vertical stretch, $a \\cdot f(x)$, multiplies every y-value by $a$. The x-values stay the same.',good:`On $f(x) = x - ${n}$, the point $(${n}, 0)$ stays at $(${n}, 0)$.`,bad:[`On $f(x) = x - ${n}$, the point $(0, ${-n})$ stays at $(0, ${-n})$.`,`On $f(x) = x - ${n}$, the point $(${n+1}, 1)$ stays at $(${n+1}, 1)$.`]},
  {claim:'When a function is reflected over the x-axis, its x-intercepts stay in the same place.',truth:true,fx:`x^2 - ${n*n}`,gx:'g(x) = -f(x)',about:'A reflection over the x-axis, $-f(x)$, changes the sign of every y-value. The x-values stay the same.',good:'',bad:[`On $f(x) = x^2 - ${n*n}$, the x-intercept $(${n}, 0)$ moves to $(${-n}, 0)$.`,`On $f(x) = |x| - ${n}$, the x-intercept $(${n}, 0)$ moves to $(${n}, ${-n})$.`,`On $f(x) = x - ${n}$, the x-intercept $(${n}, 0)$ moves to $(0, ${n})$.`]},
  {claim:`A vertical stretch by a factor of ${a} always moves the vertex of an absolute value graph.`,truth:false,fx:`|x - ${h}|`,gx:`g(x) = ${a}f(x)`,about:'A vertical stretch, $a \\cdot f(x)$, multiplies every y-value by $a$. The x-values stay the same.',good:`On $f(x) = |x - ${h}|$, the vertex $(${h}, 0)$ stays at $(${h}, 0)$.`,bad:[`On $f(x) = |x| + ${k}$, the vertex $(0, ${k})$ stays at $(0, ${k})$.`,`On $f(x) = |x - ${h}| + ${k}$, the vertex $(${h}, ${k})$ stays at $(${h}, ${k})$.`]},
  {claim:`Translating a function ${h} units right changes the x-coordinate of every point on its graph.`,truth:true,fx:'x^2',gx:`g(x) = f(x - ${h})`,about:'$h$ moves the graph horizontally: $f(x - h)$ moves every point $h$ units right, so the x-values change. The y-values stay the same.',good:'',bad:['On $f(x) = x^2$, the vertex $(0, 0)$ keeps its x-coordinate.',`On $f(x) = ${s+1}$, the point $(0, ${s+1})$ keeps its x-coordinate.`,`On $f(x) = |x|$, the point $(${h}, ${h})$ keeps its x-coordinate.`]},
 ]
 const c=pick(r,cases)
 const list:Choice[]=c.truth?[{text:'True.'},...c.bad.slice(0,3).map(b=>({text:`False. Counterexample: ${b}`}))]
  :[{text:`False. Counterexample: ${c.good}`},{text:'True.'},...c.bad.map(b=>({text:`False. Counterexample: ${b}`}))]
 const {choices,answer}=place(r,list)
 return {prompt:`Decide if the statement is True or False. If False, choose a correct counterexample.\n**“${c.claim}”**`,givens:[],choices,answer,rule:'transformations',
  desmosHints:[`Type $f(x) = ${c.fx}$ into Desmos (or a function from an answer choice).`,`On the next line, type $${c.gx}$.`,'Compare the two graphs. Tap the point from each answer choice on both graphs: did it move? Then decide if the statement is true or false.'],
  hints:[c.about,'A counterexample must really break the statement: check that the point truly stays (or truly changes).'],
  solution:c.truth?['The statement is **true**.','Each proposed counterexample fails: apply the transformation to that point and it does move (or its x-coordinate does change).']:['The statement is **false**.',`Counterexample: ${c.good}`,'A point with y = 0 (on the x-axis) is not moved by a reflection over the x-axis or by a vertical stretch, because $-0 = 0$ and $a \\cdot 0 = 0$.']}
}

/* ---------- 20. Find the error in a description of an absolute value graph ---------- */
function q20(r:Rng):Omit<Question,'n'|'id'>{
 const [A,B]=shuffle(r,names).slice(0,2),a=pick(r,[2,3,4,-2,-3]);let h=0,k=0;do{h=nonzero(r,-6,6);k=nonzero(r,-6,6)}while(Math.abs(k)===Math.abs(a))
 const err=pick(r,['h','h','k','none'] as const)
 const hd=(x:number)=>x>0?`right ${x}`:`left ${-x}`,kd=(y:number)=>y>0?`up ${y}`:`down ${-y}`
 const ch=err==='h'?-h:h,ck=err==='k'?-k:k
 const claim=`the parent function $y = |x|$${a<0?' reflected over the x-axis,':''} stretched vertically by ${Math.abs(a)}, shifted ${hd(ch)}, and shifted ${kd(ck)}`
 const choiceNone=`${A} is correct. The vertex is $${pair(ch,ck)}$.`
 const choiceH=`${B} is correct. ${A} reversed the horizontal shift: it is ${hd(err==='h'?h:-h)}. The vertex is $${pair(err==='h'?h:-h,ck)}$.`
 const choiceK=`${B} is correct. ${A} reversed the vertical shift: it is ${kd(err==='k'?k:-k)}. The vertex is $${pair(ch,err==='k'?k:-k)}$.`
 const choiceA=`${B} is correct. The stretch is by ${Math.abs(k)}, not ${Math.abs(a)}. The vertex is $${pair(h,k)}$.`
 const ordered=err==='none'?[choiceNone,choiceH,choiceK,choiceA]:err==='h'?[choiceH,choiceNone,choiceK,choiceA]:[choiceK,choiceNone,choiceH,choiceA]
 const {choices,answer}=place(r,ordered.map(text=>({text})))
 return {prompt:`${A} says the graph of $f(x) = ${vertexForm(a,h,k,'abs')}$ is ${claim}. ${B} disagrees. Who is correct?`,givens:[],choices,answer,rule:'transformations',desmos:[`f(x)=${vertexForm(a,h,k,'abs')}`],
  desmosHints:[`Type the parent $y = |x|$ and $f(x) = ${vertexForm(a,h,k,'abs')}$ into Desmos.`,'Look: did the V flip upside down? Did it get steeper? Tap each vertex: which way did it move, and how far? Then check each description.'],
  hints:['In $f(x) = a|x - h| + k$, the vertex is $(h, k)$.',`Inside the bars, $${shiftX(h)}$ moves the graph the **opposite** way of the sign you see: it moves ${hd(h)}.`],
  solution:[`$a = ${a}$: ${a<0?'reflect over the x-axis and ':''}stretch vertically by ${Math.abs(a)}.`,`$h = ${h}$: shift ${hd(h)}. $k = ${k}$: shift ${kd(k)}.`,`Vertex: $${pair(h,k)}$. ${err==='none'?`${A} is correct.`:`${B} is correct.`}`]}
}

/* ---------- 21. Write a transformed function g(x) ---------- */
function q21(r:Rng):Omit<Question,'n'|'id'>{
 const abs=r()<0.6,f=abs?'|x|':'x^2',mode=pick(r,['stretch','stretch','shift','reflect'] as const),k=nonzero(r,-5,5)
 const [an,ad]=pick(r,[[2,1],[3,1],[4,1],[1,2],[1,3]] as const),aT=fracTex(an,ad),aw=ad===1?`${an}`:`\\frac{${an}}{${ad}}`
 const wrap=(inner:string)=>abs?absTex(inner):`(${inner})^2`
 const c=(t:string):Choice=>({text:`$g(x) = ${t}$`})
 let list:Choice[],ask:string
 if(mode==='stretch'){ask=`a vertical ${ad===1?'stretch':'shrink'} by a factor of $${aT}$`;list=[c(`${aT}${f}`),c(`${f} + ${aT}`),c(wrap(`x + ${aT}`)),c(`${fracTex(ad,an)}${f}`)]}
 else if(mode==='shift'){ask=`a vertical ${ad===1?'stretch':'shrink'} by a factor of $${aT}$, then a translation ${k>0?'up':'down'} ${Math.abs(k)} units`;list=[c(`${aT}${f}${signed(k)}`),c(`${aT}(${f}${signed(k)})`),c(`${aT}${wrap(shiftX(-k))}`),c(`${f}${signed(k)}`)]}
 else {ask=`a reflection over the x-axis and a vertical ${ad===1?'stretch':'shrink'} by a factor of $${aT}$`;list=[c(`-${aT}${f}`),c(`${aT}${f}`),c(`${f} - ${aT}`),c(`-${f} + ${aT}`)]}
 const {choices,answer}=place(r,list)
 return {prompt:`Given $f(x) = ${f}$, which function $g(x)$ represents ${ask}?`,givens:[],choices,answer,rule:'transformations',
  desmosHints:[`Type the parent $f(x) = ${f}$ into Desmos.`,'Type each answer choice on its own line and compare it to the parent: steeper is a stretch, wider is a shrink, upside down is a reflection, and moved up or down is a translation.'],
  hints:['A vertical stretch or shrink multiplies the **whole output**: $g(x) = a \\cdot f(x)$.',mode==='shift'?'Stretch first, then add or subtract outside: $a\\,f(x) + k$.':mode==='reflect'?'A reflection over the x-axis makes the output negative: $-f(x)$.':'Adding a number shifts the graph; it does not stretch it.'],
  solution:[`Vertical ${ad===1?'stretch':'shrink'} by $${aw}$: $${aT}\\cdot f(x)$.`,mode==='shift'?`Then ${k>0?'up':'down'} ${Math.abs(k)}: $g(x) = ${aT}${f}${signed(k)}$`:mode==='reflect'?`Reflect: $g(x) = -${aT}${f}$`:`$g(x) = ${aT}${f}$`]}
}

/* ---------- 22. Vertex form from a graph ---------- */
function q22(r:Rng):Omit<Question,'n'|'id'>{
 const a=pick(r,[1,-1,2,-2,0.5,-0.5]),h=nonzero(r,-3,3);let k=0;do{k=nonzero(r,-4,4)}while(a>0&&k>2||a<0&&k<-2)
 const other=Math.abs(a)===1?a*2:Math.abs(a)===2?a/2:a*4
 const pts:PlanePoint[]=[{x:h,y:k}];for(const dx of [-2,-1,1,2]){const y=k+a*dx*dx;if(Math.abs(y)<=6&&Number.isInteger(y)&&Math.abs(h+dx)<=6)pts.push({x:h+dx,y})}
 const c=(A:number,H:number,K:number):Choice=>({text:`$y = ${vertexForm(A,H,K)}$`})
 const {choices,answer}=place(r,[c(a,h,k),c(a,-h,k),c(a,h,-k),c(other,h,k)])
 return {prompt:'Which equation, in vertex form $y = a(x - h)^2 + k$, matches the parabola shown?',givens:[],graph:{kind:'plane',range:6,curves:[{kind:'quad',a,h,k,tone:'blue'}],points:pts},choices,answer,rule:'quadratics',
  desmosHints:['Type each answer choice into Desmos on its own line.','Compare each one with the graph in the problem. Tap its vertex and check the points shown. Which one matches?'],
  hints:['Read the vertex $(h, k)$ from the graph.','Find $a$: from the vertex, move right 1. How far up or down is the graph? That distance (with its sign) is $a$.'],
  solution:[`Vertex: $${pair(h,k)}$, so $h = ${h}$ and $k = ${k}$.`,`One unit right of the vertex, the graph is at $y = ${k+a}$: a change of $${dec(a)}$, so $a = ${Number.isInteger(a)?a:fracTex(Math.round(a*2),2)}$.`,`$y = ${vertexForm(a,h,k)}$`]}
}

const generators=[q1,q2,q3,q4,q5,q6,q7,q8,q9,q10,q11,q12,q13,q14,q15,q16,q17,q18,q19,q20,q21,q22]
/** One review generator (1–22), for other widgets that reuse a concept (1st Semester Extra Practice). */
export const eocGenerator=(n:number)=>generators[n-1]
/** Deterministic: the same seed, question number and version always give the same problem. */
export function reviewQuestion(n:number,seed:number,version:number):Question{
 const r=seededRng(((seed>>>0)^Math.imul(n,0x9E3779B1)^Math.imul(version+1,0x85EBCA6B))>>>0)
 return {...generators[n-1](r),n,id:`${n}-${version}`}
}

/** Accepts integers, decimals and fractions (e.g. -3/4). Decimals for non-terminating values are accepted to the hundredth. */
export function parseTyped(input:string):number|null{
 const s=input.replace(/[−–]/g,'-').replace(/\s+/g,'').replace(/^[a-z]\(?-?\d*\)?=/i,'').replace(/^(x|m|y)=/i,'')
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
