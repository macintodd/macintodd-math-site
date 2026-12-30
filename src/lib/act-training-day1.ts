/** ACT Training Day 1 · Linear Equations in Context (College Board Official SAT Practice Lesson 1 topic).
 *  Original generated problems only; nothing is copied from the lesson PDF. Every English sentence is
 *  registered with its Spanish version through `bilingual`. */
import {bilingual as b} from './act-training-spanish.ts'

export const day1Title='ACT Training Day 1 · Linear Equations in Context'
export const day1Eyebrow='ACT TRAINING CAMP · DAY 1'
export const day1Skill='Write and solve linear equations, inequalities and functions from word problems.'
export const day1Types=['Predict a value','Choose the model','First time it reaches a goal','What the numbers mean','Solve in context','Budget inequality']
/** Start screen goals, in order. */
export const day1Goals=[b('3 correct in a row per skill','3 correctas seguidas por destreza'),b('Earn a gold star in each skill','Gana una estrella dorada en cada destreza'),b('Spot the parts 3 in a row = 1 minute of basketball','Encuentra las partes 3 seguidas = 1 minuto de básquetbol')]
export const day1Info=[
 {label:'Skills',value:'The Playbook: meet y = 40 + 10x on a fruit punch tank (why 40, why 10, what is y), change the starting amount, change the fill rate and read the graph, then five everyday linear problems (fill, drain, savings, ride, job) with a slider, and one full problem solved in Desmos; then six ACT question types: predict a value, choose the model, first time a goal is reached, what the numbers mean, solve in context and budget inequalities.'},
 {label:'Scoring',value:'Spot the parts: 3 in a row (a highlight hint does not count). Skill Practice: 10 questions, 70% to pass, new set if not. ACT practice: gold stars out of 6, three correct in a row per type.'},
 {label:'Special features',value:'Two 1-minute basketball rounds (after spotting the parts and after passing Skill Practice), the teacher Skill Practice word, and an ACT-style test screen with Review, Bookmark, eliminator, timer and a Desmos/scratch paper window you can drag and resize.'}
]

export type Choice={math?:string;text?:string}
export type Step={text?:string;math?:string}
export type TrainingQuestion={id:string;type:number;prompt:string;choices:Choice[];answer:number;solution:Step[]}

const n=(v:number)=>v.toLocaleString('en-US')
const money=(v:number)=>'$'+n(v)
const tex=(v:number)=>n(v).replace(/,/g,'{,}')
const texMoney=(v:number)=>'\\$'+tex(v)

