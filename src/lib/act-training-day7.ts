/** ACT Training Day 7 · Geometry: Angles, Triangles, Circles and Volume (College Board Official SAT Practice Lesson 15 topic).
 *  Original generated problems only. Every English sentence is registered with its Spanish version. */
import {bilingual as b} from './act-training-spanish.ts'
import {finishQ,mstep,qrng,tstep,type Choice,type TrainingQuestion} from './act-playbook.ts'

export const day7Title='ACT Training Day 7 · Geometry: Angles, Triangles, Circles and Volume'
export const day7Eyebrow='ACT TRAINING CAMP · DAY 7'
export const day7Skill='Find missing angles, use a² + b² = c² and similar triangles, and find circle and solid measures from the radius.'
export const day7Types=['Missing angles','Right triangle word problems','Circumference to area','Composite area','Volume','Similar triangles']
export const day7Info=[
 {label:'Skills',value:'The Playbook: Measure the Court. Sketch and label, use 180° on a line and in a triangle, a² + b² = c² for right triangles (squares on the sides), similar triangles, and circles and solids starting from the radius, taught with a drill box taped on the gym floor, the center circle and the team water cooler. Six ACT question types: missing angles, right triangle word problems, circumference to area, composite area, volume, and similar triangles.'},
 {label:'Scoring',value:'Measure the court: 3 in a row (a highlight hint does not count). Beat the Defense: You vs Defense scoreboard (not graded). Skill Practice: 10 questions, 70% to pass, new set if not. ACT practice: gold stars out of 6, three correct in a row per type.'},
 {label:'Special features',value:'Tonight’s Defense scouting report, angle snaps on court lines, squares built on the sides of a right triangle, the center circle unrolled, player and pole shadows, a cooler filled layer by layer, two 1-minute basketball rounds, the teacher Skill Practice word, and an ACT-style test screen with Review, Bookmark, eliminator, timer and a Desmos/scratch paper window.'}
]
export const day7Warmup={story:'',examples:[],rules:[]}

const T=(en:string,es:string)=>b(en,es),m=(s:string):Choice=>({math:s})
const pi=(n:number)=>n===1?'\\pi':`${n}\\pi`
const triples:[number,number,number][]=[[3,4,5],[5,12,13],[8,15,17],[6,8,10],[9,12,15],[7,24,25]]

