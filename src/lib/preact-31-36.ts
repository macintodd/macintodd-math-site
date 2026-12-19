// PreACT Practice Lab · Skills 31–36 (Round 7, December 19, 2026). Original question types parallel to PreACT questions
// 31–36: congruent polygons, the sum (or product) of the solutions of a squared equation, a sphere inscribed in a cube,
// the meaning of the numbers in an exponential model, composition of functions and dividing a polynomial.
// No test wording, numbers or diagrams. This round has six skills.
import {es,esRows} from './generated-spanish.ts'
import {finish,gcd,makeRandom,type RoundQuestion} from './preact-rounds.ts'

export const round7Title='PreACT Practice Lab · Skills 31–36'
export const round7Eyebrow='PREACT MARCH MADNESS · ROUND 7'
export const round7Skill='Use congruent polygons, find the sum of the solutions of an equation, relate a sphere to the cube around it, interpret an exponential model, compose functions and divide polynomials.'
export const round7Skills=['Congruent polygons','Sum of the solutions','Sphere in a cube','Exponential models','Composite functions','Dividing polynomials']
export const round7Info=[
 {label:'Skills',value:'Six question types like PreACT questions 31–36: congruent polygons, the sum of the solutions of an equation, a sphere inscribed in a cube, the meaning of the numbers in an exponential model, composite functions and dividing polynomials.'},
 {label:'Scoring',value:'Gold stars out of 6. Each correct answer in a row earns a blue star; three blue stars in a row on a skill become its permanent gold star. A miss resets only that skill’s run.'},
 {label:'Special Features',value:'New versions after misses, free navigation, worked feedback, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.'},
] as const
esRows(`PreACT Practice Lab · Skills 31–36	Laboratorio PreACT · Habilidades 31–36
PREACT MARCH MADNESS · ROUND 7	LOCURA DE MARZO PREACT · RONDA 7
Round 7 champion! All six gold stars.	¡Campeón de la ronda 7! Las seis estrellas doradas.
Six skills. Three in a row.	Seis habilidades. Tres seguidas.
Get a gold star on all 6 skills!	¡Gana una estrella dorada en las 6 habilidades!
Six gold stars. All six skills secured!	Seis estrellas doradas. ¡Las seis habilidades dominadas!
All six skills secured.	Las seis habilidades dominadas.
All six gold stars.	Las seis estrellas doradas.
Use congruent polygons, find the sum of the solutions of an equation, relate a sphere to the cube around it, interpret an exponential model, compose functions and divide polynomials.	Usa polígonos congruentes, halla la suma de las soluciones de una ecuación, relaciona una esfera con el cubo que la rodea, interpreta un modelo exponencial, compón funciones y divide polinomios.
Congruent polygons	Polígonos congruentes
Sum of the solutions	Suma de las soluciones
Sphere in a cube	Esfera en un cubo
Exponential models	Modelos exponenciales
Composite functions	Funciones compuestas
Dividing polynomials	División de polinomios
Six question types like PreACT questions 31–36: congruent polygons, the sum of the solutions of an equation, a sphere inscribed in a cube, the meaning of the numbers in an exponential model, composite functions and dividing polynomials.	Seis tipos de preguntas como las preguntas 31–36 del PreACT: polígonos congruentes, suma de las soluciones de una ecuación, una esfera inscrita en un cubo, el significado de los números de un modelo exponencial, funciones compuestas y división de polinomios.
Gold stars out of 6. Each correct answer in a row earns a blue star; three blue stars in a row on a skill become its permanent gold star. A miss resets only that skill’s run.	Estrellas doradas de 6. Cada respuesta correcta seguida gana una estrella azul; tres estrellas azules seguidas en una habilidad se convierten en su estrella dorada permanente. Un error reinicia solo la racha de esa habilidad.
New versions after misses, free navigation, worked feedback, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.	Nuevas versiones después de un error, navegación libre, retroalimentación resuelta, papel de borrador, Desmos real, tiempo de Hoop Shot y reanudación local por siete días.`)