type Growth={story:(a:number,r:number)=>[string,string];value:(t:number)=>[string,string];model:[string,string];reach:(goal:number)=>[string,string];unit:[string,string];units:[string,string];thing:[string,string];dollars?:boolean;letter:string;fn:string}
const growth:Growth[]=[
 {story:(a,r)=>[`A town has ${n(a)} miles of bike trails. It adds ${r} miles of new trail each year.`,`Un pueblo tiene ${n(a)} millas de senderos para bicicletas. Agrega ${r} millas de sendero nuevo cada año.`],
  value:t=>[`How many miles of trail will the town have after ${t} years?`,`¿Cuántas millas de sendero tendrá el pueblo después de ${t} años?`],
  model:['Which function T gives the miles of trail the town will have after n years?','¿Qué función T da las millas de sendero que tendrá el pueblo después de n años?'],
  reach:g=>[`After how many years will the town first have at least ${n(g)} miles of trail?`,`¿Después de cuántos años tendrá el pueblo por primera vez al menos ${n(g)} millas de sendero?`],
  unit:['year','año'],units:['years','años'],thing:['miles of trail','millas de sendero'],letter:'n',fn:'T'},
 {story:(a,r)=>[`Maya has ${money(a)} in savings. She deposits ${money(r)} every week and makes no withdrawals.`,`Maya tiene ${money(a)} ahorrados. Deposita ${money(r)} cada semana y no retira dinero.`],
  value:t=>[`How much money will Maya have saved after ${t} weeks?`,`¿Cuánto dinero tendrá Maya ahorrado después de ${t} semanas?`],
  model:['Which function S gives the amount Maya will have saved after w weeks?','¿Qué función S da la cantidad que Maya tendrá ahorrada después de w semanas?'],
  reach:g=>[`After how many weeks will Maya first have at least ${money(g)} saved?`,`¿Después de cuántas semanas tendrá Maya por primera vez al menos ${money(g)} ahorrados?`],
  unit:['week','semana'],units:['weeks','semanas'],thing:['dollars','dólares'],dollars:true,letter:'w',fn:'S'},
 {story:(a,r)=>[`A school library has ${n(a)} books. It adds ${r} new books each month and removes none.`,`Una biblioteca escolar tiene ${n(a)} libros. Agrega ${r} libros nuevos cada mes y no retira ninguno.`],
  value:t=>[`How many books will the library have after ${t} months?`,`¿Cuántos libros tendrá la biblioteca después de ${t} meses?`],
  model:['Which function B gives the number of books in the library after m months?','¿Qué función B da el número de libros de la biblioteca después de m meses?'],
  reach:g=>[`After how many months will the library first have at least ${n(g)} books?`,`¿Después de cuántos meses tendrá la biblioteca por primera vez al menos ${n(g)} libros?`],
  unit:['month','mes'],units:['months','meses'],thing:['books','libros'],letter:'m',fn:'B'},
 {story:(a,r)=>[`A team’s fan page has ${n(a)} followers. It gains ${r} new followers each day.`,`La página de aficionados de un equipo tiene ${n(a)} seguidores. Gana ${r} seguidores nuevos cada día.`],
  value:t=>[`How many followers will the page have after ${t} days?`,`¿Cuántos seguidores tendrá la página después de ${t} días?`],
  model:['Which function F gives the number of followers after d days?','¿Qué función F da el número de seguidores después de d días?'],
  reach:g=>[`After how many days will the page first have at least ${n(g)} followers?`,`¿Después de cuántos días tendrá la página por primera vez al menos ${n(g)} seguidores?`],
  unit:['day','día'],units:['days','días'],thing:['followers','seguidores'],letter:'d',fn:'F'},
 {story:(a,r)=>[`A pool already holds ${n(a)} gallons of water. A hose adds ${r} gallons each minute.`,`Una piscina ya tiene ${n(a)} galones de agua. Una manguera agrega ${r} galones cada minuto.`],
  value:t=>[`How many gallons of water will the pool hold after ${t} minutes?`,`¿Cuántos galones de agua tendrá la piscina después de ${t} minutos?`],
  model:['Which function P gives the gallons of water in the pool after t minutes?','¿Qué función P da los galones de agua en la piscina después de t minutos?'],
  reach:g=>[`After how many minutes will the pool first hold at least ${n(g)} gallons?`,`¿Después de cuántos minutos tendrá la piscina por primera vez al menos ${n(g)} galones?`],
  unit:['minute','minuto'],units:['minutes','minutos'],thing:['gallons','galones'],letter:'t',fn:'P'}
]
type Decline={story:(a:number,r:number)=>[string,string];value:(t:number)=>[string,string];model:[string,string];dollars?:boolean;letter:string;fn:string}
const decline:Decline[]=[
 {story:(a,r)=>[`A water tank holds ${n(a)} gallons. A valve is opened, and the tank drains ${r} gallons each minute.`,`Un tanque tiene ${n(a)} galones. Se abre una válvula y el tanque pierde ${r} galones cada minuto.`],
  value:t=>[`How many gallons will be left in the tank after ${t} minutes?`,`¿Cuántos galones quedarán en el tanque después de ${t} minutos?`],
  model:['Which function W gives the gallons left in the tank after t minutes?','¿Qué función W da los galones que quedan en el tanque después de t minutos?'],letter:'t',fn:'W'},
 {story:(a,r)=>[`A gift card starts with ${money(a)}. Each week, ${money(r)} is spent from it.`,`Una tarjeta de regalo empieza con ${money(a)}. Cada semana se gastan ${money(r)} de ella.`],
  value:t=>[`How much money will be left on the card after ${t} weeks?`,`¿Cuánto dinero quedará en la tarjeta después de ${t} semanas?`],
  model:['Which function G gives the amount left on the card after w weeks?','¿Qué función G da la cantidad que queda en la tarjeta después de w semanas?'],dollars:true,letter:'w',fn:'G'}
]
type Cost={story:(rate:number,fee:number)=>[string,string];v:string;total:string;rate:[string,string];fee:[string,string];total1:[string,string];count:[string,string];whole:[string,string];solve:(total:number)=>[string,string];units:[string,string]}
const costs:Cost[]=[
 {story:(r,f)=>[`A plumber uses C = ${r}h + ${f} to find the total charge C, in dollars, for a job that lasts h hours.`,`Un plomero usa C = ${r}h + ${f} para calcular el cobro total C, en dólares, de un trabajo que dura h horas.`],v:'h',total:'C',
  rate:['The charge for each hour of work','El cobro por cada hora de trabajo'],fee:['A charge added to every job, no matter how long it lasts','Un cobro que se suma a cada trabajo, sin importar cuánto dure'],total1:['The total charge for a 1-hour job','El cobro total de un trabajo de 1 hora'],count:['The number of hours the job lasts','El número de horas que dura el trabajo'],whole:['The total charge for the job','El cobro total del trabajo'],
  solve:t=>[`The plumber charged ${money(t)} for a job. How many hours did the job last?`,`El plomero cobró ${money(t)} por un trabajo. ¿Cuántas horas duró el trabajo?`],units:['hours','horas']},
 {story:(r,f)=>[`A taxi company uses F = ${r}m + ${f} to find the fare F, in dollars, for a ride of m miles.`,`Una compañía de taxis usa F = ${r}m + ${f} para calcular la tarifa F, en dólares, de un viaje de m millas.`],v:'m',total:'F',
  rate:['The cost for each mile of the ride','El costo por cada milla del viaje'],fee:['A charge added to every ride, no matter how far it goes','Un cobro que se suma a cada viaje, sin importar la distancia'],total1:['The fare for a 1-mile ride','La tarifa de un viaje de 1 milla'],count:['The number of miles in the ride','El número de millas del viaje'],whole:['The total fare for the ride','La tarifa total del viaje'],
  solve:t=>[`A ride cost ${money(t)}. How many miles long was the ride?`,`Un viaje costó ${money(t)}. ¿Cuántas millas tuvo el viaje?`],units:['miles','millas']},
 {story:(r,f)=>[`A gym uses T = ${r}k + ${f} to find the total cost T, in dollars, of a membership that lasts k months, including a sign-up fee.`,`Un gimnasio usa T = ${r}k + ${f} para calcular el costo total T, en dólares, de una membresía de k meses, incluida una cuota de inscripción.`],v:'k',total:'T',
  rate:['The cost of each month of membership','El costo de cada mes de membresía'],fee:['The one-time sign-up fee','La cuota única de inscripción'],total1:['The total cost of a 1-month membership','El costo total de una membresía de 1 mes'],count:['The number of months of membership','El número de meses de membresía'],whole:['The total cost of the membership','El costo total de la membresía'],
  solve:t=>[`Jordan paid ${money(t)} in total for a gym membership. How many months long was the membership?`,`Jordan pagó ${money(t)} en total por una membresía de gimnasio. ¿Cuántos meses duró la membresía?`],units:['months','meses']},
 {story:(r,f)=>[`A bike rental shop uses R = ${r}x + ${f} to find the rental cost R, in dollars, for x hours of riding.`,`Una tienda de alquiler de bicicletas usa R = ${r}x + ${f} para calcular el costo R, en dólares, de x horas de uso.`],v:'x',total:'R',
  rate:['The cost for each hour of riding','El costo por cada hora de uso'],fee:['A charge added to every rental, no matter how long it lasts','Un cobro que se suma a cada alquiler, sin importar cuánto dure'],total1:['The cost to rent a bike for 1 hour','El costo de alquilar una bicicleta por 1 hora'],count:['The number of hours of riding','El número de horas de uso'],whole:['The total rental cost','El costo total del alquiler'],
  solve:t=>[`A rental cost ${money(t)}. For how many hours was the bike rented?`,`Un alquiler costó ${money(t)}. ¿Por cuántas horas se alquiló la bicicleta?`],units:['hours','horas']}
]
type Budget={who:string;story:(budget:number,fee:number,price:number)=>[string,string];v:string;greatest:[string,string];which:[string,string];things:[string,string]}
const budgets:Budget[]=[
 {who:'Ana',story:(B,f,p)=>[`Ana has ${money(B)} to spend at a fair. Admission costs ${money(f)}, and each ride ticket costs ${money(p)}.`,`Ana tiene ${money(B)} para gastar en una feria. La entrada cuesta ${money(f)} y cada boleto para juegos cuesta ${money(p)}.`],v:'t',
  which:['Which inequality can be used to find the number of ride tickets, t, Ana can buy?','¿Qué desigualdad se puede usar para encontrar el número de boletos, t, que Ana puede comprar?'],greatest:['What is the greatest number of ride tickets Ana can buy?','¿Cuál es el mayor número de boletos que Ana puede comprar?'],things:['tickets','boletos']},
 {who:'Luis',story:(B,f,p)=>[`Luis has ${money(B)} for bowling. Shoe rental costs ${money(f)}, and each game costs ${money(p)}.`,`Luis tiene ${money(B)} para jugar boliche. El alquiler de zapatos cuesta ${money(f)} y cada juego cuesta ${money(p)}.`],v:'g',
  which:['Which inequality can be used to find the number of games, g, Luis can play?','¿Qué desigualdad se puede usar para encontrar el número de juegos, g, que Luis puede jugar?'],greatest:['What is the greatest number of games Luis can play?','¿Cuál es el mayor número de juegos que Luis puede jugar?'],things:['games','juegos']},
 {who:'Kira',story:(B,f,p)=>[`Kira has ${money(B)} to order paint sets online. Shipping costs ${money(f)} per order, and each paint set costs ${money(p)}.`,`Kira tiene ${money(B)} para pedir juegos de pintura en línea. El envío cuesta ${money(f)} por pedido y cada juego de pintura cuesta ${money(p)}.`],v:'p',
  which:['Which inequality can be used to find the number of paint sets, p, Kira can order in one order?','¿Qué desigualdad se puede usar para encontrar el número de juegos de pintura, p, que Kira puede pedir en un solo pedido?'],greatest:['What is the greatest number of paint sets Kira can order in one order?','¿Cuál es el mayor número de juegos de pintura que Kira puede pedir en un solo pedido?'],things:['paint sets','juegos de pintura']},
 {who:'Dev',story:(B,f,p)=>[`Dev has ${money(B)} for an arcade. Entry costs ${money(f)}, and each game card costs ${money(p)}.`,`Dev tiene ${money(B)} para una sala de juegos. La entrada cuesta ${money(f)} y cada tarjeta de juego cuesta ${money(p)}.`],v:'c',
  which:['Which inequality can be used to find the number of game cards, c, Dev can buy?','¿Qué desigualdad se puede usar para encontrar el número de tarjetas, c, que Dev puede comprar?'],greatest:['What is the greatest number of game cards Dev can buy?','¿Cuál es el mayor número de tarjetas que Dev puede comprar?'],things:['game cards','tarjetas']}
]

