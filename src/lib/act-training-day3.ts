/** ACT Training Day 3 · Slope and Intercept (College Board Official SAT Practice Lesson 5 topic: relationships in
 *  linear equations). Original generated problems only. Every English sentence is registered with its Spanish version. */
import {bilingual as b} from './act-training-spanish.ts'
import {finishQ,mstep,qrng,tstep,type Choice,type TrainingQuestion} from './act-playbook.ts'
import {eqText,makeLine} from './act-training-day3-lesson.ts'

export const day3Title='ACT Training Day 3 · Slope and Intercept'
export const day3Eyebrow='ACT TRAINING CAMP · DAY 3'
export const day3Skill='Read the slope and intercept of a line from an equation, a table, two points or a story, and say what each number means.'
export const day3Types=['What the slope means','What the intercept means','Slope from two points','Slope from ax + by = c','Line through two points','Change over an interval']
export const day3Info=[
 {label:'Skills',value:'The Playbook: Read the Line. Starting value (y-intercept), slope as the change for one step, sign and steepness, and what each number means with units, taught with a phone battery draining after it is unplugged. Six ACT question types: meaning of the slope, meaning of the intercept, slope from two points or a table, slope and intercept from ax + by = c, the line through two points, and change over an interval.'},
 {label:'Scoring',value:'Read the numbers: 3 in a row (a highlight hint does not count). Beat the Defense: You vs Defense scoreboard (not graded). Skill Practice: 10 questions, 70% to pass, new set if not. ACT practice: gold stars out of 6, three correct in a row per type.'},
 {label:'Special features',value:'Tonight’s Defense scouting report, a live battery and graph, the slope staircase, two 1-minute basketball rounds, the teacher Skill Practice word, and an ACT-style test screen with Review, Bookmark, eliminator, timer and a Desmos/scratch paper window you can drag and resize.'}
]
export const day3Warmup={story:'',examples:[],rules:[]}

const T=(en:string,es:string)=>b(en,es),txt=(p:[string,string]):Choice=>({text:b(p[0],p[1])}),m=(s:string):Choice=>({math:s})
const gcd=(a:number,c:number):number=>c?gcd(c,a%c):Math.abs(a)
/** Reduced fraction in TeX with the sign in front. */
export function frac(p:number,q:number){if(q<0){p=-p;q=-q}const g=gcd(p,q)||1;p/=g;q/=g;return q===1?String(p):`${p<0?'-':''}\\frac{${Math.abs(p)}}{${q}}`}
const lin=(mm:string,bb:number)=>`y=${mm==='1'?'':mm==='-1'?'-':mm}x${bb===0?'':bb<0?bb:'+'+bb}`
const minus=(s:string)=>s.replace(/-/g,'−')

