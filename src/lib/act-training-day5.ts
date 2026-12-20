/** ACT Training Day 5 · Linear, Exponential and Quadratic Models (College Board Official SAT Practice Lesson 8 topic).
 *  Original generated problems only. Every English sentence is registered with its Spanish version. */
import {bilingual as b} from './act-training-spanish.ts'
import {finishQ,mstep,num,qrng,tex,tstep,type Choice,type TrainingQuestion} from './act-playbook.ts'

export const day5Title='ACT Training Day 5 · Linear, Exponential and Quadratic Models'
export const day5Eyebrow='ACT TRAINING CAMP · DAY 5'
export const day5Skill='Tell linear (add), exponential (multiply) and quadratic (up and down) models apart, and read what their numbers mean.'
export const day5Types=['Which equation fits the table?','What the growth factor means','Write the exponential model','Doubling and halving time','The peak of the shot','When does the exponential pass?']
export const day5Info=[
 {label:'Skills',value:'The Playbook: Add or Multiply? Linear models add the same amount each step, exponential models multiply by the same number, quadratic models go up and down like a shot, and every number in a model has a meaning. Taught with a dunk highlight video racing another clip and the arc of a basketball shot. Six ACT question types: matching a table to its equation, growth factors, writing exponential models, doubling and halving time, the peak of a quadratic, and when an exponential passes a linear model.'},
 {label:'Scoring',value:'Add or multiply: 3 in a row (a highlight hint does not count). Beat the Defense: You vs Defense scoreboard (not graded). Skill Practice: 10 questions, 70% to pass, new set if not. ACT practice: gold stars out of 6, three correct in a row per type.'},
 {label:'Special features',value:'Tonight’s Defense scouting report, a views race between a +500-a-day clip and a doubling clip, percent growth and decay as multipliers, the shot arc with its differences, two 1-minute basketball rounds, the teacher Skill Practice word, and an ACT-style test screen with Review, Bookmark, eliminator, timer and a Desmos/scratch paper window.'}
]
export const day5Warmup={story:'',examples:[],rules:[]}

const T=(en:string,es:string)=>b(en,es),txt=(en:string,es:string):Choice=>({text:b(en,es)}),m=(s:string):Choice=>({math:s})

