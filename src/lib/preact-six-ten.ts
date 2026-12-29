// PreACT Practice Lab · Skills 6–10 (December 9, 2026). Original question types parallel to PreACT questions 6–10:
// midpoint/endpoint, quadrant of an intersection, angles formed by three diameters, graphs of linear inequalities and
// correlation in scatterplots. Same lab design as preact-five (three-in-a-row gold per skill). No test wording or diagrams.
export const preactSixTitle='PreACT Practice Lab · Skills 6–10'
export const preactSixRound='PREACT MARCH MADNESS · ROUND 2'
export const preactSixSkill='Find midpoints and endpoints, locate quadrants, find angles formed by diameters, match linear inequalities to their graphs and recognize correlation in scatterplots.'
export const preactSixSkills=['Midpoints and endpoints','Quadrants','Angles formed by diameters','Graphs of linear inequalities','Scatterplots and correlation']
export const preactSixInfo=[
 {label:'Skills',value:'Five question types like PreACT questions 6–10: midpoints and endpoints, quadrants, angles formed by diameters, graphs of linear inequalities and correlation in scatterplots.'},
 {label:'Scoring',value:'Gold stars out of 5. Each correct answer in a row earns a blue star; three blue stars in a row on a skill become its permanent gold star. A miss resets only that skill’s run.'},
 {label:'Special Features',value:'New versions after misses, free navigation, worked feedback, scratch paper, real Desmos and seven-day local resume.'},
] as const

export type Point=[number,number]
export type InequalityFigure={kind:'inequality';m:number;b:number;above:boolean;strict:boolean}
export type ScatterFigure={kind:'scatter';points:Point[]}
/** angles: the six sector angles counterclockwise from `start` degrees; labels: text inside each sector (null = blank). */
export type DiameterFigure={kind:'diameters';start:number;angles:number[];labels:(string|null)[]}
export type SixFigure={kind:'quadrants'}|DiameterFigure|InequalityFigure|ScatterFigure
export type SixQuestion={id:string;prompt:string;givens:string[];choices:string[];answer:number;solution:string[];figure?:SixFigure;choiceFigures?:(InequalityFigure|ScatterFigure)[];variant:string;data:Record<string,unknown>}

const pt=(p:Point)=>`(${p[0]},${p[1]})`
const roman=['I','II','III','IV']
export const quadrantOf=([x,y]:Point)=>x>0?(y>0?0:3):(y>0?1:2)
/** Boundary line text: y = mx + b with the slope as an integer or ±1/2. */
export function lineTex(m:number,b:number){
 const slope=m===1?'x':m===-1?'-x':m===0.5?'\\frac{1}{2}x':m===-0.5?'-\\frac{1}{2}x':`${m}x`
 return `${slope}${b>0?'+'+b:b<0?String(b):''}`
}
export const relTex=(above:boolean,strict:boolean)=>above?(strict?'>':'\\ge'):(strict?'<':'\\le')
export const inequalityTex=(f:InequalityFigure)=>`y ${relTex(f.above,f.strict)} ${lineTex(f.m,f.b)}`
/** Pearson correlation coefficient. */
export function correlation(points:Point[]){
 const n=points.length,mx=points.reduce((s,p)=>s+p[0],0)/n,my=points.reduce((s,p)=>s+p[1],0)/n
 let sxy=0,sxx=0,syy=0;for(const [x,y] of points){sxy+=(x-mx)*(y-my);sxx+=(x-mx)**2;syy+=(y-my)**2}
 return sxy/Math.sqrt(sxx*syy)
}

