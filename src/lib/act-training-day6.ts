/** ACT Training Day 6 · Data, Statistics and Tables (College Board Official SAT Practice Lesson 9 topic).
 *  Original generated problems only. Every English sentence is registered with its Spanish version. */
import {bilingual as b} from './act-training-spanish.ts'
import {finishQ,mstep,qrng,tstep,type Choice,type TrainingQuestion} from './act-playbook.ts'

export const day6Title='ACT Training Day 6 · Data, Statistics and Tables'
export const day6Eyebrow='ACT TRAINING CAMP · DAY 6'
export const day6Skill='Use totals to work with means, find medians, see what an outlier does, and read probabilities from tables.'
export const day6Types=['Score needed for an average','Median from a frequency table','Fix a wrong entry','Probability from a two-way table','Combine two groups','Percent change from data']
export const day6Info=[
 {label:'Skills',value:'The Playbook: Read the Stat Sheet. Read the labels before the numbers, work with the TOTAL for means, line values up for the median (an outlier pulls the mean, not the median), and divide by the right total for probability, taught with a guard’s points per game and a shot chart. Six ACT question types: the score needed for an average, median from a frequency table, fixing a wrong entry, two-way table probability, combining two groups, and percent change.'},
 {label:'Scoring',value:'Read the stat sheet: 3 in a row (a highlight hint does not count). Beat the Defense: You vs Defense scoreboard (not graded). Skill Practice: 10 questions, 70% to pass, new set if not. ACT practice: gold stars out of 6, three correct in a row per type.'},
 {label:'Special features',value:'Tonight’s Defense scouting report, a bar graph whose scale you must read, stacks of points that level out to the mean, an outlier game that drags the mean, a shot chart table, a crowd line graph, two 1-minute basketball rounds, the teacher Skill Practice word, and an ACT-style test screen with Review, Bookmark, eliminator, timer and a Desmos/scratch paper window.'}
]
export const day6Warmup={story:'',examples:[],rules:[]}

const T=(en:string,es:string)=>b(en,es),m=(s:string):Choice=>({math:s})
const d1=(v:number)=>Number.isInteger(v)?String(v):String(Math.round(v*10)/10)
const gcd=(x:number,y:number):number=>y?gcd(y,x%y):x
const fr=(p:number,q:number)=>{const g=gcd(p,q);return q/g===1?String(p/g):`\\frac{${p/g}}{${q/g}}`}

