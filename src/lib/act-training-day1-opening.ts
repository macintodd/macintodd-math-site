/** ACT Training Day 1, opening slides of the Playbook (teacher rewrite, Dec 29 2026):
 *  1 meet a linear problem and build A = 40 + 10t (what is y, b, m, x) · 2 change the starting amount ·
 *  3 change the fill rate and read the graph · 4 linear problems all around (tank, savings, ride, job) with a slider.
 *  Marks inside a line: **word** key vocabulary (bold), ==40 gallons== number with units (highlighter),
 *  {{top|bottom}} a fraction, [[y = b + mx]] math in the colors of the parent equation, never split across lines. Every line is registered in both languages; original problems only. */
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
 nextClues:b('Next','Siguiente'),clueTitle:b('Clues that a number is b:','Pistas de que un número es b:'),
 openValve:b('Open the valve','Abrir la válvula'),
 fillFor:b('Now put in the minutes. The longer it is open, the more it fills. Tap each one:','Ahora pon los minutos. Mientras más tiempo está abierta, más se llena. Toca cada uno:'),fillBtn:b('Fill the tank','Llenar el tanque'),
 openFor:b('Time valve is open','Tiempo con la válvula abierta'),plug:b('Put the minutes in for t:','Pon los minutos en lugar de t:'),
 replay:b('Replay','Repetir'),gallons:b('gallons','galones'),minute:b('minute','minuto'),minutes:b('minutes','minutos'),
 quick:b('Quick check','Pregunta rápida'),
 checkBtn:b('Check','Revisar'),again:b('Try again','Intenta otra vez'),
 right:b('Correct!','¡Correcto!'),notYet:b('Not yet.','Todavía no.'),
 skipType:b('Tap the text to show it all.','Toca el texto para verlo todo.'),
 startTitle:b('Change the starting amount','Cambia la cantidad inicial'),
 startHelp:b('Click the starting amounts to see how the equation would change.','Haz clic en las cantidades iniciales para ver cómo cambiaría la ecuación.'),
 startNote:b('Only the **starting amount** changed. The rate is still 10 gallons per minute.','Solo cambió la **cantidad inicial**. La razón sigue siendo 10 galones por minuto.'),
 zeroNote:b('An empty tank starts at 0, so A = 0 + 10t. You can just write **A = 10t**.','Un tanque vacío empieza en 0, así que A = 0 + 10t. Puedes escribir solo **A = 10t**.'),
 rateTitle:b('Change the fill rate','Cambia la razón de llenado'),
 rateHelp:b('Each tank starts empty and fills for only 10 minutes.','Cada tanque empieza vacío y se llena por solo 10 minutos.'),
 pickRate:b('Click the fill rates to see how the equation would change.','Haz clic en las razones de llenado para ver cómo cambiaría la ecuación.'),
 origin:b('0 minutes, 0 gallons','0 minutos, 0 galones'),
 amountAxis:b('Amount (gallons)','Cantidad (galones)'),
 faster:b('**Faster rate = steeper line.** In the same 10 minutes, the faster tank gets more gallons, so its line goes higher on the y-axis.','**Razón más rápida = línea más inclinada.** En los mismos 10 minutos, el tanque más rápido recibe más galones, así que su línea sube más en el eje y.'),
 storyTitle:b('Linear problems are everywhere','Los problemas lineales están en todas partes'),
 storyHelp:b('Pick a problem. Find y, b, m and what x counts. Then use the slider.','Elige un problema. Encuentra y, b, m y qué cuenta x. Luego usa el deslizador.'),
 storyGate:b('Finish any 3 to go on.','Termina 3 para seguir.'),
 findA:b('What is y?','¿Qué es y?'),findStart:b('Starting amount (b)','Cantidad inicial (b)'),findRate:b('Slope (m)','Pendiente (m)'),findX:b('What is x?','¿Qué es x?'),
 solved:b('You got it! Pick another problem.','¡Lo lograste! Elige otro problema.'),
 less:b('Less','Menos'),more:b('More','Más'),slideHere:b('Slide to change x','Desliza para cambiar x')
}
/** The word problem behind A = 40 + 10t, question included. "ask" parts sit on the question line. */
export type MeetPart=StoryPart
export const meetProblem:{t:string;tag?:MeetPart;ask?:boolean}[]=([
 ['A tank contains','Un tanque contiene'],['40 gallons of fruit punch.','40 galones de ponche de frutas.','start'],['More punch is added at a constant rate of','Se agrega más ponche a una razón constante de'],['10 gallons per minute.','10 galones por minuto.','rate'],
 ['Write the model that','Escribe el modelo que','',1],['determines the amount of fruit punch, A,','determina la cantidad de ponche, A,','find',1],['in the tank after','en el tanque después de que'],['the valve is open t minutes.','la válvula está abierta t minutos.','x',1]
] as [string,string,(MeetPart|'')?,number?][]).map(([en,es,tag],i)=>({t:b(en,es),tag:tag||undefined,ask:i>3}))
export const modelsBelow=b('The general model for linear equations is below. Now build the model for this tank.','Abajo está el modelo general de las ecuaciones lineales. Ahora construye el modelo de este tanque.')
/** The four questions, in the order of the equation (teacher, Dec 30): each ends with a button that puts its piece into "This tank".
 *  A line may hold {{top|bottom}}, a fraction written the proper way. litAt = the line that lights up the words in the problem. */
