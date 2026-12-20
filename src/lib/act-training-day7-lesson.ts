/** ACT Training Day 7 lesson ("The Playbook: Measure the Court"), Lesson 15 topic: lines, angles, triangles, circles,
 *  area and volume. Anchor story: a 12 ft by 16 ft drill box taped on the gym floor; a player cuts corner to corner.
 *  Squares on the sides of the right triangle (144 + 256 = 400, so 20 ft), angles that add to 180°, the center circle
 *  (radius 6: around 12π, inside 36π), shadows of similar triangles and the volume of the water cooler.
 *  Original problems only. Every sentence is registered with its Spanish version. */
import {bilingual as b} from './act-training-spanish.ts'
import {makeDrill,num,rng,shuffle,same,type Pair,type SegPair} from './act-playbook.ts'

export const day7Steps=[
 {n:1,title:b('Sketch it and label what you know.','Dibújalo y marca lo que sabes.'),aka:b('AKA: “figure not drawn to scale”, “in the figure below”. Put every given number on the sketch and a ? on what you want.','También: “la figura no está a escala”, “en la figura de abajo”. Pon cada número dado en el dibujo y un ? en lo que buscas.')},
 {n:2,title:b('Angles: 180° on a line and in a triangle.','Ángulos: 180° en una recta y en un triángulo.'),aka:b('AKA: supplementary (add to 180°), complementary (add to 90°), vertical angles (equal), parallel lines cut by a transversal (equal or add to 180°), isosceles (two equal angles).','También: suplementarios (suman 180°), complementarios (suman 90°), ángulos opuestos por el vértice (iguales), paralelas cortadas por una transversal (iguales o suman 180°), isósceles (dos ángulos iguales).')},
 {n:3,title:b('Right triangles: a² + b² = c².','Triángulos rectángulos: a² + b² = c².'),aka:b('AKA: Pythagorean theorem, hypotenuse (the long side, across from the right angle), legs. Triples: 3-4-5, 5-12-13, 8-15-17 and their multiples. Similar triangles: same shape, sides in the same ratio.','También: teorema de Pitágoras, hipotenusa (el lado largo, frente al ángulo recto), catetos. Ternas: 3-4-5, 5-12-13, 8-15-17 y sus múltiplos. Triángulos semejantes: la misma forma, lados en la misma razón.')},
 {n:4,title:b('Circles and solids: find the radius first.','Círculos y sólidos: primero encuentra el radio.'),aka:b('AKA: area πr², circumference 2πr = πd, diameter = 2r, “in terms of π”. Volume = area of the base × height (box: l × w × h; cylinder: πr²h).','También: área πr², circunferencia 2πr = πd, diámetro = 2r, “en términos de π”. Volumen = área de la base × altura (caja: l × a × h; cilindro: πr²h).')}
]
export const day7Copy={
 title:b('The Playbook: Measure the Court','El libro de jugadas: mide la cancha'),
 defense:b('The Problem is the defense. It gives you two sides and hopes you just add them.','El problema es la defensa. Te da dos lados y espera que solo los sumes.'),
 scoutQ:b('How far does she run from corner to corner?','¿Qué distancia corre de esquina a esquina?'),
 wants:b('The DIAGONAL of the box: the long side of a right triangle with legs 12 and 16.','La DIAGONAL de la caja: el lado largo de un triángulo rectángulo con catetos 12 y 16.'),
 trap:b('Adding the sides (12 + 16 = 28 ft, that is running along the tape), or forgetting the square root (400).','Sumar los lados (12 + 16 = 28 pies, eso es correr por la cinta), u olvidar la raíz cuadrada (400).'),
 spotTitle:b('Measure the court: 3 in a row','Mide la cancha: 3 seguidas'),
 spotHelp:b('Find missing angles, missing sides and circle measures. Three in a row earns your first basketball round.','Encuentra ángulos que faltan, lados que faltan y medidas de círculos. Tres seguidas te ganan la primera ronda de básquetbol.')
}
export const scoutSegs:SegPair[]=[['Coach tapes a drill box on the gym floor, ','El entrenador marca con cinta una caja en el piso del gimnasio, '],['12 feet wide and 16 feet long','de 12 pies de ancho y 16 pies de largo','value'],['. A player starts at one corner and ','. Una jugadora empieza en una esquina y '],['cuts straight across to the opposite corner','corta en línea recta hasta la esquina opuesta','count'],['. ','. ']]
export const scoutSetup=scoutSegs.map(([en,es,tag])=>({t:b(en,es),tag}))

