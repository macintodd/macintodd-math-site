'use client'
import Training,{type DayConfig} from '../act-training/Training'
import {makePlaybook} from '../act-training/Playbook'
import {day2Eyebrow,day2Info,day2Question,day2Skill,day2Title,day2Types,day2Warmup} from '@/lib/act-training-day2'
import {beatDrill,beatKinds,day2CodeWidget,day2Copy as C,day2SkillSet,day2Steps,scoutSetup,spotDrill} from '@/lib/act-training-day2-lesson'
import {bilingual as b} from '@/lib/act-training-spanish'
import {BoxScore,CountScene,CourtScene,CrossScene,StackScene,SwapScene,ValueScene} from './Scenes'

const playbook=makePlaybook({day:2,title:C.title,defense:C.defense,steps:day2Steps,
 scout:{setup:scoutSetup,question:C.scoutQ,wants:C.wants,trap:C.trap,Visual:BoxScore},
 slides:[{kind:'scout'},
  {kind:'concept',step:0,title:b('Two unknowns on one court','Dos incógnitas en una cancha'),help:b('Tap each button. Watch which shots each letter counts.','Toca cada botón. Mira qué tiros cuenta cada letra.'),Scene:CourtScene,buttons:[
   {label:b('Unknown #1','Incógnita 1'),pop:b('x = how many 2-pointers (shots inside the arc).','x = cuántos dobles (tiros dentro del arco).')},
   {label:b('Unknown #2','Incógnita 2'),pop:b('y = how many 3-pointers (shots outside the arc).','y = cuántos triples (tiros fuera del arco).')},
   {label:b('What does the question want?','¿Qué pide la pregunta?'),pop:b('It asks for y, a number of SHOTS. 52 is points, not shots.','Pide y, un número de TIROS. 52 son puntos, no tiros.')}]},
  {kind:'concept',step:1,title:b('Clue 1: count them','Pista 1: cuéntalas'),help:b('Every basket counts as 1, no matter what kind.','Cada canasta cuenta como 1, sin importar el tipo.'),Scene:CountScene,buttons:[
   {label:b('Count every basket','Cuenta cada canasta'),pop:b('23 baskets in all.','23 canastas en total.')},
   {label:b('Split into two kinds','Sepáralas en dos tipos'),pop:b('Some are 2-pointers (x), the rest are 3-pointers (y).','Algunas son dobles (x) y las demás triples (y).')},
   {label:b('Write the count clue','Escribe la pista de conteo'),pop:b('x + y = 23. No 2s or 3s in this one.','x + y = 23. Aquí no van los 2 ni los 3.')}]},
  {kind:'concept',step:2,title:b('Clue 2: what they are worth','Pista 2: lo que valen'),help:b('Now each basket is worth its points.','Ahora cada canasta vale sus puntos.'),Scene:ValueScene,buttons:[
   {label:b('2-pointers are worth 2','Los dobles valen 2'),pop:b('x baskets × 2 points = 2x points.','x canastas × 2 puntos = 2x puntos.')},
   {label:b('3-pointers are worth 3','Los triples valen 3'),pop:b('y baskets × 3 points = 3y points.','y canastas × 3 puntos = 3y puntos.')},
   {label:b('Write the value clue','Escribe la pista de valor'),pop:b('2x + 3y = 52. Price × how many, added up.','2x + 3y = 52. Precio × cuántos, sumado.')}]},
  {kind:'spot'},{kind:'hoop'},
  {kind:'concept',step:3,title:b('Solve it: the Swap','Resuélvelo: el intercambio'),help:b('Pretend every basket was the cheaper kind, then trade up.','Imagina que todas las canastas son del tipo más barato y luego cámbialas.'),Scene:SwapScene,buttons:[
   {label:b('Make all 23 two-pointers','Haz las 23 dobles'),pop:b('23 × 2 = 46 points. We need 52, so we are 6 short.','23 × 2 = 46 puntos. Necesitamos 52, así que faltan 6.')},
   {label:b('Swap one for a 3','Cambia una por un triple'),pop:b('One swap: 47 points. Every swap adds 3 − 2 = 1 point.','Un intercambio: 47 puntos. Cada intercambio suma 3 − 2 = 1 punto.')},
   {label:b('Swap until we hit 52','Cambia hasta llegar a 52'),pop:b('6 short ÷ 1 per swap = 6 swaps: 6 threes and 23 − 6 = 17 twos.','Faltan 6 ÷ 1 por intercambio = 6 intercambios: 6 triples y 23 − 6 = 17 dobles.')}]},
  {kind:'concept',step:3,wide:true,title:b('Solve it: where the clues cross','Resuélvelo: donde se cruzan las pistas'),help:b('Each clue is a line of every possible answer. Only one point is on both lines.','Cada pista es una recta con todas las respuestas posibles. Solo un punto está en las dos.'),Scene:CrossScene,buttons:[
   {label:b('Plot clue 1','Grafica la pista 1'),pop:b('Every way to make 23 baskets: (23, 0), (22, 1), (21, 2) …','Todas las maneras de hacer 23 canastas: (23, 0), (22, 1), (21, 2) …')},
   {label:b('Plot clue 2','Grafica la pista 2'),pop:b('Every way to score 52: (26, 0), (23, 2), (20, 4) …','Todas las maneras de anotar 52: (26, 0), (23, 2), (20, 4) …')},
   {label:b('Find the crossing','Busca el cruce'),pop:b('They cross at (17, 6). On the ACT, Desmos can find this point for you.','Se cruzan en (17, 6). En el ACT, Desmos puede encontrar este punto por ti.')}]},
  {kind:'concept',step:3,title:b('Solve it: Stack and Subtract','Resuélvelo: apila y resta'),help:b('A school sold 150 tickets: students $5, adults $8, $990 in all. Knock out one letter.','Una escuela vendió 150 boletos: estudiantes $5, adultos $8, $990 en total. Elimina una letra.'),Scene:StackScene,buttons:[
   {label:b('Stack the clues','Apila las pistas'),pop:b('Value clue on top, count clue underneath: 5s + 8a = 990 and s + a = 150.','La pista de valor arriba y la de conteo abajo: 5s + 8a = 990 y s + a = 150.')},
   {label:b('Multiply the count clue by 5','Multiplica la pista de conteo por 5'),pop:b('Now both have 5s: 5s + 5a = 750.','Ahora las dos tienen 5s: 5s + 5a = 750.')},
   {label:b('Subtract to knock out s','Resta para eliminar s'),pop:b('5s − 5s = 0. 3a = 240, so a = 80 adults and s = 70 students.','5s − 5s = 0. 3a = 240, así que a = 80 adultos y s = 70 estudiantes.')}]},
  {kind:'beat'},{kind:'skill'},{kind:'final'}],
 spotTitle:C.spotTitle,spotHelp:C.spotHelp,spot:spotDrill,beatParts:beatKinds.length,beat:beatDrill,skillSet:day2SkillSet,codeWidget:day2CodeWidget})

const config:DayConfig={slug:'beta/act-training-2',day:2,title:day2Title,eyebrow:day2Eyebrow,skill:day2Skill,catchphrase:'Two unknowns. Two clues. One answer.',types:day2Types,info:day2Info,warmup:day2Warmup,question:day2Question,minutes:20,
 Lesson:playbook.Lesson,freshLesson:playbook.freshLesson,lessonDetails:playbook.lessonDetails,startLabel:'Start the Playbook',welcomeNote:'Scout tonight’s defense, learn three ways to crack two clues, beat the defense, pass Skill Practice, then practice on a screen that looks like the real ACT.'}
export default function Day2(){return <Training config={config}/>}
