// PreACT Practice Lab · Skills 21–25 (Round 5, December 19, 2026). Original question types parallel to PreACT questions
// 21–25: total time from two rates, coordinates of an equilateral triangle's vertex, a mean after a change, the vertical
// line test, and right-triangle trigonometry. No test wording, numbers or diagrams.
import {es,esRows} from './generated-spanish.ts'
import {finish,makeRandom,type RoundQuestion} from './preact-rounds.ts'

export const round5Title='PreACT Practice Lab · Skills 21–25'
export const round5Eyebrow='PREACT MARCH MADNESS · ROUND 5'
export const round5Skill='Find a total time from two rates, place the vertex of an equilateral triangle, update a mean, recognize the graph of a function and set up right-triangle trigonometry.'
export const round5Skills=['Time from two rates','Equilateral triangle vertex','Changing a mean','Graph of a function','Right-triangle trig']
export const round5Info=[
 {label:'Skills',value:'Five question types like PreACT questions 21–25: total time from two rates, the third vertex of an equilateral triangle, a mean after a change, the vertical line test and right-triangle trigonometry.'},
 {label:'Scoring',value:'Gold stars out of 5. Each correct answer in a row earns a blue star; three blue stars in a row on a skill become its permanent gold star. A miss resets only that skill’s run.'},
 {label:'Special Features',value:'New versions after misses, free navigation, worked feedback, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.'},
] as const
esRows(`PreACT Practice Lab · Skills 21–25	Laboratorio PreACT · Habilidades 21–25
PREACT MARCH MADNESS · ROUND 5	LOCURA DE MARZO PREACT · RONDA 5
Round 5 champion! All five gold stars.	¡Campeón de la ronda 5! Las cinco estrellas doradas.
Find a total time from two rates, place the vertex of an equilateral triangle, update a mean, recognize the graph of a function and set up right-triangle trigonometry.	Halla un tiempo total a partir de dos razones, ubica el vértice de un triángulo equilátero, actualiza una media, reconoce la gráfica de una función y plantea la trigonometría del triángulo rectángulo.
Time from two rates	Tiempo a partir de dos razones
Equilateral triangle vertex	Vértice de un triángulo equilátero
Changing a mean	Cambio de una media
Graph of a function	Gráfica de una función
Right-triangle trig	Trigonometría del triángulo rectángulo
Five question types like PreACT questions 21–25: total time from two rates, the third vertex of an equilateral triangle, a mean after a change, the vertical line test and right-triangle trigonometry.	Cinco tipos de preguntas como las preguntas 21–25 del PreACT: tiempo total a partir de dos razones, el tercer vértice de un triángulo equilátero, una media después de un cambio, la prueba de la recta vertical y trigonometría del triángulo rectángulo.
New versions after misses, free navigation, worked feedback, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.	Nuevas versiones después de un error, navegación libre, retroalimentación resuelta, papel de borrador, Desmos real, tiempo de Hoop Shot y reanudación local por siete días.
An equilateral triangle on the coordinate plane with two vertices labeled	Un triángulo equilátero en el plano de coordenadas con dos vértices marcados
A right triangle ABC with the right angle at C	Un triángulo rectángulo ABC con el ángulo recto en C
Graph	Gráfica`)

