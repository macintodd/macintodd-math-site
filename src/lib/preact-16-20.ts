// PreACT Practice Lab · Skills 16–20 (Round 4, December 19, 2026). Original question types parallel to PreACT questions
// 16–20: rational expressions, adding square roots, radical equations, powers of i and writing a system of inequalities.
// No test wording or numbers.
import {es,esRows} from './generated-spanish.ts'
import {finish,makeRandom,radical,type RoundQuestion} from './preact-rounds.ts'

export const round4Title='PreACT Practice Lab · Skills 16–20'
export const round4Eyebrow='PREACT MARCH MADNESS · ROUND 4'
export const round4Skill='Simplify rational expressions, add square roots, solve radical equations, find powers of i and write a system of inequalities.'
export const round4Skills=['Rational expressions','Adding square roots','Radical equations','Powers of i','Systems of inequalities']
export const round4Info=[
 {label:'Skills',value:'Five question types like PreACT questions 16–20: rational expressions, adding square roots, radical equations, powers of i and systems of inequalities from a word problem.'},
 {label:'Scoring',value:'Gold stars out of 5. Each correct answer in a row earns a blue star; three blue stars in a row on a skill become its permanent gold star. A miss resets only that skill’s run.'},
 {label:'Special Features',value:'New versions after misses, free navigation, worked feedback, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.'},
] as const
esRows(`PreACT Practice Lab · Skills 16–20	Laboratorio PreACT · Habilidades 16–20
PREACT MARCH MADNESS · ROUND 4	LOCURA DE MARZO PREACT · RONDA 4
Round 4 champion! All five gold stars.	¡Campeón de la ronda 4! Las cinco estrellas doradas.
Simplify rational expressions, add square roots, solve radical equations, find powers of i and write a system of inequalities.	Simplifica expresiones racionales, suma raíces cuadradas, resuelve ecuaciones radicales, halla potencias de i y escribe un sistema de desigualdades.
Rational expressions	Expresiones racionales
Adding square roots	Suma de raíces cuadradas
Radical equations	Ecuaciones radicales
Powers of i	Potencias de i
Systems of inequalities	Sistemas de desigualdades
Five question types like PreACT questions 16–20: rational expressions, adding square roots, radical equations, powers of i and systems of inequalities from a word problem.	Cinco tipos de preguntas como las preguntas 16–20 del PreACT: expresiones racionales, suma de raíces cuadradas, ecuaciones radicales, potencias de i y sistemas de desigualdades a partir de un problema verbal.
New versions after misses, free navigation, worked feedback, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.	Nuevas versiones después de un error, navegación libre, retroalimentación resuelta, papel de borrador, Desmos real, tiempo de Hoop Shot y reanudación local por siete días.`)

export type Round4Question=RoundQuestion<never>
const signed=(n:number)=>n<0?`-${-n}`:`+${n}`
const sys=(a:string,b:string)=>`\\begin{array}{l}${a}\\\\${b}\\end{array}`
const money=(n:number)=>n.toLocaleString('en-US')
/** i^n for n mod 4 = 0, 1, 2, 3 */
export const iPower=['1','i','-1','-i']