export type MeetStep={k:MeetPart;button:string;lines:string[];from:string;to:string;litAt:number}
export const meetSteps:MeetStep[]=[
 {k:'find',button:b('What is y?','¿Qué es y?'),from:'A',to:'y',litAt:1,lines:[
  b('[[y]] is what the equation **calculates**.','[[y]] es lo que la ecuación **calcula**.'),
  b('In this problem, that is [[A]], the **amount of fruit punch** in the tank.','En este problema, es [[A]], la **cantidad de ponche** en el tanque.')]},
 {k:'start',button:b('What is b?','¿Qué es b?'),from:'40',to:'b',litAt:2,lines:[
  b('[[b]] is how much is **already in the tank**.','[[b]] es cuánto **ya hay en el tanque**.'),
  b('If time is 0, the valve has been open for 0 minutes, so [[A = b]].','Si el tiempo es 0, la válvula ha estado abierta 0 minutos, así que [[A = b]].'),
  b('In this problem, [[b]] is ==40 gallons==.','En este problema, [[b]] es ==40 galones==.')]},
 {k:'rate',button:b('What is m?','¿Qué es m?'),from:'10',to:'m',litAt:1,lines:[
  b('[[m]] is the **rate** at which [[A]] changes.','[[m]] es la **razón** a la que cambia [[A]].'),
  b('When the valve is open, the tank fills at {{10 gallons|1 minute}}.','Cuando la válvula está abierta, el tanque se llena a {{10 galones|1 minuto}}.'),
  b('The amount in the tank, [[A]], **INCREASES** by ==10 gallons/minute==, so this would **ADD** to the amount in the tank.','La cantidad en el tanque, [[A]], **AUMENTA** ==10 galones/minuto==, así que esto se **SUMA** a la cantidad en el tanque.')]},
 {k:'x',button:b('What is x?','¿Qué es x?'),from:'t',to:'x',litAt:2,lines:[
  b('==10 gallons/minute== is **NOT** an amount.','==10 galones/minuto== **NO** es una cantidad.'),
  b('It **MUST** be multiplied by the **NUMBER OF MINUTES** the valve is open to find how many gallons it adds.','Se **DEBE** multiplicar por el **NÚMERO DE MINUTOS** que la válvula está abierta para saber cuántos galones agrega.'),
  b('The problem says the valve is open [[t]] **minutes**.','El problema dice que la válvula está abierta [[t]] **minutos**.')]}
]
/** "Substitute 40 → b" */
export const swapLabel=(s:MeetStep)=>b(`Substitute ${s.from} → ${s.to}`,`Sustituye ${s.from} → ${s.to}`)
export const bClues=[
 b('The **initial amount** is $40 [[(b = 40)]]','La **cantidad inicial** es $40 [[(b = 40)]]'),
 b('It **started** 20 feet high [[(b = 20)]]','**Empezó** a 20 pies de altura [[(b = 20)]]'),
 b('A **flat fee** of $5 [[(b = 5)]]','Una **tarifa fija** de $5 [[(b = 5)]]'),
 b('A **sign-up fee** of $25 [[(b = 25)]]','Una **cuota de inscripción** de $25 [[(b = 25)]]')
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
 meet:ck('meet',['Another tank has the equation A = 25 + 5t. What does the 5 tell you?','Otro tanque tiene la ecuación A = 25 + 5t. ¿Qué te dice el 5?'],
  [['The tank starts with 5 gallons.','El tanque empieza con 5 galones.'],['The tank fills for 5 minutes.','El tanque se llena por 5 minutos.'],['5 gallons go in every minute.','Entran 5 galones cada minuto.'],['The tank holds 5 gallons.','Al tanque le caben 5 galones.']],2,
  ['The 5 is multiplied by t, so it is the rate: 5 gallons every minute.','El 5 se multiplica por t, así que es la razón: 5 galones cada minuto.'],['Which number is multiplied by t? That number happens again every minute.','¿Qué número se multiplica por t? Ese número se repite cada minuto.']),
 start:ck('start',['A tank has the equation A = 75 + 10t. How much is in the tank at 0 minutes?','Un tanque tiene la ecuación A = 75 + 10t. ¿Cuánto hay en el tanque a los 0 minutos?'],
  [['10 gallons','10 galones'],['75 gallons','75 galones'],['85 gallons','85 galones'],['0 gallons','0 galones']],1,
  ['At 0 minutes nothing has been added yet, so you have the starting amount: 75 gallons.','A los 0 minutos todavía no se ha agregado nada, así que tienes la cantidad inicial: 75 galones.'],['0 minutes means the valve has not opened yet. What was already in the tank?','0 minutos quiere decir que la válvula no se ha abierto. ¿Qué había ya en el tanque?']),
 rate:ck('rate',['A new tank starts empty and fills at 30 gal/min. Where would its line be?','Un tanque nuevo empieza vacío y se llena a 30 gal/min. ¿Dónde estaría su línea?'],
  [['Steeper than the 50 line','Más inclinada que la línea de 50'],['Between the 20 line and the 50 line','Entre la línea de 20 y la de 50'],['Between the 10 line and the 20 line','Entre la línea de 10 y la de 20'],['Flatter than the 10 line','Menos inclinada que la línea de 10']],1,
  ['30 is between 20 and 50, so the line is between them. It ends at 300 gallons.','30 está entre 20 y 50, así que la línea queda entre ellas. Termina en 300 galones.'],['Faster means steeper. Is 30 faster than 20? Is it faster than 50?','Más rápido quiere decir más inclinada. ¿30 es más rápido que 20? ¿Es más rápido que 50?'])
}

