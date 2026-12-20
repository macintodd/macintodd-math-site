/** ACT Training Day 3 lesson ("The Playbook: Read the Line"), Lesson 5 topic: relationships in linear equations
 *  (slope and intercept in equations, graphs, tables and context). Anchor story: a phone battery after it is unplugged,
 *  B = 96 − 8h. Starting value = the y-intercept (h = 0), slope = change per one step (the staircase), sign and
 *  steepness (gaming drains faster than texting, charging goes up), and saying what each number means with units.
 *  Original problems only. Every sentence is registered with its Spanish version. */
import {bilingual as b} from './act-training-spanish.ts'
import {makeDrill,num,rng,shuffle,same,type Pair,type SegPair} from './act-playbook.ts'

export const day3Steps=[
 {n:1,title:b('Find the starting value.','Encuentra el valor inicial.'),aka:b('AKA: y-intercept, b, the value when x = 0, at first, when it was unplugged, initial, flat fee. On a graph: where the line crosses the y-axis.','También: intercepto en y, b, el valor cuando x = 0, al principio, cuando se desconectó, inicial, tarifa fija. En una gráfica: donde la recta cruza el eje y.')},
 {n:2,title:b('Find the slope: the change for ONE step.','Encuentra la pendiente: el cambio por UN paso.'),aka:b('AKA: rate of change, m, rise over run, change in y ÷ change in x, per, each, every. It is the number stuck to x.','También: razón de cambio, m, subida sobre avance, cambio en y ÷ cambio en x, por, cada. Es el número pegado a x.')},
 {n:3,title:b('Read the sign and the size.','Lee el signo y el tamaño.'),aka:b('Positive: goes up (gains, grows, charges). Negative: goes down (loses, drains, burns). Bigger number (ignore the sign) = steeper = faster.','Positiva: sube (gana, crece, carga). Negativa: baja (pierde, se agota, se quema). Número más grande (sin el signo) = más inclinada = más rápido.')},
 {n:4,title:b('Say what it means, with units.','Di lo que significa, con unidades.'),aka:b('Slope: “___ units of y EACH unit of x.” Intercept: “___ at the start.” Where it hits 0: “after ___ units of x, it is gone.”','Pendiente: “___ unidades de y POR CADA unidad de x.” Intercepto: “___ al principio.” Donde llega a 0: “después de ___ unidades de x, se acabó.”')}
]
export const day3Copy={
 title:b('The Playbook: Read the Line','El libro de jugadas: lee la recta'),
 defense:b('The Problem is the defense. It hides the story inside an equation. Read every number and say what it means.','El problema es la defensa. Esconde la historia dentro de una ecuación. Lee cada número y di lo que significa.'),
 scoutQ:b('What does the 8 mean, and when will the phone die?','¿Qué significa el 8 y cuándo se apagará el teléfono?'),
 wants:b('A meaning in words (the battery loses 8 percent each hour) and a number of hours.','Un significado en palabras (la batería pierde 8 por ciento cada hora) y un número de horas.'),
 trap:b('Mixing up the starting value and the slope, or reading 8 as “after 8 hours.”','Confundir el valor inicial con la pendiente, o leer 8 como “después de 8 horas.”'),
 spotTitle:b('Read the numbers: 3 in a row','Lee los números: 3 seguidas'),
 spotHelp:b('Find the starting value, the slope, or what a number means. Three in a row earns your first basketball round.','Encuentra el valor inicial, la pendiente o lo que significa un número. Tres seguidas te ganan la primera ronda de básquetbol.')
}
export const scoutSegs:SegPair[]=[['Your phone is at ','Tu teléfono está al '],['96%','96%','start'],[' when you unplug it. The percent of battery left after h hours is ',' cuando lo desconectas. El porcentaje de batería que queda después de h horas es '],['B = 96 − 8h','B = 96 − 8h','rate'],['. ','. ']]
export const scoutSetup=scoutSegs.map(([en,es,tag])=>({t:b(en,es),tag}))

// ---------- contexts ----------
type Ctx={key:string;Y:string;X:string;down:boolean;starts:number[];rates:number[]
 x:[Pair,Pair];y:Pair;money?:boolean
 intro:(s:number)=>SegPair[];rateMeaning:(k:number,up:boolean)=>Pair;startMeaning:(s:number)=>Pair;zeroMeaning?:(z:number)=>Pair;valueAsk:(x:number)=>Pair}
