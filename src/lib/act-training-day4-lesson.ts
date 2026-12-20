/** ACT Training Day 4 lesson ("The Playbook: Same Taste"), Lesson 6 topic: ratios, rates, proportions and units.
 *  Anchor story: the team's sports-drink mix, 2 scoops of powder for every 3 cups of water. Same ratio = same color and
 *  taste (the pitcher scene), unit rate = per ONE (the better buy), scale both parts by the same number (team cooler),
 *  a proportion with matching labels, and unit conversion with fractions that cancel.
 *  Original problems only. Every sentence is registered with its Spanish version. */
import {bilingual as b} from './act-training-spanish.ts'
import {makeDrill,num,rng,shuffle,same,type Pair,type SegPair} from './act-playbook.ts'

export const day4Steps=[
 {n:1,title:b('Write the ratio in order, with labels.','Escribe la razón en orden, con etiquetas.'),aka:b('AKA: to, for every, per, out of, a : b, a/b. The first thing named goes first (or on top).','También: a, por cada, por, de, a : b, a/b. Lo primero que se nombra va primero (o arriba).')},
 {n:2,title:b('Find the unit rate: per ONE.','Encuentra la razón unitaria: por UNO.'),aka:b('AKA: per, each, for one, price per item, miles per hour. Divide by the amount you want to be 1.','También: por, cada, por uno, precio por artículo, millas por hora. Divide entre la cantidad que quieres que sea 1.')},
 {n:3,title:b('Scale it: multiply BOTH parts by the same number.','Escálala: multiplica LAS DOS partes por el mismo número.'),aka:b('AKA: proportion, equivalent ratio, at the same rate, ratio table. Keep the labels lined up: scoops over cups = scoops over cups.','También: proporción, razón equivalente, a la misma razón, tabla de razones. Alinea las etiquetas: cucharadas sobre tazas = cucharadas sobre tazas.')},
 {n:4,title:b('Convert units with fractions equal to 1.','Convierte unidades con fracciones iguales a 1.'),aka:b('AKA: 12 inches per foot, 3 feet per yard, 60 minutes per hour, 16 cups per gallon. Put the unit you want to cancel on the bottom.','También: 12 pulgadas por pie, 3 pies por yarda, 60 minutos por hora, 16 tazas por galón. Pon abajo la unidad que quieres cancelar.')}
]
export const day4Copy={
 title:b('The Playbook: Same Taste','El libro de jugadas: el mismo sabor'),
 defense:b('The Problem is the defense. It changes the size and hopes you change the recipe. Keep the ratio the same.','El problema es la defensa. Cambia el tamaño y espera que cambies la receta. Mantén la razón igual.'),
 scoutQ:b('How many scoops of powder does the cooler need?','¿Cuántas cucharadas de polvo necesita el enfriador?'),
 wants:b('A number of SCOOPS that keeps the same taste: same ratio, bigger batch.','Un número de CUCHARADAS que mantenga el mismo sabor: la misma razón, una tanda más grande.'),
 trap:b('Adding instead of multiplying (45 + 2 = 47), or flipping the ratio (45 × 3 ÷ 2).','Sumar en vez de multiplicar (45 + 2 = 47), o voltear la razón (45 × 3 ÷ 2).'),
 spotTitle:b('Keep the ratio: 3 in a row','Mantén la razón: 3 seguidas'),
 spotHelp:b('Write ratios in order, find per-one rates and scale them up. Three in a row earns your first basketball round.','Escribe razones en orden, encuentra razones por uno y escálalas. Tres seguidas te ganan la primera ronda de básquetbol.')
}
export const scoutSegs:SegPair[]=[['The team’s drink mix uses ','La mezcla de bebida del equipo usa '],['2 scoops of powder for every 3 cups of water','2 cucharadas de polvo por cada 3 tazas de agua','start'],['. The coach fills the big cooler with ','. El entrenador llena el enfriador grande con '],['45 cups of water','45 tazas de agua','rate'],['. ','. ']]
export const scoutSetup=scoutSegs.map(([en,es,tag])=>({t:b(en,es),tag}))

// ---------- contexts: a ratio A : B ----------
type Ctx={key:string;A:Pair;B:Pair;a1:Pair;b1:Pair;pairs:[number,number][];ks:number[]
 intro:(a:number,bb:number)=>SegPair[];askA:(B:number)=>Pair;askB:(A:number)=>Pair;askTotal:(T:number)=>Pair}