export function preactSixQuestion(topic:number,version:number,seed:number):SixQuestion{
 let state=(Math.imul(seed+topic*104729+version*7919,16807)>>>0)||1
 const next=(n:number)=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%n}
 const rand=()=>next(1_000_000)/1_000_000
 const q:SixQuestion={id:`six-${topic}-${version}-${seed}`,prompt:'',givens:[],choices:[],answer:0,solution:[],variant:'',data:{}}
 let correct='',distractors:string[]=[],fixed=false,figures:(InequalityFigure|ScatterFigure)[]|null=null
 const mode=(n:number)=>(seed+version)%n

 if(topic===0){
  // Midpoints: a missing endpoint (the PreACT type), a midpoint, or the far endpoint
  const m=mode(4),contexts=['A robot moves at a constant speed along a straight path.','A drone flies in a straight line at a constant speed.','A hiker walks a straight trail at a steady pace.','A boat travels in a straight line at a constant speed.'],intro=contexts[next(4)]
  const nz=(lo:number,hi:number)=>{const v=lo+next(hi-lo+1);return next(2)?v:-v}
  const M:Point=[4+next(28),4+next(36)],vertical=m===0,horizontal=m===1&&next(2)===0
  const d:Point=vertical?[0,nz(3,12)]:horizontal?[nz(3,12),0]:[nz(2,11),nz(2,11)]
  const E:Point=[M[0]+d[0],M[1]+d[1]],S:Point=[M[0]-d[0],M[1]-d[1]]
  q.data={mode:m,M,E,S,d};q.variant=['missing-start-vertical','missing-start','midpoint','missing-stop'][m]
  // Teacher, Dec 29 2026: give the midpoint formula as fractions, then solve x and y one at a time (no subtraction inside ordered pairs).
  const plus=(v:number)=>v<0?String(v):`+${v}`,paren=(v:number)=>v<0?`(${v})`:String(v)
  const formula=['Use the **midpoint formula**:',`$M=\\left(\\dfrac{x_1+x_2}{2},\\ \\dfrac{y_1+y_2}{2}\\right)$`]
  // Missing endpoint: (known + unknown)/2 = midpoint → known + unknown = 2·midpoint → unknown = 2·midpoint − known
  const solveFor=(axis:'x'|'y',known:number,mid:number,unknownFirst:boolean)=>{const sum=unknownFirst?`${axis}${plus(known)}`:`${known}+${axis}`
   return `**${axis}:** $\\dfrac{${sum}}{2}=${mid}$  →  $${sum}=${2*mid}$  →  $${axis}=${2*mid-known}$`}
  const missing=(word:string,K:Point,unknownFirst:boolean,answer:Point)=>[...formula,`Let the **${word}** be $(x,\\ y)$.`,'Solve for x and y **one at a time**: multiply both sides by 2, then get the letter alone.',solveFor('x',K[0],M[0],unknownFirst),solveFor('y',K[1],M[1],unknownFirst),`So the **${word}** is $${pt(answer)}$.`,'Check: the average of the start and stop coordinates is the midpoint.']
  if(m<2){
   q.prompt=`${intro} Its midpoint is ${pt(M)} and its stopping point is ${pt(E)}. Which point is its starting point?`
   correct=pt(S);distractors=[pt([E[0],-E[1]]),pt([M[0],-M[1]]),pt([d[0]||M[0],d[1]||M[1]]),pt([E[0]+d[0],E[1]+d[1]]),pt([-E[0],-E[1]]),pt([M[0]-d[1],M[1]-d[0]]),pt([S[0]+1,S[1]-1])]
   q.solution=missing('starting point',E,true,S)
  }else if(m===2){
   q.prompt=`${intro} It starts at ${pt(S)} and stops at ${pt(E)}. Which point is the midpoint of its path?`
   correct=pt(M);distractors=[pt([E[0]-S[0],E[1]-S[1]]),pt([(E[0]-S[0])/2,(E[1]-S[1])/2]),pt([S[0]+E[0],S[1]+E[1]]),pt([M[1],M[0]]),pt([M[0]+d[0],M[1]-d[1]]),pt([M[0]+1,M[1]+1])]
   const avg=(axis:'x'|'y',a:number,b:number)=>`**${axis}:** $\\dfrac{${a}+${paren(b)}}{2}=\\dfrac{${a+b}}{2}=${(a+b)/2}$`
   q.solution=[...formula,'**Add** the two x-values and divide by 2. Do the same for the y-values.',avg('x',S[0],E[0]),avg('y',S[1],E[1]),`So the **midpoint** is $${pt(M)}$.`]
  }else{
   q.prompt=`${intro} It starts at ${pt(S)} and passes its midpoint at ${pt(M)}. Which point is its stopping point?`
   correct=pt(E);distractors=[pt([S[0],-S[1]]),pt([M[0]-S[0],M[1]-S[1]]),pt([2*S[0]-M[0],2*S[1]-M[1]]),pt([(S[0]+M[0])/2,(S[1]+M[1])/2]),pt([-S[0],-S[1]]),pt([E[0]+1,E[1]-1])]
   q.solution=missing('stopping point',S,false,E)
  }
  distractors=distractors.filter(c=>!/\./.test(c))
 }

 if(topic===1){
  const m=mode(4),mag=()=>1+next(9),a=next(2)?mag():-mag(),b=next(2)?mag():-mag(),quad=quadrantOf([a,b])
  q.figure={kind:'quadrants'};q.data={mode:m,a,b,quad};q.variant=['line-intersection','point','choose-lines','signs'][m]
  const signLines=['Quadrant I: $x>0,\\ y>0$ · Quadrant II: $x<0,\\ y>0$','Quadrant III: $x<0,\\ y<0$ · Quadrant IV: $x>0,\\ y<0$']
  if(m===0){q.prompt='In which quadrant do these two lines intersect?';q.givens=[`x=${a}`,`y=${b}`];q.solution=['The vertical line x = a contains every point whose x-coordinate is a. The horizontal line y = b contains every point whose y-coordinate is b.','So the two lines cross at the point (a, b).',`$(${a},${b})$`,...signLines,`$\\Rightarrow\\ \\mathrm{${roman[quad]}}$`]}
  else if(m===1){q.prompt='In which quadrant is this point?';q.givens=[pt([a,b])];q.solution=['The signs of the coordinates decide the quadrant.',...signLines,`$${pt([a,b])}\\ \\Rightarrow\\ \\mathrm{${roman[quad]}}$`]}
  else if(m===3){const words=(v:number)=>v>0?'positive':'negative';q.prompt=`A point has a ${words(a)} x-coordinate and a ${words(b)} y-coordinate. In which quadrant is the point?`;q.solution=['The signs of the coordinates decide the quadrant.',...signLines,`$\\Rightarrow\\ \\mathrm{${roman[quad]}}$`]}
  if(m!==2){correct=`\\mathrm{${roman[quad]}}`;distractors=roman.filter((_,i)=>i!==quad).map(r=>`\\mathrm{${r}}`);fixed=true}
  else{
   const x=Math.abs(a),y=Math.abs(b),pairs:Point[]=[[x,y],[-x,y],[-x,-y],[x,-y]]
   q.prompt=`Which pair of lines intersects in Quadrant ${roman[quad]}?`;correct=`x=${pairs[quad][0]},\\ y=${pairs[quad][1]}`;distractors=pairs.filter((_,i)=>i!==quad).map(p=>`x=${p[0]},\\ y=${p[1]}`)
   q.solution=['The lines x = a and y = b cross at the point (a, b).',...signLines,`$\\mathrm{${roman[quad]}}:\\ ${correct}$`]
  }
 }

 if(topic===2){
  // Three diameters make six angles: vertical angles are equal and the three different angles add to 180°
  let a=0,b=0,c=0
  for(let i=0;i<50;i++){a=30+next(51);b=30+next(51);c=180-a-b;if(c>=28&&c<=110&&new Set([a,b,c]).size===3&&Math.abs(a-b)>=6&&Math.abs(b-c)>=6&&Math.abs(a-c)>=6)break}
  const sectors=[a,b,c,a,b,c],m=mode(3),k=next(6),labels:(string|null)[]=Array(6).fill(null)
  let given:number[]=[],x=0
  if(m===0){given=[k,(k+2)%6];x=(k+4)%6}        // like the PreACT figure: x is across from the blank angle between the two given angles
  else if(m===1){given=[k,(k+1)%6];x=(k+2)%6}   // x completes a straight angle with the two given angles
  else{given=[k,(k+1)%6];x=(k+3)%6}             // x is vertical to a given angle
  for(const g of given)labels[g]=`${sectors[g]}°`;labels[x]='x'
  const answer=sectors[x],[g1,g2]=given.map(g=>sectors[g])
  q.figure={kind:'diameters',start:next(60),angles:sectors,labels};q.data={mode:m,sectors,given,x,answer};q.variant=['across-from-gap','straight-line','vertical'][m]
  q.prompt='A circle with 3 diameters is shown. The measures of some of the angles are given. What is the measure of the angle labeled x?'
  correct=`${answer}^\\circ`
  distractors=[180-g1-g2,g1+g2,360-g1-g2,g1,g2,180-g1,180-g2,Math.abs(g1-g2),90-Math.abs(g1-g2)].filter(v=>v>0&&v<360).map(v=>`${v}^\\circ`)
  // Key words in bold for vocabulary emphasis (teacher, Dec 29 2026)
  q.solution=['**Diameter** = **straight line**: the three angles side by side along one diameter add to **180°**.','**Vertical angles** are across the center from each other, so they are **equal**.',...(m===2?['Angle x and a given angle are **vertical angles**, so they are equal.',`$x=${answer}^\\circ$`]:m===0?['The blank angle between the two given angles and angle x are **vertical angles**, so they are equal.',`$x=180^\\circ-${g1}^\\circ-${g2}^\\circ=${answer}^\\circ$`]:['Angle x and the two given angles sit side by side along one **diameter**.',`$x=180^\\circ-${g1}^\\circ-${g2}^\\circ=${answer}^\\circ$`])]
 }

 if(topic===3){
  const m=mode(4),slopes=[-3,-2,-1,-0.5,0.5,1,2,3],slope=slopes[next(8)],intercept=(next(2)?1:-1)*(1+next(4)),above=next(2)===0,strict=next(4)===0
  const f:InequalityFigure={kind:'inequality',m:slope,b:intercept,above,strict}
  const flip=(g:Partial<InequalityFigure>):InequalityFigure=>({...f,...g})
  q.data={mode:m,figure:f};q.variant=['sign-conditions','match-graph','read-graph','test-point'][m]
  const rel=relTex(above,strict),shade=above?'above':'below'
  const why=[`For $y ${rel} \\ldots$, **shade ${shade}** the line.`,strict?'**Dashed line**: points on the line are **not solutions**.':'**Solid line**: points on the line **are solutions**.']
  const slopeTex=slope===0.5?'\\frac{1}{2}':slope===-0.5?'-\\frac{1}{2}':String(slope)
  const form=['It is **linear** and in **slope-intercept form** $y=mx+b$.',`**Slope**: $m=${slopeTex}$`,`**y-intercept**: $b=${intercept}$, where the line crosses the **y-axis**.`]
  if(m===0){
   const pos=slope>0,npos=intercept>0
   q.prompt=`Which graph shows $y ${rel} px+n$ for a ${pos?'positive':'negative'} value of $p$ and a ${npos?'positive':'negative'} value of $n$?`
   figures=[f,flip({m:-slope}),flip({b:-intercept}),flip({above:!above})]
   q.solution=['$y=px+n$ is in **slope-intercept form**.',`**Slope** $=p$: a ${pos?'positive slope rises':'negative slope falls'} from left to right.`,`**y-intercept** $=n$: the line crosses the **y-axis** ${npos?'above':'below'} the origin.`,...why]
  }else if(m===1){
   q.prompt='Which graph shows the solutions of this inequality?';q.givens=[inequalityTex(f)]
   figures=[f,flip({above:!above}),flip({b:-intercept}),next(2)?flip({m:-slope}):flip({strict:!strict})]
   q.solution=[`Boundary line: $y=${lineTex(slope,intercept)}$`,...form,...why]
  }else if(m===2){
   q.figure=f;q.prompt='Which inequality is shown by the graph?'
   correct=inequalityTex(f);distractors=[inequalityTex(flip({above:!above})),inequalityTex(flip({b:-intercept})),inequalityTex(flip({m:-slope})),inequalityTex(flip({strict:!strict})),inequalityTex(flip({m:-slope,b:-intercept}))]
   q.solution=['Read the **boundary line** from the graph.',...form,`Boundary line: $y=${lineTex(slope,intercept)}$`,`The shading is ${shade} the line and the line is ${strict?'dashed':'solid'}.`,`$${correct}$`]
  }else{
   q.prompt='Which point is a solution of this inequality?';q.givens=[inequalityTex(f)]
   const inside=(p:Point)=>{const d=p[1]-(slope*p[0]+intercept);return strict?(above?d>0:d<0):(above?d>=0:d<=0)}
   const xs=[-4,-3,-2,-1,0,1,2,3,4],candidates:Point[]=[]
   for(const x0 of xs)for(let y0=-5;y0<=5;y0++)candidates.push([x0,y0])
   const good=candidates.filter(p=>inside(p)&&Math.abs(p[1]-(slope*p[0]+intercept))>=1),bad=candidates.filter(p=>!inside(p))
   const onLine=strict?bad.filter(p=>p[1]===slope*p[0]+intercept):[]
   const pick=<T,>(list:T[])=>list[next(list.length)]
   const answerPoint=pick(good);correct=pt(answerPoint)
   distractors=[...(onLine.length?[pt(pick(onLine))]:[]),...Array.from({length:20},()=>pt(pick(bad)))]
   q.data.answerPoint=answerPoint
   q.solution=['**Substitute** the point into the inequality and check whether the statement is **true**.',`$${answerPoint[1]} ${rel} ${slope===0.5||slope===-0.5?`${slope<0?'-':''}\\frac{1}{2}(${answerPoint[0]})`:`${slope}(${answerPoint[0]})`}${intercept>0?'+'+intercept:intercept}$ is true.`,...(strict?['A point on the dashed line makes the two sides equal, so it is not a solution.']:[]),...why]
  }
  if(figures){const g=figures as InequalityFigure[];correct=inequalityTex(g[0]);distractors=g.slice(1).map(inequalityTex)}
 }

 if(topic===4){
  const m=mode(4)
  const perfect=(sign:number):Point[]=>{const n=10+next(5),low=1+rand()*1.5,high=7+rand()*2.5,y0=sign>0?low:high,y1=sign>0?high:low;return Array.from({length:n},(_,i)=>{const x=1+i*8/(n-1);return [x,y0+(y1-y0)*(x-1)/8] as Point})}
  const noisy=(sign:number):Point[]=>{for(let t=0;t<60;t++){const n=14+next(5),slope=(0.6+rand()*0.4)*sign,y0=sign>0?1.5:8.5,pts=Array.from({length:n},()=>{const x=1+rand()*8;return [x,Math.max(0.3,Math.min(9.7,y0+slope*(x-1)+(rand()-0.5)*2.6))] as Point});const r=correlation(pts)*sign;if(r>0.8&&r<0.95)return pts}throw Error('noisy')}
  const cloud=():Point[]=>{for(let t=0;t<200;t++){const n=16+next(5),pts=Array.from({length:n},()=>[1+rand()*8,1+rand()*8] as Point);if(Math.abs(correlation(pts))<0.12)return pts}throw Error('cloud')}
  const curve=():Point[]=>{const n=15,up=next(2)===0;const pts=Array.from({length:n},(_,i)=>{const x=1+i*8/(n-1),y=up?1.5+0.3*(x-5)**2:8.5-0.3*(x-5)**2;return [x,y] as Point});return pts}
  const kinds={'-1':()=>perfect(-1),'1':()=>perfect(1),'-0.9':()=>noisy(-1),'0.9':()=>noisy(1),'0':cloud,curve} as Record<string,()=>Point[]>
  const desc:Record<string,string>={'-1':'r=-1','1':'r=1','-0.9':'r\\approx-0.9','0.9':'r\\approx0.9','0':'r\\approx0',curve:'r\\approx0\\ (\\mathrm{curved})'}
  q.variant=['negative-one','positive-one','near-zero','estimate-r'][m];q.data={mode:m}
  if(m<3){
   const target=m===0?'-1':m===1?'1':'0'
   // like the PreACT item: a perfect line in the other direction, a cloud and a curve (the curve is left out of "closest to 0")
   const chosen=m===0?['-1','1','0','curve']:m===1?['1','-1',next(2)?'0.9':'-0.9',next(2)?'0':'curve']:['0','-1','1',next(2)?'0.9':'-0.9']
   figures=chosen.map(kind=>({kind:'scatter',points:kinds[kind]()}));q.data.kinds=chosen
   q.prompt=m===2?'Which scatterplot shows a data set with a correlation coefficient closest to 0?':`Which scatterplot shows a data set with a correlation coefficient of ${m===0?'−1':'1'}?`
   correct=desc[target];distractors=chosen.slice(1).map(k=>desc[k])
   q.solution=m===2?['A correlation coefficient near 0 means there is no linear trend: the points do not cluster around any line.','A curved pattern can have a correlation near 0 too, but a straight-line pattern cannot.']:[`A correlation coefficient of ${m===0?'−1':'1'} means every point lies exactly on one line with ${m===0?'negative':'positive'} slope.`,`Points that ${m===0?'fall':'rise'} but scatter around the line give a value close to, but not exactly, ${m===0?'−1':'1'}.`,'A curved pattern or a cloud of points is not a perfect linear relationship.']
  }else{
   const options=['-1','-0.9','0','0.9','1'],target=options[next(5)],points=kinds[target]()
   q.figure={kind:'scatter',points};q.data.kinds=[target];q.prompt='Which value is closest to the correlation coefficient of the data shown?'
   // four values in number-line order: drop the option farthest from the answer
   const far=options.filter(o=>o!==target).sort((x,y)=>Math.abs(Number(y)-Number(target))-Math.abs(Number(x)-Number(target)))[0]
   correct=desc[target];q.data.order=options.filter(o=>o!==far).map(o=>desc[o]);distractors=(q.data.order as string[]).filter(d=>d!==correct);fixed=true
   q.solution=['$r=\\pm1$: every point lies exactly on a line. $r\\approx\\pm0.9$: a strong linear trend with some scatter. $r\\approx0$: no linear trend.','The sign matches the direction: rising points give a positive value and falling points a negative value.',`$${correct}$`]
  }
 }

 const unique=[correct,...distractors.filter((x,i,all)=>x!==correct&&all.indexOf(x)===i)].slice(0,4)
 if(unique.length!==4)throw Error('Question needs four unique choices: '+topic+' '+q.variant)
 if(figures){
  // figures[i] goes with unique[i] (figure 0 is the correct one); rotate the pairs together
  const rotation=next(4),order=[0,1,2,3].map(i=>(i+rotation)%4)
  q.choiceFigures=order.map(i=>figures![i]);q.choices=order.map(i=>unique[i]);q.answer=q.choices.indexOf(correct);return q
 }
 if(fixed){
  if(topic===1)q.choices=roman.map(r=>`\\mathrm{${r}}`)
  else q.choices=(q.data.order as string[])
  q.answer=q.choices.indexOf(correct);return q
 }
 const rotation=next(4);q.choices=[...unique.slice(rotation),...unique.slice(0,rotation)];q.answer=q.choices.indexOf(correct);return q
}