const pct=(v:number)=>`${v}%`,usd=(v:number)=>'$'+num(v)
export const ctxs:Ctx[]=[
 {key:'battery',Y:'B',X:'h',down:true,starts:[60,72,80,96,100],rates:[4,5,8,10],x:[['hour','hora'],['hours','horas']],y:['battery percent','porcentaje de batería'],
  intro:s=>[['A phone is at ','Un teléfono está al '],[pct(s),pct(s),'start'],[' when it is unplugged. Its battery percent B after h hours is ',' cuando se desconecta. Su porcentaje de batería B después de h horas es ']],
  rateMeaning:(k,up)=>up?[`The battery gains ${k} percent each hour.`,`La batería gana ${k} por ciento cada hora.`]:[`The battery loses ${k} percent each hour.`,`La batería pierde ${k} por ciento cada hora.`],
  startMeaning:s=>[`The battery was at ${s}% when it was unplugged.`,`La batería estaba al ${s}% cuando se desconectó.`],
  zeroMeaning:z=>[`The phone dies after ${z} hours.`,`El teléfono se apaga después de ${z} horas.`],valueAsk:x=>[`What is the battery percent after ${x} hours?`,`¿Cuál es el porcentaje de batería después de ${x} horas?`]},
 {key:'savings',Y:'S',X:'w',down:false,starts:[40,60,75,120],rates:[15,20,25,35],x:[['week','semana'],['weeks','semanas']],y:['dollars saved','dólares ahorrados'],money:true,
  intro:s=>[['Jordan starts with ','Jordan empieza con '],[usd(s),usd(s),'start'],[' saved. The amount S saved after w weeks is ',' ahorrados. La cantidad S ahorrada después de w semanas es ']],
  rateMeaning:(k,up)=>up?[`Jordan saves $${k} each week.`,`Jordan ahorra $${k} cada semana.`]:[`Jordan spends $${k} each week.`,`Jordan gasta $${k} cada semana.`],
  startMeaning:s=>[`Jordan had $${s} saved at the start.`,`Jordan tenía $${s} ahorrados al principio.`],valueAsk:x=>[`How much has Jordan saved after ${x} weeks?`,`¿Cuánto ha ahorrado Jordan después de ${x} semanas?`]},
 {key:'candle',Y:'H',X:'t',down:true,starts:[24,30,36,40],rates:[2,3,4],x:[['hour','hora'],['hours','horas']],y:['height in centimeters','altura en centímetros'],
  intro:s=>[['A candle is ','Una vela mide '],[`${s} cm`,`${s} cm`,'start'],[' tall when it is lit. Its height H after t hours is ',' cuando se enciende. Su altura H después de t horas es ']],
  rateMeaning:(k,up)=>up?[`The candle grows ${k} cm each hour.`,`La vela crece ${k} cm cada hora.`]:[`The candle burns down ${k} cm each hour.`,`La vela se consume ${k} cm cada hora.`],
  startMeaning:s=>[`The candle was ${s} cm tall when it was lit.`,`La vela medía ${s} cm cuando se encendió.`],
  zeroMeaning:z=>[`The candle burns out after ${z} hours.`,`La vela se termina después de ${z} horas.`],valueAsk:x=>[`How tall is the candle after ${x} hours?`,`¿Qué altura tiene la vela después de ${x} horas?`]},
 {key:'plant',Y:'P',X:'w',down:false,starts:[6,8,10,12],rates:[3,4,5,7],x:[['week','semana'],['weeks','semanas']],y:['height in inches','altura en pulgadas'],
  intro:s=>[['A sunflower is ','Un girasol mide '],[`${s} inches`,`${s} pulgadas`,'start'],[' tall when it is planted. Its height P after w weeks is ',' cuando se planta. Su altura P después de w semanas es ']],
  rateMeaning:(k,up)=>up?[`The sunflower grows ${k} inches each week.`,`El girasol crece ${k} pulgadas cada semana.`]:[`The sunflower shrinks ${k} inches each week.`,`El girasol se encoge ${k} pulgadas cada semana.`],
  startMeaning:s=>[`The sunflower was ${s} inches tall when it was planted.`,`El girasol medía ${s} pulgadas cuando se plantó.`],valueAsk:x=>[`How tall is the sunflower after ${x} weeks?`,`¿Qué altura tiene el girasol después de ${x} semanas?`]},
 {key:'card',Y:'C',X:'r',down:true,starts:[30,45,60,90],rates:[3,5],x:[['ride','viaje'],['rides','viajes']],y:['dollars left on the card','dólares en la tarjeta'],money:true,
  intro:s=>[['A bus card starts with ','Una tarjeta de autobús empieza con '],[usd(s),usd(s),'start'],['. The money C left after r rides is ','. El dinero C que queda después de r viajes es ']],
  rateMeaning:(k,up)=>up?[`The card gains $${k} each ride.`,`La tarjeta gana $${k} por cada viaje.`]:[`Each ride costs $${k}.`,`Cada viaje cuesta $${k}.`],
  startMeaning:s=>[`The card started with $${s}.`,`La tarjeta empezó con $${s}.`],
  zeroMeaning:z=>[`The card runs out after ${z} rides.`,`La tarjeta se acaba después de ${z} viajes.`],valueAsk:x=>[`How much money is left after ${x} rides?`,`¿Cuánto dinero queda después de ${x} viajes?`]},
 {key:'elevator',Y:'E',X:'s',down:true,starts:[240,320,480],rates:[8,16],x:[['second','segundo'],['seconds','segundos']],y:['height in feet','altura en pies'],
  intro:s=>[['An elevator is ','Un elevador está a '],[`${s} feet`,`${s} pies`,'start'],[' above the ground. As it goes down, its height E after s seconds is ',' del suelo. Mientras baja, su altura E después de s segundos es ']],
  rateMeaning:(k,up)=>up?[`The elevator rises ${k} feet each second.`,`El elevador sube ${k} pies cada segundo.`]:[`The elevator drops ${k} feet each second.`,`El elevador baja ${k} pies cada segundo.`],
  startMeaning:s=>[`The elevator started ${s} feet above the ground.`,`El elevador empezó a ${s} pies del suelo.`],
  zeroMeaning:z=>[`The elevator reaches the ground after ${z} seconds.`,`El elevador llega al suelo después de ${z} segundos.`],valueAsk:x=>[`How high is the elevator after ${x} seconds?`,`¿A qué altura está el elevador después de ${x} segundos?`]}
]
export type Line={c:Ctx;s:number;k:number;m:number}
export function makeLine(seed:number,key?:string):Line{const r=rng(seed),c=key?ctxs.find(k=>k.key===key)!:ctxs[r(ctxs.length)];const k=c.rates[r(c.rates.length)],ok=c.down?c.starts.filter(v=>v%k===0):c.starts,s=ok[r(ok.length)];return {c,s,k,m:c.down?-k:k}}
export const eqText=(L:Line)=>`${L.c.Y} = ${L.s} ${L.m<0?'−':'+'} ${L.k}${L.c.X}`
const sg=(v:number)=>String(v).replace('-','−'),yv=(L:Line,v:number)=>(L.c.money?(v<0?'−':'')+usd(Math.abs(v)):L.c.key==='battery'?pct(v):String(v)).replace('-','−')

