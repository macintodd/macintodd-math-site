'use client'
import Training,{type DayConfig} from '../act-training/Training'
import {makePlaybook} from '../act-training/Playbook'
import {day3Eyebrow,day3Info,day3Question,day3Skill,day3Title,day3Types,day3Warmup} from '@/lib/act-training-day3'
import {beatDrill,beatKinds,day3CodeWidget,day3Copy as C,day3SkillSet,day3Steps,scoutSetup,spotDrill} from '@/lib/act-training-day3-lesson'
import {bilingual as b} from '@/lib/act-training-spanish'
import {CompareScene,DisguiseScene,MeaningScene,ScoutPhone,StairScene,StartScene} from './Scenes'

const playbook=makePlaybook({day:3,title:C.title,defense:C.defense,steps:day3Steps,
 scout:{setup:scoutSetup,question:C.scoutQ,wants:C.wants,trap:C.trap,Visual:ScoutPhone},
 slides:[{kind:'scout'},
  {kind:'concept',step:0,wide:true,title:b('Where does it start?','¿Dónde empieza?'),help:b('Unplug the phone at different levels. Watch where the line starts on the graph.','Desconecta el teléfono a distintos niveles. Mira dónde empieza la recta en la gráfica.'),Scene:StartScene,buttons:[
   {label:b('Unplug at 100%','Desconectar al 100%'),pop:b('At h = 0 hours the battery is 100. The point (0, 100) sits on the y-axis.','En h = 0 horas la batería está en 100. El punto (0, 100) está en el eje y.')},
   {label:b('Unplug at 60%','Desconectar al 60%'),pop:b('Start at 60: the line would start lower, at (0, 60).','Empezar en 60: la recta empezaría más abajo, en (0, 60).')},
   {label:b('Unplug at 96%','Desconectar al 96%'),pop:b('Our phone: 96 at the start. In B = 96 − 8h, the number standing alone is the start.','Nuestro teléfono: 96 al principio. En B = 96 − 8h, el número que está solo es el inicio.')}]},
  {kind:'concept',step:1,wide:true,title:b('The staircase','La escalera'),help:b('Slope is how much the battery changes in ONE hour. Walk the stairs.','La pendiente es cuánto cambia la batería en UNA hora. Baja la escalera.'),Scene:StairScene,replay:[1],buttons:[
   {label:b('Run the clock 1 hour','Avanza el reloj 1 hora'),pop:b('Over 1 hour, down 8. Run 1, drop 8: slope −8.','En 1 hora, baja 8. Avanza 1, baja 8: pendiente −8.')},
   {label:b('Run 3 more hours','Avanza 3 horas más'),pop:b('Every step is the same size: 3 hours, down 24. Still −8 per hour.','Cada escalón es del mismo tamaño: 3 horas, baja 24. Sigue siendo −8 por hora.')},
   {label:b('Pick any two points','Elige dos puntos cualesquiera'),pop:b('(2, 80) and (7, 40): change in y ÷ change in x = −40 ÷ 5 = −8. Any two points give the same slope.','(2, 80) y (7, 40): cambio en y ÷ cambio en x = −40 ÷ 5 = −8. Dos puntos cualesquiera dan la misma pendiente.')}]},
  {kind:'concept',step:2,wide:true,title:b('Sign and size','Signo y tamaño'),help:b('Same phone, three different apps. Which line is steepest?','El mismo teléfono, tres aplicaciones distintas. ¿Qué recta es la más inclinada?'),Scene:CompareScene,replay:[0,1,2],buttons:[
   {label:b('Gaming','Videojuegos'),pop:b('−20 per hour: negative, so it goes down, and fast. Dead in 5 hours.','−20 por hora: negativa, así que baja, y rápido. Sin batería en 5 horas.')},
   {label:b('Texting','Mensajes'),pop:b('−5 per hour: still negative, but a small number, so the line is flat-ish.','−5 por hora: sigue siendo negativa, pero es un número pequeño, así que la recta es casi plana.')},
   {label:b('Charging','Cargando'),pop:b('+25 per hour: positive, so the line goes UP.','+25 por hora: positiva, así que la recta SUBE.')}]},
  {kind:'spot'},{kind:'hoop'},
  {kind:'concept',step:3,wide:true,title:b('Say what it means','Di lo que significa'),help:b('The ACT asks “what does this number mean?” Answer in a sentence with units.','El ACT pregunta “¿qué significa este número?” Responde con una oración con unidades.'),Scene:MeaningScene,buttons:[
   {label:b('What does 96 mean?','¿Qué significa 96?'),pop:b('The battery was at 96% when it was unplugged (h = 0).','La batería estaba al 96% cuando se desconectó (h = 0).')},
   {label:b('What does −8 mean?','¿Qué significa −8?'),pop:b('The battery LOSES 8 percent EACH hour. Not “after 8 hours.”','La batería PIERDE 8 por ciento CADA hora. No “después de 8 horas.”')},
   {label:b('When does it die?','¿Cuándo se apaga?'),pop:b('Set B = 0: 96 − 8h = 0, so h = 12. The phone dies after 12 hours (the x-intercept).','Haz B = 0: 96 − 8h = 0, así que h = 12. El teléfono se apaga después de 12 horas (el intercepto en x).')}]},
  {kind:'concept',step:1,title:b('Three disguises','Tres disfraces'),help:b('The ACT hides the slope in a table, in two points, or in ax + by = c. Same idea every time: change in y ÷ change in x.','El ACT esconde la pendiente en una tabla, en dos puntos o en ax + by = c. Siempre la misma idea: cambio en y ÷ cambio en x.'),Scene:DisguiseScene,buttons:[
   {label:b('From a table','De una tabla'),pop:b('y goes up 6 every time x goes up 2: 6 ÷ 2 = 3.','y sube 6 cada vez que x sube 2: 6 ÷ 2 = 3.')},
   {label:b('From two points','De dos puntos'),pop:b('Subtract in the same order, top and bottom: −8 ÷ 4 = −2.','Resta en el mismo orden arriba y abajo: −8 ÷ 4 = −2.')},
   {label:b('From ax + by = c','De ax + by = c'),pop:b('Solve for y first. The number stuck to x is the slope: −1.5. The y-intercept is 6.','Despeja y primero. El número pegado a x es la pendiente: −1.5. El intercepto en y es 6.')}]},
  {kind:'beat'},{kind:'skill'},{kind:'final'}],
 spotTitle:C.spotTitle,spotHelp:C.spotHelp,spot:spotDrill,beatParts:beatKinds.length,beat:beatDrill,skillSet:day3SkillSet,codeWidget:day3CodeWidget})

const config:DayConfig={slug:'beta/act-training-3',day:3,title:day3Title,eyebrow:day3Eyebrow,skill:day3Skill,catchphrase:'Start it. Step it. Say it.',types:day3Types,info:day3Info,warmup:day3Warmup,question:day3Question,minutes:20,
 Lesson:playbook.Lesson,freshLesson:playbook.freshLesson,lessonDetails:playbook.lessonDetails,startLabel:'Start the Playbook',welcomeNote:'Scout tonight’s defense, read the line with a draining phone battery, beat the defense, pass Skill Practice, then practice on a screen that looks like the real ACT.'}
export default function Day3(){return <Training config={config}/>}