/** Desmos help built from the numbers in THIS question (teacher, Dec 29 2026: never refer to an equation or point that is
 *  not in the student's problem). `type` is what the student types into Desmos, one entry per Desmos line. */
export type DesmosTip={before:string;type:string[];after:string}
export function preactSixDesmos(q:SixQuestion):DesmosTip|null{
 const d=q.data as Record<string,unknown>,P=(k:string)=>pt(d[k] as Point)
 switch(q.variant){
  case 'missing-start-vertical':case 'missing-start':return {before:'Type the two points from your problem, one on each line:',type:[P('M'),P('E')],after:'Then type each answer choice. The right choice is on the same straight line, the same distance past the midpoint on the other side.'}
  case 'missing-stop':return {before:'Type the two points from your problem, one on each line:',type:[P('S'),P('M')],after:'Then type each answer choice. The right choice is on the same straight line, the same distance past the midpoint on the other side.'}
  case 'midpoint':{const [S,E]=[d.S as Point,d.E as Point];return {before:'Type the two points from your problem, then the midpoint formula with your numbers:',type:[P('S'),P('E'),`\\left(\\frac{${S[0]}+${E[0]<0?`(${E[0]})`:E[0]}}{2},\\ \\frac{${S[1]}+${E[1]<0?`(${E[1]})`:E[1]}}{2}\\right)`],after:'Desmos plots the midpoint exactly halfway between the two points. Tap it to see its coordinates.'}}
  case 'line-intersection':return {before:'Type the two lines from your problem, one on each line:',type:q.givens,after:'See which quadrant the crossing point lands in.'}
  case 'point':return {before:'Type the point from your problem:',type:q.givens,after:'See which quadrant the point lands in.'}
  case 'choose-lines':return {before:'Type each answer choice. Put each choice on two lines, one for x and one for y:',type:q.choices.flatMap(c=>c.split(',\\ ')),after:'Find the pair of lines that crosses in the quadrant from the question.'}
  case 'signs':return {before:'Make up a point with the signs from your problem and type it, like:',type:[pt([d.a as number,d.b as number])],after:'See which quadrant the point lands in.'}
  case 'sign-conditions':{const f=d.figure as InequalityFigure;return {before:'Type the inequality from your problem:',type:[`y ${relTex(f.above,f.strict)} px+n`],after:'Tap "add slider" for p and n. Make p and n positive or negative like the question says, then compare with the graphs.'}}
  case 'match-graph':return {before:'Graph the inequality from your problem:',type:q.givens,after:(d.figure as InequalityFigure).strict?'Desmos shades the solutions and draws the boundary line. < or > gives a dashed line. Find the graph that matches.':'Desmos shades the solutions and draws the boundary line. ≤ or ≥ gives a solid line (type >= for ≥ and <= for ≤). Find the graph that matches.'}
  case 'read-graph':return {before:'Type each answer choice, one on each line:',type:q.choices,after:'The choice that draws the same line, shading and solid or dashed line as the graph in your problem is the answer. Turn choices on and off with the circles.'}
  case 'test-point':return {before:'Graph the inequality from your problem, then type each answer choice:',type:[...q.givens,...q.choices],after:(d.figure as InequalityFigure).strict?'The point that lands in the shaded region is the answer. A point on the dashed line does not count.':'The point that lands in the shaded region or on the solid line is the answer.'}
 }
 return null
}
