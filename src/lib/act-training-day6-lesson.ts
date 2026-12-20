/** ACT Training Day 6 lesson ("The Playbook: Read the Stat Sheet"), Lesson 9 topic: data, statistics and tables.
 *  Anchor story: a guard's points in five games (12, 15, 9, 20, 14). What must she score in game 6 to average 15?
 *  Total = average × games (90), so 90 − 70 = 20. Mean as leveling stacks of points, median as the middle of the line,
 *  an outlier pulling the mean, and a shot chart two-way table (part ÷ the right total). Original problems only.
 *  Every sentence is registered with its Spanish version. */
import {bilingual as b} from './act-training-spanish.ts'
import {makeDrill,num,rng,shuffle,same,type Pair,type SegPair} from './act-playbook.ts'

export const day6Steps=[
 {n:1,title:b('Read the labels before the numbers.','Lee las etiquetas antes que los números.'),aka:b('AKA: title, axis labels, units, scale, key, “in thousands”. Know what one bar, one row or one grid line stands for.','También: título, etiquetas de los ejes, unidades, escala, clave, “en miles”. Sabe qué representa una barra, una fila o una línea de la cuadrícula.')},
 {n:2,title:b('Mean: work with the TOTAL.','Media: trabaja con el TOTAL.'),aka:b('AKA: average, arithmetic mean. Total = mean × count. A missing value = the total you need − the total you have.','También: promedio, media aritmética. Total = media × cantidad. Un valor que falta = el total que necesitas − el total que tienes.')},
 {n:3,title:b('Median: line them up, take the middle.','Mediana: ordénalos y toma el del medio.'),aka:b('AKA: middle value, 50th percentile. Even count: average the two middle numbers. An outlier pulls the mean, not the median. Range = max − min. Mode = most often.','También: valor del medio, percentil 50. Cantidad par: promedia los dos del medio. Un valor atípico mueve la media, no la mediana. Rango = máx − mín. Moda = el más frecuente.')},
 {n:4,title:b('Probability from a table: part ÷ the right total.','Probabilidad de una tabla: parte ÷ el total correcto.'),aka:b('AKA: “given that”, “of the …”, “out of”, two-way table, relative frequency. “Of the three-pointers” means divide by the three-pointer total, not the grand total.','También: “dado que”, “de los …”, “de”, tabla de doble entrada, frecuencia relativa. “De los triples” significa dividir entre el total de triples, no el total general.')}
]
export const day6Copy={
 title:b('The Playbook: Read the Stat Sheet','El libro de jugadas: lee la hoja de estadísticas'),
 defense:b('The Problem is the defense. It hands you an average and hopes you forget that averages hide a total.','El problema es la defensa. Te da un promedio y espera que olvides que los promedios esconden un total.'),
 scoutQ:b('How many points must she score in game 6 to average 15 points per game?','¿Cuántos puntos debe anotar en el partido 6 para tener un promedio de 15 puntos por partido?'),
 wants:b('ONE game’s points: the points that bring her six-game total to 15 × 6.','Los puntos de UN partido: los que llevan su total de seis partidos a 15 × 6.'),
 trap:b('Answering 15 (that is the average, not the game), or averaging the averages. Averages hide a total: 15 × 6 = 90.','Responder 15 (ese es el promedio, no el partido), o promediar promedios. Los promedios esconden un total: 15 × 6 = 90.'),
 spotTitle:b('Read the stat sheet: 3 in a row','Lee la hoja de estadísticas: 3 seguidas'),
 spotHelp:b('Find totals, means and medians. Three in a row earns your first basketball round.','Encuentra totales, medias y medianas. Tres seguidas te ganan la primera ronda de básquetbol.')
}
export const scoutSegs:SegPair[]=[['A guard scored ','Una base anotó '],['12, 15, 9, 20 and 14 points','12, 15, 9, 20 y 14 puntos','value'],[' in her first five games. ',' en sus primeros cinco partidos. '],['She wants to average 15 points per game','Quiere un promedio de 15 puntos por partido','count'],[' after game 6. ',' después del partido 6. ']]
export const scoutSetup=scoutSegs.map(([en,es,tag])=>({t:b(en,es),tag}))

