/** ACT Training Day 8 lesson ("The Playbook: Map the Court"), Lesson 16 topic: coordinate geometry.
 *  Anchor story: the court as a coordinate grid with the basket at (0, 0). A player at (9, 12): run across 9, up 12,
 *  so the straight-line distance is 15 (the distance formula is a² + b² = c² on the grid). Midpoint = the pass target,
 *  parallel and perpendicular passing lanes, and the circle equation for the 3-point arc. Original problems only.
 *  Every sentence is registered with its Spanish version. */
import {bilingual as b} from './act-training-spanish.ts'
import {makeDrill,num,rng,shuffle,same,type Pair,type SegPair} from './act-playbook.ts'

export const day8Steps=[
 {n:1,title:b('Plot it: x across first, then y up.','Ubícalo: primero x de lado, luego y hacia arriba.'),aka:b('AKA: ordered pair (x, y), origin (0, 0), quadrant, xy-plane. Sketch the points even when no graph is given.','También: par ordenado (x, y), origen (0, 0), cuadrante, plano xy. Dibuja los puntos aunque no den gráfica.')},
 {n:2,title:b('Distance and midpoint: across and up.','Distancia y punto medio: de lado y hacia arriba.'),aka:b('AKA: distance formula = a² + b² = c² with a = change in x and b = change in y. Midpoint = average the x’s, average the y’s. Endpoint: go the same distance again.','También: fórmula de distancia = a² + b² = c² con a = cambio en x y b = cambio en y. Punto medio = promedia las x, promedia las y. Extremo: avanza la misma distancia otra vez.')},
 {n:3,title:b('Parallel: same slope. Perpendicular: flip and change the sign.','Paralelas: la misma pendiente. Perpendiculares: voltea y cambia el signo.'),aka:b('AKA: negative reciprocal, slopes multiply to −1, rise over run, y = mx + b.','También: recíproco negativo, las pendientes multiplicadas dan −1, subida sobre avance, y = mx + b.')},
 {n:4,title:b('Circles: (x − h)² + (y − k)² = r².','Círculos: (x − h)² + (y − k)² = r².'),aka:b('AKA: center (h, k), radius r. The signs flip: (x − 2)² + (y + 1)² means center (2, −1). The number on the right is r², so take the square root.','También: centro (h, k), radio r. Los signos se voltean: (x − 2)² + (y + 1)² significa centro (2, −1). El número de la derecha es r², así que saca la raíz cuadrada.')}
]
export const day8Copy={
 title:b('The Playbook: Map the Court','El libro de jugadas: el mapa de la cancha'),
 defense:b('The Problem is the defense. It hides a right triangle inside two ordered pairs.','El problema es la defensa. Esconde un triángulo rectángulo dentro de dos pares ordenados.'),
 scoutQ:b('How far is the player from the basket, in a straight line?','¿A qué distancia en línea recta está el jugador de la canasta?'),
 wants:b('A DISTANCE: the straight line from (0, 0) to (9, 12), the hypotenuse of a right triangle on the grid.','Una DISTANCIA: la recta de (0, 0) a (9, 12), la hipotenusa de un triángulo rectángulo en la cuadrícula.'),
 trap:b('Adding the coordinates (9 + 12 = 21), or using the slope (12 ÷ 9) when the question asks how far.','Sumar las coordenadas (9 + 12 = 21), o usar la pendiente (12 ÷ 9) cuando la pregunta pide qué tan lejos.'),
 spotTitle:b('Map the court: 3 in a row','El mapa de la cancha: 3 seguidas'),
 spotHelp:b('Find distances, midpoints and slopes on the grid. Three in a row earns your first basketball round.','Encuentra distancias, puntos medios y pendientes en la cuadrícula. Tres seguidas te ganan la primera ronda de básquetbol.')
}
export const scoutSegs:SegPair[]=[['On a court map with the basket at ','En un mapa de la cancha con la canasta en '],['(0, 0)','(0, 0)','value'],[', a player stands at ',', un jugador está en '],['(9, 12)','(9, 12)','count'],['. Each unit is one foot. ','. Cada unidad es un pie. ']]
export const scoutSetup=scoutSegs.map(([en,es,tag])=>({t:b(en,es),tag}))

