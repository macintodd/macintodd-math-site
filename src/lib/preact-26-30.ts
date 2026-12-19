// PreACT Practice Lab · Skills 26–30 (Round 6, December 19, 2026). Original question types parallel to PreACT questions
// 26–30: angles with an isosceles triangle and an angle bisector, a power of a product with a fraction exponent,
// translating a parent graph, the area of a border, and common multiples. No test wording, numbers or diagrams.
import {es,esRows} from './generated-spanish.ts'
import {finish,gcd,makeRandom,type RoundQuestion} from './preact-rounds.ts'

export const round6Title='PreACT Practice Lab · Skills 26–30'
export const round6Eyebrow='PREACT MARCH MADNESS · ROUND 6'
export const round6Skill='Find angles with isosceles triangles and bisectors, raise a product to a fraction power, translate a parent graph, find the area of a border and use common multiples.'
export const round6Skills=['Isosceles angles and bisectors','Power of a product','Translating a graph','Area of a border','Common multiples']
export const round6Info=[
 {label:'Skills',value:'Five question types like PreACT questions 26–30: isosceles triangles with an angle bisector, a power of a product, translating a parent graph, the area of a border and common multiples.'},
 {label:'Scoring',value:'Gold stars out of 5. Each correct answer in a row earns a blue star; three blue stars in a row on a skill become its permanent gold star. A miss resets only that skill’s run.'},
 {label:'Special Features',value:'New versions after misses, free navigation, worked feedback, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.'},
] as const
esRows(`PreACT Practice Lab · Skills 26–30	Laboratorio PreACT · Habilidades 26–30
PREACT MARCH MADNESS · ROUND 6	LOCURA DE MARZO PREACT · RONDA 6
Round 6 champion! All five gold stars.	¡Campeón de la ronda 6! Las cinco estrellas doradas.
Find angles with isosceles triangles and bisectors, raise a product to a fraction power, translate a parent graph, find the area of a border and use common multiples.	Halla ángulos con triángulos isósceles y bisectrices, eleva un producto a una potencia fraccionaria, traslada una gráfica madre, halla el área de un borde y usa múltiplos comunes.
Isosceles angles and bisectors	Ángulos isósceles y bisectrices
Power of a product	Potencia de un producto
Translating a graph	Traslación de una gráfica
Area of a border	Área de un borde
Common multiples	Múltiplos comunes
Five question types like PreACT questions 26–30: isosceles triangles with an angle bisector, a power of a product, translating a parent graph, the area of a border and common multiples.	Cinco tipos de preguntas como las preguntas 26–30 del PreACT: triángulos isósceles con una bisectriz, potencia de un producto, traslación de una gráfica madre, área de un borde y múltiplos comunes.
New versions after misses, free navigation, worked feedback, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.	Nuevas versiones después de un error, navegación libre, retroalimentación resuelta, papel de borrador, Desmos real, tiempo de Hoop Shot y reanudación local por siete días.
An isosceles triangle ABC with C on line AD and ray CE	Un triángulo isósceles ABC con C sobre la recta AD y el rayo CE
A rectangle inside a larger rectangle with a border of equal width	Un rectángulo dentro de un rectángulo más grande con un borde de ancho igual`)

/** Isosceles triangle ABC (AB = BC) with base angle `base`; C lies on AD and CE bisects ∠BCD. `marks` say which angle shows what. */
export type BisectorFigure={kind:'bisector';base:number;baseLabel:string;bisectLabel:string|null}
/** Border: inner rectangle W×L inside an outer one, border width b. `frame` = the outer size is given instead. */
export type BorderFigure={kind:'border';inner:[string,string];outer:[string,string]|null;width:string}
export type Round6Figure=BisectorFigure|BorderFigure
export type Round6Question=RoundQuestion<Round6Figure>
const signed=(n:number)=>n<0?`-${-n}`:`+${n}`
const fr=(a:number,b:number)=>{const g=gcd(a,b);return b/g===1?String(a/g):`\\frac{${a/g}}{${b/g}}`}
const ex=(base:string,e:string)=>`${base}^{${e}}`

