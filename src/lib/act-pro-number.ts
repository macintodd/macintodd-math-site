// ACT Pro Lab · Module 1: Number & Quantity (teacher plan, December 29, 2026). Original questions, five skills.
// Every wrong choice comes from a named student mistake (q.traps, same order as q.choices). Each question also carries the
// formula to know (never shown before the answer is checked, since the ACT gives no formula sheet) and two hints.
import {es,esRows} from './generated-spanish.ts'
import {frac,gcd,makeRandom,numberOf,radical,type RoundQuestion} from './preact-rounds.ts'

export const proNumberTitle='ACT Pro Lab · Number & Quantity'
export const proNumberEyebrow='ACT PRO · MODULE 1 OF 6'
export const proNumberSkill='Use rational exponents, complex numbers, matrices, scientific notation and vectors.'
export const proNumberSkills=['Rational exponents','Complex numbers','Matrices','Scientific notation','Vectors']
export const proNumberChampion='Module 1 champion! All five gold stars.'
export const proNumberInfo=[
 {label:'Skills',value:'ACT Number & Quantity: rational exponents, complex numbers, matrices, scientific notation with units, and vectors.'},
 {label:'Scoring',value:'Gold stars out of 5. Three blue stars in a row on a skill become its gold star. A miss resets only that skill’s run. With a hint, a correct answer keeps the run but adds no star.'},
 {label:'Special Features',value:'Two hints, the formula to know, what went wrong on each wrong choice, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.'},
] as const

export type ProQuestion=RoundQuestion<never>
type Trap=[choice:string,why:string]
/** Four distinct choices, each wrong one with its trap. order 'numeric' sorts number choices the way the ACT does. */
function finishTraps(q:ProQuestion,correct:string,traps:Trap[],rotate:number,numeric=false):ProQuestion{
 const seen=new Set([correct]),used=traps.filter(([c])=>!seen.has(c)&&!!seen.add(c)).slice(0,3)
 if(used.length!==3)throw Error('Question needs four unique choices: '+q.id+' '+q.variant)
 const all:Trap[]=[[correct,''],...used]
 const list=numeric?[...all].sort((a,b)=>numberOf(a[0])-numberOf(b[0])):[...all.slice(rotate%4),...all.slice(0,rotate%4)]
 q.choices=list.map(x=>x[0]);q.traps=list.map(x=>x[1]);q.answer=q.choices.indexOf(correct);return q
}
const distinct=(correct:string,traps:Trap[])=>new Set([correct,...traps.map(t=>t[0])]).size>=4
/** a/b in lowest terms as TeX (an integer when it divides). */
const ratio=(a:number,b:number)=>{const g=gcd(a,b);return b/g===1?String(a/g):frac(a/g,b/g)}
const xp=(n:number)=>n===1?'x':`x^{${n}}`
/** re + im·i */
export const cx=(re:number,im:number)=>{const i=im===0?'':im===1?'i':im===-1?'-i':`${im}i`;return re===0?i||'0':`${re}${i&&!i.startsWith('-')?'+':''}${i}`}
type M=[number,number,number,number]
export const matrix=(m:M)=>`\\begin{bmatrix}${m[0]}&${m[1]}\\\\${m[2]}&${m[3]}\\end{bmatrix}`
export const product=([a,b,c,d]:M,[e,f,g,h]:M):M=>[a*e+b*g,a*f+b*h,c*e+d*g,c*f+d*h]
const sci=(hundredths:number,e:number)=>`${hundredths/100}\\times 10^{${e}}`
const vec=(x:number,y:number)=>`\\langle ${x},\\,${y}\\rangle`
/** Parentheses around negatives inside worked steps. */
const p=(n:number)=>n<0?`(${n})`:String(n)
const plus=(n:number)=>n<0?`-${-n}`:`+${n}`
/** A signed term such as +3i, -i or +2i^2 (never 1i). */
const term=(n:number,unit='i')=>Math.abs(n)===1?(n<0?'-':'+')+unit:plus(n)+unit

const F={
 power:{name:es('Rational exponent rule','Regla del exponente racional'),tex:'x^{\\tfrac{a}{b}}=\\left(\\sqrt[b]{x}\\right)^{a}'},
 negative:{name:es('Negative exponent rule','Regla del exponente negativo'),tex:'x^{-n}=\\frac{1}{x^{n}}'},
 i:{name:es('The imaginary unit','La unidad imaginaria'),tex:'i^2=-1'},
 cycle:{name:es('Powers of i','Potencias de i'),tex:'i^1=i\\quad i^2=-1\\quad i^3=-i\\quad i^4=1'},
 scalar:{name:es('Scalar multiplication','Multiplicación por un escalar'),tex:'k\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}=\\begin{bmatrix}ka&kb\\\\kc&kd\\end{bmatrix}'},
 product:{name:es('Row times column','Fila por columna'),tex:'\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}\\begin{bmatrix}e&f\\\\g&h\\end{bmatrix}=\\begin{bmatrix}ae+bg&af+bh\\\\ce+dg&cf+dh\\end{bmatrix}'},
 size:{name:es('Matrix product size','Tamaño del producto de matrices'),tex:'(m\\times n)(n\\times p)=(m\\times p)'},
 times:{name:es('Product rule for powers','Regla del producto de potencias'),tex:'10^a\\cdot 10^b=10^{a+b}'},
 over:{name:es('Quotient rule for powers','Regla del cociente de potencias'),tex:'\\frac{10^a}{10^b}=10^{a-b}'},
 vector:{name:es('Vector combination','Combinación de vectores'),tex:'a\\langle x_1,y_1\\rangle+b\\langle x_2,y_2\\rangle=\\langle ax_1+bx_2,\\ ay_1+by_2\\rangle'},
 size2:{name:es('Magnitude of a vector','Magnitud de un vector'),tex:'\\|\\mathbf{v}\\|=\\sqrt{x^2+y^2}'},
 points:{name:es('Vector from P to Q','Vector de P a Q'),tex:'\\overrightarrow{PQ}=\\langle x_2-x_1,\\ y_2-y_1\\rangle'},
}