export type Pt=[number,number]
/** Equilateral triangle: base from (0,0) to (2m,0); apex up or down. */
export type TriangleFigure={kind:'equilateral';labels:[string,string];down:boolean;origin:'left'|'center'}
/** A relation drawn in the first quadrant (y up): a function or not. */
export type RelationShape='sqrt'|'line'|'parabola'|'abs'|'dots-distinct'|'exp'|'vertical-dots'|'sideways-parabola'|'left-v'|'circle'|'vertical-line'|'dots-repeat'
export type RelationFigure={kind:'relation';shape:RelationShape}
/** Right triangle with the right angle at C; A on the left, B above C. */
export type RightTriangleFigure={kind:'right';angle:number;labels:{AB?:string;BC?:string;AC?:string}}
export type Round5Figure=TriangleFigure|RelationFigure|RightTriangleFigure
export type Round5Question=RoundQuestion<Round5Figure>
export const functionShapes:RelationShape[]=['sqrt','line','parabola','abs','dots-distinct','exp']
export const nonFunctionShapes:RelationShape[]=['vertical-dots','sideways-parabola','left-v','circle','vertical-line','dots-repeat']
/** Points used to draw each relation and to check it with a vertical line (0–10 window, y up). */
export function relationPoints(shape:RelationShape):Pt[][]{
 const range=(a:number,b:number,n:number)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
 switch(shape){
  case 'sqrt':return [range(0.5,9.5,40).map(x=>[x,2+2*Math.sqrt(x-0.5)] as Pt)]
  case 'line':return [range(0.5,9.5,2).map(x=>[x,8.5-0.7*x] as Pt)]
  case 'parabola':return [range(1,9,40).map(x=>[x,1.5+0.3*(x-5)**2] as Pt)]
  case 'abs':return [range(1,9,2).map(x=>[x,2+1.3*Math.abs(x-5)] as Pt)]
  case 'exp':return [range(0.5,9.5,40).map(x=>[x,1+0.25*Math.pow(1.38,x)] as Pt)]
  case 'dots-distinct':return [[1,3],[2.5,6],[4,4.5],[5.5,8],[7,2.5],[8.5,6.5]].map(p=>[p as Pt])
  case 'vertical-dots':return [2,3.2,4.4,5.6,6.8,8].map(y=>[[3,y] as Pt])
  case 'sideways-parabola':return [range(-3,3,40).map(t=>[2+0.75*t*t,5+t] as Pt)]
  case 'left-v':return [[[9,8.5],[2,4.5],[9,1]]]
  case 'circle':return [range(0,2*Math.PI,60).map(t=>[5+3*Math.cos(t),5+3*Math.sin(t)] as Pt)]
  case 'vertical-line':return [[[4,1],[4,9]]]
  case 'dots-repeat':return [[1.5,3],[3,6],[4.5,2.5],[4.5,7.5],[6.5,5],[8,3.5]].map(p=>[p as Pt])
 }
}