export type Round7Question=RoundQuestion<never>
const signed=(n:number)=>n<0?`-${-n}`:`+${n}`
/** Reduced signed fraction as TeX: -\frac{5}{2}, 3, or 0. */
export function sfrac(n:number,d:number){if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;n/=g;d/=g;return d===1?String(n):`${n<0?'-':''}\\frac{${Math.abs(n)}}{${d}}`}
const term=(c:number,v:string,first:boolean)=>{const s=c<0?'-':first?'':'+',a=Math.abs(c);return `${s}${a===1&&v?'':a}${v}`}
/** p v^2 + b v + c, skipping zero terms. */
export const quad=(p:number,b:number,c:number,v:string)=>[term(p,`${v}^2`,true),b?term(b,v,false):'',c?term(c,'',false):''].join('')
const lin=(p:number,q:number,v:string)=>`${term(p,v,true)}${q?signed(q):''}`
const piT=(n:number,d:number)=>{const f=sfrac(n,d);return f==='1'?'\\pi':`${f}\\pi`}

type Context={en:string;cap:string;sp:string;spCap:string;f:string;unit:string;units:string;unitSp:string;unitsSp:string;grow:boolean;multiplier:boolean}
const contexts:Context[]=[
 {en:'population of bacteria in a lab dish',cap:'The population of bacteria',sp:'la población de bacterias en un plato de laboratorio',spCap:'La población de bacterias',f:'P',unit:'hour',units:'hours',unitSp:'hora',unitsSp:'horas',grow:true,multiplier:true},
 {en:'number of followers of a new online account',cap:'The number of followers',sp:'el número de seguidores de una cuenta nueva en línea',spCap:'El número de seguidores',f:'N',unit:'week',units:'weeks',unitSp:'semana',unitsSp:'semanas',grow:true,multiplier:true},
 {en:'balance, in dollars, of a savings account',cap:'The balance',sp:'el saldo, en dólares, de una cuenta de ahorros',spCap:'El saldo',f:'B',unit:'year',units:'years',unitSp:'año',unitsSp:'años',grow:true,multiplier:false},
 {en:'value, in dollars, of a used car',cap:'The value of the car',sp:'el valor, en dólares, de un auto usado',spCap:'El valor del auto',f:'V',unit:'year',units:'years',unitSp:'año',unitsSp:'años',grow:false,multiplier:false},
 {en:'amount of medicine, in milligrams, in a patient’s blood',cap:'The amount of medicine',sp:'la cantidad de medicina, en miligramos, en la sangre de un paciente',spCap:'La cantidad de medicina',f:'A',unit:'hour',units:'hours',unitSp:'hora',unitsSp:'horas',grow:false,multiplier:true},
]