export type D3Kind='start'|'slope'|'meaning'|'startMeaning'|'change'|'zero'|'value'|'points'
export function lineDrill(kind:D3Kind,L:Line,seed:number){
 const r=rng(seed+3),c=L.c,eq=eqText(L),id=`d3-${kind}-${c.key}-${seed}`,segs:SegPair[]=[...c.intro(L.s),[eq,eq,'rate'],['. ','. ']]
 const x1=r(5)+1,dx=2+r(4)
 if(kind==='start')return makeDrill({id,seed,segs,tag:'start',ask:['What is the starting value (the y-intercept)?','¿Cuál es el valor inicial (el intercepto en y)?'],answer:same(yv(L,L.s)),wrong:[same(yv(L,L.k)),same(yv(L,L.m<0?-L.k:L.k+1)),same(yv(L,L.s+L.m)),same(yv(L,0)),same(yv(L,L.s+L.k*2))],
  why:[`When ${c.X} = 0 the ${c.X}-term is gone: ${c.Y} = ${L.s}. That is the y-intercept.`,`Cuando ${c.X} = 0 el término con ${c.X} desaparece: ${c.Y} = ${L.s}. Ese es el intercepto en y.`]})
 if(kind==='slope')return makeDrill({id,seed,segs,tag:'rate',ask:['What is the slope (rate of change)?','¿Cuál es la pendiente (razón de cambio)?'],answer:same(sg(L.m)),wrong:[same(sg(-L.m)),same(sg(L.s)),same(sg(-L.s)),same(sg(L.s+L.m))],
  why:[`The slope is the number stuck to ${c.X}, sign included: ${String(L.m).replace('-','−')}. ${L.m<0?'It goes down.':'It goes up.'}`,`La pendiente es el número pegado a ${c.X}, con su signo: ${String(L.m).replace('-','−')}. ${L.m<0?'Baja.':'Sube.'}`]})
 if(kind==='meaning')return makeDrill({id,seed,segs:[...segs,[`What does the ${L.k} mean?`,`¿Qué significa el ${L.k}?`,'q']],tag:'rate',ask:[`Best meaning of ${L.k} in this equation:`,`El mejor significado de ${L.k} en esta ecuación:`],
  answer:c.rateMeaning(L.k,!c.down),wrong:[c.rateMeaning(L.k,c.down),[`It happens after ${L.k} ${c.x[1][0]}.`,`Pasa después de ${L.k} ${c.x[1][1]}.`],c.startMeaning(L.k)],
  why:[`${L.k} multiplies ${c.X}, so it is the change for each ${c.x[0][0]}. The minus or plus tells the direction.`,`${L.k} multiplica a ${c.X}, así que es el cambio por cada ${c.x[0][1]}. El signo dice la dirección.`]})
 if(kind==='startMeaning')return makeDrill({id,seed,segs:[...segs,[`What does the ${L.s} mean?`,`¿Qué significa el ${L.s}?`,'q']],tag:'start',ask:[`Best meaning of ${L.s} in this equation:`,`El mejor significado de ${L.s} en esta ecuación:`],
  answer:c.startMeaning(L.s),wrong:[c.rateMeaning(L.s,!c.down),[`It happens after ${L.s} ${c.x[1][0]}.`,`Pasa después de ${L.s} ${c.x[1][1]}.`],c.rateMeaning(L.s,c.down)],
  why:[`${L.s} stands alone: it is the value when ${c.X} = 0, the start.`,`${L.s} está solo: es el valor cuando ${c.X} = 0, el inicio.`]})
 if(kind==='change')return makeDrill({id,seed,segs:[...segs,[`By how much does ${c.Y} change when ${c.X} goes up by ${dx}?`,`¿Cuánto cambia ${c.Y} cuando ${c.X} aumenta ${dx}?`,'q']],tag:'rate',ask:[`Change in ${c.Y} over ${dx} ${c.x[1][0]}:`,`Cambio en ${c.Y} en ${dx} ${c.x[1][1]}:`],
  answer:[`${L.m<0?'down':'up'} ${L.k*dx}`,`${L.m<0?'baja':'sube'} ${L.k*dx}`],wrong:[[`${L.m<0?'down':'up'} ${L.k}`,`${L.m<0?'baja':'sube'} ${L.k}`],[`${L.m<0?'up':'down'} ${L.k*dx}`,`${L.m<0?'sube':'baja'} ${L.k*dx}`],[`${L.m<0?'down':'up'} ${L.k+dx}`,`${L.m<0?'baja':'sube'} ${L.k+dx}`],[`${L.m<0?'down':'up'} ${L.k*(dx+1)}`,`${L.m<0?'baja':'sube'} ${L.k*(dx+1)}`]],
  why:[`Each ${c.x[0][0]} changes ${c.Y} by ${L.k}. ${dx} of them: ${dx} × ${L.k} = ${L.k*dx}.`,`Cada ${c.x[0][1]} cambia ${c.Y} en ${L.k}. ${dx} de ellos: ${dx} × ${L.k} = ${L.k*dx}.`]})
 if(kind==='zero'&&c.zeroMeaning){const z=L.s/L.k
  return makeDrill({id,seed,segs:[...segs,[`When does ${c.Y} reach 0?`,`¿Cuándo llega ${c.Y} a 0?`,'q']],tag:'q',ask:[`When does ${c.Y} reach 0?`,`¿Cuándo llega ${c.Y} a 0?`],answer:c.zeroMeaning(z),wrong:[c.zeroMeaning(L.k),c.zeroMeaning(L.s),c.zeroMeaning(L.s-L.k),c.zeroMeaning(L.s+L.k),c.zeroMeaning(z*2)],
   why:[`Set ${c.Y} = 0: ${L.s} − ${L.k}${c.X} = 0, so ${c.X} = ${L.s} ÷ ${L.k} = ${z}. That is the x-intercept.`,`Haz ${c.Y} = 0: ${L.s} − ${L.k}${c.X} = 0, así que ${c.X} = ${L.s} ÷ ${L.k} = ${z}. Ese es el intercepto en x.`]})}
 if(kind==='points'){const xa=x1,xb=x1+dx,ya=L.s+L.m*xa,yb=L.s+L.m*xb
  const pts:SegPair[]=[...c.intro(L.s).slice(0,2),[`. After ${xa} ${c.x[1][0]} the value is ${yv(L,ya)}, and after ${xb} ${c.x[1][0]} it is ${yv(L,yb)}. `,`. Después de ${xa} ${c.x[1][1]} el valor es ${yv(L,ya)} y después de ${xb} ${c.x[1][1]} es ${yv(L,yb)}. `,'rate']]
  return makeDrill({id,seed,segs:pts,tag:'rate',ask:['What is the rate of change (slope)?','¿Cuál es la razón de cambio (pendiente)?'],answer:same(sg(L.m)),wrong:[same(sg(-L.m)),same(sg(yb-ya)),same(sg(Math.round((ya+yb)/(xa+xb)))),same(sg(dx)),same(sg(L.m*2)),same(sg(L.m+1)),same(sg(L.m-1))],
   why:[`(${yb} − ${ya}) ÷ (${xb} − ${xa}) = ${yb-ya} ÷ ${dx} = ${L.m}.`.replace(/-/g,'−'),`(${yb} − ${ya}) ÷ (${xb} − ${xa}) = ${yb-ya} ÷ ${dx} = ${L.m}.`.replace(/-/g,'−')]})}
 const xv=x1+dx,v=L.s+L.m*xv
 return makeDrill({id,seed,segs:[...segs,[c.valueAsk(xv)[0],c.valueAsk(xv)[1],'q']],tag:'q',ask:c.valueAsk(xv),answer:same(yv(L,v)),wrong:[same(yv(L,L.s+L.m*(xv+1))),same(yv(L,L.s-L.m*xv)),same(yv(L,Math.abs(L.m*xv))),same(yv(L,L.s+L.m))],
  why:[`${c.Y} = ${L.s} ${L.m<0?'−':'+'} ${L.k}(${xv}) = ${v}.`,`${c.Y} = ${L.s} ${L.m<0?'−':'+'} ${L.k}(${xv}) = ${v}.`]})
}
export const spotKinds:D3Kind[]=['start','slope','meaning']
export function spotDrill(n:number,seed:number){return lineDrill(spotKinds[n%3],makeLine(seed),seed)}
export const beatKinds:D3Kind[]=['start','slope','meaning','change','zero']
export function beatDrill(game:number,part:number,seed:number){
 const L:Line=game===0?{c:ctxs[0],s:96,k:8,m:-8}:makeLine(seed*3+7,['candle','card','elevator'][seed%3])
 if(game===0&&part===0)return lineDrill('start',L,seed)
 return lineDrill(beatKinds[part],L,seed+part)
}
export function day3SkillSet(seed:number){const r=rng(seed);const kinds=shuffle(r,['start','startMeaning','slope','slope','meaning','meaning','points','points','change','value'] as D3Kind[]);return kinds.map((k,i)=>{const sd=seed*31+i*977+1;return lineDrill(k,makeLine(sd),sd)})}
export const day3CodeWidget=103