export function proNumberQuestion(topic:number,version:number,seed:number):ProQuestion{
 const {next,pick,between,mode}=makeRandom(topic,version,seed,41)
 const q:ProQuestion={id:`pro1-${topic}-${version}-${seed}`,prompt:'',givens:[],choices:[],answer:0,solution:[],variant:'',data:{}}
 const rotate=next(4),nonzero=(m:number)=>(between(1,m))*(next(2)?1:-1)

 if(topic===0){
  const m=mode(4)
  if(m===2){
   let a=0,b=0;do{a=between(2,8);b=between(2,5)}while(gcd(a,b)!==1)
   q.variant='radical-to-power';q.data={a,b};q.formula=F.power
   q.givens=[`\\sqrt${b===2?'':`[${b}]`}{x^{${a}}}`]
   q.prompt=es('For all $x>0$, which of the following is equivalent to the expression shown?','Para todo $x>0$, ¿cuál de las siguientes es equivalente a la expresión dada?')
   q.hints=[es('Write the **root** as a **fraction exponent**.','Escribe la **raíz** como un **exponente en fracción**.'),es(`The power is $${a}$ and the root is $${b}$. Which one goes on the bottom?`,`La potencia es $${a}$ y la raíz es $${b}$. ¿Cuál va abajo?`)]
   q.solution=[es(`The power inside is $${a}$. It goes on **top** (the **numerator**).`,`La potencia de adentro es $${a}$. Va **arriba** (el **numerador**).`),es(`The **root** is $${b}$. It goes on the **bottom** (the **denominator**).`,`La **raíz** es $${b}$. Va **abajo** (el **denominador**).`),`$${q.givens[0]}=x^{\\tfrac{${a}}{${b}}}$`]
   return finishTraps(q,`x^{\\tfrac{${a}}{${b}}}`,[
    [`x^{\\tfrac{${b}}{${a}}}`,es('The fraction is upside down. Power on top, root on the bottom.','La fracción está al revés. Potencia arriba, raíz abajo.')],
    [`x^{${a*b}}`,es('The power and the root were multiplied. A root divides the exponent.','Se multiplicaron la potencia y la raíz. Una raíz divide el exponente.')],
    [xp(a-b),es('The root was subtracted from the power. A root divides the exponent.','Se restó la raíz de la potencia. Una raíz divide el exponente.')]],rotate)
  }
  const [base,b,a]=pick([[4,2,3],[9,2,3],[16,2,3],[25,2,3],[64,2,3],[8,3,2],[27,3,2],[64,3,2],[8,3,4],[27,3,4],[64,3,4]] as const)
  const root=Math.round(base**(1/b)),value=root**a,rootTex=b===2?`\\sqrt{${base}}`:`\\sqrt[3]{${base}}`,e=`\\tfrac{${a}}{${b}}`
  const rootEn=b===2?'square root':'cube root',rootSp=b===2?'raíz cuadrada':'raíz cúbica'
  const rootStep=es(`The bottom number $${b}$ is the **${rootEn}**: $${rootTex}=${root}$`,`El número de abajo $${b}$ es la **${rootSp}**: $${rootTex}=${root}$`)
  const powerStep=es(`The top number $${a}$ is the **power**: $${root}^{${a}}=${value}$`,`El número de arriba $${a}$ es la **potencia**: $${root}^{${a}}=${value}$`)
  if(m===3){
   const k=between(2,4)
   q.variant='coefficient-and-variable';q.data={base,a,b,k};q.formula=F.power
   q.givens=[`\\left(${base}x^{${k*b}}\\right)^{${e}}`]
   q.prompt=es('For all $x>0$, which of the following is equivalent to the expression shown?','Para todo $x>0$, ¿cuál de las siguientes es equivalente a la expresión dada?')
   q.hints=[es('The outside exponent goes to **both parts**: the number and the variable.','El exponente de afuera va a **ambas partes**: el número y la variable.'),es(`Do two small problems: $${base}^{${e}}$ and $\\left(x^{${k*b}}\\right)^{${e}}$.`,`Haz dos problemas pequeños: $${base}^{${e}}$ y $\\left(x^{${k*b}}\\right)^{${e}}$.`)]
   q.solution=[es('The outside exponent goes to **both parts**: the number and the variable.','El exponente de afuera va a **ambas partes**: el número y la variable.'),rootStep,powerStep,
    es(`For the variable, multiply the exponents: $${k*b}\\cdot ${e}=${k*a}$`,`Para la variable, multiplica los exponentes: $${k*b}\\cdot ${e}=${k*a}$`),es(`Put them together: $${value}${xp(k*a)}$`,`Júntalos: $${value}${xp(k*a)}$`)]
   const traps:Trap[]=[
    [`${base}${xp(k*a)}`,es(`Only the variable got the exponent. The number $${base}$ needs it too.`,`Solo la variable recibió el exponente. El número $${base}$ también lo necesita.`)],
    [`${value}${xp(k*b)}`,es(`The number is right, but the exponent $${k*b}$ on the variable was not changed.`,`El número está bien, pero el exponente $${k*b}$ de la variable no se cambió.`)],
    [`${root}${xp(k*a)}`,es(`The root was taken, but $${root}$ was never raised to the power $${a}$.`,`Se sacó la raíz, pero $${root}$ nunca se elevó a la potencia $${a}$.`)]]
   return finishTraps(q,`${value}${xp(k*a)}`,traps,rotate)
  }
  q.data={base,a,b,root,value}
  q.prompt=es('What is the value of the expression shown?','¿Cuál es el valor de la expresión dada?')
  if(m===0){
   q.variant='evaluate';q.formula=F.power;q.givens=[`${base}^{${e}}`]
   q.hints=[es('In a **fraction exponent**, the bottom is the **root** and the top is the **power**.','En un **exponente en fracción**, lo de abajo es la **raíz** y lo de arriba es la **potencia**.'),es(`Start with the ${rootEn}: $${rootTex}$. Then use the $${a}$.`,`Empieza con la ${rootSp}: $${rootTex}$. Luego usa el $${a}$.`)]
   q.solution=[rootStep,powerStep]
   return finishTraps(q,String(value),[
    [ratio(base*a,b),es(`The base was multiplied by the exponent: $${base}\\cdot ${e}$. An exponent is not multiplication.`,`Se multiplicó la base por el exponente: $${base}\\cdot ${e}$. Un exponente no es una multiplicación.`)],
    [String(root*a),es(`The root is right, but $${root}$ was multiplied by $${a}$. Raise it to the power instead.`,`La raíz está bien, pero $${root}$ se multiplicó por $${a}$. Mejor elévalo a la potencia.`)],
    [String(root),es(`The root is right, but the power $${a}$ on top was left out.`,`La raíz está bien, pero faltó la potencia $${a}$ de arriba.`)],
    [String(base**a),es(`The power was used, but the ${rootEn} was left out.`,`Se usó la potencia, pero faltó la ${rootSp}.`)]],rotate,true)
  }
  q.variant='negative-exponent';q.formula=F.negative;q.givens=[`${base}^{-${e}}`]
  q.hints=[es('**Negative exponent** means one over, or **reciprocal**.','**Exponente negativo** significa uno sobre, o **recíproco**.'),es(`Rewrite it as $\\frac{1}{${base}^{${e}}}$. Then do the ${rootEn} first.`,`Escríbelo como $\\frac{1}{${base}^{${e}}}$. Luego haz primero la ${rootSp}.`)]
  q.solution=[es(`The negative sign means **reciprocal**: $${base}^{-${e}}=\\frac{1}{${base}^{${e}}}$`,`El signo negativo significa **recíproco**: $${base}^{-${e}}=\\frac{1}{${base}^{${e}}}$`),rootStep,powerStep,es(`Put it under 1: $\\frac{1}{${value}}$`,`Ponlo debajo de 1: $\\frac{1}{${value}}$`)]
  return finishTraps(q,frac(1,value),[
   [String(-value),es('A negative exponent does not make the answer negative. It means one over.','Un exponente negativo no hace negativa la respuesta. Significa uno sobre.')],
   [String(value),es('The negative sign in the exponent was ignored. It means one over.','Se ignoró el signo negativo del exponente. Significa uno sobre.')],
   [frac(1,root),es(`The power $${a}$ on top was left out after taking the root.`,`Faltó la potencia $${a}$ de arriba después de sacar la raíz.`)]],rotate,true)
 }

 if(topic===1){
  const m=mode(4)
  q.prompt=es('Given that $i=\\sqrt{-1}$, which of the following is equal to the expression shown?','Dado que $i=\\sqrt{-1}$, ¿cuál de las siguientes es igual a la expresión dada?')
  const group=(re:number,im:number)=>`(${cx(re,im)})`
  if(m===2){
   let a=0,b=0;do{a=between(1,6);b=between(1,6)}while(a===b)
   q.variant='conjugates';q.data={a,b};q.formula=F.i;q.givens=[group(a,b)+group(a,-b)]
   q.hints=[es('These are **conjugates**: the same numbers with opposite signs in the middle.','Son **conjugados**: los mismos números con signos opuestos en el medio.'),es(`Multiply all four pairs (FOIL). What happens to $${cx(0,-a*b)}$ and $${cx(0,a*b)}$?`,`Multiplica los cuatro pares (FOIL). ¿Qué pasa con $${cx(0,-a*b)}$ y $${cx(0,a*b)}$?`)]
   q.solution=[es(`Multiply all four pairs (**FOIL**): $${a*a}${term(-a*b)}${term(a*b)}${term(-b*b,'i^2')}$`,`Multiplica los cuatro pares (**FOIL**): $${a*a}${term(-a*b)}${term(a*b)}${term(-b*b,'i^2')}$`),es('The two middle terms cancel.','Los dos términos del medio se cancelan.'),es(`Replace $i^2$ with $-1$: $${a*a}-${b*b}(-1)=${a*a}+${b*b}$`,`Cambia $i^2$ por $-1$: $${a*a}-${b*b}(-1)=${a*a}+${b*b}$`),`$${a*a+b*b}$`]
   return finishTraps(q,String(a*a+b*b),[
    [String(a*a-b*b),es('In this choice, $i^2$ became $1$. It is $-1$, so the last term changes sign.','En esta opción, $i^2$ pasó a $1$. Es $-1$, así que el último término cambia de signo.')],
    [cx(a*a+b*b,2*a*b),es('The middle terms were added. They have opposite signs, so they cancel.','Se sumaron los términos del medio. Tienen signos opuestos, así que se cancelan.')],
    [cx(a*a,-b*b),es('The last term still has an $i$. But $i\\cdot i$ is $i^2=-1$, a real number.','El último término todavía tiene una $i$. Pero $i\\cdot i$ es $i^2=-1$, un número real.')]],rotate)
  }
  if(m===3){
   let n=0;do n=between(5,23);while(n%4===0)
   const a=nonzero(6),b=nonzero(6),spin=(r:number)=>[cx(a,b),cx(-b,a),cx(-a,-b),cx(b,-a)][r],name=['1','i','-1','-i'],r=n%4
   q.variant='power-of-i';q.data={n,a,b};q.formula=F.cycle;q.givens=[`i^{${n}}${group(a,b)}`]
   q.hints=[es('The powers of $i$ repeat in a **cycle of 4**.','Las potencias de $i$ se repiten en un **ciclo de 4**.'),es(`Divide $${n}$ by 4 and look at the remainder. Then distribute.`,`Divide $${n}$ entre 4 y mira el residuo. Luego distribuye.`)]
   q.solution=[es(`Divide the exponent by 4: $${n}=4\\cdot ${Math.floor(n/4)}+${r}$. The **remainder** is $${r}$.`,`Divide el exponente entre 4: $${n}=4\\cdot ${Math.floor(n/4)}+${r}$. El **residuo** es $${r}$.`),`$i^{${n}}=i^{${r}}=${name[r]}$`,
    es(`**Distribute**: $${name[r]}${group(a,b)}=${r===2?spin(2):`${cx(0,r===1?a:-a)}${term(r===1?b:-b,'i^2')}`}$`,`**Distribuye**: $${name[r]}${group(a,b)}=${r===2?spin(2):`${cx(0,r===1?a:-a)}${term(r===1?b:-b,'i^2')}`}$`),
    ...(r===2?[]:[es(`Replace $i^2$ with $-1$: $${spin(r)}$`,`Cambia $i^2$ por $-1$: $${spin(r)}$`)])]
   return finishTraps(q,spin(r),[0,1,2,3].filter(k=>k!==r).map(k=>[spin(k),es(`This uses $i^{${n}}=${name[k]}$. The remainder is $${r}$, so $i^{${n}}=${name[r]}$.`,`Esto usa $i^{${n}}=${name[k]}$. El residuo es $${r}$, así que $i^{${n}}=${name[r]}$.`)] as Trap),rotate)
  }
  for(;;){
   const a=nonzero(6),b=nonzero(6),c=nonzero(6),d=nonzero(6)
   if(m===0){
    const re=a*c-b*d,im=a*d+b*c;if(!re||!im)continue
    const traps:Trap[]=[
     [cx(a*c+b*d,im),es('In this choice, $i^2$ became $1$. It is $-1$, so the last product changes sign.','En esta opción, $i^2$ pasó a $1$. Es $-1$, así que el último producto cambia de signo.')],
     [String(re),es('The two middle products (Outside and Inside) were left out.','Faltaron los dos productos del medio (Afuera y Adentro).')],
     [cx(a*c,b*d),es('Only the first and last pairs were multiplied. FOIL has four products.','Solo se multiplicaron el primer y el último par. FOIL tiene cuatro productos.')]]
    if(!distinct(cx(re,im),traps))continue
    q.variant='product';q.data={a,b,c,d};q.formula=F.i;q.givens=[group(a,b)+group(c,d)]
    q.hints=[es('Multiply like two **binomials**: First, Outside, Inside, Last (**FOIL**).','Multiplica como dos **binomios**: Primero, Afuera, Adentro, Último (**FOIL**).'),es(`The last product is $${cx(0,b)}\\cdot ${d<0?`(${cx(0,d)})`:cx(0,d)}=${term(b*d,'i^2').replace('+','')}$. What number is $i^2$?`,`El último producto es $${cx(0,b)}\\cdot ${d<0?`(${cx(0,d)})`:cx(0,d)}=${term(b*d,'i^2').replace('+','')}$. ¿Qué número es $i^2$?`)]
    q.solution=[es(`Multiply all four pairs (**FOIL**): $${a*c}${term(a*d)}${term(b*c)}${term(b*d,'i^2')}$`,`Multiplica los cuatro pares (**FOIL**): $${a*c}${term(a*d)}${term(b*c)}${term(b*d,'i^2')}$`),es(`Replace $i^2$ with $-1$: $${b*d}(-1)=${-b*d}$`,`Cambia $i^2$ por $-1$: $${b*d}(-1)=${-b*d}$`),
     es(`Add the **real parts**: $${a*c}${plus(-b*d)}=${re}$`,`Suma las **partes reales**: $${a*c}${plus(-b*d)}=${re}$`),es(`Add the **imaginary parts**: $${cx(0,a*d)}${term(b*c)}=${cx(0,im)}$`,`Suma las **partes imaginarias**: $${cx(0,a*d)}${term(b*c)}=${cx(0,im)}$`),`$${cx(re,im)}$`]
    return finishTraps(q,cx(re,im),traps,rotate)
   }
   const re=a-c,im=b-d;if(!re||!im)continue
   const traps:Trap[]=[
    [cx(re,b+d),es('The minus sign changed only the first number. It changes both numbers in the second parentheses.','El signo menos cambió solo el primer número. Cambia ambos números del segundo paréntesis.')],
    [cx(a+c,b+d),es('The two numbers were added. The problem says subtract.','Se sumaron los dos números. El problema dice restar.')],
    [`${re+im}i`,es('The real part and the imaginary part were combined. They are not like terms.','Se combinaron la parte real y la parte imaginaria. No son términos semejantes.')]]
   if(re+im===0||Math.abs(re+im)===1||!distinct(cx(re,im),traps))continue
   q.variant='difference';q.data={a,b,c,d};q.formula={name:es('Subtracting complex numbers','Resta de números complejos'),tex:'(a+bi)-(c+di)=(a-c)+(b-d)i'};q.givens=[`${group(a,b)}-${group(c,d)}`]
   q.hints=[es('The minus sign goes to **both numbers** in the second parentheses.','El signo menos va a **ambos números** del segundo paréntesis.'),es('Combine **real** with real and **imaginary** with imaginary.','Combina **real** con real e **imaginario** con imaginario.')]
   q.solution=[es(`**Distribute** the minus sign: $${cx(a,b)}${plus(-c)}${term(-d)}$`,`**Distribuye** el signo menos: $${cx(a,b)}${plus(-c)}${term(-d)}$`),es(`Combine the **real parts**: $${a}${plus(-c)}=${re}$`,`Combina las **partes reales**: $${a}${plus(-c)}=${re}$`),es(`Combine the **imaginary parts**: $${cx(0,b)}${term(-d)}=${cx(0,im)}$`,`Combina las **partes imaginarias**: $${cx(0,b)}${term(-d)}=${cx(0,im)}$`),`$${cx(re,im)}$`]
   return finishTraps(q,cx(re,im),traps,rotate)
  }
 }

 if(topic===2){
  const m=mode(3)
  if(m===2){
   let a=0,b=0,c=0;do{a=between(2,5);b=between(2,5);c=between(2,5)}while(new Set([a,b,c]).size<3)
   const dim=(x:number,y:number)=>`${x}\\times ${y}`
   q.variant='dimensions';q.data={a,b,c};q.formula=F.size
   q.prompt=es(`Matrix $A$ is $${dim(a,b)}$ and matrix $B$ is $${dim(b,c)}$. What are the dimensions of the product $AB$?`,`La matriz $A$ es $${dim(a,b)}$ y la matriz $B$ es $${dim(b,c)}$. ¿Cuáles son las dimensiones del producto $AB$?`)
   q.hints=[es('**Dimensions** are always rows first, then columns.','**Las dimensiones** siempre son primero filas, luego columnas.'),es(`Write them side by side: $(${dim(a,b)})(${dim(b,c)})$. Look at the inside numbers and the outside numbers.`,`Escríbelas juntas: $(${dim(a,b)})(${dim(b,c)})$. Mira los números de adentro y los de afuera.`)]
   q.solution=[es(`Write the sizes side by side: $(${dim(a,b)})(${dim(b,c)})$`,`Escribe los tamaños juntos: $(${dim(a,b)})(${dim(b,c)})$`),es(`**Inside numbers** match ($${b}$ and $${b}$), so you can multiply.`,`**Los números de adentro** son iguales ($${b}$ y $${b}$), así que puedes multiplicar.`),es(`**Outside numbers** give the size: $${dim(a,c)}$`,`**Los números de afuera** dan el tamaño: $${dim(a,c)}$`)]
   return finishTraps(q,dim(a,c),[
    [dim(b,b),es('These are the inside numbers. They only tell you that you can multiply.','Estos son los números de adentro. Solo te dicen que puedes multiplicar.')],
    [dim(c,a),es('The right numbers, but in the wrong order. Rows come first, from matrix $A$.','Los números correctos, pero en el orden equivocado. Primero las filas, de la matriz $A$.')],
    [dim(a*b,b*c),es('The dimensions were multiplied. Use only the outside numbers.','Se multiplicaron las dimensiones. Usa solo los números de afuera.')]],rotate)
  }
  for(;;){
   const small=():M=>[between(-5,5),between(-5,5),between(-5,5),between(-5,5)],A=small(),B=small()
   if([...A,...B].filter(v=>v===0).length>1)continue
   q.data={A,B}
   if(m===0){
    const k=between(2,4),minus=next(2)===1,s=minus?-1:1,comb=(x:number,y:number)=>A.map((v,i)=>v*(i<2?x:y)+s*B[i]) as M,R=comb(k,k),op=minus?'-':'+'
    const traps:Trap[]=[
     [matrix(comb(k,1)),es(`Only the top row was multiplied by $${k}$. Every entry of $A$ gets it.`,`Solo la fila de arriba se multiplicó por $${k}$. Cada entrada de $A$ lo recibe.`)],
     minus?[matrix(A.map((v,i)=>k*v+B[i]) as M),es(`The entries of $B$ were added. The problem says subtract, so watch the signs.`,`Se sumaron las entradas de $B$. El problema dice restar, así que cuida los signos.`)]
      :[matrix(A.map((v,i)=>k*(v+B[i])) as M),es(`The entries of $B$ were multiplied by $${k}$ too. Only $A$ has the $${k}$.`,`Las entradas de $B$ también se multiplicaron por $${k}$. Solo $A$ tiene el $${k}$.`)],
     [matrix(comb(1,1)),es(`The $${k}$ in front of $A$ was left out.`,`Faltó el $${k}$ delante de $A$.`)]]
    if(!distinct(matrix(R),traps))continue
    q.variant=minus?'scalar-and-subtract':'scalar-and-add';q.data={A,B,k,minus};q.formula=F.scalar
    q.prompt=es(`The matrices $A$ and $B$ are shown. What is $${k}A${op}B$?`,`Se muestran las matrices $A$ y $B$. ¿Cuánto es $${k}A${op}B$?`)
    q.givens=[`A=${matrix(A)}\\qquad B=${matrix(B)}`]
    q.hints=[es(`The number in front is a **scalar**. It multiplies **every** entry of $A$.`,`El número de adelante es un **escalar**. Multiplica **cada** entrada de $A$.`),es(`First find $${k}A$. Then ${minus?'subtract':'add'} the entries of $B$ in matching spots.`,`Primero halla $${k}A$. Luego ${minus?'resta':'suma'} las entradas de $B$ en los lugares iguales.`)]
    q.solution=[es(`Multiply **every** entry of $A$ by $${k}$: $${k}A=${matrix(A.map(v=>k*v) as M)}$`,`Multiplica **cada** entrada de $A$ por $${k}$: $${k}A=${matrix(A.map(v=>k*v) as M)}$`),es(`${minus?'Subtract':'Add'} matching spots. Top left: $${k*A[0]}${op}${p(B[0])}=${R[0]}$`,`${minus?'Resta':'Suma'} los lugares iguales. Arriba a la izquierda: $${k*A[0]}${op}${p(B[0])}=${R[0]}$`),es(`Do all four spots: $${matrix(R)}$`,`Haz los cuatro lugares: $${matrix(R)}$`)]
    return finishTraps(q,matrix(R),traps,rotate)
   }
   const R=product(A,B)
   const traps:Trap[]=[
    [matrix(A.map((v,i)=>v*B[i]) as M),es('Matching spots were multiplied. Matrices multiply row by column.','Se multiplicaron los lugares iguales. Las matrices se multiplican fila por columna.')],
    [matrix(product(B,A)),es('This is $BA$. The order matters: rows of $A$ times columns of $B$.','Esto es $BA$. El orden importa: filas de $A$ por columnas de $B$.')],
    [matrix(A.map((v,i)=>v+B[i]) as M),es('The matrices were added. The problem says multiply.','Se sumaron las matrices. El problema dice multiplicar.')]]
   if(!distinct(matrix(R),traps))continue
   q.variant='product';q.formula=F.product
   q.prompt=es('The matrices $A$ and $B$ are shown. What is the product $AB$?','Se muestran las matrices $A$ y $B$. ¿Cuál es el producto $AB$?')
   q.givens=[`A=${matrix(A)}\\qquad B=${matrix(B)}`]
   q.hints=[es('Go **across** a row of $A$ and **down** a column of $B$.','Ve **a lo largo** de una fila de $A$ y **hacia abajo** por una columna de $B$.'),es(`Top left spot: $${p(A[0])}\\cdot ${p(B[0])}+${p(A[1])}\\cdot ${p(B[2])}$. Do the same for each spot.`,`Lugar de arriba a la izquierda: $${p(A[0])}\\cdot ${p(B[0])}+${p(A[1])}\\cdot ${p(B[2])}$. Haz lo mismo para cada lugar.`)]
   const cell=(r:number,c:number)=>`$${p(A[r*2])}\\cdot ${p(B[c])}+${p(A[r*2+1])}\\cdot ${p(B[c+2])}=${R[r*2+c]}$`
   q.solution=[es(`**Row** 1 times **column** 1 (top left): ${cell(0,0)}`,`**Fila** 1 por **columna** 1 (arriba a la izquierda): ${cell(0,0)}`),es(`**Row** 1 times **column** 2 (top right): ${cell(0,1)}`,`**Fila** 1 por **columna** 2 (arriba a la derecha): ${cell(0,1)}`),es(`**Row** 2 times **column** 1 (bottom left): ${cell(1,0)}`,`**Fila** 2 por **columna** 1 (abajo a la izquierda): ${cell(1,0)}`),es(`**Row** 2 times **column** 2 (bottom right): ${cell(1,1)}`,`**Fila** 2 por **columna** 2 (abajo a la derecha): ${cell(1,1)}`),`$AB=${matrix(R)}$`]
   return finishTraps(q,matrix(R),traps,rotate)
  }
 }

 if(topic===3){
  const m=mode(4)
  for(;;){
   // multiply: (a tenths)(b) = t tenths with 10 ≤ product < 100, so the decimal point moves one place left.
   // divide: quotient is 0.xy, so it moves one place right.
   const b=between(2,9)
   if(m===0||m===2){
    const a10=between(12,96),t=a10*b;if(t<100||t>=1000||a10%10===0)continue
    const word=m===2,e1=word?between(4,8):pick([-6,-5,-4,-3,-2,2,3,4,5,6,7,8]),e2=word?-between(1,4):pick([-6,-5,-4,-3,-2,2,3,4,5,6,7,8]),sum=e1+e2,unit=word?-3:0,E=sum+1+unit
    const es4=word?[E,sum+1,sum+unit,sum+1+3]:[E,sum,sum-1,e1-e2+1]
    if(new Set(es4).size<4||es4.some(v=>v===0||v===1))continue
    const A=`${a10/10}\\times 10^{${e1}}`,B=`${b}\\times 10^{${e2}}`
    q.data={a10,b,e1,e2,E,t};q.formula=F.times
    const steps=[es(`Multiply the front numbers: $${a10/10}\\cdot ${b}=${t/10}$`,`Multiplica los números de adelante: $${a10/10}\\cdot ${b}=${t/10}$`),es(`**Add** the exponents: $${e1}+${p(e2)}=${sum}$`,`**Suma** los exponentes: $${e1}+${p(e2)}=${sum}$`),es(`$${t/10}$ is too big for **scientific notation form**. Move the decimal 1 place left and add 1 to the exponent: $${sci(t,sum+1)}$`,`$${t/10}$ es muy grande para la **forma de notación científica**. Mueve el decimal 1 lugar a la izquierda y suma 1 al exponente: $${sci(t,sum+1)}$`)]
    const forgot=es(`The decimal moved, but the exponent did not change. $${t/10}$ became $${t/100}$, so add 1.`,`El decimal se movió, pero el exponente no cambió. $${t/10}$ pasó a $${t/100}$, así que suma 1.`)
    if(!word){
     q.variant='multiply';q.givens=[`\\left(${A}\\right)\\left(${B}\\right)`]
     q.prompt=es('Which of the following is the product in scientific notation?','¿Cuál de las siguientes es el producto en notación científica?')
     q.hints=[es('Multiply the front numbers. Then **add** the exponents.','Multiplica los números de adelante. Luego **suma** los exponentes.'),es(`The front number must be from 1 up to 10. Is $${a10/10}\\cdot ${b}$ too big?`,`El número de adelante debe ser de 1 hasta 10. ¿Es $${a10/10}\\cdot ${b}$ muy grande?`)]
     q.solution=steps
     return finishTraps(q,sci(t,E),[[sci(t,sum),forgot],
      [sci(t,e1-e2+1),es('The exponents were subtracted. When you multiply, add them.','Se restaron los exponentes. Cuando multiplicas, súmalos.')],
      [sci(t,sum-1),es('The exponent moved the wrong way. The front number got smaller, so the exponent goes up.','El exponente se movió al revés. El número de adelante bajó, así que el exponente sube.')]],rotate)
    }
    q.variant='multiply-units'
    q.prompt=es(`A factory made $${A}$ glass beads. Each bead has a mass of $${B}$ grams. What is the total mass of the beads, in **kilograms**? (1 kilogram = 1,000 grams)`,`Una fábrica hizo $${A}$ cuentas de vidrio. Cada cuenta tiene una masa de $${B}$ gramos. ¿Cuál es la masa total de las cuentas, en **kilogramos**? (1 kilogramo = 1,000 gramos)`)
    q.hints=[es('Total mass = number of beads times the mass of one bead.','Masa total = número de cuentas por la masa de una cuenta.'),es('That gives grams. The question asks for **kilograms**. Divide by $10^3$.','Eso da gramos. La pregunta pide **kilogramos**. Divide entre $10^3$.')]
    q.solution=[...steps,es(`That is grams. For **kilograms**, divide by $10^3$, so subtract 3 from the exponent: $${sci(t,E)}$`,`Eso son gramos. Para **kilogramos**, divide entre $10^3$, así que resta 3 al exponente: $${sci(t,E)}$`)]
    return finishTraps(q,sci(t,E),[
     [sci(t,sum+1),es('This is the mass in grams. The question asks for kilograms.','Esta es la masa en gramos. La pregunta pide kilogramos.')],
     [sci(t,sum+unit),forgot],
     [sci(t,sum+4),es('The units went the wrong way. Kilograms are bigger, so you need fewer of them. Divide.','Las unidades se cambiaron al revés. Los kilogramos son más grandes, así que necesitas menos. Divide.')]],rotate)
   }
   const c10=between(12,96),a100=b*c10;if(c10%10===0||a100%10!==0||a100<100)continue   // a = b·c/10, so a/b = c/10 < 1
   const word=m===3,e1=word?between(5,8):pick([-6,-5,-4,-3,-2,2,3,4,5,6,7,8]),e2=word?between(2,4):pick([-6,-5,-4,-3,-2,2,3,4,5,6,7,8]),diff=e1-e2,unit=word?3:0,E=diff-1+unit
   const es4=word?[E,diff-1,diff+3,diff-1-3]:[E,diff,diff+1,e1+e2-1]
   if(new Set(es4).size<4||es4.some(v=>v===0||v===1))continue
   const A=`${a100/100}\\times 10^{${e1}}`,B=`${b}\\times 10^{${e2}}`,C=(e:number)=>sci(c10*10,e)
   q.data={a100,b,c10,e1,e2,E};q.formula=F.over
   const steps=[es(`Divide the front numbers: $${a100/100}\\div ${b}=${c10/100}$`,`Divide los números de adelante: $${a100/100}\\div ${b}=${c10/100}$`),es(`**Subtract** the exponents: $${e1}-${p(e2)}=${diff}$`,`**Resta** los exponentes: $${e1}-${p(e2)}=${diff}$`),es(`$${c10/100}$ is too small for **scientific notation form**. Move the decimal 1 place right and subtract 1 from the exponent: $${C(diff-1)}$`,`$${c10/100}$ es muy pequeño para la **forma de notación científica**. Mueve el decimal 1 lugar a la derecha y resta 1 al exponente: $${C(diff-1)}$`)]
   const forgot=es(`The decimal moved, but the exponent did not change. $${c10/100}$ became $${c10/10}$, so subtract 1.`,`El decimal se movió, pero el exponente no cambió. $${c10/100}$ pasó a $${c10/10}$, así que resta 1.`)
   if(!word){
    q.variant='divide';q.givens=[`\\frac{${A}}{${B}}`]
    q.prompt=es('Which of the following is the quotient in scientific notation?','¿Cuál de las siguientes es el cociente en notación científica?')
    q.hints=[es('Divide the front numbers. Then **subtract** the exponents.','Divide los números de adelante. Luego **resta** los exponentes.'),es(`The front number must be from 1 up to 10. Is $${a100/100}\\div ${b}$ too small?`,`El número de adelante debe ser de 1 hasta 10. ¿Es $${a100/100}\\div ${b}$ muy pequeño?`)]
    q.solution=steps
    return finishTraps(q,C(E),[[C(diff),forgot],
     [C(e1+e2-1),es('The exponents were added. When you divide, subtract them.','Se sumaron los exponentes. Cuando divides, réstalos.')],
     [C(diff+1),es('The exponent moved the wrong way. The front number got bigger, so the exponent goes down.','El exponente se movió al revés. El número de adelante subió, así que el exponente baja.')]],rotate)
   }
   q.variant='divide-units'
   q.prompt=es(`A sensor sends $${A}$ signals at a steady rate of $${B}$ signals per second. How long does this take, in **milliseconds**? (1 second = 1,000 milliseconds)`,`Un sensor envía $${A}$ señales a un ritmo constante de $${B}$ señales por segundo. ¿Cuánto tarda, en **milisegundos**? (1 segundo = 1,000 milisegundos)`)
   q.hints=[es('Time = number of signals divided by signals per second.','Tiempo = número de señales dividido entre señales por segundo.'),es('That gives seconds. The question asks for **milliseconds**. Multiply by $10^3$.','Eso da segundos. La pregunta pide **milisegundos**. Multiplica por $10^3$.')]
   q.solution=[...steps,es(`That is seconds. For **milliseconds**, multiply by $10^3$, so add 3 to the exponent: $${C(E)}$`,`Eso son segundos. Para **milisegundos**, multiplica por $10^3$, así que suma 3 al exponente: $${C(E)}$`)]
   return finishTraps(q,C(E),[
    [C(diff-1),es('This is the time in seconds. The question asks for milliseconds.','Este es el tiempo en segundos. La pregunta pide milisegundos.')],
    [C(diff+3),forgot],
    [C(diff-4),es('The units went the wrong way. Milliseconds are smaller, so you need more of them. Multiply.','Las unidades se cambiaron al revés. Los milisegundos son más pequeños, así que necesitas más. Multiplica.')]],rotate)
  }
 }

 // topic 4: vectors
 const m=mode(4),u='\\mathbf{u}',v='\\mathbf{v}'
 if(m===1){
  const [s,l,h]=pick([[3,4,5],[6,8,10],[5,12,13],[8,15,17],[9,12,15]] as const),flip=next(2),x=(flip?l:s)*(next(2)?1:-1),y=(flip?s:l)*(x<0?(next(2)?1:-1):-1)
  q.variant='magnitude';q.data={x,y};q.formula=F.size2;q.givens=[`${v}=${vec(x,y)}`]
  q.prompt=es(`What is the magnitude of vector $${v}$?`,`¿Cuál es la magnitud del vector $${v}$?`)
  q.hints=[es('**Magnitude** means length. Think of a right triangle.','**Magnitud** significa longitud. Piensa en un triángulo rectángulo.'),es(`The legs are $${Math.abs(x)}$ and $${Math.abs(y)}$. Use the Pythagorean theorem.`,`Los catetos son $${Math.abs(x)}$ y $${Math.abs(y)}$. Usa el teorema de Pitágoras.`)]
  q.solution=[es(`**Square** each component: $${p(x)}^2=${x*x}$ and $${p(y)}^2=${y*y}$. Squares are never negative.`,`**Eleva al cuadrado** cada componente: $${p(x)}^2=${x*x}$ y $${p(y)}^2=${y*y}$. Los cuadrados nunca son negativos.`),es(`Add them: $${x*x}+${y*y}=${h*h}$`,`Súmalos: $${x*x}+${y*y}=${h*h}$`),es(`Take the **square root**: $\\sqrt{${h*h}}=${h}$`,`Saca la **raíz cuadrada**: $\\sqrt{${h*h}}=${h}$`)]
  return finishTraps(q,String(h),[
   [String(s+l),es(`The lengths $${Math.abs(x)}$ and $${Math.abs(y)}$ were added. Square them first.`,`Se sumaron las longitudes $${Math.abs(x)}$ y $${Math.abs(y)}$. Primero elévalas al cuadrado.`)],
   [radical(l*l-s*s).tex,es('The squares were subtracted. A squared negative is positive, so add them.','Se restaron los cuadrados. Un negativo al cuadrado es positivo, así que súmalos.')],
   [String(h*h),es('This is the sum of the squares. Take the square root to finish.','Esta es la suma de los cuadrados. Saca la raíz cuadrada para terminar.')]],rotate)
 }
 for(;;){
  const a=nonzero(8),b=nonzero(8),c=nonzero(8),d=nonzero(8)
  if(m===0){
   const j=between(2,4),k=between(1,3),minus=next(2)===1,s=minus?-1:1,X=j*a+s*k*c,Y=j*b+s*k*d,kv=k===1?v:`${k}${v}`,op=minus?'-':'+'
   const traps:Trap[]=[
    [vec(X,b+s*d),es(`Only the first components were multiplied by the numbers in front. Multiply both.`,`Solo las primeras componentes se multiplicaron por los números de adelante. Multiplica ambas.`)],
    minus?[vec(j*a+k*c,j*b+k*d),es('The vectors were added. The problem says subtract, so watch the signs.','Se sumaron los vectores. El problema dice restar, así que cuida los signos.')]
     :[vec(j*a-k*c,j*b-k*d),es('The vectors were subtracted. The problem says add.','Se restaron los vectores. El problema dice sumar.')],
    [vec(Y,X),es('The numbers are right, but the order is switched. The $x$ component goes first.','Los números están bien, pero el orden está cambiado. La componente $x$ va primero.')]]
   if(!distinct(vec(X,Y),traps))continue
   q.variant=minus?'combine-subtract':'combine-add';q.data={a,b,c,d,j,k:s*k};q.formula=F.vector
   q.givens=[`${u}=${vec(a,b)}\\qquad ${v}=${vec(c,d)}`]
   q.prompt=es(`The vectors $${u}$ and $${v}$ are shown. What is $${j}${u}${op}${kv}$?`,`Se muestran los vectores $${u}$ y $${v}$. ¿Cuánto es $${j}${u}${op}${kv}$?`)
   q.hints=[es('Find the **x part** first. Then the **y part**.','Halla primero la **parte x**. Luego la **parte y**.'),es(`The first component is $${j}\\cdot ${p(a)}${op}${k===1?p(c):`${k}\\cdot ${p(c)}`}$.`,`La primera componente es $${j}\\cdot ${p(a)}${op}${k===1?p(c):`${k}\\cdot ${p(c)}`}$.`)]
   q.solution=[es(`First **component**: $${j}\\cdot ${p(a)}${op}${k===1?p(c):`${k}\\cdot ${p(c)}`}=${X}$`,`Primera **componente**: $${j}\\cdot ${p(a)}${op}${k===1?p(c):`${k}\\cdot ${p(c)}`}=${X}$`),es(`Second **component**: $${j}\\cdot ${p(b)}${op}${k===1?p(d):`${k}\\cdot ${p(d)}`}=${Y}$`,`Segunda **componente**: $${j}\\cdot ${p(b)}${op}${k===1?p(d):`${k}\\cdot ${p(d)}`}=${Y}$`),`$${vec(X,Y)}$`]
   return finishTraps(q,vec(X,Y),traps,rotate)
  }
  if(m===2){
   const X=a+c,Y=b+d,h2=X*X+Y*Y,h=Math.sqrt(h2);if(!X||!Y||!Number.isInteger(h))continue
   const dx=a-c,dy=b-d,traps:Trap[]=[
    [String(Math.abs(X)+Math.abs(Y)),es(`The components of the sum, $${X}$ and $${Y}$, were added like lengths. Square them first.`,`Las componentes de la suma, $${X}$ y $${Y}$, se sumaron como longitudes. Primero elévalas al cuadrado.`)],
    [String(h2),es('This is the sum of the squares. Take the square root to finish.','Esta es la suma de los cuadrados. Saca la raíz cuadrada para terminar.')],
    [radical(dx*dx+dy*dy).tex,es('The vectors were subtracted first. The problem says add.','Primero se restaron los vectores. El problema dice sumar.')]]
   if(!distinct(String(h),traps))continue
   q.variant='magnitude-of-sum';q.data={a,b,c,d};q.formula=F.size2;q.givens=[`${u}=${vec(a,b)}\\qquad ${v}=${vec(c,d)}`]
   q.prompt=es(`The vectors $${u}$ and $${v}$ are shown. What is the magnitude of $${u}+${v}$?`,`Se muestran los vectores $${u}$ y $${v}$. ¿Cuál es la magnitud de $${u}+${v}$?`)
   q.hints=[es('Two steps: add the vectors first, then find the **magnitude** (length).','Dos pasos: primero suma los vectores, luego halla la **magnitud** (longitud).'),es(`The sum is $${vec(X,Y)}$. Now use the Pythagorean theorem.`,`La suma es $${vec(X,Y)}$. Ahora usa el teorema de Pitágoras.`)]
   q.solution=[es(`Add the **components**: $\\langle ${a}+${p(c)},\\,${b}+${p(d)}\\rangle=${vec(X,Y)}$`,`Suma las **componentes**: $\\langle ${a}+${p(c)},\\,${b}+${p(d)}\\rangle=${vec(X,Y)}$`),es(`Square and add: $${p(X)}^2+${p(Y)}^2=${h2}$`,`Eleva al cuadrado y suma: $${p(X)}^2+${p(Y)}^2=${h2}$`),es(`Take the **square root**: $\\sqrt{${h2}}=${h}$`,`Saca la **raíz cuadrada**: $\\sqrt{${h2}}=${h}$`)]
   return finishTraps(q,String(h),traps,rotate)
  }
  const X=c-a,Y=d-b,traps:Trap[]=[
   [vec(-X,-Y),es('The subtraction is backward. Stop minus start: $Q$ minus $P$.','La resta está al revés. Final menos inicio: $Q$ menos $P$.')],
   [vec(a+c,b+d),es('The coordinates were added. Subtract to find how far you moved.','Se sumaron las coordenadas. Resta para hallar cuánto te moviste.')],
   [vec(Y,X),es('The numbers are right, but the order is switched. The $x$ component goes first.','Los números están bien, pero el orden está cambiado. La componente $x$ va primero.')]]
  if(!X||!Y||!distinct(vec(X,Y),traps))continue
  q.variant='from-points';q.data={a,b,c,d};q.formula=F.points
  q.prompt=es(`A vector starts at $P(${a},\\,${b})$ and ends at $Q(${c},\\,${d})$. What is the component form of the vector?`,`Un vector empieza en $P(${a},\\,${b})$ y termina en $Q(${c},\\,${d})$. ¿Cuál es la forma en componentes del vector?`)
  q.hints=[es('**Component form** tells how far you move in $x$, then in $y$.','**La forma en componentes** dice cuánto te mueves en $x$, luego en $y$.'),es(`Stop minus start. For $x$: $${c}-${p(a)}$.`,`Final menos inicio. Para $x$: $${c}-${p(a)}$.`)]
  q.solution=[es(`Move in $x$, stop minus start: $${c}-${p(a)}=${X}$`,`Movimiento en $x$, final menos inicio: $${c}-${p(a)}=${X}$`),es(`Move in $y$, stop minus start: $${d}-${p(b)}=${Y}$`,`Movimiento en $y$, final menos inicio: $${d}-${p(b)}=${Y}$`),`$${vec(X,Y)}$`]
  return finishTraps(q,vec(X,Y),traps,rotate)
 }
}