const neg=(v:number)=>v<0?`−${-v}`:String(v)
const pt=(x:number,y:number)=>`(${neg(x)}, ${neg(y)})`
const gcd=(x:number,y:number):number=>y?gcd(y,x%y):Math.abs(x)
const fr=(p:number,q:number)=>{if(q<0){p=-p;q=-q}const g=gcd(Math.abs(p),q)||1,P=p/g,Q=q/g;return Q===1?neg(P):`${P<0?'−':''}${Math.abs(P)}/${Q}`}
const triples:[number,number,number][]=[[3,4,5],[6,8,10],[5,12,13],[8,6,10],[4,3,5],[12,5,13],[9,12,15]]
const sgn=(v:number)=>v<0?'+':'−'

export type D8Kind='distance'|'midpoint'|'slope'|'parallel'|'perp'|'center'|'radius'|'endpoint'
export function coordDrill(kind:D8Kind,seed:number){
 const r=rng(seed),id=`d8-${kind}-${seed}`,x1=r(9)-4,y1=r(9)-4
 if(kind==='distance'){const [a,bb,c]=triples[r(triples.length)],sx=r(2)?1:-1,sy=r(2)?1:-1,x2=x1+sx*a,y2=y1+sy*bb
  return makeDrill({id,seed,segs:[['Points ','Puntos '],[`${pt(x1,y1)} and ${pt(x2,y2)}`,`${pt(x1,y1)} y ${pt(x2,y2)}`,'value'],['. ','. ']],tag:'value',ask:['How far apart are they?','¿Qué distancia hay entre ellos?'],answer:same(String(c)),wrong:[same(String(a+bb)),same(String(c*c)),same(String(Math.abs(a-bb)||c+1)),same(String(c+2))],
   why:[`Across ${a}, up/down ${bb}: √(${a}² + ${bb}²) = √${c*c} = ${c}.`,`De lado ${a}, arriba/abajo ${bb}: √(${a}² + ${bb}²) = √${c*c} = ${c}.`]})}
 if(kind==='midpoint'||kind==='endpoint'){const x2=x1+2*(r(6)-2)+2,y2=y1+2*(r(6)-3)+(r(2)?2:-2),mx=(x1+x2)/2,my=(y1+y2)/2
  if(kind==='midpoint')return makeDrill({id,seed,segs:[['Two players stand at ','Dos jugadores están en '],[`${pt(x1,y1)} and ${pt(x2,y2)}`,`${pt(x1,y1)} y ${pt(x2,y2)}`,'value'],['. ','. ']],tag:'value',ask:['Where is the midpoint between them?','¿Dónde está el punto medio entre ellos?'],answer:same(pt(mx,my)),wrong:[same(pt(x2-x1,y2-y1)),same(pt(x1+x2,y1+y2)),same(pt(my,mx)),same(pt(mx+1,my-1)),same(pt(mx-1,my+2)),same(pt(-mx,my))].filter(w=>w[0]!==pt(mx,my)),
   why:[`Average the x’s: (${neg(x1)} + ${neg(x2)}) ÷ 2 = ${neg(mx)}. Average the y’s: (${neg(y1)} + ${neg(y2)}) ÷ 2 = ${neg(my)}.`,`Promedia las x: (${neg(x1)} + ${neg(x2)}) ÷ 2 = ${neg(mx)}. Promedia las y: (${neg(y1)} + ${neg(y2)}) ÷ 2 = ${neg(my)}.`]})
  return makeDrill({id,seed,segs:[['A segment starts at ','Un segmento empieza en '],[pt(x1,y1),pt(x1,y1),'value'],[' and its midpoint is ',' y su punto medio es '],[pt(mx,my),pt(mx,my),'count'],['. ','. ']],tag:'count',ask:['Where is the other endpoint?','¿Dónde está el otro extremo?'],answer:same(pt(x2,y2)),wrong:[same(pt((x1+mx)/2,(y1+my)/2)),same(pt(mx-x1,my-y1)),same(pt(2*x1-mx,2*y1-my)),same(pt(x2+1,y2)),same(pt(x2-1,y2+2)),same(pt(-x2,y2))].filter(w=>w[0]!==pt(x2,y2)),
   why:[`From ${pt(x1,y1)} to the midpoint is ${neg(mx-x1)} across and ${neg(my-y1)} up. Go the same again: ${pt(x2,y2)}.`,`De ${pt(x1,y1)} al punto medio hay ${neg(mx-x1)} de lado y ${neg(my-y1)} hacia arriba. Avanza lo mismo otra vez: ${pt(x2,y2)}.`]})}
 const p=[1,2,3,4][r(4)]*(r(2)?1:-1),q=[1,2,3,5][r(4)],m=fr(p,q)
 if(kind==='slope'){const x2=x1+q*(r(2)+1),y2=y1+p*(x2-x1)/q
  return makeDrill({id,seed,segs:[['A line goes through ','Una recta pasa por '],[`${pt(x1,y1)} and ${pt(x2,y2)}`,`${pt(x1,y1)} y ${pt(x2,y2)}`,'value'],['. ','. ']],tag:'value',ask:['What is its slope?','¿Cuál es su pendiente?'],answer:same(m),wrong:[same(fr(q,p)),same(fr(-p,q)),same(fr(-q,p)),same(fr(p+q,q)),same(fr(2*p,q)),same(fr(p,q+1))].filter(w=>w[0]!==m),
   why:[`Change in y ÷ change in x = ${neg(y2-y1)} ÷ ${neg(x2-x1)} = ${m}.`,`Cambio en y ÷ cambio en x = ${neg(y2-y1)} ÷ ${neg(x2-x1)} = ${m}.`]})}
 if(kind==='parallel'||kind==='perp'){const ans=kind==='parallel'?m:fr(-q,p)
  return makeDrill({id,seed,segs:[['A passing lane has slope ','Una línea de pase tiene pendiente '],[m,m,'value'],['. ','. ']],tag:'value',ask:kind==='parallel'?['What is the slope of a parallel lane?','¿Cuál es la pendiente de una línea paralela?']:['What is the slope of a perpendicular lane?','¿Cuál es la pendiente de una línea perpendicular?'],
   answer:same(ans),wrong:[same(m),same(fr(-p,q)),same(fr(q,p)),same(fr(-q,p)),same(fr(2*p,q)),same(fr(-2*q,p))].filter(w=>w[0]!==ans),
   why:kind==='parallel'?[`Parallel lines have the SAME slope: ${m}.`,`Las rectas paralelas tienen la MISMA pendiente: ${m}.`]:[`Flip ${m} and change the sign: ${ans}.`,`Voltea ${m} y cambia el signo: ${ans}.`]})}
 const h0=r(9)-4,k=r(9)-4,h=h0===0&&k===0?2:h0,R=[2,3,4,5,6][r(5)],eq=`(x ${sgn(h)} ${Math.abs(h)})² + (y ${sgn(k)} ${Math.abs(k)})² = ${R*R}`.replace(/\(x [+−] 0\)²/,'x²').replace(/\(y [+−] 0\)²/,'y²')
 if(kind==='center')return makeDrill({id,seed,segs:[['A circle: ','Un círculo: '],[eq,eq,'value'],['. ','. ']],tag:'value',ask:['What is its center?','¿Cuál es su centro?'],answer:same(pt(h,k)),wrong:[same(pt(-h,-k)),same(pt(k,h)),same(pt(h,-k)),same(pt(-h,k)),same(pt(h+1,k+1)),same(pt(h-2,k)),same(pt(h,k+2))].filter(w=>w[0]!==pt(h,k)),
  why:[`(x − h)² + (y − k)²: the signs flip, so the center is ${pt(h,k)}.`,`(x − h)² + (y − k)²: los signos se voltean, así que el centro es ${pt(h,k)}.`]})
 return makeDrill({id,seed,segs:[['A circle: ','Un círculo: '],[eq,eq,'value'],['. ','. ']],tag:'value',ask:['What is its radius?','¿Cuál es su radio?'],answer:same(String(R)),wrong:[same(String(R*R)),same(String(2*R)),same(String(R*R/2)),same(String(R+1)),same(String(R*R+1)),same(String(R+2))],
  why:[`The right side is r² = ${R*R}, so r = √${R*R} = ${R}.`,`El lado derecho es r² = ${R*R}, así que r = √${R*R} = ${R}.`]})
}
export const spotKinds:D8Kind[]=['distance','midpoint','slope']
export function spotDrill(n:number,seed:number){return coordDrill(spotKinds[n%3],seed*7+n)}
const scoutParts=(part:number,seed:number)=>{const P:[Pair,string,string[],Pair][]=[
  [['How far ACROSS does the player go from the basket?','¿Cuánto avanza el jugador DE LADO desde la canasta?'],'9',['12','21','3']  ,['x goes from 0 to 9: 9 across.','x va de 0 a 9: 9 de lado.']],
  [['How far UP?','¿Cuánto hacia ARRIBA?'],'12',['9','21','3'],['y goes from 0 to 12: 12 up.','y va de 0 a 12: 12 hacia arriba.']],
  [['What is 9² + 12²?','¿Cuánto es 9² + 12²?'],'225',['21','42','81']  ,['81 + 144 = 225.','81 + 144 = 225.']],
  [['How far is the player from the basket?','¿A qué distancia está el jugador de la canasta?'],'15 ft',['21 ft','225 ft','4/3 ft'],['√225 = 15 ft (a 3-4-5 triangle times 3).','√225 = 15 pies (un triángulo 3-4-5 por 3).']],
  [['A teammate stands halfway between the basket and the player. Where?','Un compañero está a la mitad entre la canasta y el jugador. ¿Dónde?'],'(4.5, 6)',['(9, 12)','(6, 4.5)','(18, 24)'],['Midpoint: (0 + 9) ÷ 2 = 4.5 and (0 + 12) ÷ 2 = 6.','Punto medio: (0 + 9) ÷ 2 = 4.5 y (0 + 12) ÷ 2 = 6.']]]
 const [ask,ans,wrong,why]=P[part];return makeDrill({id:`d8-scout-${part}`,seed,segs:scoutSegs,tag:'count',ask,answer:same(ans),wrong:wrong.map(same),why})}