export function round5Question(topic:number,version:number,seed:number):Round5Question{
 const {next,pick,between,shuffle,mode}=makeRandom(topic,version,seed,5)
 const q:Round5Question={id:`r5-${topic}-${version}-${seed}`,prompt:'',givens:[],choices:[],answer:0,solution:[],variant:'',data:{}}
 const rotate=next(4)

 if(topic===0){
  // time = distance ÷ rate for each part; rates given as "r miles every t minutes" (second part in hours and minutes)
  const contexts=[{en:['A canoe','journey','miles'],sp:['Una canoa','recorrido','millas']},{en:['A cyclist','ride','miles'],sp:['Un ciclista','paseo','millas']},{en:['A hiker','hike','kilometers'],sp:['Un excursionista','caminata','kilómetros']}]
  const c=pick(contexts),[who,trip,unit]=c.en,[whoSp,tripSp,unitSp]=c.sp
  for(;;){
   const r1=between(2,4),t1=pick([30,36,40,45,48,54,60]),d1=r1*between(3,6),r2=between(5,9),h=between(1,2),mm=between(5,55),d2=between(4,10)
   const t2=60*h+mm,T=d1*t1/r1+d2*t2/r2
   const correct=Math.round(T/5)*5,errs=[(d1+d2)*t1/r1,(d1+d2)*t2/r2,d1*t1/r1+d2*(h+mm/100)*60/r2,d1*r1+d2*r2,T/2,T*1.6]
   const wrong=[...new Set(errs.map(v=>Math.round(v/5)*5))].filter(v=>v>0&&Math.abs(v-T)/T>0.12)
   const spaced=wrong.filter((v,i)=>wrong.findIndex(w=>Math.abs(w-v)/Math.max(w,v)<0.08)===i)
   if(spaced.length<3)continue
   q.variant=['canoe','cyclist','hiker'][contexts.indexOf(c)];q.data={d1,r1,t1,d2,r2,h,mm,T}
   q.prompt=es(`${who} traveled the first ${d1} ${unit} of a ${trip} at an average rate of ${r1} ${unit} every ${t1} minutes. Then the ${who.slice(who.indexOf(' ')+1).toLowerCase()} traveled the last ${d2} ${unit} at an average rate of ${r2} ${unit} every ${h} hour${h>1?'s':''} ${mm} minutes. Which value is closest to the number of minutes it took to travel all ${d1+d2} ${unit}?`,
    `${whoSp} recorrió los primeros ${d1} ${unitSp} de un ${tripSp} a una razón promedio de ${r1} ${unitSp} cada ${t1} minutos. Luego recorrió los últimos ${d2} ${unitSp} a una razón promedio de ${r2} ${unitSp} cada ${h} hora${h>1?'s':''} ${mm} minutos. ¿Qué valor se acerca más al número de minutos que tardó en recorrer los ${d1+d2} ${unitSp}?`)
   const p1=d1*t1/r1,p2=d2*t2/r2,fmt=(v:number)=>Number.isInteger(v)?String(v):v.toFixed(1)
   q.solution=[es(`First part: ${d1} ${unit} at ${r1} ${unit} per ${t1} minutes takes $\\frac{${d1}}{${r1}}\\cdot ${t1}=${fmt(p1)}$ minutes.`,`Primera parte: ${d1} ${unitSp} a ${r1} ${unitSp} cada ${t1} minutos tarda $\\frac{${d1}}{${r1}}\\cdot ${t1}=${fmt(p1)}$ minutos.`),
    es(`Change ${h} hour${h>1?'s':''} ${mm} minutes to minutes: $${h}\\cdot 60+${mm}=${t2}$.`,`Convierte ${h} hora${h>1?'s':''} ${mm} minutos a minutos: $${h}\\cdot 60+${mm}=${t2}$.`),
    es(`Second part: $\\frac{${d2}}{${r2}}\\cdot ${t2}\\approx ${fmt(p2)}$ minutes.`,`Segunda parte: $\\frac{${d2}}{${r2}}\\cdot ${t2}\\approx ${fmt(p2)}$ minutos.`),
    es(`Total: $${fmt(p1)}+${fmt(p2)}\\approx ${fmt(T)}$ minutes, closest to $${correct}$.`,`En total: $${fmt(p1)}+${fmt(p2)}\\approx ${fmt(T)}$ minutos, lo más cercano a $${correct}$.`)]
   return finish(q,String(correct),shuffle(spaced).map(String),rotate,'numeric')
  }
 }

 if(topic===1){
  const m=mode(3)
  if(m===0||m===2){
   // symbolic: base (0,0)–(2m,0) [or (−m,0)–(m,0)], apex (m, m√3)
   const down=m===2&&next(2)===0,center=m===2&&!down
   const labels:[string,string]=center?['(-m,0)','(m,0)']:['(0,0)','(2m,0)']
   q.figure={kind:'equilateral',labels,down,origin:center?'center':'left'};q.variant=center?'centered':down?'below':'symbolic';q.data={m,down,center}
   q.prompt=es(`An equilateral triangle, with the coordinates of 2 vertices labeled, is in the standard (x,y) coordinate plane${down?', below the x-axis':''}. Which of the following are the coordinates of the third, unlabeled vertex?`,
    `Un triángulo equilátero, con las coordenadas de 2 vértices marcadas, está en el plano de coordenadas (x,y)${down?', debajo del eje x':''}. ¿Cuáles de las siguientes son las coordenadas del tercer vértice, sin marcar?`)
   const x=center?'0':'m',y=down?'-m\\sqrt{3}':'m\\sqrt{3}'
   q.solution=[es(`Each side has length $${center?'2m':'2m'}$. The third vertex is straight ${down?'below':'above'} the midpoint of the base, so its x-coordinate is $${x}$.`,`Cada lado mide $${center?'2m':'2m'}$. El tercer vértice está justo ${down?'debajo':'encima'} del punto medio de la base, así que su coordenada x es $${x}$.`),
    es('The height splits the triangle into two 30°-60°-90° triangles with short leg $m$ and hypotenuse $2m$.','La altura divide el triángulo en dos triángulos de 30°-60°-90° con cateto corto $m$ e hipotenusa $2m$.'),
    `$h=\\sqrt{(2m)^2-m^2}=\\sqrt{3m^2}=m\\sqrt{3}$`,`$(${x},${y})$`]
   const correct=`(${x},${y})`
   return finish(q,correct,center?['(0,m)','(0,2m)','(m,m\\sqrt{3})','(0,m\\sqrt{2})','(0,-m\\sqrt{3})']:[`(m,${down?'-m':'m'})`,`(m\\sqrt{3},${down?'-m':'m'})`,`(m\\sqrt{3},${y})`,`(m,${down?'-2m':'2m'})`,`(m,${down?'m\\sqrt{3}':'-m\\sqrt{3}'})`],rotate)
  }
  // numeric side length
  const s=2*between(2,9),h=s/2
  q.figure={kind:'equilateral',labels:['(0,0)',`(${s},0)`],down:false,origin:'left'};q.variant='numeric';q.data={s}
  q.prompt=es('An equilateral triangle, with the coordinates of 2 vertices labeled, is in the standard (x,y) coordinate plane. Which of the following are the coordinates of the third, unlabeled vertex?','Un triángulo equilátero, con las coordenadas de 2 vértices marcadas, está en el plano de coordenadas (x,y). ¿Cuáles de las siguientes son las coordenadas del tercer vértice, sin marcar?')
  q.solution=[es(`Each side has length $${s}$. The third vertex is straight above the midpoint of the base, so its x-coordinate is $${h}$.`,`Cada lado mide $${s}$. El tercer vértice está justo encima del punto medio de la base, así que su coordenada x es $${h}$.`),
   `$h=\\sqrt{${s}^2-${h}^2}=\\sqrt{${s*s-h*h}}=${h}\\sqrt{3}$`,`$(${h},${h}\\sqrt{3})$`]
  return finish(q,`(${h},${h}\\sqrt{3})`,[`(${h},${h})`,`(${h},${s})`,`(${h}\\sqrt{3},${h})`,`(${h},${s}\\sqrt{3})`,`(${h},${h}\\sqrt{2})`],rotate)
 }

 if(topic===2){
  const m=mode(3),n=between(4,8),M=between(100,180)+between(0,9)/10,unit=pick([{en:'centimeters',sp:'centímetros'},{en:'inches',sp:'pulgadas'},{en:'millimeters',sp:'milímetros'}])
  const a=Math.round(M-between(5,40)),b=Math.round(M+between(5,45)),sum=Math.round(n*M*10)/10
  const r=(v:number)=>(Math.round(v*10)/10).toFixed(1)
  q.data={mode:m,n,M,a,b};q.variant=['replace','add','remove'][m]
  if(m===0){
   const mean=(sum-a+b)/n
   q.prompt=es(`The lengths of ${n} objects were recorded, in ${unit.en}. The mean of the ${n} lengths was ${M.toFixed(1)}. Then an object of length ${a} was replaced with an object of length ${b}. To the nearest 0.1, what was the mean of the ${n} lengths after the replacement?`,
    `Se registraron las medidas de ${n} objetos, en ${unit.sp}. La media de las ${n} medidas era ${M.toFixed(1)}. Luego un objeto de medida ${a} se reemplazó por uno de medida ${b}. Redondeada a 0.1, ¿cuál fue la media de las ${n} medidas después del reemplazo?`)
   q.solution=[es(`The total of the ${n} lengths is $${n}\\cdot ${M.toFixed(1)}=${r(sum)}$.`,`El total de las ${n} medidas es $${n}\\cdot ${M.toFixed(1)}=${r(sum)}$.`),es(`Replacing changes the total by $${b}-${a}=${b-a}$: new total $${r(sum+b-a)}$.`,`El reemplazo cambia el total en $${b}-${a}=${b-a}$: nuevo total $${r(sum+b-a)}$.`),`$\\frac{${r(sum+b-a)}}{${n}}\\approx ${r(mean)}$`]
   return finish(q,r(mean),[r(M+b-a),r((sum-a+b)/(n+1)),r(M+b/n),r((M+b)/2),r(M-(b-a)/n)],rotate,'numeric')
  }
  if(m===1){
   const mean=(sum+b)/(n+1)
   q.prompt=es(`The lengths of ${n} objects were recorded, in ${unit.en}. The mean of the ${n} lengths was ${M.toFixed(1)}. Then an object of length ${b} was added to the group. To the nearest 0.1, what was the mean of all ${n+1} lengths?`,
    `Se registraron las medidas de ${n} objetos, en ${unit.sp}. La media de las ${n} medidas era ${M.toFixed(1)}. Luego se agregó al grupo un objeto de medida ${b}. Redondeada a 0.1, ¿cuál fue la media de las ${n+1} medidas?`)
   q.solution=[es(`The total of the ${n} lengths is $${n}\\cdot ${M.toFixed(1)}=${r(sum)}$.`,`El total de las ${n} medidas es $${n}\\cdot ${M.toFixed(1)}=${r(sum)}$.`),es(`Add the new length: $${r(sum)}+${b}=${r(sum+b)}$, now ${n+1} objects.`,`Suma la nueva medida: $${r(sum)}+${b}=${r(sum+b)}$, ahora ${n+1} objetos.`),`$\\frac{${r(sum+b)}}{${n+1}}\\approx ${r(mean)}$`]
   return finish(q,r(mean),[r((sum+b)/n),r((M+b)/2),r(M+b/(n+1)),r(M+(b-M)/n),r(mean+1)],rotate,'numeric')
  }
  const mean=(sum-a)/(n-1)
  q.prompt=es(`The lengths of ${n} objects were recorded, in ${unit.en}. The mean of the ${n} lengths was ${M.toFixed(1)}. Then the object of length ${a} was removed from the group. To the nearest 0.1, what was the mean of the remaining ${n-1} lengths?`,
   `Se registraron las medidas de ${n} objetos, en ${unit.sp}. La media de las ${n} medidas era ${M.toFixed(1)}. Luego se quitó del grupo el objeto de medida ${a}. Redondeada a 0.1, ¿cuál fue la media de las ${n-1} medidas restantes?`)
  q.solution=[es(`The total of the ${n} lengths is $${n}\\cdot ${M.toFixed(1)}=${r(sum)}$.`,`El total de las ${n} medidas es $${n}\\cdot ${M.toFixed(1)}=${r(sum)}$.`),es(`Take away the removed length: $${r(sum)}-${a}=${r(sum-a)}$, now ${n-1} objects.`,`Quita la medida eliminada: $${r(sum)}-${a}=${r(sum-a)}$, ahora ${n-1} objetos.`),`$\\frac{${r(sum-a)}}{${n-1}}\\approx ${r(mean)}$`]
  return finish(q,r(mean),[r((sum-a)/n),r(M-a/n),r(M+(M-a)/n),r((M+a)/2),r(mean-1)],rotate,'numeric')
 }

 if(topic===3){
  const m=mode(2),want=m===0?'function':'not',odd=pick(m===0?functionShapes:nonFunctionShapes),rest=shuffle(m===0?nonFunctionShapes:functionShapes).slice(0,3)
  const shapes=[odd,...rest],names:Record<RelationShape,string>={sqrt:'square-root curve',line:'line',parabola:'parabola opening up',abs:'V shape opening up',exp:'growth curve','dots-distinct':'points, all with different x-values','vertical-dots':'points stacked in one column','sideways-parabola':'parabola opening sideways','left-v':'V shape opening sideways',circle:'circle','vertical-line':'vertical segment','dots-repeat':'points, two with the same x-value'}
  q.variant=want==='function'?'is-function':'not-function';q.data={want,shapes}
  q.prompt=want==='function'?es('One of the following graphs in the standard (x,y) coordinate plane is that of a function. Which one?','Una de las siguientes gráficas en el plano de coordenadas (x,y) es la de una función. ¿Cuál?')
   :es('One of the following graphs in the standard (x,y) coordinate plane is NOT that of a function. Which one?','Una de las siguientes gráficas en el plano de coordenadas (x,y) NO es la de una función. ¿Cuál?')
  q.solution=[es('A graph is a function when every x-value has only one y-value: no vertical line crosses the graph more than once (the vertical line test).','Una gráfica es una función cuando cada valor de x tiene un solo valor de y: ninguna recta vertical corta la gráfica más de una vez (prueba de la recta vertical).'),
   es(want==='function'?'Each of the other graphs has some vertical line that crosses it at two or more points.':'The other three graphs pass the vertical line test.',want==='function'?'Cada una de las otras gráficas tiene alguna recta vertical que la corta en dos o más puntos.':'Las otras tres gráficas pasan la prueba de la recta vertical.')]
  const order=[0,1,2,3].map(i=>(i+rotate)%4)
  q.choiceFigures=order.map(i=>({kind:'relation',shape:shapes[i]}));q.choices=order.map(i=>`\\text{${names[shapes[i]]}}`);q.answer=order.indexOf(0)
  return q
 }

 // topic 4: right triangle, right angle at C; angle A given
 const m=mode(4),A=pick([25,28,32,35,40,50,55,62,65,70]),k=between(4,15)
 const known=m===0||m===1?'BC':m===2?'AC':'AB',unknown=m===0?'AC':m===1?'AB':m===2?'BC':'BC'
 const fn=m===0?'tan':m===1?'sin':m===2?'tan':'sin'
 const labels:RightTriangleFigure['labels']={[known]:String(k),[unknown]:'?'}
 q.figure={kind:'right',angle:A,labels};q.variant=['opposite-to-adjacent','opposite-to-hypotenuse','adjacent-to-opposite','hypotenuse-to-opposite'][m];q.data={mode:m,A,k,known,unknown}
 q.prompt=es(`In right triangle ABC shown, the length of $\\overline{${known}}$ is ${k} inches, and the measure of $\\angle A$ is ${A}°. Which of the following expressions gives the length, in inches, of $\\overline{${unknown}}$?`,
  `En el triángulo rectángulo ABC, la longitud de $\\overline{${known}}$ es ${k} pulgadas y la medida de $\\angle A$ es ${A}°. ¿Cuál de las siguientes expresiones da la longitud, en pulgadas, de $\\overline{${unknown}}$?`)
 const role=(s:string)=>s==='BC'?'opposite':s==='AC'?'adjacent':'hypotenuse',roleSp=(s:string)=>s==='BC'?'opuesto':s==='AC'?'adyacente':'hipotenusa'
 const ratio=fn==='tan'?'\\tan A=\\frac{\\text{opposite}}{\\text{adjacent}}':'\\sin A=\\frac{\\text{opposite}}{\\text{hypotenuse}}'
 const correct=m===0?`\\frac{${k}}{\\tan ${A}^\\circ}`:m===1?`\\frac{${k}}{\\sin ${A}^\\circ}`:m===2?`${k}\\tan ${A}^\\circ`:`${k}\\sin ${A}^\\circ`
 q.solution=[es(`From angle $A$, $\\overline{BC}$ is the opposite side, $\\overline{AC}$ is the adjacent side and $\\overline{AB}$ is the hypotenuse.`,`Desde el ángulo $A$, $\\overline{BC}$ es el lado opuesto, $\\overline{AC}$ es el lado adyacente y $\\overline{AB}$ es la hipotenusa.`),
  es(`The ${role(known)} side is known and the ${role(unknown)} side is wanted, so use $${ratio}$.`,`Se conoce el lado ${roleSp(known)} y se busca el lado ${roleSp(unknown)}, así que usa $${ratio.replace('opposite','opuesto').replace('adjacent','adyacente').replace('hypotenuse','hipotenusa')}$.`),
  m<2?`$${fn==='tan'?'\\tan':'\\sin'} ${A}^\\circ=\\frac{${k}}{${unknown}}\\ \\Rightarrow\\ ${unknown}=${correct}$`:`$${fn==='tan'?'\\tan':'\\sin'} ${A}^\\circ=\\frac{${unknown}}{${k}}\\ \\Rightarrow\\ ${unknown}=${correct}$`]
 const f=fn==='tan'?'\\tan':'\\sin',g=fn==='tan'?'\\sin':'\\cos'
 const wrong=m<2?[`\\frac{${f} ${A}^\\circ}{${k}}`,`${f}\\left(\\frac{${k}}{${A}}\\right)^\\circ`,`${k}${f} ${A}^\\circ`,`\\frac{${k}}{${g} ${A}^\\circ}`,`${f}\\left(\\frac{${A}}{${k}}\\right)^\\circ`]
  :[`\\frac{${k}}{${f} ${A}^\\circ}`,`${f}\\left(\\frac{${k}}{${A}}\\right)^\\circ`,`\\frac{${f} ${A}^\\circ}{${k}}`,`${k}${g} ${A}^\\circ`,`${f}\\left(\\frac{${A}}{${k}}\\right)^\\circ`]
 return finish(q,correct,wrong,rotate)
}