for(const [en,es] of [['Battery','Batería'],['hours unplugged','horas desconectado'],['battery %','% de batería'],['start: 96% at h = 0','inicio: 96% en h = 0'],['y-intercept','intercepto en y'],['1 hour','1 hora'],['3 hours','3 horas'],['−8 each hour','−8 cada hora'],['slope = −8','pendiente = −8'],
 ['Gaming','Videojuegos'],['Texting','Mensajes'],['Charging','Cargando'],['−20 per hour','−20 por hora'],['−5 per hour','−5 por hora'],['+25 per hour','+25 por hora'],['steeper = faster','más inclinada = más rápido'],['dead at 12 hours','sin batería a las 12 horas'],['x-intercept','intercepto en x'],
 ['96 = battery at the start','96 = batería al principio'],['−8 = loses 8% each hour','−8 = pierde 8% cada hora'],['12 = dies after 12 hours','12 = se apaga después de 12 horas'],['From a table','De una tabla'],['From two points','De dos puntos'],['From ax + by = c','De ax + by = c'],
 ['change in y','cambio en y'],['change in x','cambio en x'],['solve for y','despeja y'],['slope','pendiente'],['Unplug at 100%','Desconectar al 100%'],['Unplug at 60%','Desconectar al 60%'],['Unplug at 96%','Desconectar al 96%']] as Pair[])b(en,es)