const pair=([en,es]:[string,string])=>b(en,es)
const text=(en:string,es:string):Step=>({text:b(en,es)})
/** Four unique choices, correct first, then rotated so the answer position varies. */
function finish(q:TrainingQuestion,correct:Choice,distractors:Choice[],rotate:number){
 const keyOf=(c:Choice)=>c.math??c.text??'',seen=new Set([keyOf(correct)]),list=[correct]
 for(const d of distractors){if(list.length===4)break;const k=keyOf(d);if(!seen.has(k)){seen.add(k);list.push(d)}}
 if(list.length!==4)throw Error(`Question ${q.id} needs four unique choices`)
 const r=rotate%4;q.choices=[...list.slice(r),...list.slice(0,r)];q.answer=q.choices.indexOf(correct);return q
}

export function day1Question(type:number,version:number,seed:number):TrainingQuestion{
 let state=(Math.imul(seed+type*104729+version*7919,16807)>>>0)||1
 const next=(k:number)=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%k}
 const q:TrainingQuestion={id:`d1-${type}-${version}-${seed}`,type,prompt:'',choices:[],answer:0,solution:[]}
 if(type===0){
  const down=(seed+version)%3===2
  if(down){
   const c=decline[next(decline.length)],r=[4,5,6,8,12,15][next(6)],t=4+next(9),a=r*t+[40,60,90,120,150][next(5)],v=a-r*t,show=(x:number)=>c.dollars?texMoney(x):tex(x)
   q.prompt=b(pair(c.story(a,r))+' '+pair(c.value(t)),c.story(a,r)[1]+' '+c.value(t)[1])
   q.solution=[text('Start with the first amount and subtract the change once for every unit of time.','Empieza con la cantidad inicial y resta el cambio una vez por cada unidad de tiempo.'),{math:`${show(a)}-${r}(${t})=${show(a)}-${show(r*t)}=${show(v)}`},text(`About ${c.dollars?money(v):n(v)} remain.`,`Quedan ${c.dollars?money(v):n(v)}.`)]
   return finish(q,{math:show(v)},[{math:show(a+r*t)},{math:show(a-r)},{math:show(a-r*(t-1))},{math:show(r*t)},{math:show(a-r*(t+1))}],next(4))
  }
  const c=growth[next(growth.length)],r=[3,4,5,6,8,12,15,25][next(8)],a=[60,85,120,150,240,310,450][next(7)],t=5+next(16),v=a+r*t,show=(x:number)=>c.dollars?texMoney(x):tex(x)
  q.prompt=b(c.story(a,r)[0]+' '+c.value(t)[0],c.story(a,r)[1]+' '+c.value(t)[1])
  q.solution=[text(`Let ${c.letter} be the number of ${c.units[0]}.`,`Sea ${c.letter} el número de ${c.units[1]}.`),text(`Start with ${c.dollars?money(a):n(a)} and add ${c.dollars?money(r):n(r)} for each ${c.unit[0]}.`,`Empieza con ${c.dollars?money(a):n(a)} y suma ${c.dollars?money(r):n(r)} por cada ${c.unit[1]}.`),{math:`${show(a)}+${r}(${t})=${show(a)}+${show(r*t)}=${show(v)}`}]
  return finish(q,{math:show(v)},[{math:show(a+r)},{math:show((a+r)*t)},{math:show(a+r*(t+1))},{math:show(r*t)},{math:show(a*t+r)}],next(4))
 }
 if(type===1){
  const down=(seed+version)%4===3
  if(down){
   const c=decline[next(decline.length)],r=[4,5,6,8,12][next(5)],a=[120,200,250,400,500][next(5)],L=c.letter,F=c.fn,m=(s:string)=>`${F}(${L})=${s}`
   q.prompt=b(c.story(a,r)[0]+' '+c.model[0],c.story(a,r)[1]+' '+c.model[1])
   q.solution=[text(`The starting amount, ${c.dollars?money(a):n(a)}, is added on its own.`,`La cantidad inicial, ${c.dollars?money(a):n(a)}, se escribe sola.`),text(`The amount goes down by ${c.dollars?money(r):n(r)} for every unit, so ${r} multiplies ${L} and is subtracted.`,`La cantidad baja ${c.dollars?money(r):n(r)} por cada unidad, así que ${r} multiplica a ${L} y se resta.`),{math:m(`${a}-${r}${L}`)}]
   return finish(q,{math:m(`${a}-${r}${L}`)},[{math:m(`${a}+${r}${L}`)},{math:m(`${r}-${a}${L}`)},{math:m(`${a}${L}-${r}`)},{math:m(`(${a}-${r})${L}`)}],next(4))
  }
  const c=growth[next(growth.length)],r=[3,4,5,6,8,12,15][next(7)],a=[60,85,120,150,240,310][next(6)],L=c.letter,F=c.fn,m=(s:string)=>`${F}(${L})=${s}`
  q.prompt=b(c.story(a,r)[0]+' '+c.model[0],c.story(a,r)[1]+' '+c.model[1])
  q.solution=[text(`The starting amount, ${c.dollars?money(a):n(a)}, is added on its own.`,`La cantidad inicial, ${c.dollars?money(a):n(a)}, se escribe sola.`),text(`The amount grows by ${c.dollars?money(r):n(r)} each ${c.unit[0]}, so ${r} multiplies ${L}.`,`La cantidad crece ${c.dollars?money(r):n(r)} cada ${c.unit[1]}, así que ${r} multiplica a ${L}.`),{math:m(`${a}+${r}${L}`)}]
  return finish(q,{math:m(`${a}+${r}${L}`)},[{math:m(`${r}+${a}${L}`)},{math:m(`(${a}+${r})${L}`)},{math:m(`${a}-${r}${L}`)},{math:m(`${a}${L}+${r}`)}],next(4))
 }
 if(type===2){
  const c=growth[next(growth.length)],r=[6,8,12,15,25,35][next(6)],a=[60,120,150,240,310,450][next(6)],k=4+next(12),goal=a+r*k-(1+next(r-1)),show=(x:number)=>c.dollars?money(x):n(x),tg=(x:number)=>c.dollars?texMoney(x):tex(x),L=c.letter,exact=(goal-a)/r
  q.prompt=b(c.story(a,r)[0]+' '+c.reach(goal)[0],c.story(a,r)[1]+' '+c.reach(goal)[1])
  q.solution=[text('At least means greater than or equal to.','Al menos significa mayor o igual que.'),{math:`${tg(a)}+${r}${L}\\ge ${tg(goal)}`},{math:`${r}${L}\\ge ${tg(goal-a)}`},{math:`${L}\\ge ${(Math.round(exact*100)/100).toString()}`},text(`Round up to a whole ${c.unit[0]}: after ${k-1} ${c.units[0]} there are ${show(a+r*(k-1))}, not enough; after ${k} there are ${show(a+r*k)}.`,`Redondea hacia arriba a un ${c.unit[1]} completo: después de ${k-1} ${c.units[1]} hay ${show(a+r*(k-1))}, no es suficiente; después de ${k} hay ${show(a+r*k)}.`)]
  return finish(q,{math:String(k)},[{math:String(k-1)},{math:String(k+1)},{math:String(Math.ceil(goal/r))},{math:String(Math.round(goal/r)+1)},{math:String(k+2)}],next(4))
 }
 if(type===3){
  const c=costs[next(costs.length)],r=[15,18,25,35,40,45,60,75][next(8)],f0=[20,30,40,50,60,90][next(6)],f=f0===r?f0+10:f0,askRate=(seed+version)%2===0
  q.prompt=b(c.story(r,f)[0]+` In this equation, what does ${askRate?r:f} represent?`,c.story(r,f)[1]+` En esta ecuación, ¿qué representa ${askRate?r:f}?`)
  const choice=(p:[string,string]):Choice=>({text:pair(p)})
  q.solution=askRate?[text(`${r} multiplies ${c.v}, so it is added once for every unit of ${c.v}.`,`${r} multiplica a ${c.v}, así que se suma una vez por cada unidad de ${c.v}.`),text('A number that multiplies the variable is a rate: the change for each unit.','Un número que multiplica la variable es una tasa: el cambio por cada unidad.')]:[text(`${f} is added on its own, even when ${c.v} = 0.`,`${f} se suma solo, incluso cuando ${c.v} = 0.`),text('A number added on its own is a fixed amount or starting value.','Un número que se suma solo es una cantidad fija o valor inicial.')]
  return finish(q,choice(askRate?c.rate:c.fee),[choice(askRate?c.fee:c.rate),choice(c.total1),choice(c.count),choice(c.whole)],next(4))
 }
 if(type===4){
  const c=costs[next(costs.length)],r=[15,18,25,35,40,45,60,75][next(8)],f=[20,30,40,50,60,90][next(6)],x=2+next(9),total=r*x+f
  q.prompt=b(c.story(r,f)[0]+' '+c.solve(total)[0],c.story(r,f)[1]+' '+c.solve(total)[1])
  q.solution=[text(`Substitute ${n(total)} for ${c.total}.`,`Sustituye ${c.total} por ${n(total)}.`),{math:`\\begin{array}{rcl}${tex(total)}&=&${r}${c.v}+${f}\\\\[2pt]\\underline{-${f}}&&\\underline{\\phantom{${r}${c.v}}-${f}}\\\\[2pt]${tex(total-f)}&=&${r}${c.v}\\\\[2pt]\\dfrac{${tex(total-f)}}{${r}}&=&\\dfrac{${r}${c.v}}{${r}}\\\\[6pt]${x}&=&${c.v}\\end{array}`},text(`The answer is ${x} ${c.units[0]}.`,`La respuesta es ${x} ${c.units[1]}.`)]
  return finish(q,{math:String(x)},[{math:String(x+1)},{math:String(Math.round(total/r))},{math:tex(total-f)},{math:String(Math.round((total+f)/r))},{math:String(x-1)}],next(4))
 }
 const c=budgets[next(budgets.length)],p=[3,4,5,6,8][next(5)],f=[5,6,8,10,12][next(5)],k=4+next(9),B=f+p*k+next(p),v=c.v,greatest=(seed+version)%2===1
 if(greatest){
  q.prompt=b(c.story(B,f,p)[0]+' '+c.greatest[0],c.story(B,f,p)[1]+' '+c.greatest[1])
  q.solution=[text('Write an inequality: the fixed cost plus the cost of each item must be at most the budget.','Escribe una desigualdad: el costo fijo más el costo de cada artículo debe ser como máximo el presupuesto.'),{math:`${f}+${p}${v}\\le ${B}`},{math:`${p}${v}\\le ${B-f}`},{math:`${v}\\le ${(Math.round((B-f)/p*100)/100).toString()}`},text(`Only whole ${c.things[0]} can be bought, so round down to ${k}.`,`Solo se pueden comprar ${c.things[1]} completos, así que redondea hacia abajo a ${k}.`)]
  return finish(q,{math:String(k)},[{math:String(k+1)},{math:String(Math.floor(B/p))},{math:String(Math.ceil((B+f)/p))},{math:String(k-1)},{math:String(k+2)}],next(4))
 }
 q.prompt=b(c.story(B,f,p)[0]+' '+c.which[0],c.story(B,f,p)[1]+' '+c.which[1])
 q.solution=[text('The fixed cost is paid once. The item price is paid for each item, so it multiplies the variable.','El costo fijo se paga una vez. El precio se paga por cada artículo, así que multiplica la variable.'),text('The total must be at most the budget, so use less than or equal to.','El total debe ser como máximo el presupuesto, así que usa menor o igual que.'),{math:`${f}+${p}${v}\\le ${B}`}]
 return finish(q,{math:`${f}+${p}${v}\\le ${B}`},[{math:`${f}+${p}${v}\\ge ${B}`},{math:`${p}+${f}${v}\\le ${B}`},{math:`${p}${v}\\le ${B}+${f}`},{math:`${f}${p}${v}\\le ${B}`}],next(4))
}

