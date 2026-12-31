'use client'
import Training,{type DayConfig} from '../act-training/Training'
import {makePlaybook} from '../act-training/Playbook'
import {day6Eyebrow,day6Info,day6Question,day6Skill,day6Title,day6Types,day6Warmup} from '@/lib/act-training-day6'
import {beatDrill,beatKinds,day6CodeWidget,day6Copy as C,day6SkillSet,day6Steps,scoutSetup,spotDrill} from '@/lib/act-training-day6-lesson'
import {bilingual as b} from '@/lib/act-training-spanish'
import {CrowdScene,LabelsScene,LevelScene,MedianScene,ScoutStats,ShotTableScene} from './Scenes'

const playbook=makePlaybook({day:6,title:C.title,defense:C.defense,steps:day6Steps,
 scout:{setup:scoutSetup,question:C.scoutQ,wants:C.wants,trap:C.trap,Visual:ScoutStats},
 slides:[{kind:'scout'},
  {kind:'concept',step:0,wide:true,title:b('Read the labels first','Lee primero las etiquetas'),help:b('Before any number, know what the graph is about and what one grid line is worth.','Antes de cualquier número, sabe de qué trata la gráfica y cuánto vale una línea de la cuadrícula.'),Scene:LabelsScene,buttons:[
   {label:b('Read the title','Lee el título'),pop:b('Points by game: each bar is one game, the height is her points.','Puntos por partido: cada barra es un partido y la altura son sus puntos.')},
   {label:b('Read the scale','Lee la escala'),pop:b('The lines go 0, 4, 8, 12… Each line is 4 points, not 1. This is where most misses happen.','Las líneas van 0, 4, 8, 12… Cada línea vale 4 puntos, no 1. Aquí ocurren la mayoría de los errores.')},
   {label:b('Read game 4','Lee el partido 4'),pop:b('Game 4 reaches the 20 line: 20 points. Read across to the axis, not the bar next to it.','El partido 4 llega a la línea de 20: 20 puntos. Lee hacia el eje, no la barra de al lado.')}]},
  {kind:'concept',step:1,wide:true,title:b('Level the stacks','Nivela las pilas'),help:b('The mean is what every game would be if the points were shared out evenly.','La media es lo que valdría cada partido si los puntos se repartieran por igual.'),Scene:LevelScene,replay:[1],buttons:[
   {label:b('Stack the points','Apila los puntos'),pop:b('12 + 15 + 9 + 20 + 14 = 70 points in 5 games.','12 + 15 + 9 + 20 + 14 = 70 puntos en 5 partidos.')},
   {label:b('Level them out','Nivélalos'),pop:b('Share 70 points across 5 games: 14 each. The mean is 14.','Reparte 70 puntos en 5 partidos: 14 cada uno. La media es 14.')},
   {label:b('Game 6 target','Meta del partido 6'),pop:b('Average 15 over 6 games means 15 × 6 = 90 total. She has 70, so game 6 needs 20.','Promediar 15 en 6 partidos significa 15 × 6 = 90 en total. Tiene 70, así que el partido 6 necesita 20.')}]},
  {kind:'concept',step:2,wide:true,title:b('Line up for the median','Haz fila para la mediana'),help:b('The median is the middle player in line. Watch what one huge game does.','La mediana es el jugador del medio en la fila. Mira lo que hace un partido enorme.'),Scene:MedianScene,buttons:[
   {label:b('Put them in order','Ponlos en orden'),pop:b('Smallest to largest: 9, 12, 14, 15, 20.','De menor a mayor: 9, 12, 14, 15, 20.')},
   {label:b('Find the middle','Encuentra el del medio'),pop:b('Five values: the 3rd one is the middle. Median 14 (the mean is 14 too).','Cinco valores: el 3.º es el del medio. Mediana 14 (la media también es 14).')},
   {label:b('Add a 40-point game','Agrega un partido de 40 puntos'),pop:b('Now six values: the median is (14 + 15) ÷ 2 = 14.5. The mean jumps to 18.3. Outliers pull the mean.','Ahora hay seis valores: la mediana es (14 + 15) ÷ 2 = 14.5. La media sube a 18.3. Los valores atípicos jalan la media.')}]},
  {kind:'spot'},{kind:'hoop'},
  {kind:'concept',step:3,title:b('The shot chart','La tabla de tiros'),help:b('Probability = part ÷ total. The words tell you WHICH total.','Probabilidad = parte ÷ total. Las palabras te dicen CUÁL total.'),Scene:ShotTableScene,buttons:[
   {label:b('Of all shots, made','De todos los tiros, anotados'),pop:b('All made ÷ all shots: 60 ÷ 125.','Todos los anotados ÷ todos los tiros: 60 ÷ 125.')},
   {label:b('Of the three-pointers','De los triples'),pop:b('Only the three-pointer row: 15 made out of 50 three-pointers.','Solo la fila de triples: 15 anotados de 50 triples.')},
   {label:b('Of the made shots','De los tiros anotados'),pop:b('Only the made column: 15 of the 60 made shots were threes. Same 15, different total.','Solo la columna de anotados: 15 de los 60 anotados fueron triples. El mismo 15, otro total.')}]},
  {kind:'concept',step:0,wide:true,title:b('Read the crowd graph','Lee la gráfica del público'),help:b('Line graphs show change. Read a point, find the steepest piece, find the average rate.','Las gráficas lineales muestran cambio. Lee un punto, encuentra el tramo más inclinado y la razón promedio.'),Scene:CrowdScene,buttons:[
   {label:b('Read game 4','Lee el partido 4'),pop:b('Game 4 sits between the 200 and 250 lines, closer to 250: 240 fans.','El partido 4 está entre las líneas de 200 y 250, más cerca de 250: 240 aficionados.')},
   {label:b('Biggest jump','Mayor salto'),pop:b('The steepest piece is game 3 to game 4: 170 to 240, up 70 fans.','El tramo más inclinado es del partido 3 al 4: de 170 a 240, sube 70 aficionados.')},
   {label:b('Average rate','Razón promedio'),pop:b('First to last: (260 − 150) ÷ 5 games = 22 more fans per game.','Del primero al último: (260 − 150) ÷ 5 partidos = 22 aficionados más por partido.')}]},
  {kind:'beat'},{kind:'skill'},{kind:'final'}],
 spotTitle:C.spotTitle,spotHelp:C.spotHelp,spot:spotDrill,beatParts:beatKinds.length,beat:beatDrill,skillSet:day6SkillSet,codeWidget:day6CodeWidget})

const config:DayConfig={slug:'beta/act-training-6',day:6,title:day6Title,eyebrow:day6Eyebrow,skill:day6Skill,catchphrase:'Averages hide a total.',types:day6Types,info:day6Info,warmup:day6Warmup,question:day6Question,minutes:20,
 Lesson:playbook.Lesson,freshLesson:playbook.freshLesson,lessonDetails:playbook.lessonDetails,startLabel:'Start the Playbook',welcomeNote:'Scout tonight’s defense, read a guard’s stat sheet, beat the defense, pass Skill Practice, then practice on a screen that looks like the real ACT.'}
export default function Day6(){return <Training config={config}/>}
