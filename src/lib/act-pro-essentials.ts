// ACT Pro Lab · Integrating Essential Skills (teacher plan, December 29, 2026): the 20% of the ACT that mixes earlier skills
// in more than one step: percents, rates, ratios, area and volume, averages and fractions. Original questions, used by
// Mixed Review. Same rules as Modules 1 to 5: each wrong choice is a named mistake, two hints, worked steps, Spanish.
import {es,esRows} from './generated-spanish.ts'
import {finishTraps,distinct,ratio,type ProQuestion,type Trap} from './act-pro-kit.ts'
import {gcd,frac,makeRandom} from './preact-rounds.ts'
import {line,text,type GeoFigure} from './act-pro-draw.ts'

type EQ=ProQuestion<GeoFigure>
export const proEssentialsSkills=['Percents','Rates','Ratios and proportions','Area and volume in steps','Averages and fractions']
const F={
 percentOff:{name:es('Percent off, then tax','Descuento y luego impuesto'),tex:'P\\left(1-\\frac{d}{100}\\right)\\left(1+\\frac{t}{100}\\right)'},
 reverse:{name:es('Price before a percent increase','Precio antes de un aumento por porcentaje'),tex:'\\text{old}=\\frac{\\text{new}}{1+\\frac{p}{100}}'},
 change:{name:es('Percent change','Cambio porcentual'),tex:'\\frac{\\text{change}}{\\text{old}}\\cdot 100\\%'},
 speed:{name:es('Average speed','Rapidez media'),tex:'\\frac{\\text{total distance}}{\\text{total time}}'},
 rate:{name:es('Unit rate','Tasa unitaria'),tex:'\\frac{\\text{amount}}{\\text{time}}'},
 gas:{name:es('Gallons used','Galones usados'),tex:'\\frac{\\text{miles}}{\\text{miles per gallon}}'},
 share:{name:es('Size of one share','Tamaño de una parte'),tex:'\\frac{\\text{total}}{a+b}'},
 prop:{name:es('Proportion','Proporción'),tex:'\\frac{a}{b}=\\frac{c}{d}'},
 yard:{name:es('Square yards and square feet','Yardas cuadradas y pies cuadrados'),tex:'1\\text{ yd}^2=9\\text{ ft}^2'},
 border:{name:es('Area of a border','Área de un borde'),tex:'\\text{outside area}-\\text{inside area}'},
 box:{name:es('Volume of a box','Volumen de una caja'),tex:'V=lwh'},
 mean:{name:es('Mean (average)','Media (promedio)'),tex:'\\text{total}=\\text{mean}\\cdot n'},
 whole:{name:es('Find the whole from a part','Hallar el total a partir de una parte'),tex:'\\text{whole}=\\frac{\\text{part}}{\\text{fraction}}'},
}
esRows(`Percents	Porcentajes
Rates	Tasas
Ratios and proportions	Razones y proporciones
Area and volume in steps	Área y volumen en pasos
Averages and fractions	Promedios y fracciones
pool	piscina
A rectangle pool with a path of equal width all around it	Una piscina rectangular rodeada por un camino del mismo ancho`)
const dec=(n:number)=>String(Number(n.toFixed(4))),clean=(n:number,places=2)=>Math.abs(n*10**places-Math.round(n*10**places))<1e-7
const money=(n:number)=>Number.isInteger(Number(n.toFixed(4)))?dec(n):n.toFixed(2)
type Two=readonly [en:string,sp:string]
const things:readonly Two[]=[['jacket','chaqueta'],['bike helmet','casco de bicicleta'],['video game','videojuego'],['backpack','mochila']]

