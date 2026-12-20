/** ACT Training Day 8 · Coordinate Geometry (College Board Official SAT Practice Lesson 16 topic).
 *  Original generated problems only. Every English sentence is registered with its Spanish version. */
import {bilingual as b} from './act-training-spanish.ts'
import {finishQ,mstep,qrng,tstep,type Choice,type TrainingQuestion} from './act-playbook.ts'

export const day8Title='ACT Training Day 8 · Coordinate Geometry'
export const day8Eyebrow='ACT TRAINING CAMP · DAY 8'
export const day8Skill='Find distances and midpoints, use parallel and perpendicular slopes, and read and write circle equations.'
export const day8Types=['Distance between points','Find the other endpoint','Perpendicular line','Write the circle equation','Radius through a point','Area on the grid']
export const day8Info=[
 {label:'Skills',value:'The Playbook: Map the Court. Plot points, find distance as a² + b² = c² on the grid and the midpoint as an average, use same slope for parallel lines and the flipped, opposite slope for perpendicular lines, and read the center and radius of (x − h)² + (y − k)² = r², taught on a court map with the basket at (0, 0). Six ACT question types: distance, the other endpoint, perpendicular lines, writing circle equations, the radius through a point, and area on the grid.'},
 {label:'Scoring',value:'Map the court: 3 in a row (a highlight hint does not count). Beat the Defense: You vs Defense scoreboard (not graded). Skill Practice: 10 questions, 70% to pass, new set if not. ACT practice: gold stars out of 6, three correct in a row per type.'},
 {label:'Special features',value:'Tonight’s Defense scouting report, a court-map grid where a player’s run becomes a right triangle, the pass target midpoint, parallel and perpendicular passing lanes, the circle equation decoded, area on the grid, two 1-minute basketball rounds, the teacher Skill Practice word, and an ACT-style test screen with Review, Bookmark, eliminator, timer and a Desmos/scratch paper window.'}
]
export const day8Warmup={story:'',examples:[],rules:[]}

const T=(en:string,es:string)=>b(en,es),m=(s:string):Choice=>({math:s})
const P=(x:number,y:number)=>`(${x},\\ ${y})`
const Pt=(x:number,y:number)=>`(${x<0?'−'+(-x):x}, ${y<0?'−'+(-y):y})`
const gcd=(x:number,y:number):number=>y?gcd(y,x%y):Math.abs(x)
const frT=(p:number,q:number)=>{if(q<0){p=-p;q=-q}const g=gcd(Math.abs(p),q)||1,a=p/g,c=q/g;return c===1?String(a):`${a<0?'-':''}\\frac{${Math.abs(a)}}{${c}}`}
const lin=(mT:string,bb:number)=>`y=${mT==='1'?'':mT==='-1'?'-':mT}x${bb===0?'':bb>0?`+${bb}`:`${bb}`}`
const sq=(v:string,c:number)=>c===0?`${v}^{2}`:`(${v}${c>0?`-${c}`:`+${-c}`})^{2}`
const circ=(h:number,k:number,r2:number)=>`${sq('x',h)}+${sq('y',k)}=${r2}`
const triples:[number,number,number][]=[[3,4,5],[6,8,10],[5,12,13],[8,15,17],[9,12,15]]