export function day5Question(type:number,version:number,seed:number):TrainingQuestion{
 const next=qrng(type,version,seed),q:TrainingQuestion={id:`d5-${type}-${version}-${seed}`,type,prompt:'',choices:[],answer:0,solution:[]}
 if(type===0){
  const which=next(3),a=2+next(5),d=2+next(4),f=[2,3][next(2)],p=[2,3,4][next(3)]
  const lin=(x:number)=>a+d*x,ex=(x:number)=>a*f**x,quad=(x:number)=>p*x*x+a,fn=[lin,ex,quad][which],ys=[0,1,2,3].map(fn)
  if(which===0&&(d===f||d===a))return day5Question(type,version+50,seed)
  q.prompt=T(`The table shows values of y for x = 0, 1, 2 and 3: y = ${ys.join(', ')}. Which equation fits the table?`,`La tabla muestra valores de y para x = 0, 1, 2 y 3: y = ${ys.join(', ')}. ¿Qué ecuación describe la tabla?`)
  const eLin=`y=${a}+${d}x`,eEx=`y=${a}(${f})^{x}`,eQ=`y=${p}x^{2}+${a}`
  const diffs=ys.slice(1).map((y,i)=>y-ys[i])
  q.solution=which===0?[tstep('The differences are all the same, so ADD: linear.','Las diferencias son todas iguales, así que SUMA: lineal.'),mstep(`\\text{differences: } ${diffs.join(',\\ ')}`),mstep(eLin)]
   :which===1?[tstep('Each y is the one before times the same number, so MULTIPLY: exponential.','Cada y es la anterior por el mismo número, así que MULTIPLICA: exponencial.'),mstep(`\\text{ratios: } ${ys.slice(1).map((y,i)=>`${y}\\div ${ys[i]}=${f}`).join(',\\ ')}`),mstep(eEx)]
   :[tstep('The differences change by the same amount, so it is quadratic.','Las diferencias cambian en la misma cantidad, así que es cuadrática.'),mstep(`\\text{differences: } ${diffs.join(',\\ ')}\\quad\\text{(each grows by } ${2*p})`),mstep(eQ)]
  const others=[eLin,eEx,eQ].filter((_,i)=>i!==which)
  return finishQ(q,m([eLin,eEx,eQ][which]),[...others.map(m),m(`y=${a}x+${ys[1]-a}`),m(`y=${ys[1]}x^{2}+${a}`),m(`y=${a}+${ys[1]-a}x`)],next(4))
 }
 if(type===1){
  const ctx=[['The number of members of a fan club is modeled by','El número de miembros de un club de fans se modela con','M','t','years','años'],['The value of a laptop is modeled by','El valor de una computadora portátil se modela con','V','t','years','años'],['The number of fish in a lake is modeled by','El número de peces en un lago se modela con','F','t','years','años']][next(3)]
  const grow=ctx[2]!=='V'&&next(3)!==0,r=[3,4,5,6,8,12,15,20][next(8)],fac=grow?1+r/100:1-r/100,A=[1200,2400,850,5000][next(4)],F=(Math.round(fac*100)/100).toFixed(2)
  q.prompt=T(`${ctx[0]} ${ctx[2]} = ${num(A)}(${F})^${ctx[3]}, where ${ctx[3]} is the number of ${ctx[4]} from now. What does ${F} tell you?`,`${ctx[1]} ${ctx[2]} = ${num(A)}(${F})^${ctx[3]}, donde ${ctx[3]} es el número de ${ctx[5]} a partir de ahora. ¿Qué indica ${F}?`)
  q.solution=[tstep(grow?`${F} is more than 1, so it grows. ${F} = 1 + ${(r/100).toFixed(2)}.`:`${F} is less than 1, so it shrinks. ${F} = 1 − ${(r/100).toFixed(2)}.`,grow?`${F} es mayor que 1, así que crece. ${F} = 1 + ${(r/100).toFixed(2)}.`:`${F} es menor que 1, así que disminuye. ${F} = 1 − ${(r/100).toFixed(2)}.`),tstep(grow?`It grows by ${r}% each year.`:`It decreases by ${r}% each year.`,grow?`Crece un ${r}% cada año.`:`Disminuye un ${r}% cada año.`)]
  const g=(k:number)=>txt(`It increases by ${k}% each year.`,`Aumenta un ${k}% cada año.`),dn=(k:number)=>txt(`It decreases by ${k}% each year.`,`Disminuye un ${k}% cada año.`)
  return finishQ(q,grow?g(r):dn(r),grow?[dn(r),g(100+r),txt(`It increases by ${F} each year.`,`Aumenta ${F} cada año.`)]:[g(r),dn(100-r),txt(`It decreases by ${F} each year.`,`Disminuye ${F} cada año.`)],next(4))
 }
 if(type===2){
  const ctx=[['A new phone costs','Un teléfono nuevo cuesta','loses','pierde','of its value each year','de su valor cada año',false],['A town has','Un pueblo tiene','grows by','crece un','each year','cada año',true],['A scholarship fund holds','Un fondo de becas tiene','grows by','crece un','each year','cada año',true],['A used truck is worth','Una camioneta usada vale','loses','pierde','of its value each year','de su valor cada año',false]][next(4)]
  const grow=ctx[6] as boolean,money=ctx[1]!=='Un pueblo tiene',A=[800,1200,15000,24000,4500][next(5)],r=[2,4,5,10,15,25][next(6)],fac=grow?1+r/100:1-r/100,F=String(Math.round(fac*100)/100)
  const amt=money?`$${num(A)}`:`${num(A)} people`,amtEs=money?`$${num(A)}`:`${num(A)} personas`
  q.prompt=T(`${ctx[0]} ${amt}. It ${ctx[2]} ${r}% ${ctx[4]}. Which expression gives the ${money?'value':'population'} after t years?`,`${ctx[1]} ${amtEs}. ${String(ctx[3]).charAt(0).toUpperCase()+String(ctx[3]).slice(1)} ${r}% ${ctx[5]}. ¿Qué expresión da ${money?'el valor':'la población'} después de t años?`)
  q.solution=[tstep(grow?`Growing ${r}% keeps 100% and adds ${r}%: multiply by ${F} each year.`:`Losing ${r}% leaves ${100-r}%: multiply by ${F} each year.`,grow?`Crecer un ${r}% mantiene el 100% y suma el ${r}%: multiplica por ${F} cada año.`:`Perder un ${r}% deja el ${100-r}%: multiplica por ${F} cada año.`),mstep(`${tex(A)}(${F})^{t}`)]
  const other=String(Math.round((grow?1-r/100:1+r/100)*100)/100)
  return finishQ(q,m(`${tex(A)}(${F})^{t}`),[m(`${tex(A)}(${other})^{t}`),m(`${tex(A)}(${r/100})^{t}`),m(`${tex(A)}(${r})^{t}`),m(`${tex(A)}(1${grow?'+':'-'}${r/100}t)`)],next(4))
 }
 if(type===3){
  const half=next(2)===1,A=half?[800,1600,640,960][next(4)]:[50,150,300,250][next(4)],per=[2,3,4,5,6][next(5)],k=half?2+next(3):2+next(4),tt=per*k,ans=half?A/2**k:A*2**k
  if(!Number.isInteger(ans))return day5Question(type,version+50,seed)
  q.prompt=half?T(`A dose of ${A} milligrams of a medicine is in a patient’s body. The amount is cut in half every ${per} hours. How many milligrams are left after ${tt} hours?`,`Una dosis de ${A} miligramos de un medicamento está en el cuerpo de un paciente. La cantidad se reduce a la mitad cada ${per} horas. ¿Cuántos miligramos quedan después de ${tt} horas?`)
   :T(`A culture starts with ${A} bacteria and doubles every ${per} hours. How many bacteria are there after ${tt} hours?`,`Un cultivo empieza con ${A} bacterias y se duplica cada ${per} horas. ¿Cuántas bacterias hay después de ${tt} horas?`)
  q.solution=[tstep(`Count the ${half?'halvings':'doublings'} first: ${tt} ÷ ${per} = ${k}.`,`Primero cuenta las veces que se ${half?'reduce a la mitad':'duplica'}: ${tt} ÷ ${per} = ${k}.`),mstep(half?`${A}\\left(\\tfrac{1}{2}\\right)^{${k}}=${tex(ans)}`:`${A}(2)^{${k}}=${tex(ans)}`)]
  return finishQ(q,m(tex(ans)),(half?[A/2**(k+1),A/2**(k-1),A-ans,Math.round(A/(2*k)),A/2,A/4+1]:[A*2*k,A+2*tt,A*2**(k+1),A*2**(k-1),A*tt,A*k]).map(v=>m(tex(Math.round(v*10)/10))),next(4))
 }
 if(type===4){
  const bq=[32,48,64,80,96][next(5)],c=[4,5,6,7][next(4)],tv=bq/32,hm=16*tv*tv+c,askT=(seed+version)%3===2
  q.prompt=askT?T(`The height of a basketball shot, in feet, t seconds after it leaves a player’s hand is h = −16t² + ${bq}t + ${c}. How many seconds after the shot does the ball reach its highest point?`,`La altura de un tiro de básquetbol, en pies, t segundos después de salir de la mano del jugador es h = −16t² + ${bq}t + ${c}. ¿Cuántos segundos después del tiro llega la pelota a su punto más alto?`)
   :T(`The height of a ball, in feet, t seconds after it is thrown up is h = −16t² + ${bq}t + ${c}. What is the greatest height the ball reaches?`,`La altura de una pelota, en pies, t segundos después de lanzarla hacia arriba es h = −16t² + ${bq}t + ${c}. ¿Cuál es la mayor altura que alcanza la pelota?`)
  q.solution=[tstep('The top of the arc is the vertex: t = −b ÷ (2a).','La parte más alta del arco es el vértice: t = −b ÷ (2a).'),mstep(`t=\\dfrac{-${bq}}{2(-16)}=${tv}`),...(askT?[]:[mstep(`h=-16(${tv})^{2}+${bq}(${tv})+${c}=${hm}`)])]
  const tvs=String(tv)
  return askT?finishQ(q,m(tvs),[m(String(tv*2)),m(String(bq/16+1)),m(String(c)),m(String(tv+0.5))],next(4)):finishQ(q,m(String(hm)),[m(String(c)),m(String(hm-c+bq)),m(String(32*tv*tv+c)),m(String(bq+c))],next(4))
 }
 const S=[100,120,150,200][next(4)],dd=[10,15,20,25][next(4)],s0=[2,3,4,5][next(4)]
 let w=0;while(s0*2**w<=S+dd*w)w++
 q.prompt=T(`Plan A starts with $${S} and adds $${dd} each week. Plan B starts with $${s0} and doubles each week. After how many weeks does Plan B first have more money than Plan A?`,`El plan A empieza con $${S} y agrega $${dd} cada semana. El plan B empieza con $${s0} y se duplica cada semana. ¿Después de cuántas semanas tiene el plan B más dinero que el plan A por primera vez?`)
 q.solution=[tstep('A adds (linear). B multiplies (exponential). Make a table until B passes A.','A suma (lineal). B multiplica (exponencial). Haz una tabla hasta que B pase a A.'),mstep(`\\text{week } ${w-1}:\\ A=${S+dd*(w-1)},\\ B=${s0*2**(w-1)}`),mstep(`\\text{week } ${w}:\\ A=${S+dd*w},\\ B=${s0*2**w}`)]
 return finishQ(q,m(String(w)),[m(String(w-1)),m(String(w+1)),m(String(w+2)),m(String(Math.round(S/dd)))],next(4))
}

