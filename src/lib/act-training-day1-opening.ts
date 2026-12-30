/** ACT Training Day 1, opening slides of the Playbook (teacher rewrite, Dec 29 2026):
 *  1 meet a linear problem (y = 40 + 10x on the tank: why 40, why 10, what is y) · 2 change the starting amount ·
 *  3 change the fill rate and read the graph · 4 linear problems all around (tank, savings, ride, job) with a slider.
 *  Marks inside a line: **word** key vocabulary (bold), ==40 gallons== number with units (highlighter),
 *  [[y = b + mx]] math in the colors of the parent equation, never split across lines. Every line is registered in both languages; original problems only. */
import {bilingual as b} from './act-training-spanish.ts'

export type Check={id:string;ask:string;choices:string[];answer:number;right:string;help:string}
export const meetStart=40,meetRate=10
export const amountAt=(start:number,rate:number,x:number)=>start+rate*x
/** "40 + 10x", "100 − 5x" (0 is kept so students see the starting amount). */
export const eqText=(start:number,rate:number,x='x')=>`${start} ${rate<0?'−':'+'} ${Math.abs(rate)}${x}`

export const opening={
 intro:b('Linear equation problems are very common.','Los problemas de ecuaciones lineales son muy comunes.'),
 look:b('They look like this:','Se ven así:'),or:b('or','o'),
 same:b('Same equation, just turned around.','Es la misma ecuación, solo al revés.'),
 example:b('See example','Ver ejemplo'),
 modelIs:b('The model:','El modelo:'),thisTank:b('This tank:','Este tanque:'),
 why40:b('Why 40?','¿Por qué 40?'),why10:b('Why 10?','¿Por qué 10?'),whatY:b('What is y?','¿Qué es y?'),
 tapNext:b('Tap the flashing button','Toca el botón que parpadea'),
 openValve:b('Open the valve','Abrir la válvula'),
 oneMinute:b('1 minute went by. The tank went from 40 to 50 gallons. **That is +10.**','Pasó 1 minuto. El tanque pasó de 40 a 50 galones. **Eso es +10.**'),
 fillFor:b('Fill it. Tap each one:','Llénalo. Toca cada uno:'),
 openFor:b('Time valve is open','Tiempo con la válvula abierta'),plug:b('Put the minutes in for x:','Pon los minutos en lugar de x:'),
 gallons:b('gallons','galones'),minute:b('minute','minuto'),minutes:b('minutes','minutos'),
 quick:b('Quick check','Pregunta rápida'),
 checkBtn:b('Check','Revisar'),again:b('Try again','Intenta otra vez'),
 right:b('Correct!','¡Correcto!'),notYet:b('Not yet.','Todavía no.'),
 skipType:b('Tap the text to show it all.','Toca el texto para verlo todo.'),
 startTitle:b('Change the starting amount','Cambia la cantidad inicial'),
 startHelp:b('Tap all three. Watch which number changes.','Toca las tres. Mira qué número cambia.'),
 startNote:b('Only the **starting amount** changed. The rate is still 10 gallons per minute.','Solo cambió la **cantidad inicial**. La razón sigue siendo 10 galones por minuto.'),
 zeroNote:b('An empty tank starts at 0, so y = 0 + 10x. You can just write **y = 10x**.','Un tanque vacío empieza en 0, así que y = 0 + 10x. Puedes escribir solo **y = 10x**.'),
 rateTitle:b('Change the fill rate','Cambia la razón de llenado'),
 rateHelp:b('Each tank starts empty and fills for only 10 minutes.','Cada tanque empieza vacío y se llena por solo 10 minutos.'),
 pickRate:b('Pick a fill rate:','Elige una razón de llenado:'),
 origin:b('0 minutes, 0 gallons','0 minutos, 0 galones'),
 amountAxis:b('Amount (gallons)','Cantidad (galones)'),
 faster:b('**Faster rate = steeper line.** In the same 10 minutes, the faster tank gets more gallons, so its line goes higher on the y-axis.','**Razón más rápida = línea más inclinada.** En los mismos 10 minutos, el tanque más rápido recibe más galones, así que su línea sube más en el eje y.'),
 storyTitle:b('Linear problems are everywhere','Los problemas lineales están en todas partes'),
 storyHelp:b('Pick a problem. Find y, the start and the slope. Then use the slider.','Elige un problema. Encuentra y, el inicio y la pendiente. Luego usa el deslizador.'),
 storyGate:b('Finish any 3 to go on.','Termina 3 para seguir.'),
 findA:b('What is y?','¿Qué es y?'),findStart:b('Starting amount (b)','Cantidad inicial (b)'),findRate:b('Slope (m)','Pendiente (m)'),
 solved:b('You got it! Pick another problem.','¡Lo lograste! Elige otro problema.'),
 less:b('Less','Menos'),more:b('More','Más'),slideHere:b('Slide to change x','Desliza para cambiar x')
}
/** The word problem behind y = 40 + 10x, written the way the ACT would ask it. */
export const meetProblem:StorySeg[]=([
 ['A tank contains','Un tanque contiene'],['40 gallons of fruit punch.','40 galones de ponche de frutas.','start'],['More punch is added at a constant rate of','Se agrega más ponche a una razón constante de'],['10 gallons per minute.','10 galones por minuto.','rate']
] as [string,string,StoryPart?][]).map(([en,es,tag])=>({t:b(en,es),tag}))
export const modelsBelow=b('The general model for linear equations and the model for this tank are shown below.','Abajo están el modelo general de las ecuaciones lineales y el modelo de este tanque.')
export const why40=[
 b('**40 gallons** of fruit punch are in the tank before the valve opens.','Hay **40 galones** de ponche en el tanque antes de abrir la válvula.'),
 b('This is the **starting amount**. This is the [[b]] in [[y = b + mx]].','Esta es la **cantidad inicial**. Esta es la [[b]] en [[y = b + mx]].'),
 b('It is also called the **initial amount**. In money problems it can be called a **flat fee**, an **initial fee** or a **sign-up fee**.','También se llama **valor inicial**. En problemas de dinero puede llamarse **tarifa fija**, **cuota inicial** o **cuota de inscripción**.'),
 b('Other clues: **base price**, **one-time fee**, **deposit**, **already has**, **starts with**, **begins at**.','Otras pistas: **precio base**, **pago único**, **depósito**, **ya tiene**, **empieza con**, **comienza en**.'),
 b('Always say the number AND the units: ==40 gallons==, not just 40.','Di siempre el número Y las unidades: ==40 galones==, no solo 40.')
]
export const why10=[
 b('When the valve opens, **10 gallons** go in every **1 minute**.','Cuando se abre la válvula, entran **10 galones** cada **1 minuto**.'),
 b('This is the **rate of change**, also called the **slope**. This is the [[m]] in [[y = b + mx]].','Esta es la **razón de cambio**, también llamada **pendiente**. Esta es la [[m]] en [[y = b + mx]].'),
 b('It is multiplied by [[x]] because it happens again every minute.','Se multiplica por [[x]] porque se repite cada minuto.'),
 b('The rate tells you what [[x]] counts: ==10 gallons per minute==, so [[x]] = **minutes**.','La razón te dice qué cuenta [[x]]: ==10 galones por minuto==, así que [[x]] = **minutos**.')
]
export const whatY=[
 b('[[y]] is the **number of gallons in the tank** after [[x]] minutes.','[[y]] es el **número de galones en el tanque** después de [[x]] minutos.'),
 b('It is **what you are finding**. On the ACT, the question tells you.','Es **lo que buscas**. En el ACT, la pregunta te lo dice.'),
 b('Every minute, [[y]] goes up ==10 gallons==.','Cada minuto, [[y]] sube ==10 galones==.')
]
export const meetMinutes=[1,2,3]
export const startChoices=[{gal:100,label:b('Start with 100 gallons','Empezar con 100 galones')},{gal:30,label:b('Start with 30 gallons','Empezar con 30 galones')},{gal:0,label:b('Start empty','Empezar vacío')}]
export const rateChoices=[10,20,50].map(rate=>({rate,label:b(`Fill at ${rate} gal/min`,`Llenar a ${rate} gal/min`)}))
export const fillMinutes=10
/** What the student reads before opening the valve. The first tank introduces the graph; the next two are short. */
export const originLines=(rate:number,first:boolean)=>first?[
 b('Look at the point on the graph: **(0, 0)**.','Mira el punto en la gráfica: **(0, 0)**.'),
 b('This tank is **empty** at the start. At **0 minutes** it has **0 gallons** of punch.','Este tanque está **vacío** al inicio. A los **0 minutos** tiene **0 galones** de ponche.'),
 b('Open the valve to begin filling.','Abre la válvula para empezar a llenar.')
]:[b(`New tank, empty again: **(0, 0)**. Now open the valve at ${rate} gallons per minute.`,`Tanque nuevo, otra vez vacío: **(0, 0)**. Ahora abre la válvula a ${rate} galones por minuto.`)]
export const filledLine=(rate:number)=>b(`After 10 minutes: **${rate*fillMinutes} gallons**. That is the point (10, ${rate*fillMinutes}).`,`Después de 10 minutos: **${rate*fillMinutes} galones**. Ese es el punto (10, ${rate*fillMinutes}).`)