// ---------- data sets ----------
type Ctx={key:string;what:Pair;unit:Pair;units:Pair;lo:number;hi:number;intro:(l:string,le:string)=>SegPair[]}
export const ctxs:Ctx[]=[
 {key:'points',what:['points','puntos'],unit:['game','partido'],units:['games','partidos'],lo:6,hi:28,intro:(l,le)=>[['A forward scored ','Un alero anotó '],[`${l} points`,`${le} puntos`,'value'],[' in his last games. ',' en sus últimos partidos. ']]},
 {key:'minutes',what:['minutes','minutos'],unit:['game','partido'],units:['games','partidos'],lo:10,hi:34,intro:(l,le)=>[['A bench player played ','Un jugador de la banca jugó '],[`${l} minutes`,`${le} minutos`,'value'],[' in recent games. ',' en partidos recientes. ']]},
 {key:'quiz',what:['points','puntos'],unit:['quiz','examen'],units:['quizzes','exámenes'],lo:60,hi:100,intro:(l,le)=>[['A student’s quiz scores are ','Las calificaciones de las pruebas de un estudiante son '],[l,le,'value'],['. ','. ']]},
 {key:'fans',what:['fans','aficionados'],unit:['game','partido'],units:['games','partidos'],lo:120,hi:300,intro:(l,le)=>[['Home-game crowds this season were ','El público en los partidos de local esta temporada fue de '],[`${l} fans`,`${le} aficionados`,'value'],['. ','. ']]},
 {key:'rebounds',what:['rebounds','rebotes'],unit:['game','partido'],units:['games','partidos'],lo:2,hi:14,intro:(l,le)=>[['A center grabbed ','Un pívot atrapó '],[`${l} rebounds`,`${le} rebotes`,'value'],[' in his last games. ',' en sus últimos partidos. ']]}
]
export type Data={c:Ctx;xs:number[]}
const listText=(xs:number[])=>xs.slice(0,-1).join(', ')+' and '+xs[xs.length-1]
const listTextEs=(xs:number[])=>xs.slice(0,-1).join(', ')+' y '+xs[xs.length-1]
/** n values whose mean is a whole number, all different from each other. */
export function makeData(seed:number,n:number,key?:string):Data{
 const r=rng(seed),c=key?ctxs.find(k=>k.key===key)!:ctxs[r(ctxs.length)],span=c.hi-c.lo
 for(let tries=0;tries<200;tries++){const xs=Array.from({length:n},()=>c.lo+r(span+1));const s=xs.reduce((a,v)=>a+v,0);if(new Set(xs).size===n&&s%n===0)return {c,xs}}
 const base=c.lo+Math.floor(span/2);return {c,xs:Array.from({length:n},(_,i)=>base-Math.floor(n/2)+i)}
}
const sum=(xs:number[])=>xs.reduce((a,v)=>a+v,0)
export const mean=(xs:number[])=>sum(xs)/xs.length
export const median=(xs:number[])=>{const s=[...xs].sort((a,b)=>a-b),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2}
const intro=(D:Data)=>D.c.intro(listText(D.xs),listTextEs(D.xs))
const d1=(v:number)=>Number.isInteger(v)?String(v):v.toFixed(1)

