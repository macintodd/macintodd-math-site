/** ACT Training Day 2 · Systems of Linear Equations (College Board Official SAT Practice Lesson 3 topic).
 *  Original generated problems only; nothing is copied from the lesson PDF. Every English sentence is
 *  registered with its Spanish version through `bilingual`. */
import {bilingual as b} from './act-training-spanish.ts'
import {finishQ,mstep,num,qrng,tex,tstep,type Choice,type TrainingQuestion} from './act-playbook.ts'
import {makeSys} from './act-training-day2-lesson.ts'

export const day2Title='ACT Training Day 2 · Systems of Linear Equations'
export const day2Eyebrow='ACT TRAINING CAMP · DAY 2'
export const day2Skill='Write and solve systems of two linear equations, and tell when a system has one, no or infinitely many solutions.'
export const day2Types=['Choose the system','Solve the word problem','Solve a system','Find x + y fast','How many solutions?','When are they equal?']
export const day2Info=[
 {label:'Skills',value:'The Playbook: Two Clues. Name the two unknowns, write the count clue and the value clue, then solve three ways (the Swap, where the lines cross, Stack and Subtract), taught with a basketball box score. Six ACT question types: choose the system, solve a word problem, solve a system, find x + y fast, number of solutions, and when two plans are equal.'},
 {label:'Scoring',value:'Spot the clue: 3 in a row (a highlight hint does not count). Beat the Defense: You vs Defense scoreboard (not graded). Skill Practice: 10 questions, 70% to pass, new set if not. ACT practice: gold stars out of 6, three correct in a row per type.'},
 {label:'Special features',value:'Tonight’s Defense scouting report, two 1-minute basketball rounds, the teacher Skill Practice word, and an ACT-style test screen with Review, Bookmark, eliminator, timer and a Desmos/scratch paper window you can drag and resize.'}
]
/** Training.tsx needs a warm-up object; Day 2 always uses its Playbook lesson instead. */
export const day2Warmup={story:'',examples:[],rules:[]}

const T=(en:string,es:string)=>b(en,es),txt=(en:string,es:string):Choice=>({text:b(en,es)}),m=(s:string):Choice=>({math:s})
const sgn=(k:number,first=false)=>k<0?`-${Math.abs(k)}`:first?String(k):`+${k}`
const co=(k:number,l:string,first=false)=>{const a=Math.abs(k),body=a===1?l:`${a}${l}`;return k<0?`-${body}`:first?body:`+${body}`}
const pl=(s:string)=>s.replace(/=/g,' = ').replace(/(\w)([+-])/g,'$1 $2 ').replace(/-/g,'−')
const cases=(a:string,c:string)=>`\\begin{cases}${a}\\\\${c}\\end{cases}`

