/** ACT Training Day 4 · Ratios, Rates and Proportions (College Board Official SAT Practice Lesson 6 topic).
 *  Original generated problems only. Every English sentence is registered with its Spanish version. */
import {bilingual as b} from './act-training-spanish.ts'
import {finishQ,mstep,num,qrng,tstep,type Choice,type TrainingQuestion} from './act-playbook.ts'

export const day4Title='ACT Training Day 4 · Ratios, Rates and Proportions'
export const day4Eyebrow='ACT TRAINING CAMP · DAY 4'
export const day4Skill='Write ratios in order, find unit rates, scale ratios and proportions, and convert units.'
export const day4Types=['Better buy','Solve a proportion','Part-to-whole ratio','Convert units','Scale drawings and maps','Distance, rate and time']
export const day4Info=[
 {label:'Skills',value:'The Playbook: Same Taste. Write the ratio in order, find the unit rate (per one), scale both parts by the same number, set up proportions with matching labels, and convert units with fractions equal to 1, taught with the team’s sports-drink mix. Six ACT question types: better buy, proportions, part-to-whole ratios, unit conversion, scale drawings and maps, and distance-rate-time.'},
 {label:'Scoring',value:'Keep the ratio: 3 in a row (a highlight hint does not count). Beat the Defense: You vs Defense scoreboard (not graded). Skill Practice: 10 questions, 70% to pass, new set if not. ACT practice: gold stars out of 6, three correct in a row per type.'},
 {label:'Special features',value:'Tonight’s Defense scouting report, drink pitchers whose color shows the ratio, a better-buy price race, a ratio table that fills the team cooler, two 1-minute basketball rounds, the teacher Skill Practice word, and an ACT-style test screen with Review, Bookmark, eliminator, timer and a Desmos/scratch paper window.'}
]
export const day4Warmup={story:'',examples:[],rules:[]}

const T=(en:string,es:string)=>b(en,es),txt=(en:string,es:string):Choice=>({text:b(en,es)}),m=(s:string):Choice=>({math:s})
const dec=(v:number)=>Number.isInteger(v)?String(v):String(Math.round(v*100)/100)
const usd=(v:number)=>'$'+v.toFixed(2)

