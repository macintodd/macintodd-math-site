/** ACT Training Day 1 lesson ("The Playbook"): tank slides, identify-the-parts questions and Skill Practice sets.
 *  Teacher design (Dec 19 2026): the tank is the anchor story for rate of change. The four steps are
 *  1 what are you finding (and its units), 2 the starting amount, 3 the rate, 4 build the equation.
 *  Original problems only. Every English sentence is registered with its Spanish version through `bilingual`. */
import {bilingual as b} from './act-training-spanish.ts'

export const lessonSteps=[
 {n:1,title:b('What are you finding?','¿Qué estás buscando?'),aka:b('AKA: the question, the output, y, what it is measured in (gallons, dollars, feet, miles)','También: la pregunta, la salida, y, en qué se mide (galones, dólares, pies, millas)')},
 {n:2,title:b('Find the starting amount.','Encuentra la cantidad inicial.'),aka:b('AKA: initial amount, y-intercept (often), base fee, flat fee, base price, the amount at time 0','También: cantidad inicial, intercepto en y (casi siempre), tarifa base, tarifa fija, precio base, la cantidad en el tiempo 0')},
 {n:3,title:b('Find the rate: how fast the starting amount changes.','Encuentra la razón: qué tan rápido cambia la cantidad inicial.'),aka:b('AKA: slope, rate of change, a fraction of units per unit (gal/min, ft/s), cost PER item, $/hr, each, every','También: pendiente, razón de cambio, una fracción de unidades por unidad (gal/min, pies/s), costo POR artículo, $/hora, cada')},
 {n:4,title:b('Build the equation.','Arma la ecuación.'),aka:b('What you are finding = starting amount + rate × how many (minutes, hours, items)','Lo que buscas = cantidad inicial + razón × cuántos (minutos, horas, artículos)')}
]
export const zeroAka=b('Starting at 0. AKA: starts empty, starts at zero, starts at ground level, from rest, nothing yet, passes through (0, 0)','Empieza en 0. También: empieza vacío, empieza en cero, empieza a nivel del suelo, desde el reposo, nada todavía, pasa por (0, 0)')
export const findButtons=[
 {label:b('How much drink is in the cooler?','¿Cuánta bebida hay en el enfriador?'),unit:b('Measured in gallons','Se mide en galones'),spot:'gallons' as const},
 {label:b('How long has it been filling?','¿Cuánto tiempo lleva llenándose?'),unit:b('Measured in minutes','Se mide en minutos'),spot:'minutes' as const},
 {label:b('How fast is it filling?','¿Qué tan rápido se llena?'),unit:b('Measured in gallons per minute (gal/min)','Se mide en galones por minuto (gal/min)'),spot:'rate' as const}
]
export const startButtons=[{gal:100,label:b('Start with 100 gallons','Empezar con 100 galones')},{gal:30,label:b('Start with 30 gallons','Empezar con 30 galones')},{gal:0,label:b('Start empty','Empezar vacío')}]
export const rateButtons=[10,20,50].map(r=>({rate:r,label:b(`Fill at ${r} gal/min`,`Llenar a ${r} gal/min`)}))
/** Step 4 examples: tank holds 100 gallons; dotted lines at 50, 75 and 100 gallons show when each level is reached. */
export const formulaExamples=[
 {start:30,rate:5,label:b('Example 1','Ejemplo 1'),pop:b('The tank starts with 30 gallons and is filled at 5 gallons per minute.','El tanque empieza con 30 galones y se llena a 5 galones por minuto.')},
 {start:0,rate:10,label:b('Example 2','Ejemplo 2'),pop:b('The tank starts empty and is filled at 10 gallons per minute.','El tanque empieza vacío y se llena a 10 galones por minuto.')},
 {start:100,rate:-5,label:b('Example 3','Ejemplo 3'),pop:b('The tank starts full with 100 gallons and drains at 5 gallons per minute.','El tanque empieza lleno con 100 galones y se vacía a 5 galones por minuto.')}
]
export const levelLines=[50,75,100]
/** Minutes until the tank model start + rate·x reaches a level (null if never, or not within 0..max). */
export function reachTime(start:number,rate:number,level:number,max=20){if(rate===0)return start===level?0:null;const t=(level-start)/rate;return t>=0&&t<=max?t:null}