export type StoryPart='find'|'start'|'rate'|'x'
export type StorySeg={t:string;tag?:StoryPart;/** Always big and bold: the word that decides the sign. */loud?:boolean}
export type Story={key:'fill'|'drain'|'save'|'ride'|'job';label:string;segs:StorySeg[];start:number;rate:number;money:boolean;xMax:number;yMax:number;xAxis:string;yAxis:string;xWord:string;notes:Record<StoryPart,string>;ask:string;target:number}
type Raw=[string,string,StoryPart?]
const segs=(raw:Raw[]):StorySeg[]=>raw.map(([en,es,tag])=>({t:b(en,es),tag,...(en==='DRAINS'?{loud:true}:{})}))
export const stories:Story[]=[
 {key:'fill',label:b('Fill a tank','Llenar un tanque'),start:30,rate:5,money:false,xMax:10,yMax:100,xAxis:b('Time (minutes)','Tiempo (minutos)'),yAxis:b('Amount (gallons)','Cantidad (galones)'),xWord:b('minutes','minutos'),
  segs:segs([['A tank','Un tanque'],['starts with 30 gallons of punch','empieza con 30 galones de ponche','start'],['and fills at','y se llena a'],['5 gallons per minute.','5 galones por minuto.','rate'],['How many gallons are in the tank after','¿Cuántos galones hay en el tanque después de','find'],['x minutes?','x minutos?','x']]),
  notes:{find:b('y = **gallons in the tank**. The question at the end tells you.','y = **galones en el tanque**. La pregunta del final te lo dice.'),start:b('b = **30 gallons**. That is in the tank at 0 minutes.','b = **30 galones**. Eso hay en el tanque a los 0 minutos.'),rate:b('m = **5 gallons per minute**. The word “per” is a clue.','m = **5 galones por minuto**. La palabra “por” es una pista.'),x:b('x = the **NUMBER OF MINUTES** the tank fills. The rate is per **minute**.','x = el **NÚMERO DE MINUTOS** que se llena el tanque. La razón es por **minuto**.')},
  ask:b('Slide until the tank has 60 gallons.','Desliza hasta que el tanque tenga 60 galones.'),target:6},
 {key:'drain',label:b('Empty a tank','Vaciar un tanque'),start:100,rate:-5,money:false,xMax:20,yMax:100,xAxis:b('Time (minutes)','Tiempo (minutos)'),yAxis:b('Amount (gallons)','Cantidad (galones)'),xWord:b('minutes','minutos'),
  segs:segs([['A full tank has','Un tanque lleno tiene'],['100 gallons of punch.','100 galones de ponche.','start'],['It','El tanque'],['DRAINS','SE VACÍA','rate'],['5 gallons every minute.','5 galones cada minuto.','rate'],['How many gallons are left after','¿Cuántos galones quedan después de','find'],['x minutes?','x minutos?','x']]),
  notes:{find:b('y = **gallons left in the tank**.','y = **galones que quedan en el tanque**.'),start:b('b = **100 gallons**. The tank starts full.','b = **100 galones**. El tanque empieza lleno.'),rate:b('**DRAINS** means the amount goes DOWN, so use a minus sign: m = **−5 gallons per minute**.','**SE VACÍA** quiere decir que la cantidad BAJA, así que usa el signo menos: m = **−5 galones por minuto**.'),x:b('x = the **NUMBER OF MINUTES** the tank drains. It loses 5 gallons every **minute**.','x = el **NÚMERO DE MINUTOS** que se vacía el tanque. Pierde 5 galones cada **minuto**.')},
  ask:b('Slide until 40 gallons are left.','Desliza hasta que queden 40 galones.'),target:12},
 {key:'save',label:b('Savings account','Cuenta de ahorros'),start:50,rate:20,money:true,xMax:10,yMax:250,xAxis:b('Time (weeks)','Tiempo (semanas)'),yAxis:b('Savings (dollars)','Ahorros (dólares)'),xWord:b('weeks','semanas'),
  segs:segs([['You','Tú'],['open','abres','start'],['a savings account','una cuenta de ahorros'],['with $50.','con $50.','start'],['You add','Agregas'],['$20 every week.','$20 cada semana.','rate'],['How much money is in the account after','¿Cuánto dinero hay en la cuenta después de','find'],['x weeks?','x semanas?','x']]),
  notes:{find:b('y = **dollars in the account**.','y = **dólares en la cuenta**.'),start:b('b = **$50**. “Open” and “with” tell you it is the initial value, at week 0.','b = **$50**. “Abres” y “con” te dicen que es el valor inicial, en la semana 0.'),rate:b('m = **$20 per week**. The word “every” is a clue.','m = **$20 por semana**. La palabra “cada” es una pista.'),x:b('x = the **NUMBER OF WEEKS** you save. You add $20 every **week**.','x = el **NÚMERO DE SEMANAS** que ahorras. Agregas $20 cada **semana**.')},
  ask:b('Slide until you have $150.','Desliza hasta que tengas $150.'),target:5},
 {key:'ride',label:b('Ride like Uber','Viaje tipo Uber'),start:4,rate:2,money:true,xMax:10,yMax:25,xAxis:b('Distance (miles)','Distancia (millas)'),yAxis:b('Cost (dollars)','Costo (dólares)'),xWord:b('miles','millas'),
  segs:segs([['A ride costs','Un viaje cuesta'],['a flat fee of $4','una tarifa fija de $4','start'],['plus','más'],['$2 per mile.','$2 por milla.','rate'],['How much does it cost to ride','¿Cuánto cuesta un viaje de','find'],['x miles?','x millas?','x']]),
  notes:{find:b('y = **cost of the ride in dollars**.','y = **costo del viaje en dólares**.'),start:b('b = **$4**. You pay the flat fee even for 0 miles.','b = **$4**. Pagas la tarifa fija aun por 0 millas.'),rate:b('m = **$2 per mile**. The word “per” is a clue.','m = **$2 por milla**. La palabra “por” es una pista.'),x:b('x = the **NUMBER OF MILES** you ride. This time x counts miles, **not time**.','x = el **NÚMERO DE MILLAS** que viajas. Esta vez x cuenta millas, **no tiempo**.')},
  ask:b('You have $16. Slide to how far you can go.','Tienes $16. Desliza hasta dónde puedes llegar.'),target:6},
 {key:'job',label:b('Hourly job','Trabajo por hora'),start:0,rate:15,money:true,xMax:8,yMax:150,xAxis:b('Time (hours)','Tiempo (horas)'),yAxis:b('Pay (dollars)','Pago (dólares)'),xWord:b('hours','horas'),
  segs:segs([['You start','Empiezas','start'],['a new job','un trabajo nuevo'],['with $0 earned.','con $0 ganados.','start'],['You make','Ganas'],['$15 an hour.','$15 por hora.','rate'],['How much money do you make in','¿Cuánto dinero ganas en','find'],['x hours?','x horas?','x']]),
  notes:{find:b('y = **dollars you earn**.','y = **dólares que ganas**.'),start:b('b = **$0**. No hours worked, no money yet.','b = **$0**. Sin horas trabajadas, todavía no hay dinero.'),rate:b('m = **$15 per hour**. “An hour” means “per hour.”','m = **$15 por hora**. Eso ganas cada hora que trabajas.'),x:b('x = the **NUMBER OF HOURS** you work. You make $15 every **hour**.','x = el **NÚMERO DE HORAS** que trabajas. Ganas $15 cada **hora**.')},
  ask:b('Slide until you make $90.','Desliza hasta que ganes $90.'),target:6}
]
/** Before the five problems (teacher, Dec 31 2026): students were never taught what x is counting.
 *  A babysitting job: tap to work each hour and watch x count, then say what x counts in three new problems. */