export function proEssentialsQuestion(topic:number,version:number,seed:number):EQ{
 const {next,pick,between,mode}=makeRandom(topic,version,seed,83)
 const q:EQ={id:`pro6-${topic}-${version}-${seed}`,prompt:'',givens:[],choices:[],answer:0,solution:[],variant:'',data:{}}
 const rotate=next(4),m=mode(3)
 const done=(correct:string,traps:Trap[])=>finishTraps(q,correct,traps,rotate)

 if(topic===0){
  if(m===0)for(;;){
   const P=20*between(2,12),d=pick([10,15,20,25,30,40]),t=pick([5,8,10]),S=P*(100-d)/100,v=S*(100+t)/100,[en,sp]=pick(things)
   if(!clean(S)||!clean(v)||d===t)continue
   const net=P*(100-d+t)/100,off=P-S,traps:Trap[]=[
    [money(net),es(`This does $${d}\\%-${t}\\%$ in one step. The tax is on the **sale price**, not on the first price.`,`Esto hace $${d}\\%-${t}\\%$ en un solo paso. El impuesto es sobre el **precio rebajado**, no sobre el primer precio.`)],
    [money(S),es(`This is the **sale price** before tax. Add the $${t}\\%$ tax.`,`Este es el **precio rebajado** antes del impuesto. Suma el $${t}\\%$ de impuesto.`)],
    [money(off*(100+t)/100),es(`This starts with the $${money(off)}$ dollars taken **off**. Start with what is left to pay.`,`Esto empieza con los $${money(off)}$ dólares de **descuento**. Empieza con lo que queda por pagar.`)]]
   if(!distinct(money(v),traps)||!clean(net))continue
   q.variant='discount-tax';q.formula=F.percentOff
   q.prompt=es(`A ${en} costs $${P}$ dollars. It is on sale for $${d}\\%$ off. Then a $${t}\\%$ sales tax is added to the sale price. What is the final cost, in dollars?`,`El precio de: ${sp} es $${P}$ dólares. Está en oferta con $${d}\\%$ de descuento. Luego se suma un impuesto de $${t}\\%$ al precio rebajado. ¿Cuál es el costo final, en dólares?`)
   q.hints=[es('Do it in **two steps**: first the sale, then the tax.','Hazlo en **dos pasos**: primero la oferta, luego el impuesto.'),es(`You pay $${100-d}\\%$ of $${P}$. Then find $${100+t}\\%$ of that.`,`Pagas el $${100-d}\\%$ de $${P}$. Luego halla el $${100+t}\\%$ de eso.`)]
   q.solution=[es(`**Sale price**: $${P}\\cdot ${dec(1-d/100)}=${money(S)}$`,`**Precio rebajado**: $${P}\\cdot ${dec(1-d/100)}=${money(S)}$`),es(`**Add the tax**: $${money(S)}\\cdot ${dec(1+t/100)}=${money(v)}$`,`**Suma el impuesto**: $${money(S)}\\cdot ${dec(1+t/100)}=${money(v)}$`)]
   return done(money(v),traps)
  }
  if(m===1)for(;;){
   const O=4*between(5,45),r=pick([10,20,25,50,60]),V=O*(100+r)/100
   if(!Number.isInteger(V)||V-r<5)continue
   const traps:Trap[]=[
    [money(V*(100-r)/100),es(`This takes $${r}\\%$ off the **new** price. The $${r}\\%$ was a part of the **old** price.`,`Esto quita el $${r}\\%$ del precio **nuevo**. El $${r}\\%$ era una parte del precio **anterior**.`)],
    [String(V-r),es(`This takes away $${r}$ **dollars**. The increase was $${r}$ **percent**.`,`Esto quita $${r}$ **dólares**. El aumento fue de $${r}$ **por ciento**.`)],
    [money(V*(100+r)/100),es(`This raises the price a **second time**. Go back to the price before the increase.`,`Esto sube el precio una **segunda vez**. Regresa al precio antes del aumento.`)]]
   if(!distinct(String(O),traps))continue
   q.variant='before-increase';q.formula=F.reverse
   q.prompt=es(`After a $${r}\\%$ increase, a season pass costs $${V}$ dollars. What did the pass cost, in dollars, **before** the increase?`,`Después de un aumento de $${r}\\%$, un pase de temporada cuesta $${V}$ dólares. ¿Cuánto costaba el pase, en dólares, **antes** del aumento?`)
   q.hints=[es('The old price is $100\\%$. What percent is the new price?','El precio anterior es $100\\%$. ¿Qué porcentaje es el precio nuevo?'),es(`The new price is $${100+r}\\%$ of the old price $x$. Write $${dec(1+r/100)}x=${V}$.`,`El precio nuevo es $${100+r}\\%$ del precio anterior $x$. Escribe $${dec(1+r/100)}x=${V}$.`)]
   q.solution=[es(`The new price is $${100+r}\\%$ of the **old price** $x$: $${dec(1+r/100)}x=${V}$`,`El precio nuevo es $${100+r}\\%$ del **precio anterior** $x$: $${dec(1+r/100)}x=${V}$`),es(`**Divide** both sides: $\\frac{${V}}{${dec(1+r/100)}}=${O}$`,`**Divide** los dos lados: $\\frac{${V}}{${dec(1+r/100)}}=${O}$`)]
   return done(String(O),traps)
  }
  for(;;){
   const up=next(2)===0,r=up?pick([25,60,100,150]):pick([20,50,60]),A=20*between(2,20),B=A*(up?100+r:100-r)/100,D=Math.abs(B-A)
   if(!Number.isInteger(B))continue
   const wrong=100*D/B,part=100*B/A,traps:Trap[]=[
    [`${dec(wrong)}\\%`,es(`This divides by $${B}$, the **new** number. Percent change always divides by the **old** number.`,`Esto divide entre $${B}$, el número **nuevo**. El cambio porcentual siempre se divide entre el número **anterior**.`)],
    [`${dec(part)}\\%`,es(`This is $${B}$ as a percent of $${A}$. The question asks for the **change**.`,`Esto es $${B}$ como porcentaje de $${A}$. La pregunta pide el **cambio**.`)],
    [`${D}\\%`,es(`$${D}$ is how many people. Compare it with the **old** number to get a percent.`,`$${D}$ es la cantidad de personas. Compárala con el número **anterior** para obtener un porcentaje.`)]]
   if(!distinct(`${r}\\%`,traps)||!clean(wrong,1)||D>300)continue
   q.variant=up?'percent-up':'percent-down';q.formula=F.change
   q.prompt=up?es(`A club had $${A}$ members last year. This year it has $${B}$ members. What is the **percent increase**?`,`Un club tenía $${A}$ miembros el año pasado. Este año tiene $${B}$ miembros. ¿Cuál es el **porcentaje de aumento**?`)
    :es(`A club had $${A}$ members last year. This year it has $${B}$ members. What is the **percent decrease**?`,`Un club tenía $${A}$ miembros el año pasado. Este año tiene $${B}$ miembros. ¿Cuál es el **porcentaje de disminución**?`)
   q.hints=[es('Find the **amount of change** first. Then compare that with last year.','Primero halla la **cantidad que cambió**. Luego compárala con el año pasado.'),es(`The change is $${D}$. Divide it by the **old** number, $${A}$.`,`El cambio es $${D}$. Divídelo entre el número **anterior**, $${A}$.`)]
   q.solution=[es(`**Change**: $${Math.max(A,B)}-${Math.min(A,B)}=${D}$`,`**Cambio**: $${Math.max(A,B)}-${Math.min(A,B)}=${D}$`),es(`Divide by the **old** number: $\\frac{${D}}{${A}}=${dec(r/100)}=${r}\\%$`,`Divide entre el número **anterior**: $\\frac{${D}}{${A}}=${dec(r/100)}=${r}\\%$`)]
   return done(`${r}\\%`,traps)
  }
 }
 if(topic===1){
  if(m===0)for(;;){
   const a=5*between(6,13),b=5*between(6,13),s=between(1,4),t=between(1,4),T=s+t,v=(a*s+b*t)/T
   if(Math.abs(a-b)<10||s===t||!Number.isInteger(v))continue
   const traps:Trap[]=[
    [dec((a+b)/2),es(`This averages the two speeds. The car drove **longer** at one speed, so that speed counts more.`,`Esto promedia las dos rapideces. El auto viajó **más tiempo** a una de ellas, así que esa cuenta más.`)],
    [dec((a*t+b*s)/T),es(`The times are **switched**. It takes $${s}$ hours to drive $${a*s}$ miles at $${a}$ miles per hour.`,`Los tiempos están **cambiados**. Toma $${s}$ horas recorrer $${a*s}$ millas a $${a}$ millas por hora.`)],
    [String(s>t?a:b),es('This is the speed for only **one part** of the trip.','Esta es la rapidez de solo **una parte** del viaje.')]]
   if(!distinct(String(v),traps))continue
   q.variant='average-speed';q.formula=F.speed
   q.prompt=es(`A car goes $${a*s}$ miles at $${a}$ miles per hour. Then it goes $${b*t}$ miles at $${b}$ miles per hour. What is the car’s **average speed** for the whole trip, in miles per hour?`,`Un auto recorre $${a*s}$ millas a $${a}$ millas por hora. Luego recorre $${b*t}$ millas a $${b}$ millas por hora. ¿Cuál es la **rapidez media** del auto en todo el viaje, en millas por hora?`)
   q.hints=[es('Average speed is **total distance** divided by **total time**.','La rapidez media es la **distancia total** dividida entre el **tiempo total**.'),es(`The first part takes $${a*s}\\div ${a}=${s}$ hours. Find the time for the second part.`,`La primera parte toma $${a*s}\\div ${a}=${s}$ horas. Halla el tiempo de la segunda parte.`)]
   q.solution=[es(`**Hours** for each part: $${a*s}\\div ${a}=${s}$ and $${b*t}\\div ${b}=${t}$`,`**Horas** de cada parte: $${a*s}\\div ${a}=${s}$ y $${b*t}\\div ${b}=${t}$`),es(`**Total distance**: $${a*s}+${b*t}=${a*s+b*t}$. **Total time**: $${s}+${t}=${T}$`,`**Distancia total**: $${a*s}+${b*t}=${a*s+b*t}$. **Tiempo total**: $${s}+${t}=${T}$`),es(`**Average speed**: $\\frac{${a*s+b*t}}{${T}}=${v}$`,`**Rapidez media**: $\\frac{${a*s+b*t}}{${T}}=${v}$`)]
   return done(String(v),traps)
  }
  if(m===1)for(;;){
   const x=between(3,18),k=pick([4,5,6,10,12,15,20]),h=between(2,6),n=60*h/k,v=x*n
   if(x===k||v>2000)continue
   const traps:Trap[]=[
    [String(x*h),es(`This makes $${x}$ parts each **hour**. The machine makes $${x}$ parts every $${k}$ **minutes**.`,`Esto hace $${x}$ piezas cada **hora**. La máquina hace $${x}$ piezas cada $${k}$ **minutos**.`)],
    [String(x*60/k),es(`This is the number of parts in only **1 hour**. The question asks about $${h}$ hours.`,`Este es el número de piezas en solo **1 hora**. La pregunta es sobre $${h}$ horas.`)],
    [String(n),es(`This is how many groups of $${k}$ minutes there are. Each group makes $${x}$ parts.`,`Esta es la cantidad de grupos de $${k}$ minutos. En cada grupo se hacen $${x}$ piezas.`)]]
   if(!distinct(String(v),traps))continue
   q.variant='parts-per-hour';q.formula=F.rate
   q.prompt=es(`A machine makes $${x}$ parts every $${k}$ minutes. At this rate, how many parts does it make in $${h}$ **hours**?`,`Una máquina hace $${x}$ piezas cada $${k}$ minutos. A este ritmo, ¿cuántas piezas hace en $${h}$ **horas**?`)
   q.hints=[es('Minutes and hours do not match. **Change hours to minutes** first.','Los minutos y las horas no coinciden. Primero **cambia las horas a minutos**.'),es(`$${h}$ hours is $${60*h}$ minutes. How many groups of $${k}$ minutes is that?`,`$${h}$ horas son $${60*h}$ minutos. ¿Cuántos grupos de $${k}$ minutos son?`)]
   q.solution=[es(`Change to **minutes**: $${h}\\cdot 60=${60*h}$`,`Cambia a **minutos**: $${h}\\cdot 60=${60*h}$`),es(`**Groups** of $${k}$ minutes: $${60*h}\\div ${k}=${n}$`,`**Grupos** de $${k}$ minutos: $${60*h}\\div ${k}=${n}$`),es(`$${x}$ parts in each group: $${n}\\cdot ${x}=${v}$`,`$${x}$ piezas en cada grupo: $${n}\\cdot ${x}=${v}$`)]
   return done(String(v),traps)
  }
  for(;;){
   const M=pick([20,24,25,28,30,32,35,40]),g=between(3,9),D=M*g,c=pick([2.5,3,3.25,3.5,3.75,4]),v=2*g*c
   const traps:Trap[]=[
    [money(g*c),es(`This is the cost for only **one way**. A round trip goes there and back.`,`Este es el costo de solo **un viaje de ida**. Un viaje de ida y vuelta va y regresa.`)],
    [String(2*g),es(`This is the number of **gallons** for the round trip. Multiply by the price of each gallon.`,`Esta es la cantidad de **galones** del viaje de ida y vuelta. Multiplica por el precio de cada galón.`)],
    [money(M*c),es(`This multiplies miles per gallon by the price. First **divide** the miles by $${M}$ to find the gallons.`,`Esto multiplica las millas por galón por el precio. Primero **divide** las millas entre $${M}$ para hallar los galones.`)]]
   if(!distinct(money(v),traps))continue
   q.variant='gas-cost';q.formula=F.gas
   q.prompt=es(`A beach is $${D}$ miles away. A car goes $${M}$ miles on each gallon of gas, and gas costs $${money(c)}$ dollars per gallon. How much does the gas cost, in dollars, for the **round trip**?`,`Una playa está a $${D}$ millas. Un auto recorre $${M}$ millas con cada galón de gasolina, y la gasolina cuesta $${money(c)}$ dólares por galón. ¿Cuánto cuesta la gasolina, en dólares, para el viaje de **ida y vuelta**?`)
   q.hints=[es('How many miles is the **whole round trip**?','¿Cuántas millas son en **todo el viaje de ida y vuelta**?'),es(`The round trip is $${2*D}$ miles. Divide by $${M}$ to find the **gallons**.`,`El viaje de ida y vuelta es de $${2*D}$ millas. Divide entre $${M}$ para hallar los **galones**.`)]
   q.solution=[es(`**Round trip**: $${D}\\cdot 2=${2*D}$ miles`,`**Ida y vuelta**: $${D}\\cdot 2=${2*D}$ millas`),es(`**Gallons**: $${2*D}\\div ${M}=${2*g}$`,`**Galones**: $${2*D}\\div ${M}=${2*g}$`),es(`**Cost**: $${2*g}\\cdot ${money(c)}=${money(v)}$`,`**Costo**: $${2*g}\\cdot ${money(c)}=${money(v)}$`)]
   return done(money(v),traps)
  }
 }
 if(topic===2){
  if(m===0)for(;;){
   const a=between(2,7),b=between(a+2,11),k=between(6,40),N=(a+b)*k,v=(b-a)*k
   if(gcd(a,b)!==1||N>500)continue
   const traps:Trap[]=[
    [String(b*k),es('This is **all the seniors**. The question asks only the **difference** between the two groups.','Esto es **todos los estudiantes de último año**. La pregunta pide solo la **diferencia** entre los dos grupos.')],
    [String(a*k),es('This is **all the juniors**. The question asks only the **difference** between the two groups.','Esto es **todos los estudiantes de penúltimo año**. La pregunta pide solo la **diferencia** entre los dos grupos.')],
    [String(k),es(`This is only **one share**. Seniors have $${b-a}$ more shares than juniors.`,`Esto es solo **una parte**. Los de último año tienen $${b-a}$ partes más que los de penúltimo año.`)]]
   if(!distinct(String(v),traps))continue
   q.variant='ratio-difference';q.formula=F.share
   q.prompt=es(`The ratio of juniors to seniors in a school play is $${a}$ to $${b}$. There are $${N}$ juniors and seniors in all. How many **more** seniors than juniors are there?`,`La razón de estudiantes de penúltimo año a estudiantes de último año en una obra es $${a}$ a $${b}$. Hay $${N}$ de estos estudiantes en total. ¿Cuántos **más** hay de último año que de penúltimo año?`)
   q.hints=[es('Add the ratio numbers. That is how many equal **shares** there are.','Suma los números de la razón. Esa es la cantidad de **partes** iguales.'),es(`There are $${a+b}$ shares, so each share is $${N}\\div ${a+b}=${k}$ students.`,`Hay $${a+b}$ partes, así que cada parte es de $${N}\\div ${a+b}=${k}$ estudiantes.`)]
   q.solution=[es(`**Shares**: $${a}+${b}=${a+b}$`,`**Partes**: $${a}+${b}=${a+b}$`),es(`Students in **one share**: $${N}\\div ${a+b}=${k}$`,`Estudiantes en **una parte**: $${N}\\div ${a+b}=${k}$`),es(`Seniors have $${b}-${a}=${b-a}$ more shares: $${b-a}\\cdot ${k}=${v}$`,`Los de último año tienen $${b}-${a}=${b-a}$ partes más: $${b-a}\\cdot ${k}=${v}$`)]
   return done(String(v),traps)
  }
  if(m===1)for(;;){
   const s=pick([1.5,2,2.5,3,4]),u=between(6,24),M=s*u,w=between(5,18)/2,v=u*w
   if(!Number.isInteger(M)||!Number.isInteger(v)||w<=s+.5||w%s===0||!clean(M*w,0))continue
   const traps:Trap[]=[
    [dec(M+w-s),es(`This **adds** the extra inches. Each inch stands for many miles, so **multiply**.`,`Esto **suma** las pulgadas extra. Cada pulgada representa muchas millas, así que **multiplica**.`)],
    [String(M*w),es(`This uses $${M}$ miles for every **1** inch. $${M}$ miles is for $${s}$ inches.`,`Esto usa $${M}$ millas por cada **1** pulgada. $${M}$ millas son para $${s}$ pulgadas.`)],
    [String(u),es(`This is only the miles for **1 inch**. The towns are $${w}$ inches apart.`,`Estas son solo las millas de **1 pulgada**. Los pueblos están a $${w}$ pulgadas.`)]]
   if(!distinct(String(v),traps))continue
   q.variant='map-scale';q.formula=F.prop
   q.prompt=es(`On a map, $${s}$ inches stand for $${M}$ miles. Two towns are $${w}$ inches apart on the map. How many **miles** apart are the towns?`,`En un mapa, $${s}$ pulgadas representan $${M}$ millas. Dos pueblos están a $${w}$ pulgadas en el mapa. ¿A cuántas **millas** están los pueblos?`)
   q.hints=[es('How many miles does **1 inch** stand for?','¿Cuántas millas representa **1 pulgada**?'),es(`One inch is $${M}\\div ${s}=${u}$ miles. Now use $${w}$ inches.`,`Una pulgada son $${M}\\div ${s}=${u}$ millas. Ahora usa $${w}$ pulgadas.`)]
   q.solution=[es(`Write a **proportion**: $\\frac{${M}}{${s}}=\\frac{x}{${w}}$`,`Escribe una **proporción**: $\\frac{${M}}{${s}}=\\frac{x}{${w}}$`),es(`Miles in **1 inch**: $${M}\\div ${s}=${u}$`,`Millas en **1 pulgada**: $${M}\\div ${s}=${u}$`),es(`Miles in $${w}$ inches: $${u}\\cdot ${w}=${v}$`,`Millas en $${w}$ pulgadas: $${u}\\cdot ${w}=${v}$`)]
   return done(String(v),traps)
  }
  for(;;){
   const c=between(2,5),n=pick([12,16,18,20,24,30]),N=n*pick([5,7,9,11,13])/pick([2,3,4]),v=c*N/n
   if(!Number.isInteger(N)||N<=n||N>100||Number.isInteger(v)||gcd(c*N,n)===1)continue
   const traps:Trap[]=[
    [ratio(c*n,N),es(`The fraction is **upside down**. More cookies need **more** flour than $${c}$ cups.`,`La fracción está **al revés**. Más galletas necesitan **más** harina que $${c}$ tazas.`)],
    [ratio(N,n),es(`This is how many times **bigger** the batch is. Multiply it by the $${c}$ cups.`,`Esto es cuántas veces **más grande** es la receta. Multiplícalo por las $${c}$ tazas.`)],
    [ratio(c*n+N,n),es(`This **adds** to the $${c}$ cups. To make a bigger batch, **multiply**.`,`Esto **suma** a las $${c}$ tazas. Para hacer una receta más grande, **multiplica**.`)]]
   if(!distinct(ratio(c*N,n),traps))continue
   q.variant='recipe';q.formula=F.prop
   q.prompt=es(`A recipe uses $${c}$ cups of flour to make $${n}$ cookies. How many cups of flour are needed to make $${N}$ cookies?`,`Una receta usa $${c}$ tazas de harina para hacer $${n}$ galletas. ¿Cuántas tazas de harina se necesitan para hacer $${N}$ galletas?`)
   q.hints=[es('Set up two equal fractions: **cups over cookies**.','Escribe dos fracciones iguales: **tazas sobre galletas**.'),es(`Use $\\frac{${c}}{${n}}=\\frac{x}{${N}}$ and solve for $x$.`,`Usa $\\frac{${c}}{${n}}=\\frac{x}{${N}}$ y despeja $x$.`)]
   q.solution=[es(`Write a **proportion**: $\\frac{${c}}{${n}}=\\frac{x}{${N}}$`,`Escribe una **proporción**: $\\frac{${c}}{${n}}=\\frac{x}{${N}}$`),es(`**Cross multiply**: $${n}x=${c*N}$`,`**Multiplica en cruz**: $${n}x=${c*N}$`),es(`**Divide** and simplify: $\\frac{${c*N}}{${n}}=${ratio(c*N,n)}$`,`**Divide** y simplifica: $\\frac{${c*N}}{${n}}=${ratio(c*N,n)}$`)]
   return done(ratio(c*N,n),traps)
  }
 }
 if(topic===3){
  if(m===0)for(;;){
   const L=3*between(3,7),W=3*between(2,6),c=pick([8,10,12,15,18,20]),A=L*W,v=A/9*c
   if(W>=L||A*c>9999)continue
   const traps:Trap[]=[
    [String(A*c),es('This charges for each **square foot**. The price is for each **square yard**.','Esto cobra por cada **pie cuadrado**. El precio es por cada **yarda cuadrada**.')],
    [String(A/3*c),es('This divides by $3$. A square yard is $3$ feet by $3$ feet, so divide by $9$.','Esto divide entre $3$. Una yarda cuadrada mide $3$ pies por $3$ pies, así que divide entre $9$.')],
    [String(2*(L+W)/3*c),es('This uses the **distance around** the room. Carpet covers the **area**.','Esto usa la **distancia alrededor** del cuarto. La alfombra cubre el **área**.')]]
   if(!distinct(String(v),traps))continue
   q.variant='carpet';q.formula=F.yard
   q.prompt=es(`A room is $${L}$ feet long and $${W}$ feet wide. Carpet costs $${c}$ dollars per **square yard**. How much does it cost, in dollars, to carpet the whole floor? (1 yard is 3 feet.)`,`Un cuarto mide $${L}$ pies de largo y $${W}$ pies de ancho. La alfombra cuesta $${c}$ dólares por **yarda cuadrada**. ¿Cuánto cuesta, en dólares, alfombrar todo el piso? (1 yarda son 3 pies.)`)
   q.hints=[es('The room is in feet. The price is in yards. **Make them match** first.','El cuarto está en pies. El precio está en yardas. Primero **haz que coincidan**.'),es(`In yards, the room is $${L/3}$ by $${W/3}$. Find the area.`,`En yardas, el cuarto mide $${L/3}$ por $${W/3}$. Halla el área.`)]
   q.solution=[es(`Change **feet to yards**: $${L}\\div 3=${L/3}$ and $${W}\\div 3=${W/3}$`,`Cambia **pies a yardas**: $${L}\\div 3=${L/3}$ y $${W}\\div 3=${W/3}$`),es(`**Area** in square yards: $${L/3}\\cdot ${W/3}=${A/9}$`,`**Área** en yardas cuadradas: $${L/3}\\cdot ${W/3}=${A/9}$`),es(`**Cost**: $${A/9}\\cdot ${c}=${v}$`,`**Costo**: $${A/9}\\cdot ${c}=${v}$`)]
   return done(String(v),traps)
  }
  if(m===1)for(;;){
   const L=between(12,30),W=between(8,L-3),w=between(2,4),X=L+2*w,Y=W+2*w,v=X*Y-L*W
   const traps:Trap[]=[
    [String((L+w)*(W+w)-L*W),es(`This adds the path on only **one side**. The path is on both sides, so add $${w}$ **twice**.`,`Esto suma el camino de solo **un lado**. El camino está en los dos lados, así que suma $${w}$ **dos veces**.`)],
    [String(X*Y),es('This is the pool **and** the path together. Take away the pool.','Esto es la piscina **y** el camino juntos. Quita la piscina.')],
    [String(2*(L+W)*w),es(`This leaves out the $4$ **corners** of the path.`,`Esto deja fuera las $4$ **esquinas** del camino.`)]]
   if(!distinct(String(v),traps))continue
   const k=Math.min(240/X,150/Y),d=w*k,x0=8,y0=8,wide=X*k,tall=Y*k
   q.variant='path';q.formula=F.border
   q.figure={w:wide+16,h:tall+16,alt:'A rectangle pool with a path of equal width all around it',items:[line([[x0,y0],[x0+wide,y0],[x0+wide,y0+tall],[x0,y0+tall]],{},true),line([[x0+d,y0+d],[x0+wide-d,y0+d],[x0+wide-d,y0+tall-d],[x0+d,y0+tall-d]],{fill:true},true),{t:'text',at:[x0+wide/2,y0+tall/2],s:'pool',words:true},text([x0+wide/2,y0+tall-d-16],String(L)),text([x0+d+18,y0+tall/2],String(W))]}
   q.prompt=es(`A pool is $${L}$ feet by $${W}$ feet. A path $${w}$ feet wide goes all the way around it. What is the **area of the path**, in square feet?`,`Una piscina mide $${L}$ pies por $${W}$ pies. Un camino de $${w}$ pies de ancho la rodea por completo. ¿Cuál es el **área del camino**, en pies cuadrados?`)
   q.hints=[es('Find the area of the **big outside rectangle**. Then take away the pool.','Halla el área del **rectángulo grande de afuera**. Luego quita la piscina.'),es(`The path adds $${w}$ feet on **both** ends. The outside is $${X}$ by $${Y}$.`,`El camino suma $${w}$ pies en **los dos** extremos. Afuera mide $${X}$ por $${Y}$.`)]
   q.solution=[es(`**Outside lengths**: $${L}+2\\cdot ${w}=${X}$ and $${W}+2\\cdot ${w}=${Y}$`,`**Medidas de afuera**: $${L}+2\\cdot ${w}=${X}$ y $${W}+2\\cdot ${w}=${Y}$`),es(`**Outside area**: $${X}\\cdot ${Y}=${X*Y}$. **Pool area**: $${L}\\cdot ${W}=${L*W}$`,`**Área de afuera**: $${X}\\cdot ${Y}=${X*Y}$. **Área de la piscina**: $${L}\\cdot ${W}=${L*W}$`),es(`**Subtract**: $${X*Y}-${L*W}=${v}$`,`**Resta**: $${X*Y}-${L*W}=${v}$`)]
   return done(String(v),traps)
  }
  for(;;){
   const l=between(4,12),w=between(3,9),h=between(3,8),b=pick([3,4,5]),a=between(1,b-1),r=between(2,12),V=l*w*h,full=V*a/b,left=V-full,v=left/r
   if(!Number.isInteger(full)||!Number.isInteger(v)||v<3||!clean(full/r,1)||!clean(V/r,1)||2*a===b)continue
   const traps:Trap[]=[
    [dec(full/r),es('This is the time for the part that is **already full**. Fill the part that is **empty**.','Este es el tiempo de la parte que **ya está llena**. Llena la parte **vacía**.')],
    [dec(V/r),es('This fills the **whole** tank. Part of it already has water.','Esto llena el tanque **completo**. Una parte ya tiene agua.')],
    [String(left),es(`This is how many **cubic feet** are empty. Divide by $${r}$ to get minutes.`,`Estos son los **pies cúbicos** vacíos. Divide entre $${r}$ para obtener minutos.`)]]
   if(!distinct(String(v),traps))continue
   q.variant='fill-tank';q.formula=F.box
   q.prompt=es(`A tank is a box $${l}$ feet long, $${w}$ feet wide and $${h}$ feet high. It is $${frac(a,b)}$ full of water. A hose adds $${r}$ cubic feet of water each minute. How many minutes will it take to **fill the rest** of the tank?`,`Un tanque es una caja de $${l}$ pies de largo, $${w}$ pies de ancho y $${h}$ pies de alto. Está lleno a $${frac(a,b)}$ de agua. Una manguera agrega $${r}$ pies cúbicos de agua cada minuto. ¿Cuántos minutos tomará **llenar el resto** del tanque?`)
   q.hints=[es('Find the **volume** of the tank. What fraction is still **empty**?','Halla el **volumen** del tanque. ¿Qué fracción sigue **vacía**?'),es(`The tank holds $${V}$ cubic feet, and $${frac(b-a,b)}$ of it is empty.`,`El tanque contiene $${V}$ pies cúbicos, y $${frac(b-a,b)}$ está vacío.`)]
   q.solution=[es(`**Volume**: $${l}\\cdot ${w}\\cdot ${h}=${V}$`,`**Volumen**: $${l}\\cdot ${w}\\cdot ${h}=${V}$`),es(`**Empty part**: $${V}\\cdot ${frac(b-a,b)}=${left}$`,`**Parte vacía**: $${V}\\cdot ${frac(b-a,b)}=${left}$`),es(`**Minutes**: $${left}\\div ${r}=${v}$`,`**Minutos**: $${left}\\div ${r}=${v}$`)]
   return done(String(v),traps)
  }
 }
 if(m===0)for(;;){
  const n=between(4,7),M=between(72,90),L=between(40,M-10),v=(n*M-L)/(n-1)
  if(!Number.isInteger(v)||v>99||!clean((n*M-L)/n,1)||!clean((M+L)/2,1))continue
  const traps:Trap[]=[
   [dec((n*M-L)/n),es(`This still divides by $${n}$. One score is gone, so there are only $${n-1}$ scores.`,`Esto todavía divide entre $${n}$. Falta una calificación, así que solo hay $${n-1}$ calificaciones.`)],
   [String(M),es('The mean does **not stay the same**. Taking away the lowest score pulls it up.','La media **no se queda igual**. Quitar la calificación más baja la sube.')],
   [dec((M+L)/2),es(`This averages $${M}$ and $${L}$. Work with the **total points** instead.`,`Esto promedia $${M}$ y $${L}$. Mejor trabaja con el **total de puntos**.`)]]
  if(!distinct(String(v),traps))continue
  q.variant='drop-lowest';q.formula=F.mean
  q.prompt=es(`The mean of $${n}$ quiz scores is $${M}$. The lowest score, $${L}$, is dropped. What is the **new mean**?`,`La media de $${n}$ calificaciones es $${M}$. Se quita la calificación más baja, $${L}$. ¿Cuál es la **nueva media**?`)
  q.hints=[es('Find the **total points** for all the quizzes first.','Primero halla el **total de puntos** de todas las pruebas.'),es(`The total is $${n}\\cdot ${M}=${n*M}$. Take away $${L}$. How many quizzes are left?`,`El total es $${n}\\cdot ${M}=${n*M}$. Quita $${L}$. ¿Cuántas pruebas quedan?`)]
  q.solution=[es(`**Total points**: $${n}\\cdot ${M}=${n*M}$`,`**Total de puntos**: $${n}\\cdot ${M}=${n*M}$`),es(`**Drop** the lowest: $${n*M}-${L}=${n*M-L}$`,`**Quita** la más baja: $${n*M}-${L}=${n*M-L}$`),es(`**Divide** by the $${n-1}$ scores left: $\\frac{${n*M-L}}{${n-1}}=${v}$`,`**Divide** entre las $${n-1}$ calificaciones que quedan: $\\frac{${n*M-L}}{${n-1}}=${v}$`)]
  return done(String(v),traps)
 }
 if(m===1)for(;;){
  const b=pick([3,4,5,8]),d=pick([2,3,4,5,8]),a=between(1,b-1),c=between(1,d-1),C=pick([12,15,16,18,20,24,30,32,36,40,48,60]),top=a*d-c*b,g=C*top/(b*d),k=gcd(top,b*d)
  if(b===d||gcd(a,b)>1||gcd(c,d)>1||top<=0||!Number.isInteger(g)||!Number.isInteger(C*a/b)||!Number.isInteger(C*c/d)||g<2)continue
  const traps:Trap[]=[
   [String(C*a/b),es('This is how much gas there was **at the start**. The question asks for a **full** tank.','Esta es la gasolina que había **al principio**. La pregunta pide un tanque **lleno**.')],
   [String(C*c/d),es('This is the gas **left in the tank**. The question asks for a **full** tank.','Esta es la gasolina que **queda en el tanque**. La pregunta pide un tanque **lleno**.')],
   [dec(2*g),es(`This only doubles $${g}$. Find what **fraction** of the tank $${g}$ gallons is.`,`Esto solo duplica $${g}$. Halla qué **fracción** del tanque son $${g}$ galones.`)],
   [String(C-g),es(`This takes $${g}$ gallons away from a full tank. Find the **full** tank.`,`Esto quita $${g}$ galones de un tanque lleno. Halla el tanque **lleno**.`)]]
  if(!distinct(String(C),traps))continue
  q.variant='gas-tank';q.formula=F.whole
  q.prompt=es(`A gas tank is $${frac(a,b)}$ full. After using $${g}$ gallons, it is $${frac(c,d)}$ full. How many gallons does a **full** tank hold?`,`Un tanque de gasolina está lleno a $${frac(a,b)}$. Después de usar $${g}$ galones, está lleno a $${frac(c,d)}$. ¿Cuántos galones contiene el tanque **lleno**?`)
  q.hints=[es('What **fraction** of the tank was used?','¿Qué **fracción** del tanque se usó?'),es(`The part used is $${frac(a,b)}-${frac(c,d)}=${ratio(top,b*d)}$ of the tank. That part is $${g}$ gallons.`,`La parte usada es $${frac(a,b)}-${frac(c,d)}=${ratio(top,b*d)}$ del tanque. Esa parte son $${g}$ galones.`)]
  q.solution=[es(`**Fraction used**: $${frac(a,b)}-${frac(c,d)}=${ratio(top,b*d)}$`,`**Fracción usada**: $${frac(a,b)}-${frac(c,d)}=${ratio(top,b*d)}$`),es(`That part is $${g}$ gallons, so **divide**: $${g}\\div ${ratio(top,b*d)}$`,`Esa parte son $${g}$ galones, así que **divide**: $${g}\\div ${ratio(top,b*d)}$`),es(`**Flip and multiply**: $${g}\\cdot ${frac(b*d/k,top/k)}=${C}$`,`**Invierte y multiplica**: $${g}\\cdot ${frac(b*d/k,top/k)}=${C}$`)]
  return done(String(C),traps)
 }
 for(;;){
  const a=between(2,5),b=between(2,5),S=pick([24,30,36,40,45,48,60,72,80,90,96,120]),A=S*(a-1)/a,X=A*(b-1)/b
  if(a===b||!Number.isInteger(A)||!Number.isInteger(X)||a*b-a-b<=0)continue
  const add=X*a*b/(a*b-a-b),traps:Trap[]=[
   ...(clean(add,0)?[[dec(add),es(`This adds $${frac(1,a)}+${frac(1,b)}$. The $${frac(1,b)}$ is only a part of **what was left**.`,`Esto suma $${frac(1,a)}+${frac(1,b)}$. El $${frac(1,b)}$ es solo una parte de **lo que quedaba**.`)] as Trap]:[]),
   [String(A),es('This is the money left after **lunch**. Go back one more step.','Este es el dinero que quedaba después del **almuerzo**. Regresa un paso más.')],
   [String(S-X),es('This is the money that was **spent**. The question asks for the money **at the start**.','Este es el dinero que se **gastó**. La pregunta pide el dinero **al principio**.')],
   [String(X*2),es(`This only doubles $${X}$. Undo **one step at a time**, last step first.`,`Esto solo duplica $${X}$. Deshaz **un paso a la vez**, empezando por el último.`)]]
  if(!distinct(String(S),traps))continue
  q.variant='money-left';q.formula=F.whole
  q.prompt=es(`Sam spends $${frac(1,a)}$ of their money on lunch. Then Sam spends $${frac(1,b)}$ of **what is left** on a book. Sam has $${X}$ dollars now. How many dollars did Sam have at the start?`,`Sam gasta $${frac(1,a)}$ de su dinero en el almuerzo. Luego Sam gasta $${frac(1,b)}$ de **lo que queda** en un libro. Ahora Sam tiene $${X}$ dólares. ¿Cuántos dólares tenía Sam al principio?`)
  q.hints=[es('**Work backward**. What fraction was left after the book?','**Trabaja hacia atrás**. ¿Qué fracción quedó después del libro?'),es(`$${X}$ is $${frac(b-1,b)}$ of the money Sam had after lunch.`,`$${X}$ es $${frac(b-1,b)}$ del dinero que Sam tenía después del almuerzo.`)]
  q.solution=[es(`Before the **book**: $${X}\\div ${frac(b-1,b)}=${A}$`,`Antes del **libro**: $${X}\\div ${frac(b-1,b)}=${A}$`),es(`Before **lunch**: $${A}\\div ${frac(a-1,a)}=${S}$`,`Antes del **almuerzo**: $${A}\\div ${frac(a-1,a)}=${S}$`)]
  return done(String(S),traps)
 }
}
/** Desmos lines from the question's own numbers. */
export function proEssentialsDesmos(q:EQ):{before:string;type:string[];after:string}|null{
 const lines=q.solution.flatMap(s=>s.split('$').filter((_,i)=>i%2)).filter(s=>s.includes('=')&&!/[a-z]/.test(s.replace(/\\(cdot|div|frac)/g,''))).map(s=>s.split('=')[0]).filter(s=>/\\/.test(s)||/[+-]/.test(s))
 return lines.length?{before:es('Desmos works as a calculator too. Type each step on its own line.','Desmos también sirve como calculadora. Escribe cada paso en su propia línea.'),type:lines,after:es('Desmos shows each answer at the end of the line.','Desmos muestra cada respuesta al final de la línea.')}:null
}
