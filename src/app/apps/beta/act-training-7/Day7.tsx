'use client'
import Training,{type DayConfig} from '../act-training/Training'
import {makePlaybook} from '../act-training/Playbook'
import {day7Eyebrow,day7Info,day7Question,day7Skill,day7Title,day7Types,day7Warmup} from '@/lib/act-training-day7'
import {beatDrill,beatKinds,day7CodeWidget,day7Copy as C,day7SkillSet,day7Steps,scoutSetup,spotDrill} from '@/lib/act-training-day7-lesson'
import {bilingual as b} from '@/lib/act-training-spanish'
import {AngleScene,CircleScene,CoolerScene,ScoutBox,ShadowScene,SquaresScene} from './Scenes'

const playbook=makePlaybook({day:7,title:C.title,defense:C.defense,steps:day7Steps,
 scout:{setup:scoutSetup,question:C.scoutQ,wants:C.wants,trap:C.trap,Visual:ScoutBox},
 slides:[{kind:'scout'},
  {kind:'concept',step:1,wide:true,title:b('Angles snap to 180°','Los ángulos suman 180°'),help:b('Three angle rules cover most ACT angle questions.','Tres reglas de ángulos cubren la mayoría de las preguntas del ACT.'),Scene:AngleScene,buttons:[
   {label:b('Straight line','Recta'),pop:b('Angles side by side on a straight line add to 180°: 130 + 50.','Los ángulos juntos sobre una recta suman 180°: 130 + 50.')},
   {label:b('Triangle','Triángulo'),pop:b('The three angles of ANY triangle add to 180°. Missing one: 180 − 50 − 70 = 60.','Los tres ángulos de CUALQUIER triángulo suman 180°. El que falta: 180 − 50 − 70 = 60.')},
   {label:b('Vertical angles','Ángulos opuestos'),pop:b('When two lines cross, the angles across from each other are equal.','Cuando dos rectas se cruzan, los ángulos opuestos son iguales.')}]},
  {kind:'concept',step:2,wide:true,title:b('Squares on the sides','Cuadrados sobre los lados'),help:b('a² + b² = c² is really about squares. Build them on the drill box triangle.','a² + b² = c² en realidad trata de cuadrados. Constrúyelos sobre el triángulo de la caja.'),Scene:SquaresScene,buttons:[
   {label:b('Square the legs','Eleva los catetos al cuadrado'),pop:b('A 12 by 12 square has area 144. A 16 by 16 square has area 256.','Un cuadrado de 12 por 12 tiene área 144. Uno de 16 por 16 tiene área 256.')},
   {label:b('Add them','Súmalos'),pop:b('The two small squares exactly fill the big square on the long side: 144 + 256 = 400.','Los dos cuadrados pequeños llenan exactamente el cuadrado grande del lado largo: 144 + 256 = 400.')},
   {label:b('Take the square root','Saca la raíz cuadrada'),pop:b('The big square is 400, so its side is √400 = 20 ft. Not 28, not 400.','El cuadrado grande mide 400, así que su lado es √400 = 20 pies. No 28, no 400.')}]},
  {kind:'concept',step:3,wide:true,title:b('The center circle','El círculo central'),help:b('Every circle question starts with the radius.','Toda pregunta de círculos empieza con el radio.'),Scene:CircleScene,replay:[1],buttons:[
   {label:b('Radius and diameter','Radio y diámetro'),pop:b('Radius 6 ft: center to edge. Diameter 12 ft: all the way across. If they give the diameter, cut it in half.','Radio 6 pies: del centro al borde. Diámetro 12 pies: de lado a lado. Si te dan el diámetro, divídelo entre 2.')},
   {label:b('Around: circumference','Alrededor: circunferencia'),pop:b('Walk around the circle: 2πr = 2π(6) = 12π ≈ 37.7 ft of paint line.','Camina alrededor del círculo: 2πr = 2π(6) = 12π ≈ 37.7 pies de línea.')},
   {label:b('Inside: area','Adentro: área'),pop:b('Paint the inside: πr² = π(6)² = 36π ≈ 113 square feet.','Pinta el interior: πr² = π(6)² = 36π ≈ 113 pies cuadrados.')}]},
  {kind:'spot'},{kind:'hoop'},
  {kind:'concept',step:2,wide:true,title:b('Shadow ball','Juego de sombras'),help:b('Same sun, same angle: the player and the pole make similar triangles.','El mismo sol, el mismo ángulo: el jugador y el poste forman triángulos semejantes.'),Scene:ShadowScene,buttons:[
   {label:b('Two triangles','Dos triángulos'),pop:b('Height and shadow make a right triangle for the player and for the pole. Same shape, different size.','La altura y la sombra forman un triángulo rectángulo para el jugador y para el poste. La misma forma, distinto tamaño.')},
   {label:b('Set up the ratio','Plantea la razón'),pop:b('Height over shadow on both sides: 6/4 = x/10.','Altura sobre sombra en los dos lados: 6/4 = x/10.')},
   {label:b('Solve','Resuelve'),pop:b('Cross multiply: 4x = 60, so the pole is 15 ft tall.','Multiplica en cruz: 4x = 60, así que el poste mide 15 pies.')}]},
  {kind:'concept',step:3,wide:true,title:b('Fill the cooler','Llena el enfriador'),help:b('Volume = the area of the base × the height. Watch the layers stack up.','Volumen = área de la base × altura. Mira cómo se apilan las capas.'),Scene:CoolerScene,replay:[1],buttons:[
   {label:b('Base area','Área de la base'),pop:b('The bottom is a circle with radius 5: π(5)² = 25π square inches.','La base es un círculo de radio 5: π(5)² = 25π pulgadas cuadradas.')},
   {label:b('Stack the layers','Apila las capas'),pop:b('Each inch of height is another 25π layer. 12 inches tall: 12 layers.','Cada pulgada de altura es otra capa de 25π. 12 pulgadas de alto: 12 capas.')},
   {label:b('Volume','Volumen'),pop:b('25π × 12 = 300π ≈ 942 cubic inches. Box: length × width × height, same idea.','25π × 12 = 300π ≈ 942 pulgadas cúbicas. Caja: largo × ancho × altura, la misma idea.')}]},
  {kind:'beat'},{kind:'skill'},{kind:'final'}],
 spotTitle:C.spotTitle,spotHelp:C.spotHelp,spot:spotDrill,beatParts:beatKinds.length,beat:beatDrill,skillSet:day7SkillSet,codeWidget:day7CodeWidget})

const config:DayConfig={slug:'beta/act-training-7',day:7,title:day7Title,eyebrow:day7Eyebrow,skill:day7Skill,catchphrase:'Sketch it. Square it. Radius first.',types:day7Types,info:day7Info,warmup:day7Warmup,question:day7Question,minutes:20,
 Lesson:playbook.Lesson,freshLesson:playbook.freshLesson,lessonDetails:playbook.lessonDetails,startLabel:'Start the Playbook',welcomeNote:'Scout tonight’s defense, measure the court, beat the defense, pass Skill Practice, then practice on a screen that looks like the real ACT.'}
export default function Day7(){return <Training config={config}/>}
