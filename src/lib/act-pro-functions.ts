// ACT Pro Lab · Module 3: Functions (teacher plan, December 29, 2026). Original questions, five skills that follow ACT's
// Functions category: definition, notation, representation and application of linear, radical, piecewise, polynomial
// and logarithmic functions, translating graphs, and features of graphs. Same rules as Modules 1 and 2.
import {es,esRows} from './generated-spanish.ts'
import {finishTraps,distinct,ratio,p,plus,co,lin,quad,two,type ProQuestion,type Trap} from './act-pro-kit.ts'
import {makeRandom} from './preact-rounds.ts'

/** curve: y = a·shape(x − h) + k. path: straight pieces with a filled or open circle at each end. */
export type FunctionFigure={kind:'curve';shape:'parabola'|'abs';a:1|-1;h:number;k:number}|{kind:'path';points:[number,number][];closed:[boolean,boolean]}
type FQ=ProQuestion<FunctionFigure>

export const proFunctionsTitle='ACT Pro Lab · Functions'
export const proFunctionsEyebrow='ACT PRO · MODULE 3 OF 6'
export const proFunctionsSkill='Read function notation, find domain and range, move graphs, and use logarithms and sequences.'
export const proFunctionsSkills=['Function notation','Domain and range','Moving graphs','Features of functions','Logarithms and sequences']
export const proFunctionsChampion='Module 3 champion! All five gold stars.'
export const proFunctionsInfo=[
 {label:'Skills',value:'ACT Functions: notation, composition, domain and range, shifting graphs, piecewise functions, average rate of change, maximum height, logarithms and sequences.'},
 {label:'Scoring',value:'Gold stars out of 5. Three blue stars in a row on a skill become its gold star. A miss resets only that skill’s run. With a hint, a correct answer keeps the run but adds no star.'},
 {label:'Special Features',value:'Two hints, the formula to know, what went wrong on each wrong choice, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.'},
] as const

const F={
 notation:{name:es('Function notation','Notación de funciones'),tex:'f(\\text{input})=\\text{output}'},
 compose:{name:es('Composition: inside first','Composición: primero lo de adentro'),tex:'f(g(x))=f\\big(\\,g(x)\\,\\big)'},
 root:{name:es('Domain of a square root','Dominio de una raíz cuadrada'),tex:'\\sqrt{A}\\ \\Rightarrow\\ A\\ge0'},
 fraction:{name:es('Domain of a fraction','Dominio de una fracción'),tex:'\\frac{A}{B}\\ \\Rightarrow\\ B\\ne0'},
 vertex:{name:es('Vertex form','Forma de vértice'),tex:'y=a(x-h)^2+k\\quad\\text{vertex }(h,k)'},
 reading:{name:es('Domain and range on a graph','Dominio y rango en una gráfica'),tex:'\\text{domain}=x\\qquad\\text{range}=y'},
 shift:{name:es('Shifting a graph','Mover una gráfica'),tex:'y=f(x-h)+k\\quad\\text{right }h,\\ \\text{up }k'},
 stretch:{name:es('Moving a point','Mover un punto'),tex:'a\\,f(x-h):\\ \\ (p,q)\\to(p+h,\\,aq)'},
 piece:{name:es('Piecewise function','Función por partes'),tex:'\\text{Pick the rule where }x\\text{ fits.}'},
 rate:{name:es('Average rate of change','Tasa de cambio promedio'),tex:'\\frac{f(b)-f(a)}{b-a}'},
 above:{name:es('Above and below the axis','Arriba y abajo del eje'),tex:'f(x)>0\\text{: above}\\qquad f(x)<0\\text{: below}'},
 peak:{name:es('Where a parabola turns','Dónde da vuelta una parábola'),tex:'x=-\\frac{b}{2a}'},
 log:{name:es('Logarithm to exponent','De logaritmo a exponente'),tex:'\\log_b A=n\\ \\Leftrightarrow\\ b^n=A'},
 logRules:{name:es('Logarithm rules','Reglas de los logaritmos'),tex:'\\log_b(x^py)=p\\log_b x+\\log_b y'},
 logQuotient:{name:es('Logarithm rules','Reglas de los logaritmos'),tex:'\\log_b\\!\\left(\\tfrac{x^p}{y}\\right)=p\\log_b x-\\log_b y'},
 arithmetic:{name:es('Arithmetic sequence','Sucesión aritmética'),tex:'a_n=a_1+(n-1)d'},
 geometric:{name:es('Geometric sequence','Sucesión geométrica'),tex:'a_n=a_1\\cdot r^{\\,n-1}'},
}

type Pair=readonly [en:string,sp:string]
const parents=[{f:'x^2',g:(h:number)=>`(x${plus(h)})^2`},{f:'|x|',g:(h:number)=>`|x${plus(h)}|`},{f:'\\sqrt{x}',g:(h:number)=>`\\sqrt{x${plus(h)}}`}] as const
const flights:readonly Pair[]=[
 ['A ball is thrown into the air. The function shown gives its height, in feet, after $t$ seconds. After how many seconds is the ball at its highest point?','Se lanza una pelota al aire. La función dada da su altura, en pies, después de $t$ segundos. ¿Después de cuántos segundos está la pelota en su punto más alto?'],
 ['A toy rocket is launched. The function shown gives its height, in feet, after $t$ seconds. After how many seconds does the rocket reach its maximum height?','Se lanza un cohete de juguete. La función dada da su altura, en pies, después de $t$ segundos. ¿Después de cuántos segundos llega el cohete a su altura máxima?'],
]
/** y for the printed curve or path (used by the drawing and the test). */
export const curveY=(f:Extract<FunctionFigure,{kind:'curve'}>,x:number)=>f.a*(f.shape==='abs'?Math.abs(x-f.h):(x-f.h)**2)+f.k