// ---------- identify-the-parts word problems ----------
export type Part='start'|'rate'|'find'
export type Seg={t:string;tag?:Part}
type Ctx={find:[string,string];unit:[string,string];per:[string,string];rateUnit:[string,string];input:[string,string];money?:boolean;down?:boolean
 text:(s:number,r:number,x:number)=>{en:Seg[];es:Seg[]};starts:number[];rates:number[];xs:number[]}
const n=(v:number)=>v.toLocaleString('en-US')
const ctxs:Ctx[]=[
 {find:['the gallons of lemonade in the cooler','los galones de limonada en el enfriador'],unit:['gallons','galones'],per:['gallon','galón'],rateUnit:['gallons per minute','galones por minuto'],input:['minutes','minutos'],starts:[5,8,12,15],rates:[2,3,4,6],xs:[5,6,8,9],
  text:(s,r,x)=>({en:[{t:'A cooler has '},{t:`${s} gallons of lemonade`,tag:'start'},{t:'. A hose adds '},{t:`${r} gallons per minute`,tag:'rate'},{t:'. '},{t:`How many gallons of lemonade are in the cooler after ${x} minutes?`,tag:'find'}],
   es:[{t:'Un enfriador tiene '},{t:`${s} galones de limonada`,tag:'start'},{t:'. Una manguera agrega '},{t:`${r} galones por minuto`,tag:'rate'},{t:'. '},{t:`¿Cuántos galones de limonada hay en el enfriador después de ${x} minutos?`,tag:'find'}]})},
 {find:['the cost of the job','el costo del trabajo'],unit:['dollars','dólares'],per:['dollar','dólar'],rateUnit:['dollars per hour','dólares por hora'],input:['hours','horas'],money:true,starts:[45,60,75,90],rates:[35,40,55,65],xs:[2,3,4,5],
  text:(s,r,x)=>({en:[{t:'A plumber charges '},{t:`a flat fee of $${s}`,tag:'start'},{t:' plus '},{t:`$${r} per hour`,tag:'rate'},{t:'. '},{t:`How much does a ${x}-hour job cost?`,tag:'find'}],
   es:[{t:'Un plomero cobra '},{t:`una tarifa fija de $${s}`,tag:'start'},{t:' más '},{t:`$${r} por hora`,tag:'rate'},{t:'. '},{t:`¿Cuánto cuesta un trabajo de ${x} horas?`,tag:'find'}]})},
 {find:['the gallons of water left in the pool','los galones de agua que quedan en la piscina'],unit:['gallons','galones'],per:['gallon','galón'],rateUnit:['gallons per minute','galones por minuto'],input:['minutes','minutos'],down:true,starts:[1200,1500,1800,2400],rates:[30,40,50,60],xs:[10,12,15,20],
  text:(s,r,x)=>({en:[{t:'A pool holds '},{t:`${n(s)} gallons of water`,tag:'start'},{t:'. It drains at '},{t:`${r} gallons per minute`,tag:'rate'},{t:'. '},{t:`How many gallons are left after ${x} minutes?`,tag:'find'}],
   es:[{t:'Una piscina tiene '},{t:`${n(s)} galones de agua`,tag:'start'},{t:'. Se vacía a '},{t:`${r} galones por minuto`,tag:'rate'},{t:'. '},{t:`¿Cuántos galones quedan después de ${x} minutos?`,tag:'find'}]})},
 {find:['the hiker’s elevation','la elevación de la excursionista'],unit:['feet','pies'],per:['foot','pie'],rateUnit:['feet per hour','pies por hora'],input:['hours','horas'],starts:[2400,3100,3600,4200],rates:[350,400,450,500],xs:[2,3,4,5],
  text:(s,r,x)=>({en:[{t:'A hiker starts at '},{t:`an elevation of ${n(s)} feet`,tag:'start'},{t:' and climbs '},{t:`${r} feet each hour`,tag:'rate'},{t:'. '},{t:`What is her elevation after ${x} hours?`,tag:'find'}],
   es:[{t:'Una excursionista empieza a '},{t:`una elevación de ${n(s)} pies`,tag:'start'},{t:' y sube '},{t:`${r} pies cada hora`,tag:'rate'},{t:'. '},{t:`¿Cuál es su elevación después de ${x} horas?`,tag:'find'}]})},
 {find:['the cost of the ride','el costo del viaje'],unit:['dollars','dólares'],per:['dollar','dólar'],rateUnit:['dollars per mile','dólares por milla'],input:['miles','millas'],money:true,starts:[3,4,5,6],rates:[2,3,7,8],xs:[9,10,12,15],
  text:(s,r,x)=>({en:[{t:'A taxi charges '},{t:`$${s} to start the ride`,tag:'start'},{t:' and '},{t:`$${r} for each mile`,tag:'rate'},{t:'. '},{t:`How much does a ${x}-mile ride cost?`,tag:'find'}],
   es:[{t:'Un taxi cobra '},{t:`$${s} al empezar el viaje`,tag:'start'},{t:' y '},{t:`$${r} por cada milla`,tag:'rate'},{t:'. '},{t:`¿Cuánto cuesta un viaje de ${x} millas?`,tag:'find'}]})},
 {find:['the height of the candle','la altura de la vela'],unit:['centimeters','centímetros'],per:['centimeter','centímetro'],rateUnit:['centimeters per hour','centímetros por hora'],input:['hours','horas'],down:true,starts:[24,30,36,40],rates:[2,3,4,5],xs:[3,4,5,6],
  text:(s,r,x)=>({en:[{t:'A candle is '},{t:`${s} centimeters tall`,tag:'start'},{t:'. It burns down '},{t:`${r} centimeters every hour`,tag:'rate'},{t:'. '},{t:`How tall is the candle after ${x} hours?`,tag:'find'}],
   es:[{t:'Una vela mide '},{t:`${s} centímetros de alto`,tag:'start'},{t:'. Se consume '},{t:`${r} centímetros cada hora`,tag:'rate'},{t:'. '},{t:`¿Qué altura tiene la vela después de ${x} horas?`,tag:'find'}]})},
 {find:['the money Jada has saved','el dinero que Jada tiene ahorrado'],unit:['dollars','dólares'],per:['dollar','dólar'],rateUnit:['dollars per week','dólares por semana'],input:['weeks','semanas'],money:true,starts:[80,120,150,200],rates:[15,25,30,45],xs:[6,7,8,10],
  text:(s,r,x)=>({en:[{t:'Jada has '},{t:`$${s} saved`,tag:'start'},{t:'. She adds '},{t:`$${r} every week`,tag:'rate'},{t:'. '},{t:`How much money will she have saved after ${x} weeks?`,tag:'find'}],
   es:[{t:'Jada tiene '},{t:`$${s} ahorrados`,tag:'start'},{t:'. Agrega '},{t:`$${r} cada semana`,tag:'rate'},{t:'. '},{t:`¿Cuánto dinero tendrá ahorrado después de ${x} semanas?`,tag:'find'}]})},
 {find:['the cost to rent the car','el costo de alquilar el carro'],unit:['dollars','dólares'],per:['dollar','dólar'],rateUnit:['dollars per day','dólares por día'],input:['days','días'],money:true,starts:[20,25,30,35],rates:[45,50,60,70],xs:[3,4,5,6],
  text:(s,r,x)=>({en:[{t:'A car rental costs '},{t:`$${r} per day`,tag:'rate'},{t:' plus '},{t:`a one-time $${s} cleaning fee`,tag:'start'},{t:'. '},{t:`What is the cost to rent the car for ${x} days?`,tag:'find'}],
   es:[{t:'Alquilar un carro cuesta '},{t:`$${r} por día`,tag:'rate'},{t:' más '},{t:`una tarifa única de limpieza de $${s}`,tag:'start'},{t:'. '},{t:`¿Cuál es el costo de alquilar el carro por ${x} días?`,tag:'find'}]})},
 {find:['the number of songs on the playlist','el número de canciones en la lista'],unit:['songs','canciones'],per:['song','canción'],rateUnit:['songs per day','canciones por día'],input:['days','días'],starts:[0],rates:[6,8,9,12],xs:[5,7,10,14],
  text:(s,r,x)=>({en:[{t:'Marcus starts '},{t:'a brand-new, empty playlist',tag:'start'},{t:' and adds '},{t:`${r} songs each day`,tag:'rate'},{t:'. '},{t:`How many songs are on the playlist after ${x} days?`,tag:'find'}],
   es:[{t:'Marcus empieza '},{t:'una lista nueva y vacía',tag:'start'},{t:' y agrega '},{t:`${r} canciones cada día`,tag:'rate'},{t:'. '},{t:`¿Cuántas canciones hay en la lista después de ${x} días?`,tag:'find'}]})}
]
export type IdKind='find'|'start'|'rate'|'equation'|'value'
const allKinds:IdKind[]=['find','start','rate','equation','value']
export type IdQuestion={id:string;kind:IdKind;segs:Seg[];ask:string;choices:string[];answer:number;why:string;tag:Part}
function rng(seed:number){let x=seed>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}}
const pick=<T,>(r:()=>number,a:T[])=>a[Math.floor(r()*a.length)]
function shuffle<T>(r:()=>number,a:T[]){const c=[...a];for(let i=c.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[c[i],c[j]]=[c[j],c[i]]}return c}
const askText:Record<IdKind,[string,string]>={find:['What are you trying to find, and what is it measured in?','¿Qué intentas encontrar y en qué se mide?'],start:['What is the starting amount?','¿Cuál es la cantidad inicial?'],rate:['What is the rate of change (slope)?','¿Cuál es la razón de cambio (pendiente)?'],equation:['Which equation models this situation? Let x be the number of {input}.','¿Qué ecuación modela esta situación? Sea x el número de {input}.'],value:['Use the equation. What is the answer to the question?','Usa la ecuación. ¿Cuál es la respuesta a la pregunta?']}
/** One identify question. kind picks what is asked; seed makes it repeatable. */
export function idQuestion(kind:IdKind,seed:number):IdQuestion{
 const r=rng(seed*7919+1),ci=Math.floor(r()*ctxs.length),c=ctxs[ci],s=pick(r,c.starts),rt=pick(r,c.rates),x=pick(r,c.xs),m=c.down?-rt:rt,tx=c.text(s,rt,x)
 const en=tx.en.map(g=>g.t).join(''),es=tx.es.map(g=>g.t).join('');b(en,es);tx.en.forEach((g,i)=>b(g.t,tx.es[i].t))
 const sm=(v:number)=>(v<0?'−$':'$')+n(Math.abs(v)),amt=(v:number)=>c.money?b(sm(v),sm(v)):b(`${n(v)} ${c.unit[0]}`,`${n(v)} ${c.unit[1]}`)
 const rate=(v:number)=>c.money?b(`${sm(v)} per ${c.input[0].replace(/s$/,'')}`,`${sm(v)} por ${c.input[1].replace(/s$/,'')}`):b(`${n(v)} ${c.rateUnit[0]}`,`${n(v)} ${c.rateUnit[1]}`)
 let choices:string[]=[],answer='',why:[string,string]=['',''],tag:Part='start'
 const ask=askText[kind][0].replace('{input}',c.input[0]),askEs=askText[kind][1].replace('{input}',c.input[1]);b(ask,askEs)
 if(kind==='find'){tag='find';answer=b(`${c.find[0]} (${c.unit[0]})`,`${c.find[1]} (${c.unit[1]})`)
  choices=[answer,b(`the number of ${c.input[0]} (${c.input[0]})`,`el número de ${c.input[1]} (${c.input[1]})`),b(`the rate (${c.rateUnit[0]})`,`la razón (${c.rateUnit[1]})`),b(`the starting amount only (${c.unit[0]})`,`solo la cantidad inicial (${c.unit[1]})`)]
  why=[`The question asks for ${c.find[0]}, so the answer is measured in ${c.unit[0]}. The ${c.input[0]} are what you plug in.`,`La pregunta pide ${c.find[1]}, así que la respuesta se mide en ${c.unit[1]}. Los ${c.input[1]} son lo que sustituyes.`]}
 else if(kind==='start'){tag='start';answer=amt(s);choices=[answer,amt(rt),amt(x),amt(s+rt)]
  why=[s===0?`It starts empty, so the starting amount is 0. That is the y-intercept.`:`The amount before any ${c.input[0]} go by is ${c.money?'$'+n(s):n(s)+' '+c.unit[0]}. That is the y-intercept.`,s===0?'Empieza vacío, así que la cantidad inicial es 0. Ese es el intercepto en y.':`La cantidad antes de que pase cualquier tiempo es ${c.money?'$'+n(s):n(s)+' '+c.unit[1]}. Ese es el intercepto en y.`]}
 else if(kind==='rate'){tag='rate';answer=rate(m);choices=[answer,rate(c.down?rt:-rt),rate(s||x+1),rate(x)]
  why=[`The amount changes by ${n(rt)} ${c.money?'dollars':c.unit[0]} each ${c.input[0].replace(/s$/,'')}${c.down?', and it goes DOWN, so the slope is negative':''}.`,`La cantidad cambia ${n(rt)} ${c.money?'dólares':c.unit[1]} por cada unidad de ${c.input[1]}${c.down?', y BAJA, así que la pendiente es negativa':''}.`]}
 else if(kind==='equation'){tag='rate';const eq=(a:number,k:number)=>k<0?`y = ${n(a)} − ${n(-k)}x`:`y = ${n(a)} + ${n(k)}x`
  answer=eq(s,m);choices=[answer,eq(m<0?-m:m,s),`y = ${n(Math.abs(m))}(x + ${n(s)})`,eq(s,-m)];choices=choices.map(t=>b(t,t))
  why=[`What you are finding = starting amount + rate × ${c.input[0]}: y = ${n(s)} ${m<0?'−':'+'} ${n(rt)}x.`,`Lo que buscas = cantidad inicial + razón × ${c.input[1]}: y = ${n(s)} ${m<0?'−':'+'} ${n(rt)}x.`]}
 else {tag='find';const v=s+m*x;answer=amt(v);choices=[answer,amt(s+m*(x+1)),amt(Math.abs(m*x)),amt(s+m)]
  why=[`y = ${n(s)} ${m<0?'−':'+'} ${n(rt)}(${x}) = ${n(v)}.`,`y = ${n(s)} ${m<0?'−':'+'} ${n(rt)}(${x}) = ${n(v)}.`]}
 choices=[...new Set(choices)];let k=1;while(choices.length<4){choices.push(kind==='start'||kind==='value'?amt(s+rt*k+7):rate(rt+k*5));choices=[...new Set(choices)];k++}
 const order=shuffle(rng(seed*104729+allKinds.indexOf(kind)*7+3),choices.slice(0,4));b(why[0],why[1])
 return {id:`${kind}-${seed}`,kind,segs:tx.en,ask,choices:order,answer:order.indexOf(answer),why:why[0],tag}
}
/** Identify check before the first basketball round: find, start and rate only. */
export const idKinds:IdKind[]=['start','rate','find']
/** A Skill Practice set of 10: 2 find, 2 start, 2 rate, 2 equation, 2 value, shuffled. */
export function skillSet(seed:number){const r=rng(seed);const kinds:IdKind[]=shuffle(r,['find','find','start','start','rate','rate','equation','equation','value','value']);return kinds.map((k,i)=>idQuestion(k,seed*31+i*977+1))}
/** The two guided warm-up problems after Step 4 walk all five parts in order. */
export const guidedKinds:IdKind[]=['find','start','rate','equation','value']
export const skillPassPercent=70
/** Go-word widget number for the Skill Practice code on the teacher page (A2 lessons use 1–8). */
export const skillCodeWidget=101

