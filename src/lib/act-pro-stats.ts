// ACT Pro Lab · Module 5: Statistics & Probability (teacher plan, December 29, 2026). Original questions, five skills that
// follow ACT's category: center and spread, data collection, two-variable data, and probability with sample spaces.
// Same rules as Modules 1 to 4.
import {es,esRows} from './generated-spanish.ts'
import {finishTraps,distinct,ratio,type ProQuestion,type Trap} from './act-pro-kit.ts'
import {makeRandom} from './preact-rounds.ts'
import {line,text,type GeoFigure,type GeoItem} from './act-pro-draw.ts'

type SQ=ProQuestion<GeoFigure>
export const proStatsTitle='ACT Pro Lab · Statistics & Probability'
export const proStatsEyebrow='ACT PRO · MODULE 5 OF 6'
export const proStatsSkill='Find averages and spread, read tables and graphs, use trend lines and samples, count outcomes, and find probabilities.'
export const proStatsSkills=['Averages and spread','Reading data','Trends and samples','Counting outcomes','Probability']
export const proStatsChampion='Module 5 champion! All five gold stars.'
export const proStatsInfo=[
 {label:'Skills',value:'ACT Statistics & Probability: mean, median and standard deviation, two-way tables, dot plots, box plots, histograms, lines of best fit, correlation, samples, counting, probability and expected value.'},
 {label:'Scoring',value:'Gold stars out of 5. Three blue stars in a row on a skill become its gold star. A miss resets only that skill’s run. With a hint, a correct answer keeps the run but adds no star.'},
 {label:'Special Features',value:'Two hints, the formula to know, what went wrong on each wrong choice, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.'},
] as const

const F={
 mean:{name:es('Mean (average)','Media (promedio)'),tex:'\\text{total}=\\text{mean}\\cdot n'},
 weighted:{name:es('Mean of two groups together','Media de dos grupos juntos'),tex:'\\frac{n_1\\cdot \\bar{x}_1+n_2\\cdot \\bar{x}_2}{n_1+n_2}'},
 median:{name:es('Place of the median, in order','Lugar de la mediana, en orden'),tex:'\\frac{n+1}{2}'},
 sd:{name:es('Standard deviation','Desviación estándar'),tex:'\\sigma=\\sqrt{\\frac{\\sum(x-\\bar{x})^2}{n}}'},
 given:{name:es('Conditional probability','Probabilidad condicional'),tex:'P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}'},
 iqr:{name:es('Interquartile range','Rango intercuartil'),tex:'\\text{IQR}=Q_3-Q_1'},
 share:{name:es('Part of the whole','Parte del total'),tex:'\\frac{\\text{part}}{\\text{total}}'},
 residual:{name:es('Residual','Residuo'),tex:'\\text{actual}-\\text{predicted}'},
 slope:{name:es('Line of best fit','Recta de mejor ajuste'),tex:'y=mx+b'},
 corr:{name:es('Correlation coefficient','Coeficiente de correlación'),tex:'-1\\le r\\le 1'},
 estimate:{name:es('Estimate from a sample','Estimación con una muestra'),tex:'\\frac{\\text{yes}}{\\text{sample}}\\cdot N'},
 random:{name:es('Random sample','Muestra aleatoria'),tex:'\\frac{1}{N}'},
 counting:{name:es('Counting principle','Principio de conteo'),tex:'a\\cdot b\\cdot c'},
 perm:{name:es('Permutation: order matters','Permutación: el orden importa'),tex:'{}_nP_k=\\frac{n!}{(n-k)!}'},
 comb:{name:es('Combination: order does not matter','Combinación: el orden no importa'),tex:'{}_nC_k=\\frac{n!}{k!(n-k)!}'},
 or:{name:es('Probability of A or B','Probabilidad de A o B'),tex:'P(A)+P(B)-P(A\\cap B)'},
 sample:{name:es('Probability','Probabilidad'),tex:'\\frac{\\text{wins}}{\\text{all outcomes}}'},
 both:{name:es('Probability of A and then B','Probabilidad de A y luego B'),tex:'P(A)\\cdot P(B\\mid A)'},
 atLeast:{name:es('At least one','Al menos uno'),tex:'1-P(\\text{none})'},
 expected:{name:es('Expected value','Valor esperado'),tex:'\\sum x\\cdot P(x)'},
}
type Pair=readonly [en:string,sp:string]
const sum=(a:readonly number[])=>a.reduce((n,x)=>n+x,0),up=(a:readonly number[])=>[...a].sort((x,y)=>x-y),list=(a:readonly number[])=>a.join(',\\ ')
/** Decimal without float noise or trailing zeros. */
const dec=(n:number)=>String(Number(n.toFixed(4)))
const fact=(n:number):number=>n<2?1:n*fact(n-1),nP=(n:number,k:number)=>fact(n)/fact(n-k),nC=(n:number,k:number)=>nP(n,k)/fact(k)
const down=(n:number,k:number)=>Array.from({length:k},(_,i)=>n-i).join('\\cdot ')
const word=(x:number,y:number,s:string):GeoItem=>({t:'text',at:[x,y],s,words:true})

/** A table: words are translated on the page, numbers are not. */
function tableFigure(rows:string[][],first:number,cell:number,alt:string):GeoFigure{
 const h=40,w=first+cell*(rows[0].length-1),items:GeoItem[]=[line([[2,2],[w+2,2],[w+2,h+2],[2,h+2]],{fill:true,thin:true},true)]
 for(let i=0;i<=rows.length;i++)items.push(line([[2,2+i*h],[w+2,2+i*h]]))
 for(let j=0;j<=rows[0].length;j++){const x=j?2+first+(j-1)*cell:2;items.push(line([[x,2],[x,2+rows.length*h]]))}
 rows.forEach((r,i)=>r.forEach((s,j)=>{if(!s)return;const x=j?2+first+(j-.5)*cell:2+first/2,y=2+(i+.5)*h;items.push(/[a-z]/i.test(s)?word(x,y,s):text([x,y],s))}))
 return {w:w+4,h:rows.length*h+4,alt,items}
}
function dotPlot(values:readonly number[],max:number,label:string):GeoFigure{
 const u=42,X=(v:number)=>30+v*u,most=Math.max(...Array.from({length:max+1},(_,v)=>values.filter(x=>x===v).length)),base=22+most*20,items:GeoItem[]=[line([[12,base],[X(max)+18,base]])]
 for(let v=0;v<=max;v++){items.push(line([[X(v),base-5],[X(v),base+5]]),text([X(v),base+18],String(v)));values.filter(x=>x===v).forEach((_,i)=>items.push({t:'dot',at:[X(v),base-16-i*20],r:7}))}
 items.push(word((12+X(max)+18)/2,base+44,label))
 return {w:X(max)+30,h:base+60,alt:'A dot plot. Each dot is one student',items}
}
function boxPlot(v:readonly number[]):GeoFigure{
 const lo=v[0],k=300/(v[4]-lo),X=(n:number)=>28+(n-lo)*k,y=68,a=y-24,b=y+24
 const items:GeoItem[]=[line([[X(v[1]),a],[X(v[3]),a],[X(v[3]),b],[X(v[1]),b]],{fill:true},true),line([[X(v[2]),a],[X(v[2]),b]],{strong:true}),line([[X(v[0]),y],[X(v[1]),y]]),line([[X(v[3]),y],[X(v[4]),y]]),line([[X(v[0]),y-12],[X(v[0]),y+12]]),line([[X(v[4]),y-12],[X(v[4]),y+12]])]
 for(const [i,n] of v.entries())items.push(text([X(n),i===0||i===4?y-28:a-16],String(n)))
 items.push(word(178,b+22,'Test scores'))
 return {w:356,h:b+38,alt:'A box plot with its five numbers labeled',items}
}
function histogram(counts:readonly number[],bins:readonly string[]):GeoFigure{
 const top=Math.max(...counts)+1,u=16,base=20+top*u,left=62,w=62,items:GeoItem[]=[]
 for(let n=1;n<=top;n++)items.push(line([[left,base-n*u],[left+w*counts.length,base-n*u]],{thin:true}))
 counts.forEach((c,i)=>items.push(line([[left+i*w,base],[left+i*w,base-c*u],[left+(i+1)*w,base-c*u],[left+(i+1)*w,base]],{fill:true},true)))
 for(let n=0;n<=top;n+=2)items.push(text([left-16,base-n*u],String(n)))
 bins.forEach((s,i)=>items.push(text([left+(i+.5)*w,base+16],s)))
 items.push(line([[left,20],[left,base],[left+w*counts.length,base]]),word(left+w*counts.length/2,base+42,'Test scores'),{t:'text',at:[16,(20+base)/2],s:'Students',words:true,turn:true})
 return {w:left+w*counts.length+14,h:base+58,alt:'A histogram of test scores',items}
}
/** Points whose correlation is exactly r: noise with the x part removed, mixed back in. */
function scatter(r:number,next:(n:number)=>number):GeoFigure{
 const n=14,xs=Array.from({length:n},(_,i)=>i+next(70)/100),std=(a:number[])=>{const m=sum(a)/n,s=Math.sqrt(sum(a.map(x=>(x-m)**2)));return a.map(x=>(x-m)/s)}
 const x=std(xs),e0=Array.from({length:n},()=>next(1000)/1000),m=sum(e0)/n,b=sum(e0.map((e,i)=>(e-m)*x[i])),e=std(e0.map((v,i)=>v-m-b*x[i])),y=x.map((v,i)=>r*v+Math.sqrt(1-r*r)*e[i])
 const box=(a:number[],lo:number,size:number)=>{const p=Math.min(...a),q=Math.max(...a);return a.map(v=>lo+(v-p)/(q-p)*size)}
 const px=box(x,46,210),py=box(y,0,160)
 return {w:298,h:214,alt:'A scatterplot of points',items:[line([[28,14],[28,198],[272,198]]),...px.map((v,i):GeoItem=>({t:'dot',at:[v,184-py[i]],r:5})),text([15,24],'y',true),text([284,197],'x',true)]}
}