export function round6Question(topic:number,version:number,seed:number):Round6Question{
 const {next,pick,between,mode}=makeRandom(topic,version,seed,6)
 const q:Round6Question={id:`r6-${topic}-${version}-${seed}`,prompt:'',givens:[],choices:[],answer:0,solution:[],variant:'',data:{}}
 const rotate=next(4)

 if(topic===0){
  const m=mode(3),a=(v=>v===60?62:v)(2*between(16,36)),apex=180-2*a,bcd=180-a,ecd=bcd/2
  const intro='In the given figure, $\\triangle ABC$ is isosceles with $\\overline{AB}\\cong\\overline{BC}$, $C$ is on $\\overline{AD}$, and $\\overrightarrow{CE}$ is the bisector of $\\angle BCD$.'
  const introSp='En la figura, $\\triangle ABC$ es isósceles con $\\overline{AB}\\cong\\overline{BC}$, $C$ está sobre $\\overline{AD}$ y $\\overrightarrow{CE}$ es la bisectriz de $\\angle BCD$.'
  q.data={mode:m,a,apex,ecd};q.variant=['find-bisected','find-apex','find-base'][m]
  const facts=[es('Base angles of an isosceles triangle are equal: the angles across from the equal sides $\\overline{AB}$ and $\\overline{BC}$.','Los ángulos de la base de un triángulo isósceles son iguales: los opuestos a los lados iguales $\\overline{AB}$ y $\\overline{BC}$.')]
  if(m===0){
   q.figure={kind:'bisector',base:a,baseLabel:`${a}°`,bisectLabel:'?'}
   q.prompt=es(`${intro} The measure of $\\angle BAC$ is $${a}^\\circ$. What is the measure of $\\angle ECD$?`,`${introSp} La medida de $\\angle BAC$ es $${a}^\\circ$. ¿Cuál es la medida de $\\angle ECD$?`)
   q.solution=[...facts,`$\\angle BCA=\\angle BAC=${a}^\\circ$`,es(`$\\angle BCA$ and $\\angle BCD$ form a straight line: $\\angle BCD=180^\\circ-${a}^\\circ=${bcd}^\\circ$.`,`$\\angle BCA$ y $\\angle BCD$ forman una línea recta: $\\angle BCD=180^\\circ-${a}^\\circ=${bcd}^\\circ$.`),
    es(`The bisector cuts it in half: $\\angle ECD=\\frac{${bcd}^\\circ}{2}=${ecd}^\\circ$.`,`La bisectriz lo divide a la mitad: $\\angle ECD=\\frac{${bcd}^\\circ}{2}=${ecd}^\\circ$.`)]
   return finish(q,`${ecd}^\\circ`,[`${a}^\\circ`,`${apex}^\\circ`,`${bcd}^\\circ`,`${90-a}^\\circ`,`${apex/2}^\\circ`,`${a+apex/2}^\\circ`].filter(v=>!v.startsWith('0')&&!v.startsWith('-')),rotate,'numeric')
  }
  if(m===1){
   q.figure={kind:'bisector',base:a,baseLabel:'',bisectLabel:`${ecd}°`}
   q.prompt=es(`${intro} The measure of $\\angle ECD$ is $${ecd}^\\circ$. What is the measure of $\\angle ABC$?`,`${introSp} La medida de $\\angle ECD$ es $${ecd}^\\circ$. ¿Cuál es la medida de $\\angle ABC$?`)
   q.solution=[es(`The bisector makes $\\angle BCD=2\\cdot ${ecd}^\\circ=${bcd}^\\circ$, so $\\angle BCA=180^\\circ-${bcd}^\\circ=${a}^\\circ$.`,`La bisectriz da $\\angle BCD=2\\cdot ${ecd}^\\circ=${bcd}^\\circ$, así que $\\angle BCA=180^\\circ-${bcd}^\\circ=${a}^\\circ$.`),...facts,
    es(`Angles of a triangle add to $180^\\circ$: $\\angle ABC=180^\\circ-2\\cdot ${a}^\\circ=${apex}^\\circ$.`,`Los ángulos de un triángulo suman $180^\\circ$: $\\angle ABC=180^\\circ-2\\cdot ${a}^\\circ=${apex}^\\circ$.`)]
   return finish(q,`${apex}^\\circ`,[`${a}^\\circ`,`${ecd}^\\circ`,`${bcd}^\\circ`,`${180-ecd}^\\circ`,`${2*a}^\\circ`,`${90-a/2}^\\circ`,`${180-ecd-a}^\\circ`].filter(v=>!v.startsWith('-')&&!v.startsWith('0')),rotate,'numeric')
  }
  q.figure={kind:'bisector',base:a,baseLabel:'?',bisectLabel:`${ecd}°`}
  q.prompt=es(`${intro} The measure of $\\angle ECD$ is $${ecd}^\\circ$. What is the measure of $\\angle BAC$?`,`${introSp} La medida de $\\angle ECD$ es $${ecd}^\\circ$. ¿Cuál es la medida de $\\angle BAC$?`)
  q.solution=[es(`The bisector makes $\\angle BCD=2\\cdot ${ecd}^\\circ=${bcd}^\\circ$.`,`La bisectriz da $\\angle BCD=2\\cdot ${ecd}^\\circ=${bcd}^\\circ$.`),es(`$\\angle BCA=180^\\circ-${bcd}^\\circ=${a}^\\circ$ (a straight line).`,`$\\angle BCA=180^\\circ-${bcd}^\\circ=${a}^\\circ$ (una línea recta).`),...facts,`$\\angle BAC=\\angle BCA=${a}^\\circ$`]
  return finish(q,`${a}^\\circ`,[`${ecd}^\\circ`,`${bcd}^\\circ`,`${apex}^\\circ`,`${180-ecd}^\\circ`,`${90-ecd/2}^\\circ`,`${180-2*ecd}^\\circ`,`${2*a}^\\circ`].filter(v=>!v.startsWith('-')),rotate,'numeric')
 }

 if(topic===1){
  // (b^e × 10^p)^(m/n) = b^(em/n) × 10^(pm/n)
  const m=mode(2),b=pick([2,3,5]),e=b===5?2:pick([2,3]),k=b**e,n=pick([7,11,13]),mm=pick([1,2,3,4,5,6].filter(v=>v%n!==0)),p=(v=>v%n===0?v+1:v)(between(20,60))
  const E=fr(e*mm,n),P=fr(p*mm,n),Eadd=fr(e*n+mm,n),Padd=fr(p*n+mm,n),pw=`\\frac{${mm}}{${n}}`
  q.data={mode:m,b,e,k,n,m:mm,p};q.variant=m===0?'scientific':'variables'
  q.prompt=es('Which of the following expressions is equivalent to the expression shown?','¿Cuál de las siguientes expresiones es equivalente a la expresión dada?')
  if(m===0){
   q.givens=[`\\left(${k}\\times 10^{${p}}\\right)^{${pw}}`]
   q.solution=[es('A power of a product is the product of the powers: $(ab)^r=a^r b^r$. A power of a power multiplies the exponents: $(a^s)^r=a^{sr}$.','La potencia de un producto es el producto de las potencias: $(ab)^r=a^r b^r$. La potencia de una potencia multiplica los exponentes: $(a^s)^r=a^{sr}$.'),
    `$${k}=${b}^{${e}}$`,`$\\left(${b}^{${e}}\\right)^{${pw}}=${ex(String(b),E)},\\quad \\left(10^{${p}}\\right)^{${pw}}=${ex('10',P)}$`]
   return finish(q,`${ex(String(b),E)}\\times ${ex('10',P)}`,[`${ex(String(b),Eadd)}\\times ${ex('10',Padd)}`,`${b}^{${e}}\\times ${ex('10',P)}`,`${b}^{${e}}\\times ${ex('10',Padd)}`,`${ex(String(b),E)}\\times ${ex('10',Padd)}`],rotate)
  }
  q.givens=[`\\left(${k}x^{${p}}\\right)^{${pw}}`]
  q.solution=[es('A power of a product is the product of the powers: $(ab)^r=a^r b^r$. A power of a power multiplies the exponents: $(a^s)^r=a^{sr}$.','La potencia de un producto es el producto de las potencias: $(ab)^r=a^r b^r$. La potencia de una potencia multiplica los exponentes: $(a^s)^r=a^{sr}$.'),
   `$${k}=${b}^{${e}}$`,`$\\left(${b}^{${e}}\\right)^{${pw}}=${ex(String(b),E)},\\quad \\left(x^{${p}}\\right)^{${pw}}=${ex('x',P)}$`]
  return finish(q,`${ex(String(b),E)}${ex('x',P)}`,[`${ex(String(b),Eadd)}${ex('x',Padd)}`,`${b}^{${e}}${ex('x',P)}`,`${b}^{${e}}${ex('x',Padd)}`,`${ex(String(b),E)}${ex('x',Padd)}`],rotate)
 }

 if(topic===2){
  const m=mode(3),parent=m===2?pick(['|x|','x^3']):'x^2',up=next(2)===0,right=next(2)===0
  const inner=(h:string,r:boolean)=>parent==='|x|'?`|x${r?'-':'+'}${h}|`:parent==='x^3'?`(x${r?'-':'+'}${h})^3`:`(x${r?'-':'+'}${h})^2`
  const eq=(h:string,v:string,r:boolean,u:boolean)=>`y=${inner(h,r)}${u?'+':'-'}${v}`
  const H=m===0?'h':String(between(1,9)),V=m===0?'v':String(between(1,9))
  q.data={mode:m,parent,up,right,H,V};q.variant=['symbolic','numeric','other-parent'][m]
  const dirs=`${up?'up':'down'} ${V} unit${V==='1'?'':'s'} and ${right?'right':'left'} ${H} unit${H==='1'?'':'s'}`,dirsSp=`${V} unidad${V==='1'?'':'es'} hacia ${up?'arriba':'abajo'} y ${H} unidad${H==='1'?'':'es'} hacia la ${right?'derecha':'izquierda'}`
  q.prompt=m===0?es(`In the standard (x,y) coordinate plane, the function $y=x^2$ will be translated ${up?'up':'down'} $v$ units and ${right?'right':'left'} $h$ units, where $v$ and $h$ are positive real numbers. Which of the following is an equation of the translated function?`,
    `En el plano de coordenadas (x,y), la función $y=x^2$ se trasladará $v$ unidades hacia ${up?'arriba':'abajo'} y $h$ unidades hacia la ${right?'derecha':'izquierda'}, donde $v$ y $h$ son números reales positivos. ¿Cuál de las siguientes es una ecuación de la función trasladada?`)
   :es(`In the standard (x,y) coordinate plane, the graph of $y=${parent}$ will be translated ${dirs}. Which of the following is an equation of the translated graph?`,`En el plano de coordenadas (x,y), la gráfica de $y=${parent}$ se trasladará ${dirsSp}. ¿Cuál de las siguientes es una ecuación de la gráfica trasladada?`)
  q.solution=[es('A vertical shift adds outside the function: $+k$ moves up and $-k$ moves down.','Un desplazamiento vertical se suma fuera de la función: $+k$ sube y $-k$ baja.'),
   es('A horizontal shift changes $x$ inside the function, opposite the sign: $x-h$ moves right and $x+h$ moves left.','Un desplazamiento horizontal cambia $x$ dentro de la función, con el signo contrario: $x-h$ mueve a la derecha y $x+h$ a la izquierda.'),
   `$${eq(H,V,right,up)}$`]
  return finish(q,eq(H,V,right,up),[eq(H,V,!right,up),eq(H,V,right,!up),eq(H,V,!right,!up),`y=${inner(V,right)}${up?'+':'-'}${H}`],rotate)
 }

 if(topic===3){
  const m=mode(3),W=between(8,20),L=(v=>v===W?v+2:v)(between(6,18)),b=between(1,4)
  const unit=pick([{en:'feet',sp:'pies',s:'ft'},{en:'meters',sp:'metros',s:'m'}]),place=pick([{en:'rectangular patio',sp:'patio rectangular'},{en:'rectangular pool',sp:'piscina rectangular'},{en:'rectangular garden',sp:'jardín rectangular'}])
  const outer=(W+2*b)*(L+2*b),border=outer-W*L
  q.data={mode:m,W,L,b,outer,border};q.variant=['border','outer','inside-frame'][m]
  if(m<2){
   q.figure={kind:'border',inner:[`${W} ${unit.s}`,`${L} ${unit.s}`],outer:null,width:`${b} ${unit.s}`}
   const ask=m===0?'What is the area, in square units, of the border alone?':'What is the total area, in square units, covered by the space and its border together?'
   const askSp=m===0?'¿Cuál es el área, en unidades cuadradas, solo del borde?':'¿Cuál es el área total, en unidades cuadradas, que cubren el espacio y su borde juntos?'
   q.prompt=es(`A ${place.en} is ${W} ${unit.en} wide and ${L} ${unit.en} long. As shown in the drawing, there is a ${b}-${unit.en.replace(/s$/,'').replace('fee','foo')}-wide border around the entire space. ${ask}`,`Un${place.sp.startsWith('piscina')?'a':''} ${place.sp} mide ${W} ${unit.sp} de ancho y ${L} ${unit.sp} de largo. Como muestra el dibujo, hay un borde de ${b} ${unit.sp} de ancho alrededor de todo el espacio. ${askSp}`)
   q.solution=[es(`The border adds ${b} on each side, so the outer rectangle is $${W}+2\\cdot ${b}=${W+2*b}$ by $${L}+2\\cdot ${b}=${L+2*b}$.`,`El borde agrega ${b} en cada lado, así que el rectángulo exterior mide $${W}+2\\cdot ${b}=${W+2*b}$ por $${L}+2\\cdot ${b}=${L+2*b}$.`),
    `$${W+2*b}\\cdot ${L+2*b}=${outer}$`,...(m===0?[es(`Take away the inside: $${outer}-${W}\\cdot ${L}=${border}$`,`Quita el interior: $${outer}-${W}\\cdot ${L}=${border}$`)]:[])]
   const wrong=m===0?[outer,(W+b)*(L+b)-W*L,2*b*(W+L),(W+b)*(L+b),W*L,2*b*(W+L)+b*b]:[(W+b)*(L+b),W*L+2*b*(W+L),border,(W+2*b)*L,W*L+b*b]
   return finish(q,String(m===0?border:outer),wrong.map(String),rotate,'numeric')
  }
  const oW=W+2*b,oL=L+2*b
  q.figure={kind:'border',inner:['?','?'],outer:[`${oW} ${unit.s}`,`${oL} ${unit.s}`],width:`${b} ${unit.s}`}
  q.prompt=es(`A rectangular picture frame measures ${oW} ${unit.en === 'feet'?'inches':'centimeters'} by ${oL} ${unit.en === 'feet'?'inches':'centimeters'} on the outside. The frame is ${b} ${unit.en === 'feet'?'inch':'centimeter'}${b===1?'':'es'.slice(unit.en==='feet'?0:1)} wide on every side. What is the area, in square units, of the picture inside the frame?`,
   `Un marco rectangular mide ${oW} por ${oL} ${unit.en==='feet'?'pulgadas':'centímetros'} por fuera. El marco tiene ${b} ${unit.en==='feet'?'pulgada':'centímetro'}${b===1?'':'s'} de ancho en cada lado. ¿Cuál es el área, en unidades cuadradas, de la imagen dentro del marco?`)
  q.figure.outer=[`${oW}`,`${oL}`];q.figure.width=`${b}`
  q.solution=[es(`The frame takes ${b} from each side, so the picture is $${oW}-2\\cdot ${b}=${W}$ by $${oL}-2\\cdot ${b}=${L}$.`,`El marco quita ${b} de cada lado, así que la imagen mide $${oW}-2\\cdot ${b}=${W}$ por $${oL}-2\\cdot ${b}=${L}$.`),`$${W}\\cdot ${L}=${W*L}$`]
  return finish(q,String(W*L),[String((oW-b)*(oL-b)),String(oW*oL),String(oW*oL-W*L),String((oW-2*b)*oL),String(W*L+2*b)],rotate,'numeric')
 }

 // topic 4: common multiples (greatest/least with a given number of digits)
 const m=mode(3),pairs:[number,number][]=[[7,3],[6,4],[4,10],[9,6],[8,6],[5,6],[3,8],[4,7],[6,15],[12,8]]
 for(;;){
  const [a,b]=pick(pairs),l=a*b/gcd(a,b)
  const lo=m===2?100:10,hi=m===2?999:99,greatest=m!==1
  const mults=Array.from({length:Math.floor(hi/l)},(_,i)=>(i+1)*l).filter(v=>v>=lo)
  if(mults.length<2&&m!==1)continue
  if(!mults.length)continue
  const ans=greatest?mults[mults.length-1]:mults[0],digits=m===2?3:2
  q.data={mode:m,a,b,l,ans,digits,greatest};q.variant=['greatest-2-digit','least-2-digit','greatest-3-digit'][m]
  q.prompt=es(`What is the ${greatest?'greatest':'least'} ${digits}-digit integer that is divisible by ${a} and is a multiple of ${b}?`,`¿Cuál es el ${greatest?'mayor':'menor'} entero de ${digits} dígitos que es divisible entre ${a} y es múltiplo de ${b}?`)
  q.solution=[es(`A number divisible by both ${a} and ${b} is a multiple of their least common multiple: $\\mathrm{lcm}(${a},${b})=${l}$.`,`Un número divisible entre ${a} y ${b} es múltiplo de su mínimo común múltiplo: $\\mathrm{lcm}(${a},${b})=${l}$.`),
   es(`The ${digits}-digit multiples of $${l}$: $${mults.slice(0,6).join(',\\ ')}${mults.length>6?',\\ \\ldots':''}$`,`Los múltiplos de $${l}$ con ${digits} dígitos: $${mults.slice(0,6).join(',\\ ')}${mults.length>6?',\\ \\ldots':''}$`),
   es(`The ${greatest?'greatest':'least'} is $${ans}$.`,`El ${greatest?'mayor':'menor'} es $${ans}$.`)]
  const onlyA=Array.from({length:hi},(_,i)=>i+1).filter(v=>v>=lo&&v%a===0&&v%l!==0),onlyB=Array.from({length:hi},(_,i)=>i+1).filter(v=>v>=lo&&v%b===0&&v%l!==0)
  const pickEnd=(list:number[])=>greatest?list[list.length-1]:list[0]
  const wrong=[pickEnd(onlyA),pickEnd(onlyB),greatest?mults[mults.length-2]:mults[1],l<lo?l*Math.ceil(lo/l)+l:l,greatest?mults[0]:mults[mults.length-1],a*b,a*b*(greatest?Math.floor(hi/(a*b)):1)].filter(v=>v!==undefined&&v!==ans&&v>=1)
  if(new Set(wrong).size<3)continue
  return finish(q,String(ans),wrong.map(String),rotate,'numeric')
 }
}