export const tankWords=['gallons','minutes','min','IN','OUT','open','closed','gal/min','Gallons in tank','Time (minutes)','Answer in gallons','Answer in minutes','Answer in gal/min'].map(w=>w)
export const tankSpanish:Record<string,string>={gallons:'galones',minutes:'minutos',min:'min',IN:'ENTRA',OUT:'SALE',open:'abierta',closed:'cerrada','gal/min':'gal/min','Gallons in tank':'Galones en el tanque','Time (minutes)':'Tiempo (minutos)','Answer in gallons':'Respuesta en galones','Answer in minutes':'Respuesta en minutos','Answer in gal/min':'Respuesta en gal/min'}
for(const w of tankWords)b(w,tankSpanish[w])
export const lessonCopy={
 playbook:b('The Playbook: Linear Equations','El libro de jugadas: ecuaciones lineales'),
 defense:b('The Problem is the defense. It is trying to keep you from scoring. These four steps get you past it.','El problema es la defensa. Intenta que no anotes. Estos cuatro pasos te ayudan a pasarla.'),
 tryAll:b('Tap all three buttons to unlock Next.','Toca los tres botones para desbloquear Siguiente.'),
 next:b('Next','Siguiente'),back:b('Back','Atrás'),
 tank:b('Fruit punch cooler','Enfriador de ponche de frutas'),
 idTitle:b('Spot the parts: 3 in a row','Encuentra las partes: 3 seguidas'),
 idHelp:b('Read the problem. Answer three in a row to earn your first basketball round.','Lee el problema. Responde tres seguidas para ganar tu primera ronda de básquetbol.'),
 hint:b('Highlight it for me','Resáltalo por mí'),hintNote:b('Hint used: this one does not count toward the streak.','Usaste una pista: esta no cuenta para la racha.'),
 check:b('Check','Revisar'),nextQ:b('Next question','Siguiente pregunta'),tryAgain:b('Try again','Intenta otra vez'),
 right:b('Correct!','¡Correcto!'),wrong:b('Not quite.','Todavía no.'),
 ball:b('Basketball practice: 1 minute','Práctica de básquetbol: 1 minuto'),
 ballHelp:b('Tap the court to place the ball, then tap again to shoot. No shot clock this round.','Toca la cancha para colocar el balón y toca otra vez para tirar. En esta ronda no hay reloj de tiro.'),
 ballDone:b('Time! Nice shooting.','¡Tiempo! Buenos tiros.'),keep:b('Keep shooting','Seguir tirando'),
 live:b('Live scores','Marcador en vivo'),liveSoon:b('Class live scores turn on with the team league.','El marcador en vivo de la clase se activa con la liga de equipos.'),
 you:b('You','Tú'),shots:b('shots','tiros'),points:b('points','puntos'),makes:b('makes','encestes'),
 formula:b('Put it together','Júntalo todo'),
 formulaWords:b('What you are finding = starting amount + rate × how many','Lo que buscas = cantidad inicial + razón × cuántos'),
 amountLabel:b('Gallons in tank','Galones en el tanque'),
 watch:b('Tap an example to build its equation and watch the tank.','Toca un ejemplo para armar su ecuación y ver el tanque.'),
 guided:b('Warm-up problems','Problemas de calentamiento'),
 guidedHelp:b('Two problems, one part at a time.','Dos problemas, una parte a la vez.'),
 problem:b('Problem','Problema'),
 skill:b('Skill Practice','Práctica de destrezas'),
 codeHelp:b('Type the word your teacher shows on the board.','Escribe la palabra que tu maestro muestra en la pizarra.'),
 codeLabel:b('Skill Practice word','Palabra de práctica de destrezas'),codeGo:b('Start Skill Practice','Empezar práctica de destrezas'),codeBad:b('That is not today’s word for your class hour. Check the board.','Esa no es la palabra de hoy para tu hora de clase. Revisa la pizarra.'),
 skillRule:b('10 questions. Get 70% (7 of 10) to pass and earn a basketball round.','10 preguntas. Saca 70% (7 de 10) para pasar y ganar una ronda de básquetbol.'),
 passed:b('You passed Skill Practice!','¡Pasaste la práctica de destrezas!'),
 notPassed:b('Not 70% yet. Repeat the skill with a new set of 10.','Todavía no llegas a 70%. Repite la destreza con un nuevo grupo de 10.'),
 repeat:b('New set of 10','Nuevo grupo de 10'),
 toAct:b('Start ACT practice','Empezar práctica ACT'),skipAct:b('Skip to ACT practice','Ir a la práctica ACT'),
 finished:b('Finish','Terminar')
}