export function proStatsQuestion(topic:number,version:number,seed:number):SQ{
 const {next,pick,between,shuffle,mode}=makeRandom(topic,version,seed,67)
 const q:SQ={id:`pro5-${topic}-${version}-${seed}`,prompt:'',givens:[],choices:[],answer:0,solution:[],variant:'',data:{}}
 const rotate=next(4),m=mode(4)

 if(topic===0){
  if(m===0)for(;;){
   const k=between(3,5),T=between(72,92),d=pick([-4,-3,-2,-1,1,2,3,4]),mean=T-d,v=T+k*d
   const s=Array.from({length:k-1},()=>mean+between(-9,9)),last=k*mean-sum(s);s.push(last)
   if(last<55||last>100||v>100||v<55||Math.max(...s)>100||new Set(s).size<k||s.includes(T)||s.includes(v))continue
   const total=T*(k+1),traps:Trap[]=[
    [String(2*T-mean),es(`This averages only 2 numbers: the old mean and the new score. The new mean uses all $${k+1}$ scores.`,`Esto promedia solo 2 números: la media anterior y la nueva calificación. La nueva media usa las $${k+1}$ calificaciones.`)],
    [String(T),es(`A score of $${T}$ is not enough to move the mean to $${T}$. The mean so far is $${mean}$.`,`Una calificación de $${T}$ no basta para mover la media a $${T}$. La media hasta ahora es $${mean}$.`)],
    [String(mean),es(`This is the mean of the first $${k}$ scores. The question asks for the **next score**.`,`Esta es la media de las primeras $${k}$ calificaciones. La pregunta pide la **próxima calificación**.`)]]
   if(!distinct(String(v),traps))continue
   q.variant='mean-missing';q.data={s,T,k};q.formula=F.mean;q.givens=[list(s)]
   q.prompt=es(`A student’s first $${k}$ quiz scores are shown. What must the next score be so the **mean** of all $${k+1}$ scores is exactly $${T}$?`,`Se muestran las primeras $${k}$ calificaciones de un estudiante. ¿Cuál debe ser la próxima calificación para que la **media** de las $${k+1}$ calificaciones sea exactamente $${T}$?`)
   q.hints=[es(`Think about the **total score**. What must all $${k+1}$ scores add up to?`,`Piensa en la **suma total**. ¿Cuánto deben sumar las $${k+1}$ calificaciones?`),es(`All $${k+1}$ scores must add up to $${T}\\cdot ${k+1}=${total}$. Take away the scores you have.`,`Las $${k+1}$ calificaciones deben sumar $${T}\\cdot ${k+1}=${total}$. Quita las calificaciones que ya tienes.`)]
   q.solution=[es(`**Total needed**: $${T}\\cdot ${k+1}=${total}$`,`**Total necesario**: $${T}\\cdot ${k+1}=${total}$`),es(`**Total so far**: $${s.join('+')}=${k*mean}$`,`**Total hasta ahora**: $${s.join('+')}=${k*mean}$`),es(`Subtract to find the **next score**: $${total}-${k*mean}=${v}$`,`Resta para hallar la **próxima calificación**: $${total}-${k*mean}=${v}$`)]
   return finishTraps(q,String(v),traps,rotate)
  }
  if(m===1)for(;;){
   const n1=2*between(4,12),n2=2*between(4,16),a=between(68,95),b=between(68,95),N=n1+n2,v=(n1*a+n2*b)/N
   if(n1===n2||Math.abs(a-b)<4||!Number.isInteger(v))continue
   const big=n1>n2?a:b,traps:Trap[]=[
    [dec((a+b)/2),es(`This is halfway between $${a}$ and $${b}$. The classes are **not the same size**, so the bigger class counts more.`,`Esto es el punto medio entre $${a}$ y $${b}$. Las clases **no son del mismo tamaño**, así que la clase más grande cuenta más.`)],
    [dec(a+b-v),es(`The class sizes are **switched**. $${n1}$ students go with $${a}$, and $${n2}$ students go with $${b}$.`,`Los tamaños de las clases están **cambiados**. $${n1}$ estudiantes van con $${a}$, y $${n2}$ estudiantes van con $${b}$.`)],
    [String(big),es(`This is only the mean of the bigger class. Use **both** classes.`,`Esta es solo la media de la clase más grande. Usa **las dos** clases.`)]]
   if(!distinct(String(v),traps))continue
   q.variant='weighted-mean';q.data={n1,n2,a,b};q.formula=F.weighted
   q.prompt=es(`A class of $${n1}$ students has a mean score of $${a}$. A class of $${n2}$ students has a mean score of $${b}$. What is the **mean** score of all the students together?`,`Una clase de $${n1}$ estudiantes tiene una calificación media de $${a}$. Una clase de $${n2}$ estudiantes tiene una calificación media de $${b}$. ¿Cuál es la calificación **media** de todos los estudiantes juntos?`)
   q.hints=[es('Find the **total points** for each class first.','Primero halla el **total de puntos** de cada clase.'),es(`The totals are $${n1}\\cdot ${a}=${n1*a}$ and $${n2}\\cdot ${b}=${n2*b}$. Add them. How many students are there?`,`Los totales son $${n1}\\cdot ${a}=${n1*a}$ y $${n2}\\cdot ${b}=${n2*b}$. Súmalos. ¿Cuántos estudiantes hay?`)]
   q.solution=[es(`**Total points** in each class: $${n1}\\cdot ${a}=${n1*a}$ and $${n2}\\cdot ${b}=${n2*b}$`,`**Total de puntos** en cada clase: $${n1}\\cdot ${a}=${n1*a}$ y $${n2}\\cdot ${b}=${n2*b}$`),es(`**Add** the points: $${n1*a}+${n2*b}=${v*N}$`,`**Suma** los puntos: $${n1*a}+${n2*b}=${v*N}$`),es(`Divide by **all the students**: $\\frac{${v*N}}{${N}}=${v}$`,`Divide entre **todos los estudiantes**: $\\frac{${v*N}}{${N}}=${v}$`)]
   return finishTraps(q,String(v),traps,rotate)
  }
  if(m===2)for(;;){
   const s=Array.from({length:6},()=>between(4,40)),o=up(s),v=(o[2]+o[3])/2,raw=(s[2]+s[3])/2,mean=sum(s)/6
   if(new Set(s).size<6||o[3]-o[2]<2||String(s)===String(o))continue
   const traps:Trap[]=[
    [dec(raw),es(`This uses the middle of the list **before** putting it in order.`,`Esto usa el medio de la lista **antes** de ponerla en orden.`)],
    ...(Number.isInteger(mean*2)?[[dec(mean),es('This is the **mean**. The median is the middle number.','Esta es la **media**. La mediana es el número del medio.')] as Trap]:[]),
    [String(o[2]),es(`There are two middle numbers. $${o[2]}$ is only one of them. Go **halfway** between them.`,`Hay dos números en el medio. $${o[2]}$ es solo uno de ellos. Busca el **punto medio** entre ellos.`)],
    [String(o[3]),es(`There are two middle numbers, and $${o[3]}$ is only one of them. Go **halfway** between them.`,`Hay dos números en el medio, y $${o[3]}$ es solo uno de ellos. Busca el **punto medio** entre ellos.`)]]
   if(!distinct(dec(v),traps))continue
   q.variant='median-list';q.data={s};q.formula=F.median;q.givens=[list(s)]
   q.prompt=es('What is the **median** of the numbers shown?','¿Cuál es la **mediana** de los números dados?')
   q.hints=[es('Write the numbers **in order**, smallest to largest.','Escribe los números **en orden**, de menor a mayor.'),es(`With 6 numbers there are two in the middle: $${o[2]}$ and $${o[3]}$.`,`Con 6 números hay dos en el medio: $${o[2]}$ y $${o[3]}$.`)]
   q.solution=[es(`Put them **in order**: $${list(o)}$`,`Ponlos **en orden**: $${list(o)}$`),es(`In the **middle** are $${o[2]}$ and $${o[3]}$.`,`En el **medio** están $${o[2]}$ y $${o[3]}$.`),es(`Go halfway between them: $\\frac{${o[2]}+${o[3]}}{2}=${dec(v)}$`,`Busca el punto medio entre ellos: $\\frac{${o[2]}+${o[3]}}{2}=${dec(v)}$`)]
   return finishTraps(q,dec(v),traps,rotate)
  }
  const c=between(14,30),w=between(6,9),t=between(2,3),C=c+between(20,40),most=next(2)===1
  const set=(...o:number[])=>list(o),wide=set(c-w,c-w,c,c+w,c+w),ends=set(c-w,c,c,c,c+w),near=set(c-t,c-t,c,c+t,c+t),high=set(C-1,C-1,C,C+1,C+1)
  q.formula=F.sd;q.wide=true
  q.solution=[es('The **standard deviation** tells how far the numbers are from their mean.','La **desviación estándar** dice qué tan lejos están los números de su media.')]
  if(most){
   q.variant='spread-most';q.data={c,w,t,C}
   q.prompt=es('Which data set has the **greatest** standard deviation?','¿Qué conjunto de datos tiene la **mayor** desviación estándar?')
   q.hints=[es('You do not need to calculate. Look for the numbers that are **most spread out**.','No necesitas calcular. Busca los números que están **más separados**.'),es('Find the mean of each set. Which set has the most numbers **far from** its mean?','Halla la media de cada conjunto. ¿Qué conjunto tiene más números **lejos de** su media?')]
   q.solution.push(es(`In the answer, the mean is $${c}$ and 4 of the 5 numbers are $${w}$ away from it.`,`En la respuesta, la media es $${c}$ y 4 de los 5 números están a $${w}$ de ella.`),es('Every other set has more numbers **close to the mean**.','Los otros conjuntos tienen más números **cerca de la media**.'))
   return finishTraps(q,wide,[
    [high,es('These numbers are the biggest, but they are **close together**. Size does not matter, only spread.','Estos números son los más grandes, pero están **muy juntos**. El tamaño no importa, solo la separación.')],
    [ends,es(`The ends are far apart, but 3 of the numbers are **right at the mean**, $${c}$.`,`Los extremos están lejos, pero 3 de los números están **justo en la media**, $${c}$.`)],
    [near,es(`These numbers are only $${t}$ away from the mean. Another set is **more spread out**.`,`Estos números están a solo $${t}$ de la media. Otro conjunto está **más separado**.`)]],rotate)
  }
  q.variant='spread-least';q.data={c,w,t,C}
  q.prompt=es('Which data set has the **smallest** standard deviation?','¿Qué conjunto de datos tiene la **menor** desviación estándar?')
  q.hints=[es('You do not need to calculate. Look for the numbers that are **closest together**.','No necesitas calcular. Busca los números que están **más juntos**.'),es('Find the mean of each set. Which set has all its numbers **close to** its mean?','Halla la media de cada conjunto. ¿Qué conjunto tiene todos sus números **cerca de** su media?')]
  q.solution.push(es(`In the answer, the mean is $${C}$ and every number is within $1$ of it.`,`En la respuesta, la media es $${C}$ y cada número está a $1$ o menos de ella.`),es('The numbers are big, but **big is not spread out**.','Los números son grandes, pero **grande no es separado**.'))
  return finishTraps(q,high,[
   [near,es(`These are smaller numbers, but they are $${t}$ away from the mean. Another set is **closer together**.`,`Estos números son más pequeños, pero están a $${t}$ de la media. Otro conjunto está **más junto**.`)],
   [ends,es(`Three numbers are at the mean, but the two ends are **far away**.`,`Tres números están en la media, pero los dos extremos están **muy lejos**.`)],
   [wide,es('This set is the **most** spread out. The question asks for the smallest.','Este conjunto es el **más** separado. La pregunta pide la menor.')]],rotate)
 }

 if(topic===1){
  if(m===0)for(;;){
   const n=[between(8,40),between(8,40),between(8,40),between(8,40)],T=sum(n),kind=next(4),r=next(2),c=next(2)
   const rows=[n[0]+n[1],n[2]+n[3]],cols=[n[0]+n[2],n[1]+n[3]],part=n[2*r+c],byRow=next(2)===0,whole=byRow?rows[r]:cols[c],other=byRow?cols[c]:rows[r],rest=whole-part
   const school=kind<2,R:Pair[]=school?[['Grade 11','Grado 11'],['Grade 12','Grado 12']]:[['Morning','Mañana'],['Evening','Noche']],K:Pair[]=school?[['Car','Auto'],['Bus','Autobús']]:[['Coffee','Café'],['Tea','Té']]
   const traps:Trap[]=[
    [ratio(part,T),es(`This is out of **everyone**, $${T}$. The person is picked from only one group, $${whole}$.`,`Esto es de **todos**, $${T}$. La persona se elige de un solo grupo, $${whole}$.`)],
    [ratio(part,other),es(`The top number is right. The bottom number, $${other}$, is the **wrong group**. Read who gets picked.`,`El número de arriba está bien. El número de abajo, $${other}$, es del **grupo equivocado**. Lee a quién se elige.`)],
    [ratio(rest,whole),es(`You found the **other part**: $${rest}$ out of $${whole}$.`,`Hallaste la **otra parte**: $${rest}$ de $${whole}$.`)]]
   if(!distinct(ratio(part,whole),traps)||whole===other)continue
   q.variant='two-way';q.data={part,whole,T};q.formula=F.given
   q.figure=tableFigure([['',K[0][0],K[1][0],'Total'],[R[0][0],...n.slice(0,2).map(String),String(rows[0])],[R[1][0],...n.slice(2).map(String),String(rows[1])],['Total',...cols.map(String),String(T)]],104,84,'A two-way table with totals')
   const low=(s:string)=>s.toLowerCase(),[Re,Rs]=R[r],[Ke,Ks]=K[c]
   q.prompt=school?(byRow?es(`The table shows how students get to school. One **${Re}** student is picked at random. What is the probability that this student comes by **${low(Ke)}**?`,`La tabla muestra cómo llegan los estudiantes a la escuela. Se elige al azar un estudiante de **${Rs}**. ¿Cuál es la probabilidad de que este estudiante llegue en **${low(Ks)}**?`)
     :es(`The table shows how students get to school. One student who comes by **${low(Ke)}** is picked at random. What is the probability that this student is in **${Re}**?`,`La tabla muestra cómo llegan los estudiantes a la escuela. Se elige al azar un estudiante que llega en **${low(Ks)}**. ¿Cuál es la probabilidad de que este estudiante esté en **${Rs}**?`))
    :(byRow?es(`The table shows what customers ordered at a shop. One **${low(Re)}** customer is picked at random. What is the probability that this customer ordered **${low(Ke)}**?`,`La tabla muestra lo que pidieron los clientes en una tienda. Se elige al azar un cliente de la **${low(Rs)}**. ¿Cuál es la probabilidad de que este cliente pidiera **${low(Ks)}**?`)
     :es(`The table shows what customers ordered at a shop. One customer who ordered **${low(Ke)}** is picked at random. What is the probability that this customer came in the **${low(Re)}**?`,`La tabla muestra lo que pidieron los clientes en una tienda. Se elige al azar un cliente que pidió **${low(Ks)}**. ¿Cuál es la probabilidad de que este cliente viniera en la **${low(Rs)}**?`))
   q.hints=[es('Who can be picked? Cover the rest of the table. Only **one row or one column** matters.','¿A quién se puede elegir? Tapa el resto de la tabla. Solo importa **una fila o una columna**.'),es(`The group has $${whole}$ people. That is the **bottom number**.`,`El grupo tiene $${whole}$ personas. Ese es el **número de abajo**.`)]
   q.solution=[es(`The person is picked from **one group** only: $${whole}$ people.`,`La persona se elige de **un solo grupo**: $${whole}$ personas.`),es(`In that group, the part you want is $${part}$.`,`En ese grupo, la parte que quieres es $${part}$.`),es(`**Part over group**: $${ratio(part,whole)===`\\frac{${part}}{${whole}}`?ratio(part,whole):`\\frac{${part}}{${whole}}=${ratio(part,whole)}`}$`,`**Parte sobre grupo**: $${ratio(part,whole)===`\\frac{${part}}{${whole}}`?ratio(part,whole):`\\frac{${part}}{${whole}}=${ratio(part,whole)}`}$`)]
   return finishTraps(q,ratio(part,whole),traps,rotate)
  }
  if(m===1)for(;;){
   const max=between(6,7),n=pick([9,11,13,15] as const),counts=Array.from({length:max+1},()=>next(4)),k=(n+1)/2
   if(sum(counts)!==n||Math.max(...counts)<2||!counts[max]||counts.filter(x=>x===Math.max(...counts)).length>1)continue
   const s=counts.flatMap((x,v)=>Array<number>(x).fill(v)),v=s[k-1],top=counts.indexOf(Math.max(...counts)),label=pick(['Books read','Pets at home','Movies seen'] as const)
   const traps:Trap[]=[
    [String(top),es(`$${top}$ has the tallest stack. That is the **mode**. The median is the middle dot.`,`$${top}$ tiene la columna más alta. Esa es la **moda**. La mediana es el punto del medio.`)],
    [dec(max/2),es(`This is the middle of the **number line**. Find the **middle dot**.`,`Este es el medio de la **recta numérica**. Busca el **punto del medio**.`)],
    [String(max-s[0]),es(`This is the **range**, highest minus lowest. The median is the middle dot.`,`Este es el **rango**, el mayor menos el menor. La mediana es el punto del medio.`)],
    [String(k),es(`The median is dot number $${k}$. Look at the number **under** that dot.`,`La mediana es el punto número $${k}$. Mira el número **debajo** de ese punto.`)]]
   if(!distinct(String(v),traps))continue
   q.variant='dot-median';q.data={s};q.formula=F.median;q.figure=dotPlot(s,max,label)
   q.prompt=es('Each dot shows one student. What is the **median** of the data?','Cada punto representa a un estudiante. ¿Cuál es la **mediana** de los datos?')
   q.hints=[es('Count all the dots. Which dot is in the **middle**?','Cuenta todos los puntos. ¿Qué punto está en el **medio**?'),es(`There are $${n}$ dots, so the middle one is dot number $${k}$. Count from the left.`,`Hay $${n}$ puntos, así que el del medio es el punto número $${k}$. Cuenta desde la izquierda.`)]
   q.solution=[es(`**Count the dots**: $${n}$`,`**Cuenta los puntos**: $${n}$`),es(`The **middle dot** is number $\\frac{${n}+1}{2}=${k}$`,`El **punto del medio** es el número $\\frac{${n}+1}{2}=${k}$`),es(`Count from the left, going up each stack. Dot number $${k}$ is above $${v}$.`,`Cuenta desde la izquierda, subiendo por cada columna. El punto número $${k}$ está sobre $${v}$.`)]
   return finishTraps(q,String(v),traps,rotate)
  }
  if(m===2)for(;;){
   const a=between(42,60),d=Array.from({length:4},()=>between(5,14)),v=[a,a+d[0],a+d[0]+d[1],a+d[0]+d[1]+d[2],a+sum(d)],iqr=v[3]-v[1],range=v[4]-v[0]
   if(v[4]>100||d.some(x=>x*300/range<40))continue
   const traps:Trap[]=[
    [String(range),es(`This is the **range**: $${v[4]}-${v[0]}$. The interquartile range uses only the box.`,`Este es el **rango**: $${v[4]}-${v[0]}$. El rango intercuartil usa solo la caja.`)],
    [String(v[2]),es(`$${v[2]}$ is the **median**, the line inside the box.`,`$${v[2]}$ es la **mediana**, la línea dentro de la caja.`)],
    [String(v[3]-v[2]),es(`This is only **part of the box**, from $${v[2]}$ to $${v[3]}$. Use the whole box.`,`Esto es solo **parte de la caja**, de $${v[2]}$ a $${v[3]}$. Usa la caja completa.`)]]
   if(!distinct(String(iqr),traps))continue
   q.variant='box-iqr';q.data={v};q.formula=F.iqr;q.figure=boxPlot(v)
   q.prompt=es('The **box plot** shows the test scores of a class. What is the **interquartile range**?','El **diagrama de caja** muestra las calificaciones de una clase. ¿Cuál es el **rango intercuartil**?')
   q.hints=[es('The interquartile range is the **width of the box**.','El rango intercuartil es el **ancho de la caja**.'),es(`The box goes from $${v[1]}$ to $${v[3]}$.`,`La caja va de $${v[1]}$ a $${v[3]}$.`)]
   q.solution=[es(`The **left side** of the box is $Q_1=${v[1]}$`,`El **lado izquierdo** de la caja es $Q_1=${v[1]}$`),es(`The **right side** of the box is $Q_3=${v[3]}$`,`El **lado derecho** de la caja es $Q_3=${v[3]}$`),es(`Subtract to get the **width of the box**: $${v[3]}-${v[1]}=${iqr}$`,`Resta para obtener el **ancho de la caja**: $${v[3]}-${v[1]}=${iqr}$`)]
   return finishTraps(q,String(iqr),traps,rotate)
  }
  for(;;){
   const c=Array.from({length:4},()=>between(1,9)),N=sum(c),cut=between(1,2),part=sum(c.slice(cut+1)),low=60+10*(cut+1),rest=N-part
   const first=c[cut+1],traps:Trap[]=[
    [ratio(rest,N),es(`This is the part **below** $${low}$. The question asks for $${low}$ or higher.`,`Esta es la parte **menor que** $${low}$. La pregunta pide $${low}$ o más.`)],
    part>=rest?[ratio(part+c[cut],N),es(`This also counts the bar **before** $${low}$. Start at $${low}$.`,`Esto también cuenta la barra **antes de** $${low}$. Empieza en $${low}$.`)]:[ratio(part,rest),es(`This compares to the students below $${low}$. The bottom number should be **all** the students.`,`Esto compara con los estudiantes por debajo de $${low}$. El número de abajo debe ser **todos** los estudiantes.`)],
    cut===2?[ratio(c[2]+c[3],N),es(`This also counts the bar **before** $${low}$. Start at $${low}$.`,`Esto también cuenta la barra **antes de** $${low}$. Empieza en $${low}$.`)]:[ratio(first,N),es(`This counts only **one bar**. Scores of $${low}$ or higher are in more than one bar.`,`Esto cuenta solo **una barra**. Las calificaciones de $${low}$ o más están en más de una barra.`)]]
   if(N<12||(cut===2&&part>=rest)||!distinct(ratio(part,N),traps))continue
   const bars=c.slice(cut+1),adds=bars.length>1?`${bars.join('+')}=${part}`:String(part)
   q.variant='histogram';q.data={c,cut};q.formula=F.share;q.figure=histogram(c,['60–69','70–79','80–89','90–99'])
   q.prompt=es(`The **histogram** shows the test scores of a class. What fraction of the students scored $${low}$ or higher?`,`El **histograma** muestra las calificaciones de una clase. ¿Qué fracción de los estudiantes obtuvo $${low}$ o más?`)
   q.hints=[es('The height of each bar is a **number of students**. Read every bar.','La altura de cada barra es un **número de estudiantes**. Lee cada barra.'),es(`The bars are $${list(c)}$. Add them to find **all** the students.`,`Las barras son $${list(c)}$. Súmalas para hallar **todos** los estudiantes.`)]
   q.solution=[es(`**All the students**: $${c.join('+')}=${N}$`,`**Todos los estudiantes**: $${c.join('+')}=${N}$`),es(`Students with $${low}$ or **higher**: $${adds}$`,`Estudiantes con $${low}$ o **más**: $${adds}$`),es(`**Part over total**: $${ratio(part,N)===`\\frac{${part}}{${N}}`?ratio(part,N):`\\frac{${part}}{${N}}=${ratio(part,N)}`}$`,`**Parte sobre total**: $${ratio(part,N)===`\\frac{${part}}{${N}}`?ratio(part,N):`\\frac{${part}}{${N}}=${ratio(part,N)}`}$`)]
   return finishTraps(q,ratio(part,N),traps,rotate)
  }
 }

 if(topic===2){
  if(m===0)for(;;){
   const s=between(3,9),b=between(38,62),x=between(2,8),r=between(2,9),pred=s*x+b,act=pred+r
   const traps:Trap[]=[
    [String(pred),es(`This is the score the line **predicts**. Now compare it to the real score, $${act}$.`,`Esta es la calificación que la recta **predice**. Ahora compárala con la calificación real, $${act}$.`)],
    [String(act-b),es(`This takes away $${b}$ but forgets the **hours**: $${s}\\cdot ${x}$.`,`Esto quita $${b}$ pero olvida las **horas**: $${s}\\cdot ${x}$.`)],
    [String(act-s*x),es(`This takes away $${s}\\cdot ${x}$ but forgets to **add on** $${b}$ in the prediction.`,`Esto quita $${s}\\cdot ${x}$ pero olvida **sumar** $${b}$ en la predicción.`)]]
   if(act>100||!distinct(String(r),traps))continue
   q.variant='fit-residual';q.data={s,b,x,act};q.formula=F.residual;q.givens=[`y=${s}x+${b}`]
   q.prompt=es(`The **line of best fit** shown predicts a test score $y$ from $x$ hours of study. One student studied $${x}$ hours and scored $${act}$. How many points **above the prediction** was this score?`,`La **recta de mejor ajuste** dada predice una calificación $y$ según $x$ horas de estudio. Un estudiante estudió $${x}$ horas y obtuvo $${act}$. ¿Cuántos puntos **por encima de la predicción** fue esta calificación?`)
   q.hints=[es(`First find what the line **predicts** for $${x}$ hours.`,`Primero halla lo que la recta **predice** para $${x}$ horas.`),es(`The prediction is $${s}\\cdot ${x}+${b}=${pred}$. Compare it to $${act}$.`,`La predicción es $${s}\\cdot ${x}+${b}=${pred}$. Compárala con $${act}$.`)]
   q.solution=[es(`Put in the hours to get the **prediction**: $y=${s}\\cdot ${x}+${b}=${pred}$`,`Pon las horas para obtener la **predicción**: $y=${s}\\cdot ${x}+${b}=${pred}$`),es(`**Actual minus predicted**: $${act}-${pred}=${r}$`,`**Real menos predicho**: $${act}-${pred}=${r}$`)]
   return finishTraps(q,String(r),traps,rotate)
  }
  if(m===1){
   const s=between(3,12),b=between(20,60),kind=next(3)
   q.variant='fit-slope';q.textChoices=true;q.data={s,b,kind};q.formula=F.slope;q.givens=[`y=${s}x+${b}`]
   const C=[
    {p:es(`The **line of best fit** shown predicts a test score $y$ from $x$ hours of study. What does the $${s}$ mean?`,`La **recta de mejor ajuste** dada predice una calificación $y$ según $x$ horas de estudio. ¿Qué significa el $${s}$?`),
     a:es(`Each extra hour of study adds about $${s}$ points.`,`Cada hora adicional de estudio suma unos $${s}$ puntos.`),z:es(`With no study, the score is about $${s}$ points.`,`Sin estudiar, la calificación es de unos $${s}$ puntos.`),
     r:es(`Each extra point takes about $${s}$ more hours.`,`Cada punto adicional requiere unas $${s}$ horas más.`),o:es(`Every student scored at least $${s}$ points.`,`Todos los estudiantes obtuvieron al menos $${s}$ puntos.`),
     w:es('Read the **slope** as points for each hour.','Lee la **pendiente** como puntos por cada hora.')},
    {p:es(`The **line of best fit** shown predicts the height $y$ of a plant, in centimeters, after $x$ weeks. What does the $${s}$ mean?`,`La **recta de mejor ajuste** dada predice la altura $y$ de una planta, en centímetros, después de $x$ semanas. ¿Qué significa el $${s}$?`),
     a:es(`The plant grows about $${s}$ centimeters each week.`,`La planta crece unos $${s}$ centímetros cada semana.`),z:es(`The plant started at about $${s}$ centimeters tall.`,`La planta empezó midiendo unos $${s}$ centímetros.`),
     r:es(`The plant takes about $${s}$ weeks to grow $1$ centimeter.`,`La planta tarda unas $${s}$ semanas en crecer $1$ centímetro.`),o:es(`The plant is never shorter than $${s}$ centimeters.`,`La planta nunca mide menos de $${s}$ centímetros.`),
     w:es('Read the **slope** as centimeters for each week.','Lee la **pendiente** como centímetros por cada semana.')},
    {p:es(`The **line of best fit** shown predicts the cups of lemonade sold, $y$, when it is $x$ degrees above $70$. What does the $${s}$ mean?`,`La **recta de mejor ajuste** dada predice los vasos de limonada vendidos, $y$, cuando hay $x$ grados por encima de $70$. ¿Qué significa el $${s}$?`),
     a:es(`Each extra degree sells about $${s}$ more cups.`,`Cada grado adicional vende unos $${s}$ vasos más.`),z:es(`At $70$ degrees, about $${s}$ cups are sold.`,`A $70$ grados, se venden unos $${s}$ vasos.`),
     r:es(`Each extra cup sold needs about $${s}$ more degrees.`,`Cada vaso adicional vendido necesita unos $${s}$ grados más.`),o:es(`At least $${s}$ cups are sold every day.`,`Se venden al menos $${s}$ vasos cada día.`),
     w:es('Read the **slope** as cups for each degree.','Lee la **pendiente** como vasos por cada grado.')}][kind]
   q.prompt=C.p
   q.hints=[es(`$${s}$ is multiplied by $x$. Is it the **slope** or the **starting value**?`,`$${s}$ multiplica a $x$. ¿Es la **pendiente** o el **valor inicial**?`),es('The **slope** tells how much $y$ changes when $x$ goes up by $1$.','La **pendiente** dice cuánto cambia $y$ cuando $x$ sube $1$.')]
   q.solution=[es(`$${s}$ is in front of $x$, so it is the **slope**.`,`$${s}$ está delante de $x$, así que es la **pendiente**.`),es(`When $x$ goes up by $1$, the prediction for $y$ **goes up by** $${s}$.`,`Cuando $x$ sube $1$, la predicción de $y$ **sube** $${s}$.`),C.w]
   return finishTraps(q,C.a,[[C.z,es(`The starting value is $${b}$, not $${s}$. That is where the line **starts**.`,`El valor inicial es $${b}$, no $${s}$. Ahí es donde la recta **empieza**.`)],[C.r,es('This is **backwards**. Slope is the change in $y$ for each $1$ of $x$.','Esto está **al revés**. La pendiente es el cambio en $y$ por cada $1$ de $x$.')],[C.o,es('The slope tells about **change**. It is not a smallest value.','La pendiente habla del **cambio**. No es un valor mínimo.')]],rotate)
  }
  if(m===2){
   const r=pick([.95,-.95,.6,-.6,0] as const),dir=r>0,strong=Math.abs(r)>.9
   const zero:Trap=['0',es('$0$ means **no pattern**. These points follow a line.','$0$ significa **sin patrón**. Estos puntos siguen una recta.')]
   q.variant='correlation';q.data={r};q.formula=F.corr;q.figure=scatter(r,next)
   q.prompt=es('Which value is closest to the **correlation coefficient** $r$ for the points shown?','¿Qué valor está más cerca del **coeficiente de correlación** $r$ para los puntos dados?')
   q.hints=[es('Read from left to right. Do the points **go up**, **go down**, or do neither?','Lee de izquierda a derecha. ¿Los puntos **suben**, **bajan** o ninguna de las dos?'),es('How close are the points to a line? Very close means $r$ is **almost** $1$ or $-1$.','¿Qué tan cerca están los puntos de una recta? Muy cerca significa que $r$ es **casi** $1$ o $-1$.')]
   const word1=r===0?es('The points do not go up or down. There is **no linear pattern**.','Los puntos no suben ni bajan. **No hay patrón lineal**.'):dir?es('The points **go up** from left to right, so $r$ is positive.','Los puntos **suben** de izquierda a derecha, así que $r$ es positivo.'):es('The points **go down** from left to right, so $r$ is negative.','Los puntos **bajan** de izquierda a derecha, así que $r$ es negativo.')
   const word2=r===0?es('With no pattern, $r$ is close to $0$.','Sin patrón, $r$ está cerca de $0$.'):strong?es('The points are **very close to a line**, so $r$ is almost $1$ or $-1$.','Los puntos están **muy cerca de una recta**, así que $r$ es casi $1$ o $-1$.'):es('The points are **loose** around the line, so $r$ is not almost $1$ or $-1$.','Los puntos están **dispersos** alrededor de la recta, así que $r$ no es casi $1$ o $-1$.')
   q.solution=[word1,word2]
   const flip:Trap=[String(-r),dir?es('This number is for points that **go down**. These points go up.','Este número es para puntos que **bajan**. Estos puntos suben.'):es('This number is for points that **go up**. These points go down.','Este número es para puntos que **suben**. Estos puntos bajan.')]
   return finishTraps(q,String(r),r===0?[['0.95',es('This number is for points **close to a line** that goes up.','Este número es para puntos **cerca de una recta** que sube.')],['-0.95',es('This number is for points **close to a line** that goes down.','Este número es para puntos **cerca de una recta** que baja.')],['0.6',es('This number needs points that **mostly go up**. These points do not.','Este número necesita puntos que **en su mayoría suben**. Estos puntos no lo hacen.')]]
    :[flip,zero,strong?[dir?'0.4':'-0.4',es('The direction is right, but this number is for **loose** points. These are close to a line.','La dirección es correcta, pero este número es para puntos **dispersos**. Estos están cerca de una recta.')]:[dir?'1':'-1',es('This number means **every point is on one line**. These points are not.','Este número significa que **todos los puntos están en una recta**. Estos puntos no lo están.')]],rotate)
  }
  if(next(2))for(;;){
   const s=pick([40,50,60,80,100] as const),f=between(5,15),N=s*f,k=between(6,s-5),v=k*f,pct=k*100/s,kind=next(2)
   const traps:Trap[]=[
    [String(N-v),es(`This is the estimate for the people who did **not** say yes.`,`Esta es la estimación de las personas que **no** dijeron que sí.`)],
    [String(k+N-s),es(`This adds the number of people who were not asked. Use a **proportion**, not adding.`,`Esto suma el número de personas a las que no se preguntó. Usa una **proporción**, no una suma.`)],
    [dec(pct),es(`This is the **percent** who said yes. The question asks for a number of people.`,`Este es el **porcentaje** que dijo que sí. La pregunta pide un número de personas.`)]]
   if(N<300||N>990||!distinct(String(v),traps)||!Number.isInteger(pct))continue
   q.variant='sample-estimate';q.data={s,N,k};q.formula=F.estimate
   q.prompt=kind?es(`A school has $${N}$ students. In a **random sample** of $${s}$ students, $${k}$ said yes to a later start time. About how many students in the whole school would say yes?`,`Una escuela tiene $${N}$ estudiantes. En una **muestra aleatoria** de $${s}$ estudiantes, $${k}$ dijeron que sí a empezar más tarde. ¿Aproximadamente cuántos estudiantes de toda la escuela dirían que sí?`):es(`A town has $${N}$ homes. In a **random sample** of $${s}$ homes, $${k}$ said yes to having a dog. About how many homes in the whole town would say yes?`,`Un pueblo tiene $${N}$ casas. En una **muestra aleatoria** de $${s}$ casas, $${k}$ dijeron que sí tienen perro. ¿Aproximadamente cuántas casas de todo el pueblo dirían que sí?`)
   q.hints=[es('What **fraction** of the sample said yes?','¿Qué **fracción** de la muestra dijo que sí?'),es(`The sample gives $\\frac{${k}}{${s}}$. Use the same fraction of $${N}$.`,`La muestra da $\\frac{${k}}{${s}}$. Usa la misma fracción de $${N}$.`)]
   q.solution=[es(`**Fraction** of the sample that said yes: $\\frac{${k}}{${s}}$`,`**Fracción** de la muestra que dijo que sí: $\\frac{${k}}{${s}}$`),es(`Take the same fraction of **everyone**: $\\frac{${k}}{${s}}\\cdot ${N}=${v}$`,`Saca la misma fracción de **todos**: $\\frac{${k}}{${s}}\\cdot ${N}=${v}$`)]
   return finishTraps(q,String(v),traps,rotate)
  }
  const n=10*between(3,9),kind=next(3)
  q.variant='sample-method';q.textChoices=true;q.data={n,kind};q.formula=F.random
  q.hints=[es('A fair sample gives **every** person the same chance to be picked.','Una muestra justa da a **cada** persona la misma oportunidad de ser elegida.'),es('Cross out any choice where some people could **never be asked**.','Tacha las opciones en las que algunas personas **nunca serían encuestadas**.')]
  const M=[
   {p:es('A principal wants to know what **all students** think of the lunch menu. Which plan gives the best sample?','El director quiere saber qué piensan **todos los estudiantes** del menú del almuerzo. ¿Qué plan da la mejor muestra?'),a:es(`Pick $${n}$ names at random from a list of all students.`,`Elegir $${n}$ nombres al azar de una lista de todos los estudiantes.`),
    t:[es(`Ask the first $${n}$ students in the lunch line.`,`Preguntar a los primeros $${n}$ estudiantes en la fila del almuerzo.`),es(`Ask $${n}$ students on the sports teams.`,`Preguntar a $${n}$ estudiantes de los equipos deportivos.`),es('Post a survey online and use whoever answers.','Publicar una encuesta en línea y usar a quienes respondan.')],
    y:[es('Students who bring lunch or skip it have **no chance** to be asked.','Los estudiantes que traen almuerzo o no almuerzan **no tienen oportunidad** de ser encuestados.'),es('Athletes are only **one group**. They may not think like everyone else.','Los atletas son solo **un grupo**. Quizá no piensan como los demás.')]},
   {p:es('A city wants to know if **all adults** in town want a new park. Which plan gives the best sample?','Una ciudad quiere saber si **todos los adultos** del pueblo quieren un parque nuevo. ¿Qué plan da la mejor muestra?'),a:es(`Pick $${n}$ adults at random from a list of everyone in town.`,`Elegir $${n}$ adultos al azar de una lista de todos en el pueblo.`),
    t:[es(`Ask $${n}$ adults who are walking in a park.`,`Preguntar a $${n}$ adultos que caminan en un parque.`),es(`Ask $${n}$ parents at a school meeting.`,`Preguntar a $${n}$ padres en una reunión escolar.`),es('Put a poll in the newspaper and use whoever answers.','Poner una encuesta en el periódico y usar a quienes respondan.')],
    y:[es('People in a park already like parks. That makes the sample **biased**.','A la gente en un parque ya le gustan los parques. Eso hace que la muestra sea **sesgada**.'),es('Parents are only **one group**. Many adults would be left out.','Los padres son solo **un grupo**. Muchos adultos quedarían fuera.')]},
   {p:es('A gym wants to know how often **all members** exercise. Which plan gives the best sample?','Un gimnasio quiere saber con qué frecuencia hacen ejercicio **todos los miembros**. ¿Qué plan da la mejor muestra?'),a:es(`Pick $${n}$ members at random from the full member list.`,`Elegir $${n}$ miembros al azar de la lista completa de miembros.`),
    t:[es(`Ask the first $${n}$ members who come in at 6 a.m.`,`Preguntar a los primeros $${n}$ miembros que llegan a las 6 a.m.`),es(`Ask $${n}$ members in the weight-lifting class.`,`Preguntar a $${n}$ miembros de la clase de pesas.`),es('Leave cards at the desk and use whoever fills one out.','Dejar tarjetas en la recepción y usar a quienes llenen una.')],
    y:[es('Early members may exercise more. Members who stay home are **left out**.','Los miembros que madrugan quizá hacen más ejercicio. Los que se quedan en casa **quedan fuera**.'),es('One class is only **one group**. It does not stand for all members.','Una clase es solo **un grupo**. No representa a todos los miembros.')]}][kind]
  q.prompt=M.p
  q.solution=[es('A good sample is a **random sample** from the whole group.','Una buena muestra es una **muestra aleatoria** de todo el grupo.'),es('The other plans ask only one kind of person, or only people who **decide** to answer.','Los otros planes preguntan solo a un tipo de persona, o solo a quien **decide** responder.')]
  return finishTraps(q,M.a,[[M.t[0],M.y[0]],[M.t[1],M.y[1]],[M.t[2],es('People **decide** to answer. Usually only people with strong opinions do.','La gente **decide** responder. Normalmente solo lo hacen quienes tienen opiniones fuertes.')]],rotate)
 }

 if(topic===3){
  if(m===0)for(;;){
   const a=between(2,7),b=between(2,7),c=between(2,7),v=a*b*c,kind=next(3)
   const traps:Trap[]=[
    [String(a+b+c),es('This **adds**. Each choice goes with every other choice, so multiply.','Esto **suma**. Cada opción va con todas las demás, así que multiplica.')],
    [String(a*b),es(`This leaves out the last choice. **Multiply by** $${c}$ too.`,`Esto deja fuera la última elección. **Multiplica por** $${c}$ también.`)],
    [String(a*b+c),es(`The first part is right, but the $${c}$ should **multiply**, not add.`,`La primera parte está bien, pero el $${c}$ debe **multiplicar**, no sumar.`)]]
   if(new Set([a,b,c]).size<3||!distinct(String(v),traps))continue
   q.variant='menu';q.data={a,b,c};q.formula=F.counting
   q.prompt=[es(`A lunch special is one sandwich, one side and one drink. There are $${a}$ sandwiches, $${b}$ sides and $${c}$ drinks. How many different lunches are possible?`,`Un almuerzo especial es un sándwich, un acompañante y una bebida. Hay $${a}$ sándwiches, $${b}$ acompañantes y $${c}$ bebidas. ¿Cuántos almuerzos diferentes son posibles?`),
    es(`An outfit is one shirt, one pair of pants and one hat. There are $${a}$ shirts, $${b}$ pairs of pants and $${c}$ hats. How many different outfits are possible?`,`Un conjunto es una camisa, un pantalón y un sombrero. Hay $${a}$ camisas, $${b}$ pantalones y $${c}$ sombreros. ¿Cuántos conjuntos diferentes son posibles?`),
    es(`A phone comes in $${a}$ colors, $${b}$ sizes and $${c}$ storage amounts. How many different phones are possible?`,`Un teléfono viene en $${a}$ colores, $${b}$ tamaños y $${c}$ capacidades. ¿Cuántos teléfonos diferentes son posibles?`)][kind]
   q.hints=[es('There are **three choices** to make. Write one number for each.','Hay **tres elecciones** que hacer. Escribe un número para cada una.'),es(`The first two choices make $${a}\\cdot ${b}=${a*b}$ pairs. Each pair goes with all $${c}$ of the last choice.`,`Las dos primeras elecciones forman $${a}\\cdot ${b}=${a*b}$ pares. Cada par va con las $${c}$ de la última elección.`)]
   q.solution=[es(`**Three choices** to make: $${a}$, $${b}$ and $${c}$`,`**Tres elecciones** que hacer: $${a}$, $${b}$ y $${c}$`),es(`**Counting principle**: multiply them. $${a}\\cdot ${b}\\cdot ${c}=${v}$`,`**Principio de conteo**: multiplícalas. $${a}\\cdot ${b}\\cdot ${c}=${v}$`)]
   return finishTraps(q,String(v),traps,rotate)
  }
  if(m===1||m===2)for(;;){
   const order=m===1,k=between(2,3),n=k===3?between(5,10):between(5,15),P=nP(n,k),C=nC(n,k),v=order?P:C,kind=next(2)
   const traps:Trap[]=order?[
    [String(C),es('This counts each group once. Here the **order matters**: each spot is different.','Esto cuenta cada grupo una vez. Aquí el **orden importa**: cada puesto es diferente.')],
    [String(n**k),es('This lets the **same person** win twice. After each pick, one fewer person is left.','Esto permite que la **misma persona** gane dos veces. Después de cada elección, queda una persona menos.')],
    [String(n*k),es(`This multiplies people by spots. Count the choices for **each spot**: $${down(n,k)}$`,`Esto multiplica personas por puestos. Cuenta las opciones para **cada puesto**: $${down(n,k)}$`)]]
    :[
    [String(P),es(`This counts the **same group** more than once. Divide by $${fact(k)}$, the ways to line up $${k}$ people.`,`Esto cuenta el **mismo grupo** más de una vez. Divide entre $${fact(k)}$, las formas de ordenar $${k}$ personas.`)],
    [String(n*k),es(`This multiplies people by spots. Start with $${down(n,k)}$, and **then divide**.`,`Esto multiplica personas por puestos. Empieza con $${down(n,k)}$, y **luego divide**.`)],
    ...(k===3?[[String(P/3),es(`This divides by $3$. There are $${fact(k)}$ ways to line up $3$ people, so **divide by** $${fact(k)}$.`,`Esto divide entre $3$. Hay $${fact(k)}$ formas de ordenar $3$ personas, así que **divide entre** $${fact(k)}$.`)] as Trap]:[]),
    [String(n**k),es('This picks the **same person** twice, and it counts the order too.','Esto elige a la **misma persona** dos veces, y también cuenta el orden.')]]
   if(!distinct(String(v),traps)||P>999)continue
   q.data={n,k};q.formula=order?F.perm:F.comb
   if(order){
    q.variant='permutation'
    q.prompt=kind?(k===2?es(`A club has $${n}$ members. In how many ways can the club choose a **president and a vice president**?`,`Un club tiene $${n}$ miembros. ¿De cuántas formas puede el club elegir un **presidente y un vicepresidente**?`):es(`A club has $${n}$ members. In how many ways can the club choose a **president, a vice president and a treasurer**?`,`Un club tiene $${n}$ miembros. ¿De cuántas formas puede el club elegir un **presidente, un vicepresidente y un tesorero**?`))
     :(k===2?es(`There are $${n}$ runners in a race. In how many ways can they finish in **first and second** place?`,`Hay $${n}$ corredores en una carrera. ¿De cuántas formas pueden quedar en **primer y segundo** lugar?`):es(`There are $${n}$ runners in a race. In how many ways can they finish in **first, second and third** place?`,`Hay $${n}$ corredores en una carrera. ¿De cuántas formas pueden quedar en **primer, segundo y tercer** lugar?`))
    q.hints=[es('If two people trade spots, is it a new result? Yes, so **order matters**.','Si dos personas cambian de puesto, ¿es un resultado nuevo? Sí, así que el **orden importa**.'),es(`There are $${n}$ choices for the first spot. Then only $${n-1}$ are left.`,`Hay $${n}$ opciones para el primer puesto. Luego solo quedan $${n-1}$.`)]
    q.solution=[es('Trading spots gives a new result, so the **order matters**.','Cambiar de puesto da un resultado nuevo, así que el **orden importa**.'),es(`**One fewer** choice each time: $${down(n,k)}=${P}$`,`**Una menos** cada vez: $${down(n,k)}=${P}$`)]
   }else{
    q.variant='combination'
    q.prompt=kind?es(`A coach has $${n}$ players and must pick $${k}$ of them to go to a meeting. How many different **groups** can be made?`,`Un entrenador tiene $${n}$ jugadores y debe elegir a $${k}$ de ellos para ir a una reunión. ¿Cuántos **grupos** diferentes se pueden formar?`):es(`A pizza shop has $${n}$ toppings. How many different pizzas have exactly $${k}$ **different toppings**?`,`Una pizzería tiene $${n}$ ingredientes. ¿Cuántas pizzas diferentes tienen exactamente $${k}$ **ingredientes distintos**?`)
    q.hints=[es('If you pick the same things in a new order, is it a new group? No, so **order does not matter**.','Si eliges lo mismo en otro orden, ¿es un grupo nuevo? No, así que el **orden no importa**.'),es(`Start with $${down(n,k)}=${P}$. Then **divide** by $${fact(k)}$, because each group was counted $${fact(k)}$ times.`,`Empieza con $${down(n,k)}=${P}$. Luego **divide** entre $${fact(k)}$, porque cada grupo se contó $${fact(k)}$ veces.`)]
    if(!kind)traps.forEach(t=>{t[1]=t[0]===String(P)?es(`This counts the **same pizza** more than once. Divide by $${fact(k)}$, the ways to order $${k}$ toppings.`,`Esto cuenta la **misma pizza** más de una vez. Divide entre $${fact(k)}$, las formas de ordenar $${k}$ ingredientes.`):t[0]===String(n*k)?es(`This multiplies the two numbers. Start with $${down(n,k)}$, and **then divide**.`,`Esto multiplica los dos números. Empieza con $${down(n,k)}$, y **luego divide**.`):k===3&&t[0]===String(P/3)?es(`This divides by $3$. There are $${fact(k)}$ ways to order $3$ toppings, so **divide by** $${fact(k)}$.`,`Esto divide entre $3$. Hay $${fact(k)}$ formas de ordenar $3$ ingredientes, así que **divide entre** $${fact(k)}$.`):es('This uses the **same topping** more than once, and it counts the order too.','Esto usa el **mismo ingrediente** más de una vez, y también cuenta el orden.')})
    q.solution=[es('The same picks in a new order are the same group, so the **order does not matter**.','Lo mismo en otro orden es el mismo grupo, así que el **orden no importa**.'),es(`Count as if order mattered: $${down(n,k)}=${P}$`,`Cuenta como si el orden importara: $${down(n,k)}=${P}$`),es(`Each group was counted $${fact(k)}$ times, so **divide**: $\\frac{${P}}{${fact(k)}}=${C}$`,`Cada grupo se contó $${fact(k)}$ veces, así que **divide**: $\\frac{${P}}{${fact(k)}}=${C}$`)]
   }
   return finishTraps(q,String(v),traps,rotate)
  }
  for(;;){
   const a=between(4,9),b=between(3,8),c2=nC(a,2),v=c2*b,traps:Trap[]=[
    [String(a*(a-1)*b),es(`This counts each pair of juniors **twice**. $${a}\\cdot ${a-1}$ must be divided by $2$.`,`Esto cuenta cada par de estudiantes de tercer año **dos veces**. $${a}\\cdot ${a-1}$ debe dividirse entre $2$.`)],
    [String(c2+b),es(`This **adds** $${c2}$ and $${b}$. Each pair can go with each senior, so multiply.`,`Esto **suma** $${c2}$ y $${b}$. Cada par puede ir con cada estudiante de último año, así que multiplica.`)],
    [String(nC(a+b,3)),es(`This picks any $3$ people. The team needs **exactly** $2$ juniors and $1$ senior.`,`Esto elige a $3$ personas cualesquiera. El equipo necesita **exactamente** $2$ de tercer año y $1$ de último año.`)]]
   if(!distinct(String(v),traps)||a===b)continue
   q.variant='two-groups';q.data={a,b};q.formula=F.comb
   q.prompt=es(`A team must have $2$ juniors and $1$ senior. There are $${a}$ juniors and $${b}$ seniors to choose from. How many different **teams** are possible?`,`Un equipo debe tener $2$ de tercer año y $1$ de último año. Hay $${a}$ de tercer año y $${b}$ de último año para elegir. ¿Cuántos **equipos** diferentes son posibles?`)
   q.hints=[es('Do it in **two steps**: first the juniors, then the senior.','Hazlo en **dos pasos**: primero los de tercer año, luego el de último año.'),es(`There are $\\frac{${a}\\cdot ${a-1}}{2}=${c2}$ **pairs** of juniors.`,`Hay $\\frac{${a}\\cdot ${a-1}}{2}=${c2}$ **pares** de estudiantes de tercer año.`)]
   q.solution=[es(`**Pairs of juniors** (order does not matter): $\\frac{${a}\\cdot ${a-1}}{2}=${c2}$`,`**Pares de tercer año** (el orden no importa): $\\frac{${a}\\cdot ${a-1}}{2}=${c2}$`),es(`**Seniors** to choose from: $${b}$`,`**Estudiantes de último año** para elegir: $${b}$`),es(`**Pairs times seniors**: $${c2}\\cdot ${b}=${v}$`,`**Pares por estudiantes de último año**: $${c2}\\cdot ${b}=${v}$`)]
   return finishTraps(q,String(v),traps,rotate)
  }
 }

 const fr=(a:number,b:number)=>{const r=ratio(a,b),f=`\\frac{${a}}{${b}}`;return r===f?f:`${f}=${r}`}
 if(m===0&&next(2))for(;;){
  const N=10*between(4,12),a=between(12,N-12),b=between(12,N-12),c=between(4,Math.min(a,b)-3),v=a+b-c
  const traps:Trap[]=[
   [ratio(a+b,N),es(`The $${c}$ students who do both were **counted twice**. Subtract them once.`,`Los $${c}$ estudiantes que hacen ambas cosas se **contaron dos veces**. Réstalos una vez.`)],
   [ratio(c,N),es('This is the probability of **doing both**. The question says **or**.','Esta es la probabilidad de **hacer ambas cosas**. La pregunta dice **o**.')],
   [ratio(a+b-2*c,N),es(`This leaves out the students in both. They play a sport **or** an instrument too, so count them once.`,`Esto deja fuera a los estudiantes que están en ambos. Ellos también practican un deporte **o** tocan un instrumento, así que cuéntalos una vez.`)]]
  if(a+b>=N||v>=N||!distinct(ratio(v,N),traps))continue
  q.variant='union';q.data={N,a,b,c};q.formula=F.or
  q.prompt=es(`In a group of $${N}$ students, $${a}$ play a sport, $${b}$ play an instrument, and $${c}$ do both. One student is picked at random. What is the probability that the student plays a sport **or** an instrument?`,`En un grupo de $${N}$ estudiantes, $${a}$ practican un deporte, $${b}$ tocan un instrumento y $${c}$ hacen ambas cosas. Se elige un estudiante al azar. ¿Cuál es la probabilidad de que practique un deporte **o** toque un instrumento?`)
  q.hints=[es(`The $${c}$ students who do both are inside **both** numbers. Do not count them twice.`,`Los $${c}$ estudiantes que hacen ambas cosas están dentro de **los dos** números. No los cuentes dos veces.`),es(`Add $${a}+${b}$. Then **subtract** $${c}$ once.`,`Suma $${a}+${b}$. Luego **resta** $${c}$ una vez.`)]
  q.solution=[es(`Add both groups, then take away the **overlap** once: $${a}+${b}-${c}=${v}$`,`Suma los dos grupos, luego quita la **parte repetida** una vez: $${a}+${b}-${c}=${v}$`),es(`Put it over **all the students**: $${fr(v,N)}$`,`Ponlo sobre **todos los estudiantes**: $${fr(v,N)}$`)]
  return finishTraps(q,ratio(v,N),traps,rotate)
 }
 if(m===0)for(;;){
  const s=between(4,10),w=6-Math.abs(7-s),pairs:string[]=[];for(let i=1;i<7;i++)if(s-i>0&&s-i<7)pairs.push(`(${i},${s-i})`)
  const half=Math.ceil(w/2),traps:Trap[]=[
   ['\\frac{1}{11}',es('There are 11 different totals, but they are **not equally likely**. Count the 36 rolls.','Hay 11 totales diferentes, pero **no son igualmente probables**. Cuenta los 36 resultados.')],
   [ratio(half,36),es(`This counts each pair of numbers once. The two dice are different, so $(${pairs[0].slice(1,-1)})$ and $(${pairs.at(-1)!.slice(1,-1)})$ are two rolls that are **different**.`,`Esto cuenta cada par de números una vez. Los dos dados son diferentes, así que $(${pairs[0].slice(1,-1)})$ y $(${pairs.at(-1)!.slice(1,-1)})$ son dos resultados **diferentes**.`)],
   [ratio(s,36),es(`This puts the total, $${s}$, on top. The top number is **how many rolls** make $${s}$.`,`Esto pone el total, $${s}$, arriba. El número de arriba es **cuántos resultados** suman $${s}$.`)],
   [ratio(w,12),es('Two dice have $6\\cdot 6=36$ rolls, not **12**.','Dos dados tienen $6\\cdot 6=36$ resultados, no **12**.')]]
  if(!distinct(ratio(w,36),traps))continue
  q.variant='dice-sum';q.data={s};q.formula=F.sample
  q.prompt=es(`Two number cubes, each with faces $1$ to $6$, are rolled. What is the probability that the two numbers **add up to** $${s}$?`,`Se lanzan dos dados, cada uno con caras de $1$ a $6$. ¿Cuál es la probabilidad de que los dos números **sumen** $${s}$?`)
  q.hints=[es('Each cube has 6 faces. How many rolls are possible **in all**?','Cada dado tiene 6 caras. ¿Cuántos resultados son posibles **en total**?'),es(`There are $6\\cdot 6=36$ rolls. **List** the ones that make $${s}$, starting with $${pairs[0]}$.`,`Hay $6\\cdot 6=36$ resultados. Haz una **lista** de los que suman $${s}$, empezando con $${pairs[0]}$.`)]
  q.solution=[es('The **sample space** has $6\\cdot 6=36$ equally likely rolls.','El **espacio muestral** tiene $6\\cdot 6=36$ resultados igualmente probables.'),es(`Rolls that make $${s}$: $${pairs.join('\\ ')}$. That is **how many**: $${w}$`,`Resultados que suman $${s}$: $${pairs.join('\\ ')}$. Eso es **cuántos**: $${w}$`),es(`**Wins over all rolls**: $${fr(w,36)}$`,`**Favorables sobre todos**: $${fr(w,36)}$`)]
  return finishTraps(q,ratio(w,36),traps,rotate)
 }
 if(m===1)for(;;){
  const r=between(3,8),b=between(2,9),T=r+b,kind=next(2),v=ratio(r*(r-1),T*(T-1)),traps:Trap[]=[
   [ratio(r*r,T*T),es(`This **puts back** the first one. After one is taken, only $${T-1}$ are left.`,`Esto **devuelve** la primera. Después de sacar una, solo quedan $${T-1}$.`)],
   [ratio(r,T),es('This is the probability for only the **first** pick. You need both.','Esta es la probabilidad de solo la **primera** vez. Necesitas las dos.')],
   [ratio(r*(r-1),T*T),es(`The second bottom number should **go down too**, to $${T-1}$.`,`El segundo número de abajo también **debe bajar**, a $${T-1}$.`)]]
  if(r===b||!distinct(v,traps))continue
  q.variant='no-replacement';q.data={r,b};q.formula=F.both
  q.prompt=kind?es(`A bag has $${r}$ red marbles and $${b}$ blue marbles. Two marbles are taken out at random, **without putting the first one back**. What is the probability that both are red?`,`Una bolsa tiene $${r}$ canicas rojas y $${b}$ canicas azules. Se sacan dos canicas al azar, **sin devolver la primera**. ¿Cuál es la probabilidad de que las dos sean rojas?`):es(`A box has $${r}$ red pens and $${b}$ black pens. Two pens are taken out at random, **without putting the first one back**. What is the probability that both are red?`,`Una caja tiene $${r}$ plumas rojas y $${b}$ plumas negras. Se sacan dos plumas al azar, **sin devolver la primera**. ¿Cuál es la probabilidad de que las dos sean rojas?`)
  q.hints=[es(`First pick: $${r}$ red out of $${T}$. **What is left** after that?`,`Primera vez: $${r}$ rojas de $${T}$. **¿Qué queda** después?`),es(`Second pick: $${r-1}$ red out of $${T-1}$. **Multiply** the two fractions.`,`Segunda vez: $${r-1}$ rojas de $${T-1}$. **Multiplica** las dos fracciones.`)]
  q.solution=[es(`**First pick** is red: $\\frac{${r}}{${T}}$`,`**La primera** es roja: $\\frac{${r}}{${T}}$`),es(`One red is gone, so the **second pick** is red: $\\frac{${r-1}}{${T-1}}$`,`Ya salió una roja, así que **la segunda** es roja: $\\frac{${r-1}}{${T-1}}$`),es(`Both must happen, so **multiply**: $\\frac{${r}}{${T}}\\cdot\\frac{${r-1}}{${T-1}}=${v}$`,`Las dos deben pasar, así que **multiplica**: $\\frac{${r}}{${T}}\\cdot\\frac{${r-1}}{${T-1}}=${v}$`)]
  return finishTraps(q,v,traps,rotate)
 }
 if(m===2)for(;;){
  const a=between(1,8),b=between(1,8),A=dec(a/10),B=dec(b/10),na=dec(1-a/10),nb=dec(1-b/10),none=(10-a)*(10-b)/100,v=dec(1-none),kind=next(2)
  const traps:Trap[]=[
   [dec((a+b)/10),es(`This **adds** the two. That counts the times when both happen twice.`,`Esto **suma** las dos. Eso cuenta dos veces cuando pasan ambas.`)],
   [dec(a*b/100),es('This is the probability that **both** happen. The question says at least one.','Esta es la probabilidad de que pasen **ambas**. La pregunta dice al menos una.')],
   [dec(none),es(`This is the probability of **none**. Subtract it from $1$.`,`Esta es la probabilidad de **ninguna**. Réstala de $1$.`)]]
  if(a===b||a+b>9||a*b<2||!distinct(v,traps))continue
  q.variant='at-least-one';q.data={a:a/10,b:b/10};q.formula=F.atLeast
  q.prompt=kind?es(`The chance of rain is $${A}$ on Saturday and $${B}$ on Sunday. The two days do **not affect each other**. What is the probability that it rains on **at least one day**?`,`La probabilidad de lluvia es $${A}$ el sábado y $${B}$ el domingo. Los dos días **no se afectan entre sí**. ¿Cuál es la probabilidad de que llueva **al menos un día**?`):es(`A player makes the first shot with probability $${A}$ and the second shot with probability $${B}$. The two shots do **not affect each other**. What is the probability that the player makes **at least one shot**?`,`Un jugador encesta el primer tiro con probabilidad $${A}$ y el segundo tiro con probabilidad $${B}$. Los dos tiros **no se afectan entre sí**. ¿Cuál es la probabilidad de que el jugador enceste **al menos un tiro**?`)
  q.hints=[es('It is easier to find the probability of **none** first.','Es más fácil hallar primero la probabilidad de **ninguna**.'),es(`The chances of **not** are $1-${A}=${na}$ and $1-${B}=${nb}$. Multiply them.`,`Las probabilidades de **no** son $1-${A}=${na}$ y $1-${B}=${nb}$. Multiplícalas.`)]
  q.solution=[es(`Find the chance of **not** for each: $1-${A}=${na}$ and $1-${B}=${nb}$`,`Halla la probabilidad de **no** para cada una: $1-${A}=${na}$ y $1-${B}=${nb}$`),es(`**Neither one** happens: $${na}\\cdot ${nb}=${dec(none)}$`,`**No pasa ninguna**: $${na}\\cdot ${nb}=${dec(none)}$`),es(`**At least one** is everything else: $1-${dec(none)}=${v}$`,`**Al menos una** es todo lo demás: $1-${dec(none)}=${v}$`)]
  return finishTraps(q,v,traps,rotate)
 }
 for(;;){
  const w=shuffle([between(1,5),between(1,5),between(1,5)]),last=10-sum(w),P=[...w,last],v=sum(P.map((p,i)=>p*i))/10,top=P.indexOf(Math.max(...P)),label=pick(['Goals','Sales','Calls'] as const)
  if(last<1||P.filter(p=>p===Math.max(...P)).length>1)continue
  const traps:Trap[]=[
   ['1.5',es('This is the plain average of 0, 1, 2 and 3. Some numbers are **more likely** than others.','Este es el promedio simple de 0, 1, 2 y 3. Algunos números son **más probables** que otros.')],
   [String(top),es(`$${top}$ is the **most likely** number. Expected value is a mean, so use every column.`,`$${top}$ es el número **más probable**. El valor esperado es una media, así que usa todas las columnas.`)],
   [dec(v/4),es('This divides by 4 at the end. The probabilities already add to 1, so **do not divide**.','Esto divide entre 4 al final. Las probabilidades ya suman 1, así que **no dividas**.')]]
  if(!distinct(dec(v),traps))continue
  q.variant='expected-value';q.data={P:P.map(p=>p/10)};q.formula=F.expected
  q.figure=tableFigure([[label,'0','1','2','3'],['Probability',...P.map(p=>dec(p/10))]],124,58,'A table of numbers and their probabilities')
  q.prompt=es('The table shows the probability of each number in one day. What is the **expected value**?','La tabla muestra la probabilidad de cada número en un día. ¿Cuál es el **valor esperado**?')
  q.hints=[es('**Multiply** down each column: the number times its probability.','**Multiplica** en cada columna: el número por su probabilidad.'),es(`The first two products are $0\\cdot ${dec(P[0]/10)}=0$ and $1\\cdot ${dec(P[1]/10)}=${dec(P[1]/10)}$. Do the rest, then **add**.`,`Los dos primeros productos son $0\\cdot ${dec(P[0]/10)}=0$ y $1\\cdot ${dec(P[1]/10)}=${dec(P[1]/10)}$. Haz los demás y luego **suma**.`)]
  q.solution=[es(`**Multiply each number by its probability**: $${P.map((p,i)=>`${i}\\cdot ${dec(p/10)}`).join('+')}$`,`**Multiplica cada número por su probabilidad**: $${P.map((p,i)=>`${i}\\cdot ${dec(p/10)}`).join('+')}$`),es(`**Add** the products: $${P.map((p,i)=>dec(p*i/10)).join('+')}=${dec(v)}$`,`**Suma** los productos: $${P.map((p,i)=>dec(p*i/10)).join('+')}=${dec(v)}$`)]
  return finishTraps(q,dec(v),traps,rotate)
 }
}

