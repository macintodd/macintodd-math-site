/** ACT Training Day 2 lesson ("The Playbook: Two Clues"), Lesson 3 topic: systems of linear equations.
 *  Anchor story: a basketball box score. 23 made baskets (2s and 3s) worth 52 points. Two unknowns need two clues:
 *  a COUNT clue (how many in all) and a VALUE clue (what they are worth). Solved three ways: the Swap (start with
 *  all of the cheaper kind and trade up), the crossing point of two lines, and Stack and Subtract (elimination).
 *  Original problems only. Every sentence is registered with its Spanish version. */
import {bilingual as b} from './act-training-spanish.ts'
import {makeDrill,num,rng,shuffle,same,type Drill,type Pair,type SegPair} from './act-playbook.ts'

export const day2Steps=[
 {n:1,title:b('Name the two unknowns.','Nombra las dos incógnitas.'),aka:b('Two kinds of things. You do not know how many of each kind.','Dos tipos de cosas. No sabes cuántas hay de cada tipo.')},
 {n:2,title:b('Write the COUNT clue.','Escribe la pista de CONTEO.'),aka:b('AKA: in all, total number, altogether, combined, sold a total of. Every thing counts as 1: x + y = total.','También: en total, número total, en conjunto, combinados, vendieron un total de. Cada cosa cuenta como 1: x + y = total.')},
 {n:3,title:b('Write the VALUE clue.','Escribe la pista de VALOR.'),aka:b('AKA: total points, total cost, total sales, worth, earned. Each thing times what it is worth: 2x + 3y = total points.','También: puntos totales, costo total, ventas totales, vale, ganó. Cada cosa por lo que vale: 2x + 3y = puntos totales.')},
 {n:4,title:b('Solve, then answer the question asked.','Resuelve y responde la pregunta que se hizo.'),aka:b('Swap, find where the lines cross, or stack and subtract. Then check: did they ask for x, y, or something else?','Intercambia, busca dónde se cruzan las rectas o apila y resta. Luego revisa: ¿pidieron x, y u otra cosa?')}
]
export const day2Copy={
 title:b('The Playbook: Two Clues','El libro de jugadas: dos pistas'),
 defense:b('The Problem is the defense. It hides TWO unknowns. You need TWO clues to break it.','El problema es la defensa. Esconde DOS incógnitas. Necesitas DOS pistas para romperla.'),
 scoutQ:b('How many 3-pointers did they make?','¿Cuántos triples encestaron?'),
 wants:b('A number of SHOTS: how many 3-pointers. Not points.','Un número de TIROS: cuántos triples. No puntos.'),
 trap:b('Two unknowns at once. If you guess 52 ÷ 3 or mix up shots and points, the defense wins.','Dos incógnitas a la vez. Si adivinas 52 ÷ 3 o confundes tiros con puntos, gana la defensa.'),
 spotTitle:b('Spot the clue: 3 in a row','Encuentra la pista: 3 seguidas'),
 spotHelp:b('Read the problem. Pick the right clue or unknown three times in a row to earn your first basketball round.','Lee el problema. Elige la pista o la incógnita correcta tres veces seguidas para ganar tu primera ronda de básquetbol.')
}
/** The scouted problem: 23 baskets, 52 points → 17 twos and 6 threes. */
export const scoutSegs:SegPair[]=[['The Generals made ','Los Generals encestaron '],['23 baskets','23 canastas','count'],[' tonight, all ',' esta noche, todas '],['2-pointers','dobles','a'],[' and ',' y '],['3-pointers','triples','b'],[', for a total of ',', para un total de '],['52 points','52 puntos','value'],['. ','. ']]
export const scoutSetup=scoutSegs.map(([en,es,tag])=>({t:b(en,es),tag}))

/** Slide 1 "Name the two unknowns" (teacher rewrite, Dec 30 2026): the scouted problem stays on screen, cut so each
 *  button can light its own words. a = Unknown #1, b = Unknown #2, q = what the question wants. */