export function day7Question(type:number,version:number,seed:number):TrainingQuestion{
 const next=qrng(type,version,seed),q:TrainingQuestion={id:`d7-${type}-${version}-${seed}`,type,prompt:'',choices:[],answer:0,solution:[]}
 if(type===0){
  const kind=next(3)
  if(kind===0){const v=[30,36,40,44,50,56,70,80][next(8)],base=(180-v)/2
   q.prompt=T(`In isosceles triangle ABC, AB = AC and angle A measures ${v}°. What is the measure of angle B?`,`En el triángulo isósceles ABC, AB = AC y el ángulo A mide ${v}°. ¿Cuánto mide el ángulo B?`)
   q.solution=[tstep('AB = AC, so the angles across from them, B and C, are equal.','AB = AC, así que los ángulos opuestos a ellos, B y C, son iguales.'),mstep(`2x+${v}=180`),mstep(`2x=${180-v}\\quad\\Rightarrow\\quad x=${base}`)]
   return finishQ(q,m(`${base}^\\circ`),[m(`${v}^\\circ`),m(`${180-v}^\\circ`),m(`${180-2*v>0?180-2*v:base+10}^\\circ`),m(`${base+5}^\\circ`)],next(4))}
  if(kind===1){const k=[1,2,3][next(3)],a=[1,2,3][next(3)],c=[3,4,5][next(3)],sumParts=k+a+c
   if(180%sumParts!==0||new Set([k,a,c]).size<3)return day7Question(type,version+50,seed)
   const u=180/sumParts
   q.prompt=T(`The angles of a triangle are in the ratio ${k} : ${a} : ${c}. What is the measure of the largest angle?`,`Los ángulos de un triángulo están en la razón ${k} : ${a} : ${c}. ¿Cuánto mide el ángulo mayor?`)
   q.solution=[tstep('Call the angles kx, and use 180°.','Llama a los ángulos kx y usa 180°.'),mstep(`${k}x+${a}x+${c}x=180`),mstep(`${sumParts}x=180\\quad\\Rightarrow\\quad x=${u}`),mstep(`${Math.max(k,a,c)}(${u})=${Math.max(k,a,c)*u}`)]
   return finishQ(q,m(`${Math.max(k,a,c)*u}^\\circ`),[m(`${u}^\\circ`),m(`${Math.min(k,a,c)*u}^\\circ`),m(`${Math.max(k,a,c)*36}^\\circ`===`${Math.max(k,a,c)*u}^\\circ`?`${Math.max(k,a,c)*u+10}^\\circ`:`${Math.max(k,a,c)*36}^\\circ`),m(`${180-Math.max(k,a,c)*u}^\\circ`),m(`${Math.max(k,a,c)*u+20}^\\circ`)],next(4))}
  const v=[48,55,62,65,72,108,115,124][next(8)]
  q.prompt=T(`Two parallel lines are cut by a transversal. One of the angles formed measures ${v}°. Which of these could be the measure of another angle formed at the other parallel line?`,`Dos rectas paralelas son cortadas por una transversal. Uno de los ángulos formados mide ${v}°. ¿Cuál de estos podría ser la medida de otro ángulo formado en la otra paralela?`)
  q.solution=[tstep('Angles at parallel lines are either equal or add to 180°.','Los ángulos en rectas paralelas son iguales o suman 180°.'),mstep(`180-${v}=${180-v}`)]
  return finishQ(q,m(`${180-v}^\\circ`),[m(`${90-v>0?90-v:v-90}^\\circ`),m(`${360-v}^\\circ`),m(`${180-v+10}^\\circ`),m(`${v/2}^\\circ`)],next(4))
 }
 if(type===1){
  const [a,bb,c]=triples[next(triples.length)],k=[1,2,3][next(3)],ctx=next(2)
  q.prompt=ctx===0?T(`A ${c*k}-foot ladder leans against a wall. The bottom of the ladder is ${a*k} feet from the wall. How high up the wall does the ladder reach?`,`Una escalera de ${c*k} pies se apoya en una pared. La base de la escalera está a ${a*k} pies de la pared. ¿Hasta qué altura de la pared llega la escalera?`)
   :T(`A player runs ${a*k} yards straight up the field, then ${bb*k} yards straight across. How far is she from where she started, in a straight line?`,`Una jugadora corre ${a*k} yardas hacia adelante y luego ${bb*k} yardas de lado. ¿A qué distancia en línea recta está de donde empezó?`)
  q.solution=ctx===0?[tstep('The ladder is the hypotenuse. Find the missing leg.','La escalera es la hipotenusa. Encuentra el cateto que falta.'),mstep(`x^{2}+${a*k}^{2}=${c*k}^{2}`),mstep(`x^{2}=${c*c*k*k}-${a*a*k*k}=${bb*bb*k*k}`),mstep(`x=${bb*k}`)]
   :[tstep('The straight-line distance is the hypotenuse.','La distancia en línea recta es la hipotenusa.'),mstep(`${a*k}^{2}+${bb*k}^{2}=${a*a*k*k}+${bb*bb*k*k}=${c*c*k*k}`),mstep(`\\sqrt{${c*c*k*k}}=${c*k}`)]
  const ans=ctx===0?bb*k:c*k
  return finishQ(q,m(String(ans)),ctx===0?[m(String((c-a)*k)),m(String((c+a)*k)),m(`\\sqrt{${(c*c+a*a)*k*k}}`),m(String(bb*k+2))]:[m(String((a+bb)*k)),m(String(c*c*k*k)),m(String((bb-a)*k)),m(String(c*k+1))],next(4))
 }
 if(type===2){
  const rr=[3,4,5,6,7,8,9,10,12][next(9)]
  q.prompt=T(`The circumference of the center circle of a court is ${pi(2*rr).replace('\\pi','π')} feet. What is its area, in square feet?`,`La circunferencia del círculo central de una cancha es ${pi(2*rr).replace('\\pi','π')} pies. ¿Cuál es su área, en pies cuadrados?`)
  q.solution=[tstep('Find the radius first from C = 2πr.','Primero encuentra el radio con C = 2πr.'),mstep(`2\\pi r=${pi(2*rr)}\\quad\\Rightarrow\\quad r=${rr}`),mstep(`A=\\pi r^{2}=\\pi(${rr})^{2}=${pi(rr*rr)}`)]
  return finishQ(q,m(pi(rr*rr)),[m(pi(4*rr*rr)),m(pi(2*rr)),m(pi(rr)),m(pi(2*rr*rr))],next(4))
 }
 if(type===3){
  const W=[4,6,8,10,12][next(5)],L=[10,12,15,20][next(4)],rad=W/2,semi=rad*rad/2
  q.prompt=T(`A court logo is a rectangle ${L} feet long and ${W} feet wide with a semicircle attached to one ${W}-foot end. What is the total area of the logo, in square feet?`,`Un logotipo de la cancha es un rectángulo de ${L} pies de largo y ${W} pies de ancho con un semicírculo pegado a un extremo de ${W} pies. ¿Cuál es el área total del logotipo, en pies cuadrados?`)
  const sp=Number.isInteger(semi)?pi(semi):`\\frac{${rad*rad}}{2}\\pi`
  q.solution=[tstep(`Rectangle plus half a circle. The semicircle’s diameter is ${W}, so r = ${rad}.`,`Rectángulo más medio círculo. El diámetro del semicírculo es ${W}, así que r = ${rad}.`),mstep(`${L}\\times ${W}=${L*W}`),mstep(`\\tfrac{1}{2}\\pi(${rad})^{2}=${sp}`),mstep(`${L*W}+${sp}`)]
  return finishQ(q,m(`${L*W}+${sp}`),[m(`${L*W}+${pi(rad*rad)}`),m(`${L*W}+${pi(W*W/2)}`),m(`${L*W}+${pi(W)}`),m(`${2*(L+W)}+${sp}`)],next(4))
 }
 if(type===4){
  const cyl=next(2)===1
  if(cyl){const rr=[2,3,4,5,6][next(5)],h=[5,8,10,12,15][next(5)]
   q.prompt=T(`A cylindrical water cooler has a radius of ${rr} inches and a height of ${h} inches. What is its volume, in cubic inches?`,`Un enfriador de agua cilíndrico tiene un radio de ${rr} pulgadas y una altura de ${h} pulgadas. ¿Cuál es su volumen, en pulgadas cúbicas?`)
   q.solution=[tstep('Volume = area of the base × height.','Volumen = área de la base × altura.'),mstep(`V=\\pi(${rr})^{2}(${h})=${pi(rr*rr*h)}`)]
   return finishQ(q,m(pi(rr*rr*h)),[m(pi(2*rr*h)),m(pi(rr*h)),m(pi(4*rr*rr*h)),m(pi(rr*rr+h))],next(4))}
  const s=[2,3][next(2)],l=s*[2,3,4][next(3)],w=s*[2,3][next(2)],h=s*[1,2,3][next(3)],n=(l*w*h)/(s*s*s)
  q.prompt=T(`How many cubes with ${s}-inch edges fit exactly inside a box that is ${l} inches by ${w} inches by ${h} inches?`,`¿Cuántos cubos de ${s} pulgadas de arista caben exactamente dentro de una caja de ${l} por ${w} por ${h} pulgadas?`)
  q.solution=[tstep('Count how many cubes fit along each edge, then multiply.','Cuenta cuántos cubos caben a lo largo de cada arista y multiplica.'),mstep(`\\dfrac{${l}}{${s}}\\times\\dfrac{${w}}{${s}}\\times\\dfrac{${h}}{${s}}=${l/s}\\times ${w/s}\\times ${h/s}=${n}`)]
  return finishQ(q,m(String(n)),[m(String(l*w*h)),m(String(l*w*h/s)),m(String(n*s)),m(String(l/s+w/s+h/s))],next(4))
 }
 const ph=[5,6][next(2)],ps=[2,3,4][next(3)],k=[3,4,5,6][next(4)],H=ph*k,S=ps*k,ctx=next(2)
 q.prompt=ctx===0?T(`A ${ph}-foot-tall player casts a ${ps}-foot shadow. At the same time, a light pole casts a ${S}-foot shadow. How tall is the light pole, in feet?`,`Un jugador de ${ph} pies de altura proyecta una sombra de ${ps} pies. Al mismo tiempo, un poste de luz proyecta una sombra de ${S} pies. ¿Qué altura tiene el poste, en pies?`)
  :T(`Triangle ABC is similar to triangle DEF. AB = ${ps} and BC = ${ph}. DE = ${S}. What is EF?`,`El triángulo ABC es semejante al triángulo DEF. AB = ${ps} y BC = ${ph}. DE = ${S}. ¿Cuánto mide EF?`)
 q.solution=[tstep('Similar triangles: matching sides are in the same ratio.','Triángulos semejantes: los lados correspondientes están en la misma razón.'),mstep(`\\dfrac{${ph}}{${ps}}=\\dfrac{x}{${S}}`),mstep(`${ps}x=${ph*S}\\quad\\Rightarrow\\quad x=${H}`)]
 return finishQ(q,m(String(H)),[m(String(S+ph-ps)),m(String(Math.round(S*ps/ph*10)/10)),m(String(S*ph)),m(String(H+ps))],next(4))
}