export function day4Question(type:number,version:number,seed:number):TrainingQuestion{
 const next=qrng(type,version,seed),q:TrainingQuestion={id:`d4-${type}-${version}-${seed}`,type,prompt:'',choices:[],answer:0,solution:[]}
 if(type===0){
  const items=[['bottles of sports drink','botellas de bebida deportiva','bottle','botella'],['granola bars','barras de granola','bar','barra'],['tennis balls','pelotas de tenis','ball','pelota']][next(3)]
  const nA=[6,8,10,12,15,20][next(6)],pA=[0.5,0.6,0.75,0.8,1.25][next(5)],nB=[4,5,9,16,24][next(5)],pB0=pA+[0.05,0.1,0.15,-0.05,-0.1][next(5)],pB=Math.round(pB0*100)/100
  if(Math.abs(pB-pA)<0.001||nA===nB||pB<=0.3)return day4Question(type,version+50,seed)
  const cA=Math.round(nA*pA*100)/100,cB=Math.round(nB*pB*100)/100,uA=cA/nA,uB=cB/nB,bestA=uA<uB
  q.prompt=T(`Store A sells ${nA} ${items[0]} for ${usd(cA)}. Store B sells ${nB} ${items[0]} for ${usd(cB)}. Which store has the lower price per ${items[2]}, and what is that price?`,`La tienda A vende ${nA} ${items[1]} por ${usd(cA)}. La tienda B vende ${nB} ${items[1]} por ${usd(cB)}. ¿Qué tienda tiene el precio más bajo por ${items[3]} y cuál es ese precio?`)
  q.solution=[tstep(`Unit price = cost ÷ number of ${items[0]}.`,`Precio unitario = costo ÷ número de ${items[1]}.`),mstep(`\\text{A: } ${cA.toFixed(2)}\\div ${nA}=${uA.toFixed(2)}\\qquad \\text{B: } ${cB.toFixed(2)}\\div ${nB}=${uB.toFixed(2)}`),tstep(`Store ${bestA?'A':'B'} is cheaper per ${items[2]}.`,`La tienda ${bestA?'A':'B'} es más barata por ${items[3]}.`)]
  const opt=(s:'A'|'B',u:number)=>txt(`Store ${s}, ${usd(u)} per ${items[2]}`,`Tienda ${s}, ${usd(u)} por ${items[3]}`)
  return finishQ(q,bestA?opt('A',uA):opt('B',uB),[bestA?opt('B',uB):opt('A',uA),bestA?opt('B',uA):opt('A',uB),opt(bestA?'A':'B',bestA?nA/cA:nB/cB),opt(bestA?'B':'A',(uA+uB)/2+0.01)],next(4))
 }
 if(type===1){
  const ci=next(3),ctx=[
   {s:(a:number,bb:number)=>[`A recipe uses ${a} cups of flour to make ${bb} dozen cookies.`,`Una receta usa ${a} tazas de harina para hacer ${bb} docenas de galletas.`],ask:(n:number)=>[`How many cups of flour are needed for ${n} dozen cookies?`,`¿Cuántas tazas de harina se necesitan para ${n} docenas de galletas?`]},
   {s:(a:number,bb:number)=>[`A car uses ${a} gallons of gas to drive ${bb*30} miles.`,`Un carro usa ${a} galones de gasolina para recorrer ${bb*30} millas.`],ask:(n:number)=>[`At the same rate, how many gallons does it use to drive ${n*30} miles?`,`A la misma razón, ¿cuántos galones usa para recorrer ${n*30} millas?`]},
   {s:(a:number,bb:number)=>[`A printer prints ${a*20} pages in ${bb} minutes.`,`Una impresora imprime ${a*20} páginas en ${bb} minutos.`],ask:(n:number)=>[`At the same rate, how many pages does it print in ${n} minutes?`,`A la misma razón, ¿cuántas páginas imprime en ${n} minutos?`]}
  ][ci]
  const a=[2,3,4,5][next(4)],bb=[2,4,5,8][next(4)],n=bb*(2+next(4))+[0,bb/2][next(2)],ans=a*n/bb*(ci===2?20:1),scale=ci===2?20:1
  if(!Number.isInteger(n))return day4Question(type,version+50,seed)
  const s=ctx.s(a,bb),k=ctx.ask(n)
  q.prompt=T(`${s[0]} ${k[0]}`,`${s[1]} ${k[1]}`)
  q.solution=[tstep('Set up a proportion with the same labels in the same places.','Plantea una proporción con las mismas etiquetas en los mismos lugares.'),mstep(`\\dfrac{${a*scale}}{${bb}}=\\dfrac{x}{${n}}`),mstep(`${bb}x=${a*scale}\\cdot ${n}\\quad\\Rightarrow\\quad x=${dec(ans)}`)]
  return finishQ(q,m(dec(ans)),[m(dec(bb*n/a*scale)),m(dec(a*scale+n-bb)),m(dec(ans+a*scale)),m(dec(ans/2)),m(dec(ans*2))],next(4))
 }
 if(type===2){
  const ctx=[['students in a class are boys or girls','estudiantes de una clase son niños o niñas','boys','niños','girls','niñas'],['games this season were wins or losses','partidos de esta temporada fueron victorias o derrotas','wins','victorias','losses','derrotas'],['marbles in a bag are red or blue','canicas de una bolsa son rojas o azules','red marbles','canicas rojas','blue marbles','canicas azules']][next(3)]
  const a=[2,3,4,5,7][next(5)],bb=[3,4,5,6][next(4)],k=3+next(6),total=(a+bb)*k,askDiff=(seed+version)%3===2
  if(a===bb||(a%2===0&&bb%2===0)||(a%3===0&&bb%3===0))return day4Question(type,version+50,seed)
  const cu=(w:string)=>/as$/.test(w)?'Cuántas':'Cuántos',more=a>bb?ctx[3]:ctx[5]
  q.prompt=askDiff?T(`All ${total} ${ctx[0]}. The ratio of ${ctx[2]} to ${ctx[4]} is ${a} : ${bb}. How many more ${a>bb?ctx[2]:ctx[4]} are there than ${a>bb?ctx[4]:ctx[2]}?`,`Los ${total} ${ctx[1]}. La razón de ${ctx[3]} a ${ctx[5]} es ${a} : ${bb}. ¿${cu(more)} ${more} más hay que ${a>bb?ctx[5]:ctx[3]}?`)
   :T(`All ${total} ${ctx[0]}. The ratio of ${ctx[2]} to ${ctx[4]} is ${a} : ${bb}. How many are ${ctx[4]}?`,`Los ${total} ${ctx[1]}. La razón de ${ctx[3]} a ${ctx[5]} es ${a} : ${bb}. ¿${cu(ctx[5])} son ${ctx[5]}?`)
  q.solution=[tstep(`Each group has ${a} + ${bb} = ${a+bb} parts.`,`Cada grupo tiene ${a} + ${bb} = ${a+bb} partes.`),mstep(`${total}\\div ${a+bb}=${k}\\text{ groups}`),askDiff?mstep(`${Math.max(a,bb)}(${k})-${Math.min(a,bb)}(${k})=${Math.abs(a-bb)*k}`):mstep(`${bb}(${k})=${bb*k}`)]
  const ans=askDiff?Math.abs(a-bb)*k:bb*k
  return finishQ(q,m(String(ans)),[m(String(askDiff?Math.abs(a-bb):a*k)),m(String(Math.round(total/2))),m(String(total-bb)),m(String(ans+k)),m(String(Math.round(total*bb/(a+bb+1))))],next(4))
 }
 if(type===3){
  const t=next(4)
  if(t===0){const gal=[2,3,5,6][next(4)],cup=[8,12,16][next(3)],oz=gal*128,full=Math.floor(oz/cup)
   q.prompt=T(`A team cooler holds ${gal} gallons of water. There are 128 fluid ounces in a gallon. How many full ${cup}-ounce cups can be poured from the cooler?`,`Un enfriador del equipo tiene ${gal} galones de agua. Un galón tiene 128 onzas líquidas. ¿Cuántos vasos llenos de ${cup} onzas se pueden servir del enfriador?`)
   q.solution=[mstep(`${gal}\\text{ gal}\\times\\dfrac{128\\text{ oz}}{1\\text{ gal}}=${oz}\\text{ oz}`),mstep(`${oz}\\div ${cup}=${dec(oz/cup)}`),tstep('Only full cups count, so round down.','Solo cuentan los vasos llenos, así que redondea hacia abajo.')]
   return finishQ(q,m(String(full)),[m(String(Math.ceil(oz/cup)===full?full+1:Math.ceil(oz/cup))),m(String(gal*cup)),m(String(Math.floor(gal*16))),m(String(full-2)),m(String(full+3))],next(4))}
  if(t===1){const fps=[11,22,33,44][next(4)],mph=fps*15/22
   q.prompt=T(`A runner moves at ${fps} feet per second. There are 5,280 feet in a mile and 3,600 seconds in an hour. What is the runner’s speed in miles per hour?`,`Un corredor se mueve a ${fps} pies por segundo. Una milla tiene 5,280 pies y una hora tiene 3,600 segundos. ¿Cuál es la velocidad del corredor en millas por hora?`)
   q.solution=[tstep('Multiply by fractions equal to 1 so feet and seconds cancel.','Multiplica por fracciones iguales a 1 para que se cancelen los pies y los segundos.'),mstep(`\\dfrac{${fps}\\text{ ft}}{1\\text{ s}}\\times\\dfrac{3600\\text{ s}}{1\\text{ h}}\\times\\dfrac{1\\text{ mi}}{5280\\text{ ft}}=${dec(mph)}\\text{ mi/h}`)]
   return finishQ(q,m(dec(mph)),[m(dec(fps*60/5280*60/10)),m(dec(fps*3600)),m(dec(fps*5280/3600)),m(dec(mph*2)),m(dec(mph+5))],next(4))}
  if(t===2){const yd=[30,45,60,75,90][next(5)],inch=yd*36
   q.prompt=T(`A banner is ${yd} yards long. There are 3 feet in a yard and 12 inches in a foot. How long is the banner in inches?`,`Una pancarta mide ${yd} yardas de largo. Una yarda tiene 3 pies y un pie tiene 12 pulgadas. ¿Cuánto mide la pancarta en pulgadas?`)
   q.solution=[mstep(`${yd}\\text{ yd}\\times\\dfrac{3\\text{ ft}}{1\\text{ yd}}\\times\\dfrac{12\\text{ in}}{1\\text{ ft}}=${num(inch)}\\text{ in}`.replace(/,/g,'{,}'))]
   return finishQ(q,m(num(inch).replace(/,/g,'{,}')),[m(num(yd*12).replace(/,/g,'{,}')),m(String(yd*3)),m(num(yd*15).replace(/,/g,'{,}')),m(num(inch/3).replace(/,/g,'{,}')),m(num(inch+36).replace(/,/g,'{,}'))],next(4))}
  const cph=[2,3,4,6][next(4)],days=[2,4][next(2)],cups=cph*24*days,gal=cups/16
  q.prompt=T(`A leaky faucet drips ${cph} cups of water per hour. There are 16 cups in a gallon. How many gallons of water drip in ${days} days?`,`Una llave que gotea pierde ${cph} tazas de agua por hora. Un galón tiene 16 tazas. ¿Cuántos galones de agua gotean en ${days} días?`)
  q.solution=[mstep(`${days}\\text{ days}\\times\\dfrac{24\\text{ h}}{1\\text{ day}}\\times\\dfrac{${cph}\\text{ cups}}{1\\text{ h}}\\times\\dfrac{1\\text{ gal}}{16\\text{ cups}}=${dec(gal)}\\text{ gal}`)]
  return finishQ(q,m(dec(gal)),[m(dec(cups)),m(dec(cph*days*16)),m(dec(gal*2)),m(dec(cph*24/16)),m(dec(gal+days))],next(4))
 }
 if(type===4){
  const map=(seed+version)%2===0
  if(map){const sIn=[0.5,1,1.5,2][next(4)],sMi=[5,8,10,12,20][next(5)],k=[3,4,5,6,7][next(5)],d=sIn*k,mi=sMi*k
   q.prompt=T(`On a map, ${dec(sIn)} inch${sIn===1?'':'es'} represent${sIn===1?'s':''} ${sMi} miles. Two towns are ${dec(d)} inches apart on the map. How many miles apart are the towns?`,`En un mapa, ${dec(sIn)} pulgada${sIn===1?'':'s'} representa${sIn===1?'':'n'} ${sMi} millas. Dos pueblos están a ${dec(d)} pulgadas en el mapa. ¿A cuántas millas están los pueblos?`)
   q.solution=[mstep(`\\dfrac{${dec(sIn)}\\text{ in}}{${sMi}\\text{ mi}}=\\dfrac{${dec(d)}\\text{ in}}{x\\text{ mi}}`),mstep(`x=${sMi}\\times\\dfrac{${dec(d)}}{${dec(sIn)}}=${sMi}\\times ${k}=${mi}`)]
   return finishQ(q,m(String(mi)),[m(dec(d*sMi)),m(dec(sMi+d)),m(dec(mi/2)),m(dec(mi+sMi)),m(dec(sMi*sIn*k*2))],next(4))}
  const sc=[12,16,24,48][next(4)],len=[3,4.5,6,7.5,9][next(5)],realIn=len*sc,ft=realIn/12
  q.prompt=T(`A model car is built at a 1 : ${sc} scale. The model is ${dec(len)} inches long. How long is the real car, in feet?`,`Un carro a escala se construye a escala 1 : ${sc}. El modelo mide ${dec(len)} pulgadas de largo. ¿Cuánto mide el carro real, en pies?`)
  q.solution=[tstep(`Every inch on the model is ${sc} inches on the real car.`,`Cada pulgada del modelo equivale a ${sc} pulgadas del carro real.`),mstep(`${dec(len)}\\times ${sc}=${dec(realIn)}\\text{ in}`),mstep(`${dec(realIn)}\\div 12=${dec(ft)}\\text{ ft}`)]
  return finishQ(q,m(dec(ft)),[m(dec(realIn)),m(dec(len*12/sc)),m(dec(ft*12/10)),m(dec(len+sc)),m(dec(ft+1))],next(4))
 }
 const ctx=[['A bus','Un autobús','miles','millas','hours','horas','it'],['A cyclist','Una ciclista','miles','millas','hours','horas','she'],['A drone','Un dron','meters','metros','seconds','segundos','it']][next(3)]
 const r=(ctx[0]==='A cyclist'?[12,14,15,16,18]:ctx[0]==='A bus'?[40,45,48,50,55,60]:[12,15,18,24])[next(ctx[0]==='A cyclist'?5:ctx[0]==='A bus'?6:4)],t1=[2,3,4][next(3)],t2=t1+1+next(4),d1=r*t1,askTime=(seed+version)%3===2,d2=r*t2
 q.prompt=askTime?T(`${ctx[0]} travels ${d1} ${ctx[2]} in ${t1} ${ctx[4]}. At the same speed, how many ${ctx[4]} will it take ${ctx[6]==='she'?'her':'it'} to travel ${d2} ${ctx[2]}?`,`${ctx[1]} recorre ${d1} ${ctx[3]} en ${t1} ${ctx[5]}. A la misma velocidad, ¿cuántas ${ctx[5]} tardará en recorrer ${d2} ${ctx[3]}?`.replace('cuántas segundos','cuántos segundos'))
  :T(`${ctx[0]} travels ${d1} ${ctx[2]} in ${t1} ${ctx[4]}. At the same speed, how far does ${ctx[6]} travel in ${t2} ${ctx[4]}?`,`${ctx[1]} recorre ${d1} ${ctx[3]} en ${t1} ${ctx[5]}. A la misma velocidad, ¿qué distancia recorre en ${t2} ${ctx[5]}?`)
 q.solution=[tstep('Find the unit rate first: distance per one unit of time.','Primero encuentra la razón unitaria: distancia por una unidad de tiempo.'),mstep(`${d1}\\div ${t1}=${r}`),askTime?mstep(`t=\\dfrac{${d2}}{${r}}=${t2}`):mstep(`d=${r}\\times ${t2}=${d2}`)]
 return askTime?finishQ(q,m(String(t2)),[m(String(t2+1)),m(dec(d2/t1)),m(String(t1+t2)),m(dec(d2*t1/d1/2)),m(String(t2+2))],next(4)):finishQ(q,m(String(d2)),[m(String(d1+t2)),m(String(d1*t2)),m(String(r*(t2+1))),m(String(d2-r)),m(String(d2+d1))],next(4))
}