export type UnknownPart='a'|'b'|'q'
/** One whole line (so the Spanish cannot pick up a shared translation of a single word); [parts|words] lights up.
 *  Slide 1: a, b, q. Clue slides: x = 2-pointers, y = 3-pointers, c = the count, v = the value. */
export const unknownStory=b('The Generals [a|made] [c|23 baskets] tonight, all [ax|2-pointers] and [by|3-pointers], for a total of [v|52 points]. [bq|How many 3-pointers][q| did they make?]',
 'Los Generals [a|encestaron] [c|23 canastas] esta noche, todas [ax|dobles] y [by|triples], para un total de [v|52 puntos]. [bq|¿Cuántos triples][q| encestaron?]')
/** What each button lights in the problem on the two clue slides. */
export const countLit=['c','xy','cxy'],valueLit=['x','y','vxy']
export const storyParts=(line:string):{t:string;on:string}[]=>line.split(/(\[\w+\|[^\]]*\])/).filter(Boolean).map(p=>{const m=p.match(/^\[(\w+)\|(.*)\]$/);return m?{t:m[2],on:m[1]}:{t:p,on:''}})
/** Typed one line at a time. **bold**, ==kind of basket==, [[letter]] (marks from act-training-1/Bits). */
export const unknownLines=[
 b('**Two kinds** of things: number of ==2-point baskets== and number of ==3-point baskets==','**Dos tipos** de cosas: número de ==canastas de 2 puntos== y número de ==canastas de 3 puntos=='),
 b('You **do not know how many** of each kind of thing','**No sabes cuántas** hay de cada tipo'),
 b('[[x]] = how many of kind A (how many ==2-point baskets==)','[[x]] = cuántas del tipo A (cuántas ==canastas de 2 puntos==)'),
 b('[[y]] = how many of kind B (how many ==3-point baskets==)','[[y]] = cuántas del tipo B (cuántas ==canastas de 3 puntos==)')]
/** Typed bullets on the two clue slides (they replace the gray AKA paragraph; teacher, Dec 30 2026). */
export const countLines=[
 b('Clue words: **in all, total number, altogether, combined, sold a total of**','Palabras clave: **en total, número total, en conjunto, combinados, vendieron un total de**'),
 b('Every basket **counts as 1**, no matter what kind','Cada canasta **cuenta como 1**, sin importar el tipo'),
 b('[[x]] + [[y]] = total **number** of baskets','[[x]] + [[y]] = **número** total de canastas')]
export const valueLines=[
 b('Clue words: **total points, total cost, total sales, worth, earned**','Palabras clave: **puntos totales, costo total, ventas totales, vale, ganó**'),
 b('Multiply: **how many** × **what each one is worth**','Multiplica: **cuántas** × **lo que vale cada una**'),
 b('[[2x]] + [[3y]] = total **points**','[[2x]] + [[3y]] = **puntos** totales')]
export const unknownCopy={
 tapClue:b('Tap each button. Watch the problem and the picture.','Toca cada botón. Mira el problema y el dibujo.'),
 problem:b('The problem','El problema'),
 tap:b('Tap each button. Watch the problem and the court.','Toca cada botón. Mira el problema y la cancha.')}
export const unknownButtons:{part:UnknownPart;label:string;pop:string}[]=[
 {part:'a',label:b('Unknown #1','Incógnita 1'),pop:b('x = how many 2-pointers (shots inside the arc).','x = cuántos dobles (tiros dentro del arco).')},
 {part:'b',label:b('Unknown #2','Incógnita 2'),pop:b('y = how many 3-pointers (shots outside the arc).','y = cuántos triples (tiros fuera del arco).')},
 {part:'q',label:b('What does the question want?','¿Qué pide la pregunta?'),pop:b('It asks for y, a number of SHOTS. 52 is points, not shots.','Pide y, un número de TIROS. 52 son puntos, no tiros.')}]

