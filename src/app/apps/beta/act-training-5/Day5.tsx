'use client'
import Training,{type DayConfig} from '../act-training/Training'
import {makePlaybook} from '../act-training/Playbook'
import {day5Eyebrow,day5Info,day5Question,day5Skill,day5Title,day5Types,day5Warmup} from '@/lib/act-training-day5'
import {beatDrill,beatKinds,day5CodeWidget,day5Copy as C,day5SkillSet,day5Steps,scoutSetup,spotDrill} from '@/lib/act-training-day5-lesson'
import {bilingual as b} from '@/lib/act-training-spanish'
import {ArcScene,ModelScene,PercentScene,RaceScene,ScoutClip,TellsScene} from './Scenes'

const playbook=makePlaybook({day:5,title:C.title,defense:C.defense,steps:day5Steps,
 scout:{setup:scoutSetup,question:C.scoutQ,wants:C.wants,trap:C.trap,Visual:ScoutClip},
 slides:[{kind:'scout'},
  {kind:'concept',step:0,wide:true,title:b('The views race','La carrera de vistas'),help:b('Two dunk clips. One ADDS views, one MULTIPLIES. Who wins?','Dos videos de clavadas. Uno SUMA vistas, el otro MULTIPLICA. ¿Quién gana?'),Scene:RaceScene,replay:[0,1,2],buttons:[
   {label:b('Video A: +500 a day','Video A: +500 por día'),pop:b('Starts at 1,000 and adds the same 500 every day. Same jump every day: linear.','Empieza en 1,000 y suma los mismos 500 cada día. El mismo salto cada día: lineal.')},
   {label:b('Video B: ×2 a day','Video B: ×2 por día'),pop:b('Starts at only 50, but doubles: 50, 100, 200, 400… Multiply every day: exponential.','Empieza con solo 50, pero se duplica: 50, 100, 200, 400… Multiplica cada día: exponencial.')},
   {label:b('Race to day 8','Carrera hasta el día 8'),pop:b('Day 7: A has 4,500 and B has 6,400. Multiplying always passes adding in the end.','Día 7: A tiene 4,500 y B tiene 6,400. Multiplicar siempre termina pasando a sumar.')}]},
  {kind:'concept',step:1,wide:true,title:b('Percent means multiply','Porcentaje significa multiplicar'),help:b('Growing or losing a PERCENT each year is exponential. Find the multiplier.','Crecer o perder un PORCENTAJE cada año es exponencial. Encuentra el multiplicador.'),Scene:PercentScene,buttons:[
   {label:b('Grow 10%','Crecer 10%'),pop:b('Keep 100% and add 10%: 110% = ×1.10 every year. $1,000 → $1,100 → $1,210…','Mantén el 100% y suma el 10%: 110% = ×1.10 cada año. $1,000 → $1,100 → $1,210…')},
   {label:b('Lose 20%','Perder 20%'),pop:b('Lose 20% and 80% is left: ×0.80 every year. Not ×0.20, that is what you lose.','Pierdes 20% y queda el 80%: ×0.80 cada año. No ×0.20, eso es lo que pierdes.')},
   {label:b('Spot the factor','Encuentra el factor'),pop:b('Grow r%: multiply by 1 + r. Lose r%: multiply by 1 − r.','Crecer r%: multiplica por 1 + r. Perder r%: multiplica por 1 − r.')}]},
  {kind:'concept',step:2,wide:true,title:b('The shot arc','El arco del tiro'),help:b('A shot goes up and comes down. That shape is quadratic. Here is how to spot it in numbers.','Un tiro sube y baja. Esa forma es cuadrática. Así se reconoce en los números.'),Scene:ArcScene,replay:[0],buttons:[
   {label:b('Shoot','Tira'),pop:b('Heights: 6, 13, 18, 21, 22, then back down. Up and down: not linear, not exponential.','Alturas: 6, 13, 18, 21, 22 y luego baja. Sube y baja: no es lineal ni exponencial.')},
   {label:b('Find the differences','Encuentra las diferencias'),pop:b('+7, +5, +3, +1, −1, −3… The jumps are not the same, so it is not linear.','+7, +5, +3, +1, −1, −3… Los saltos no son iguales, así que no es lineal.')},
   {label:b('Differences of differences','Diferencias de las diferencias'),pop:b('Each jump shrinks by 2. The SECOND differences are the same: quadratic. The peak is 22 feet.','Cada salto baja 2. Las SEGUNDAS diferencias son iguales: cuadrático. El punto más alto es 22 pies.')}]},
  {kind:'spot'},{kind:'hoop'},
  {kind:'concept',step:3,title:b('Read the model','Lee el modelo'),help:b('Every number in a model has a job. Know the job before you plug in.','Cada número de un modelo tiene un trabajo. Conoce el trabajo antes de sustituir.'),Scene:ModelScene,buttons:[
   {label:b('What is 50?','¿Qué es 50?'),pop:b('The start: 50 views on day 0, before any doubling.','El inicio: 50 vistas el día 0, antes de duplicarse.')},
   {label:b('What is 2?','¿Qué es 2?'),pop:b('The factor: the views are multiplied by 2 each day.','El factor: las vistas se multiplican por 2 cada día.')},
   {label:b('Find day 6','Encuentra el día 6'),pop:b('Double six times: 50 × 2 × 2 × 2 × 2 × 2 × 2 = 3,200 views.','Duplica seis veces: 50 × 2 × 2 × 2 × 2 × 2 × 2 = 3,200 vistas.')}]},
  {kind:'concept',step:3,title:b('Three tells','Tres pistas'),help:b('The ACT shows a model as a table, a story or an equation. Each one has a tell.','El ACT muestra un modelo como tabla, historia o ecuación. Cada uno tiene una pista.'),Scene:TellsScene,buttons:[
   {label:b('From a table','De una tabla'),pop:b('Divide neighbors: 6 ÷ 3 = 2, 12 ÷ 6 = 2. Same ratio: exponential.','Divide vecinos: 6 ÷ 3 = 2, 12 ÷ 6 = 2. La misma razón: exponencial.')},
   {label:b('From a story','De una historia'),pop:b('A percent per year is a multiplier: exponential with factor 0.85.','Un porcentaje por año es un multiplicador: exponencial con factor 0.85.')},
   {label:b('From an equation','De una ecuación'),pop:b('x² means quadratic. x in the exponent means exponential. Plain x means linear.','x² significa cuadrático. x en el exponente significa exponencial. x sola significa lineal.')}]},
  {kind:'beat'},{kind:'skill'},{kind:'final'}],
 spotTitle:C.spotTitle,spotHelp:C.spotHelp,spot:spotDrill,beatParts:beatKinds.length,beat:beatDrill,skillSet:day5SkillSet,codeWidget:day5CodeWidget})

const config:DayConfig={slug:'beta/act-training-5',day:5,title:day5Title,eyebrow:day5Eyebrow,skill:day5Skill,catchphrase:'Add it. Multiply it. Arc it.',types:day5Types,info:day5Info,warmup:day5Warmup,question:day5Question,minutes:20,
 Lesson:playbook.Lesson,freshLesson:playbook.freshLesson,lessonDetails:playbook.lessonDetails,startLabel:'Start the Playbook',welcomeNote:'Scout tonight’s defense, race two highlight videos, beat the defense, pass Skill Practice, then practice on a screen that looks like the real ACT.'}
export default function Day5(){return <Training config={config}/>}