export function proFunctionsQuestion(topic:number,version:number,seed:number):FQ{
 const {next,pick,between,mode}=makeRandom(topic,version,seed,47)
 const q:FQ={id:`pro3-${topic}-${version}-${seed}`,prompt:'',givens:[],choices:[],answer:0,solution:[],variant:'',data:{}}
 const rotate=next(4),nonzero=(m:number)=>between(1,m)*(next(2)?1:-1),m=mode(4)

 if(topic===0){
  if(m===0)for(;;){
   const a=between(2,4)*(next(4)?1:-1),b=nonzero(6),c=nonzero(9),k=-between(2,5),v=a*k*k+b*k+c,f=(x:string)=>`${a}(${x})^2${plus(b)}(${x})${plus(c)}`
   const traps:Trap[]=[
    [String(-a*k*k+b*k+c),es(`$(${k})^2$ is positive: $${k*k}$. A negative times a negative is positive.`,`$(${k})^2$ es positivo: $${k*k}$. Negativo por negativo es positivo.`)],
    [String(a*k*k-b*k+c),es(`Check the middle term: $${b}(${k})=${b*k}$.`,`Revisa el término del medio: $${b}(${k})=${b*k}$.`)],
    [String(a*a*k*k+b*k+c),es(`The $${a}$ got squared too. Only the $x$ is squared.`,`El $${a}$ también se elevó al cuadrado. Solo la $x$ se eleva al cuadrado.`)]]
   if(Math.abs(b)===1||!distinct(String(v),traps))continue
   q.variant='evaluate';q.data={a,b,c,k};q.formula=F.notation
   q.prompt=es(`For the function shown, what is the value of $f(${k})$?`,`Para la función dada, ¿cuál es el valor de $f(${k})$?`)
   q.givens=[`f(x)=${quad(a,b,c)}`]
   q.hints=[es(`$f(${k})$ means: put $${k}$ in for **every** $x$.`,`$f(${k})$ significa: pon $${k}$ en lugar de **cada** $x$.`),es(`Use parentheses: $${f(String(k))}$. Do the square first.`,`Usa paréntesis: $${f(String(k))}$. Haz primero el cuadrado.`)]
   q.solution=[es(`**Substitute** $${k}$ for every $x$: $${f(String(k))}$`,`**Sustituye** $${k}$ en cada $x$: $${f(String(k))}$`),es(`Square first: $(${k})^2=${k*k}$`,`Primero el cuadrado: $(${k})^2=${k*k}$`),es(`Multiply: $${a*k*k}${plus(b*k)}${plus(c)}$`,`Multiplica: $${a*k*k}${plus(b*k)}${plus(c)}$`),es(`Add: $f(${k})=${v}$`,`Suma: $f(${k})=${v}$`)]
   return finishTraps(q,String(v),traps,rotate,true)
  }
  if(m===1)for(;;){
   const a=between(2,5),b=nonzero(7),c=nonzero(6),k=nonzero(4),gk=k*k+c,fk=a*k+b,v=a*gk+b
   const traps:Trap[]=[
    [String(fk*fk+c),es(`This does $f$ first. In $f(g(${k}))$, the inside function is $g$, so $g$ goes first.`,`Esto hace primero $f$. En $f(g(${k}))$, la función de adentro es $g$, así que $g$ va primero.`)],
    [String(gk),es(`This is only $g(${k})$. Now put it into $f$.`,`Esto es solo $g(${k})$. Ahora ponlo en $f$.`)],
    [String(fk*gk),es(`This multiplies $f(${k})$ and $g(${k})$. The parentheses mean "put inside", not "times".`,`Esto multiplica $f(${k})$ y $g(${k})$. Los paréntesis significan "poner adentro", no "por".`)]]
   if(!gk||!distinct(String(v),traps))continue
   q.variant='composition-value';q.data={a,b,c,k};q.formula=F.compose
   q.prompt=es(`For the functions shown, what is the value of $f(g(${k}))$?`,`Para las funciones dadas, ¿cuál es el valor de $f(g(${k}))$?`)
   q.givens=[`f(x)=${lin(a,b)}`,`g(x)=x^2${plus(c)}`]
   q.hints=[es(`Start with the **inside function**. Find $g(${k})$ first.`,`Empieza por la **función de adentro**. Primero halla $g(${k})$.`),es(`$g(${k})=${gk}$. Now find $f(${gk})$.`,`$g(${k})=${gk}$. Ahora halla $f(${gk})$.`)]
   q.solution=[es(`Do the **inside function** first: $g(${k})=${p(k)}^2${plus(c)}=${gk}$`,`Haz primero la **función de adentro**: $g(${k})=${p(k)}^2${plus(c)}=${gk}$`),es(`Put $${gk}$ into $f$: $f(${gk})=${a}(${gk})${plus(b)}$`,`Pon $${gk}$ en $f$: $f(${gk})=${a}(${gk})${plus(b)}$`),es(`Simplify: $${a*gk}${plus(b)}=${v}$`,`Simplifica: $${a*gk}${plus(b)}=${v}$`)]
   return finishTraps(q,String(v),traps,rotate,true)
  }
  if(m===2)for(;;){
   const a=between(2,6),b=nonzero(7),c=between(2,6),d=nonzero(7),right=lin(a*c,a*d+b)
   const traps:Trap[]=[
    [lin(a*c,c*b+d),es('This is $g(f(x))$. Put $g(x)$ inside $f$, not the other way.','Esto es $g(f(x))$. Pon $g(x)$ dentro de $f$, no al revés.')],
    [lin(a*c,d+b),es(`The $${a}$ multiplied only the $${co(c)}$. It multiplies the $${d}$ too.`,`El $${a}$ multiplicó solo el $${co(c)}$. También multiplica al $${d}$.`)],
    [lin(a+c,b+d),es('This adds the two functions. Put one inside the other.','Esto suma las dos funciones. Pon una dentro de la otra.')]]
   if(a===c||!distinct(right,traps))continue
   q.variant='composition-rule';q.data={a,b,c,d};q.formula=F.compose
   q.prompt=es('For the functions shown, which expression is equal to $f(g(x))$?','Para las funciones dadas, ¿qué expresión es igual a $f(g(x))$?')
   q.givens=[`f(x)=${lin(a,b)}`,`g(x)=${lin(c,d)}`]
   q.hints=[es(`In $f$, take out the $x$. Put the **whole rule** $g(x)$ in its place.`,`En $f$, quita la $x$. Pon **toda la regla** $g(x)$ en su lugar.`),es(`You get $${a}(${lin(c,d)})${plus(b)}$. Now distribute the $${a}$.`,`Obtienes $${a}(${lin(c,d)})${plus(b)}$. Ahora distribuye el $${a}$.`)]
   q.solution=[es(`Put $g(x)$ in for the $x$ in $f$: $${a}(${lin(c,d)})${plus(b)}$`,`Pon $g(x)$ en lugar de la $x$ en $f$: $${a}(${lin(c,d)})${plus(b)}$`),es(`**Distribute** the $${a}$: $${lin(a*c,a*d)}${plus(b)}$`,`**Distribuye** el $${a}$: $${lin(a*c,a*d)}${plus(b)}$`),es(`Combine **like terms**: $${right}$`,`Combina **términos semejantes**: $${right}$`)]
   return finishTraps(q,right,traps,rotate)
  }
  for(;;){
   const a=between(2,6),b=nonzero(9),k=nonzero(8),v=a*k+b
   const traps:Trap[]=[
    [String(a*v+b),es(`This finds $f(${v})$. But $${v}$ is the **output**, not the input.`,`Esto halla $f(${v})$. Pero $${v}$ es la **salida**, no la entrada.`)],
    [String(v-b),es(`One more step: divide by $${a}$.`,`Falta un paso: divide entre $${a}$.`)],
    [ratio(v+b,a),es(`The $${b}$ kept its sign when it moved to the other side.`,`El $${b}$ conservó su signo al pasar al otro lado.`)]]
   if(!v||!distinct(String(k),traps))continue
   q.variant='find-input';q.data={a,b,k,v};q.formula=F.notation
   q.prompt=es(`For the function shown, $f(k)=${v}$. What is the value of $k$?`,`Para la función dada, $f(k)=${v}$. ¿Cuál es el valor de $k$?`)
   q.givens=[`f(x)=${lin(a,b)}`]
   q.hints=[es(`$${v}$ is the **output**. You are looking for the input.`,`$${v}$ es la **salida**. Buscas la entrada.`),es(`Solve $${lin(a,b,'k')}=${v}$.`,`Resuelve $${lin(a,b,'k')}=${v}$.`)]
   q.solution=[es(`Set the **rule equal to the output**: $${lin(a,b,'k')}=${v}$`,`Pon la **regla igual a la salida**: $${lin(a,b,'k')}=${v}$`),b>0?es(`Subtract $${b}$ from both sides: $${co(a,'k')}=${v-b}$`,`Resta $${b}$ de ambos lados: $${co(a,'k')}=${v-b}$`):es(`Add $${-b}$ to both sides: $${co(a,'k')}=${v-b}$`,`Suma $${-b}$ a ambos lados: $${co(a,'k')}=${v-b}$`),es(`Divide by $${a}$: $k=${k}$`,`Divide entre $${a}$: $k=${k}$`)]
   return finishTraps(q,String(k),traps,rotate,true)
  }
 }

 if(topic===1){
  if(m===0){
   const a=between(1,4)*(next(3)?1:-1),r=nonzero(7),b=-a*r,up=a>0,op=up?'\\ge':'\\le',back=up?'\\le':'\\ge'
   q.variant='domain-root';q.data={a,b,r};q.formula=F.root
   q.prompt=es('What is the **domain** of the function shown, in the real numbers?','¿Cuál es el **dominio** de la función dada, en los números reales?')
   q.givens=[`f(x)=\\sqrt{${lin(a,b)}}`]
   q.hints=[es('You cannot take the square root of a **negative** number.','No puedes sacar la raíz cuadrada de un número **negativo**.'),es(`So the inside must be 0 or more. Solve $${lin(a,b)}\\ge 0$.`,`Así que lo de adentro debe ser 0 o más. Resuelve $${lin(a,b)}\\ge 0$.`)]
   q.solution=[es(`The inside must be **0 or more**: $${lin(a,b)}\\ge 0$`,`Lo de adentro debe ser **0 o más**: $${lin(a,b)}\\ge 0$`),
    ...(a===1?[]:[b>0?es(`Subtract $${b}$ from both sides: $${co(a)}\\ge ${-b}$`,`Resta $${b}$ de ambos lados: $${co(a)}\\ge ${-b}$`):es(`Add $${-b}$ to both sides: $${co(a)}\\ge ${-b}$`,`Suma $${-b}$ a ambos lados: $${co(a)}\\ge ${-b}$`)]),
    a===1?es(`Solve: $x\\ge ${r}$`,`Resuelve: $x\\ge ${r}$`):up?es(`Divide by $${a}$: $x\\ge ${r}$`,`Divide entre $${a}$: $x\\ge ${r}$`):es(`Divide by $${a}$ and **flip the sign**: $x\\le ${r}$`,`Divide entre $${a}$ y **voltea el signo**: $x\\le ${r}$`)]
   return finishTraps(q,`x${op} ${r}`,[
    [`x${back} ${r}`,up?es(`These make the inside negative. Test $x=${r-1}$: the inside is $${a*(r-1)+b}$.`,`Estos hacen negativo lo de adentro. Prueba $x=${r-1}$: lo de adentro es $${a*(r-1)+b}$.`):es(`You divided by $${a}$, a negative, so the inequality sign must flip.`,`Dividiste entre $${a}$, un negativo, así que el signo de desigualdad debe voltearse.`)],
    [`x${up?'>':'<'}${r}`,es(`$x=${r}$ works too. It makes the inside 0, and $\\sqrt{0}=0$.`,`$x=${r}$ también sirve. Hace que lo de adentro sea 0, y $\\sqrt{0}=0$.`)],
    [`x${op} ${-r}`,es(`The number has the wrong sign. Solve $${lin(a,b)}=0$ again.`,`El número tiene el signo equivocado. Resuelve otra vez $${lin(a,b)}=0$.`)]],rotate)
  }
  if(m===1)for(;;){
   const r=nonzero(7),s=nonzero(7),n=nonzero(8),t=-n
   if(r>=s||r===-s||t===r||t===s)continue
   const f=(v:number)=>`(${lin(1,-v)})`,bottom=quad(1,-(r+s),r*s),three=[r,s,t].sort((x,y)=>x-y).join(',\\ ')
   q.variant='domain-fraction';q.data={r,s,n};q.formula=F.fraction
   q.prompt=es('What are all the values of $x$ that are **not in the domain** of the function shown?','¿Cuáles son todos los valores de $x$ que **no están en el dominio** de la función dada?')
   q.givens=[`f(x)=\\frac{x${plus(n)}}{${bottom}}`]
   q.hints=[es('You can never divide by **zero**. Look only at the bottom.','Nunca puedes dividir entre **cero**. Mira solo la parte de abajo.'),es(`Solve $${bottom}=0$ by factoring.`,`Resuelve $${bottom}=0$ factorizando.`)]
   q.solution=[es(`The bottom can’t be **zero**. Find where it is: $${bottom}=0$`,`La parte de abajo no puede ser **cero**. Halla dónde lo es: $${bottom}=0$`),es(`**Factor the left side**: $${f(r)}${f(s)}=0$`,`**Factoriza el lado izquierdo**: $${f(r)}${f(s)}=0$`),es(`Set **each factor** equal to 0: $x=${r}$ or $x=${s}$`,`Iguala **cada factor** a 0: $x=${r}$ o $x=${s}$`)]
   return finishTraps(q,two(r,s),[
    [two(-r,-s),es(`These are the numbers inside the factors. From $${lin(1,-r)}=0$ you get $x=${r}$.`,`Estos son los números dentro de los factores. De $${lin(1,-r)}=0$ obtienes $x=${r}$.`)],
    [String(t),es('This makes the top zero. That is fine. Only a zero on the bottom breaks the function.','Esto hace cero la parte de arriba. Eso está bien. Solo un cero abajo rompe la función.')],
    [three,es(`Take out $${t}$. It makes the top zero, and that is allowed.`,`Quita $${t}$. Hace cero la parte de arriba, y eso se permite.`)]],rotate)
  }
  if(m===2)for(;;){
   const a=pick([1,2,3,-1,-2,-3]),h=nonzero(7),k=nonzero(9);if(Math.abs(h)===Math.abs(k))continue
   const op=a>0?'\\ge':'\\le',back=a>0?'\\le':'\\ge',c=a===1?'':a===-1?'-':String(a)
   q.variant='range-vertex';q.data={a,h,k};q.formula=F.vertex
   q.prompt=es('What is the **range** of the function shown?','¿Cuál es el **rango** de la función dada?')
   q.givens=[`f(x)=${c}(${lin(1,-h)})^2${plus(k)}`]
   q.hints=[es('**Range** means the $y$ values. Which $y$ is the highest or lowest one?','**Rango** significa los valores de $y$. ¿Cuál $y$ es la más alta o la más baja?'),a>0?es(`The number in front is positive, so the graph opens up. The lowest point is $(${h},${k})$.`,`El número de adelante es positivo, así que la gráfica abre hacia arriba. El punto más bajo es $(${h},${k})$.`):es(`The number in front is negative, so the graph opens down. The highest point is $(${h},${k})$.`,`El número de adelante es negativo, así que la gráfica abre hacia abajo. El punto más alto es $(${h},${k})$.`)]
   q.solution=[es(`The graph turns at the **vertex**: $(${h},${k})$`,`La gráfica da vuelta en el **vértice**: $(${h},${k})$`),a>0?es(`$${a}$ is positive, so the graph **opens up**. The vertex is the lowest point.`,`$${a}$ es positivo, así que la gráfica **abre hacia arriba**. El vértice es el punto más bajo.`):es(`$${a}$ is negative, so the graph **opens down**. The vertex is the highest point.`,`$${a}$ es negativo, así que la gráfica **abre hacia abajo**. El vértice es el punto más alto.`),es(`The $y$ values are: $y${op} ${k}$`,`Los valores de $y$ son: $y${op} ${k}$`)]
   return finishTraps(q,`y${op} ${k}`,[
    [`y${back} ${k}`,a>0?es(`Wrong direction. The number in front, $${a}$, is positive, so the graph opens up.`,`Dirección equivocada. El número de adelante, $${a}$, es positivo, así que la gráfica abre hacia arriba.`):es(`Wrong direction. The number in front, $${a}$, is negative, so the graph opens down.`,`Dirección equivocada. El número de adelante, $${a}$, es negativo, así que la gráfica abre hacia abajo.`)],
    [`y${op} ${h}`,es(`$${h}$ is the $x$ of the vertex. The range uses the $y$, which is $${k}$.`,`$${h}$ es la $x$ del vértice. El rango usa la $y$, que es $${k}$.`)],
    [`y${op} ${-k}`,es(`Only the number inside the parentheses switches sign. Outside, $${k}$ stays $${k}$.`,`Solo el número dentro del paréntesis cambia de signo. Afuera, $${k}$ sigue siendo $${k}$.`)]],rotate)
  }
  for(;;){
   const x1=-between(2,7),x2=between(2,7),xm=between(x1+1,x2-1),y1=nonzero(6),y2=nonzero(6),ym=nonzero(6),first=next(2)===1
   const lo=Math.min(y1,y2,ym),hi=Math.max(y1,y2,ym)
   if(lo===hi||lo===x1&&hi===x2||y1===y2||Math.abs(ym-y1)<2&&Math.abs(ym-y2)<2)continue
   const span=(a:number,l:string,r:string,b:number)=>`${a}${l==='<'?'<':'\\le '}x${r==='<'?'<':'\\le '}${b}`
   q.variant='domain-graph';q.data={x1,x2,first};q.formula=F.reading;q.figure={kind:'path',points:[[x1,y1],[xm,ym],[x2,y2]],closed:[first,!first]}
   q.prompt=es('The whole graph of $y=f(x)$ is shown. What is the **domain** of $f$?','Se muestra toda la gráfica de $y=f(x)$. ¿Cuál es el **dominio** de $f$?')
   q.hints=[es('**Domain** means the $x$ values. Go from the left end to the right end.','**Dominio** significa los valores de $x$. Ve del extremo izquierdo al extremo derecho.'),es('A filled circle is included. An open circle is not.','Un círculo lleno se incluye. Un círculo vacío no.')]
   q.solution=[es(`The left end is at $x=${x1}$. The right end is at $x=${x2}$.`,`El extremo izquierdo está en $x=${x1}$. El extremo derecho está en $x=${x2}$.`),first?es(`The left end is a **filled circle**, so use $\\le$ there. The right end is an **open circle**, so use $<$ there.`,`El extremo izquierdo es un **círculo lleno**, así que usa $\\le$ ahí. El extremo derecho es un **círculo vacío**, así que usa $<$ ahí.`):es(`The left end is an **open circle**, so use $<$ there. The right end is a **filled circle**, so use $\\le$ there.`,`El extremo izquierdo es un **círculo vacío**, así que usa $<$ ahí. El extremo derecho es un **círculo lleno**, así que usa $\\le$ ahí.`),es(`Put them together: $${span(x1,first?'≤':'<',first?'<':'≤',x2)}$`,`Júntalos: $${span(x1,first?'≤':'<',first?'<':'≤',x2)}$`)]
   return finishTraps(q,span(x1,first?'≤':'<',first?'<':'≤',x2),[
    [span(x1,first?'<':'≤',first?'≤':'<',x2),es('The circles are switched. Filled means included. Open means not included.','Los círculos están al revés. Lleno significa incluido. Vacío significa no incluido.')],
    [span(x1,'≤','≤',x2),es(`Look at the open circle at $x=${first?x2:x1}$. That value is not included.`,`Mira el círculo vacío en $x=${first?x2:x1}$. Ese valor no se incluye.`)],
    [span(lo,'≤','≤',hi),es('These are the $y$ values, low to high. Domain is left to right.','Estos son los valores de $y$, de abajo hacia arriba. El dominio va de izquierda a derecha.')]],rotate)
  }
 }

 if(topic===2){
  if(m===0||m===1)for(;;){
   const h=nonzero(7),k=nonzero(7);if(Math.abs(h)===Math.abs(k))continue
   // The graph moves right h and up k (negative numbers: left, down).
   const H=Math.abs(h),K=Math.abs(k)
   if(m===0){
    const par=pick(parents),g=(a:number,b:number)=>`y=${par.g(-a)}${plus(b)}`
    const where:Pair=h>0?k>0?[`right $${H}$ units and up $${K}$ units`,`$${H}$ unidades a la derecha y $${K}$ unidades hacia arriba`]:[`right $${H}$ units and down $${K}$ units`,`$${H}$ unidades a la derecha y $${K}$ unidades hacia abajo`]:k>0?[`left $${H}$ units and up $${K}$ units`,`$${H}$ unidades a la izquierda y $${K}$ unidades hacia arriba`]:[`left $${H}$ units and down $${K}$ units`,`$${H}$ unidades a la izquierda y $${K}$ unidades hacia abajo`]
    q.variant='shift-equation';q.data={h,k,parent:par.f};q.formula=F.shift
    q.prompt=es(`The graph of $y=${par.f}$ moves ${where[0]}. What is the equation of the new graph?`,`La gráfica de $y=${par.f}$ se mueve ${where[1]}. ¿Cuál es la ecuación de la nueva gráfica?`)
    q.hints=[es('Left and right go **inside** with the $x$. Up and down go outside.','Izquierda y derecha van **adentro** con la $x$. Arriba y abajo van afuera.'),h>0?es(`Inside is backwards. Right $${H}$ is written $x-${H}$.`,`Adentro va al revés. Derecha $${H}$ se escribe $x-${H}$.`):es(`Inside is backwards. Left $${H}$ is written $x+${H}$.`,`Adentro va al revés. Izquierda $${H}$ se escribe $x+${H}$.`)]
    q.solution=[h>0?es(`Right $${H}$ goes **inside**, with the opposite sign: $x-${H}$`,`Hacia la derecha $${H}$ va **adentro**, con el signo opuesto: $x-${H}$`):es(`Left $${H}$ goes **inside**, with the opposite sign: $x+${H}$`,`Hacia la izquierda $${H}$ va **adentro**, con el signo opuesto: $x+${H}$`),k>0?es(`Up $${K}$ goes **outside**, same sign: $+${K}$`,`Hacia arriba $${K}$ va **afuera**, con el mismo signo: $+${K}$`):es(`Down $${K}$ goes **outside**, same sign: $-${K}$`,`Hacia abajo $${K}$ va **afuera**, con el mismo signo: $-${K}$`),es(`Put them together: $${g(h,k)}$`,`Júntalos: $${g(h,k)}$`)]
    return finishTraps(q,g(h,k),[
     [g(-h,k),h>0?es(`Inside is backwards: $x+${H}$ moves the graph left. Right is $x-${H}$.`,`Adentro va al revés: $x+${H}$ mueve la gráfica a la izquierda. Derecha es $x-${H}$.`):es(`Inside is backwards: $x-${H}$ moves the graph right. Left is $x+${H}$.`,`Adentro va al revés: $x-${H}$ mueve la gráfica a la derecha. Izquierda es $x+${H}$.`)],
     [g(h,-k),k>0?es(`The outside number is not backwards. Up $${K}$ is $+${K}$.`,`El número de afuera no va al revés. Arriba $${K}$ es $+${K}$.`):es(`The outside number is not backwards. Down $${K}$ is $-${K}$.`,`El número de afuera no va al revés. Abajo $${K}$ es $-${K}$.`)],
     [g(-k,-h),es('The two moves traded places. Left and right go inside with the $x$.','Los dos movimientos cambiaron de lugar. Izquierda y derecha van adentro con la $x$.')]],rotate)
   }
   const move=(a:number,b:number)=>{const A=Math.abs(a),B=Math.abs(b);return a>0?b>0?es(`Right $${A}$, up $${B}$`,`Hacia la derecha $${A}$, arriba $${B}$`):es(`Right $${A}$, down $${B}$`,`Hacia la derecha $${A}$, abajo $${B}$`):b>0?es(`Left $${A}$, up $${B}$`,`Hacia la izquierda $${A}$, arriba $${B}$`):es(`Left $${A}$, down $${B}$`,`Hacia la izquierda $${A}$, abajo $${B}$`)}
   q.variant='shift-words';q.textChoices=true;q.data={h,k};q.formula=F.shift
   q.prompt=es('How does the graph of $y=f(x)$ move to become the graph of the equation shown?','¿Cómo se mueve la gráfica de $y=f(x)$ para convertirse en la gráfica de la ecuación dada?')
   q.givens=[`y=f(x${plus(-h)})${plus(k)}`]
   q.hints=[es('The number **inside** moves the graph left or right. The number outside moves it up or down.','El número de **adentro** mueve la gráfica a la izquierda o a la derecha. El de afuera la mueve arriba o abajo.'),es(`Inside is backwards. Where is $x${plus(-h)}$ equal to 0?`,`Adentro va al revés. ¿Dónde es $x${plus(-h)}$ igual a 0?`)]
   q.solution=[h>0?es(`**Inside**, $x-${H}$ is backwards: move right $${H}$`,`**Adentro**, $x-${H}$ va al revés: mueve a la derecha $${H}$`):es(`**Inside**, $x+${H}$ is backwards: move left $${H}$`,`**Adentro**, $x+${H}$ va al revés: mueve a la izquierda $${H}$`),k>0?es(`**Outside**, $+${K}$ is what it says: move up $${K}$`,`**Afuera**, $+${K}$ es lo que dice: mueve hacia arriba $${K}$`):es(`**Outside**, $-${K}$ is what it says: move down $${K}$`,`**Afuera**, $-${K}$ es lo que dice: mueve hacia abajo $${K}$`)]
   return finishTraps(q,move(h,k),[
    [move(-h,k),h>0?es(`Inside is backwards. $x-${H}$ moves the graph right, not left.`,`Adentro va al revés. $x-${H}$ mueve la gráfica a la derecha, no a la izquierda.`):es(`Inside is backwards. $x+${H}$ moves the graph left, not right.`,`Adentro va al revés. $x+${H}$ mueve la gráfica a la izquierda, no a la derecha.`)],
    [move(h,-k),k>0?es(`The outside number is what it says. $+${K}$ moves the graph up.`,`El número de afuera es lo que dice. $+${K}$ mueve la gráfica hacia arriba.`):es(`The outside number is what it says. $-${K}$ moves the graph down.`,`El número de afuera es lo que dice. $-${K}$ mueve la gráfica hacia abajo.`)],
    [move(k,-h),es('The two numbers traded places. The inside number goes left or right.','Los dos números cambiaron de lugar. El número de adentro va a la izquierda o a la derecha.')]],rotate)
  }
  if(m===2)for(;;){
   const a=nonzero(7),b=nonzero(7),h=nonzero(6),n=pick([2,3,-1,-2]),pt=(x:number,y:number)=>`(${x},\\ ${y})`,x=a+h
   const traps:Trap[]=[
    [pt(a-h,n*b),es(`Inside is backwards. $x${plus(-h)}$ changes $${a}$ to $${x}$, not $${a-h}$.`,`Adentro va al revés. $x${plus(-h)}$ cambia $${a}$ a $${x}$, no a $${a-h}$.`)],
    [pt(x,b),es(`Your $x$ is right. The $${n===-1?'-':n}$ in front of $f$ still has to change the $y$.`,`Tu $x$ está bien. El $${n===-1?'-':n}$ delante de $f$ todavía debe cambiar la $y$.`)],
    [pt(n*x,b),es(`The $${n===-1?'-':n}$ is outside, so it changes the $y$, not the $x$.`,`El $${n===-1?'-':n}$ está afuera, así que cambia la $y$, no la $x$.`)]]
   if(!x||!distinct(pt(x,n*b),traps))continue
   q.variant='move-point';q.data={a,b,h,n};q.formula=F.stretch
   q.prompt=es(`The point $${pt(a,b)}$ is on the graph of $y=f(x)$. Which point must be on the graph of $y=${n===-1?'-':n}f(x${plus(-h)})$?`,`El punto $${pt(a,b)}$ está en la gráfica de $y=f(x)$. ¿Qué punto debe estar en la gráfica de $y=${n===-1?'-':n}f(x${plus(-h)})$?`)
   q.hints=[es('Work on the $x$ and the $y$ one at a time. **Inside** changes the $x$. Outside changes the $y$.','Trabaja la $x$ y la $y$ por separado. **Adentro** cambia la $x$. Afuera cambia la $y$.'),es(`You need the inside to equal $${a}$. Solve $x${plus(-h)}=${a}$.`,`Necesitas que lo de adentro sea igual a $${a}$. Resuelve $x${plus(-h)}=${a}$.`)]
   q.solution=[es(`The inside must equal $${a}$: $x${plus(-h)}=${a}$, so $x=${x}$`,`Lo de adentro debe ser igual a $${a}$: $x${plus(-h)}=${a}$, así que $x=${x}$`),es(`We know $f(${a})=${b}$. Multiply it by $${n}$: $${n}\\cdot ${p(b)}=${n*b}$`,`Sabemos que $f(${a})=${b}$. Multiplícalo por $${n}$: $${n}\\cdot ${p(b)}=${n*b}$`),es(`The new point is $${pt(x,n*b)}$`,`El nuevo punto es $${pt(x,n*b)}$`)]
   return finishTraps(q,pt(x,n*b),traps,rotate)
  }
  for(;;){
   const shape=pick(['parabola','abs'] as const),a=pick([1,-1] as const),h=nonzero(5),k=nonzero(5);if(Math.abs(h)===Math.abs(k)||a*k>3)continue
   const eq=(s:number,u:number,v:number)=>`y=${s<0?'-':''}${shape==='abs'?`|x${plus(-u)}|`:`(x${plus(-u)})^2`}${plus(v)}`
   q.variant='graph-equation';q.data={h,k,a,shape};q.formula=shape==='abs'?{name:es('Vertex of an absolute value graph','Vértice de una gráfica de valor absoluto'),tex:'y=a|x-h|+k\\quad\\text{vertex }(h,k)'}:F.vertex;q.figure={kind:'curve',shape,a,h,k}
   q.prompt=es('Which of the following is the equation of the graph shown?','¿Cuál de las siguientes es la ecuación de la gráfica dada?')
   q.hints=[es('Find the **vertex**, the point where the graph turns.','Halla el **vértice**, el punto donde la gráfica da vuelta.'),es(`The vertex is $(${h},${k})$. Inside the equation, the $x$ number is backwards.`,`El vértice es $(${h},${k})$. Dentro de la ecuación, el número de $x$ va al revés.`)]
   q.solution=[es(`The graph turns at the **vertex**: $(${h},${k})$`,`La gráfica da vuelta en el **vértice**: $(${h},${k})$`),a>0?es('The graph **opens up**, so there is no negative in front.','La gráfica **abre hacia arriba**, así que no hay negativo adelante.'):es('The graph **opens down**, so put a negative in front.','La gráfica **abre hacia abajo**, así que pon un negativo adelante.'),es(`Inside is backwards, outside is not: $${eq(a,h,k)}$`,`Adentro va al revés, afuera no: $${eq(a,h,k)}$`)]
   return finishTraps(q,eq(a,h,k),[
    [eq(a,-h,k),es(`This turns at $x=${-h}$. The graph turns at $x=${h}$. Inside is backwards.`,`Esta da vuelta en $x=${-h}$. La gráfica da vuelta en $x=${h}$. Adentro va al revés.`)],
    [eq(-a,h,k),a>0?es('The vertex is right, but this one opens down.','El vértice está bien, pero esta abre hacia abajo.'):es('The vertex is right, but this one opens up.','El vértice está bien, pero esta abre hacia arriba.')],
    [eq(a,k,h),es(`The two numbers traded places. The vertex is $x=${h}$, $y=${k}$.`,`Los dos números cambiaron de lugar. El vértice es $x=${h}$, $y=${k}$.`)]],rotate)
  }
 }

 if(topic===3){
  if(m===0)for(;;){
   const a=pick([2,3,4,-2,-3]),b=nonzero(8),c=between(-2,4),d=nonzero(8),k=c+between(-3,3),low=k<c,one=a*k+b,sq=k*k+d,v=low?one:sq,other=low?sq:one
   const rule=low?lin(a,b):`x^2${plus(d)}`,work=low?`${a}(${k})${plus(b)}`:`${p(k)}^2${plus(d)}`,off=low?a*k-b:k*k-d
   const traps:Trap[]=[
    [String(other),es(`This uses the wrong rule. $${k}$ fits $x${low?'<':'\\ge '}${c}$.`,`Esto usa la regla equivocada. $${k}$ cumple $x${low?'<':'\\ge '}${c}$.`)],
    [String(one+sq),es('This adds both rules. Use only the one that fits.','Esto suma las dos reglas. Usa solo la que cumple.')],
    [String(off),es(`The rule is right. Check the sign: it is $${plus(low?b:d)}$.`,`La regla está bien. Revisa el signo: es $${plus(low?b:d)}$.`)]]
   if(!k||!distinct(String(v),traps))continue
   q.variant='piecewise';q.data={a,b,c,d,k};q.formula=F.piece
   q.prompt=es(`For the function shown, what is the value of $f(${k})$?`,`Para la función dada, ¿cuál es el valor de $f(${k})$?`)
   q.givens=[`f(x)=\\begin{cases}${lin(a,b)},&x<${c}\\\\x^2${plus(d)},&x\\ge ${c}\\end{cases}`]
   q.hints=[es(`There are two rules. Only **one rule** works for $x=${k}$.`,`Hay dos reglas. Solo **una regla** sirve para $x=${k}$.`),k===c?es(`$x\\ge ${c}$ includes $${c}$ itself. Use that rule.`,`$x\\ge ${c}$ incluye al mismo $${c}$. Usa esa regla.`):low?es(`$${k}$ is less than $${c}$. Use the top rule.`,`$${k}$ es menor que $${c}$. Usa la regla de arriba.`):es(`$${k}$ is greater than $${c}$. Use the bottom rule.`,`$${k}$ es mayor que $${c}$. Usa la regla de abajo.`)]
   q.solution=[es(`**Pick the rule**: $${k}$ fits $x${low?'<':'\\ge '}${c}$, so use $${rule}$`,`**Elige la regla**: $${k}$ cumple $x${low?'<':'\\ge '}${c}$, así que usa $${rule}$`),es(`**Substitute** $${k}$ into that rule: $${work}$`,`**Sustituye** $${k}$ en esa regla: $${work}$`),es(`Simplify: $f(${k})=${v}$`,`Simplifica: $f(${k})=${v}$`)]
   return finishTraps(q,String(v),traps,rotate,true)
  }
  if(m===1)for(;;){
   const b=nonzero(5),c=nonzero(9),s=between(-3,3),t=s+between(2,5),f=(x:number)=>x*x+b*x+c,A=f(s),B=f(t),r=(B-A)/(t-s)
   const traps:Trap[]=[
    [String(B-A),es(`This is only the change in $y$. Divide by the change in $x$, which is $${t-s}$.`,`Esto es solo el cambio en $y$. Divide entre el cambio en $x$, que es $${t-s}$.`)],
    [ratio(A+B,2),es('This is the average of the two $y$ values. A rate of change is a slope.','Esto es el promedio de los dos valores de $y$. Una tasa de cambio es una pendiente.')],
    [String(-r),es('The sign is backwards. Subtract in the same order on the top and the bottom.','El signo está al revés. Resta en el mismo orden arriba y abajo.')]]
   if(!r||!distinct(String(r),traps))continue
   q.variant='average-rate';q.data={b,c,s,t};q.formula=F.rate
   q.prompt=es(`What is the **average rate of change** of the function shown from $x=${s}$ to $x=${t}$?`,`¿Cuál es la **tasa de cambio promedio** de la función dada de $x=${s}$ a $x=${t}$?`)
   q.givens=[`f(x)=${quad(1,b,c)}`]
   q.hints=[es('**Average rate of change** is the slope between two points.','**Tasa de cambio promedio** es la pendiente entre dos puntos.'),es(`Find the two $y$ values: $f(${s})=${A}$ and $f(${t})=${B}$.`,`Halla los dos valores de $y$: $f(${s})=${A}$ y $f(${t})=${B}$.`)]
   q.solution=[es(`Find both $y$ values: $f(${s})=${A}$ and $f(${t})=${B}$`,`Halla los dos valores de $y$: $f(${s})=${A}$ y $f(${t})=${B}$`),es(`Change in $y$: $${B}-${p(A)}=${B-A}$`,`Cambio en $y$: $${B}-${p(A)}=${B-A}$`),es(`Change in $x$: $${t}-${p(s)}=${t-s}$`,`Cambio en $x$: $${t}-${p(s)}=${t-s}$`),es(`Divide to get the **slope**: $\\frac{${B-A}}{${t-s}}=${r}$`,`Divide para obtener la **pendiente**: $\\frac{${B-A}}{${t-s}}=${r}$`)]
   return finishTraps(q,String(r),traps,rotate,true)
  }
  if(m===2)for(;;){
   const a=pick([1,-1] as const),w=between(1,2),h=nonzero(4),r=h-w,s=h+w,k=-a*w*w
   const inside=`${r}<x<${s}`,traps:Trap[]=[
    [`${-s}<x<${-r}`,es(`The signs are backwards. The graph crosses the $x$-axis at $${r}$ and $${s}$.`,`Los signos están al revés. La gráfica cruza el eje $x$ en $${r}$ y $${s}$.`)],
    [k>0?`0<x<${k}`:`${k}<x<0`,es('These are $y$ values. The question asks for the $x$ values.','Estos son valores de $y$. La pregunta pide los valores de $x$.')],
    [`x>${r}`,a<0?es(`This does not stop at $${s}$. After $${s}$ the graph goes below the axis.`,`Esto no se detiene en $${s}$. Después de $${s}$ la gráfica baja del eje.`):es(`This does not stop at $${s}$. After $${s}$ the graph goes above the axis.`,`Esto no se detiene en $${s}$. Después de $${s}$ la gráfica sube del eje.`)]]
   if(!r||!s||!distinct(inside,traps))continue
   q.variant=a<0?'positive-graph':'negative-graph';q.data={a,r,s};q.formula=F.above;q.figure={kind:'curve',shape:'parabola',a,h,k}
   q.prompt=a<0?es('The graph of $y=f(x)$ is shown. For which $x$ values do we get $f(x)>0$?','Se muestra la gráfica de $y=f(x)$. ¿Para qué valores de $x$ se cumple que $f(x)>0$?'):es('The graph of $y=f(x)$ is shown. For which $x$ values do we get $f(x)<0$?','Se muestra la gráfica de $y=f(x)$. ¿Para qué valores de $x$ se cumple que $f(x)<0$?')
   q.hints=[a<0?es('$f(x)>0$ means the graph is above the $x$-axis.','$f(x)>0$ significa que la gráfica está arriba del eje $x$.'):es('$f(x)<0$ means the graph is below the $x$-axis.','$f(x)<0$ significa que la gráfica está abajo del eje $x$.'),es(`The graph crosses the $x$-axis at $${r}$ and $${s}$. Which part do you need?`,`La gráfica cruza el eje $x$ en $${r}$ y $${s}$. ¿Qué parte necesitas?`)]
   q.solution=[a<0?es('$f(x)>0$ asks where the graph is above the $x$-axis.','$f(x)>0$ pregunta dónde está la gráfica arriba del eje $x$.'):es('$f(x)<0$ asks where the graph is below the $x$-axis.','$f(x)<0$ pregunta dónde está la gráfica abajo del eje $x$.'),es(`It crosses the axis at $x=${r}$ and $x=${s}$`,`Cruza el eje en $x=${r}$ y $x=${s}$`),es(`The part you need is **between** them: $${inside}$`,`La parte que necesitas está **entre** ellos: $${inside}$`)]
   return finishTraps(q,inside,traps,rotate)
  }
  for(;;){
   const n=between(1,5),b=32*n,c=between(3,40),top=16*n*n+c
   if(new Set([n,2*n,c,top]).size<4)continue
   q.variant='maximum-time';q.data={b,c,n};q.formula=F.peak
   q.prompt=es(...pick(flights));q.givens=[`h(t)=-16t^2+${b}t+${c}`]
   q.hints=[es('The graph is a **parabola** that opens down. The highest point is the vertex.','La gráfica es una **parábola** que abre hacia abajo. El punto más alto es el vértice.'),es(`Use $-\\frac{b}{2a}$ with $a=-16$ and $b=${b}$.`,`Usa $-\\frac{b}{2a}$ con $a=-16$ y $b=${b}$.`)]
   q.solution=[es('The highest point is the **vertex**. Its time is $t=-\\frac{b}{2a}$','El punto más alto es el **vértice**. Su tiempo es $t=-\\frac{b}{2a}$'),es(`Use $a=-16$ and $b=${b}$: $t=-\\frac{${b}}{2(-16)}$`,`Usa $a=-16$ y $b=${b}$: $t=-\\frac{${b}}{2(-16)}$`),es(`Simplify: $t=\\frac{${b}}{32}=${n}$`,`Simplifica: $t=\\frac{${b}}{32}=${n}$`)]
   return finishTraps(q,String(n),[
    [String(2*n),es(`This divides $${b}$ by 16. The formula has $2a$ on the bottom, so divide by 32.`,`Esto divide $${b}$ entre 16. La fórmula tiene $2a$ abajo, así que divide entre 32.`)],
    [String(top),es('This is the greatest height, in feet. The question asks for the time.','Esta es la mayor altura, en pies. La pregunta pide el tiempo.')],
    [String(c),es('This is the height at the start, when $t=0$. The question asks for the time.','Esta es la altura al inicio, cuando $t=0$. La pregunta pide el tiempo.')]],rotate,true)
  }
 }

 if(m===0)for(;;){
  const [b,n]=pick([[2,3],[2,4],[2,5],[3,2],[3,3],[3,4],[4,2],[4,3],[5,2],[5,3],[10,2]] as const),c=nonzero(9),P=b**n,x=P-c
  const traps:Trap[]=[
   [String(b*n-c),es(`This multiplies $${b}\\cdot ${n}$. A logarithm is an **exponent**: $${b}^{${n}}$.`,`Esto multiplica $${b}\\cdot ${n}$. Un logaritmo es un **exponente**: $${b}^{${n}}$.`)],
   [String(n**b-c),es(`The base and the exponent traded places. The small number, $${b}$, is the base.`,`La base y el exponente cambiaron de lugar. El número pequeño, $${b}$, es la base.`)],
   [String(P+c),es(`The $${c}$ kept its sign when it moved to the other side.`,`El $${c}$ conservó su signo al pasar al otro lado.`)]]
  if(!x||!distinct(String(x),traps))continue
  q.variant='log-equation';q.data={b,n,c,x};q.formula=F.log
  q.prompt=es('What value of $x$ makes the equation shown true?','¿Qué valor de $x$ hace verdadera la ecuación dada?')
  q.givens=[`\\log_{${b}}(x${plus(c)})=${n}`]
  q.hints=[es('Every **logarithm** is an exponent. Rewrite it without the log.','Todo **logaritmo** es un exponente. Escríbelo sin el log.'),es(`The base is $${b}$ and the exponent is $${n}$: $${b}^{${n}}=x${plus(c)}$.`,`La base es $${b}$ y el exponente es $${n}$: $${b}^{${n}}=x${plus(c)}$.`)]
  q.solution=[es(`Rewrite it as an **exponent**: $${b}^{${n}}=x${plus(c)}$`,`Escríbelo como un **exponente**: $${b}^{${n}}=x${plus(c)}$`),es(`Work out the power: $${b}^{${n}}=${P}$`,`Calcula la potencia: $${b}^{${n}}=${P}$`),es(`Solve $${P}=x${plus(c)}$: $x=${x}$`,`Resuelve $${P}=x${plus(c)}$: $x=${x}$`)]
  return finishTraps(q,String(x),traps,rotate,true)
 }
 if(m===1)for(;;){
  const u=between(2,7),v=between(2,9),w=between(2,3),div=next(2)===1,value=div?w*u-v:w*u+v,pow=u**w
  const traps:Trap[]=div?[
   [String(pow-v),es(`The exponent comes down and **multiplies**: $${w}\\cdot ${u}$, not $${u}^{${w}}$.`,`El exponente baja y **multiplica**: $${w}\\cdot ${u}$, no $${u}^{${w}}$.`)],
   [ratio(w*u,v),es('This divides the logs. A fraction inside the log means **subtract the logs**.','Esto divide los logaritmos. Una fracción dentro del logaritmo significa **restar los logaritmos**.')],
   [String(w*(u-v)),es(`The $${w}$ goes only with the $x$. The $y$ has no exponent.`,`El $${w}$ va solo con la $x$. La $y$ no tiene exponente.`)]]:[
   [String(pow+v),es(`The exponent comes down and **multiplies**: $${w}\\cdot ${u}$, not $${u}^{${w}}$.`,`El exponente baja y **multiplica**: $${w}\\cdot ${u}$, no $${u}^{${w}}$.`)],
   [String(w*u*v),es('This multiplies the logs. A product inside the log means **add the logs**.','Esto multiplica los logaritmos. Un producto dentro del logaritmo significa **sumar los logaritmos**.')],
   [String(w*(u+v)),es(`The $${w}$ goes only with the $x$. The $y$ has no exponent.`,`El $${w}$ va solo con la $x$. La $y$ no tiene exponente.`)]]
  if(!value||!distinct(String(value),traps))continue
  const inside=div?`\\left(\\frac{x^${w}}{y}\\right)`:`(x^${w}y)`,sign=div?'-':'+'
  q.variant=div?'log-quotient':'log-product';q.data={u,v,w};q.formula=div?F.logQuotient:F.logRules
  q.prompt=es(`If $\\log_b x=${u}$ and $\\log_b y=${v}$, what is the value of $\\log_b ${inside}$?`,`Si $\\log_b x=${u}$ y $\\log_b y=${v}$, ¿cuál es el valor de $\\log_b ${inside}$?`)
  q.hints=[div?es('**Split** the log. Division inside becomes subtraction outside.','**Separa** el logaritmo. Una división adentro se vuelve resta afuera.'):es('**Split** the log. Multiplication inside becomes addition outside.','**Separa** el logaritmo. Una multiplicación adentro se vuelve suma afuera.'),es(`You get $\\log_b x^${w}${sign}\\log_b y$. The exponent $${w}$ comes down in front.`,`Obtienes $\\log_b x^${w}${sign}\\log_b y$. El exponente $${w}$ baja al frente.`)]
  q.solution=[es(`**Split** the log: $\\log_b x^${w}${sign}\\log_b y$`,`**Separa** el logaritmo: $\\log_b x^${w}${sign}\\log_b y$`),es(`Bring the **exponent** down: $${w}\\log_b x${sign}\\log_b y$`,`Baja el **exponente**: $${w}\\log_b x${sign}\\log_b y$`),es(`Put in the values: $${w}(${u})${sign}${v}=${value}$`,`Pon los valores: $${w}(${u})${sign}${v}=${value}$`)]
  return finishTraps(q,String(value),traps,rotate,true)
 }
 if(m===2)for(;;){
  const a=between(2,20)*(next(4)?1:-1),d=nonzero(9),n=between(15,40),v=a+(n-1)*d
  const traps:Trap[]=[
   [String(a+n*d),es(`This adds $${d}$ one time too many. The first term already counts, so use $${n-1}$ steps.`,`Esto suma $${d}$ una vez de más. El primer término ya cuenta, así que usa $${n-1}$ pasos.`)],
   [String(n*d),es(`This leaves out the starting number, $${a}$, and counts one step too many.`,`Esto deja fuera el número inicial, $${a}$, y cuenta un paso de más.`)],
   [String((n-1)*d),es(`This is how far you moved. Add it to the starting number, $${a}$.`,`Esto es cuánto avanzaste. Súmalo al número inicial, $${a}$.`)]]
  if(Math.abs(d)<2||!v||a===d||!distinct(String(v),traps))continue
  q.variant='arithmetic';q.data={a,d,n};q.formula=F.arithmetic
  q.prompt=es(`The first four terms of an **arithmetic sequence** are shown. What is term number $${n}$?`,`Se muestran los primeros cuatro términos de una **sucesión aritmética**. ¿Cuál es el término número $${n}$?`)
  q.givens=[[0,1,2,3].map(i=>a+i*d).join(',\\ ')+',\\ \\ldots']
  q.hints=[es('Find the **common difference**. What do you add each time?','Halla la **diferencia común**. ¿Qué sumas cada vez?'),es(`You add $${d}$ each time. To get to term $${n}$, you take $${n-1}$ steps.`,`Sumas $${d}$ cada vez. Para llegar al término $${n}$, das $${n-1}$ pasos.`)]
  q.solution=[es(`Find the **common difference**: $${a+d}-${p(a)}=${d}$`,`Halla la **diferencia común**: $${a+d}-${p(a)}=${d}$`),es(`To get to term $${n}$, take $${n-1}$ steps: $${n-1}\\cdot ${p(d)}=${(n-1)*d}$`,`Para llegar al término $${n}$, da $${n-1}$ pasos: $${n-1}\\cdot ${p(d)}=${(n-1)*d}$`),es(`Add the first term: $${a}${plus((n-1)*d)}=${v}$`,`Suma el primer término: $${a}${plus((n-1)*d)}=${v}$`)]
  return finishTraps(q,String(v),traps,rotate,true)
 }
 for(;;){
  const a=between(2,9),r=between(2,5),e=(base:number,up:string)=>`${a}(${base})^{${up}}`;if(a===r)continue
  q.variant='geometric';q.data={a,r};q.formula=F.geometric
  q.prompt=es('The first four terms of a **geometric sequence** are shown. Which expression gives term number $n$?','Se muestran los primeros cuatro términos de una **sucesión geométrica**. ¿Qué expresión da el término número $n$?')
  q.givens=[[0,1,2,3].map(i=>a*r**i).join(',\\ ')+',\\ \\ldots']
  q.hints=[es('Find the **common ratio**. What do you multiply by each time?','Halla la **razón común**. ¿Por cuánto multiplicas cada vez?'),es(`You multiply by $${r}$ each time. Test a choice with $n=1$. You should get $${a}$.`,`Multiplicas por $${r}$ cada vez. Prueba una opción con $n=1$. Debes obtener $${a}$.`)]
  q.solution=[es(`Find the **common ratio**: $\\frac{${a*r}}{${a}}=${r}$`,`Halla la **razón común**: $\\frac{${a*r}}{${a}}=${r}$`),es(`Start at $${a}$. Term $n$ comes $n-1$ steps later: $${e(r,'n-1')}$`,`Empieza en $${a}$. El término $n$ llega $n-1$ pasos después: $${e(r,'n-1')}$`),es(`Test $n=2$: $${a}(${r})^{1}=${a*r}$. It matches.`,`Prueba $n=2$: $${a}(${r})^{1}=${a*r}$. Coincide.`)]
  return finishTraps(q,e(r,'n-1'),[
   [e(r,'n'),es(`Test $n=1$. This gives $${a*r}$, but the first term is $${a}$.`,`Prueba $n=1$. Esto da $${a*r}$, pero el primer término es $${a}$.`)],
   [`${a}+${r}(n-1)`,es(`This **adds** $${r}$ each time. The sequence multiplies by $${r}$.`,`Esto **suma** $${r}$ cada vez. La sucesión multiplica por $${r}$.`)],
   [`${r}(${a})^{n-1}`,es(`The two numbers traded places. The start is $${a}$ and the ratio is $${r}$.`,`Los dos números cambiaron de lugar. El inicio es $${a}$ y la razón es $${r}$.`)]],rotate)
 }
}