const ck=(id:string,ask:[string,string],choices:[string,string][],answer:number,right:[string,string],help:[string,string]):Check=>({id,ask:b(...ask),choices:choices.map(c=>b(...c)),answer,right:b(...right),help:b(...help)})
export const checks={
 meet:ck('meet',['Another tank has the equation y = 25 + 5x. What does the 5 tell you?','Otro tanque tiene la ecuación y = 25 + 5x. ¿Qué te dice el 5?'],
  [['The tank starts with 5 gallons.','El tanque empieza con 5 galones.'],['The tank fills for 5 minutes.','El tanque se llena por 5 minutos.'],['5 gallons go in every minute.','Entran 5 galones cada minuto.'],['The tank holds 5 gallons.','Al tanque le caben 5 galones.']],2,
  ['The 5 is multiplied by x, so it is the rate: 5 gallons every minute.','El 5 se multiplica por x, así que es la razón: 5 galones cada minuto.'],['Which number is multiplied by x? That number happens again every minute.','¿Qué número se multiplica por x? Ese número se repite cada minuto.']),
 start:ck('start',['A tank has the equation y = 75 + 10x. How much is in the tank at 0 minutes?','Un tanque tiene la ecuación y = 75 + 10x. ¿Cuánto hay en el tanque a los 0 minutos?'],
  [['10 gallons','10 galones'],['75 gallons','75 galones'],['85 gallons','85 galones'],['0 gallons','0 galones']],1,
  ['At 0 minutes nothing has been added yet, so you have the starting amount: 75 gallons.','A los 0 minutos todavía no se ha agregado nada, así que tienes la cantidad inicial: 75 galones.'],['0 minutes means the valve has not opened yet. What was already in the tank?','0 minutos quiere decir que la válvula no se ha abierto. ¿Qué había ya en el tanque?']),
 rate:ck('rate',['A new tank starts empty and fills at 30 gal/min. Where would its line be?','Un tanque nuevo empieza vacío y se llena a 30 gal/min. ¿Dónde estaría su línea?'],
  [['Steeper than the 50 line','Más inclinada que la línea de 50'],['Between the 20 line and the 50 line','Entre la línea de 20 y la de 50'],['Between the 10 line and the 20 line','Entre la línea de 10 y la de 20'],['Flatter than the 10 line','Menos inclinada que la línea de 10']],1,
  ['30 is between 20 and 50, so the line is between them. It ends at 300 gallons.','30 está entre 20 y 50, así que la línea queda entre ellas. Termina en 300 galones.'],['Faster means steeper. Is 30 faster than 20? Is it faster than 50?','Más rápido quiere decir más inclinada. ¿30 es más rápido que 20? ¿Es más rápido que 50?'])
}