export function day6Question(type:number,version:number,seed:number):TrainingQuestion{
 const next=qrng(type,version,seed),q:TrainingQuestion={id:`d6-${type}-${version}-${seed}`,type,prompt:'',choices:[],answer:0,solution:[]}
 if(type===0){
  const k=[3,4,5][next(3)],xs=Array.from({length:k},()=>70+next(26)),S=xs.reduce((a,v)=>a+v,0),goal=Math.ceil(S/k)+1+next(4),need=goal*(k+1)-S
  if(need>100||need<=goal)return day6Question(type,version+50,seed)
  const list=xs.slice(0,-1).join(', ')+' and '+xs[k-1],listEs=xs.slice(0,-1).join(', ')+' y '+xs[k-1]
  q.prompt=T(`Avery’s scores on the first ${k} tests were ${list}. What score on test ${k+1} would make the mean of all ${k+1} tests exactly ${goal}?`,`Las calificaciones de Avery en las primeras ${k} pruebas fueron ${listEs}. ¿Qué calificación en la prueba ${k+1} haría que la media de las ${k+1} pruebas fuera exactamente ${goal}?`)
  q.solution=[tstep('Work with totals: total needed − total so far.','Trabaja con totales: total necesario − total hasta ahora.'),mstep(`${goal}\\times ${k+1}=${goal*(k+1)}`),mstep(`${xs.join('+')}=${S}`),mstep(`${goal*(k+1)}-${S}=${need}`)]
  return finishQ(q,m(String(need)),[m(String(goal)),m(String(need+k)),m(String(need-k-1)),m(String(Math.round(S/k))),m(String(need+2*(k+1)))],next(4))
 }
 if(type===1){
  const vals=[0,1,2,3,4],cnt=vals.map(()=>1+next(8)),N=cnt.reduce((a,v)=>a+v,0)
  if(N%2===0)return day6Question(type,version+50,seed)
  const what=[['siblings','hermanos','students','estudiantes','how many siblings they have','cuántos hermanos tienen'],['pets','mascotas','families','familias','how many pets they have','cuántas mascotas tienen'],['books read last month','libros leídos el mes pasado','students','estudiantes','how many books they read last month','cuántos libros leyeron el mes pasado']][next(3)]
  const pos=(N+1)/2;let acc=0,med=0;for(let i=0;i<5;i++){acc+=cnt[i];if(acc>=pos){med=vals[i];break}}
  const mean=vals.reduce((a,v,i)=>a+v*cnt[i],0)/N,mode=vals[cnt.indexOf(Math.max(...cnt))]
  q.prompt=T(`A survey asked ${N} ${what[2]} ${what[4]}. Results: 0 → ${cnt[0]}, 1 → ${cnt[1]}, 2 → ${cnt[2]}, 3 → ${cnt[3]}, 4 → ${cnt[4]} ${what[2]}. What is the median number of ${what[0]}?`,`Una encuesta preguntó a ${N} ${what[3]} ${what[5]}. Resultados: 0 → ${cnt[0]}, 1 → ${cnt[1]}, 2 → ${cnt[2]}, 3 → ${cnt[3]}, 4 → ${cnt[4]} ${what[3]}. ¿Cuál es la mediana del número de ${what[1]}?`)
  q.solution=[tstep(`${N} answers, so the median is answer number (${N} + 1) ÷ 2 = ${pos} in order.`,`${N} respuestas, así que la mediana es la respuesta número (${N} + 1) ÷ 2 = ${pos} en orden.`),mstep(`\\text{running count: } ${cnt.map((_,i)=>cnt.slice(0,i+1).reduce((a,v)=>a+v,0)).join(',\\ ')}`),tstep(`Answer ${pos} falls in the ${med} group.`,`La respuesta ${pos} está en el grupo de ${med}.`)]
  return finishQ(q,m(String(med)),[m(String(mode)),m(d1(mean)),m('2'),m(String(Math.max(...cnt))),m(String(cnt[2])),m('1'),m('3')],next(4))
 }
 if(type===2){
  const n=[5,8,10,20][next(4)],M=60+next(30),X=40+next(30),diff=[5,10,15,20,25][next(5)]*(n===20?2:1),Y=X+diff,newM=M+diff/n
  q.prompt=T(`The mean of ${n} scores was ${M}. Later the teacher found that one score was recorded as ${X} when it was really ${Y}. What is the correct mean?`,`La media de ${n} calificaciones era ${M}. Luego el maestro vio que una calificación se anotó como ${X} cuando en realidad era ${Y}. ¿Cuál es la media correcta?`)
  q.solution=[tstep('Fix the total, then divide again.','Corrige el total y vuelve a dividir.'),mstep(`${M}\\times ${n}=${M*n}`),mstep(`${M*n}-${X}+${Y}=${M*n+diff}`),mstep(`${M*n+diff}\\div ${n}=${d1(newM)}`)]
  return finishQ(q,m(d1(newM)),[m(d1(M+diff)),m(d1(M+diff/(n-1))),m(String(M)),m(d1(M-diff/n)),m(d1((M+Y)/2))],next(4))
 }
 if(type===3){
  const g=[['juniors','estudiantes de tercer año','seniors','estudiantes de último año'],['boys','niños','girls','niñas']][next(2)],o=[['basketball','básquetbol','soccer','fútbol'],['the bus','el autobús','a car','un carro']][next(2)]
  const a=[12,15,18,20,24][next(5)],bb=[8,10,12,16][next(4)],c=[9,14,16,21][next(4)],d=[6,11,15,19][next(4)],tot=a+bb+c+d,ask=next(3)
  const fav=o[0]==='basketball'?['prefer','prefieren']:['ride','van en']
  q.prompt=T(`In a survey, ${a} ${g[0]} ${fav[0]} ${o[0]} and ${bb} ${g[0]} ${fav[0]} ${o[2]}; ${c} ${g[2]} ${fav[0]} ${o[0]} and ${d} ${g[2]} ${fav[0]} ${o[2]}. `+(ask===0?`If one of the ${g[2]} is chosen at random, what is the probability that this student ${fav[0]==='prefer'?'prefers':'rides'} ${o[0]}?`:ask===1?`If a student who ${fav[0]==='prefer'?'prefers':'rides'} ${o[2]} is chosen at random, what is the probability that the student is one of the ${g[0]}?`:`If one student is chosen at random from everyone surveyed, what is the probability that the student is one of the ${g[2]} who ${fav[0]} ${o[2]}?`),
   `En una encuesta, ${a} ${g[1]} ${fav[1]} ${o[1]} y ${bb} ${g[1]} ${fav[1]} ${o[3]}; ${c} ${g[3]} ${fav[1]} ${o[1]} y ${d} ${g[3]} ${fav[1]} ${o[3]}. `+(ask===0?`Si se elige al azar a uno de los ${g[3]}, ¿cuál es la probabilidad de que ${fav[1]==='prefieren'?'prefiera':'vaya en'} ${o[1]}?`:ask===1?`Si se elige al azar a un estudiante que ${fav[1]==='prefieren'?'prefiere':'va en'} ${o[3]}, ¿cuál es la probabilidad de que sea de los ${g[1]}?`:`Si se elige al azar a un estudiante de todos los encuestados, ¿cuál es la probabilidad de que sea de los ${g[3]} que ${fav[1]} ${o[3]}?`))
  const [p,qq]=ask===0?[c,c+d]:ask===1?[bb,bb+d]:[d,tot]
  q.solution=[tstep(ask===2?'Out of everyone: divide by the grand total.':'“Of” this group: divide by that group’s total, not the grand total.',ask===2?'De todos: divide entre el total general.':'“De” este grupo: divide entre el total de ese grupo, no el total general.'),mstep(`\\dfrac{${p}}{${qq}}=${fr(p,qq).replace('\\frac','\\dfrac')}`)]
  return finishQ(q,m(fr(p,qq)),[m(fr(p,tot)),m(fr(ask===0?d:ask===1?d:c,qq)),m(fr(p,ask===0?a+c:ask===1?a+bb:c+d)),m(fr(qq-p===0?1:qq-p,tot))],next(4))
 }
 if(type===4){
  const nA=[10,12,15,20,25][next(5)],nB=[10,15,20,30][next(4)],mA=70+next(20),mB=70+next(20),all=(nA*mA+nB*mB)/(nA+nB)
  if(mA===mB||!Number.isInteger(all*10))return day6Question(type,version+50,seed)
  q.prompt=T(`Team A has ${nA} players with a mean free-throw percentage of ${mA}. Team B has ${nB} players with a mean of ${mB}. What is the mean for all ${nA+nB} players?`,`El equipo A tiene ${nA} jugadores con un porcentaje medio de tiros libres de ${mA}. El equipo B tiene ${nB} jugadores con una media de ${mB}. ¿Cuál es la media de los ${nA+nB} jugadores?`)
  q.solution=[tstep('Do not average the averages. Add the totals.','No promedies los promedios. Suma los totales.'),mstep(`${nA}(${mA})+${nB}(${mB})=${nA*mA}+${nB*mB}=${nA*mA+nB*mB}`),mstep(`${nA*mA+nB*mB}\\div ${nA+nB}=${d1(all)}`)]
  return finishQ(q,m(d1(all)),[m(d1((mA+mB)/2)),m(d1(all+1)),m(d1(all-1.5)),m(d1((mA*nB+mB*nA)/(nA+nB))),m(d1(all+2.5)),m(String(Math.max(mA,mB)))],next(4))
 }
 const A=[200,250,400,500,800][next(5)],pct=[10,15,20,25,30,40][next(6)],up=next(2)===1,B=A+(up?1:-1)*A*pct/100
 const thing=[['Attendance at home games','La asistencia a los partidos de local','fans','aficionados'],['The number of followers of the team page','El número de seguidores de la página del equipo','followers','seguidores']][next(2)]
 q.prompt=T(`${thing[0]} went from ${A} ${thing[2]} last season to ${B} ${thing[2]} this season. What was the percent ${up?'increase':'decrease'}?`,`${thing[1]} pasó de ${A} ${thing[3]} la temporada pasada a ${B} ${thing[3]} esta temporada. ¿Cuál fue el porcentaje de ${up?'aumento':'disminución'}?`)
 q.solution=[tstep('Percent change = change ÷ ORIGINAL amount.','Cambio porcentual = cambio ÷ cantidad ORIGINAL.'),mstep(`\\dfrac{${Math.abs(B-A)}}{${A}}=${Math.abs(B-A)/A}=${pct}\\%`)]
 return finishQ(q,m(`${pct}\\%`),[m(`${d1(Math.abs(B-A)/B*100)}\\%`),m(`${Math.abs(B-A)}\\%`),m(`${d1(B/A*100)}\\%`),m(`${pct*2}\\%`)],next(4))
}