// ---------- contexts: a = the cheaper kind, b = the pricier kind ----------
type Ctx={key:string;pa:number[];pb:number[];money:boolean
 a:Pair;b:Pair;unit:Pair;letters:[string,string]
 story:(N:number,V:number,pa:number,pb:number)=>SegPair[]
 ask:(kind:'a'|'b')=>Pair}
const dollars=(v:number)=>'$'+num(v)
export const ctxs:Ctx[]=[
 {key:'hoops',pa:[2],pb:[3],money:false,a:['2-pointers','dobles'],b:['3-pointers','triples'],unit:['points','puntos'],letters:['x','y'],
  story:(N,V)=>[['A team made ','Un equipo encestó '],[`${N} baskets`,`${N} canastas`,'count'],[' in a game, all ',' en un partido, todas '],['2-pointers','dobles','a'],[' and ',' y '],['3-pointers','triples','b'],[', for ',', para '],[`${V} points`,`${V} puntos`,'value'],['. ','. ']],
  ask:k=>k==='b'?['How many 3-pointers did the team make?','¿Cuántos triples encestó el equipo?']:['How many 2-pointers did the team make?','¿Cuántos dobles encestó el equipo?']},
 {key:'tickets',pa:[4,5,6],pb:[8,9,10],money:true,a:['student tickets','boletos de estudiante'],b:['adult tickets','boletos de adulto'],unit:['dollars','dólares'],letters:['s','a'],
  story:(N,V,pa,pb)=>[['The school sold ','La escuela vendió '],[`${N} tickets`,`${N} boletos`,'count'],[' to the play. ',' para la obra. '],[`Student tickets cost ${dollars(pa)}`,`Los boletos de estudiante cuestan ${dollars(pa)}`,'a'],[' and ',' y '],[`adult tickets cost ${dollars(pb)}`,`los de adulto cuestan ${dollars(pb)}`,'b'],['. Ticket sales were ','. Las ventas de boletos fueron de '],[dollars(V),dollars(V),'value'],['. ','. ']],
  ask:k=>k==='b'?['How many adult tickets were sold?','¿Cuántos boletos de adulto se vendieron?']:['How many student tickets were sold?','¿Cuántos boletos de estudiante se vendieron?']},
 {key:'shirts',pa:[8,10],pb:[12,15],money:true,a:['hats','gorras'],b:['T-shirts','camisetas'],unit:['dollars','dólares'],letters:['h','t'],
  story:(N,V,pa,pb)=>[['A club sold ','Un club vendió '],[`${N} items`,`${N} artículos`,'count'],[' at a fundraiser: ',' en una recaudación: '],[`hats for ${dollars(pa)} each`,`gorras a ${dollars(pa)} cada una`,'a'],[' and ',' y '],[`T-shirts for ${dollars(pb)} each`,`camisetas a ${dollars(pb)} cada una`,'b'],['. The club raised ','. El club recaudó '],[dollars(V),dollars(V),'value'],['. ','. ']],
  ask:k=>k==='b'?['How many T-shirts did the club sell?','¿Cuántas camisetas vendió el club?']:['How many hats did the club sell?','¿Cuántas gorras vendió el club?']},
 {key:'test',pa:[2],pb:[4,5],money:false,a:['2-point questions','preguntas de 2 puntos'],b:['bigger questions','preguntas grandes'],unit:['points','puntos'],letters:['x','y'],
  story:(N,V,pa,pb)=>[['A test has ','Un examen tiene '],[`${N} questions`,`${N} preguntas`,'count'],[' worth ',' que valen '],[`${V} points`,`${V} puntos`,'value'],[' in all. Some are ',' en total. Algunas son '],['2-point questions','preguntas de 2 puntos','a'],[' and the rest are ',' y las demás son '],[`${pb}-point questions`,`preguntas de ${pb} puntos`,'b'],['. ','. ']],
  ask:k=>k==='b'?['How many of the bigger questions are on the test?','¿Cuántas preguntas grandes tiene el examen?']:['How many 2-point questions are on the test?','¿Cuántas preguntas de 2 puntos tiene el examen?']},
 {key:'snacks',pa:[2,3],pb:[4,5],money:true,a:['pretzels','pretzels'],b:['nachos','nachos'],unit:['dollars','dólares'],letters:['p','n'],
  story:(N,V,pa,pb)=>[['At a home game the stand sold ','En un partido en casa el puesto vendió '],[`${N} snacks`,`${N} bocadillos`,'count'],[': ',': '],[`pretzels at ${dollars(pa)}`,`pretzels a ${dollars(pa)}`,'a'],[' and ',' y '],[`nachos at ${dollars(pb)}`,`nachos a ${dollars(pb)}`,'b'],[', for ',', por '],[dollars(V),dollars(V),'value'],[' in sales. ',' en ventas. ']],
  ask:k=>k==='b'?['How many orders of nachos were sold?','¿Cuántas órdenes de nachos se vendieron?']:['How many pretzels were sold?','¿Cuántos pretzels se vendieron?']}
]
export type Sys={c:Ctx;pa:number;pb:number;x:number;y:number;N:number;V:number;ask:'a'|'b'}
export function makeSys(seed:number,key?:string):Sys{
 const r=rng(seed),c=key?ctxs.find(k=>k.key===key)!:ctxs[r(ctxs.length)],pa=c.pa[r(c.pa.length)],pb=c.pb[r(c.pb.length)]
 const x=6+r(c.money?60:20),y=4+r(c.money?50:12),ask:'a'|'b'=r(3)===0?'a':'b'
 return {c,pa,pb,x,y,N:x+y,V:pa*x+pb*y,ask}
}
const v=(s:Sys,amount:number)=>s.c.money?dollars(amount):String(amount)
const eqC=(s:Sys,N=s.N)=>`${s.c.letters[0]} + ${s.c.letters[1]} = ${N}`
const term=(k:number,l:string)=>k===1?l:`${k}${l}`
const eqV=(s:Sys,pa=s.pa,pb=s.pb,V=s.V)=>`${term(pa,s.c.letters[0])} + ${term(pb,s.c.letters[1])} = ${num(V)}`

