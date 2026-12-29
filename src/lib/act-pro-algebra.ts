// ACT Pro Lab · Module 2: Algebra (teacher plan, December 29, 2026). Original questions, five skills that follow ACT's
// Algebra category: linear, polynomial, radical and exponential equations, systems, and modeling with equations.
// Same rules as Module 1: every wrong choice is a named student mistake, two hints, formula shown only after checking.
import {es,esRows} from './generated-spanish.ts'
import {finishTraps,distinct,ratio,p,plus,type ProQuestion,type Trap} from './act-pro-kit.ts'
import {gcd,isSquare,makeRandom} from './preact-rounds.ts'

export const proAlgebraTitle='ACT Pro Lab · Algebra'
export const proAlgebraEyebrow='ACT PRO · MODULE 2 OF 6'
export const proAlgebraSkill='Solve equations, inequalities, systems and quadratics, and turn words into equations.'
export const proAlgebraSkills=['Equations and inequalities','Word problems','Systems of equations','Quadratic equations','Radicals and exponents']
export const proAlgebraChampion='Module 2 champion! All five gold stars.'
export const proAlgebraInfo=[
 {label:'Skills',value:'ACT Algebra: linear equations, inequalities, absolute value, word problems, systems, quadratics, radical equations and exponential equations.'},
 {label:'Scoring',value:'Gold stars out of 5. Three blue stars in a row on a skill become its gold star. A miss resets only that skill’s run. With a hint, a correct answer keeps the run but adds no star.'},
 {label:'Special Features',value:'Two hints, the formula to know, what went wrong on each wrong choice, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.'},
] as const

/** 3x, x, -x */
const co=(n:number,v='x')=>`${n===1?'':n===-1?'-':n}${v}`
/** A signed term: +3x, -x */
const more=(n:number,v='x')=>`${n<0?'-':'+'}${co(Math.abs(n),v)}`
const lin=(a:number,b:number,v='x')=>co(a,v)+(b?plus(b):'')
const quad=(a:number,b:number,c:number)=>`${co(a,'x^2')}${b?more(b):''}${plus(c)}`
const two=(a:number,b:number)=>a<b?`${a},\\ ${b}`:`${b},\\ ${a}`
const cases=(a:string,b:string)=>`\\begin{cases}${a}\\\\${b}\\end{cases}`
/** Denominator of a/b in lowest terms: keeps the wrong choices as clean as the right one. */
const den=(a:number,b:number)=>Math.abs(b)/gcd(a,b)

const F={
 distribute:{name:es('Distributive property','Propiedad distributiva'),tex:'a(b+c)=ab+ac'},
 flip:{name:es('Dividing an inequality by a negative','Dividir una desigualdad entre un negativo'),tex:'-ax<b\\ \\Rightarrow\\ x>-\\frac{b}{a}\\quad(a>0)'},
 absolute:{name:es('Absolute value equation','Ecuación de valor absoluto'),tex:'|A|=c\\ \\Rightarrow\\ A=c\\ \\ \\text{or}\\ \\ A=-c'},
 slope:{name:es('Slope-intercept form','Forma pendiente-intersección'),tex:'y=mx+b'},
 model:{name:es('Linear model','Modelo lineal'),tex:'\\text{total}=(\\text{rate})(\\text{time})+\\text{start}'},
 same:{name:es('When two plans cost the same','Cuando dos planes cuestan lo mismo'),tex:'r_1x+f_1=r_2x+f_2'},
 even:{name:es('Consecutive even or odd integers','Enteros pares o impares consecutivos'),tex:'n,\\ \\ n+2,\\ \\ n+4'},
 most:{name:es('At most','Como máximo'),tex:'(\\text{rate})(x)+\\text{fee}\\le\\text{limit}'},
 eliminate:{name:es('Elimination','Eliminación'),tex:'(ax+by)+(cx-by)=(a+c)x'},
 parallel:{name:es('No solution (parallel lines)','Sin solución (rectas paralelas)'),tex:'\\frac{a_1}{a_2}=\\frac{b_1}{b_2}\\ne\\frac{c_1}{c_2}'},
 mix:{name:es('Count equation and money equation','Ecuación de cantidad y ecuación de dinero'),tex:'x+y=\\text{count}\\qquad p_1x+p_2y=\\text{money}'},
 zero:{name:es('Zero product property','Propiedad del producto cero'),tex:'(x-r)(x-s)=0\\ \\Rightarrow\\ x=r\\ \\ \\text{or}\\ \\ x=s'},
 quadratic:{name:es('Quadratic formula','Fórmula cuadrática'),tex:'x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}'},
 disc:{name:es('One real solution (discriminant is 0)','Una solución real (el discriminante es 0)'),tex:'b^2-4ac=0'},
 radical:{name:es('Square both sides','Elevar al cuadrado ambos lados'),tex:'\\sqrt{A}=B\\ \\Rightarrow\\ A=B^2\\quad(B\\ge0)'},
 power:{name:es('Power of a power','Potencia de una potencia'),tex:'(b^m)^n=b^{mn}'},
 growth:{name:es('Percent growth or decay','Crecimiento o disminución por porcentaje'),tex:'A=P(1\\pm r)^t'},
}

type Pair=readonly [en:string,sp:string]
// Fee once, then a rate: [who/what it costs, unit of time]. Dollars are written as a word because $ marks math.
const plans:readonly {en:(r:number,f:number)=>string;sp:(r:number,f:number)=>string;unit:Pair}[]=[
 {unit:['months','meses'],en:(r,f)=>`A gym charges a joining fee of $${f}$ dollars, plus $${r}$ dollars each month.`,sp:(r,f)=>`Un gimnasio cobra una inscripción de $${f}$ dólares, más $${r}$ dólares cada mes.`},
 {unit:['hours','horas'],en:(r,f)=>`A shop rents kayaks for a flat fee of $${f}$ dollars, plus $${r}$ dollars per hour.`,sp:(r,f)=>`Una tienda alquila kayaks por una cuota fija de $${f}$ dólares, más $${r}$ dólares por hora.`},
 {unit:['weeks','semanas'],en:(r,f)=>`A music school charges $${f}$ dollars to sign up, plus $${r}$ dollars each week.`,sp:(r,f)=>`Una escuela de música cobra $${f}$ dólares por inscribirse, más $${r}$ dólares cada semana.`},
]
const outings:readonly {en:(b:number,f:number,r:number)=>string;sp:(b:number,f:number,r:number)=>string}[]=[
 {en:(b,f,r)=>`Maya has $${b}$ dollars to spend at a fair. Entry costs $${f}$ dollars, and each ride costs $${r}$ dollars. What is the greatest number of rides Maya can buy?`,sp:(b,f,r)=>`Maya tiene $${b}$ dólares para gastar en una feria. La entrada cuesta $${f}$ dólares y cada juego cuesta $${r}$ dólares. ¿Cuál es el mayor número de juegos que Maya puede comprar?`},
 {en:(b,f,r)=>`A team has $${b}$ dollars for shirts. The print shop charges a setup fee of $${f}$ dollars, plus $${r}$ dollars per shirt. What is the greatest number of shirts the team can buy?`,sp:(b,f,r)=>`Un equipo tiene $${b}$ dólares para camisetas. La imprenta cobra una cuota inicial de $${f}$ dólares, más $${r}$ dólares por camiseta. ¿Cuál es el mayor número de camisetas que el equipo puede comprar?`},
]
const shows:readonly {place:Pair}[]=[{place:['play','obra de teatro']},{place:['concert','concierto']},{place:['game','partido']}]
const growing:readonly {en:(P:number,r:number)=>string;sp:(P:number,r:number)=>string;up:boolean;max:number}[]=[
 {up:true,max:30,en:(P,r)=>`A lake has $${P}$ fish. The number of fish grows by $${r}\\%$ each year. Which expression gives the number of fish after $t$ years?`,sp:(P,r)=>`Un lago tiene $${P}$ peces. El número de peces crece $${r}\\%$ cada año. ¿Qué expresión da el número de peces después de $t$ años?`},
 {up:true,max:8,en:(P,r)=>`A savings account starts with $${P}$ dollars and earns $${r}\\%$ interest, compounded each year. Which expression gives the balance, in dollars, after $t$ years?`,sp:(P,r)=>`Una cuenta de ahorros empieza con $${P}$ dólares y gana $${r}\\%$ de interés, compuesto cada año. ¿Qué expresión da el saldo, en dólares, después de $t$ años?`},
 {up:false,max:30,en:(P,r)=>`A phone is worth $${P}$ dollars. Its value drops by $${r}\\%$ each year. Which expression gives its value, in dollars, after $t$ years?`,sp:(P,r)=>`Un teléfono vale $${P}$ dólares. Su valor baja $${r}\\%$ cada año. ¿Qué expresión da su valor, en dólares, después de $t$ años?`},
 {up:false,max:30,en:(P,r)=>`A patient takes $${P}$ milligrams of a medicine. The amount in the body drops by $${r}\\%$ each hour. Which expression gives the milligrams left after $t$ hours?`,sp:(P,r)=>`Un paciente toma $${P}$ miligramos de una medicina. La cantidad en el cuerpo baja $${r}\\%$ cada hora. ¿Qué expresión da los miligramos que quedan después de $t$ horas?`},
]