export function day3Question(type:number,version:number,seed:number):TrainingQuestion{
 const next=qrng(type,version,seed),q:TrainingQuestion={id:`d3-${type}-${version}-${seed}`,type,prompt:'',choices:[],answer:0,solution:[]}
 if(type===0||type===1){
  const L=makeLine(seed*17+version*131+type),c=L.c,intro=c.intro(L.s),en=intro.map(g=>g[0]).join('')+eqText(L)+'.',es=intro.map(g=>g[1]).join('')+eqText(L)+'.'
  if(type===0){
   q.prompt=T(`${en} What is the best interpretation of ${L.k} in this equation?`,`${es} ¿Cuál es la mejor interpretación de ${L.k} en esta ecuación?`)
   q.solution=[tstep(`${L.k} multiplies ${c.X}, so it is the change in ${c.Y} for each 1 ${c.x[0][0]}: the slope.`,`${L.k} multiplica a ${c.X}, así que es el cambio en ${c.Y} por cada ${c.x[0][1]}: la pendiente.`),tstep(L.m<0?'The minus sign means the amount goes down.':'The plus sign means the amount goes up.',L.m<0?'El signo menos significa que la cantidad baja.':'El signo más significa que la cantidad sube.')]
   return finishQ(q,txt(c.rateMeaning(L.k,!c.down)),[txt(c.rateMeaning(L.k,c.down)),txt(c.startMeaning(L.k)),txt([`It happens after ${L.k} ${c.x[1][0]}.`,`Pasa después de ${L.k} ${c.x[1][1]}.`])],next(4))
  }
  q.prompt=T(`${en} What is the best interpretation of ${L.s} in this equation?`,`${es} ¿Cuál es la mejor interpretación de ${L.s} en esta ecuación?`)
  q.solution=[tstep(`When ${c.X} = 0, ${c.Y} = ${L.s}. A number on its own is the starting value: the y-intercept.`,`Cuando ${c.X} = 0, ${c.Y} = ${L.s}. Un número solo es el valor inicial: el intercepto en y.`)]
  return finishQ(q,txt(c.startMeaning(L.s)),[txt(c.rateMeaning(L.s,!c.down)),txt(c.rateMeaning(L.s,c.down)),txt([`It happens after ${L.s} ${c.x[1][0]}.`,`Pasa después de ${L.s} ${c.x[1][1]}.`])],next(4))
 }
 if(type===2){
  const den=[1,1,2,3][next(4)],num=[-5,-4,-3,-2,-1,1,2,3,4,5][next(10)],x1=-4+next(6),dx=den*(1+next(2)),y1=-6+next(12),x2=x1+dx,y2=y1+num*dx/den
  if(num%den===0&&den>1)return day3Question(type,version+50,seed)
  const table=(seed+version)%2===0,ans=frac(num,den)
  q.prompt=table?T(`A line passes through the points shown in the table: x = ${x1}, y = ${y1}; x = ${x2}, y = ${y2}; x = ${x2+dx}, y = ${y2+(y2-y1)}. What is the slope of the line?`.replace(/-/g,'−'),`Una recta pasa por los puntos de la tabla: x = ${x1}, y = ${y1}; x = ${x2}, y = ${y2}; x = ${x2+dx}, y = ${y2+(y2-y1)}. ¿Cuál es la pendiente de la recta?`.replace(/-/g,'−'))
   :T(`What is the slope of the line through (${x1}, ${y1}) and (${x2}, ${y2})?`.replace(/-/g,'−'),`¿Cuál es la pendiente de la recta que pasa por (${x1}, ${y1}) y (${x2}, ${y2})?`.replace(/-/g,'−'))
  q.solution=[tstep('Slope = change in y ÷ change in x, in the same order.','Pendiente = cambio en y ÷ cambio en x, en el mismo orden.'),mstep(`m=\\dfrac{${y2}-(${y1})}{${x2}-(${x1})}=\\dfrac{${y2-y1}}{${dx}}=${ans}`)]
  return finishQ(q,m(ans),[m(frac(dx,y2-y1||1)),m(frac(-num,den)),m(frac(y2+y1,x2+x1||1)),m(frac(num+1,den)),m(frac(num,den+1)),m(frac(num-1,den)),m(frac(2*num,den)),m(String(y2-y1))],next(4))
 }
 if(type===3){
  const a=[1,2,3,4,5,6][next(6)],bb=[1,2,3,4,-2,-3][next(6)],c=[6,8,12,-12,18,24][next(6)],askB=(seed+version)%3===2,sl=frac(-a,bb),yi=frac(c,bb)
  const eq=`${a===1?'':a}x${bb<0?'-':'+'}${Math.abs(bb)===1?'':Math.abs(bb)}y=${c}`
  q.prompt=T(`What is the ${askB?'y-intercept':'slope'} of the line ${minus(eq.replace(/([+=-])/g,' $1 ').replace(/ - (\d+)$/,' −$1').replace(/= - /,'= −'))}?`,`¿Cuál es ${askB?'el intercepto en y':'la pendiente'} de la recta ${minus(eq.replace(/([+=-])/g,' $1 ').replace(/= - /,'= −'))}?`)
  q.solution=[tstep('Solve for y to get y = mx + b.','Despeja y para obtener y = mx + b.'),mstep(`\\begin{array}{rcl}${eq.replace('=','&=&')}\\\\[2pt]\\underline{-${a===1?'':a}x\\phantom{+y}}&&\\underline{-${a===1?'':a}x}\\\\[2pt]${bb===1?'':bb===-1?'-':bb}y&=&-${a===1?'':a}x+${c}\\\\[2pt]y&=&${sl==='1'?'':sl==='-1'?'-':sl}x${yi.startsWith('-')?'':'+'}${yi}\\end{array}`.replace('+-','-')),tstep(askB?`The y-intercept is ${minus(yi.replace(/\\frac\{(\d+)\}\{(\d+)\}/,'$1/$2'))}.`:`The slope is ${minus(sl.replace(/\\frac\{(\d+)\}\{(\d+)\}/,'$1/$2'))}.`,askB?`El intercepto en y es ${minus(yi.replace(/\\frac\{(\d+)\}\{(\d+)\}/,'$1/$2'))}.`:`La pendiente es ${minus(sl.replace(/\\frac\{(\d+)\}\{(\d+)\}/,'$1/$2'))}.`)]
  return askB?finishQ(q,m(yi),[m(String(c)),m(frac(-c,bb)),m(frac(c,a)),m(sl),m(frac(c+1,bb)),m(frac(c,-bb*2)),m(String(c+bb)),m(String(-c))],next(4)):finishQ(q,m(sl),[m(frac(a,bb)),m(frac(-bb,a)),m(String(a)),m(frac(bb,a)),m(frac(-a,bb+5)),m(String(c)),m(frac(a+1,bb)),m(String(-a-bb))],next(4))
 }
 if(type===4){
  const mm=[-3,-2,-1,1,2,3,4][next(7)],bb=-5+next(11),x1=-3+next(3),x2=x1+1+next(4),y1=mm*x1+bb,y2=mm*x2+bb
  q.prompt=T(`Which equation describes the line that passes through (${x1}, ${y1}) and (${x2}, ${y2})?`.replace(/-/g,'−'),`¿Qué ecuación describe la recta que pasa por (${x1}, ${y1}) y (${x2}, ${y2})?`.replace(/-/g,'−'))
  q.solution=[tstep('Find the slope first.','Primero encuentra la pendiente.'),mstep(`m=\\dfrac{${y2}-(${y1})}{${x2}-(${x1})}=\\dfrac{${y2-y1}}{${x2-x1}}=${mm}`),tstep(`Substitute one point into y = ${mm}x + b to find b.`.replace(/-/g,'−'),`Sustituye un punto en y = ${mm}x + b para encontrar b.`.replace(/-/g,'−')),mstep(`${y1}=${mm}(${x1})+b\\;\\Rightarrow\\; b=${bb}`),mstep(lin(String(mm),bb))]
  return finishQ(q,m(lin(String(mm),bb)),[m(lin(String(-mm),bb)),m(lin(String(mm),-bb||bb+3)),m(lin(String(bb||1),mm)),m(lin(String(mm),y1)),m(lin(String(mm),bb+1)),m(lin(String(mm+1),bb)),m(lin(String(-mm),-bb+2))],next(4))
 }
 const ctxVer=(seed+version)%2===0,dx=2+next(6)
 if(ctxVer){const L=makeLine(seed*19+version*7),c=L.c,intro=c.intro(L.s),en=intro.map(g=>g[0]).join('')+eqText(L)+'.',es=intro.map(g=>g[1]).join('')+eqText(L)+'.'
  q.prompt=T(`${en} By how much does ${c.Y} change when ${c.X} increases by ${dx}?`,`${es} ¿Cuánto cambia ${c.Y} cuando ${c.X} aumenta ${dx}?`)
  q.solution=[tstep(`Every 1 ${c.x[0][0]} changes ${c.Y} by ${L.m}. For ${dx} ${c.x[1][0]}, multiply.`.replace(/-/g,'−'),`Cada ${c.x[0][1]} cambia ${c.Y} en ${L.m}. Para ${dx} ${c.x[1][1]}, multiplica.`.replace(/-/g,'−')),mstep(`${dx}\\times(${L.m})=${dx*L.m}`)]
  const dir=(v:number):[string,string]=>v<0?[`It decreases by ${-v}.`,`Disminuye ${-v}.`]:[`It increases by ${v}.`,`Aumenta ${v}.`]
  return finishQ(q,txt(dir(dx*L.m)),[txt(dir(-dx*L.m)),txt(dir(L.m)),txt(dir(L.s+dx*L.m)),txt(dir(L.m+dx*Math.sign(L.m))),txt(dir(dx*L.m+Math.sign(L.m))),txt(dir(L.k*(dx+1)))],next(4))}
 const mm=[-6,-4,-3,-2,2,3,4,5,7][next(9)],bb=-9+next(19)
 q.prompt=T(`For the line ${minus(lin(String(mm),bb).replace(/([=+-])/g,' $1 ').replace('=  - ','= −').replace(/\s+/g,' '))}, by how much does y change when x increases by ${dx}?`,`Para la recta ${minus(lin(String(mm),bb).replace(/([=+-])/g,' $1 ').replace('=  - ','= −').replace(/\s+/g,' '))}, ¿cuánto cambia y cuando x aumenta ${dx}?`)
 q.solution=[tstep('The slope is the change in y for each 1 unit of x. The intercept does not matter here.','La pendiente es el cambio en y por cada unidad de x. El intercepto no importa aquí.'),mstep(`\\Delta y=${mm}\\times ${dx}=${mm*dx}`)]
 return finishQ(q,m(String(mm*dx)),[m(String(mm)),m(String(mm*dx+bb)),m(String(-mm*dx)),m(String(mm+dx)),m(String(mm*(dx+1))),m(String(mm*dx+1))],next(4))
}