export type D6Kind='mean'|'median'|'range'|'total'|'missing'|'outlier'|'table'
export function statDrill(kind:D6Kind,seed:number){
 const r=rng(seed),id=`d6-${kind}-${seed}`
 if(kind==='table'){const tp=[30,36,40,45][r(4)],tm=[15,20,24,25][r(4)],hp=[12,15,18,20][r(4)],hm=[30,35,28,40][r(4)],ask=r(3)
  const segs:SegPair[]=[['Shot chart: two-pointers ','Tabla de tiros: dobles '],[`${tp} made, ${tm} missed`,`${tp} anotados, ${tm} fallados`,'value'],['; three-pointers ','; triples '],[`${hp} made, ${hm} missed`,`${hp} anotados, ${hm} fallados`,'count'],['. ','. ']]
  const g=(x:number,y:number)=>{const k=(p:number,q:number):number=>q?k(q,p%q):p,d=k(x,y);return `${x/d}/${y/d}`}
  const opts:[Pair,string,string[]][]=[
   [['What fraction of the three-pointers were made?','¿Qué fracción de los triples se anotó?'],g(hp,hp+hm),[g(hp,tp+tm+hp+hm),g(hp,tp+hp),g(hm,hp+hm),g(hp,hm)]],
   [['What fraction of all shots were made?','¿Qué fracción de todos los tiros se anotó?'],g(tp+hp,tp+tm+hp+hm),[g(tp+hp,tm+hm),g(tp,tp+tm),g(hp,hp+hm),g(tm+hm,tp+tm+hp+hm)]],
   [['Of the made shots, what fraction were three-pointers?','De los tiros anotados, ¿qué fracción fueron triples?'],g(hp,tp+hp),[g(hp,hp+hm),g(hp,tp+tm+hp+hm),g(tp,tp+hp),g(hp,tp)]]]
  const [ask0,ans,wrong]=opts[ask]
  return makeDrill({id,seed,segs,tag:'count',ask:ask0,answer:same(ans),wrong:wrong.filter(w=>w!==ans).map(same),
   why:ask===0?[`“Of the three-pointers”: divide by the three-pointer total, ${hp} + ${hm} = ${hp+hm}.`,`“De los triples”: divide entre el total de triples, ${hp} + ${hm} = ${hp+hm}.`]:ask===1?[`All made ÷ all shots: ${tp+hp} ÷ ${tp+tm+hp+hm}.`,`Todos los anotados ÷ todos los tiros: ${tp+hp} ÷ ${tp+tm+hp+hm}.`]:[`“Of the made shots”: divide by all made shots, ${tp} + ${hp} = ${tp+hp}.`,`“De los tiros anotados”: divide entre todos los anotados, ${tp} + ${hp} = ${tp+hp}.`]})}
 const n=kind==='median'?(r(2)?5:6):kind==='missing'||kind==='outlier'?4:5,D=makeData(seed,n),xs=D.xs,c=D.c,segs=intro(D),M=mean(xs),S=sum(xs),Md=median(xs),sorted=[...xs].sort((a,b)=>a-b)
 if(kind==='mean')return makeDrill({id,seed,segs,tag:'value',ask:[`What is the mean number of ${c.what[0]}?`,`¿Cuál es la media de ${c.what[1]}?`],answer:same(d1(M)),wrong:[same(d1(Md===M?M+1:Md)),same(String(S)),same(d1(S/(n-1))),same(d1((sorted[0]+sorted[n-1])/2===M?M-1:(sorted[0]+sorted[n-1])/2)),same(d1(M+2)),same(String(sorted[n-1]))],
  why:[`Total ${S} ÷ ${n} values = ${d1(M)}.`,`Total ${S} ÷ ${n} valores = ${d1(M)}.`]})
 if(kind==='median')return makeDrill({id,seed,segs,tag:'value',ask:[`What is the median number of ${c.what[0]}?`,`¿Cuál es la mediana de ${c.what[1]}?`],answer:same(d1(Md)),wrong:[same(d1(xs[n>>1]===Md?Md+2:xs[n>>1])),same(d1(M===Md?M+1:M)),same(d1(sorted[(n>>1)+1])),same(d1(sorted[n-1]-sorted[0])),same(d1(sorted[0])),same(d1(sorted[n-1])),same(d1(Md+1))],
  why:[`In order: ${sorted.join(', ')}. ${n%2?`The middle value is ${Md}.`:`Two middle values: (${sorted[n/2-1]} + ${sorted[n/2]}) ÷ 2 = ${d1(Md)}.`}`,`En orden: ${sorted.join(', ')}. ${n%2?`El valor del medio es ${Md}.`:`Dos valores del medio: (${sorted[n/2-1]} + ${sorted[n/2]}) ÷ 2 = ${d1(Md)}.`}`]})
 if(kind==='range')return makeDrill({id,seed,segs,tag:'value',ask:[`What is the range of the ${c.what[0]}?`,`¿Cuál es el rango de los ${c.what[1]}?`],answer:same(String(sorted[n-1]-sorted[0])),wrong:[same(String(sorted[n-1])),same(d1(Md===sorted[n-1]-sorted[0]?Md+1:Md)),same(String(sorted[n-1]+sorted[0])),same(String(sorted[n-2]-sorted[1])),same(String(sorted[0])),same(String(sorted[n-1]-sorted[0]+1))],
  why:[`Range = greatest − least = ${sorted[n-1]} − ${sorted[0]} = ${sorted[n-1]-sorted[0]}.`,`Rango = mayor − menor = ${sorted[n-1]} − ${sorted[0]} = ${sorted[n-1]-sorted[0]}.`]})
 if(kind==='total'){const m=[8,12,15,18,20,24][r(6)],k=[4,5,6,8][r(4)]
  return makeDrill({id,seed,segs:[['A player averaged ','Un jugador promedió '],[`${m} ${c.what[0]} per ${c.unit[0]}`,`${m} ${c.what[1]} por ${c.unit[1]}`,'value'],[' over ',' en '],[`${k} ${c.units[0]}`,`${k} ${c.units[1]}`,'count'],['. ','. ']],tag:'count',ask:[`How many ${c.what[0]} in all?`,`¿Cuántos ${c.what[1]} en total?`],answer:same(String(m*k)),wrong:[same(String(m+k)),same(d1(m/k)),same(String(m*(k-1))),same(String(m*k+m))],
   why:[`Total = mean × count = ${m} × ${k} = ${m*k}.`,`Total = media × cantidad = ${m} × ${k} = ${m*k}.`]})}
 if(kind==='missing'){const goal=Math.round(M)+[1,2][r(2)],need=goal*(n+1)-S
  return makeDrill({id,seed,segs:[...segs,[`What is needed in the next ${c.unit[0]} to average ${goal}?`,`¿Qué se necesita en el próximo ${c.unit[1]} para promediar ${goal}?`,'count']],tag:'count',ask:[`How many ${c.what[0]} are needed next time?`,`¿Cuántos ${c.what[1]} se necesitan la próxima vez?`],answer:same(String(need)),wrong:[same(String(goal)),same(String(goal*n-S===need?need+1:goal*n-S)),same(String(need+goal)),same(String(2*goal-Math.round(M)))].filter(w=>w[0]!==String(need)),
   why:[`Needed total: ${goal} × ${n+1} = ${goal*(n+1)}. Have: ${S}. Next: ${goal*(n+1)} − ${S} = ${need}.`,`Total necesario: ${goal} × ${n+1} = ${goal*(n+1)}. Tienes: ${S}. Siguiente: ${goal*(n+1)} − ${S} = ${need}.`]})}
 const big=c.key==='quiz'?sorted[0]-[25,30,35][r(3)]:sorted[n-1]+[20,30,40][r(3)],xs2=[...xs,big]
 return makeDrill({id,seed,segs:[...segs,[`Then the next ${c.unit[0]} has ${big}.`,`Luego el siguiente ${c.unit[1]} tiene ${big}.`,'count']],tag:'count',ask:['Which changes more: the mean or the median?','¿Qué cambia más: la media o la mediana?'],
  answer:[`The mean (it goes from ${d1(M)} to ${d1(mean(xs2))})`,`La media (pasa de ${d1(M)} a ${d1(mean(xs2))})`],wrong:[[`The median (it goes from ${d1(Md)} to ${d1(median(xs2))})`,`La mediana (pasa de ${d1(Md)} a ${d1(median(xs2))})`],['They change by the same amount','Cambian en la misma cantidad'],['Neither one changes','Ninguna cambia']],
  why:[`An outlier pulls the mean. The median only moves to the next middle value.`,`Un valor atípico jala la media. La mediana solo pasa al siguiente valor del medio.`]})
}
export const spotKinds:D6Kind[]=['mean','median','total']
export function spotDrill(n:number,seed:number){return statDrill(spotKinds[n%3],seed*7+n)}
/** Beat the Defense, game 1 = the scouted problem, broken into parts. */
const scoutParts=(part:number,seed:number)=>{const segs:SegPair[]=scoutSegs,id=`d6-scout-${part}`
 const P:[Pair,string,string[],Pair][]=[
  [['What is the total of her first five games?','¿Cuál es el total de sus primeros cinco partidos?'],'70',['14','75','60'],['12 + 15 + 9 + 20 + 14 = 70.','12 + 15 + 9 + 20 + 14 = 70.']],
  [['What is her mean so far?','¿Cuál es su media hasta ahora?'],'14',['15','12','70']  ,['70 ÷ 5 = 14.','70 ÷ 5 = 14.']],
  [['What six-game TOTAL gives an average of 15?','¿Qué TOTAL de seis partidos da un promedio de 15?'],'90',['75','21','85'],['Total = mean × count = 15 × 6 = 90.','Total = media × cantidad = 15 × 6 = 90.']],
  [['How many points must she score in game 6?','¿Cuántos puntos debe anotar en el partido 6?'],'20',['15','16','1'],['90 − 70 = 20 points.','90 − 70 = 20 puntos.']],
  [['Check: what is her median after scoring 20 in game 6?','Comprueba: ¿cuál es su mediana después de anotar 20 en el partido 6?'],'14.5',['15','14','20'],['In order: 9, 12, 14, 15, 20, 20. Middle two: (14 + 15) ÷ 2 = 14.5.','En orden: 9, 12, 14, 15, 20, 20. Los dos del medio: (14 + 15) ÷ 2 = 14.5.']]]
 const [ask,ans,wrong,why]=P[part];return makeDrill({id,seed,segs,tag:'count',ask,answer:same(ans),wrong:wrong.map(same),why})}