/** Desmos lines built from the question's own numbers (teacher rule, Dec 29). Complex numbers and matrices have none. */
export function proNumberDesmos(q:ProQuestion):{before:string;type:string[];after:string}|null{
 const plain=(tex:string)=>tex.replace(/\\tfrac/g,'\\frac')
 const value=es('Type the expression from your problem.','Escribe la expresión de tu problema.'),same=es('Then type each choice. The one with the same value is the answer.','Luego escribe cada opción. La que tiene el mismo valor es la respuesta.')
 if(q.variant==='evaluate'||q.variant==='negative-exponent'||q.variant==='multiply'||q.variant==='divide')return {before:value,type:[plain(q.givens[0])],after:same}
 if(q.variant==='radical-to-power'||q.variant==='coefficient-and-variable')return {before:es('Graph the expression from your problem.','Grafica la expresión de tu problema.'),type:[`y=${plain(q.givens[0])}`],after:es('Then graph each choice. For x > 0, the one on the same curve is the answer.','Luego grafica cada opción. Para x > 0, la que cae en la misma curva es la respuesta.')}
 const d=q.data as Record<string,number>
 if(q.variant==='multiply-units')return {before:value,type:[`\\left(${d.a10/10}\\times 10^{${d.e1}}\\right)\\left(${d.b}\\times 10^{${d.e2}}\\right)\\div 10^3`],after:same}
 if(q.variant==='divide-units')return {before:value,type:[`\\frac{${d.a100/100}\\times 10^{${d.e1}}}{${d.b}\\times 10^{${d.e2}}}\\times 10^3`],after:same}
 if(q.variant==='magnitude')return {before:value,type:[`\\sqrt{(${d.x})^2+(${d.y})^2}`],after:same}
 if(q.variant==='magnitude-of-sum')return {before:value,type:[`\\sqrt{(${d.a}+${p(d.c)})^2+(${d.b}+${p(d.d)})^2}`],after:same}
 return null
}