/** Desmos lines built from the question's own numbers (null when Desmos is not the quick way). */
export function proStatsDesmos(q:SQ):{before:string;type:string[];after:string}|null{
 const d=q.data as Record<string,number>,arr=(k:string)=>`[${(q.data[k] as number[]).join(',')}]`,done=es('Desmos shows the answer next to the line.','Desmos muestra la respuesta junto a la línea.'),list1=es('Type the list inside the word shown.','Escribe la lista dentro de la palabra dada.')
 switch(q.variant){
  case 'mean-missing':return {before:es('Type the total you need, minus the scores you have.','Escribe el total que necesitas, menos las calificaciones que tienes.'),type:[`${d.T}\\cdot ${d.k+1}-\\operatorname{total}(${arr('s')})`],after:done}
  case 'weighted-mean':return {before:es('Type all the points over all the students.','Escribe todos los puntos sobre todos los estudiantes.'),type:[`\\frac{${d.n1}\\cdot ${d.a}+${d.n2}\\cdot ${d.b}}{${d.n1}+${d.n2}}`],after:done}
  case 'median-list':return {before:list1,type:[`\\operatorname{median}(${arr('s')})`],after:es('Desmos puts the list in order for you.','Desmos pone la lista en orden por ti.')}
  case 'spread-most':case 'spread-least':return {before:es('Type each choice inside stdev, one at a time.','Escribe cada opción dentro de stdev, una a la vez.'),type:[`\\operatorname{stdev}([${q.choices[0].replace(/\\ /g,'')}])`],after:es('Compare the four numbers.','Compara los cuatro números.')}
  case 'dot-median':return {before:es('Type one number for each dot.','Escribe un número por cada punto.'),type:[`\\operatorname{median}(${arr('s')})`],after:done}
  case 'permutation':return {before:es('Type nPr with your two numbers.','Escribe nPr con tus dos números.'),type:[`\\operatorname{nPr}(${d.n},${d.k})`],after:done}
  case 'combination':return {before:es('Type nCr with your two numbers.','Escribe nCr con tus dos números.'),type:[`\\operatorname{nCr}(${d.n},${d.k})`],after:done}
  case 'two-groups':return {before:es('Type nCr for the juniors, times the seniors.','Escribe nCr para los de tercer año, por los de último año.'),type:[`\\operatorname{nCr}(${d.a},2)\\cdot ${d.b}`],after:done}
  case 'sample-estimate':return {before:es('Type the fraction of the sample times everyone.','Escribe la fracción de la muestra por el total.'),type:[`\\frac{${d.k}}{${d.s}}\\cdot ${d.N}`],after:done}
  case 'no-replacement':return {before:es('Type the two fractions multiplied.','Escribe las dos fracciones multiplicadas.'),type:[`\\frac{${d.r}}{${d.r+d.b}}\\cdot\\frac{${d.r-1}}{${d.r+d.b-1}}`],after:es('Tap the fraction button beside the answer to see it as a fraction.','Toca el botón de fracción junto a la respuesta para verla como fracción.')}
  case 'at-least-one':return {before:es('Type 1 minus the chance of none.','Escribe 1 menos la probabilidad de ninguna.'),type:[`1-(1-${d.a})(1-${d.b})`],after:done}
  case 'expected-value':return {before:es('Type the two rows as lists, multiplied.','Escribe las dos filas como listas, multiplicadas.'),type:[`\\operatorname{total}([0,1,2,3]\\cdot ${arr('P')})`],after:done}
  default:return null
 }
}