/** Desmos lines built from the question's own numbers (null when Desmos is not the quick way). */
export function proFunctionsDesmos(q:FQ):{before:string;type:string[];after:string}|null{
 const g=q.givens,d=q.data as Record<string,number>,rule=es('Type the function from your problem.','Escribe la función de tu problema.'),both=es('Type both functions.','Escribe las dos funciones.')
 switch(q.variant){
  case 'evaluate':return {before:rule,type:[g[0],`f(${d.k})`],after:es('Desmos shows the value next to the second line.','Desmos muestra el valor junto a la segunda línea.')}
  case 'composition-value':return {before:both,type:[...g,`f(g(${d.k}))`],after:es('Desmos shows the value next to the last line.','Desmos muestra el valor junto a la última línea.')}
  case 'composition-rule':return {before:both,type:[...g,'y=f(g(x))'],after:es('Then type each choice. The one on the same line is the answer.','Luego escribe cada opción. La que cae en la misma recta es la respuesta.')}
  case 'find-input':return {before:es('Graph the function and the output.','Grafica la función y la salida.'),type:[g[0].replace('f(x)','y'),`y=${d.v}`],after:es('Tap where the lines cross. The first number of that point is k.','Toca donde se cruzan las rectas. El primer número de ese punto es k.')}
  case 'domain-root':return {before:rule,type:[g[0].replace('f(x)','y')],after:es('Look left and right. The graph covers only the x values that work.','Mira a la izquierda y a la derecha. La gráfica cubre solo los valores de x que funcionan.')}
  case 'domain-fraction':return {before:es('Graph only the bottom of the fraction.','Grafica solo la parte de abajo de la fracción.'),type:[`y=${quad(1,-(d.r+d.s),d.r*d.s)}`],after:es('Tap where it crosses the x-axis. Those x values are not allowed.','Toca donde cruza el eje x. Esos valores de x no se permiten.')}
  case 'range-vertex':return {before:rule,type:[g[0].replace('f(x)','y')],after:es('Tap the point where it turns. The second number is where the range starts or stops.','Toca el punto donde da vuelta. El segundo número es donde empieza o termina el rango.')}
  case 'shift-equation':return {before:es('Type the first graph. Then type each choice.','Escribe la primera gráfica. Luego escribe cada opción.'),type:[`y=${q.data.parent}`],after:es('Look for the choice that moved the way the question says.','Busca la opción que se movió como dice la pregunta.')}
  case 'shift-words':return {before:es('Pick an easy function for f and type both lines.','Elige una función fácil para f y escribe las dos líneas.'),type:['f(x)=x^2',g[0]],after:es('Watch where the bottom of the graph moved from (0, 0).','Mira a dónde se movió el punto más bajo de la gráfica desde (0, 0).')}
  case 'graph-equation':return {before:es('Type each choice, one at a time.','Escribe cada opción, una a la vez.'),type:[q.choices[0]],after:es('The answer turns at the same point as the graph in the question.','La respuesta da vuelta en el mismo punto que la gráfica de la pregunta.')}
  case 'average-rate':return {before:es('Type the function. Then type the slope formula.','Escribe la función. Luego escribe la fórmula de la pendiente.'),type:[g[0],`\\frac{f(${d.t})-f(${d.s})}{${d.t}-${p(d.s)}}`],after:es('Desmos shows the value next to the second line.','Desmos muestra el valor junto a la segunda línea.')}
  case 'maximum-time':return {before:es('Use x for the time.','Usa x para el tiempo.'),type:[`y=-16x^2+${d.b}x+${d.c}`],after:es('Zoom out and tap the highest point. The first number is the time.','Aleja la vista y toca el punto más alto. El primer número es el tiempo.')}
  case 'log-equation':return {before:es('Graph each side of the equation.','Grafica cada lado de la ecuación.'),type:g[0].split('=').map(s=>`y=${s}`),after:es('Tap where the graphs cross. The first number of that point is the answer.','Toca donde se cruzan las gráficas. El primer número de ese punto es la respuesta.')}
  default:return null
 }
}

esRows(`ACT Pro Lab · Functions	Laboratorio ACT Pro · Funciones
ACT PRO · MODULE 3 OF 6	ACT PRO · MÓDULO 3 DE 6
FUNCTIONS	FUNCIONES
Module 3 champion! All five gold stars.	¡Campeón del módulo 3! Las cinco estrellas doradas.
Read function notation, find domain and range, move graphs, and use logarithms and sequences.	Lee la notación de funciones, halla dominio y rango, mueve gráficas y usa logaritmos y sucesiones.
Function notation	Notación de funciones
Domain and range	Dominio y rango
Moving graphs	Mover gráficas
Features of functions	Características de las funciones
Logarithms and sequences	Logaritmos y sucesiones
A graph on a grid from negative 8 to 8	Una gráfica en una cuadrícula de menos 8 a 8
ACT Functions: notation, composition, domain and range, shifting graphs, piecewise functions, average rate of change, maximum height, logarithms and sequences.	Funciones del ACT: notación, composición, dominio y rango, mover gráficas, funciones por partes, tasa de cambio promedio, altura máxima, logaritmos y sucesiones.`)