export const countPay=12,countTaps=3,countMax=5
export const countX={
 title:b('What is x counting?','¿Qué está contando x?'),
 told:b('You get $12 for every hour you babysit.','Ganas $12 por cada hora que cuidas niños.'),
 asks:[b('How much money do you make in','¿Cuánto dinero ganas en'),b('x hours?','x horas?')],
 lines:[
  b('[[x]] is a **count**. It tells you **HOW MANY**.','[[x]] es un **conteo**. Te dice **CUÁNTOS**.'),
  b('How many of what? You get $12 every **hour**, so [[x]] counts **hours**.','¿Cuántos de qué? Ganas $12 cada **hora**, así que [[x]] cuenta **horas**.'),
  b('Here, [[x]] = the **NUMBER OF HOURS** you babysit.','Aquí, [[x]] = el **NÚMERO DE HORAS** que cuidas niños.')],
 tap:b('Now make x count. Work 3 hours, one at a time.','Ahora haz que x cuente. Trabaja 3 horas, una a la vez.'),
 work:b('Work 1 hour','Trabajar 1 hora'),more:b('Work 1 more hour','Trabajar 1 hora más'),
 hour:b('hour','hora'),hours:b('hours','horas'),
 same:b('**x changed** each time: 1, 2, 3. The **$12 stayed the same**.','**x cambió** cada vez: 1, 2, 3. Los **$12 no cambiaron**.'),
 clue:b('**Clue:** look at the rate, {{$12|1 hour}}. The **bottom** is what [[x]] counts.','**Pista:** mira la razón, {{$12|1 hora}}. Lo de **abajo** es lo que cuenta [[x]].'),
 next:b('Next question','Siguiente pregunta'),go:b('Go to the problems','Ir a los problemas')
}
export const countChecks:Check[]=[
 ck('count1',['Tickets are $3 per ticket. The total cost is y = 3x. What does x count?','Los boletos cuestan $3 por boleto. El costo total es y = 3x. ¿Qué cuenta x?'],
  [['The dollars you spend','Los dólares que gastas'],['The number of tickets','El número de boletos'],['The price of one ticket','El precio de un boleto']],1,
  ['You pay $3 again for each ticket, so x counts tickets.','Pagas $3 otra vez por cada boleto, así que x cuenta boletos.'],['The rate is $3 per WHAT? That is what x counts.','La razón es $3 ¿por QUÉ? Eso es lo que cuenta x.']),
 ck('count2',['A car goes 60 miles every hour. The distance is y = 60x. What does x count?','Un carro recorre 60 millas cada hora. La distancia es y = 60x. ¿Qué cuenta x?'],
  [['The number of hours','El número de horas'],['The number of miles','El número de millas'],['The speed of the car','La velocidad del carro']],0,
  ['The car goes 60 more miles each hour, so x counts hours. The miles are y.','El carro recorre 60 millas más cada hora, así que x cuenta horas. Las millas son y.'],['60 miles every WHAT? The miles are y, what the equation calculates.','60 millas ¿cada QUÉ? Las millas son y, lo que la ecuación calcula.']),
 ck('count3',['At the fair you pay $10 to get in, plus $2 per ride. The cost is y = 10 + 2x. What does x count?','En la feria pagas $10 para entrar, más $2 por juego. El costo es y = 10 + 2x. ¿Qué cuenta x?'],
  [['The dollars you spend','Los dólares que gastas'],['The $10 to get in','Los $10 para entrar'],['The number of rides','El número de juegos']],2,
  ['You pay $2 again for each ride, so x counts rides. You pay the $10 only once.','Pagas $2 otra vez por cada juego, así que x cuenta juegos. Los $10 se pagan solo una vez.'],['Look at the number next to x. It is $2 per WHAT?','Mira el número junto a x. Son $2 ¿por QUÉ?'])
]
export const storiesNeeded=3
export const storyAmount=(s:Story,x:number)=>(s.money?'$':'')+amountAt(s.start,s.rate,x)
/** Gentle hint when the slider is not at the answer yet. */
export const slideHint=(s:Story,x:number)=>{const a=storyAmount(s,x),w=s.money?['','']:[' gallons',' galones'],es:Record<string,string>={minutes:'minutos',weeks:'semanas',miles:'millas',hours:'horas'};return b(`At ${x} ${s.xWord}, y is ${a}${w[0]}. Keep sliding.`,`Con ${x} ${es[s.xWord]}, y es ${a}${w[1]}. Sigue deslizando.`)}
export const slideRight=(s:Story)=>{const a=storyAmount(s,s.target),w=s.money?['','']:[' gallons',' galones'],es:Record<string,string>={minutes:'minutos',weeks:'semanas',miles:'millas',hours:'horas'};return b(`Yes! x = ${s.target} ${s.xWord} gives y = ${a}${w[0]}.`,`¡Sí! x = ${s.target} ${es[s.xWord]} da y = ${a}${w[1]}.`)}