for(const [en,es] of [[day7Title,'Día de entrenamiento ACT 7 · Geometría: ángulos, triángulos, círculos y volumen'],[day7Eyebrow,'CAMPAMENTO DE ENTRENAMIENTO ACT · DÍA 7'],[day7Skill,'Encuentra ángulos que faltan, usa a² + b² = c² y triángulos semejantes, y encuentra medidas de círculos y sólidos a partir del radio.'],
 ['Sketch it. Square it. Radius first.','Dibújalo. Elévalo al cuadrado. Primero el radio.'],['Scout tonight’s defense, measure the court, beat the defense, pass Skill Practice, then practice on a screen that looks like the real ACT.','Estudia la defensa de hoy, mide la cancha, vence a la defensa, pasa la práctica de destrezas y luego practica en una pantalla como la del ACT real.'],
 ['Missing angles','Ángulos que faltan'],['Right triangle word problems','Problemas con triángulos rectángulos'],['Circumference to area','De circunferencia a área'],['Composite area','Área compuesta'],['Volume','Volumen'],['Similar triangles','Triángulos semejantes'],
 [day7Info[0].value,'El libro de jugadas: mide la cancha. Dibuja y marca, usa 180° en una recta y en un triángulo, a² + b² = c² en triángulos rectángulos (cuadrados sobre los lados), triángulos semejantes, y círculos y sólidos empezando por el radio, con una caja marcada con cinta en el piso del gimnasio, el círculo central y el enfriador de agua del equipo. Seis tipos de preguntas del ACT: ángulos que faltan, problemas con triángulos rectángulos, de circunferencia a área, área compuesta, volumen y triángulos semejantes.'],
 [day7Info[1].value,'Mide la cancha: 3 seguidas (una pista resaltada no cuenta). Vence a la defensa: marcador Tú contra Defensa (sin calificación). Práctica de destrezas: 10 preguntas, 70% para pasar, un grupo nuevo si no. Práctica ACT: estrellas doradas de 6, tres correctas seguidas por tipo.'],
 [day7Info[2].value,'Informe de la defensa de hoy, ángulos en las líneas de la cancha, cuadrados construidos sobre los lados de un triángulo rectángulo, el círculo central desenrollado, sombras de un jugador y un poste, un enfriador que se llena capa por capa, dos rondas de básquetbol de 1 minuto, la palabra del maestro para la práctica de destrezas y una pantalla estilo ACT con Revisar, Marcar, eliminador, cronómetro y una ventana de Desmos/papel de borrador.']] as [string,string][])b(en,es)