/** Warm-up: one fixed story (original), three questions, four steps each. Math lines are shown under the step text. */
export const day1Warmup={
 story:'In January, a fitness center had 240 members. Each month after that, it gains 15 new members.',
 examples:[
  {question:'How many members will the fitness center have 8 months after January?',steps:[
   {title:'Define the variable.',text:'Let m be the number of months after January.'},
   {title:'Write the equation.',text:'Start with 240, then add 15 for every month.',math:'\\text{members}=240+15m'},
   {title:'Solve.',text:'Substitute m = 8.',math:'240+15(8)=240+120=360'},
   {title:'Answer the question that was asked.',text:'The fitness center will have 360 members.'}]},
  {question:'Which function M gives the number of members m months after January?',steps:[
   {title:'Find the starting amount.',text:'240 members in January, when m = 0. A starting amount is added on its own.'},
   {title:'Find the change for each month.',text:'15 more members each month. A rate multiplies the variable.'},
   {title:'Put them together.',math:'M(m)=240+15m'},
   {title:'Answer the question that was asked.',text:'Check one value: M(1) = 255 members after 1 month. Correct.'}]},
  {question:'After how many months will the fitness center first have at least 400 members?',steps:[
   {title:'Write an inequality.',text:'At least 400 means greater than or equal to 400.',math:'240+15m\\ge 400'},
   {title:'Solve.',text:'Subtract 240 from both sides, then divide by 15.',math:'\\begin{array}{rcl}240+15m&\\ge&400\\\\[2pt]\\underline{-240\\phantom{+15m}}&&\\underline{-240}\\\\[2pt]15m&\\ge&160\\\\[2pt]m&\\ge&10.\\overline{6}\\end{array}'},
   {title:'Round to a whole month.',text:'Months come in whole numbers, so 10.67 rounds up to 11, not down to 10.'},
   {title:'Answer the question that was asked.',text:'After 10 months there are 390 members, not enough. After 11 months there are 405. The answer is 11 months.'}]}
 ],
 rules:['Define the variable: what does the letter count?','Write the equation, inequality or function from the words.','Solve it.','Answer the question that was asked, with units, and check that it makes sense.']
}