export function proAlgebraQuestion(topic:number,version:number,seed:number):ProQuestion{
 const {next,pick,between,mode}=makeRandom(topic,version,seed,43)
 const q:ProQuestion={id:`pro2-${topic}-${version}-${seed}`,prompt:'',givens:[],choices:[],answer:0,solution:[],variant:'',data:{}}
 const rotate=next(4),nonzero=(m:number)=>between(1,m)*(next(2)?1:-1),m=mode(4)

 if(topic===0){
  if(m===0)for(;;){
   const a=between(2,6),b=nonzero(6),c=nonzero(7),x=nonzero(8),d=a*(x+b)-c*x
   if(c===a||c===-a||!d||a-c===1)continue
   const L=d-a*b,D=a-c
   const traps:Trap[]=[
    [ratio(d-b,D),es(`The $${a}$ multiplied only the $x$. It multiplies the $${p(b)}$ too.`,`El $${a}$ multiplicó solo la $x$. También multiplica al $${p(b)}$.`)],
    [ratio(L,a+c),es(`The $${co(c)}$ kept its sign when it moved to the other side. Do the opposite operation.`,`El $${co(c)}$ conservó su signo al pasar al otro lado. Haz la operación opuesta.`)],
    [ratio(d+a*b,D),es(`The $${a*b}$ kept its sign when it moved to the other side. Do the opposite operation.`,`El $${a*b}$ conservó su signo al pasar al otro lado. Haz la operación opuesta.`)]]
   if(!distinct(String(x),traps)||den(d-b,D)>5||den(L,a+c)>5||den(d+a*b,D)>5)continue
   q.variant='distribute-equation';q.data={a,b,c,d,x};q.formula=F.distribute
   q.prompt=es('What value of $x$ makes the equation shown true?','¿Qué valor de $x$ hace verdadera la ecuación dada?')
   q.givens=[`${a}(${lin(1,b)})=${lin(c,d)}`]
   q.hints=[es(`**Distribute** first. The $${a}$ multiplies **both** terms in the parentheses.`,`**Distribuye** primero. El $${a}$ multiplica **ambos** términos del paréntesis.`),es(`After you distribute: $${lin(a,a*b)}=${lin(c,d)}$. Now get the $x$ terms on one side.`,`Después de distribuir: $${lin(a,a*b)}=${lin(c,d)}$. Ahora pon los términos con $x$ en un lado.`)]
   q.solution=[es(`**Distribute** the $${a}$: $${lin(a,a*b)}=${lin(c,d)}$`,`**Distribuye** el $${a}$: $${lin(a,a*b)}=${lin(c,d)}$`),
    c>0?es(`Subtract $${co(c)}$ from both sides: $${lin(D,a*b)}=${d}$`,`Resta $${co(c)}$ de ambos lados: $${lin(D,a*b)}=${d}$`):es(`Add $${co(-c)}$ to both sides: $${lin(D,a*b)}=${d}$`,`Suma $${co(-c)}$ a ambos lados: $${lin(D,a*b)}=${d}$`),
    b>0?es(`Subtract $${a*b}$ from both sides: $${co(D)}=${L}$`,`Resta $${a*b}$ de ambos lados: $${co(D)}=${L}$`):es(`Add $${-a*b}$ to both sides: $${co(D)}=${L}$`,`Suma $${-a*b}$ a ambos lados: $${co(D)}=${L}$`),
    es(`Divide both sides by $${D}$: $x=${x}$`,`Divide ambos lados entre $${D}$: $x=${x}$`)]
   return finishTraps(q,String(x),traps,rotate,true)
  }
  if(m===1){
   const a=between(2,9),k=nonzero(8),b=nonzero(12),c=b-a*k,op=pick(['<','>','\\le','\\ge'] as const),flip={'<':'>','>':'<','\\le':'\\ge','\\ge':'\\le'}[op]
   q.variant='inequality-flip';q.data={a,b,c,k};q.formula=F.flip
   q.prompt=es('Which of the following is the solution of the inequality shown?','¿Cuál de las siguientes es la solución de la desigualdad dada?')
   q.givens=[`${b}-${co(a)}${op}${op.length>1?' ':''}${c}`]
   q.hints=[es(`Get the $x$ term alone first. Move the $${b}$.`,`Primero deja solo el término con $x$. Mueve el $${b}$.`),es(`You will divide by $${-a}$. What happens to the sign when you divide by a **negative**?`,`Vas a dividir entre $${-a}$. ¿Qué le pasa al signo cuando divides entre un **negativo**?`)]
   q.solution=[b>0?es(`Subtract $${b}$ from both sides: $${co(-a)}${op} ${c-b}$`,`Resta $${b}$ de ambos lados: $${co(-a)}${op} ${c-b}$`):es(`Add $${-b}$ to both sides: $${co(-a)}${op} ${c-b}$`,`Suma $${-b}$ a ambos lados: $${co(-a)}${op} ${c-b}$`),
    es(`Divide both sides by $${-a}$. Dividing by a **negative** flips the **inequality sign**: $x${flip} ${k}$`,`Divide ambos lados entre $${-a}$. Dividir entre un **negativo** voltea el **signo de desigualdad**: $x${flip} ${k}$`)]
   return finishTraps(q,`x${flip} ${k}`,[
    [`x${op} ${k}`,es(`The number is right, but the inequality sign did not flip. You divided by $${-a}$, a negative.`,`El número está bien, pero el signo de desigualdad no se volteó. Dividiste entre $${-a}$, un negativo.`)],
    [`x${flip} ${-k}`,es(`The sign flipped, but the number has the wrong sign. Check $${c-b}\\div ${p(-a)}$.`,`El signo se volteó, pero el número tiene el signo equivocado. Revisa $${c-b}\\div ${p(-a)}$.`)],
    [`x${op} ${-k}`,es(`This divides by $${a}$. The $x$ term is $${co(-a)}$, so divide by $${-a}$ and flip.`,`Esto divide entre $${a}$. El término con $x$ es $${co(-a)}$, así que divide entre $${-a}$ y voltea.`)]],rotate)
  }
  if(m===2)for(;;){
   const a=between(1,3),b=nonzero(9),c=between(2,15),s=(c-b)/a,t=(-c-b)/a
   if(!Number.isInteger(s)||!Number.isInteger(t)||!s||!t||s===-t)continue
   q.variant='absolute-value';q.data={a,b,c,s,t};q.formula=F.absolute
   q.prompt=es('What are all the solutions of the equation shown?','¿Cuáles son todas las soluciones de la ecuación dada?')
   q.givens=[`|${lin(a,b)}|=${c}`]
   q.hints=[es('**Absolute value** is distance from zero. There are **two** numbers at that distance.','**Valor absoluto** es la distancia a cero. Hay **dos** números a esa distancia.'),es(`Write two equations: $${lin(a,b)}=${c}$ and $${lin(a,b)}=${-c}$.`,`Escribe dos ecuaciones: $${lin(a,b)}=${c}$ y $${lin(a,b)}=${-c}$.`)]
   q.solution=[es(`Split it into **two** equations: $${lin(a,b)}=${c}$ or $${lin(a,b)}=${-c}$`,`Sepárala en **dos** ecuaciones: $${lin(a,b)}=${c}$ o $${lin(a,b)}=${-c}$`),es(`First equation: $${co(a)}=${c-b}$, so $x=${s}$`,`Primera ecuación: $${co(a)}=${c-b}$, así que $x=${s}$`),es(`Second equation: $${co(a)}=${-c-b}$, so $x=${t}$`,`Segunda ecuación: $${co(a)}=${-c-b}$, así que $x=${t}$`)]
   return finishTraps(q,two(s,t),[
    [String(s),es(`This is only one solution. The inside can also equal $${-c}$.`,`Esta es solo una solución. Lo de adentro también puede ser igual a $${-c}$.`)],
    [two(-s,s),es(`The first solution was copied with the opposite sign. Solve $${lin(a,b)}=${-c}$ instead.`,`Se copió la primera solución con el signo opuesto. Mejor resuelve $${lin(a,b)}=${-c}$.`)],
    [two(-s,-t),es('Both signs are backwards. Put one of these in for $x$ and check.','Ambos signos están al revés. Pon uno de estos en lugar de $x$ y revisa.')]],rotate)
  }
  for(;;){
   const a=between(1,7),b=between(2,7),k=nonzero(6),neg=next(2)===1,B=neg?-b:b,c=B*k
   if(gcd(a,b)!==1||a===b)continue
   const line=(n:number,d:number,i:number)=>{const g=ratio(n,d);return `y=${g==='1'?'':g==='-1'?'-':g}x${plus(i)}`},correct=line(-a,B,k)
   q.variant='solve-for-y';q.data={a,B,c,k};q.formula=F.slope
   q.prompt=es('Which of the following is the equation shown, solved for $y$?','¿Cuál de las siguientes es la ecuación dada, despejada para $y$?')
   q.givens=[`${co(a)}${more(B,'y')}=${c}`]
   q.hints=[es(`Get the $y$ term alone. Move the $${co(a)}$ to the other side.`,`Deja solo el término con $y$. Pasa el $${co(a)}$ al otro lado.`),es(`Now you have $${co(B,'y')}=${co(-a)}${plus(c)}$. Divide **every** term by $${B}$.`,`Ahora tienes $${co(B,'y')}=${co(-a)}${plus(c)}$. Divide **cada** término entre $${B}$.`)]
   q.solution=[es(`Subtract $${co(a)}$ from both sides: $${co(B,'y')}=${co(-a)}${plus(c)}$`,`Resta $${co(a)}$ de ambos lados: $${co(B,'y')}=${co(-a)}${plus(c)}$`),es(`Divide **every** term by $${B}$: $${correct}$`,`Divide **cada** término entre $${B}$: $${correct}$`)]
   return finishTraps(q,correct,[
    [line(a,B,k),es(`Wrong sign on the $x$ term. The $${co(a)}$ changes sign when it moves, and you divide by $${B}$.`,`Signo equivocado en el término con $x$. El $${co(a)}$ cambia de signo al pasar, y divides entre $${B}$.`)],
    [line(-a,B,c),es(`Only the $x$ term was divided by $${B}$. The $${c}$ must be divided by the same number.`,`Solo el término con $x$ se dividió entre $${B}$. El $${c}$ debe dividirse entre el mismo número.`)],
    [line(-B,a,k),es(`The slope is upside down. You divide by the number with $y$, which is $${B}$.`,`La pendiente está al revés. Divides entre el número que va con $y$, que es $${B}$.`)]],rotate)
  }
 }

 if(topic===1){
  if(m===0){
   const plan=pick(plans),f=between(4,18)*5,r=between(6,19),unit=plan.unit
   q.variant='choose-equation';q.data={f,r};q.formula=F.model
   q.prompt=es(`${plan.en(r,f)} Which equation gives the total cost, $C$ dollars, after $x$ ${unit[0]}?`,`${plan.sp(r,f)} ¿Qué ecuación da el costo total, $C$ dólares, después de $x$ ${unit[1]}?`)
   q.hints=[es('Which number do you pay **once**? Which number do you pay **again and again**?','¿Qué número pagas **una vez**? ¿Qué número pagas **una y otra vez**?'),es(`The number that repeats is multiplied by $x$. After 1, 2, 3, you pay $${r}$ dollars that many times.`,`El número que se repite se multiplica por $x$. Después de 1, 2, 3, pagas $${r}$ dólares esa cantidad de veces.`)]
   q.solution=[es(`You pay $${r}$ dollars **again and again**, so it multiplies $x$: $${r}x$`,`Pagas $${r}$ dólares **una y otra vez**, así que multiplica a $x$: $${r}x$`),es(`The $${f}$ dollars is paid **once**, so add it: $C=${r}x+${f}$`,`Los $${f}$ dólares se pagan **una vez**, así que súmalos: $C=${r}x+${f}$`)]
   return finishTraps(q,`C=${r}x+${f}`,[
    [`C=${f}x+${r}`,es(`The two numbers traded places. The $${f}$ dollars is paid only once, so it does not multiply $x$.`,`Los dos números cambiaron de lugar. Los $${f}$ dólares se pagan solo una vez, así que no multiplican a $x$.`)],
    [`C=${f+r}x`,es(`The numbers were added first. This charges the $${f}$ dollars over and over.`,`Primero se sumaron los números. Esto cobra los $${f}$ dólares una y otra vez.`)],
    [`C=${r}x-${f}`,es(`The $${f}$ dollars is a cost, so it is added. It is not a discount.`,`Los $${f}$ dólares son un costo, así que se suman. No son un descuento.`)]],rotate)
  }
  if(m===1)for(;;){
   const x=between(3,12),d=between(2,6),s=between(5,15),r=s+d,a=between(2,9)*5,b=a+d*x
   if((a+b)%d||new Set([x,d*x,(a+b)/d,d]).size<4)continue
   q.variant='same-cost';q.data={x,a,b,r,s};q.formula=F.same
   q.prompt=es(`Plan A costs $${a}$ dollars to start, plus $${r}$ dollars each month. Plan B costs $${b}$ dollars to start, plus $${s}$ dollars each month. After how many months do the two plans cost the same?`,`El plan A cuesta $${a}$ dólares al empezar, más $${r}$ dólares cada mes. El plan B cuesta $${b}$ dólares al empezar, más $${s}$ dólares cada mes. ¿Después de cuántos meses cuestan lo mismo los dos planes?`)
   q.hints=[es('Write each plan as **rate times months plus start**.','Escribe cada plan como **tasa por meses más inicio**.'),es(`Set the two costs **equal**: $${r}x+${a}=${s}x+${b}$.`,`Pon los dos costos **iguales**: $${r}x+${a}=${s}x+${b}$.`)]
   q.solution=[es(`Set the two costs **equal**: $${r}x+${a}=${s}x+${b}$`,`Pon los dos costos **iguales**: $${r}x+${a}=${s}x+${b}$`),es(`Subtract $${s}x$ from both sides: $${co(d)}+${a}=${b}$`,`Resta $${s}x$ de ambos lados: $${co(d)}+${a}=${b}$`),es(`Subtract $${a}$ from both sides: $${co(d)}=${b-a}$`,`Resta $${a}$ de ambos lados: $${co(d)}=${b-a}$`),es(`Divide by $${d}$: $x=${x}$`,`Divide entre $${d}$: $x=${x}$`)]
   return finishTraps(q,String(x),[
    [String(b-a),es(`This is how far apart the plans start. Plan A catches up $${d}$ dollars each month, so divide by $${d}$.`,`Esto es la diferencia al empezar. El plan A alcanza $${d}$ dólares cada mes, así que divide entre $${d}$.`)],
    [String((a+b)/d),es('The two starting costs were added. Subtract them to find how far apart they are.','Se sumaron los dos costos iniciales. Réstalos para hallar la diferencia.')],
    [String(d),es('This is the difference between the monthly costs. It is one step, not the number of months.','Esto es la diferencia entre los costos mensuales. Es un paso, no el número de meses.')]],rotate,true)
  }
  if(m===2){
   const even=next(2)===1,mid=between(6,40)*2+(even?0:1),S=3*mid,big=next(2)===1,word=even?['even','pares']:['odd','impares']
   const ans=big?mid+2:mid-2,other=big?mid-2:mid+2
   q.variant='consecutive';q.data={S,mid};q.formula=F.even
   q.prompt=big?es(`The sum of three consecutive ${word[0]} integers is $${S}$. What is the **greatest** of the three integers?`,`La suma de tres enteros ${word[1]} consecutivos es $${S}$. ¿Cuál es el **mayor** de los tres enteros?`):es(`The sum of three consecutive ${word[0]} integers is $${S}$. What is the **least** of the three integers?`,`La suma de tres enteros ${word[1]} consecutivos es $${S}$. ¿Cuál es el **menor** de los tres enteros?`)
   q.hints=[es(`**Consecutive** ${word[0]} integers go up by **2** each time.`,`**Los enteros ${word[1]} consecutivos** suben de **2** en 2.`),es(`Call the first one $n$. Then $n+(n+2)+(n+4)=${S}$.`,`Llama $n$ al primero. Entonces $n+(n+2)+(n+4)=${S}$.`)]
   q.solution=[es(`They go up by 2: $n+(n+2)+(n+4)=${S}$`,`Suben de 2 en 2: $n+(n+2)+(n+4)=${S}$`),es(`Combine **like terms**: $3n+6=${S}$`,`Combina **términos semejantes**: $3n+6=${S}$`),es(`Subtract 6, then divide by 3: $n=${mid-2}$`,`Resta 6 y luego divide entre 3: $n=${mid-2}$`),big?es(`The greatest is $n+4$: $${mid-2}+4=${ans}$`,`El mayor es $n+4$: $${mid-2}+4=${ans}$`):es(`The least is $n$ itself: $${ans}$`,`El menor es $n$ mismo: $${ans}$`)]
   return finishTraps(q,String(ans),[
    [String(other),big?es('This is the least of the three. The question asks for the greatest.','Este es el menor de los tres. La pregunta pide el mayor.'):es('This is the greatest of the three. The question asks for the least.','Este es el mayor de los tres. La pregunta pide el menor.')],
    [String(mid),es(`This is the middle one: $${S}\\div 3$. Go one more step.`,`Este es el del medio: $${S}\\div 3$. Da un paso más.`)],
    [String(big?mid+1:mid-1),es(`This goes up by 1 each time. Consecutive ${word[0]} integers go up by 2.`,`Esto sube de 1 en 1. Los enteros ${word[1]} consecutivos suben de 2 en 2.`)]],rotate,true)
  }
  for(;;){
   const o=pick(outings),r=between(4,12),f=between(5,20),n=between(5,14),left=between(1,r-1),b=r*n+f+left
   const free=Math.floor(b/r),added=Math.floor((b+f)/r)
   if(new Set([n,n+1,free,added]).size<4)continue
   q.variant='at-most';q.data={b,f,r,n};q.formula=F.most
   q.prompt=es(o.en(b,f,r),o.sp(b,f,r))
   q.hints=[es(`Pay the one-time cost first. How much of the $${b}$ dollars is left?`,`Paga primero el costo único. ¿Cuánto queda de los $${b}$ dólares?`),es(`Solve $${r}x+${f}\\le ${b}$. Then use only **whole** numbers.`,`Resuelve $${r}x+${f}\\le ${b}$. Luego usa solo números **enteros**.`)]
   q.solution=[es(`Write the **inequality**: $${r}x+${f}\\le ${b}$`,`Escribe la **desigualdad**: $${r}x+${f}\\le ${b}$`),es(`Subtract $${f}$ from both sides: $${r}x\\le ${b-f}$`,`Resta $${f}$ de ambos lados: $${r}x\\le ${b-f}$`),es(`Divide by $${r}$: $x$ can be at most about $${((b-f)/r).toFixed(1)}$`,`Divide entre $${r}$: $x$ puede ser como máximo cerca de $${((b-f)/r).toFixed(1)}$`),es(`There is not enough money for $${n+1}$, so **round down**: $${n}$`,`No alcanza el dinero para $${n+1}$, así que **redondea hacia abajo**: $${n}$`)]
   return finishTraps(q,String(n),[
    [String(n+1),es(`This rounds up. But $${n+1}$ would cost $${r*(n+1)+f}$ dollars, more than $${b}$.`,`Esto redondea hacia arriba. Pero $${n+1}$ costarían $${r*(n+1)+f}$ dólares, más que $${b}$.`)],
    [String(free),es(`This forgets the one-time cost of $${f}$ dollars. Subtract it first.`,`Esto olvida el costo único de $${f}$ dólares. Réstalo primero.`)],
    [String(added),es(`The one-time cost of $${f}$ dollars was added to the money. It uses up money, so subtract it.`,`El costo único de $${f}$ dólares se sumó al dinero. Gasta dinero, así que réstalo.`)]],rotate,true)
  }
 }

 if(topic===2){
  const solve2=es('For the system of equations shown, what is the value of $y$?','Para el sistema de ecuaciones dado, ¿cuál es el valor de $y$?')
  if(m===0)for(;;){
   const a=between(1,5),b=between(2,6),c=between(1,5),x=nonzero(6),y=nonzero(7),e=a*x+b*y,f=c*x-b*y,wrong=ratio(e+a*x,b)
   const traps:Trap[]=[
    [String(x),es('This is $x$. The question asks for $y$.','Esto es $x$. La pregunta pide $y$.')],
    [String(-y),es('The size is right, but the sign is wrong. Put it back in the first equation and check.','El tamaño está bien, pero el signo no. Ponlo en la primera ecuación y revisa.')],
    [wrong,es(`After putting in $x=${x}$, the $${a*x}$ moved over without changing its sign.`,`Después de poner $x=${x}$, el $${a*x}$ pasó al otro lado sin cambiar de signo.`)]]
   if(!e||!f||e+f===0||a===c||!distinct(String(y),traps)||den(e+a*x,b)>4)continue
   q.variant='eliminate';q.data={a,b,c,x,y,e,f};q.formula=F.eliminate;q.prompt=solve2
   q.givens=[cases(`${co(a)}${more(b,'y')}=${e}`,`${co(c)}${more(-b,'y')}=${f}`)]
   q.hints=[es(`Look at $${more(b,'y')}$ and $${more(-b,'y')}$. What happens if you **add the equations**?`,`Mira $${more(b,'y')}$ y $${more(-b,'y')}$. ¿Qué pasa al **sumar las ecuaciones**?`),es(`Adding gives $${co(a+c)}=${e+f}$. Find $x$, then put it back to find $y$.`,`Al sumar queda $${co(a+c)}=${e+f}$. Halla $x$ y luego ponlo de nuevo para hallar $y$.`)]
   q.solution=[es(`**Add** the equations. The $y$ terms cancel: $${co(a+c)}=${e+f}$`,`**Suma** las ecuaciones. Los términos con $y$ se cancelan: $${co(a+c)}=${e+f}$`),es(`Divide by $${a+c}$: $x=${x}$`,`Divide entre $${a+c}$: $x=${x}$`),es(`**Substitute** $x=${x}$ in the first equation: $${a*x}${more(b,'y')}=${e}$`,`**Sustituye** $x=${x}$ en la primera ecuación: $${a*x}${more(b,'y')}=${e}$`),es(`Solve: $${co(b,'y')}=${e-a*x}$, so $y=${y}$`,`Resuelve: $${co(b,'y')}=${e-a*x}$, así que $y=${y}$`)]
   return finishTraps(q,String(y),traps,rotate,true)
  }
  if(m===1)for(;;){
   const a=between(2,7),b=between(1,6),x=nonzero(8),y=nonzero(8),S=x+y,e=a*x+b*y,f=b*x+a*y
   if(a===b||!S||!e||!f||new Set([S,x,y,e+f]).size<4)continue
   q.variant='x-plus-y';q.data={a,b,x,y,e,f};q.formula={name:es('Add the equations','Sumar las ecuaciones'),tex:'(a+b)x+(a+b)y=(a+b)(x+y)'}
   q.prompt=es('For the system of equations shown, what is the value of $x+y$?','Para el sistema de ecuaciones dado, ¿cuál es el valor de $x+y$?')
   q.givens=[cases(`${co(a)}${more(b,'y')}=${e}`,`${co(b)}${more(a,'y')}=${f}`)]
   q.hints=[es('You do not need $x$ and $y$ one at a time. Try **adding** the two equations.','No necesitas $x$ y $y$ por separado. Intenta **sumar** las dos ecuaciones.'),es(`Adding gives $${co(a+b)}${more(a+b,'y')}=${e+f}$. What can you divide by?`,`Al sumar queda $${co(a+b)}${more(a+b,'y')}=${e+f}$. ¿Entre qué puedes dividir?`)]
   q.solution=[es(`**Add** the equations: $${co(a+b)}${more(a+b,'y')}=${e+f}$`,`**Suma** las ecuaciones: $${co(a+b)}${more(a+b,'y')}=${e+f}$`),es(`Divide **every** term by $${a+b}$: $x+y=${S}$`,`Divide **cada** término entre $${a+b}$: $x+y=${S}$`)]
   return finishTraps(q,String(S),[
    [String(e+f),es(`The equations were added, but not divided. This is $${a+b}(x+y)$.`,`Se sumaron las ecuaciones, pero no se dividió. Esto es $${a+b}(x+y)$.`)],
    [String(x),es('This is only $x$. The question asks for $x+y$.','Esto es solo $x$. La pregunta pide $x+y$.')],
    [String(y),es('This is only $y$. The question asks for $x+y$.','Esto es solo $y$. La pregunta pide $x+y$.')]],rotate,true)
  }
  if(m===2)for(;;){
   const a=between(2,5),b=nonzero(7),n=between(2,5),c=nonzero(9),d=nonzero(15),k=n*b,added=b+(n-1)*a
   if(d===n*c||a===Math.abs(b)||!added||new Set([k,b,-k,added]).size<4)continue
   q.variant='no-solution';q.data={a,b,n,c,d};q.formula=F.parallel
   q.prompt=es('For what value of $k$ will the system of equations shown have **no solution**?','¿Para qué valor de $k$ el sistema de ecuaciones dado queda **sin solución**?')
   q.givens=[cases(`${co(a)}${more(b,'y')}=${c}`,`${co(n*a)}+ky=${d}`)]
   q.hints=[es('**No solution** means they are **parallel lines**. They never cross.','**Sin solución** significa que son **rectas paralelas**. Nunca se cruzan.'),es(`The $x$ numbers go from $${a}$ to $${n*a}$. What was it multiplied by? Do the same to $${b}$.`,`Los números de $x$ van de $${a}$ a $${n*a}$. ¿Por cuánto se multiplicó? Haz lo mismo con $${b}$.`)]
   q.solution=[es('**No solution** means **parallel lines**: the left sides match, but the right sides do not.','**Sin solución** significa **rectas paralelas**: los lados izquierdos coinciden, pero los derechos no.'),es(`The $x$ numbers were multiplied by $${n}$: $${a}\\cdot ${n}=${n*a}$`,`Los números de $x$ se multiplicaron por $${n}$: $${a}\\cdot ${n}=${n*a}$`),es(`Do the same to the $y$ number: $k=${b}\\cdot ${n}=${k}$`,`Haz lo mismo con el número de $y$: $k=${b}\\cdot ${n}=${k}$`),es(`Check the right sides: $${c}\\cdot ${n}=${n*c}$, not $${d}$. So the lines never cross.`,`Revisa los lados derechos: $${c}\\cdot ${n}=${n*c}$, no $${d}$. Así que las rectas nunca se cruzan.`)]
   return finishTraps(q,String(k),[
    [String(b),es(`This copies the $${b}$. The $x$ number was multiplied by $${n}$, so $${b}$ must be too.`,`Esto copia el $${b}$. El número de $x$ se multiplicó por $${n}$, así que $${b}$ también.`)],
    [String(-k),es('The size is right, but the sign is wrong. Parallel lines need the same sign pattern.','El tamaño está bien, pero el signo no. Las rectas paralelas necesitan el mismo patrón de signos.')],
    [String(added),es(`This adds $${(n-1)*a}$ to $${b}$. The equations match by **multiplying**, not adding.`,`Esto suma $${(n-1)*a}$ a $${b}$. Las ecuaciones coinciden al **multiplicar**, no al sumar.`)]],rotate,true)
  }
  for(;;){
   const show=pick(shows).place,A=between(7,15),d=between(2,6),S=A-d,half=between(20,60),N=half*2,s=between(15,N-15),ad=N-s,R=A*ad+S*s
   if(S<3||new Set([s,ad,d*s,half]).size<4)continue
   q.variant='tickets';q.data={A,S,N,R,s};q.formula=F.mix
   q.prompt=es(`Adult tickets to a ${show[0]} cost $${A}$ dollars, and student tickets cost $${S}$ dollars. A total of $${N}$ tickets sold for $${R}$ dollars. How many **student** tickets were sold?`,`Los boletos de adulto para un evento (${show[1]}) cuestan $${A}$ dólares y los de estudiante cuestan $${S}$ dólares. Se vendieron $${N}$ boletos en total por $${R}$ dólares. ¿Cuántos boletos de **estudiante** se vendieron?`)
   q.hints=[es('Write **two** equations: one for the number of tickets, one for the money.','Escribe **dos** ecuaciones: una para el número de boletos y otra para el dinero.'),es(`Tickets: $a+s=${N}$. Money: $${A}a+${S}s=${R}$.`,`Boletos: $a+s=${N}$. Dinero: $${A}a+${S}s=${R}$.`)]
   q.solution=[es(`Tickets: $a+s=${N}$. Money: $${A}a+${S}s=${R}$.`,`Boletos: $a+s=${N}$. Dinero: $${A}a+${S}s=${R}$.`),es(`Multiply the ticket equation by $${A}$: $${A}a+${A}s=${A*N}$`,`Multiplica la ecuación de boletos por $${A}$: $${A}a+${A}s=${A*N}$`),es(`**Subtract** the money equation: $${co(d,'s')}=${A*N-R}$`,`**Resta** la ecuación de dinero: $${co(d,'s')}=${A*N-R}$`),es(`Divide by $${d}$: $s=${s}$`,`Divide entre $${d}$: $s=${s}$`)]
   return finishTraps(q,String(s),[
    [String(ad),es('This is the number of adult tickets. The question asks for student tickets.','Este es el número de boletos de adulto. La pregunta pide los de estudiante.')],
    [String(d*s),es(`This is $${A*N}-${R}$. One more step: divide by the price difference, $${d}$.`,`Esto es $${A*N}-${R}$. Falta un paso: divide entre la diferencia de precio, $${d}$.`)],
    [String(half),es(`This splits the $${N}$ tickets evenly. The money has to match too.`,`Esto reparte los $${N}$ boletos por igual. El dinero también tiene que coincidir.`)]],rotate,true)
  }
 }

 if(topic===3){
  if(m===0)for(;;){
   const r=nonzero(9),s=nonzero(9);if(Math.abs(r)===Math.abs(s)||r>s)continue
   const b=-(r+s),c=r*s,f=(v:number)=>`(${lin(1,-v)})`,check=(u:number,v:number)=>es(`Check the middle: $${p(u)}+${p(v)}=${u+v}$, but the two solutions must add to $${-b}$.`,`Revisa el medio: $${p(u)}+${p(v)}=${u+v}$, pero las dos soluciones deben sumar $${-b}$.`)
   q.variant='factor';q.data={r,s,b,c};q.formula=F.zero
   q.prompt=es('What are the solutions of the equation shown?','¿Cuáles son las soluciones de la ecuación dada?')
   q.givens=[`${quad(1,b,c)}=0`]
   q.hints=[es(`**Factor the left side**. Find two numbers that multiply to $${c}$ and add to $${b}$.`,`**Factoriza el lado izquierdo**. Halla dos números que multiplicados den $${c}$ y sumados den $${b}$.`),es(`The numbers are $${-r}$ and $${-s}$. Now set **each factor** equal to 0.`,`Los números son $${-r}$ y $${-s}$. Ahora iguala **cada factor** a 0.`)]
   q.solution=[es(`Find two numbers that multiply to $${c}$ and add to $${b}$: $${-r}$ and $${-s}$`,`Halla dos números que multiplicados den $${c}$ y sumados den $${b}$: $${-r}$ y $${-s}$`),es(`**Factor the left side**: $${f(r)}${f(s)}=0$`,`**Factoriza el lado izquierdo**: $${f(r)}${f(s)}=0$`),es(`Set **each factor** equal to 0: $x=${r}$ or $x=${s}$`,`Iguala **cada factor** a 0: $x=${r}$ o $x=${s}$`)]
   return finishTraps(q,two(r,s),[
    [two(-r,-s),es(`These are the numbers inside the factors. Solve $${lin(1,-r)}=0$ to get the solution $${r}$.`,`Estos son los números dentro de los factores. Resuelve $${lin(1,-r)}=0$ para obtener la solución $${r}$.`)],
    [two(-r,s),check(-r,s)],[two(r,-s),check(r,-s)]],rotate)
  }
  if(m===1)for(;;){
   // (ax − n)(x − w) = 0: the fraction n/a and the whole number w have opposite signs, and the question asks for the fraction.
   const a=between(2,5),n=nonzero(7),w=between(1,6)*(n>0?-1:1);if(gcd(a,n)!==1)continue
   const b=-a*w-n,c=n*w,ans=ratio(n,a);if(!b)continue
   const traps:Trap[]=[
    [ratio(-n,a),es(`The sign is wrong. From $${lin(a,-n)}=0$ you get $${co(a)}=${n}$.`,`El signo está mal. De $${lin(a,-n)}=0$ obtienes $${co(a)}=${n}$.`)],
    [String(n),es(`The last step is missing. From $${co(a)}=${n}$, divide by $${a}$.`,`Falta el último paso. De $${co(a)}=${n}$, divide entre $${a}$.`)],
    [ratio(a,n),es(`The fraction is upside down. From $${co(a)}=${n}$, divide by $${a}$.`,`La fracción está al revés. De $${co(a)}=${n}$, divide entre $${a}$.`)]]
   if(!distinct(ans,traps))continue
   q.variant='leading-coefficient';q.data={a,b,c,n,w};q.formula=F.zero
   q.prompt=n>0?es('What is the **positive solution** of the equation shown?','¿Cuál es la **solución positiva** de la ecuación dada?'):es('What is the **negative solution** of the equation shown?','¿Cuál es la **solución negativa** de la ecuación dada?')
   q.givens=[`${quad(a,b,c)}=0`]
   q.hints=[es(`Multiply the first and last numbers: $${a}\\cdot ${p(c)}=${a*c}$. Find two numbers that multiply to $${a*c}$ and add to $${b}$.`,`Multiplica el primer y el último número: $${a}\\cdot ${p(c)}=${a*c}$. Halla dos números que multiplicados den $${a*c}$ y sumados den $${b}$.`),es(`You get $(${lin(a,-n)})(${lin(1,-w)})=0$. Set **each factor** equal to 0.`,`Obtienes $(${lin(a,-n)})(${lin(1,-w)})=0$. Iguala **cada factor** a 0.`)]
   q.solution=[es(`Find two numbers that multiply to $${a}\\cdot ${p(c)}=${a*c}$ and add to $${b}$: $${-a*w}$ and $${-n}$`,`Halla dos números que multiplicados den $${a}\\cdot ${p(c)}=${a*c}$ y sumados den $${b}$: $${-a*w}$ y $${-n}$`),es(`**Factor the left side**: $(${lin(a,-n)})(${lin(1,-w)})=0$`,`**Factoriza el lado izquierdo**: $(${lin(a,-n)})(${lin(1,-w)})=0$`),es(`Set **each factor** equal to 0: $x=${ans}$ or $x=${w}$`,`Iguala **cada factor** a 0: $x=${ans}$ o $x=${w}$`),n>0?es(`The positive one is $${ans}$`,`La positiva es $${ans}$`):es(`The negative one is $${ans}$`,`La negativa es $${ans}$`)]
   return finishTraps(q,ans,traps,rotate,true)
  }
  if(m===2)for(;;){
   const b=nonzero(4)*2+(next(2)?1:-1),c=nonzero(6),D=b*b-4*c,E=b*b+4*c
   if(D<2||E<2||isSquare(D)||isSquare(E)||[9,25,49].some(s=>D%s===0||E%s===0)||Math.abs(b)<3)continue
   const form=(v:number,d:number)=>`\\frac{${v}\\pm\\sqrt{${d}}}{2}`
   q.variant='quadratic-formula';q.data={b,c,D};q.formula=F.quadratic
   q.prompt=es('What are the solutions of the equation shown?','¿Cuáles son las soluciones de la ecuación dada?')
   q.givens=[`${quad(1,b,c)}=0`]
   q.hints=[es(`It does not factor with whole numbers. Use the **quadratic formula** with $a=1$, $b=${b}$, $c=${c}$.`,`No se factoriza con números enteros. Usa la **fórmula cuadrática** con $a=1$, $b=${b}$, $c=${c}$.`),es(`Find the number under the root first: $${p(b)}^2-4(1)(${c})$.`,`Primero halla el número dentro de la raíz: $${p(b)}^2-4(1)(${c})$.`)]
   q.solution=[es(`Name the numbers: $a=1$, $b=${b}$, $c=${c}$`,`Nombra los números: $a=1$, $b=${b}$, $c=${c}$`),es(`Under the root (the **discriminant**): $${p(b)}^2-4(1)(${c})=${D}$`,`Dentro de la raíz (el **discriminante**): $${p(b)}^2-4(1)(${c})=${D}$`),es(`Put it in the **quadratic formula**: $x=${form(-b,D)}$`,`Ponlo en la **fórmula cuadrática**: $x=${form(-b,D)}$`)]
   return finishTraps(q,form(-b,D),[
    [form(b,D),es(`The formula starts with $-b$. Here $b=${b}$, so it starts with $${-b}$.`,`La fórmula empieza con $-b$. Aquí $b=${b}$, así que empieza con $${-b}$.`)],
    [form(-b,E),es(`The sign under the root is wrong: $${b*b}-4(${c})=${D}$.`,`El signo dentro de la raíz está mal: $${b*b}-4(${c})=${D}$.`)],
    [`${-b}\\pm\\sqrt{${D}}`,es('The top is right, but the $2a$ on the bottom was left out.','Lo de arriba está bien, pero faltó el $2a$ de abajo.')]],rotate)
  }
  const h=between(3,9)*(next(2)?1:-1),b=2*h,K=h*h
  q.variant='one-solution';q.data={b,K};q.formula=F.disc
  q.prompt=es('For what value of $k$ does the equation shown have exactly **one real solution**?','¿Para qué valor de $k$ la ecuación dada tiene exactamente **una solución real**?')
  q.givens=[`x^2${more(b)}+k=0`]
  q.hints=[es('**One solution** means the **discriminant** is 0.','**Una solución** significa que el **discriminante** es 0.'),es(`Solve $${p(b)}^2-4(1)(k)=0$.`,`Resuelve $${p(b)}^2-4(1)(k)=0$.`)]
  q.solution=[es(`**One solution** means the **discriminant** is 0: $${p(b)}^2-4(1)(k)=0$`,`**Una solución** significa que el **discriminante** es 0: $${p(b)}^2-4(1)(k)=0$`),es(`Work out the square: $${b*b}-4k=0$`,`Calcula el cuadrado: $${b*b}-4k=0$`),es(`Solve for $k$: $k=${b*b}\\div 4=${K}$`,`Despeja $k$: $k=${b*b}\\div 4=${K}$`),es(`This checks: $(${lin(1,h)})^2=${quad(1,b,K)}$`,`Esto lo confirma: $(${lin(1,h)})^2=${quad(1,b,K)}$`)]
  return finishTraps(q,String(K),[
   [String(Math.abs(h)),es(`This is half of the middle number. **Square** it to get $k$.`,`Esto es la mitad del número del medio. Elévalo **al cuadrado** para obtener $k$.`)],
   [String(b*b),es(`This is $${p(b)}^2$. It still needs to be divided by 4.`,`Esto es $${p(b)}^2$. Todavía hay que dividirlo entre 4.`)],
   [String(-K),es(`The sign is wrong. Moving $4k$ to the other side makes it positive: $4k=${b*b}$.`,`El signo está mal. Al pasar $4k$ al otro lado queda positivo: $4k=${b*b}$.`)]],rotate,true)
 }

 if(m===0)for(;;){
  const a=between(2,5),c=nonzero(6),t=between(2,7),x=between(-4,12),b=t*t-a*x,d=t+c
  const traps:Trap[]=[
   [ratio(t-b,a),es(`The root was dropped, but $${t}$ was never **squared**.`,`Se quitó la raíz, pero $${t}$ nunca se elevó **al cuadrado**.`)],
   [ratio(d*d-c*c-b,a),es(`Each number was squared before the root was alone. Move the $${p(c)}$ first.`,`Se elevó cada número al cuadrado antes de dejar sola la raíz. Mueve primero el $${p(c)}$.`)],
   [ratio(t*t+b,a),es(`The $${p(b)}$ moved to the other side without changing its sign.`,`El $${p(b)}$ pasó al otro lado sin cambiar de signo.`)]]
  if(!b||!d||!x||Math.abs(b)>30||!distinct(String(x),traps))continue
  q.variant='radical';q.data={a,b,c,d,x};q.formula=F.radical
  q.prompt=es('What value of $x$ makes the equation shown true?','¿Qué valor de $x$ hace verdadera la ecuación dada?')
  q.givens=[`\\sqrt{${lin(a,b)}}${plus(c)}=${d}`]
  q.hints=[es('Get the **square root** alone on one side first.','Primero deja sola la **raíz cuadrada** en un lado.'),es(`You get $\\sqrt{${lin(a,b)}}=${t}$. Now **square both sides**.`,`Obtienes $\\sqrt{${lin(a,b)}}=${t}$. Ahora **eleva al cuadrado ambos lados**.`)]
  q.solution=[c>0?es(`Subtract $${c}$ from both sides: $\\sqrt{${lin(a,b)}}=${t}$`,`Resta $${c}$ de ambos lados: $\\sqrt{${lin(a,b)}}=${t}$`):es(`Add $${-c}$ to both sides: $\\sqrt{${lin(a,b)}}=${t}$`,`Suma $${-c}$ a ambos lados: $\\sqrt{${lin(a,b)}}=${t}$`),es(`**Square both sides**: $${lin(a,b)}=${t*t}$`,`**Eleva al cuadrado ambos lados**: $${lin(a,b)}=${t*t}$`),es(`Solve: $${co(a)}=${t*t-b}$, so $x=${x}$`,`Resuelve: $${co(a)}=${t*t-b}$, así que $x=${x}$`)]
  return finishTraps(q,String(x),traps,rotate,true)
 }
 if(m===1)for(;;){
  // √(x+b) = x − c. The squared equation gives r (works) and w = c + 1 − t (the root would be negative, so it fails).
  const t=between(2,6),c=between(-5,5),r=c+t,b=t*t-r,w=c+1-t
  if(!b||!c||!r||!w)continue
  const only=(v:number)=>es(`$${v}$ only`,`$${v}$ solamente`),both=r<w?`$${r}$ and $${w}$`:`$${w}$ and $${r}$`,B=-(2*c+1),C=c*c-b
  if(!B||!C)continue
  q.variant='extraneous';q.textChoices=true;q.data={b,c,r,w};q.formula=F.radical
  q.prompt=es('What are all the real solutions of the equation shown?','¿Cuáles son todas las soluciones reales de la ecuación dada?')
  q.givens=[`\\sqrt{${lin(1,b)}}=${lin(1,-c)}`]
  q.hints=[es('**Square both sides**. Then **test each answer** in the original equation.','**Eleva al cuadrado ambos lados**. Luego **prueba cada respuesta** en la ecuación original.'),es(`Squaring gives $${r}$ and $${w}$. But square roots are never negative. Try both.`,`Al elevar al cuadrado salen $${r}$ y $${w}$. Pero las raíces cuadradas nunca son negativas. Prueba ambos.`)]
  q.solution=[es(`**Square both sides**: $${lin(1,b)}=(${lin(1,-c)})^2$`,`**Eleva al cuadrado ambos lados**: $${lin(1,b)}=(${lin(1,-c)})^2$`),es(`Move everything to one side and **factor the left side**: $${quad(1,B,C)}=0$, so $(${lin(1,-r)})(${lin(1,-w)})=0$`,`Pasa todo a un lado y **factoriza el lado izquierdo**: $${quad(1,B,C)}=0$, así que $(${lin(1,-r)})(${lin(1,-w)})=0$`),
   es(`Test $${r}$: $\\sqrt{${t*t}}=${t}$ and $${r}${plus(-c)}=${t}$. It works.`,`Prueba $${r}$: $\\sqrt{${t*t}}=${t}$ y $${r}${plus(-c)}=${t}$. Funciona.`),
   es(`Test $${w}$: $\\sqrt{${(t-1)**2}}=${t-1}$, but $${w}${plus(-c)}=${1-t}$. This one **fails**.`,`Prueba $${w}$: $\\sqrt{${(t-1)**2}}=${t-1}$, pero $${w}${plus(-c)}=${1-t}$. Este **falla**.`)]
  return finishTraps(q,only(r),[
   [es(both,both.replace('and','y')),es(`Both numbers come from squaring, but $${w}$ fails in the original equation. It is an **extraneous solution**.`,`Ambos números salen de elevar al cuadrado, pero $${w}$ falla en la ecuación original. Es una **solución extraña**.`)],
   [only(w),es(`This one fails: the root is $${t-1}$, but the right side is $${1-t}$.`,`Este falla: la raíz es $${t-1}$, pero el lado derecho es $${1-t}$.`)],
   [es('No real solutions','Sin soluciones reales'),es(`Only one number fails. Put $${r}$ in the original equation: both sides are $${t}$.`,`Solo un número falla. Pon $${r}$ en la ecuación original: ambos lados son $${t}$.`)]],rotate)
 }
 if(m===2)for(;;){
  const [base,big,k]=pick([[2,4,2],[2,8,3],[2,16,4],[3,9,2],[3,27,3],[5,25,2],[5,125,3]] as const),a=between(1,4),n=between(2,5),h=nonzero(7),x=(k*n-h)/a
  const traps:Trap[]=[
   [ratio(n-h,a),es(`The exponents were set equal too soon. First change $${big}$ to $${base}^{${k}}$.`,`Se igualaron los exponentes demasiado pronto. Primero cambia $${big}$ a $${base}^{${k}}$.`)],
   [ratio(k*n+h,a),es(`The $${p(h)}$ moved to the other side without changing its sign.`,`El $${p(h)}$ pasó al otro lado sin cambiar de signo.`)],
   [ratio(k+n-h,a),es(`The exponents $${k}$ and $${n}$ were added. A power of a power **multiplies**.`,`Se sumaron los exponentes $${k}$ y $${n}$. Una potencia de una potencia **multiplica**.`)]]
  if(!Number.isInteger(x)||!x||!distinct(String(x),traps))continue
  q.variant='same-base';q.data={base,big,k,a,h,n,x};q.formula=F.power
  q.prompt=es('What value of $x$ makes the equation shown true?','¿Qué valor de $x$ hace verdadera la ecuación dada?')
  q.givens=[`${base}^{${lin(a,h)}}=${big}^{${n}}`]
  q.hints=[es('Write both sides with the **same base**.','Escribe ambos lados con la **misma base**.'),es(`$${big}=${base}^{${k}}$. So the right side is $(${base}^{${k}})^{${n}}$.`,`$${big}=${base}^{${k}}$. Así que el lado derecho es $(${base}^{${k}})^{${n}}$.`)]
  q.solution=[es(`Use the **same base**: $${big}=${base}^{${k}}$`,`Usa la **misma base**: $${big}=${base}^{${k}}$`),es(`**Multiply** the exponents: $(${base}^{${k}})^{${n}}=${base}^{${k*n}}$`,`**Multiplica** los exponentes: $(${base}^{${k}})^{${n}}=${base}^{${k*n}}$`),es(`Set the exponents equal: $${lin(a,h)}=${k*n}$`,`Iguala los exponentes: $${lin(a,h)}=${k*n}$`),es(`Solve: $x=${x}$`,`Resuelve: $x=${x}$`)]
  return finishTraps(q,String(x),traps,rotate,true)
 }
 const g=pick(growing),P=between(4,19)*50,r=between(2,g.max),s=g.up?1:-1,f=(100+s*r)/100,grow=(v:number)=>`${P}(${v})^t`
 q.variant='percent-change';q.data={P,r,up:g.up};q.formula=F.growth
 q.prompt=es(g.en(P,r),g.sp(P,r))
 q.hints=[es(`Write $${r}\\%$ as a decimal: $${r/100}$.`,`Escribe $${r}\\%$ como decimal: $${r/100}$.`),g.up?es(`Each time you keep all of it (1) and **gain** $${r/100}$. What do you multiply by?`,`Cada vez conservas todo (1) y **ganas** $${r/100}$. ¿Por cuánto multiplicas?`):es(`Each time you start with all of it (1) and **lose** $${r/100}$. What do you multiply by?`,`Cada vez empiezas con todo (1) y **pierdes** $${r/100}$. ¿Por cuánto multiplicas?`)]
 q.solution=[es(`Write the percent as a decimal: $${r}\\%=${r/100}$`,`Escribe el porcentaje como decimal: $${r}\\%=${r/100}$`),g.up?es(`The amount **grows**, so add to 1: $1+${r/100}=${f}$`,`La cantidad **crece**, así que suma a 1: $1+${r/100}=${f}$`):es(`The amount **drops**, so subtract from 1: $1-${r/100}=${f}$`,`La cantidad **baja**, así que resta de 1: $1-${r/100}=${f}$`),es(`Start with $${P}$ and multiply by $${f}$ each time: $${grow(f)}$`,`Empieza con $${P}$ y multiplica por $${f}$ cada vez: $${grow(f)}$`)]
 return finishTraps(q,grow(f),[
  [grow((100-s*r)/100),g.up?es('This one shrinks. Growth means you multiply by more than 1.','Esta se hace más pequeña. Crecer significa multiplicar por más de 1.'):es('This one grows. A drop means you multiply by less than 1.','Esta crece. Bajar significa multiplicar por menos de 1.')],
  [grow(r/100),es(`This keeps only $${r}\\%$ each time. Start from 1, which is all of it.`,`Esto conserva solo el $${r}\\%$ cada vez. Empieza desde 1, que es todo.`)],
  [`${P}${g.up?'+':'-'}${r/100}t`,es(`This changes by only $${r/100}$ each time. A percent change **multiplies**, so $t$ is an exponent.`,`Esto cambia solo $${r/100}$ cada vez. Un cambio de porcentaje **multiplica**, así que $t$ es un exponente.`)]],rotate)
}