export const ctxs:Ctx[]=[
 {key:'drink',A:['scoops of powder','cucharadas de polvo'],B:['cups of water','tazas de agua'],a1:['scoop','cucharada'],b1:['cup','taza'],pairs:[[2,3],[3,4],[2,5],[3,5]],ks:[4,5,6,8,10,12],
  intro:(a,bb)=>[['A drink mix uses ','Una mezcla de bebida usa '],[`${a} scoops of powder for every ${bb} cups of water`,`${a} cucharadas de polvo por cada ${bb} tazas de agua`,'start'],['. ','. ']],
  askA:B=>[`How many scoops are needed for ${B} cups of water?`,`¿Cuántas cucharadas se necesitan para ${B} tazas de agua?`],askB:A=>[`How many cups of water go with ${A} scoops?`,`¿Cuántas tazas de agua van con ${A} cucharadas?`],askTotal:T=>[`A batch uses ${T} scoops and cups in all. How many cups of water are in it?`,`Una tanda usa ${T} cucharadas y tazas en total. ¿Cuántas tazas de agua tiene?`]},
 {key:'paint',A:['cans of blue paint','latas de pintura azul'],B:['cans of white paint','latas de pintura blanca'],a1:['can of blue','lata de azul'],b1:['can of white','lata de blanca'],pairs:[[1,3],[2,3],[3,5],[1,4]],ks:[3,4,5,6,7],
  intro:(a,bb)=>[['A shade of sky blue mixes ','Un tono de azul cielo mezcla '],[`${a} ${a===1?'can':'cans'} of blue paint with every ${bb} cans of white paint`,`${a} ${a===1?'lata':'latas'} de pintura azul por cada ${bb} latas de pintura blanca`,'start'],['. ','. ']],
  askA:B=>[`How many cans of blue are needed with ${B} cans of white?`,`¿Cuántas latas de azul se necesitan con ${B} latas de blanca?`],askB:A=>[`How many cans of white go with ${A} cans of blue?`,`¿Cuántas latas de blanca van con ${A} latas de azul?`],askTotal:T=>[`A painter mixes ${T} cans in all. How many are white?`,`Un pintor mezcla ${T} latas en total. ¿Cuántas son blancas?`]},
 {key:'shots',A:['free throws made','tiros libres anotados'],B:['free throws missed','tiros libres fallados'],a1:['make','anotado'],b1:['miss','tiro fallado'],pairs:[[3,1],[4,1],[5,2],[7,3]],ks:[3,4,5,6,8],
  intro:(a,bb)=>[['A player makes ','Un jugador anota '],[`${a} free throws for every ${bb} ${bb===1?'miss':'misses'}`,`${a} tiros libres por cada ${bb} ${bb===1?'fallo':'fallos'}`,'start'],['. ','. ']],
  askA:B=>[`At that rate, how many does she make if she misses ${B}?`,`A esa razón, ¿cuántos anota si falla ${B}?`],askB:A=>[`At that rate, how many does she miss if she makes ${A}?`,`A esa razón, ¿cuántos falla si anota ${A}?`],askTotal:T=>[`She shoots ${T} free throws. How many does she miss?`,`Lanza ${T} tiros libres. ¿Cuántos falla?`]},
 {key:'trail',A:['inches on the map','pulgadas en el mapa'],B:['miles of trail','millas de sendero'],a1:['inch','pulgada'],b1:['mile','milla'],pairs:[[1,4],[2,5],[1,6],[3,8]],ks:[2,3,4,5,6],
  intro:(a,bb)=>[['On a trail map, ','En un mapa de senderos, '],[`${a} ${a===1?'inch stands':'inches stand'} for ${bb} miles`,`${a} ${a===1?'pulgada representa':'pulgadas representan'} ${bb} millas`,'start'],['. ','. ']],
  askA:B=>[`How many inches on the map show a ${B}-mile trail?`,`¿Cuántas pulgadas del mapa muestran un sendero de ${B} millas?`],askB:A=>[`How many miles does ${A} inches on the map stand for?`,`¿Cuántas millas representan ${A} pulgadas en el mapa?`],askTotal:T=>[`Two map segments total ${T} inches and miles combined. How many miles?`,`Dos tramos del mapa suman ${T} pulgadas y millas en total. ¿Cuántas millas?`]},
 {key:'club',A:['juniors','estudiantes de tercer año'],B:['seniors','estudiantes de último año'],a1:['junior','de tercer año'],b1:['senior','estudiante de último año'],pairs:[[3,4],[2,3],[5,3],[4,5]],ks:[3,4,5,6,7],
  intro:(a,bb)=>[['In the math club, the ratio of juniors to seniors is ','En el club de matemáticas, la razón de estudiantes de tercer año a los de último año es '],[`${a} to ${bb}`,`${a} a ${bb}`,'start'],['. ','. ']],
  askA:B=>[`If there are ${B} seniors, how many juniors are there?`,`Si hay ${B} de último año, ¿cuántos de tercer año hay?`],askB:A=>[`If there are ${A} juniors, how many seniors are there?`,`Si hay ${A} de tercer año, ¿cuántos de último año hay?`],askTotal:T=>[`The club has ${T} members, all juniors or seniors. How many are seniors?`,`El club tiene ${T} miembros, todos de tercer o último año. ¿Cuántos son de último año?`]}
]
export type Ratio={c:Ctx;a:number;bb:number;k:number}
export function makeRatio(seed:number,key?:string):Ratio{const r=rng(seed),c=key?ctxs.find(k=>k.key===key)!:ctxs[r(ctxs.length)],[a,bb]=c.pairs[r(c.pairs.length)];return {c,a,bb,k:c.ks[r(c.ks.length)]}}
const fr=(p:number,q:number)=>{const g=(x:number,y:number):number=>y?g(y,x%y):x,d=g(p,q);return q/d===1?String(p/d):`${p/d}/${q/d}`}