for(const [en,es] of [[day3Title,'Día de entrenamiento ACT 3 · Pendiente e intercepto'],[day3Eyebrow,'CAMPAMENTO DE ENTRENAMIENTO ACT · DÍA 3'],[day3Skill,'Lee la pendiente y el intercepto de una recta a partir de una ecuación, una tabla, dos puntos o una historia, y di lo que significa cada número.'],
 ['Start it. Step it. Say it.','Empiézala. Da el paso. Dilo.'],['Scout tonight’s defense, read the line with a draining phone battery, beat the defense, pass Skill Practice, then practice on a screen that looks like the real ACT.','Estudia la defensa de hoy, lee la recta con la batería de un teléfono que se agota, vence a la defensa, pasa la práctica de destrezas y luego practica en una pantalla como la del ACT real.'],
 ['What the slope means','Lo que significa la pendiente'],['What the intercept means','Lo que significa el intercepto'],['Slope from two points','Pendiente con dos puntos'],['Slope from ax + by = c','Pendiente de ax + by = c'],['Line through two points','Recta por dos puntos'],['Change over an interval','Cambio en un intervalo'],
 [day3Info[0].value,'El libro de jugadas: lee la recta. Valor inicial (intercepto en y), la pendiente como el cambio por un paso, el signo y la inclinación, y lo que significa cada número con unidades, con la batería de un teléfono que se agota después de desconectarlo. Seis tipos de pregunta del ACT: significado de la pendiente, significado del intercepto, pendiente con dos puntos o una tabla, pendiente e intercepto de ax + by = c, la recta por dos puntos y el cambio en un intervalo.'],
 [day3Info[1].value,'Lee los números: 3 seguidas (una pista resaltada no cuenta). Vence a la defensa: marcador Tú contra Defensa (sin calificación). Práctica de destrezas: 10 preguntas, 70% para pasar, un grupo nuevo si no. Práctica ACT: estrellas doradas de 6, tres correctas seguidas por tipo.'],
 [day3Info[2].value,'Informe de la defensa de hoy, una batería y una gráfica en vivo, la escalera de la pendiente, dos rondas de básquetbol de 1 minuto, la palabra del maestro para la práctica de destrezas y una pantalla de examen como la del ACT con Revisar, Marcar, eliminador, cronómetro y una ventana de Desmos/papel borrador que puedes mover y cambiar de tamaño.']] as [string,string][])b(en,es)