export const beatKinds:D6Kind[]=['total','mean','missing','median','table']
export function beatDrill(game:number,part:number,seed:number){return game===0?scoutParts(part,seed):statDrill(beatKinds[part],seed*5+part*11+3)}
export function day6SkillSet(seed:number){const r=rng(seed);const kinds=shuffle(r,['mean','mean','median','median','range','total','missing','missing','outlier','table'] as D6Kind[]);return kinds.map((k,i)=>statDrill(k,seed*31+i*977+1))}
export const day6CodeWidget=106
export {num}

for(const [en,es] of [['points','puntos'],['game','partido'],['Game','Partido'],['games','partidos'],['total','total'],['mean','media'],['median','mediana'],['average','promedio'],['goal','meta'],['need','necesita'],['points per game','puntos por partido'],['Title','Título'],['scale','escala'],
 ['Stack the points','Apila los puntos'],['Level them out','Nivélalos'],['in order','en orden'],['middle','medio'],['outlier','valor atípico'],['made','anotados'],['missed','fallados'],['two-pointers','dobles'],['three-pointers','triples'],['all shots','todos los tiros'],['made shots','tiros anotados'],
 ['Home crowd','Público local'],['fans','aficionados'],['biggest jump','mayor salto'],['each line = 4 points','cada línea = 4 puntos'],['each line = 50 fans','cada línea = 50 aficionados'],['Points by game','Puntos por partido'],['STAT SHEET','HOJA DE ESTADÍSTICAS'],['AVG GOAL','PROMEDIO META'],['per game','por partido'],['change','cambio']] as Pair[])b(en,es)