export type D2Kind='unknown'|'count'|'value'|'system'|'swap'|'solve'
export function sysDrill(kind:D2Kind,s:Sys,seed:number):Drill{
 const [X,Y]=s.c.letters,A=s.c.a,B=s.c.b,ask=s.c.ask(s.ask),story=[...s.c.story(s.N,s.V,s.pa,s.pb),[ask[0],ask[1],'q'] as SegPair]
 const id=`d2-${kind}-${s.c.key}-${seed}`
 if(kind==='unknown')return makeDrill({id,seed,segs:story,tag:'a',ask:['What should the two variables stand for?','¿Qué deben representar las dos variables?'],
  answer:[`${X} = number of ${A[0]}, ${Y} = number of ${B[0]}`,`${X} = número de ${A[1]}, ${Y} = número de ${B[1]}`],
  wrong:[[`${X} = ${s.pa}, ${Y} = ${s.pb}`,`${X} = ${s.pa}, ${Y} = ${s.pb}`],[`${X} = total ${s.c.unit[0]}, ${Y} = total number`,`${X} = total de ${s.c.unit[1]}, ${Y} = número total`],[`${X} = ${s.c.unit[0]} from ${A[0]}, ${Y} = ${s.c.unit[0]} from ${B[0]}`,`${X} = ${s.c.unit[1]} de ${A[1]}, ${Y} = ${s.c.unit[1]} de ${B[1]}`]],
  why:[`Count the things you do not know: how many ${A[0]} and how many ${B[0]}. Prices and totals are numbers you already have.`,`Cuenta las cosas que no conoces: cuántos ${A[1]} y cuántos ${B[1]}. Los precios y los totales ya los tienes.`]})
 if(kind==='count')return makeDrill({id,seed,segs:story,tag:'count',ask:['Which equation is the COUNT clue?','¿Qué ecuación es la pista de CONTEO?'],
  answer:same(eqC(s)),wrong:[same(eqV(s,s.pa,s.pb,s.N)),same(eqV(s)),same(`${X} + ${Y} = ${num(s.V)}`),same(`${X} − ${Y} = ${s.N}`)],
  why:[`Each of the ${s.N} things counts as 1, so ${X} + ${Y} = ${s.N}. Prices do not belong in the count clue.`,`Cada una de las ${s.N} cosas cuenta como 1, así que ${X} + ${Y} = ${s.N}. Los precios no van en la pista de conteo.`]})
 if(kind==='value')return makeDrill({id,seed,segs:story,tag:'value',ask:['Which equation is the VALUE clue?','¿Qué ecuación es la pista de VALOR?'],
  answer:same(eqV(s)),wrong:[same(eqV(s,s.pb,s.pa)),same(eqV(s,s.pa,s.pb,s.N)),same(`${X} + ${Y} = ${num(s.V)}`),same(`${s.pa+s.pb}(${X} + ${Y}) = ${num(s.V)}`)],
  why:[`Each ${A[0].replace(/s$/,'')} is worth ${v(s,s.pa)} and each ${B[0].replace(/s$/,'')} is worth ${v(s,s.pb)}: ${eqV(s)}.`,`Cada uno de los ${A[1]} vale ${v(s,s.pa)} y cada uno de los ${B[1]} vale ${v(s,s.pb)}: ${eqV(s)}.`]})
 if(kind==='system')return makeDrill({id,seed,segs:story,ask:['Which system matches the problem?','¿Qué sistema corresponde al problema?'],
  answer:[`${eqC(s)} and ${eqV(s)}`,`${eqC(s)} y ${eqV(s)}`],wrong:[[`${eqC(s)} and ${eqV(s,s.pb,s.pa)}`,`${eqC(s)} y ${eqV(s,s.pb,s.pa)}`],[`${X} + ${Y} = ${num(s.V)} and ${eqV(s,s.pa,s.pb,s.N)}`,`${X} + ${Y} = ${num(s.V)} y ${eqV(s,s.pa,s.pb,s.N)}`],[`${eqV(s,s.pa,s.pb,s.N)} and ${eqV(s)}`,`${eqV(s,s.pa,s.pb,s.N)} y ${eqV(s)}`]],
  why:[`One count clue and one value clue: ${eqC(s)} and ${eqV(s)}.`,`Una pista de conteo y una de valor: ${eqC(s)} y ${eqV(s)}.`]})
 if(kind==='swap'){const all=s.pa*s.N
  return makeDrill({id,seed,segs:story,ask:[`Swap step: if all ${s.N} were ${A[0]}, what would the total be?`,`Paso del intercambio: si las ${s.N} fueran ${A[1]}, ¿cuál sería el total?`],
   answer:same(v(s,all)),wrong:[same(v(s,s.pb*s.N)),same(v(s,s.V-all)),same(v(s,(s.pa+s.pb)*s.N)),same(v(s,s.N+s.pa))],
   why:[`${s.N} × ${v(s,s.pa)} = ${v(s,all)}. That is ${v(s,s.V-all)} short of ${v(s,s.V)}, and every swap to a ${B[0].replace(/s$/,'')} adds ${v(s,s.pb-s.pa)}.`,`${s.N} × ${v(s,s.pa)} = ${v(s,all)}. Faltan ${v(s,s.V-all)} para ${v(s,s.V)}, y cada intercambio suma ${v(s,s.pb-s.pa)}.`]})}
 const ans=s.ask==='b'?s.y:s.x,other=s.ask==='b'?s.x:s.y,swaps=(s.V-s.pa*s.N)/(s.pb-s.pa)
 return makeDrill({id,seed,segs:story,tag:'q',ask,answer:same(String(ans)),wrong:[same(String(other)),same(String(Math.round(s.V/(s.ask==='b'?s.pb:s.pa)))),same(String(ans+1)),same(String(Math.abs(ans-2)||ans+3)),same(String(s.N-ans+1))],
  why:s.ask==='b'?[`Swap: all ${A[0]} gives ${v(s,s.pa*s.N)}. Short by ${v(s,s.V-s.pa*s.N)}; each swap adds ${v(s,s.pb-s.pa)}, so ${swaps} swaps: ${s.y} ${B[0]}.`,`Intercambio: todo ${A[1]} da ${v(s,s.pa*s.N)}. Faltan ${v(s,s.V-s.pa*s.N)}; cada intercambio suma ${v(s,s.pb-s.pa)}, así que ${swaps} intercambios: ${s.y} ${B[1]}.`]
   :[`${s.y} ${B[0]} (by swapping), so ${s.N} − ${s.y} = ${s.x} ${A[0]}. They asked for ${A[0]}.`,`${s.y} ${B[1]} (intercambiando), así que ${s.N} − ${s.y} = ${s.x} ${A[1]}. Pidieron ${A[1]}.`]})
}
export const spotKinds:D2Kind[]=['count','value','unknown']
export function spotDrill(n:number,seed:number){return sysDrill(spotKinds[n%3],makeSys(seed),seed)}
/** Beat the Defense: game 1 is the scouted basketball problem; game 2 a ticket or fundraiser rematch. */
export const beatKinds:D2Kind[]=['unknown','count','value','swap','solve']
export function beatDrill(game:number,part:number,seed:number){
 const s:Sys=game===0?{c:ctxs[0],pa:2,pb:3,x:17,y:6,N:23,V:52,ask:'b'}:makeSys(seed*3+5,['tickets','shirts','snacks'][seed%3])
 return sysDrill(beatKinds[part],s,seed+part)
}
/** Skill Practice: 2 each of unknown, count, value, system, solve, shuffled. */
export function day2SkillSet(seed:number){const r=rng(seed);const kinds=shuffle(r,['unknown','unknown','count','count','value','value','system','system','solve','solve'] as D2Kind[]);return kinds.map((k,i)=>{const sd=seed*31+i*977+1;return sysDrill(k,makeSys(sd),sd)})}
export const day2CodeWidget=102