for(const [en,es] of [[day4Title,'Día de entrenamiento ACT 4 · Razones, tasas y proporciones'],[day4Eyebrow,'CAMPAMENTO DE ENTRENAMIENTO ACT · DÍA 4'],[day4Skill,'Escribe razones en orden, encuentra razones unitarias, escala razones y proporciones, y convierte unidades.'],
 ['Same ratio. Same taste.','La misma razón. El mismo sabor.'],['Scout tonight’s defense, mix the team drink, beat the defense, pass Skill Practice, then practice on a screen that looks like the real ACT.','Estudia la defensa de hoy, prepara la bebida del equipo, vence a la defensa, pasa la práctica de destrezas y luego practica en una pantalla como la del ACT real.'],
 ['Better buy','Mejor compra'],['Solve a proportion','Resuelve una proporción'],['Part-to-whole ratio','Razón de parte a todo'],['Convert units','Convierte unidades'],['Scale drawings and maps','Dibujos a escala y mapas'],['Distance, rate and time','Distancia, velocidad y tiempo'],
 [day4Info[0].value,'El libro de jugadas: el mismo sabor. Escribe la razón en orden, encuentra la razón unitaria (por uno), escala las dos partes por el mismo número, plantea proporciones con etiquetas que coinciden y convierte unidades con fracciones iguales a 1, con la bebida deportiva del equipo. Seis tipos de pregunta del ACT: mejor compra, proporciones, razones de parte a todo, conversión de unidades, dibujos a escala y mapas, y distancia-velocidad-tiempo.'],
 [day4Info[1].value,'Mantén la razón: 3 seguidas (una pista resaltada no cuenta). Vence a la defensa: marcador Tú contra Defensa (sin calificación). Práctica de destrezas: 10 preguntas, 70% para pasar, un grupo nuevo si no. Práctica ACT: estrellas doradas de 6, tres correctas seguidas por tipo.'],
 [day4Info[2].value,'Informe de la defensa de hoy, jarras de bebida cuyo color muestra la razón, una carrera de precios por la mejor compra, una tabla de razones que llena el enfriador del equipo, dos rondas de básquetbol de 1 minuto, la palabra del maestro para la práctica de destrezas y una pantalla de examen como la del ACT con Revisar, Marcar, eliminador, cronómetro y una ventana de Desmos/papel borrador.']] as [string,string][])b(en,es)