export type D4Kind='order'|'unit'|'scaleA'|'scaleB'|'factor'|'total'|'proportion'
export function ratioDrill(kind:D4Kind,R:Ratio,seed:number){
 const {c,a,bb,k}=R,id=`d4-${kind}-${c.key}-${seed}`,intro=c.intro(a,bb)
 if(kind==='order')return makeDrill({id,seed,segs:intro,tag:'start',ask:[`Which ratio compares ${c.A[0]} to ${c.B[0]}?`,`¿Qué razón compara ${c.A[1]} con ${c.B[1]}?`],
  answer:same(`${a} : ${bb}`),wrong:[same(`${bb} : ${a}`),same(`${a} : ${a+bb}`),same(`${bb} : ${a+bb}`),same(`${a+bb} : ${a}`)],
  why:[`${c.A[0]} are named first, so they go first: ${a} : ${bb}.`,`${c.A[1]} se nombran primero, así que van primero: ${a} : ${bb}.`]})
 if(kind==='unit')return makeDrill({id,seed,segs:intro,tag:'start',ask:[`How many ${c.A[0]} for ONE ${c.b1[0]}?`,`Razón unitaria: ¿${c.A[1]} por cada ${c.b1[1]}?`],
  answer:same(fr(a,bb)),wrong:[same(fr(bb,a)),same(String(a*bb)),same(String(a+bb)),same(fr(a,a+bb)),same(String(bb-a||a+2))],
  why:[`Divide by the ${c.B[0]} to make it 1: ${a} ÷ ${bb} = ${fr(a,bb)}.`,`Divide entre las ${c.B[1]} para que sea 1: ${a} ÷ ${bb} = ${fr(a,bb)}.`]})
 if(kind==='factor'){const B=bb*k
  return makeDrill({id,seed,segs:[...intro,[c.askA(B)[0],c.askA(B)[1],'q']],tag:'q',ask:[`What do you multiply the ratio by to get ${B} ${c.B[0]}?`,`¿Por cuánto multiplicas la razón para obtener ${B} ${c.B[1]}?`],
   answer:same(`× ${k}`),wrong:[same(`× ${B}`),same(`+ ${B-bb}`),same(`× ${k+1}`),same(`× ${a*k}`)],
   why:[`${bb} × ${k} = ${B}, so the scale factor is ${k}. Multiply BOTH parts by ${k}.`,`${bb} × ${k} = ${B}, así que el factor de escala es ${k}. Multiplica LAS DOS partes por ${k}.`]})}
 if(kind==='scaleA'||kind==='proportion'){const B=bb*k,A=a*k
  return makeDrill({id,seed,segs:[...intro,[c.askA(B)[0],c.askA(B)[1],'q']],tag:'q',ask:kind==='proportion'?['Which proportion is set up correctly?','¿Qué proporción está bien planteada?']:c.askA(B),
   answer:kind==='proportion'?same(`${a}/${bb} = x/${B}`):same(String(A)),wrong:kind==='proportion'?[same(`${a}/${bb} = ${B}/x`),same(`${bb}/${a} = x/${B}`),same(`${a}/x = ${B}/${bb}`)]:[same(String(a+B-bb)),same(String(B*bb/a%1===0?B*bb/a:B+a)),same(String(A+a)),same(String(B))],
   why:kind==='proportion'?[`Same labels in the same places: ${c.A[0]} on top, ${c.B[0]} on the bottom, on both sides.`,`Las mismas etiquetas en los mismos lugares: ${c.A[1]} arriba y ${c.B[1]} abajo, en los dos lados.`]:[`${B} ÷ ${bb} = ${k}, so multiply both parts by ${k}: ${a} × ${k} = ${A}.`,`${B} ÷ ${bb} = ${k}, así que multiplica las dos partes por ${k}: ${a} × ${k} = ${A}.`]})}
 if(kind==='scaleB'){const A=a*k,B=bb*k
  return makeDrill({id,seed,segs:[...intro,[c.askB(A)[0],c.askB(A)[1],'q']],tag:'q',ask:c.askB(A),answer:same(String(B)),wrong:[same(String(A+bb-a)),same(String(A*a/bb%1===0&&A*a/bb!==B?A*a/bb:B+bb)),same(String(B+bb)),same(String(A))],
   why:[`${A} ÷ ${a} = ${k}, so multiply both parts by ${k}: ${bb} × ${k} = ${B}.`,`${A} ÷ ${a} = ${k}, así que multiplica las dos partes por ${k}: ${bb} × ${k} = ${B}.`]})}
 const T=(a+bb)*k,B=bb*k
 return makeDrill({id,seed,segs:[...intro,[c.askTotal(T)[0],c.askTotal(T)[1],'q']],tag:'q',ask:c.askTotal(T),answer:same(String(B)),wrong:[same(String(a*k)),same(String(Math.round(T/2))),same(String(T-bb)),same(String(B+k))],
  why:[`One group has ${a} + ${bb} = ${a+bb} parts. ${T} ÷ ${a+bb} = ${k} groups, so ${bb} × ${k} = ${B}.`,`Un grupo tiene ${a} + ${bb} = ${a+bb} partes. ${T} ÷ ${a+bb} = ${k} grupos, así que ${bb} × ${k} = ${B}.`]})
}
export const spotKinds:D4Kind[]=['order','unit','scaleA']
export function spotDrill(n:number,seed:number){return ratioDrill(spotKinds[n%3],makeRatio(seed,['drink','paint','shots','club'][(seed+n)%4]),seed)}
export const beatKinds:D4Kind[]=['order','unit','factor','scaleA','scaleB']
export function beatDrill(game:number,part:number,seed:number){
 const R:Ratio=game===0?{c:ctxs[0],a:2,bb:3,k:15}:makeRatio(seed*3+11,['paint','club','trail'][seed%3])
 const Rb=game===0&&part===4?{...R,k:6}:R
 return ratioDrill(beatKinds[part],Rb,seed+part)
}
export function day4SkillSet(seed:number){const r=rng(seed);const kinds=shuffle(r,['order','order','unit','unit','scaleA','scaleA','scaleB','proportion','total','total'] as D4Kind[]);return kinds.map((k,i)=>{const sd=seed*31+i*977+1;return ratioDrill(k,makeRatio(sd,k==='total'?['drink','paint','shots','club'][sd%4]:undefined),sd)})}
export const day4CodeWidget=104
export {num}

for(const [en,es] of [['scoops','cucharadas'],['cups of water','tazas de agua'],['same taste','mismo sabor'],['too strong','demasiado fuerte'],['ratio','razón'],['Pack A','Paquete A'],['Pack B','Paquete B'],['12 bottles for $9','12 botellas por $9'],['8 bottles for $7','8 botellas por $7'],['per bottle','por botella'],['better buy','mejor compra'],
 ['team cooler','enfriador del equipo'],['ratio table','tabla de razones'],['×2','×2'],['×5','×5'],['×15','×15'],['Line up the labels','Alinea las etiquetas'],['Cross multiply','Multiplica en cruz'],['Solve','Resuelve'],['scoops on top','cucharadas arriba'],['cups on the bottom','tazas abajo'],
 ['gallons','galones'],['ounces','onzas'],['cups','tazas'],['drink cups','vasos'],['5 gallons','5 galones'],['128 ounces per gallon','128 onzas por galón'],['12 ounces per cup','12 onzas por vaso'],['53 full cups (round down)','53 vasos llenos (redondea hacia abajo)'],['TEAM','EQUIPO'],['labels flipped','etiquetas volteadas'],['gallon','galón'],['drink cup','vaso']] as Pair[])b(en,es)