for(const [en,es] of [[day5Title,'Día de entrenamiento ACT 5 · Modelos lineales, exponenciales y cuadráticos'],[day5Eyebrow,'CAMPAMENTO DE ENTRENAMIENTO ACT · DÍA 5'],[day5Skill,'Distingue modelos lineales (sumar), exponenciales (multiplicar) y cuadráticos (subir y bajar), y lee qué significan sus números.'],
 ['Add it. Multiply it. Arc it.','Súmalo. Multiplícalo. Arquéalo.'],['Scout tonight’s defense, race two highlight videos, beat the defense, pass Skill Practice, then practice on a screen that looks like the real ACT.','Estudia la defensa de hoy, compara dos videos de jugadas, vence a la defensa, pasa la práctica de destrezas y luego practica en una pantalla como la del ACT real.'],
 ['Which equation fits the table?','¿Qué ecuación describe la tabla?'],['What the growth factor means','Qué significa el factor de crecimiento'],['Write the exponential model','Escribe el modelo exponencial'],['Doubling and halving time','Tiempo para duplicarse o reducirse a la mitad'],['The peak of the shot','El punto más alto del tiro'],['When does the exponential pass?','¿Cuándo pasa el exponencial?'],
 [day5Info[0].value,'El libro de jugadas: ¿sumar o multiplicar? Los modelos lineales suman la misma cantidad en cada paso, los exponenciales multiplican por el mismo número, los cuadráticos suben y bajan como un tiro, y cada número de un modelo tiene un significado. Se enseña con un video de una clavada que compite con otro video y con el arco de un tiro de básquetbol. Seis tipos de preguntas del ACT: relacionar una tabla con su ecuación, factores de crecimiento, escribir modelos exponenciales, tiempo para duplicarse o reducirse a la mitad, el punto más alto de una cuadrática y cuándo un modelo exponencial pasa a uno lineal.'],
 [day5Info[1].value,'Sumar o multiplicar: 3 seguidas (una pista resaltada no cuenta). Vence a la defensa: marcador Tú contra Defensa (sin calificación). Práctica de destrezas: 10 preguntas, 70% para pasar, un grupo nuevo si no. Práctica ACT: estrellas doradas de 6, tres correctas seguidas por tipo.'],
 [day5Info[2].value,'Informe de la defensa de hoy, una carrera de vistas entre un video que gana 500 por día y uno que se duplica, crecimiento y disminución porcentual como multiplicadores, el arco del tiro con sus diferencias, dos rondas de básquetbol de 1 minuto, la palabra del maestro para la práctica de destrezas y una pantalla estilo ACT con Revisar, Marcar, eliminador, cronómetro y una ventana de Desmos/papel de borrador.'],
 ['Skills','Destrezas'],['Scoring','Puntuación'],['Special features','Funciones especiales']] as [string,string][])b(en,es)