for(const [en,es] of [[day6Title,'Día de entrenamiento ACT 6 · Datos, estadística y tablas'],[day6Eyebrow,'CAMPAMENTO DE ENTRENAMIENTO ACT · DÍA 6'],[day6Skill,'Usa totales para trabajar con medias, encuentra medianas, observa qué hace un valor atípico y lee probabilidades en tablas.'],
 ['Averages hide a total.','Los promedios esconden un total.'],['Scout tonight’s defense, read a guard’s stat sheet, beat the defense, pass Skill Practice, then practice on a screen that looks like the real ACT.','Estudia la defensa de hoy, lee la hoja de estadísticas de una base, vence a la defensa, pasa la práctica de destrezas y luego practica en una pantalla como la del ACT real.'],
 ['Score needed for an average','Calificación necesaria para un promedio'],['Median from a frequency table','Mediana de una tabla de frecuencias'],['Fix a wrong entry','Corrige un dato equivocado'],['Probability from a two-way table','Probabilidad de una tabla de doble entrada'],['Combine two groups','Combina dos grupos'],['Percent change from data','Cambio porcentual con datos'],
 [day6Info[0].value,'El libro de jugadas: lee la hoja de estadísticas. Lee las etiquetas antes que los números, trabaja con el TOTAL para las medias, ordena los valores para la mediana (un valor atípico mueve la media, no la mediana) y divide entre el total correcto para la probabilidad, con los puntos por partido de una base y una tabla de tiros. Seis tipos de preguntas del ACT: la calificación necesaria para un promedio, la mediana de una tabla de frecuencias, corregir un dato equivocado, probabilidad en tablas de doble entrada, combinar dos grupos y cambio porcentual.'],
 [day6Info[1].value,'Lee la hoja de estadísticas: 3 seguidas (una pista resaltada no cuenta). Vence a la defensa: marcador Tú contra Defensa (sin calificación). Práctica de destrezas: 10 preguntas, 70% para pasar, un grupo nuevo si no. Práctica ACT: estrellas doradas de 6, tres correctas seguidas por tipo.'],
 [day6Info[2].value,'Informe de la defensa de hoy, una gráfica de barras cuya escala debes leer, pilas de puntos que se nivelan en la media, un partido atípico que jala la media, una tabla de tiros, una gráfica lineal del público, dos rondas de básquetbol de 1 minuto, la palabra del maestro para la práctica de destrezas y una pantalla estilo ACT con Revisar, Marcar, eliminador, cronómetro y una ventana de Desmos/papel de borrador.']] as [string,string][])b(en,es)