// ---------- drills ----------
const triples:[number,number,number][]=[[3,4,5],[5,12,13],[8,15,17],[6,8,10],[9,12,15],[12,16,20],[7,24,25]]
export type D7Kind='triangle'|'straight'|'hyp'|'leg'|'circArea'|'circum'|'volume'|'similar'
export function geoDrill(kind:D7Kind,seed:number){
 const r=rng(seed),id=`d7-${kind}-${seed}`
 if(kind==='triangle'){const A=[35,40,45,50,55,62][r(6)],B=[48,60,65,70,75][r(5)],C=180-A-B
  return makeDrill({id,seed,segs:[['A triangle has angles of ','Un triángulo tiene ángulos de '],[`${A}° and ${B}°`,`${A}° y ${B}°`,'value'],['. ','. ']],tag:'value',ask:['What is the third angle?','¿Cuál es el tercer ángulo?'],answer:same(`${C}°`),wrong:[same(`${360-A-B}°`),same(`${A+B}°`),same(`${90-A>0?90-A:C+10}°`),same(`${C+10}°`)],
   why:[`Angles in a triangle add to 180°: 180 − ${A} − ${B} = ${C}.`,`Los ángulos de un triángulo suman 180°: 180 − ${A} − ${B} = ${C}.`]})}
 if(kind==='straight'){const A=[28,35,42,55,64,71,118,125,140][r(9)]
  return makeDrill({id,seed,segs:[['Two angles sit side by side on a straight line. One is ','Dos ángulos están juntos sobre una recta. Uno mide '],[`${A}°`,`${A}°`,'value'],['. ','. ']],tag:'value',ask:['What is the other angle?','¿Cuánto mide el otro ángulo?'],answer:same(`${180-A}°`),wrong:[same(`${A}°`),same(`${Math.abs(90-A)}°`),same(`${360-A}°`),same(`${180-A+10}°`)],
   why:[`A straight line is 180°: 180 − ${A} = ${180-A}.`,`Una recta mide 180°: 180 − ${A} = ${180-A}.`]})}
 if(kind==='hyp'||kind==='leg'){const [a,bb,c]=triples[r(triples.length)],k=r(3)===0?2:1
  if(kind==='hyp')return makeDrill({id,seed,segs:[['A right triangle has legs ','Un triángulo rectángulo tiene catetos de '],[`${a*k} and ${bb*k}`,`${a*k} y ${bb*k}`,'value'],['. ','. ']],tag:'value',ask:['How long is the hypotenuse?','¿Cuánto mide la hipotenusa?'],answer:same(String(c*k)),wrong:[same(String((a+bb)*k)),same(String((a*a+bb*bb)*k*k)),same(String(bb*k+1)),same(String(c*k+2)),same(String(c*k-1)),same(String((bb-a)*k))],
   why:[`${a*k}² + ${bb*k}² = ${a*a*k*k} + ${bb*bb*k*k} = ${c*c*k*k}, and √${c*c*k*k} = ${c*k}.`,`${a*k}² + ${bb*k}² = ${a*a*k*k} + ${bb*bb*k*k} = ${c*c*k*k}, y √${c*c*k*k} = ${c*k}.`]})
  return makeDrill({id,seed,segs:[['A right triangle has hypotenuse ','Un triángulo rectángulo tiene hipotenusa de '],[`${c*k}`,`${c*k}`,'value'],[' and one leg ',' y un cateto de '],[`${a*k}`,`${a*k}`,'count'],['. ','. ']],tag:'count',ask:['How long is the other leg?','¿Cuánto mide el otro cateto?'],answer:same(String(bb*k)),wrong:[same(String((c-a)*k)===String(bb*k)?String(bb*k+1):String((c-a)*k)),same(String((c+a)*k)),same(String(c*c*k*k-a*a*k*k)),same(String(bb*k+2)),same(String(bb*k-1)),same(String(c*k))],
   why:[`Subtract: ${c*k}² − ${a*k}² = ${c*c*k*k} − ${a*a*k*k} = ${bb*bb*k*k}, and √${bb*bb*k*k} = ${bb*k}.`,`Resta: ${c*k}² − ${a*k}² = ${c*c*k*k} − ${a*a*k*k} = ${bb*bb*k*k}, y √${bb*bb*k*k} = ${bb*k}.`]})}
 if(kind==='circArea'||kind==='circum'){const rr=[2,3,4,5,6,7,8,9,10][r(9)],dia=r(2)===1,given=dia?2*rr:rr
  const segs:SegPair[]=[['A circle has a ','Un círculo tiene un '],[dia?`diameter of ${given}`:`radius of ${given}`,dia?`diámetro de ${given}`:`radio de ${given}`,'value'],['. ','. ']]
  if(kind==='circArea')return makeDrill({id,seed,segs,tag:'value',ask:['What is its area, in terms of π?','¿Cuál es su área, en términos de π?'],answer:same(`${rr*rr}π`),wrong:[same(`${4*rr*rr}π`),same(`${2*rr}π`),same(`${rr}π`),same(`${rr*rr*2}π`)],
   why:[`${dia?`Radius = ${given} ÷ 2 = ${rr}. `:''}Area = πr² = π(${rr})² = ${rr*rr}π.`,`${dia?`Radio = ${given} ÷ 2 = ${rr}. `:''}Área = πr² = π(${rr})² = ${rr*rr}π.`]})
  return makeDrill({id,seed,segs,tag:'value',ask:['What is its circumference, in terms of π?','¿Cuál es su circunferencia, en términos de π?'],answer:same(`${2*rr}π`),wrong:[same(`${rr*rr}π`),same(`${rr}π`),same(`${4*rr}π`),same(`${rr*rr*4}π`)],
   why:[`Circumference = 2πr = 2π(${rr}) = ${2*rr}π.`,`Circunferencia = 2πr = 2π(${rr}) = ${2*rr}π.`]})}
 if(kind==='volume'){const cyl=r(2)===1,a=[2,3,4,5][r(4)],bb=[3,4,6,8][r(4)],h=[5,6,10,12][r(4)]
  if(cyl)return makeDrill({id,seed,segs:[['A cylinder cooler has ','Un enfriador cilíndrico tiene '],[`radius ${a} inches and height ${h} inches`,`radio de ${a} pulgadas y altura de ${h} pulgadas`,'value'],['. ','. ']],tag:'value',ask:['What is its volume, in terms of π?','¿Cuál es su volumen, en términos de π?'],answer:same(`${a*a*h}π`),wrong:[same(`${2*a*h}π`),same(`${a*h}π`),same(`${4*a*a*h}π`),same(`${a*a+h}π`)],
   why:[`Base area × height = π(${a})² × ${h} = ${a*a*h}π.`,`Área de la base × altura = π(${a})² × ${h} = ${a*a*h}π.`]})
  return makeDrill({id,seed,segs:[['A storage box is ','Una caja de almacenamiento mide '],[`${a} ft by ${bb} ft by ${h} ft`,`${a} pies por ${bb} pies por ${h} pies`,'value'],['. ','. ']],tag:'value',ask:['What is its volume in cubic feet?','¿Cuál es su volumen en pies cúbicos?'],answer:same(String(a*bb*h)),wrong:[same(String(a+bb+h)),same(String(2*(a*bb+bb*h+a*h))),same(String(a*bb)),same(String(a*bb*h+a*bb))],
   why:[`Volume = l × w × h = ${a} × ${bb} × ${h} = ${a*bb*h}.`,`Volumen = l × a × h = ${a} × ${bb} × ${h} = ${a*bb*h}.`]})}
 const ph=[5,6][r(2)],ps=[3,4,2][r(3)],k=[4,5,6][r(3)],H=ph*k,S=ps*k
 return makeDrill({id,seed,segs:[['A ','Un jugador de '],[`${ph} ft player casts a ${ps} ft shadow`,`${ph} pies proyecta una sombra de ${ps} pies`,'value'],['. At the same time the hoop pole casts a ','. Al mismo tiempo, el poste de la canasta proyecta una sombra de '],[`${S} ft shadow`,`${S} pies`,'count'],['. ','. ']],tag:'count',ask:['How tall is the pole?','¿Qué altura tiene el poste?'],answer:same(`${H} ft`),wrong:[same(`${S+ph-ps} ft`),same(`${Math.round(S*ps/ph*10)/10} ft`),same(`${S*ph} ft`),same(`${H+ph} ft`)],
  why:[`Similar triangles: height ÷ shadow is the same. ${ph}/${ps} = x/${S}, so x = ${H}.`,`Triángulos semejantes: altura ÷ sombra es igual. ${ph}/${ps} = x/${S}, así que x = ${H}.`]})
}
export const spotKinds:D7Kind[]=['triangle','hyp','circArea']
export function spotDrill(n:number,seed:number){return geoDrill(spotKinds[n%3],seed*7+n)}
const scoutParts=(part:number,seed:number)=>{const P:[Pair,string,string[],Pair][]=[
  [['What shape does her path make with two sides of the box?','¿Qué figura forma su recorrido con dos lados de la caja?'],'a right triangle',['a square','a circle','an equilateral triangle'],['The corner of the box is a right angle, so it is a right triangle with legs 12 and 16.','La esquina de la caja es un ángulo recto, así que es un triángulo rectángulo con catetos 12 y 16.']],
  [['What is 12² + 16²?','¿Cuánto es 12² + 16²?'],'400',['28','56','784'],['144 + 256 = 400.','144 + 256 = 400.']],
  [['Which side is the hypotenuse?','¿Qué lado es la hipotenusa?'],'her diagonal path',['the 12 ft side','the 16 ft side','the perimeter'],['The hypotenuse is across from the right angle: the diagonal.','La hipotenusa está frente al ángulo recto: la diagonal.']],
  [['How far does she run?','¿Qué distancia corre?'],'20 ft',['28 ft','400 ft','14 ft'],['√400 = 20 ft (a 3-4-5 triangle times 4).','√400 = 20 pies (un triángulo 3-4-5 por 4).']],
  [['How many feet does she save compared with running along the tape?','¿Cuántos pies ahorra comparado con correr por la cinta?'],'8 ft',['20 ft','4 ft','12 ft'],['Along the tape: 12 + 16 = 28 ft. Diagonal: 20 ft. 28 − 20 = 8 ft saved.','Por la cinta: 12 + 16 = 28 pies. Diagonal: 20 pies. 28 − 20 = 8 pies menos.']]]
 const [ask,ans,wrong,why]=P[part];return makeDrill({id:`d7-scout-${part}`,seed,segs:scoutSegs,tag:'count',ask,answer:same(ans),wrong:wrong.map(same),why})}