export function day2Question(type:number,version:number,seed:number):TrainingQuestion{
 const next=qrng(type,version,seed),q:TrainingQuestion={id:`d2-${type}-${version}-${seed}`,type,prompt:'',choices:[],answer:0,solution:[]}
 if(type===0||type===1){
  const s=makeSys(seed*13+version*101+type),[X,Y]=s.c.letters,segs=s.c.story(s.N,s.V,s.pa,s.pb),en=segs.map(g=>g[0]).join('').trim(),es=segs.map(g=>g[1]).join('').trim()
  const cE=`${X}+${Y}=${s.N}`,vE=(pa:number,pb:number,V:number)=>`${co(pa,X,true)}${co(pb,Y)}=${tex(V)}`
  if(type===0){
   q.prompt=T(`${en} Which system of equations can be used to find ${X}, the number of ${s.c.a[0]}, and ${Y}, the number of ${s.c.b[0]}?`,`${es} ¿Qué sistema de ecuaciones se puede usar para encontrar ${X}, el número de ${s.c.a[1]}, y ${Y}, el número de ${s.c.b[1]}?`)
   q.solution=[tstep('Count clue: every item counts as 1.','Pista de conteo: cada artículo cuenta como 1.'),mstep(cE),tstep('Value clue: each item times what it is worth.','Pista de valor: cada artículo por lo que vale.'),mstep(vE(s.pa,s.pb,s.V))]
   return finishQ(q,m(cases(cE,vE(s.pa,s.pb,s.V))),[m(cases(cE,vE(s.pb,s.pa,s.V))),m(cases(`${X}+${Y}=${tex(s.V)}`,vE(s.pa,s.pb,s.N))),m(cases(vE(s.pa,s.pb,s.N),`${X}+${Y}=${tex(s.V)}`)),m(cases(`${X}-${Y}=${s.N}`,vE(s.pa,s.pb,s.V)))],next(4))
  }
  const ask=s.c.ask(s.ask),ans=s.ask==='b'?s.y:s.x,other=s.ask==='b'?s.x:s.y,d=s.pb-s.pa,rhs=s.V-s.pa*s.N
  q.prompt=T(`${en} ${ask[0]}`,`${es} ${ask[1]}`)
  q.solution=[tstep('Write the count clue and the value clue.','Escribe la pista de conteo y la pista de valor.'),mstep(cases(cE,vE(s.pa,s.pb,s.V))),
   tstep(`Stack and subtract: multiply the count clue by ${s.pa} and subtract it from the value clue.`,`Apila y resta: multiplica la pista de conteo por ${s.pa} y réstala de la pista de valor.`),
   mstep(`\\begin{array}{rcl}${co(s.pa,X,true)}${co(s.pb,Y)}&=&${tex(s.V)}\\\\[2pt]\\underline{-(${co(s.pa,X,true)}${co(s.pa,Y)})}&&\\underline{-${tex(s.pa*s.N)}}\\\\[2pt]${co(d,Y,true)}&=&${tex(rhs)}\\\\[2pt]${Y}&=&${s.y}\\end{array}`),
   tstep(`Then ${X} = ${s.N} − ${s.y} = ${s.x}. The question asks for the number of ${s.ask==='b'?s.c.b[0]:s.c.a[0]}: ${ans}.`,`Entonces ${X} = ${s.N} − ${s.y} = ${s.x}. La pregunta pide el número de ${s.ask==='b'?s.c.b[1]:s.c.a[1]}: ${ans}.`)]
  return finishQ(q,m(String(ans)),[m(String(other)),m(String(Math.round(s.V/(s.ask==='b'?s.pb:s.pa)))),m(String(Math.round(s.N/2))),m(String(ans+2)),m(String(Math.max(1,ans-3))),m(String(ans+5)),m(String(ans+1))],next(4))
 }
 if(type===2){
  const x=[-3,-2,-1,1,2,3,4,5,6][next(9)],y=[-4,-2,-1,1,2,3,5,7][next(8)],askX=(seed+version)%2===0
  if((seed+version+type)%3!==0){
   const mm=[2,3,4,-1,-2,-3][next(6)],k=y-mm*x,a=2+next(4),bb=1+next(3),c=a*x+bb*y
   if(a+bb*mm===0)return day2Question(type,version+50,seed)
   const e1=`y=${co(mm,'x',true)}${k===0?'':sgn(k)}`,e2=`${co(a,'x',true)}${co(bb,'y')}=${c}`
   q.prompt=T(`${pl(e1)} and ${pl(e2)}. What is the value of ${askX?'x':'y'} in the solution of the system?`,`${pl(e1)} y ${pl(e2)}. ¿Cuál es el valor de ${askX?'x':'y'} en la solución del sistema?`)
   q.solution=[tstep('Substitute the first equation into the second: replace y with its expression.','Sustituye la primera ecuación en la segunda: reemplaza y por su expresión.'),mstep(`${co(a,'x',true)}+${bb===1?'':bb}(${co(mm,'x',true)}${k===0?'':sgn(k)})=${c}`),mstep(`${co(a+bb*mm,'x',true)}${bb*k===0?'':sgn(bb*k)}=${c}`),mstep(`x=${x}`),tstep(`Then y = ${mm}(${x})${k===0?'':(k<0?' − '+Math.abs(k):' + '+k)} = ${y}.`,`Entonces y = ${mm}(${x})${k===0?'':(k<0?' − '+Math.abs(k):' + '+k)} = ${y}.`)]
   const ans=askX?x:y
   return finishQ(q,m(String(ans)),[m(String(askX?y:x)),m(String(-ans)),m(String(ans+1)),m(String(ans-2)),m(String(c)),m(String(ans+3)),m(String(ans-1)),m(String(2*ans+5))],next(4))
  }
  const a1=1+next(4),a2=1+next(4),bb=1+next(4),c1=a1*x+bb*y,c2=a2*x-bb*y
  const e1=`${co(a1,'x',true)}${co(bb,'y')}=${c1}`,e2=`${co(a2,'x',true)}${co(-bb,'y')}=${c2}`
  q.prompt=T(`${pl(e1)} and ${pl(e2)}. What is the value of ${askX?'x':'y'} in the solution of the system?`,`${pl(e1)} y ${pl(e2)}. ¿Cuál es el valor de ${askX?'x':'y'} en la solución del sistema?`)
  q.solution=[tstep(`Stack the equations. The y-terms are opposites, so add to knock out y.`,`Apila las ecuaciones. Los términos en y son opuestos, así que suma para eliminar y.`),mstep(`\\begin{array}{rcl}${co(a1,'x',true)}${co(bb,'y')}&=&${c1}\\\\[2pt]\\underline{${co(a2,'x',true)}${co(-bb,'y')}}&&\\underline{${sgn(c2)}}\\\\[2pt]${co(a1+a2,'x',true)}&=&${c1+c2}\\\\[2pt]x&=&${x}\\end{array}`),tstep(`Substitute x = ${x} into the first equation to find y = ${y}.`,`Sustituye x = ${x} en la primera ecuación para encontrar y = ${y}.`)]
  const ans=askX?x:y
  return finishQ(q,m(String(ans)),[m(String(askX?y:x)),m(String(-ans)),m(String(ans+1)),m(String(c1+c2)),m(String(ans-2)),m(String(ans+3)),m(String(ans-1)),m(String(2*ans+5))],next(4))
 }
 if(type===3){
  const a=2+next(5),bb=a+1+next(3),x=1+next(7),y=1+next(7),p=a*x+bb*y,r=bb*x+a*y,sum=(seed+version)%3!==2
  if(!sum&&x===y)return day2Question(type,version+50,seed)
  const e1=`${a}x+${bb}y=${p}`,e2=`${bb}x+${a}y=${r}`
  q.prompt=T(`If ${e1} and ${e2}, what is the value of ${sum?'x + y':'x − y'}?`,`Si ${e1} y ${e2}, ¿cuál es el valor de ${sum?'x + y':'x − y'}?`)
  q.solution=sum?[tstep('Do not solve for x and y one at a time. Add the two equations.','No resuelvas x y y por separado. Suma las dos ecuaciones.'),mstep(`${a+bb}x+${a+bb}y=${p+r}`),tstep(`Divide both sides by ${a+bb}.`,`Divide ambos lados entre ${a+bb}.`),mstep(`x+y=${x+y}`)]
   :[tstep('Subtract the first equation from the second.','Resta la primera ecuación de la segunda.'),mstep(`${bb-a}x-${bb-a===1?'':bb-a}y=${r-p}`),tstep(`Divide both sides by ${bb-a}.`,`Divide ambos lados entre ${bb-a}.`),mstep(`x-y=${x-y}`)]
  const ans=sum?x+y:x-y
  return finishQ(q,m(String(ans)),[m(String(sum?p+r:r-p)),m(String(x)),m(String(y)),m(String(ans+1)),m(String(-ans)),m(String(ans+2)),m(String(ans+3)),m(String(ans-1))],next(4))
 }
 if(type===4){
  const a=1+next(5),bb=2+next(4),c=1+next(12),mult=2+next(3),variant=(seed+version)%4
  if(variant===3){
   const d=mult*c+1+next(5)
   q.prompt=T(`In the system ${a}x + ${bb}y = ${c} and ${mult*a}x + ky = ${d}, k is a constant. For what value of k does the system have no solution?`,`En el sistema ${a}x + ${bb}y = ${c} y ${mult*a}x + ky = ${d}, k es una constante. ¿Para qué valor de k el sistema no tiene solución?`)
   q.solution=[tstep('No solution means parallel lines: the same slope (the x and y numbers in the same ratio) but a different line.','Sin solución significa rectas paralelas: la misma pendiente (los números de x y y en la misma razón) pero otra recta.'),tstep(`The x-number went from ${a} to ${mult*a}, ×${mult}. Do the same to the y-number.`,`El número de x pasó de ${a} a ${mult*a}, ×${mult}. Haz lo mismo con el número de y.`),mstep(`k=${mult}(${bb})=${mult*bb}`),tstep(`Check: ${mult}·${c} = ${mult*c} ≠ ${d}, so the lines are parallel, not the same line.`,`Comprueba: ${mult}·${c} = ${mult*c} ≠ ${d}, así que las rectas son paralelas, no la misma recta.`)]
   return finishQ(q,m(String(mult*bb)),[m(String(bb)),m(String(-mult*bb)),m(String(mult*a)),m(String(mult)),m(String(mult*bb+1)),m(String(mult*bb-1)),m(String(mult*bb+2))],next(4))
  }
  const kind=variant,e1=`${a}x+${bb}y=${c}`,e2=kind===0?`${mult*a}x+${mult*bb}y=${mult*c}`:kind===1?`${mult*a}x+${mult*bb}y=${mult*c+1+next(4)}`:`${mult*a}x+${mult*bb+1}y=${mult*c}`
  q.prompt=T(`How many solutions does the system ${e1} and ${e2} have?`,`¿Cuántas soluciones tiene el sistema ${e1} y ${e2}?`)
  const why=kind===0?[tstep(`Multiply the first equation by ${mult}: you get the second equation exactly.`,`Multiplica la primera ecuación por ${mult}: obtienes exactamente la segunda.`),tstep('Same line, so every point on it works: infinitely many solutions.','La misma recta, así que todos sus puntos sirven: infinitas soluciones.')]
   :kind===1?[tstep(`Multiply the first equation by ${mult}: the left sides match but the right sides do not.`,`Multiplica la primera ecuación por ${mult}: los lados izquierdos coinciden pero los derechos no.`),tstep('Same slope, different lines: parallel lines never cross, so there is no solution.','Misma pendiente, rectas distintas: las paralelas nunca se cruzan, así que no hay solución.')]
   :[tstep('The x and y numbers are not in the same ratio, so the slopes are different.','Los números de x y y no están en la misma razón, así que las pendientes son distintas.'),tstep('Lines with different slopes cross exactly once.','Las rectas con pendientes distintas se cruzan exactamente una vez.')]
  q.solution=why
  const one=txt('Exactly one','Exactamente una'),none=txt('None','Ninguna'),inf=txt('Infinitely many','Infinitas'),two=txt('Exactly two','Exactamente dos')
  const correct=[inf,none,one][kind]
  return finishQ(q,correct,[one,none,inf,two].filter(c=>c!==correct),next(4))
 }
 const ctx=[
  {en:['gym','plan'],es:['gimnasio','plan'],unit:['month','mes'],units:['months','meses'],a:'Gym A',bN:'Gym B',story:(fa:number,ra:number,fb:number,rb:number)=>[`Gym A charges a $${fa} sign-up fee plus $${ra} per month. Gym B charges a $${fb} sign-up fee plus $${rb} per month.`,`El gimnasio A cobra una inscripción de $${fa} más $${ra} al mes. El gimnasio B cobra una inscripción de $${fb} más $${rb} al mes.`]},
  {en:['rental'],es:['alquiler'],unit:['hour','hora'],units:['hours','horas'],fem:true,a:'',bN:'',story:(fa:number,ra:number,fb:number,rb:number)=>[`Kayak Shack rents kayaks for $${fa} plus $${ra} per hour. River Rentals charges $${fb} plus $${rb} per hour.`,`Kayak Shack alquila kayaks por $${fa} más $${ra} por hora. River Rentals cobra $${fb} más $${rb} por hora.`]},
  {en:['phone'],es:['teléfono'],unit:['month','mes'],units:['months','meses'],a:'',bN:'',story:(fa:number,ra:number,fb:number,rb:number)=>[`Phone plan A costs $${fa} for the phone plus $${ra} per month. Plan B costs $${fb} for the phone plus $${rb} per month.`,`El plan telefónico A cuesta $${fa} por el teléfono más $${ra} al mes. El plan B cuesta $${fb} por el teléfono más $${rb} al mes.`]}
 ][next(3)]
 const t=3+next(10),rb=5+next(20),ra=rb+2+next(8),fa=10+next(30),fb=fa+(ra-rb)*t,askCost=(seed+version)%3===2,cost=fa+ra*t
 const st=ctx.story(fa,ra,fb,rb)
 q.prompt=askCost?T(`${st[0]} At the point when both cost the same, what is that cost?`,`${st[1]} En el momento en que ambos cuestan lo mismo, ¿cuál es ese costo?`):T(`${st[0]} After how many ${ctx.units[0]} will the total costs be the same?`,`${st[1]} ¿Después de ${'fem' in ctx?'cuántas':'cuántos'} ${ctx.units[1]} costarán lo mismo en total?`)
 q.solution=[tstep(`Write each total cost with t = number of ${ctx.units[0]}, and set them equal.`,`Escribe cada costo total con t = número de ${ctx.units[1]} e iguálalos.`),mstep(`${fa}+${ra}t=${fb}+${rb}t`),mstep(`\\begin{array}{rcl}${fa}+${ra}t&=&${fb}+${rb}t\\\\[2pt]\\underline{-${fa}-${rb}t}&&\\underline{-${fa}-${rb}t}\\\\[2pt]${ra-rb}t&=&${fb-fa}\\\\[2pt]t&=&${t}\\end{array}`),
  tstep(askCost?`Cost at t = ${t}: ${fa} + ${ra}(${t}) = $${num(cost)}. Check: ${fb} + ${rb}(${t}) = $${num(fb+rb*t)}.`:`They cost the same after ${t} ${ctx.units[0]}.`,askCost?`Costo en t = ${t}: ${fa} + ${ra}(${t}) = $${num(cost)}. Comprueba: ${fb} + ${rb}(${t}) = $${num(fb+rb*t)}.`:`Cuestan lo mismo después de ${t} ${ctx.units[1]}.`)]
 if(askCost)return finishQ(q,m('\\$'+tex(cost)),[m('\\$'+tex(fa+ra*(t+1))),m('\\$'+tex(fb-fa)),m('\\$'+tex(fa+fb)),m('\\$'+tex(ra*t)),m('\\$'+tex(cost+rb))],next(4))
 return finishQ(q,m(String(t)),[m(String(t+1)),m(String(Math.round((fa+fb)/(ra+rb)))),m(String(fb-fa)),m(String(Math.max(1,t-2))),m(String(t+3)),m(String(t+5)),m(String(2*t+1))],next(4))
}