esRows(`ACT Pro Lab · Statistics & Probability	Laboratorio ACT Pro · Estadística y probabilidad
ACT PRO · MODULE 5 OF 6	ACT PRO · MÓDULO 5 DE 6
STATISTICS	ESTADÍSTICA
Module 5 champion! All five gold stars.	¡Campeón del módulo 5! Las cinco estrellas doradas.
Find averages and spread, read tables and graphs, use trend lines and samples, count outcomes, and find probabilities.	Halla promedios y dispersión, lee tablas y gráficas, usa rectas de tendencia y muestras, cuenta resultados y halla probabilidades.
Averages and spread	Promedios y dispersión
Reading data	Leer datos
Trends and samples	Tendencias y muestras
Counting outcomes	Contar resultados
Probability	Probabilidad
ACT Statistics & Probability: mean, median and standard deviation, two-way tables, dot plots, box plots, histograms, lines of best fit, correlation, samples, counting, probability and expected value.	Estadística y probabilidad del ACT: media, mediana y desviación estándar, tablas de doble entrada, diagramas de puntos, diagramas de caja, histogramas, rectas de mejor ajuste, correlación, muestras, conteo, probabilidad y valor esperado.
A two-way table with totals	Una tabla de doble entrada con totales
A dot plot. Each dot is one student	Un diagrama de puntos. Cada punto es un estudiante
A box plot with its five numbers labeled	Un diagrama de caja con sus cinco números rotulados
A histogram of test scores	Un histograma de calificaciones
A scatterplot of points	Un diagrama de dispersión
A table of numbers and their probabilities	Una tabla de números y sus probabilidades
Grade 11	Grado 11
Grade 12	Grado 12
Car	Auto
Bus	Autobús
Morning	Mañana
Evening	Noche
Coffee	Café
Tea	Té
Total	Total
Books read	Libros leídos
Pets at home	Mascotas en casa
Movies seen	Películas vistas
Test scores	Calificaciones
Students	Estudiantes
Goals	Goles
Sales	Ventas
Calls	Llamadas`)
