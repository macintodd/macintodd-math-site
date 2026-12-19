// PreACT Practice Lab · Skills 11–15 (Round 3, December 19, 2026). Original question types parallel to PreACT questions
// 11–15: diagonals of a parallelogram, where a polynomial graph increases or decreases, overlapping groups, rational and
// irrational numbers, and probability for a second pick without replacement. No test wording, numbers or diagrams.
import {es,esRows} from './generated-spanish.ts'
import {finish,frac,isSquare,makeRandom,type RoundQuestion} from './preact-rounds.ts'

export const round3Title='PreACT Practice Lab · Skills 11–15'
export const round3Eyebrow='PREACT MARCH MADNESS · ROUND 3'
export const round3Skill='Use the diagonals of a parallelogram, read where a graph increases, count overlapping groups, spot irrational numbers and find the probability of a second pick.'
export const round3Skills=['Diagonals of a parallelogram','Increasing and decreasing','Overlapping groups','Rational or irrational','Probability of a second pick']
export const round3Info=[
 {label:'Skills',value:'Five question types like PreACT questions 11–15: diagonals of a parallelogram, where a graph increases or decreases, overlapping groups, rational and irrational numbers, and probability of a second pick.'},
 {label:'Scoring',value:'Gold stars out of 5. Each correct answer in a row earns a blue star; three blue stars in a row on a skill become its permanent gold star. A miss resets only that skill’s run.'},
 {label:'Special Features',value:'New versions after misses, free navigation, worked feedback, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.'},
] as const
esRows(`PreACT Practice Lab · Skills 11–15	Laboratorio PreACT · Habilidades 11–15
PREACT MARCH MADNESS · ROUND 3	LOCURA DE MARZO PREACT · RONDA 3
Round 3 champion! All five gold stars.	¡Campeón de la ronda 3! Las cinco estrellas doradas.
Use the diagonals of a parallelogram, read where a graph increases, count overlapping groups, spot irrational numbers and find the probability of a second pick.	Usa las diagonales de un paralelogramo, lee dónde crece una gráfica, cuenta grupos que se superponen, reconoce números irracionales y halla la probabilidad de una segunda selección.
Diagonals of a parallelogram	Diagonales de un paralelogramo
Increasing and decreasing	Creciente y decreciente
Overlapping groups	Grupos que se superponen
Rational or irrational	Racional o irracional
Probability of a second pick	Probabilidad de una segunda selección
Five question types like PreACT questions 11–15: diagonals of a parallelogram, where a graph increases or decreases, overlapping groups, rational and irrational numbers, and probability of a second pick.	Cinco tipos de preguntas como las preguntas 11–15 del PreACT: diagonales de un paralelogramo, dónde una gráfica crece o decrece, grupos que se superponen, números racionales e irracionales y probabilidad de una segunda selección.
New versions after misses, free navigation, worked feedback, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.	Nuevas versiones después de un error, navegación libre, retroalimentación resuelta, papel de borrador, Desmos real, tiempo de Hoop Shot y reanudación local por siete días.
A parallelogram with its two diagonals crossing at E	Un paralelogramo con sus dos diagonales que se cortan en E
The graph of a polynomial function with six labeled points on the x-axis	La gráfica de una función polinómica con seis puntos marcados en el eje x`)

export type Pt=[number,number]
/** Parallelogram ABCD (A top left, B top right, C bottom right, D bottom left) with diagonals meeting at E (0,0). */
export type ParallelogramFigure={kind:'parallelogram';A:Pt;B:Pt;C:Pt;D:Pt;labels:Partial<Record<'AD'|'DC'|'AE'|'EC'|'BE'|'ED',string>>}
/** f(x) = s·(x³/3 − (t1+t2)x²/2 + t1·t2·x) + c, scaled into view; letters a–f sit on the x-axis at `marks`. */
export type CubicFigure={kind:'cubic';s:number;t1:number;t2:number;c:number;marks:number[]}
export type Round3Figure=ParallelogramFigure|CubicFigure
export type Round3Question=RoundQuestion<Round3Figure>