// Spanish for the day's fixed interface text (title, welcome, types, information).
for(const [en,es] of [[day2Title,'Día de entrenamiento ACT 2 · Sistemas de ecuaciones lineales'],[day2Eyebrow,'CAMPAMENTO DE ENTRENAMIENTO ACT · DÍA 2'],[day2Skill,'Escribe y resuelve sistemas de dos ecuaciones lineales y reconoce cuándo un sistema tiene una, ninguna o infinitas soluciones.'],
 ['Two unknowns. Two clues. One answer.','Dos incógnitas. Dos pistas. Una respuesta.'],['Scout tonight’s defense, learn three ways to crack two clues, beat the defense, pass Skill Practice, then practice on a screen that looks like the real ACT.','Estudia la defensa de hoy, aprende tres maneras de resolver dos pistas, vence a la defensa, pasa la práctica de destrezas y luego practica en una pantalla como la del ACT real.'],
 ['Choose the system','Elige el sistema'],['Solve the word problem','Resuelve el problema verbal'],['Solve a system','Resuelve un sistema'],['Find x + y fast','Encuentra x + y rápido'],['How many solutions?','¿Cuántas soluciones?'],['When are they equal?','¿Cuándo son iguales?'],
 ['Skills','Destrezas'],['Scoring','Puntuación'],['Special features','Funciones especiales'],
 [day2Info[0].value,'El libro de jugadas: dos pistas. Nombra las dos incógnitas, escribe la pista de conteo y la de valor, y resuelve de tres maneras (el intercambio, donde se cruzan las rectas, apila y resta), con el marcador de un partido de básquetbol. Seis tipos de pregunta del ACT: elige el sistema, resuelve un problema verbal, resuelve un sistema, encuentra x + y rápido, número de soluciones y cuándo dos planes son iguales.'],
 [day2Info[1].value,'Encuentra la pista: 3 seguidas (una pista resaltada no cuenta). Vence a la defensa: marcador Tú contra Defensa (sin calificación). Práctica de destrezas: 10 preguntas, 70% para pasar, un grupo nuevo si no. Práctica ACT: estrellas doradas de 6, tres correctas seguidas por tipo.'],
 [day2Info[2].value,'Informe de la defensa de hoy, dos rondas de básquetbol de 1 minuto, la palabra del maestro para la práctica de destrezas y una pantalla de examen como la del ACT con Revisar, Marcar, eliminador, cronómetro y una ventana de Desmos/papel borrador que puedes mover y cambiar de tamaño.']] as [string,string][])b(en,es)