export function round4Question(topic:number,version:number,seed:number):Round4Question{
 const {next,pick,between,mode}=makeRandom(topic,version,seed,4)
 const q:Round4Question={id:`r4-${topic}-${version}-${seed}`,prompt:'',givens:[],choices:[],answer:0,solution:[],variant:'',data:{}}
 const rotate=next(4)

 if(topic===0){
  const m=mode(3),a=between(2,9),b=(v=>v>=a?v+1:v)(between(2,18))
  q.data={mode:m,a,b};q.variant=['multiply','add','multiply-coefficient'][m]
  q.prompt=es('Which of the following expressions is equivalent to the expression shown?','¿Cuál de las siguientes expresiones es equivalente a la expresión dada?')
  if(m===0){
   q.givens=[`\\frac{${a}}{x}\\left(\\frac{x+${b}}{x}\\right)`]
   q.solution=[es('Multiply the numerators and multiply the denominators.','Multiplica los numeradores y multiplica los denominadores.'),`\\frac{${a}(x+${b})}{x\\cdot x}`.replace(/^/,'$')+'$',
    es(`Distribute: $${a}(x+${b})=${a}x+${a*b}$, and $x\\cdot x=x^2$.`,`Distribuye: $${a}(x+${b})=${a}x+${a*b}$, y $x\\cdot x=x^2$.`)]
   return finish(q,`\\frac{${a}x+${a*b}}{x^2}`,[`\\frac{${a}x+${b}}{x^2}`,`\\frac{${a}x+${a*b}}{x}`,`\\frac{${a}x+${b}}{x}`,`\\frac{${a+b}}{x^2}`],rotate)
  }
  if(m===1){
   q.givens=[`\\frac{${a}}{x}+\\frac{${b}}{x^2}`]
   q.solution=[es('To add fractions, rewrite them with a common denominator. Here it is $x^2$.','Para sumar fracciones, escríbelas con un denominador común. Aquí es $x^2$.'),`$\\frac{${a}}{x}=\\frac{${a}x}{x^2}$`,`$\\frac{${a}x}{x^2}+\\frac{${b}}{x^2}=\\frac{${a}x+${b}}{x^2}$`]
   return finish(q,`\\frac{${a}x+${b}}{x^2}`,[`\\frac{${a+b}}{x^2}`,`\\frac{${a+b}}{x+x^2}`,`\\frac{${a}+${b}x}{x^2}`,`\\frac{${a*b}}{x^3}`],rotate)
  }
  const c=pick([2,3,5,7].filter(v=>a%v!==0&&b%v!==0).concat([11]).slice(0,3))
  q.givens=[`\\frac{${a}}{x}\\cdot\\frac{x${signed(-b)}}{${c}x}`]
  q.solution=[es('Multiply the numerators and multiply the denominators.','Multiplica los numeradores y multiplica los denominadores.'),
   es(`Numerator: $${a}(x-${b})=${a}x-${a*b}$. Denominator: $x\\cdot ${c}x=${c}x^2$.`,`Numerador: $${a}(x-${b})=${a}x-${a*b}$. Denominador: $x\\cdot ${c}x=${c}x^2$.`)]
  return finish(q,`\\frac{${a}x-${a*b}}{${c}x^2}`,[`\\frac{${a}x-${b}}{${c}x^2}`,`\\frac{${a}x-${a*b}}{${c}x}`,`\\frac{${a}x+${a*b}}{${c}x^2}`,`\\frac{x-${a*b}}{${c}x^2}`],rotate)
 }

 if(topic===1){
  // √(a²k) + √(b²k) + √(c²k) = (a+b+c)√k
  const m=mode(3),k=pick([2,3,5,6,7]),[a,b,c]=(()=>{for(;;){const v=[between(2,5),between(2,6),between(2,7)];if(new Set(v).size===3)return v}})()
  const r=(n:number)=>`\\sqrt{${n*n*k}}`,simp=(n:number)=>`${n}\\sqrt{${k}}`
  q.data={mode:m,k,a,b,c}
  if(m===0){
   q.variant='sum-of-three';q.givens=[`${r(a)}+${r(b)}+${r(c)}=\\,?`];const s=a+b+c
   q.prompt=es('What is the value of the expression in simplest form?','¿Cuál es el valor de la expresión en su forma más simple?')
   q.solution=[es(`Simplify each square root by taking out a perfect square factor: $\\sqrt{${a*a*k}}=\\sqrt{${a*a}\\cdot ${k}}=${simp(a)}$.`,`Simplifica cada raíz sacando un factor que sea cuadrado perfecto: $\\sqrt{${a*a*k}}=\\sqrt{${a*a}\\cdot ${k}}=${simp(a)}$.`),
    `$${simp(a)}+${simp(b)}+${simp(c)}$`,es(`Like radicals add like like terms: $${a}+${b}+${c}=${s}$, so the sum is $${s}\\sqrt{${k}}$.`,`Los radicales semejantes se suman como términos semejantes: $${a}+${b}+${c}=${s}$, así que la suma es $${s}\\sqrt{${k}}$.`)]
   const total=radical((a*a+b*b+c*c)*k).tex
   return finish(q,`${s}\\sqrt{${k}}`,[`${a*b*c}\\sqrt{${k}}`,`\\sqrt{${(a*a+b*b+c*c)*k}}`,total,`${s}\\sqrt{${3*k}}`,`${s+1}\\sqrt{${k}}`],rotate)
  }
  if(m===1){
   q.variant='sum-and-difference';const big=Math.max(a,b,c),[p1,p2]=[a,b,c].filter(v=>v!==big),s=big+p1-p2
   q.givens=[`${r(big)}+${r(p1)}-${r(p2)}=\\,?`]
   q.prompt=es('What is the value of the expression in simplest form?','¿Cuál es el valor de la expresión en su forma más simple?')
   q.solution=[es('Simplify each square root by taking out a perfect square factor.','Simplifica cada raíz sacando un factor que sea cuadrado perfecto.'),`$${simp(big)}+${simp(p1)}-${simp(p2)}$`,`$(${big}+${p1}-${p2})\\sqrt{${k}}=${s===1?'':s}\\sqrt{${k}}$`]
   const ans=`${s===1?'':s}\\sqrt{${k}}`
   return finish(q,ans,[`${big+p1+p2}\\sqrt{${k}}`,`\\sqrt{${(big*big+p1*p1-p2*p2)*k}}`,`${s}\\sqrt{${3*k}}`,`${s+2}\\sqrt{${k}}`,`${big*p1}\\sqrt{${k}}`].filter(x=>!x.includes('{-')&&!x.startsWith('-')&&!x.startsWith('0')),rotate)
  }
  q.variant='coefficient';const s=3*a+b
  q.givens=[`3${r(a)}+${r(b)}=\\,?`]
  q.prompt=es('What is the value of the expression in simplest form?','¿Cuál es el valor de la expresión en su forma más simple?')
  q.solution=[es('Simplify each square root first, then multiply by the coefficient.','Primero simplifica cada raíz y luego multiplica por el coeficiente.'),`$3${r(a)}=3\\cdot ${simp(a)}=${3*a}\\sqrt{${k}}$`,`$${3*a}\\sqrt{${k}}+${simp(b)}=${s}\\sqrt{${k}}$`]
  return finish(q,`${s}\\sqrt{${k}}`,[`${a+b}\\sqrt{${k}}`,`${3*(a+b)}\\sqrt{${k}}`,`${s}\\sqrt{${2*k}}`,`\\sqrt{${(9*a*a+b*b)*k}}`],rotate)
 }

 if(topic===2){
  const m=mode(3)
  if(m===0){
   // √(x − a) + b = c
   const a=between(2,9),b=between(1,6),c=b+between(2,6),x=(c-b)**2+a
   q.variant='plus-constant';q.data={mode:m,a,b,c,x};q.givens=[`\\sqrt{x-${a}}+${b}=${c}`]
   q.prompt=es('What is the solution to the equation?','¿Cuál es la solución de la ecuación?')
   q.solution=[es(`Get the square root alone: $\\sqrt{x-${a}}=${c-b}$`,`Deja la raíz sola: $\\sqrt{x-${a}}=${c-b}$`),es(`Square both sides: $x-${a}=${(c-b)**2}$`,`Eleva ambos lados al cuadrado: $x-${a}=${(c-b)**2}$`),`$x=${x}$`,
    es(`Check: $\\sqrt{${x}-${a}}+${b}=${c-b}+${b}=${c}$`,`Comprobación: $\\sqrt{${x}-${a}}+${b}=${c-b}+${b}=${c}$`)]
   return finish(q,String(x),[String(c-b+a),String((c+b)**2+a),String((c-b)**2-a),String(c*c+a),String(c*c-b+a)].filter(v=>Number(v)>0),rotate,'numeric')
  }
  if(m===1){
   // √(px + a) = c
   let p=0,a=0,c=0,x=0;for(;;){p=between(2,5);c=between(3,9);x=between(2,15);a=c*c-p*x;if(a!==0&&Math.abs(a)<40)break}
   q.variant='coefficient-inside';q.data={mode:m,p,a,c,x};q.givens=[`\\sqrt{${p}x${signed(a)}}=${c}`]
   q.prompt=es('What is the solution to the equation?','¿Cuál es la solución de la ecuación?')
   q.solution=[es(`Square both sides: $${p}x${signed(a)}=${c*c}$`,`Eleva ambos lados al cuadrado: $${p}x${signed(a)}=${c*c}$`),`$${p}x=${c*c-a}$`,`$x=${x}$`]
   const w=[(c-a)/p,(c*c+a)/p,c*c-a,(c*c-a)/p+1,(2*c-a)/p].filter(v=>Number.isInteger(v)&&v>0&&v!==x).map(String)
   return finish(q,String(x),[...w,String(x+2),String(x+3)],rotate,'numeric')
  }
  // k√(x + a) = c
  let k=0,a=0,c=0,x=0;for(;;){k=between(2,4);const r=between(2,6);c=k*r;a=between(1,9);x=r*r-a;if(x>0)break}
  q.variant='coefficient-outside';q.data={mode:m,k,a,c,x};q.givens=[`${k}\\sqrt{x+${a}}=${c}`]
  q.prompt=es('What is the solution to the equation?','¿Cuál es la solución de la ecuación?')
  const r=c/k
  q.solution=[es(`Divide both sides by $${k}$: $\\sqrt{x+${a}}=${r}$`,`Divide ambos lados entre $${k}$: $\\sqrt{x+${a}}=${r}$`),es(`Square both sides: $x+${a}=${r*r}$`,`Eleva ambos lados al cuadrado: $x+${a}=${r*r}$`),`$x=${x}$`]
  return finish(q,String(x),[String(c*c-a),String(r-a>0?r-a:r+a),String(r*r+a),String((c*c)/k-a),String(x+1)].filter(v=>Number(v)>0&&Number.isInteger(Number(v))),rotate,'numeric')
 }

 if(topic===3){
  // powers of i repeat every 4: i, −1, −i, 1
  const m=mode(3),n=between(5,99)
  const cycle=es('Powers of $i$ repeat every 4: $i^1=i$, $i^2=-1$, $i^3=-i$, $i^4=1$.','Las potencias de $i$ se repiten cada 4: $i^1=i$, $i^2=-1$, $i^3=-i$, $i^4=1$.')
  if(m===0){
   q.variant='single-power';q.data={mode:m,n};q.givens=[`i^{${n}}`]
   q.prompt=es('Given that $i$ is the imaginary unit, which of the following is equal to the expression shown?','Si $i$ es la unidad imaginaria, ¿cuál de las siguientes es igual a la expresión dada?')
   q.solution=[cycle,es(`Divide the exponent by 4: $${n}=4\\cdot ${Math.floor(n/4)}+${n%4}$.`,`Divide el exponente entre 4: $${n}=4\\cdot ${Math.floor(n/4)}+${n%4}$.`),`$i^{${n}}=i^{${n%4}}=${iPower[n%4]}$`]
   q.choices=[...iPower];q.answer=q.choices.indexOf(iPower[n%4]);return q
  }
  if(m===1){
   const k=between(3,60),e=n+k
   q.variant='product';q.data={mode:m,n,k};q.givens=[`i^{${n}}\\cdot i^{${k}}`]
   q.prompt=es('Given that $i$ is the imaginary unit, which of the following is equal to the expression shown?','Si $i$ es la unidad imaginaria, ¿cuál de las siguientes es igual a la expresión dada?')
   q.solution=[es(`When you multiply powers with the same base, add the exponents: $i^{${n}}\\cdot i^{${k}}=i^{${e}}$.`,`Al multiplicar potencias de la misma base, se suman los exponentes: $i^{${n}}\\cdot i^{${k}}=i^{${e}}$.`),cycle,es(`$${e}=4\\cdot ${Math.floor(e/4)}+${e%4}$, so $i^{${e}}=${iPower[e%4]}$.`,`$${e}=4\\cdot ${Math.floor(e/4)}+${e%4}$, así que $i^{${e}}=${iPower[e%4]}$.`)]
   q.choices=[...iPower];q.answer=q.choices.indexOf(iPower[e%4]);return q
  }
  const k=between(5,99),sum=(()=>{const re=[1,0,-1,0],im=[0,1,0,-1],r=re[n%4]+re[k%4],i=im[n%4]+im[k%4];const part=(v:number,s:string)=>v===0?'':v===1?s:v===-1?`-${s}`:`${v}${s}`;const real=r===0?'':String(r),imag=part(i,'i');return real&&imag?`${real}${imag.startsWith('-')?'':'+'}${imag}`:real||imag||'0'})()
  q.variant='sum';q.data={mode:m,n,k};q.givens=[`i^{${n}}+i^{${k}}`]
  q.prompt=es('Given that $i$ is the imaginary unit, which of the following is equal to the expression shown?','Si $i$ es la unidad imaginaria, ¿cuál de las siguientes es igual a la expresión dada?')
  q.solution=[cycle,`$i^{${n}}=${iPower[n%4]},\\quad i^{${k}}=${iPower[k%4]}$`,`$${iPower[n%4]}+(${iPower[k%4]})=${sum}$`]
  return finish(q,sum,['0','2','-2','1+i','1-i','-1+i','-1-i','2i','-2i',`i^{${n+k}}`].filter(v=>v!==sum),rotate)
 }

 // topic 4: system of inequalities from a word problem
 const contexts=[
  {en:['A theater manager must decide what prices to charge for adult and child tickets for an upcoming show.','tickets','adult','child','ticket'],sp:['El gerente de un teatro debe decidir qué precios cobrar por los boletos de adulto y de niño para una función próxima.','boletos','adulto','niño','boleto'],v:['A','C']},
  {en:['A school club must set prices for student and guest passes to a dance.','passes','guest','student','pass'],sp:['Un club escolar debe fijar precios para los pases de invitado y de estudiante para un baile.','pases','invitado','estudiante','pase'],v:['G','S']},
  {en:['A youth league must set prices for full-season and single-game passes.','passes','full-season','single-game','pass'],sp:['Una liga juvenil debe fijar precios para los pases de temporada completa y de un solo partido.','pases','temporada completa','un solo partido','pase'],v:['F','S']},
 ]
 const c=pick(contexts),m=mode(2),[X,Y]=c.v,[intro,things,kx,ky,one]=c.en,[introSp,thingsSp,kxSp,kySp]=c.sp
 const parts=pick([[1,3],[1,2],[2,3],[1,4],[3,5]]),unit=pick([20,30,40,60]),total=unit*(parts[0]+parts[1]),nx=unit*parts[0],ny=unit*parts[1]
 const R=pick([1500,1800,2100,2400,2700,3000]),mult=pick([1.5,1.6,1.7,1.8,2.5]),diff=pick([2,3,4,5,6])
 q.data={mode:m,total,nx,ny,R,mult,diff};q.variant=['multiple-and-revenue','difference-and-revenue'][m]
 const ratio=`${parts[0]}:${parts[1]}`
 const rule1en=m===0?`The ${kx} price must be no more than ${mult} times the ${ky} price.`:`The ${kx} price must be at least $${diff} more than the ${ky} price.`
 const rule1sp=m===0?`El precio de ${kxSp} no debe ser más de ${mult} veces el precio de ${kySp}.`:`El precio de ${kxSp} debe ser al menos $${diff} mayor que el precio de ${kySp}.`
 // the dollar sign inside a sentence would split math, so money uses the word dollars
 const r1en=rule1en.replace(`$${diff}`,`${diff} dollars`),r1sp=rule1sp.replace(`$${diff}`,`${diff} dólares`)
 q.prompt=es(`${intro} A total of ${total} ${things} are expected to be sold, and the ratio of ${kx} to ${ky} ${things} sold is expected to be ${ratio}. ${r1en} The total money from sales must be at least ${money(R)} dollars. Let $${X}$ be the ${kx} price and $${Y}$ the ${ky} price, in dollars. Which system of inequalities represents these conditions?`,
  `${introSp} Se espera vender un total de ${total} ${thingsSp}, y se espera que la razón entre ${thingsSp} de ${kxSp} y de ${kySp} vendidos sea ${ratio}. ${r1sp} El dinero total de las ventas debe ser al menos ${money(R)} dólares. Sea $${X}$ el precio de ${kxSp} y $${Y}$ el precio de ${kySp}, en dólares. ¿Qué sistema de desigualdades representa estas condiciones?`)
 void one
 const first=m===0?`${X}\\le ${mult}${Y}`:`${X}\\ge ${Y}+${diff}`,flipped=m===0?`${X}\\ge ${mult}${Y}`:`${X}\\le ${Y}+${diff}`
 const rev=(a:number,b:number,rel:string)=>`${a}${X}+${b}${Y}${rel}${money(R).replace(',','{,}')}`
 q.solution=[es(`Split the ${total} ${things} in the ratio ${ratio}: $${total}\\cdot\\frac{${parts[0]}}{${parts[0]+parts[1]}}=${nx}$ ${kx} and $${total}\\cdot\\frac{${parts[1]}}{${parts[0]+parts[1]}}=${ny}$ ${ky}.`,
   `Reparte los ${total} ${thingsSp} en la razón ${ratio}: $${total}\\cdot\\frac{${parts[0]}}{${parts[0]+parts[1]}}=${nx}$ de ${kxSp} y $${total}\\cdot\\frac{${parts[1]}}{${parts[0]+parts[1]}}=${ny}$ de ${kySp}.`),
  es(m===0?`"No more than" means $\\le$: $${first}$`:`"At least" means $\\ge$: $${first}$`,m===0?`"No más de" significa $\\le$: $${first}$`:`"Al menos" significa $\\ge$: $${first}$`),
  es(`Money from sales is (number sold)(price), and "at least" means $\\ge$: $${rev(nx,ny,'\\ge ')}$`,`El dinero de las ventas es (cantidad vendida)(precio), y "al menos" significa $\\ge$: $${rev(nx,ny,'\\ge ')}$`)]
 const correct=sys(first,rev(nx,ny,'\\ge '));q.wide=true
 return finish(q,correct,[sys(first,rev(ny,nx,'\\ge ')),sys(flipped,rev(nx,ny,'\\le ')),sys(flipped,rev(ny,nx,'\\le ')),sys(first,rev(nx,ny,'\\le '))],rotate)
}