/** Desmos lines built from the question's own numbers (null when Desmos is not the quick way). */
export function proAlgebraDesmos(q:ProQuestion):{before:string;type:string[];after:string}|null{
 const g=q.givens[0]??'',d=q.data as Record<string,number>
 const sides=()=>g.split('=').map(s=>`y=${s}`)
 const both=es('Graph each side of the equation.','Grafica cada lado de la ecuación.'),lines=()=>g.replace('\\begin{cases}','').replace('\\end{cases}','').split('\\\\')
 const system=es('Type both equations.','Escribe las dos ecuaciones.')
 switch(q.variant){
  case 'distribute-equation':case 'radical':case 'same-base':case 'extraneous':return {before:both,type:sides(),after:es('Tap where the graphs cross. The first number of that point is the answer.','Toca donde se cruzan las gráficas. El primer número de ese punto es la respuesta.')}
  case 'absolute-value':return {before:both,type:[`y=\\left|${lin(d.a,d.b)}\\right|`,`y=${d.c}`],after:es('Tap both places where the graphs cross. The first numbers of those points are the answers.','Toca los dos lugares donde se cruzan las gráficas. Los primeros números de esos puntos son las respuestas.')}
  case 'inequality-flip':return {before:es('Type the inequality from your problem.','Escribe la desigualdad de tu problema.'),type:[g],after:es('Look at the shaded side. It shows every x that works.','Mira el lado sombreado. Muestra cada x que funciona.')}
  case 'solve-for-y':return {before:es('Type the equation from your problem.','Escribe la ecuación de tu problema.'),type:[g],after:es('Then type each choice. The one on the same line is the answer.','Luego escribe cada opción. La que cae en la misma recta es la respuesta.')}
  case 'same-cost':return {before:es('Graph the cost of each plan.','Grafica el costo de cada plan.'),type:[`y=${d.r}x+${d.a}`,`y=${d.s}x+${d.b}`],after:es('Zoom out and tap where the lines cross. The first number is the months.','Aleja la vista y toca donde se cruzan las rectas. El primer número son los meses.')}
  case 'eliminate':return {before:system,type:lines(),after:es('Tap where the lines cross. The second number of that point is y.','Toca donde se cruzan las rectas. El segundo número de ese punto es y.')}
  case 'x-plus-y':return {before:system,type:lines(),after:es('Tap where the lines cross. Add the two numbers of that point.','Toca donde se cruzan las rectas. Suma los dos números de ese punto.')}
  case 'no-solution':return {before:es('Type both equations. Then add the slider for k.','Escribe las dos ecuaciones. Luego agrega el control para k.'),type:lines(),after:es('Try each choice for k. The answer makes the lines parallel.','Prueba cada opción para k. La respuesta hace paralelas las rectas.')}
  case 'tickets':return {before:es('Use x for adult tickets and y for student tickets.','Usa x para los boletos de adulto y y para los de estudiante.'),type:[`x+y=${d.N}`,`${d.A}x+${d.S}y=${d.R}`],after:es('Zoom out and tap where the lines cross. The second number is the student tickets.','Aleja la vista y toca donde se cruzan las rectas. El segundo número son los boletos de estudiante.')}
  case 'factor':return {before:es('Graph the left side of the equation.','Grafica el lado izquierdo de la ecuación.'),type:[`y=${g.replace('=0','')}`],after:es('Tap where the graph crosses the x-axis. Those x values are the solutions.','Toca donde la gráfica cruza el eje x. Esos valores de x son las soluciones.')}
  case 'leading-coefficient':return {before:es('Graph the left side of the equation.','Grafica el lado izquierdo de la ecuación.'),type:[`y=${g.replace('=0','')}`],after:es('Tap where it crosses the x-axis on the side you need. Then match the decimal to a choice.','Toca donde cruza el eje x en el lado que necesitas. Luego busca la opción con ese decimal.')}
  case 'quadratic-formula':return {before:es('Graph the left side of the equation.','Grafica el lado izquierdo de la ecuación.'),type:[`y=${g.replace('=0','')}`],after:es('Tap where it crosses the x-axis. Then type each choice with + and see which decimal matches.','Toca donde cruza el eje x. Luego escribe cada opción con + y mira qué decimal coincide.')}
  case 'one-solution':return {before:es('Type this and add the slider for k.','Escribe esto y agrega el control para k.'),type:[`y=${g.replace('=0','')}`],after:es('Try each choice for k. The answer makes the graph touch the x-axis exactly once.','Prueba cada opción para k. La respuesta hace que la gráfica toque el eje x exactamente una vez.')}
  default:return null
 }
}