export function round7Question(topic:number,version:number,seed:number):Round7Question{
 const {next,pick,between,mode}=makeRandom(topic,version,seed,7)
 const q:Round7Question={id:`r7-${topic}-${version}-${seed}`,prompt:'',givens:[],choices:[],answer:0,solution:[],variant:'',data:{}}
 const rotate=next(4)

 if(topic===0){
  const m=mode(3)
  if(m===0){
   // ABCD ≅ PQRS; DA comes from the perimeter, and SP corresponds to DA.
   const k=between(2,4),x=between(2,9),c0=between(-5,8)||3,d=k*x+c0
   const a=between(5,14),b=between(5,14),c=between(5,14),P=a+b+c+d,unit=pick([{en:'inches',sp:'pulgadas'},{en:'centimeters',sp:'centímetros'}])
   q.data={mode:m,k,x,c0,a,b,c,P};q.variant='perimeter'
   q.prompt=es(`Quadrilateral $ABCD$ is congruent to quadrilateral $PQRS$, with the vertices in that order. In $ABCD$, $AB=${a}$, $BC=${b}$ and $CD=${c}$ ${unit.en}. The perimeter of $PQRS$ is $${P}$ ${unit.en}, and $SP=${lin(k,c0,'x')}$ ${unit.en}. What is the value of $x$?`,
    `El cuadrilátero $ABCD$ es congruente con el cuadrilátero $PQRS$, con los vértices en ese orden. En $ABCD$, $AB=${a}$, $BC=${b}$ y $CD=${c}$ ${unit.sp}. El perímetro de $PQRS$ es $${P}$ ${unit.sp} y $SP=${lin(k,c0,'x')}$ ${unit.sp}. ¿Cuál es el valor de $x$?`)
   q.solution=[es('Congruent polygons have equal perimeters and equal corresponding sides.','Los polígonos congruentes tienen perímetros iguales y lados correspondientes iguales.'),
    es(`$DA=${P}-${a}-${b}-${c}=${d}$, and $\\overline{SP}$ corresponds to $\\overline{DA}$.`,`$DA=${P}-${a}-${b}-${c}=${d}$, y $\\overline{SP}$ corresponde a $\\overline{DA}$.`),
    `$${lin(k,c0,'x')}=${d}\\ \\Rightarrow\\ ${k}x=${d-c0}\\ \\Rightarrow\\ x=${x}$`]
   return finish(q,String(x),[String(d),sfrac(d+c0,k),sfrac(P-c0,k),sfrac(d,k),String(x+1),String(x-1)],rotate,'numeric')
  }
  // corresponding sides or angles written as expressions
  const p=between(3,6),r=between(1,p-1),x=between(3,12),qq=between(-6,9)||2,s=(p-r)*x+qq
  if(m===1){
   const AB=p*x+qq
   q.data={mode:m,p,r,x,q:qq,s,AB};q.variant='side'
   q.prompt=es(`$\\triangle ABC\\cong\\triangle DEF$. If $AB=${lin(p,qq,'x')}$ and $DE=${lin(r,s,'x')}$, what is the length of $\\overline{AB}$?`,`$\\triangle ABC\\cong\\triangle DEF$. Si $AB=${lin(p,qq,'x')}$ y $DE=${lin(r,s,'x')}$, ¿cuál es la longitud de $\\overline{AB}$?`)
   q.solution=[es('Corresponding parts of congruent triangles are equal, so $\\overline{AB}$ and $\\overline{DE}$ have the same length.','Las partes correspondientes de triángulos congruentes son iguales, así que $\\overline{AB}$ y $\\overline{DE}$ tienen la misma longitud.'),
    `$${lin(p,qq,'x')}=${lin(r,s,'x')}\\ \\Rightarrow\\ ${p-r===1?'':p-r}x=${s-qq}\\ \\Rightarrow\\ x=${x}$`,es(`$AB=${p}(${x})${signed(qq)}=${AB}$ (the question asks for the length, not $x$).`,`$AB=${p}(${x})${signed(qq)}=${AB}$ (la pregunta pide la longitud, no $x$).`)]
   return finish(q,String(AB),[String(x),String(p*x),String(AB+p),String(r*x),String(AB-r),String(AB+1)].filter(v=>Number(v)>0),rotate,'numeric')
  }
  const P2=pick([2,3]),R2=1,X=between(8,25),Q2=between(5,25),S2=(P2-R2)*X+Q2 // angles stay under 180
  const ang=P2*X+Q2
  if(ang>=170)return round7Question(topic,version+100,seed)
  q.data={mode:m,p:P2,r:R2,x:X,q:Q2,s:S2,angle:ang};q.variant='angle'
  q.prompt=es(`Pentagon $JKLMN$ is congruent to pentagon $VWXYZ$, with the vertices in that order. The measure of $\\angle K$ is $(${lin(P2,Q2,'x')})^\\circ$ and the measure of $\\angle W$ is $(${lin(R2,S2,'x')})^\\circ$. What is the value of $x$?`,
   `El pentágono $JKLMN$ es congruente con el pentágono $VWXYZ$, con los vértices en ese orden. La medida de $\\angle K$ es $(${lin(P2,Q2,'x')})^\\circ$ y la medida de $\\angle W$ es $(${lin(R2,S2,'x')})^\\circ$. ¿Cuál es el valor de $x$?`)
  q.solution=[es('$\\angle K$ and $\\angle W$ are in the same position, so they are corresponding angles with equal measures.','$\\angle K$ y $\\angle W$ están en la misma posición, así que son ángulos correspondientes con medidas iguales.'),
   `$${lin(P2,Q2,'x')}=${lin(R2,S2,'x')}\\ \\Rightarrow\\ ${P2-R2===1?'':P2-R2}x=${S2-Q2}\\ \\Rightarrow\\ x=${X}$`]
  return finish(q,String(X),[String(ang),sfrac(S2+Q2,P2-R2),sfrac(S2-Q2,P2+R2),sfrac(S2,P2),String(X+2),String(X-2)],rotate,'numeric')
 }

 if(topic===1){
  // k(v+h)^2 - c = d with integer solutions -h ± r
  const m=mode(3),v=pick(['x','y','n']),k=pick([1,1,2,3]),r=between(2,12),h=pick([-1,1])*between(1,9),c=between(1,30),d=k*r*r-c
  if(d===0||r===Math.abs(h))return round7Question(topic,version+100,seed)
  const lo=-h-r,hi=-h+r,given=`${k===1?'':k}(${v}${signed(h)})^2${signed(-c)}=${d}`
  q.givens=[given];q.data={mode:m,k,r,h,c,d,v};q.variant=['sum','product','solutions'][m]
  q.prompt=m===0?es('What is the sum of the solutions of the equation shown?','¿Cuál es la suma de las soluciones de la ecuación dada?')
   :m===1?es('What is the product of the solutions of the equation shown?','¿Cuál es el producto de las soluciones de la ecuación dada?')
   :es('What are the solutions of the equation shown?','¿Cuáles son las soluciones de la ecuación dada?')
  q.solution=[`$${k===1?'':k}(${v}${signed(h)})^2=${d+c}$`,...(k===1?[]:[`$(${v}${signed(h)})^2=${(d+c)/k}$`]),
   es(`Take the square root of both sides, remembering $\\pm$: $${v}${signed(h)}=\\pm ${r}$.`,`Saca la raíz cuadrada de ambos lados, sin olvidar el $\\pm$: $${v}${signed(h)}=\\pm ${r}$.`),
   es(`$${v}=${-h}+${r}=${hi}$ or $${v}=${-h}-${r}=${lo}$`,`$${v}=${-h}+${r}=${hi}$ o $${v}=${-h}-${r}=${lo}$`),
   ...(m===0?[`$${hi}+(${lo})=${hi+lo}$`]:m===1?[`$${hi}\\cdot(${lo})=${hi*lo}$`]:[])]
  if(m===0)return finish(q,String(lo+hi),[String(2*h),String(-h),String(2*r),String(h-r),String(-h+r),String(-2*h+1)],rotate,'numeric')
  if(m===1)return finish(q,String(lo*hi),[String(r*r-h*h),String(h*h+r*r),String(-(d+c)),String(-(h*h+r*r)),String(lo*hi+1)].filter((val,i,all)=>all.indexOf(val)===i),rotate,'numeric')
  q.textChoices=true
  const pair=(a:number,b:number)=>es(`$${Math.min(a,b)}$ and $${Math.max(a,b)}$`,`$${Math.min(a,b)}$ y $${Math.max(a,b)}$`)
  const r2=(d+c)/k
  return finish(q,pair(lo,hi),[pair(h-r,h+r),pair(-h-r2,-h+r2),pair(-r,r),pair(-h,-h+2*r),pair(lo-1,hi+1)],rotate)
 }

 if(topic===2){
  const m=mode(3),r=between(2,7),s=2*r,unit=pick([{en:'centimeters',sp:'centímetros'},{en:'inches',sp:'pulgadas'},{en:'meters',sp:'metros'}])
  q.data={mode:m,r,s};q.variant=['sphere-volume','sphere-area','cube-volume'][m]
  const intro='A sphere is inscribed in a cube, so the sphere touches all 6 faces of the cube.',introSp='Una esfera está inscrita en un cubo, así que la esfera toca las 6 caras del cubo.'
  const key=es(`The sphere’s diameter equals the cube’s edge: edge $=${s}$, radius $=${r}$.`,`El diámetro de la esfera es igual a la arista del cubo: arista $=${s}$, radio $=${r}$.`)
  if(m===0){
   q.prompt=es(`${intro} The volume of the cube is $${s**3}$ cubic ${unit.en}. What is the volume, in cubic ${unit.en}, of the sphere?`,`${introSp} El volumen del cubo es $${s**3}$ ${unit.sp} cúbicos. ¿Cuál es el volumen, en ${unit.sp} cúbicos, de la esfera?`)
   q.solution=[`$s^3=${s**3}\\ \\Rightarrow\\ s=${s}$`,key,`$V=\\frac{4}{3}\\pi r^3=\\frac{4}{3}\\pi(${r})^3=${piT(4*r**3,3)}$`]
   return finish(q,piT(4*r**3,3),[piT(4*s**3,3),piT(4*r*r,1),piT(r**3,1),piT(s**3,1),piT(4*r**3,1)],rotate)
  }
  if(m===1){
   q.prompt=es(`${intro} The surface area of the cube is $${6*s*s}$ square ${unit.en}. What is the surface area, in square ${unit.en}, of the sphere?`,`${introSp} El área superficial del cubo es $${6*s*s}$ ${unit.sp} cuadrados. ¿Cuál es el área superficial, en ${unit.sp} cuadrados, de la esfera?`)
   q.solution=[es(`A cube has 6 square faces: $6s^2=${6*s*s}\\ \\Rightarrow\\ s^2=${s*s}\\ \\Rightarrow\\ s=${s}$`,`Un cubo tiene 6 caras cuadradas: $6s^2=${6*s*s}\\ \\Rightarrow\\ s^2=${s*s}\\ \\Rightarrow\\ s=${s}$`),key,`$SA=4\\pi r^2=4\\pi(${r})^2=${piT(4*r*r,1)}$`]
   return finish(q,piT(4*r*r,1),[piT(4*s*s,1),piT(r*r,1),piT(6*s*s,1),piT(4*r**3,3),piT(2*r*r,1)],rotate)
  }
  q.prompt=es(`${intro} The volume of the sphere is $${piT(4*r**3,3)}$ cubic ${unit.en}. What is the volume, in cubic ${unit.en}, of the cube?`,`${introSp} El volumen de la esfera es $${piT(4*r**3,3)}$ ${unit.sp} cúbicos. ¿Cuál es el volumen, en ${unit.sp} cúbicos, del cubo?`)
  q.solution=[`$\\frac{4}{3}\\pi r^3=${piT(4*r**3,3)}\\ \\Rightarrow\\ r^3=${r**3}\\ \\Rightarrow\\ r=${r}$`,key,`$V=s^3=${s}^3=${s**3}$`]
  return finish(q,String(s**3),[String(r**3),String(6*s*s),String(2*r**3),String(4*r**3),String(s*s)],rotate,'numeric')
 }

 if(topic===3){
  const m=mode(3),ctx=pick(m===0?contexts.filter(c=>c.multiplier):contexts),a=pick([5,8,12,20,40,150,300,500])
  const pct=pick([2,4,5,6,8,12,15,20,25]),mult=ctx.grow?pick([2,3,1.5,2.5,3.5,4]):pick([0.5,0.75,0.25])
  const b=m===0?mult:m===1?Number((ctx.grow?1+pct/100:1-pct/100).toFixed(2)):(ctx.multiplier?mult:Number((ctx.grow?1+pct/100:1-pct/100).toFixed(2)))
  const A=ctx.en.startsWith('balance')||ctx.en.startsWith('value')?a*100:a
  const model=`${ctx.f}(t)=${A}\\left(${b}^{t}\\right)`
  q.textChoices=true;q.wide=true;q.data={mode:m,b,A,pct,grow:ctx.grow,f:ctx.f};q.variant=['multiplier','percent','start'][m]
  const ask=m===2?A:b
  q.prompt=es(`The function $${model}$ models the ${ctx.en}, where $t$ is the number of ${ctx.units} since the start. Which statement best describes the meaning of the number $${ask}$ in this function?`,
   `La función $${model}$ modela ${ctx.sp}, donde $t$ es el número de ${ctx.unitsSp} desde el inicio. ¿Qué enunciado describe mejor el significado del número $${ask}$ en esta función?`)
  const S=(en:string,sp:string)=>es(`${ctx.cap} ${en}`,`${ctx.spCap} ${sp}`)
  const each=`each ${ctx.unit}.`,cada=`cada ${ctx.unitSp}.`
  const shape=es(`In $f(t)=a\\left(b^{t}\\right)$, $a$ is the starting amount (the value when $t=0$) and $b$ is what the amount is multiplied by each time $t$ goes up by $1$.`,`En $f(t)=a\\left(b^{t}\\right)$, $a$ es la cantidad inicial (el valor cuando $t=0$) y $b$ es el número por el que se multiplica la cantidad cada vez que $t$ aumenta $1$.`)
  if(m===0){
   q.solution=[shape,es(`So the amount is multiplied by $${b}$ ${each}`,`Así que la cantidad se multiplica por $${b}$ ${cada}`)]
   return finish(q,S(`is multiplied by $${b}$ ${each}`,`se multiplica por $${b}$ ${cada}`),[S(`increases by $${b}$ ${each}`,`aumenta $${b}$ ${cada}`),S(`at the start is $${b}$.`,`al inicio es $${b}$.`),S(`is multiplied by $${b}$ after $${A}$ ${ctx.units}.`,`se multiplica por $${b}$ después de $${A}$ ${ctx.unitsSp}.`)],rotate)
  }
  if(m===1){
   const up=ctx.grow,P=pct,rest=100-pct
   q.solution=[shape,ctx.grow?es(`$${b}=1+${(P/100).toFixed(2)}$: each ${ctx.unit} the amount keeps all of itself plus $${P}\\%$ more, an increase of $${P}\\%$.`,`$${b}=1+${(P/100).toFixed(2)}$: cada ${ctx.unitSp} la cantidad conserva todo lo que tenía más un $${P}\\%$, un aumento del $${P}\\%$.`)
    :es(`$${b}=1-${(P/100).toFixed(2)}$: each ${ctx.unit} the amount keeps $${rest}\\%$ of itself, a decrease of $${P}\\%$.`,`$${b}=1-${(P/100).toFixed(2)}$: cada ${ctx.unitSp} la cantidad conserva el $${rest}\\%$, una disminución del $${P}\\%$.`)]
   const inc=(n:string)=>S(`increases by $${n}\\%$ ${each}`,`aumenta un $${n}\\%$ ${cada}`),dec=(n:string)=>S(`decreases by $${n}\\%$ ${each}`,`disminuye un $${n}\\%$ ${cada}`)
   return up?finish(q,inc(String(P)),[inc(String(b)),inc(String(Math.round(b*100))),dec(String(P))],rotate)
    :finish(q,dec(String(P)),[dec(String(rest)),dec(String(b)),inc(String(P))],rotate)
  }
  q.solution=[shape,es(`When $t=0$: $${ctx.f}(0)=${A}\\left(${b}^{0}\\right)=${A}\\cdot 1=${A}$, the starting amount.`,`Cuando $t=0$: $${ctx.f}(0)=${A}\\left(${b}^{0}\\right)=${A}\\cdot 1=${A}$, la cantidad inicial.`)]
  return finish(q,S(`at the start is $${A}$.`,`al inicio es $${A}$.`),[S(`after one ${ctx.unit} is $${A}$.`,`después de ${ctx.unitSp==='año'?'un':'una'} ${ctx.unitSp} es $${A}$.`),S(`increases by $${A}$ ${each}`,`aumenta $${A}$ ${cada}`),S(`is multiplied by $${A}$ ${each}`,`se multiplica por $${A}$ ${cada}`)],rotate)
 }

 if(topic===4){
  const m=mode(3),a=pick([-1,1])*between(1,9),b=pick([-5,-4,-3,-2,2,3,4,5]),c=pick([-1,1])*between(1,15)
  const v=pick(['r','k','t'])
  if(m<2){
   q.data={mode:m,a,b,c};q.variant=m===0?'f-of-g':'g-of-f'
   const fx=`f(x)=x${signed(a)}`,gx=`g(x)=${b}x`
   const outer=m===0?'f(g':'g(f'
   q.prompt=es(`Given $${fx}$ and $${gx}$, what is the value of $${v}$ if $${outer}(${v}))=${c}$?`,`Dadas $${fx}$ y $${gx}$, ¿cuál es el valor de $${v}$ si $${outer}(${v}))=${c}$?`)
   if(m===0){
    q.solution=[es(`Work from the inside out: $g(${v})=${b}${v}$, then $f(${b}${v})=${b}${v}${signed(a)}$.`,`Trabaja de adentro hacia afuera: $g(${v})=${b}${v}$, luego $f(${b}${v})=${b}${v}${signed(a)}$.`),`$${b}${v}${signed(a)}=${c}\\ \\Rightarrow\\ ${b}${v}=${c-a}\\ \\Rightarrow\\ ${v}=${sfrac(c-a,b)}$`]
    return finish(q,sfrac(c-a,b),[sfrac(c+a,b),sfrac(c-a,-b),sfrac(c-a*b,b),String(b*c+a),sfrac(c,b)],rotate,'numeric')
   }
   q.solution=[es(`Work from the inside out: $f(${v})=${v}${signed(a)}$, then $g(${v}${signed(a)})=${b}(${v}${signed(a)})$.`,`Trabaja de adentro hacia afuera: $f(${v})=${v}${signed(a)}$, luego $g(${v}${signed(a)})=${b}(${v}${signed(a)})$.`),`$${b}(${v}${signed(a)})=${c}\\ \\Rightarrow\\ ${v}${signed(a)}=${sfrac(c,b)}\\ \\Rightarrow\\ ${v}=${sfrac(c-a*b,b)}$`]
   return finish(q,sfrac(c-a*b,b),[sfrac(c-a,b),sfrac(c+a*b,b),sfrac(c,b),sfrac(c-a,-b),String(b*c+a)],rotate,'numeric')
  }
  const p=between(1,9),qq=pick([-1,1])*between(1,6),n=pick([-1,1])*between(1,5)
  if(n+qq===0)return round7Question(topic,version+100,seed)
  const ans=(n+qq)**2-p
  q.data={mode:m,p,q:qq,n,ans};q.variant='evaluate'
  q.prompt=es(`Given $f(x)=x^2-${p}$ and $g(x)=x${signed(qq)}$, what is the value of $f(g(${n}))$?`,`Dadas $f(x)=x^2-${p}$ y $g(x)=x${signed(qq)}$, ¿cuál es el valor de $f(g(${n}))$?`)
  q.solution=[es(`Start inside: $g(${n})=${n}${signed(qq)}=${n+qq}$.`,`Empieza adentro: $g(${n})=${n}${signed(qq)}=${n+qq}$.`),`$f(${n+qq})=(${n+qq})^2-${p}=${(n+qq)**2}-${p}=${ans}$`]
  return finish(q,String(ans),[String(n*n-p+qq),String(n*n+qq*qq-p),String((n+qq)**2+p),String(-((n+qq)**2)-p),String(2*(n+qq)-p),String(ans+1)],rotate,'numeric')
 }

 // topic 5: divide p v^2 + B v + C by (v + k), with (p v + q)(v + k)
 const m=mode(3),v=pick(['m','x','a']),p=between(2,5),k=pick([-1,1])*between(1,6),qq=pick([-1,1])*between(1,7),B=p*k+qq,C=qq*k
 if(B===0||qq===k||qq===-k||qq===p*k)return round7Question(topic,version+100,seed)
 const top=quad(p,B,C,v),bin=`${v}${signed(k)}`
 q.data={mode:m,p,k,q:qq,B,C,v};q.variant=['quotient','remainder','factor'][m]
 const check=es(`Check by multiplying: $(${lin(p,qq,v)})(${bin})=${top}$.`,`Comprueba multiplicando: $(${lin(p,qq,v)})(${bin})=${top}$.`)
 if(m===0){
  q.givens=[`\\frac{${top}}{${bin}}`]
  q.prompt=es(`For all $${v}\\ne ${-k}$, which of the following is equivalent to the expression shown?`,`Para todo $${v}\\ne ${-k}$, ¿cuál de las siguientes es equivalente a la expresión dada?`)
  q.solution=[es(`Factor the top. One factor must be $(${bin})$: $${top}=(${lin(p,qq,v)})(${bin})$.`,`Factoriza el numerador. Un factor debe ser $(${bin})$: $${top}=(${lin(p,qq,v)})(${bin})$.`),es(`Cancel $(${bin})$, which leaves $${lin(p,qq,v)}$.`,`Cancela $(${bin})$ y queda $${lin(p,qq,v)}$.`),check]
  return finish(q,lin(p,qq,v),[lin(p,-qq,v),lin(p,qq+k,v),lin(1,qq,v),lin(p,B,v),lin(p,qq-k,v)],rotate)
 }
 if(m===1){
  const R=pick([-1,1])*between(1,9),topR=quad(p,B,C+R,v)
  q.data.R=R
  q.givens=[`\\frac{${topR}}{${bin}}`]
  q.prompt=es(`For all $${v}\\ne ${-k}$, which of the following is equivalent to the expression shown?`,`Para todo $${v}\\ne ${-k}$, ¿cuál de las siguientes es equivalente a la expresión dada?`)
  const rem=(r:number)=>`${r<0?'-':'+'}\\frac{${Math.abs(r)}}{${bin}}`
  q.solution=[es(`Split off the part that divides evenly: $${topR}=(${top})${signed(R)}$.`,`Separa la parte que se divide exactamente: $${topR}=(${top})${signed(R)}$.`),
   es(`$${top}=(${lin(p,qq,v)})(${bin})$, so the quotient is $${lin(p,qq,v)}$ with remainder $${R}$.`,`$${top}=(${lin(p,qq,v)})(${bin})$, así que el cociente es $${lin(p,qq,v)}$ con residuo $${R}$.`)]
  return finish(q,`${lin(p,qq,v)}${rem(R)}`,[`${lin(p,qq,v)}${rem(-R)}`,`${lin(p,-qq,v)}${rem(R)}`,lin(p,qq,v),`${lin(p,qq+k,v)}${rem(R)}`],rotate)
 }
 q.givens=[top]
 q.prompt=es('Which of the following is a factor of the polynomial shown?','¿Cuál de los siguientes es un factor del polinomio dado?')
 q.solution=[es(`Look for two numbers that multiply to $${p}\\cdot(${C})=${p*C}$ and add to $${B}$: $${p*k}$ and $${qq}$.`,`Busca dos números cuyo producto sea $${p}\\cdot(${C})=${p*C}$ y cuya suma sea $${B}$: $${p*k}$ y $${qq}$.`),`$${top}=(${lin(p,qq,v)})(${bin})$`,check]
 const good=next(2)===0?bin:lin(p,qq,v)
 return finish(q,good,[`${v}${signed(-k)}`,lin(p,-qq,v),`${v}${signed(qq)}`,lin(p,k,v)],rotate)
}