export function day8Question(type:number,version:number,seed:number):TrainingQuestion{
 const next=qrng(type,version,seed),q:TrainingQuestion={id:`d8-${type}-${version}-${seed}`,type,prompt:'',choices:[],answer:0,solution:[]}
 const x1=next(13)-6,y1=next(13)-6
 if(type===0){
  const useTriple=next(2)===0,[a,bb]=useTriple?triples[next(triples.length)]:[1+next(6),1+next(6)],dx=a*(next(2)?1:-1),dy=bb*(next(2)?1:-1),x2=x1+dx,y2=y1+dy,n=a*a+bb*bb,root=Math.sqrt(n)
  if(!useTriple&&(Number.isInteger(root)||a===bb))return day8Question(type,version+50,seed)
  q.prompt=T(`What is the distance between the points ${Pt(x1,y1)} and ${Pt(x2,y2)} in the standard (x, y) coordinate plane?`,`¿Cuál es la distancia entre los puntos ${Pt(x1,y1)} y ${Pt(x2,y2)} en el plano de coordenadas estándar (x, y)?`)
  const ans=Number.isInteger(root)?String(root):`\\sqrt{${n}}`
  q.solution=[tstep('Change in x and change in y are the legs of a right triangle.','El cambio en x y el cambio en y son los catetos de un triángulo rectángulo.'),mstep(`\\Delta x=${x2}-(${x1})=${dx},\\quad \\Delta y=${y2}-(${y1})=${dy}`),mstep(`d=\\sqrt{${dx}^{2}+${dy}^{2}}=\\sqrt{${n}}${Number.isInteger(root)?`=${root}`:''}`)]
  return finishQ(q,m(ans),[m(String(a+bb)),m(`\\sqrt{${Math.abs(a*a-bb*bb)||n+2}}`),m(String(n)),m(`\\sqrt{${(x1+x2)**2+(y1+y2)**2||n+5}}`),m(`\\sqrt{${a+bb}}`)],next(4))
 }
 if(type===1){
  const mx=x1+next(7)-3,my=y1+next(7)-3,x2=2*mx-x1,y2=2*my-y1
  if(mx===x1&&my===y1)return day8Question(type,version+50,seed)
  q.prompt=T(`Point M ${Pt(mx,my)} is the midpoint of segment AB. Point A is at ${Pt(x1,y1)}. What are the coordinates of point B?`,`El punto M ${Pt(mx,my)} es el punto medio del segmento AB. El punto A está en ${Pt(x1,y1)}. ¿Cuáles son las coordenadas del punto B?`)
  q.solution=[tstep('From A to M, then the same move again from M.','De A a M, y luego el mismo movimiento otra vez desde M.'),mstep(`x:\\ ${x1}\\to ${mx}\\ (${mx-x1>=0?'+':''}${mx-x1})\\to ${x2}`),mstep(`y:\\ ${y1}\\to ${my}\\ (${my-y1>=0?'+':''}${my-y1})\\to ${y2}`)]
  const opts=[P((x1+mx)/2,(y1+my)/2),P(mx-x1,my-y1),P(2*x1-mx,2*y1-my),P(x2,-y2),P(-x2,y2),P(y2,x2)].filter(s=>s!==P(x2,y2))
  return finishQ(q,m(P(x2,y2)),opts.map(m),next(4))
 }
 if(type===2){
  const p=[1,2,3,4][next(4)]*(next(2)?1:-1),qq=[1,2,3,5][next(4)],c=next(9)-4,x0=p*(next(5)-2),y0=next(11)-5,pm=-qq/p,bb=y0-pm*x0
  if(!Number.isInteger(bb)||(p===qq)||(Math.abs(p)===qq&&p<0&&false))return day8Question(type,version+50,seed)
  const mT=frT(p,qq),pT=frT(-qq,p),shown=(f=>f.includes('frac')?`(${f.replace(/^-/,'−').replace(/\\frac\{(\d+)\}\{(\d+)\}/,'$1/$2')})`:f==='1'?'':f==='-1'?'−':f.replace('-','−'))(mT)
  q.prompt=T(`Which equation describes the line that passes through ${Pt(x0,y0)} and is perpendicular to the line y = ${shown}x${c===0?'':` ${c<0?'−':'+'} ${Math.abs(c)}`}?`,`¿Qué ecuación describe la recta que pasa por ${Pt(x0,y0)} y es perpendicular a la recta y = ${shown}x${c===0?'':` ${c<0?'−':'+'} ${Math.abs(c)}`}?`)
  q.solution=[tstep('Perpendicular: flip the slope and change its sign.','Perpendicular: voltea la pendiente y cambia su signo.'),mstep(`m=${pT}`),mstep(`${y0}=${pT}(${x0})+b\\quad\\Rightarrow\\quad b=${bb}`),mstep(lin(pT,bb))]
  const pp=frT(p,qq),bP=y0-(p/qq)*x0
  return finishQ(q,m(lin(pT,bb)),[m(lin(pp,Number.isInteger(bP)?bP:bb)),m(lin(frT(qq,p),bb)),m(lin(pT,c)),m(lin(pT,-bb||bb+1)),m(lin(frT(-p,qq),bb)),m(lin(pT,bb+2)),m(lin(pT,bb-3))],next(4))
 }
 if(type===3){
  const h=next(13)-6,k=next(13)-6,R=[2,3,4,5,6,7][next(6)]
  if(h===0&&k===0)return day8Question(type,version+50,seed)
  q.prompt=T(`Which equation describes the circle with center ${Pt(h,k)} and radius ${R}?`,`¿Qué ecuación describe el círculo con centro ${Pt(h,k)} y radio ${R}?`)
  q.solution=[tstep('Use (x − h)² + (y − k)² = r². Subtracting a negative becomes plus.','Usa (x − h)² + (y − k)² = r². Restar un negativo se vuelve suma.'),mstep(circ(h,k,R*R))]
  return finishQ(q,m(circ(h,k,R*R)),[m(circ(-h,-k,R*R)),m(circ(h,k,R)),m(circ(-h,-k,R)),m(circ(h,k,2*R)),m(circ(k,h,R*R))],next(4))
 }
 if(type===4){
  const [a,bb,c]=triples[next(triples.length)],h=next(9)-4,k=next(9)-4,px=h+a*(next(2)?1:-1),py=k+bb*(next(2)?1:-1)
  q.prompt=T(`A circle has center ${Pt(h,k)} and passes through the point ${Pt(px,py)}. What is the radius of the circle?`,`Un círculo tiene centro ${Pt(h,k)} y pasa por el punto ${Pt(px,py)}. ¿Cuál es el radio del círculo?`)
  q.solution=[tstep('The radius is the distance from the center to the point.','El radio es la distancia del centro al punto.'),mstep(`\\sqrt{${a}^{2}+${bb}^{2}}=\\sqrt{${c*c}}=${c}`)]
  return finishQ(q,m(String(c)),[m(String(c*c)),m(String(a+bb)),m(String(2*c)),m(String(c+1)),m(`\\sqrt{${a+bb}}`)],next(4))
 }
 const w=[4,6,8,10,12][next(5)],ht=[3,4,5,6,7,9][next(5)],x3=x1+next(w+1),up=next(2)?1:-1,y3=y1+up*ht,rect=next(3)===0
 if(rect){q.prompt=T(`A rectangle has vertices at ${Pt(x1,y1)}, ${Pt(x1+w,y1)}, ${Pt(x1+w,y3)} and ${Pt(x1,y3)}. What is its area, in square units?`,`Un rectángulo tiene vértices en ${Pt(x1,y1)}, ${Pt(x1+w,y1)}, ${Pt(x1+w,y3)} y ${Pt(x1,y3)}. ¿Cuál es su área, en unidades cuadradas?`)
  q.solution=[tstep('Width = change in x, height = change in y.','Ancho = cambio en x, altura = cambio en y.'),mstep(`${w}\\times ${ht}=${w*ht}`)]
  return finishQ(q,m(String(w*ht)),[m(String(2*(w+ht))),m(String(w*ht/2)),m(String(w+ht)),m(String(w*ht+w)),m(String(w*ht+ht+1)),m(String((w-1)*ht))],next(4))}
 q.prompt=T(`A triangle has vertices at ${Pt(x1,y1)}, ${Pt(x1+w,y1)} and ${Pt(x3,y3)}. What is its area, in square units?`,`Un triángulo tiene vértices en ${Pt(x1,y1)}, ${Pt(x1+w,y1)} y ${Pt(x3,y3)}. ¿Cuál es su área, en unidades cuadradas?`)
 q.solution=[tstep('The first two points make a flat base. The height is straight up or down from the base to the third point.','Los dos primeros puntos forman una base horizontal. La altura va recto hacia arriba o abajo desde la base hasta el tercer punto.'),mstep(`\\text{base}=${w},\\quad \\text{height}=${ht}`),mstep(`\\tfrac{1}{2}(${w})(${ht})=${w*ht/2}`)]
 return finishQ(q,m(String(w*ht/2)),[m(String(w*ht)),m(String(w+ht)),m(String((w*ht)/4)),m(String(w*ht/2+ht)),m(String(w*ht/2+w+1)),m(String(w*ht+1))],next(4))
}