export type StoryPart='find'|'start'|'rate'
export type StorySeg={t:string;tag?:StoryPart;/** Always big and bold: the word that decides the sign. */loud?:boolean}
export type Story={key:'fill'|'drain'|'save'|'ride'|'job';label:string;segs:StorySeg[];start:number;rate:number;money:boolean;xMax:number;yMax:number;xAxis:string;yAxis:string;xWord:string;notes:Record<StoryPart,string>;ask:string;target:number}
type Raw=[string,string,StoryPart?]
const segs=(raw:Raw[]):StorySeg[]=>raw.map(([en,es,tag])=>({t:b(en,es),tag,...(en==='DRAINS'?{loud:true}:{})}))
export const stories:Story[]=[
 {key:'fill',label:b('Fill a tank','Llenar un tanque'),start:30,rate:5,money:false,xMax:10,yMax:100,xAxis:b('Time (minutes)','Tiempo (minutos)'),yAxis:b('Amount (gallons)','Cantidad (galones)'),xWord:b('minutes','minutos'),
  segs:segs([['A tank','Un tanque'],['starts with 30 gallons of punch','empieza con 30 galones de ponche','start'],['and fills at','y se llena a'],['5 gallons per minute.','5 galones por minuto.','rate'],['How many gallons are in the tank after x minutes?','¿Cuántos galones hay en el tanque después de x minutos?','find']]),
  notes:{find:b('y = **gallons in the tank**. The question at the end tells you.','y = **galones en el tanque**. La pregunta del final te lo dice.'),start:b('b = **30 gallons**. That is in the tank at 0 minutes.','b = **30 galones**. Eso hay en el tanque a los 0 minutos.'),rate:b('m = **5 gallons per minute**. The word “per” is a clue.','m = **5 galones por minuto**. La palabra “por” es una pista.')},
  ask:b('Slide until the tank has 60 gallons.','Desliza hasta que el tanque tenga 60 galones.'),target:6},
 {key:'drain',label:b('Empty a tank','Vaciar un tanque'),start:100,rate:-5,money:false,xMax:20,yMax:100,xAxis:b('Time (minutes)','Tiempo (minutos)'),yAxis:b('Amount (gallons)','Cantidad (galones)'),xWord:b('minutes','minutos'),
  segs:segs([['A full tank has','Un tanque lleno tiene'],['100 gallons of punch.','100 galones de ponche.','start'],['It','El tanque'],['DRAINS','SE VACÍA','rate'],['5 gallons every minute.','5 galones cada minuto.','rate'],['How many gallons are left after x minutes?','¿Cuántos galones quedan después de x minutos?','find']]),
  notes:{find:b('y = **gallons left in the tank**.','y = **galones que quedan en el tanque**.'),start:b('b = **100 gallons**. The tank starts full.','b = **100 galones**. El tanque empieza lleno.'),rate:b('**DRAINS** means the amount goes DOWN, so use a minus sign: m = **−5 gallons per minute**.','**SE VACÍA** quiere decir que la cantidad BAJA, así que usa el signo menos: m = **−5 galones por minuto**.')},
  ask:b('Slide until 40 gallons are left.','Desliza hasta que queden 40 galones.'),target:12},
 {key:'save',label:b('Savings account','Cuenta de ahorros'),start:50,rate:20,money:true,xMax:10,yMax:250,xAxis:b('Time (weeks)','Tiempo (semanas)'),yAxis:b('Savings (dollars)','Ahorros (dólares)'),xWord:b('weeks','semanas'),
  segs:segs([['You','Tú'],['open','abres','start'],['a savings account','una cuenta de ahorros'],['with $50.','con $50.','start'],['You add','Agregas'],['$20 every week.','$20 cada semana.','rate'],['How much money is in the account after x weeks?','¿Cuánto dinero hay en la cuenta después de x semanas?','find']]),
  notes:{find:b('y = **dollars in the account**.','y = **dólares en la cuenta**.'),start:b('b = **$50**. “Open” and “with” tell you it is the initial value, at week 0.','b = **$50**. “Abres” y “con” te dicen que es el valor inicial, en la semana 0.'),rate:b('m = **$20 per week**. The word “every” is a clue.','m = **$20 por semana**. La palabra “cada” es una pista.')},
  ask:b('Slide until you have $150.','Desliza hasta que tengas $150.'),target:5},
 {key:'ride',label:b('Ride like Uber','Viaje tipo Uber'),start:4,rate:2,money:true,xMax:10,yMax:25,xAxis:b('Distance (miles)','Distancia (millas)'),yAxis:b('Cost (dollars)','Costo (dólares)'),xWord:b('miles','millas'),
  segs:segs([['A ride costs','Un viaje cuesta'],['a flat fee of $4','una tarifa fija de $4','start'],['plus','más'],['$2 per mile.','$2 por milla.','rate'],['How much does a ride of x miles cost?','¿Cuánto cuesta un viaje de x millas?','find']]),
  notes:{find:b('y = **cost of the ride in dollars**.','y = **costo del viaje en dólares**.'),start:b('b = **$4**. You pay the flat fee even for 0 miles.','b = **$4**. Pagas la tarifa fija aun por 0 millas.'),rate:b('m = **$2 per mile**. This time x counts **miles**, not time.','m = **$2 por milla**. Esta vez x cuenta **millas**, no tiempo.')},
  ask:b('You have $16. Slide to how far you can go.','Tienes $16. Desliza hasta dónde puedes llegar.'),target:6},
 {key:'job',label:b('Hourly job','Trabajo por hora'),start:0,rate:15,money:true,xMax:8,yMax:150,xAxis:b('Time (hours)','Tiempo (horas)'),yAxis:b('Pay (dollars)','Pago (dólares)'),xWord:b('hours','horas'),
  segs:segs([['You','Tú'],['start','empiezas','start'],['a new job','un trabajo nuevo'],['with $0 earned.','con $0 ganados.','start'],['You make','Ganas'],['$15 an hour.','$15 por hora.','rate'],['How much money do you make in x hours?','¿Cuánto dinero ganas en x horas?','find']]),
  notes:{find:b('y = **dollars you earn**.','y = **dólares que ganas**.'),start:b('b = **$0**. No hours worked, no money yet.','b = **$0**. Sin horas trabajadas, todavía no hay dinero.'),rate:b('m = **$15 per hour**. “An hour” means “per hour.”','m = **$15 por hora**. Eso ganas cada hora que trabajas.')},
  ask:b('Slide until you make $90.','Desliza hasta que ganes $90.'),target:6}
]
export const storiesNeeded=3
export const storyAmount=(s:Story,x:number)=>(s.money?'$':'')+amountAt(s.start,s.rate,x)
/** Gentle hint when the slider is not at the answer yet. */
export const slideHint=(s:Story,x:number)=>{const a=storyAmount(s,x),w=s.money?['','']:[' gallons',' galones'],es:Record<string,string>={minutes:'minutos',weeks:'semanas',miles:'millas',hours:'horas'};return b(`At ${x} ${s.xWord}, y is ${a}${w[0]}. Keep sliding.`,`Con ${x} ${es[s.xWord]}, y es ${a}${w[1]}. Sigue deslizando.`)}
export const slideRight=(s:Story)=>{const a=storyAmount(s,s.target),w=s.money?['','']:[' gallons',' galones'],es:Record<string,string>={minutes:'minutos',weeks:'semanas',miles:'millas',hours:'horas'};return b(`Yes! x = ${s.target} ${s.xWord} gives y = ${a}${w[0]}.`,`¡Sí! x = ${s.target} ${es[s.xWord]} da y = ${a}${w[1]}.`)}