export const beatKinds:D8Kind[]=['distance','midpoint','perp','center','radius']
export function beatDrill(game:number,part:number,seed:number){return game===0?scoutParts(part,seed):coordDrill(beatKinds[part],seed*5+part*11+3)}
export function day8SkillSet(seed:number){const r=rng(seed);const kinds=shuffle(r,['distance','distance','midpoint','endpoint','slope','parallel','perp','perp','center','radius'] as D8Kind[]);return kinds.map((k,i)=>coordDrill(k,seed*31+i*977+1))}
export const day8CodeWidget=108
export {num}

for(const [en,es] of [['basket','canasta'],['player','jugador'],['across','de lado'],['up','arriba'],['COURT MAP','MAPA DE LA CANCHA'],['midpoint','punto medio'],['pass target','destino del pase'],['slope','pendiente'],['parallel','paralela'],['perpendicular','perpendicular'],['passing lane','línea de pase'],
 ['center','centro'],['radius','radio'],['on the circle','en el círculo'],['base','base'],['height','altura'],['area','área'],['flip the signs','voltea los signos'],['not 9','no 9'],['slopes multiply to −1','las pendientes multiplicadas dan −1'],['average the x’s','promedia las x'],['average the y’s','promedia las y']] as Pair[])b(en,es)