export function cubicValue(f:CubicFigure,x:number){return f.s*(x**3/3-(f.t1+f.t2)*x**2/2+f.t1*f.t2*x)+f.c}
const letters=['a','b','c','d','e','f']
/** [p, q, AD, DC]: half-diagonals √p and √q with AC² + BD² = 2(AD² + DC²), a real triangle at E and a clear angle. */
function tuples(wantSquares:boolean){
 const out:[number,number,number,number][]=[]
 for(let AD=6;AD<=14;AD++)for(let DC=5;DC<=13;DC++){if(AD===DC)continue;const sum=(AD*AD+DC*DC)/2;if(!Number.isInteger(sum))continue
  for(let p=4;p<sum-3;p++){const q=sum-p;if(p===q)continue
   if(wantSquares?!(isSquare(p)&&isSquare(q)):(isSquare(p)||isSquare(q)))continue
   const hp=Math.sqrt(p),hq=Math.sqrt(q),cos=(AD*AD-DC*DC)/4/(hp*hq);if(Math.abs(cos)>0.75)continue
   const tri=(x:number,y:number,z:number)=>x+y>z+0.5&&x+z>y+0.5&&y+z>x+0.5;if(tri(hp,hq,AD)&&tri(hp,hq,DC))out.push([p,q,AD,DC])}}
 return out
}
const radicalTuples=tuples(false),integerTuples=tuples(true)