for(const [en,es] of [[day8Title,'Día de entrenamiento ACT 8 · Geometría de coordenadas'],[day8Eyebrow,'CAMPAMENTO DE ENTRENAMIENTO ACT · DÍA 8'],[day8Skill,'Encuentra distancias y puntos medios, usa pendientes paralelas y perpendiculares, y lee y escribe ecuaciones de círculos.'],
 ['Across, up, straight.','De lado, arriba, en línea recta.'],['Scout tonight’s defense, map the court, beat the defense, pass Skill Practice, then practice on a screen that looks like the real ACT.','Estudia la defensa de hoy, haz el mapa de la cancha, vence a la defensa, pasa la práctica de destrezas y luego practica en una pantalla como la del ACT real.'],
 ['Distance between points','Distancia entre puntos'],['Find the other endpoint','Encuentra el otro extremo'],['Perpendicular line','Recta perpendicular'],['Write the circle equation','Escribe la ecuación del círculo'],['Radius through a point','Radio que pasa por un punto'],['Area on the grid','Área en la cuadrícula'],
 [day8Info[0].value,'El libro de jugadas: el mapa de la cancha. Ubica puntos, encuentra la distancia como a² + b² = c² en la cuadrícula y el punto medio como un promedio, usa la misma pendiente para rectas paralelas y la pendiente volteada y opuesta para perpendiculares, y lee el centro y el radio de (x − h)² + (y − k)² = r², en un mapa de la cancha con la canasta en (0, 0). Seis tipos de preguntas del ACT: distancia, el otro extremo, rectas perpendiculares, escribir ecuaciones de círculos, el radio que pasa por un punto y área en la cuadrícula.'],
 [day8Info[1].value,'El mapa de la cancha: 3 seguidas (una pista resaltada no cuenta). Vence a la defensa: marcador Tú contra Defensa (sin calificación). Práctica de destrezas: 10 preguntas, 70% para pasar, un grupo nuevo si no. Práctica ACT: estrellas doradas de 6, tres correctas seguidas por tipo.'],
 [day8Info[2].value,'Informe de la defensa de hoy, una cuadrícula de la cancha donde la carrera de un jugador se vuelve un triángulo rectángulo, el punto medio como destino del pase, líneas de pase paralelas y perpendiculares, la ecuación del círculo descifrada, área en la cuadrícula, dos rondas de básquetbol de 1 minuto, la palabra del maestro para la práctica de destrezas y una pantalla estilo ACT con Revisar, Marcar, eliminador, cronómetro y una ventana de Desmos/papel de borrador.']] as [string,string][])b(en,es)