esRows(`ACT Pro Lab · Algebra	Laboratorio ACT Pro · Álgebra
ACT PRO · MODULE 2 OF 6	ACT PRO · MÓDULO 2 DE 6
ALGEBRA	ÁLGEBRA
Module 2 champion! All five gold stars.	¡Campeón del módulo 2! Las cinco estrellas doradas.
Solve equations, inequalities, systems and quadratics, and turn words into equations.	Resuelve ecuaciones, desigualdades, sistemas y cuadráticas, y convierte palabras en ecuaciones.
Equations and inequalities	Ecuaciones y desigualdades
Word problems	Problemas verbales
Systems of equations	Sistemas de ecuaciones
Quadratic equations	Ecuaciones cuadráticas
Radicals and exponents	Radicales y exponentes
ACT Algebra: linear equations, inequalities, absolute value, word problems, systems, quadratics, radical equations and exponential equations.	Álgebra del ACT: ecuaciones lineales, desigualdades, valor absoluto, problemas verbales, sistemas, cuadráticas, ecuaciones con radicales y ecuaciones exponenciales.
Gold stars out of 5. Three blue stars in a row on a skill become its gold star. A miss resets only that skill’s run. With a hint, a correct answer keeps the run but adds no star.	Estrellas doradas de 5. Tres estrellas azules seguidas en una habilidad se convierten en su estrella dorada. Un error reinicia solo la racha de esa habilidad. Con una pista, una respuesta correcta conserva la racha pero no agrega estrella.
Two hints, the formula to know, what went wrong on each wrong choice, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.	Dos pistas, la fórmula que debes saber, qué salió mal en cada opción incorrecta, papel de borrador, Desmos real, tiempo de Hoop Shot y reanudación local por siete días.`)
