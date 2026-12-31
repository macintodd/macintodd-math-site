'use client'
import Training,{type DayConfig} from '../act-training/Training'
import {makePlaybook} from '../act-training/Playbook'
import {day8Eyebrow,day8Info,day8Question,day8Skill,day8Title,day8Types,day8Warmup} from '@/lib/act-training-day8'
import {beatDrill,beatKinds,day8CodeWidget,day8Copy as C,day8SkillSet,day8Steps,scoutSetup,spotDrill} from '@/lib/act-training-day8-lesson'
import {bilingual as b} from '@/lib/act-training-spanish'
import {AreaScene,CircleEqScene,DistanceScene,LanesScene,MidpointScene,ScoutGrid} from './Scenes'

const playbook=makePlaybook({day:8,title:C.title,defense:C.defense,steps:day8Steps,
 scout:{setup:scoutSetup,question:C.scoutQ,wants:C.wants,trap:C.trap,Visual:ScoutGrid},
 slides:[{kind:'scout'},
  {kind:'concept',step:1,wide:true,title:b('Across, up, straight','De lado, arriba, en línea recta'),help:b('The distance formula is just a² + b² = c² drawn on the court map.','La fórmula de distancia es solo a² + b² = c² dibujado en el mapa de la cancha.'),Scene:DistanceScene,replay:[0,1,2],buttons:[
   {label:b('Run across','Corre de lado'),pop:b('x goes from 0 to 9: the player is 9 feet across. That is one leg.','x va de 0 a 9: el jugador está 9 pies de lado. Ese es un cateto.')},
   {label:b('Run up','Corre hacia arriba'),pop:b('y goes from 0 to 12: 12 feet up. That is the other leg, and the corner is a right angle.','y va de 0 a 12: 12 pies hacia arriba. Ese es el otro cateto, y la esquina es un ángulo recto.')},
   {label:b('Cut straight','Corta en línea recta'),pop:b('√(9² + 12²) = √225 = 15 feet. Same as Day 7: across and up are the legs.','√(9² + 12²) = √225 = 15 pies. Igual que el día 7: de lado y arriba son los catetos.')}]},
  {kind:'concept',step:1,wide:true,title:b('The pass target','El destino del pase'),help:b('Halfway between two teammates is the midpoint: average the x’s, average the y’s.','La mitad entre dos compañeros es el punto medio: promedia las x, promedia las y.'),Scene:MidpointScene,buttons:[
   {label:b('Average the x’s','Promedia las x'),pop:b('(−4 + 8) ÷ 2 = 2. Watch the signs.','(−4 + 8) ÷ 2 = 2. Cuidado con los signos.')},
   {label:b('Average the y’s','Promedia las y'),pop:b('(6 + 2) ÷ 2 = 4.','(6 + 2) ÷ 2 = 4.')},
   {label:b('Pass target','Destino del pase'),pop:b('The midpoint is (2, 4). For an ENDPOINT question, take the same step again past the midpoint.','El punto medio es (2, 4). Si piden un EXTREMO, da el mismo paso otra vez después del punto medio.')}]},
  {kind:'concept',step:2,wide:true,title:b('Passing lanes','Líneas de pase'),help:b('Parallel lanes never meet. Perpendicular lanes cross at a right angle.','Las líneas paralelas nunca se juntan. Las perpendiculares se cruzan en ángulo recto.'),Scene:LanesScene,buttons:[
   {label:b('Parallel lane','Línea paralela'),pop:b('Same slope, 2/3, just shifted. Parallel = same slope, different intercept.','La misma pendiente, 2/3, solo desplazada. Paralela = misma pendiente, otro intercepto.')},
   {label:b('Perpendicular cut','Corte perpendicular'),pop:b('Flip 2/3 to 3/2 and change the sign: −3/2.','Voltea 2/3 a 3/2 y cambia el signo: −3/2.')},
   {label:b('Check: multiply','Comprueba: multiplica'),pop:b('Perpendicular slopes multiply to −1: 2/3 × (−3/2) = −1.','Las pendientes perpendiculares multiplicadas dan −1: 2/3 × (−3/2) = −1.')}]},
  {kind:'spot'},{kind:'hoop'},
  {kind:'concept',step:3,wide:true,title:b('Decode the circle','Descifra el círculo'),help:b('A circle equation tells you the center and the radius, if you read it right.','La ecuación de un círculo te dice el centro y el radio, si la lees bien.'),Scene:CircleEqScene,buttons:[
   {label:b('Center: flip the signs','Centro: voltea los signos'),pop:b('x − 2 means h = 2. y + 1 means k = −1. Center (2, −1).','x − 2 significa h = 2. y + 1 significa k = −1. Centro (2, −1).')},
   {label:b('Radius: square root','Radio: raíz cuadrada'),pop:b('The 9 is r², so the radius is √9 = 3, not 9.','El 9 es r², así que el radio es √9 = 3, no 9.')},
   {label:b('Is (5, −1) on it?','¿Está (5, −1) en él?'),pop:b('Plug in: (5 − 2)² + (−1 + 1)² = 9 + 0 = 9. Yes, it is exactly 3 from the center.','Sustituye: (5 − 2)² + (−1 + 1)² = 9 + 0 = 9. Sí, está exactamente a 3 del centro.')}]},
  {kind:'concept',step:1,wide:true,title:b('Area on the grid','Área en la cuadrícula'),help:b('Count along grid lines. Look for a flat base and a straight-up height.','Cuenta por las líneas de la cuadrícula. Busca una base horizontal y una altura vertical.'),Scene:AreaScene,buttons:[
   {label:b('Base along the grid','Base por la cuadrícula'),pop:b('(0, 0) to (8, 0) is flat: base 8.','De (0, 0) a (8, 0) es horizontal: base 8.')},
   {label:b('Height straight up','Altura recto hacia arriba'),pop:b('The top point (2, 6) is 6 above the base. The height is straight up, not along the slanted side.','El punto de arriba (2, 6) está 6 sobre la base. La altura es recta hacia arriba, no por el lado inclinado.')},
   {label:b('Area','Área'),pop:b('½ × base × height = ½ × 8 × 6 = 24 square units.','½ × base × altura = ½ × 8 × 6 = 24 unidades cuadradas.')}]},
  {kind:'beat'},{kind:'skill'},{kind:'final'}],
 spotTitle:C.spotTitle,spotHelp:C.spotHelp,spot:spotDrill,beatParts:beatKinds.length,beat:beatDrill,skillSet:day8SkillSet,codeWidget:day8CodeWidget})

const config:DayConfig={slug:'beta/act-training-8',day:8,title:day8Title,eyebrow:day8Eyebrow,skill:day8Skill,catchphrase:'Across, up, straight.',types:day8Types,info:day8Info,warmup:day8Warmup,question:day8Question,minutes:20,
 Lesson:playbook.Lesson,freshLesson:playbook.freshLesson,lessonDetails:playbook.lessonDetails,startLabel:'Start the Playbook',welcomeNote:'Scout tonight’s defense, map the court, beat the defense, pass Skill Practice, then practice on a screen that looks like the real ACT.'}
export default function Day8(){return <Training config={config}/>}