export function round3Question(topic:number,version:number,seed:number):Round3Question{
 const {next,pick,between,shuffle,mode}=makeRandom(topic,version,seed,3)
 const q:Round3Question={id:`r3-${topic}-${version}-${seed}`,prompt:'',givens:[],choices:[],answer:0,solution:[],variant:'',data:{}}
 const rotate=next(4)

 if(topic===0){
  // Diagonals of a parallelogram bisect each other. Lengths satisfy AC² + BD² = 2(AD² + DC²).
  const m=mode(4),[p,qq,AD,DC]=pick(m===1?integerTuples:radicalTuples)
  // geometry (y up): A = −a, C = a, B = −b, D = b with |a|² = p, |b|² = q, a·b = (AD² − DC²)/4
  const ang=Math.acos((AD*AD-DC*DC)/4/Math.sqrt(p*qq)),tilt=-(0.35+next(20)/100)
  const a:Pt=[Math.sqrt(p)*Math.cos(tilt),Math.sqrt(p)*Math.sin(tilt)],b:Pt=[Math.sqrt(qq)*Math.cos(tilt-ang),Math.sqrt(qq)*Math.sin(tilt-ang)]
  // turn the picture so side AB is level on top, like a textbook drawing (lengths do not change)
  const raw={A:[-a[0],-a[1]] as Pt,B:[-b[0],-b[1]] as Pt,C:a,D:b},turn=-Math.atan2(raw.B[1]-raw.A[1],raw.B[0]-raw.A[0])
  const rot=([x,y]:Pt):Pt=>[x*Math.cos(turn)-y*Math.sin(turn),x*Math.sin(turn)+y*Math.cos(turn)]
  let [A,B,C,D]=[raw.A,raw.B,raw.C,raw.D].map(rot);if(D[1]>A[1])[A,B,C,D]=[A,B,C,D].map(([x,y])=>[x,-y] as Pt)
  const fig:ParallelogramFigure={kind:'parallelogram',A,B,C,D,labels:{AD:String(AD),DC:String(DC)}}
  q.figure=fig;q.data={mode:m,AD,DC,p,q:qq}
  const halfOf=(seg:'AC'|'BD')=>seg==='AC'?pick(['AE','EC']):pick(['BE','ED'])
  if(m===0||m===1){
   // the PreACT type: full diagonals given, find half of one of them
   const seg=pick(['AC','BD'] as const),half=halfOf(seg),n=seg==='AC'?p:qq,o=seg==='AC'?qq:p
   const full=(k:number)=>m===0?`2\\sqrt{${k}}`:String(2*Math.sqrt(k)),halfTex=(k:number)=>m===0?`\\sqrt{${k}}`:String(Math.sqrt(k))
   q.variant=m===0?'half-diagonal-radical':'half-diagonal'
   q.prompt=es(`In parallelogram ABCD shown, diagonals $\\overline{AC}$ and $\\overline{BD}$ intersect at $E$. $AC=${full(p)}$, $BD=${full(qq)}$, $AD=${AD}$ and $DC=${DC}$, all in centimeters. What is the length of $\\overline{${half}}$, in centimeters?`,
    `En el paralelogramo ABCD, las diagonales $\\overline{AC}$ y $\\overline{BD}$ se cortan en $E$. $AC=${full(p)}$, $BD=${full(qq)}$, $AD=${AD}$ y $DC=${DC}$, todas en centímetros. ¿Cuál es la longitud de $\\overline{${half}}$, en centímetros?`)
   const correct=halfTex(n)
   const wrong=[halfTex(o),full(n),String(AD/2),String(DC/2),String(AD),String(DC),full(o),m===0?`\\sqrt{${2*n}}`:String(Math.sqrt(n)+1)]
   q.solution=[es('The diagonals of a parallelogram bisect each other: $E$ is the midpoint of both diagonals.','Las diagonales de un paralelogramo se bisecan: $E$ es el punto medio de ambas diagonales.'),
    es(`$\\overline{${half}}$ is half of $\\overline{${seg}}$.`,`$\\overline{${half}}$ es la mitad de $\\overline{${seg}}$.`),`$${half}=\\frac{1}{2}\\cdot ${full(n)}=${correct}$`,
    es('The side lengths are extra information here.','Las longitudes de los lados son información extra aquí.')]
   return finish(q,correct,wrong.filter(w=>!w.includes('.')),rotate)
  }
  if(m===2){
   // algebra: the two halves of one diagonal are equal
   const x=between(2,9),k1=between(1,9),c=between(2,4),k2=c*x-x-k1
   const seg=pick(['AC','BD'] as const),[h1,h2]=seg==='AC'?['AE','EC']:['BE','ED']
   const e1=`x+${k1}`,e2=k2>=0?`${c}x-${k2}`:`${c}x+${-k2}`
   fig.labels={[h1]:e1,[h2]:e2} as ParallelogramFigure['labels']
   q.variant='algebra-halves';q.data.x=x
   q.prompt=es(`In parallelogram ABCD shown, the diagonals intersect at $E$. $${h1}=${e1}$ and $${h2}=${e2}$. What is the value of $x$?`,
    `En el paralelogramo ABCD, las diagonales se cortan en $E$. $${h1}=${e1}$ y $${h2}=${e2}$. ¿Cuál es el valor de $x$?`)
   const len=x+k1
   q.solution=[es('The diagonals of a parallelogram bisect each other, so the two parts of one diagonal are equal.','Las diagonales de un paralelogramo se bisecan, así que las dos partes de una diagonal son iguales.'),`$${e1}=${e2}$`,`$${k1}${k2>=0?`+${k2}`:`-${-k2}`}=${c}x-x$`,`$x=${x}$`,
    es(`Check: each part is $${len}$ long.`,`Comprobación: cada parte mide $${len}$.`)]
   return finish(q,String(x),[String(x+1),String(x-1),String(len),String(2*len),String(Math.round((k1+Math.abs(k2))/c)),String(x+2)].filter(v=>Number(v)>0),rotate,'numeric')
  }
  // m===3: half given, find the whole diagonal
  const seg=pick(['AC','BD'] as const),half=halfOf(seg),n=seg==='AC'?p:qq
  q.variant='whole-diagonal'
  q.prompt=es(`In parallelogram ABCD shown, the diagonals intersect at $E$, and $${half}=\\sqrt{${n}}$ centimeters. What is the length of diagonal $\\overline{${seg}}$, in centimeters?`,
   `En el paralelogramo ABCD, las diagonales se cortan en $E$ y $${half}=\\sqrt{${n}}$ centímetros. ¿Cuál es la longitud de la diagonal $\\overline{${seg}}$, en centímetros?`)
  delete fig.labels.AD;delete fig.labels.DC
  q.solution=[es('The diagonals of a parallelogram bisect each other: $E$ is the midpoint of both diagonals.','Las diagonales de un paralelogramo se bisecan: $E$ es el punto medio de ambas diagonales.'),
   es(`So $\\overline{${seg}}$ is twice as long as $\\overline{${half}}$.`,`Entonces $\\overline{${seg}}$ mide el doble que $\\overline{${half}}$.`),`$${seg}=2\\sqrt{${n}}$`]
  return finish(q,`2\\sqrt{${n}}`,[`\\sqrt{${n}}`,`\\sqrt{${2*n}}`,`4\\sqrt{${n}}`,`\\frac{\\sqrt{${n}}}{2}`,`${n}`],rotate)
 }

 if(topic===1){
  // Six letters on the x-axis; the turning points sit on two letters so every letter interval is all up or all down.
  const marks=[-5,-3,-1,1,3,5],pairs:[number,number][]=[[0,3],[0,4],[1,4],[1,5],[2,5]]
  const [i,j]=pick(pairs),word=mode(2)===0?'increasing':'decreasing'
  // between the turning points the cubic falls when s > 0. Make the long stretch the opposite of what is asked.
  const s=word==='increasing'?1:-1
  const kinds=marks.slice(0,5).map((_,k)=>{const inside=k>=i&&k<j;return (s>0)!==inside?'increasing':'decreasing'})
  const yes=kinds.map((k,n)=>k===word?n:-1).filter(n=>n>=0),no=kinds.map((k,n)=>k!==word?n:-1).filter(n=>n>=0)
  const answerInterval=pick(yes),others=shuffle(no).slice(0,3),chosen=[answerInterval,...others].sort((a,b)=>a-b)
  const raw:CubicFigure={kind:'cubic',s:s*(0.8+next(5)/10),t1:marks[i],t2:marks[j],c:0,marks}
  // centre the curve vertically over the drawn window
  const ys=Array.from({length:121},(_,n)=>cubicValue(raw,-6+n*0.1)),c=-(Math.max(...ys)+Math.min(...ys))/2+(next(5)-2)*0.08*(Math.max(...ys)-Math.min(...ys))
  q.figure={...raw,c};q.variant=word;q.data={word,kinds,turning:[i,j]}
  const iv=(n:number)=>`${letters[n]}<x<${letters[n+1]}`
  q.prompt=es(`The polynomial function graphed in the standard (x,y) coordinate plane is ${word} throughout one of the following intervals. Which one?`,
   `La función polinómica graficada en el plano de coordenadas (x,y) es ${word==='increasing'?'creciente':'decreciente'} en todo uno de los siguientes intervalos. ¿Cuál?`)
  q.solution=[es(word==='increasing'?'A function is increasing where its graph goes up as you move from left to right.':'A function is decreasing where its graph goes down as you move from left to right.',word==='increasing'?'Una función es creciente donde su gráfica sube al moverse de izquierda a derecha.':'Una función es decreciente donde su gráfica baja al moverse de izquierda a derecha.'),
   es(`The graph turns at $x=${letters[i]}$ and at $x=${letters[j]}$.`,`La gráfica cambia de dirección en $x=${letters[i]}$ y en $x=${letters[j]}$.`),
   es(`Between $${letters[answerInterval]}$ and $${letters[answerInterval+1]}$ the graph goes ${word==='increasing'?'up':'down'} the whole way: $${iv(answerInterval)}$.`,`Entre $${letters[answerInterval]}$ y $${letters[answerInterval+1]}$ la gráfica ${word==='increasing'?'sube':'baja'} todo el tiempo: $${iv(answerInterval)}$.`),
   es('Height above or below the x-axis does not matter, only the direction.','No importa si está por encima o por debajo del eje x, solo la dirección.')]
  q.choices=chosen.map(iv);q.answer=chosen.indexOf(answerInterval);return q
 }

 if(topic===2){
  // Overlapping groups: neither = total − (A + B − both)
  const contexts=[
   {en:['students in a certain algebra class','on the soccer team','in the school band'],sp:['estudiantes en cierta clase de álgebra','en el equipo de fútbol','en la banda escolar']},
   {en:['members of a youth club','in the chess group','in the robotics group'],sp:['miembros de un club juvenil','en el grupo de ajedrez','en el grupo de robótica']},
   {en:['students in a certain homeroom','on the track team','on the student council'],sp:['estudiantes en cierto salón','en el equipo de atletismo','en el consejo estudiantil']},
   {en:['employees at a small store','in the morning shift training','in the safety training'],sp:['empleados de una tienda pequeña','en la capacitación del turno de mañana','en la capacitación de seguridad']},
  ]
  const c=pick(contexts),m=mode(3)
  let N=0,A=0,B=0,both=0,neither=0
  for(let t=0;t<200;t++){N=between(22,40);A=between(8,N-8);B=between(6,N-8);both=between(2,Math.min(A,B)-2);neither=N-(A+B-both);if(neither>=2&&A!==B&&both!==neither)break}
  q.data={mode:m,N,A,B,both,neither};q.variant=['neither','only-one','both'][m]
  const [group,ga,gb]=c.en,[gsp,gasp,gbsp]=c.sp
  if(m===0){
   q.prompt=es(`There are ${N} ${group}. Of those, ${A} are ${ga}. Of these ${A}, ${both} are also ${gb}. A total of ${B} are ${gb}. How many of the ${N} are neither ${ga} nor ${gb}?`,
    `Hay ${N} ${gsp}. De ellos, ${A} están ${gasp}. De estos ${A}, ${both} también están ${gbsp}. En total, ${B} están ${gbsp}. ¿Cuántos de los ${N} no están ni ${gasp} ni ${gbsp}?`)
   q.solution=[es('Count everyone in at least one group, but count the people in both groups only once.','Cuenta a todos los que están en al menos un grupo, pero cuenta solo una vez a quienes están en ambos.'),`$${A}+${B}-${both}=${A+B-both}$`,
    es(`Everyone else is in neither group: $${N}-${A+B-both}=${neither}$`,`Todos los demás no están en ningún grupo: $${N}-${A+B-both}=${neither}$`)]
   return finish(q,String(neither),[String(N-A-B+2*both),String(N-A),String(N-B),String(N-A-B),String(both),String(A+B-both),String(neither+1)].filter(v=>Number(v)>0),rotate,'numeric')
  }
  if(m===1){
   const onlyA=A-both
   q.prompt=es(`There are ${N} ${group}. ${A} are ${ga}, ${B} are ${gb}, and ${both} are in both. How many are ${ga} but not ${gb}?`,
    `Hay ${N} ${gsp}. ${A} están ${gasp}, ${B} están ${gbsp} y ${both} están en ambos. ¿Cuántos están ${gasp} pero no ${gbsp}?`)
   q.solution=[es('The people in both groups are part of the first group too, so take them out.','Las personas que están en ambos grupos también son parte del primer grupo, así que quítalas.'),`$${A}-${both}=${onlyA}$`]
   return finish(q,String(onlyA),[String(A),String(A+both),String(B-both),String(neither),String(N-B),String(onlyA+1)].filter(v=>Number(v)>0),rotate,'numeric')
  }
  q.prompt=es(`There are ${N} ${group}. ${A} are ${ga} and ${B} are ${gb}. ${neither} are in neither group. How many are in both groups?`,
   `Hay ${N} ${gsp}. ${A} están ${gasp} y ${B} están ${gbsp}. ${neither} no están en ningún grupo. ¿Cuántos están en ambos grupos?`)
  q.solution=[es(`$${N}-${neither}=${N-neither}$ are in at least one group.`,`$${N}-${neither}=${N-neither}$ están en al menos un grupo.`),
   es(`Adding the two groups counts the people in both groups twice: $${A}+${B}=${A+B}$`,`Al sumar los dos grupos se cuenta dos veces a quienes están en ambos: $${A}+${B}=${A+B}$`),
   es(`Both groups: $${A+B}-${N-neither}=${both}$`,`Ambos grupos: $${A+B}-${N-neither}=${both}$`)]
  return finish(q,String(both),[String(A+B-N),String(N-neither),String(both+neither),String(A+B-both),String(both+1),String(both+2)].filter(v=>Number(v)>0),rotate,'numeric')
 }

 if(topic===3){
  // Rational or irrational: three choices of one kind and one of the other
  const nonsq=[2,3,5,6,7,10,11]
  const rational=()=>{const k=pick([0,1,2,3,4,5]);
   if(k===0){const a=pick([2,3,5]),b=a*pick([4,9]);return {tex:`\\sqrt{${a}}\\times\\sqrt{${b}}`,work:`\\sqrt{${a*b}}=${Math.sqrt(a*b)}`}}
   if(k===1){const n=between(2,15),r=between(2,9);return {tex:`${n}+\\sqrt{${r*r}}`,work:`${n}+${r}=${n+r}`}}
   if(k===2){const m=between(2,9),r=between(2,5),a=pick([2,3,5]);return {tex:`(${m}+${r}\\sqrt{${a}})+(-${r}\\sqrt{${a}})`,work:`${m}+0=${m}`}}
   if(k===3){const a=pick([2,3,5,7]),r=pick([4,9,16]);return {tex:`\\frac{\\sqrt{${a*r}}}{\\sqrt{${a}}}`,work:`\\sqrt{${r}}=${Math.sqrt(r)}`}}
   if(k===4){const a=pick(nonsq);return {tex:`(\\sqrt{${a}})^2`,work:`${a}`}}
   const r=between(2,9),a=pick([2,3,5]);return {tex:`${r}\\sqrt{${a}}\\times\\sqrt{${a}}`,work:`${r}\\cdot ${a}=${r*a}`}}
  const irrational=()=>{const k=pick([0,1,2,3,4]);
   if(k===0){const [a,b]=shuffle(nonsq).slice(0,2);return isSquare(a*b)?{tex:`\\sqrt{2}\\times\\sqrt{5}`,work:`\\sqrt{10}`}:{tex:`\\sqrt{${a}}\\times\\sqrt{${b}}`,work:`\\sqrt{${a*b}}`}}
   if(k===1){const n=between(2,15),r=pick(nonsq);return {tex:`${n}+\\sqrt{${r}}`,work:`${n}+\\sqrt{${r}}`}}
   if(k===2){const m=between(2,9),r=between(2,5),a=pick([2,3,5]);return {tex:`(${m}+${r}\\sqrt{${a}})+(${r}\\sqrt{${a}})`,work:`${m}+${2*r}\\sqrt{${a}}`}}
   if(k===3){const r=between(2,7);return {tex:`\\sqrt{${r*r+1}}`,work:`\\sqrt{${r*r+1}}`}}
   const a=pick([2,3,5]),r=pick([2,4]);return {tex:`\\frac{\\sqrt{${a*r*r}}}{2}`,work:`\\frac{${r}\\sqrt{${a}}}{2}=${r===2?'':r/2}\\sqrt{${a}}`}}
  const m=mode(2),want=m===0?'irrational':'rational'
  const odd=(m===0?irrational:rational)(),same:{tex:string;work:string}[]=[]
  for(let t=0;t<40&&same.length<3;t++){const c=(m===0?rational:irrational)();if(c.tex!==odd.tex&&!same.some(s=>s.tex===c.tex))same.push(c)}
  q.variant=want;q.data={want,odd:odd.tex}
  q.prompt=es(`The value of which of the following expressions is ${want==='irrational'?'an irrational':'a rational'} number?`,`¿El valor de cuál de las siguientes expresiones es un número ${want==='irrational'?'irracional':'racional'}?`)
  q.solution=[es('A rational number can be written as a fraction of integers. The square root of a whole number that is not a perfect square is irrational.','Un número racional se puede escribir como fracción de enteros. La raíz cuadrada de un número entero que no es cuadrado perfecto es irracional.'),
   ...[odd,...same].map(c=>{const rat=c===odd?want==='rational':want!=='rational';return es(`$${c.tex}=${c.work}$ is ${rat?'rational':'irrational'}.`,`$${c.tex}=${c.work}$ es ${rat?'racional':'irracional'}.`)})]
  return finish(q,odd.tex,same.map(s=>s.tex),rotate)
 }

 // topic 4: probability of the second pick without replacement
 const contexts=[
  {en:['A certain committee is made up of','juniors','seniors','Two different members will be randomly selected, each for a different leadership role.','member'],sp:['Cierto comité está formado por','estudiantes de tercer año','estudiantes de último año','Se elegirán al azar dos miembros diferentes, cada uno para un cargo distinto.','miembro']},
  {en:['A bag holds','red marbles','blue marbles','Two marbles will be drawn at random, one after the other, without replacement.','marble'],sp:['Una bolsa contiene','canicas rojas','canicas azules','Se sacarán dos canicas al azar, una tras otra, sin reemplazo.','canica']},
  {en:['A club has','freshmen','sophomores','Two different members will be chosen at random, one at a time, to lead the meeting.','member'],sp:['Un club tiene','estudiantes de primer año','estudiantes de segundo año','Se elegirán al azar dos miembros diferentes, uno a la vez, para dirigir la reunión.','miembro']},
  {en:['A box of raffle tickets holds','green tickets','yellow tickets','Two tickets will be drawn at random, one after the other, without replacement.','ticket'],sp:['Una caja de boletos de rifa contiene','boletos verdes','boletos amarillos','Se sacarán dos boletos al azar, uno tras otro, sin reemplazo.','boleto']},
 ]
 const c=pick(contexts),m=mode(3),x=between(4,30),y=between(9,90),n=x+y
 const [lead,kx,ky,how,item]=c.en,[leadSp,kxSp,kySp,howSp,itemSp]=c.sp
 // m0: first is X, second is Y (the PreACT type); m1: first is X, second is X; m2: first is Y, second is Y
 const firstX=m!==2,secondX=m===1,firstKind=firstX?kx:ky,secondKind=secondX?kx:ky,firstSp=firstX?kxSp:kySp,secondSp=secondX?kxSp:kySp
 const good=secondX===firstX?(secondX?x:y)-1:(secondX?x:y)
 q.variant=['other-kind','same-kind-x','same-kind-y'][m];q.data={mode:m,x,y,good,total:n-1}
 const feminine=item==='marble',art=(w:string)=>w.startsWith('canicas')?'las':'los'
 q.prompt=es(`${lead} ${x} ${kx} and ${y} ${ky}. ${how} Given that the first ${item} selected is one of the ${firstKind}, what is the probability that the second ${item} selected is one of the ${secondKind}?`,
  `${leadSp} ${x} ${kxSp} y ${y} ${kySp}. ${howSp} Si ${feminine?'la primera':'el primer'} ${itemSp} ${feminine?'elegida':'elegido'} es de ${art(firstSp)} ${firstSp}, ¿cuál es la probabilidad de que ${feminine?'la segunda':'el segundo'} ${itemSp} ${feminine?'elegida':'elegido'} sea de ${art(secondSp)} ${secondSp}?`)
 const correct=frac(good,n-1)
 q.solution=[es(`After the first pick, $${n}-1=${n-1}$ remain to choose from.`,`Después de la primera selección quedan $${n}-1=${n-1}$ para elegir.`),
  es(secondX===firstX?`One of the ${secondKind} is already gone, so $${good}$ of them are left.`:`None of the ${secondKind} has been picked yet, so all $${good}$ are left.`,secondX===firstX?`Ya se eligió uno de ese grupo, así que quedan $${good}$.`:`Todavía no se ha elegido ninguno de ese grupo, así que quedan los $${good}$.`),
  `$P=${correct}$`]
 const wrong=[frac(good,n),frac(secondX?x:y,n),frac(good-1>0?good-1:good+1,n-1),frac(secondX===firstX?good:good-1,n-1),frac(good,n-2),frac(firstX?x:y,n-1),frac(secondX?y:x,n-1)]
 return finish(q,correct,wrong.filter(w=>w!==correct),rotate)
}