/** Words drawn inside the scenes (SVG text), with Spanish. */
for(const [en,es] of [['2-pointers','dobles'],['3-pointers','triples'],['made baskets','canastas anotadas'],['points','puntos'],['x = number of 2-pointers','x = número de dobles'],['y = number of 3-pointers','y = número de triples'],['The question asks for y: a number of shots, not points.','La pregunta pide y: un número de tiros, no puntos.'],
 ['COUNT clue','Pista de CONTEO'],['VALUE clue','Pista de VALOR'],['each basket counts 1','cada canasta cuenta 1'],['worth 2 each','vale 2 cada uno'],['worth 3 each','vale 3 cada uno'],['total','total'],['short by','faltan'],['swaps','intercambios'],['Points','Puntos'],['threes','triples'],['Need','Se necesitan'],['Every swap: +1 point','Cada intercambio: +1 punto'],['Got it: 17 twos and 6 threes.','Listo: 17 dobles y 6 triples.'],
 ['number of 2-pointers (x)','número de dobles (x)'],['number of 3-pointers (y)','número de triples (y)'],['Only (17, 6) fits BOTH clues.','Solo (17, 6) cumple LAS DOS pistas.'],['every (x, y) with 23 baskets','cada (x, y) con 23 canastas'],['every (x, y) worth 52 points','cada (x, y) que vale 52 puntos'],
 ['Stack the clues','Apila las pistas'],['Multiply the count clue by 5','Multiplica la pista de conteo por 5'],['Subtract to knock out s','Resta para eliminar s'],['adult tickets','boletos de adulto'],['150 tickets','150 boletos'],['student $5','estudiante $5'],['adult $8','adulto $8'],['$990 in all','$990 en total'],['student tickets','boletos de estudiante'],['150 tickets','150 boletos'],['student $5','estudiante $5'],['adult $8','adulto $8'],['$990 in all','$990 en total']] as Pair[])b(en,es)