export const beatKinds:D7Kind[]=['straight','triangle','hyp','circum','similar']
export function beatDrill(game:number,part:number,seed:number){return game===0?scoutParts(part,seed):geoDrill(beatKinds[part],seed*5+part*11+3)}
export function day7SkillSet(seed:number){const r=rng(seed);const kinds=shuffle(r,['triangle','straight','hyp','hyp','leg','circArea','circum','volume','volume','similar'] as D7Kind[]);return kinds.map((k,i)=>geoDrill(k,seed*31+i*977+1))}
export const day7CodeWidget=107
export {num}

for(const [en,es] of [['a right triangle','un triángulo rectángulo'],['a square','un cuadrado'],['a circle','un círculo'],['an equilateral triangle','un triángulo equilátero'],['her diagonal path','su recorrido en diagonal'],['the 12 ft side','el lado de 12 pies'],['the 16 ft side','el lado de 16 pies'],['the perimeter','el perímetro'],
 ['DRILL BOX','CAJA DE EJERCICIOS'],['start','salida'],['finish','llegada'],['straight line','recta'],['triangle','triángulo'],['vertical angles','ángulos opuestos por el vértice'],['equal','iguales'],['legs','catetos'],['hypotenuse','hipotenusa'],['radius','radio'],['diameter','diámetro'],['around','alrededor'],['inside','adentro'],
 ['center circle','círculo central'],['player','jugador'],['shadow','sombra'],['pole','poste'],['base area','área de la base'],['height','altura'],['volume','volumen'],['layers','capas'],['same shape','la misma forma'],['cooler','enfriador'],['in','pulg'],['ft','pies']] as Pair[])b(en,es)