esRows(`ACT Pro Lab · Number & Quantity	Laboratorio ACT Pro · Número y cantidad
ACT PRO · MODULE 1 OF 6	ACT PRO · MÓDULO 1 DE 6
Module 1 champion! All five gold stars.	¡Campeón del módulo 1! Las cinco estrellas doradas.
Use rational exponents, complex numbers, matrices, scientific notation and vectors.	Usa exponentes racionales, números complejos, matrices, notación científica y vectores.
Rational exponents	Exponentes racionales
Complex numbers	Números complejos
Matrices	Matrices
Scientific notation	Notación científica
Vectors	Vectores
ACT Number & Quantity: rational exponents, complex numbers, matrices, scientific notation with units, and vectors.	Número y cantidad del ACT: exponentes racionales, números complejos, matrices, notación científica con unidades y vectores.
Gold stars out of 5. Three blue stars in a row on a skill become its gold star. A miss resets only that skill’s run. With a hint, a correct answer keeps the run but adds no star.	Estrellas doradas de 5. Tres estrellas azules seguidas en una habilidad se convierten en su estrella dorada. Un error reinicia solo la racha de esa habilidad. Con una pista, una respuesta correcta conserva la racha pero no agrega estrella.
Two hints, the formula to know, what went wrong on each wrong choice, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.	Dos pistas, la fórmula que debes saber, qué salió mal en cada opción incorrecta, papel de borrador, Desmos real, tiempo de Hoop Shot y reanudación local por siete días.
Need a hint?	¿Necesitas una pista?
You can still answer. But this one won’t earn a star.	Todavía puedes contestar. Pero esta no ganará estrella.
Your streak stays safe.	Tu racha sigue a salvo.
Show hint 1	Mostrar pista 1
Show hint 2	Mostrar pista 2
Hint 1	Pista 1
Hint 2	Pista 2
Correct, with a hint. Your streak is safe.	Correcto, con una pista. Tu racha está a salvo.
Formula to know	Fórmula que debes saber
The ACT does not give you this one.	El ACT no te da esta fórmula.
What happened with	Qué pasó con
Practice this next	Practica esto ahora
Go to this skill	Ir a esta habilidad
correct so far	correctas hasta ahora
ACT Pro modules	Módulos ACT Pro
ACT PRO	ACT PRO
NUMBER & QUANTITY	NÚMEROS Y CANTIDADES
Previous skill	Habilidad anterior
Review your skills	Revisa tus habilidades
Tap a skill to go to it.	Toca una habilidad para ir a ella.
Your work saves by itself on this iPad.	Tu trabajo se guarda solo en este iPad.
About this widget	Acerca de esta práctica
Not now	Ahora no
Skip shooting	Saltar los tiros
Tools	Herramientas`)
