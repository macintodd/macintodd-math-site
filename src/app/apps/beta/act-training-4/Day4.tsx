'use client'
import Training,{type DayConfig} from '../act-training/Training'
import {makePlaybook} from '../act-training/Playbook'
import {day4Eyebrow,day4Info,day4Question,day4Skill,day4Title,day4Types,day4Warmup} from '@/lib/act-training-day4'
import {beatDrill,beatKinds,day4CodeWidget,day4Copy as C,day4SkillSet,day4Steps,scoutSetup,spotDrill} from '@/lib/act-training-day4-lesson'
import {bilingual as b} from '@/lib/act-training-spanish'
import {BuyScene,ConvertScene,CoolerScene,PitcherScene,ProportionScene,ScoutCooler} from './Scenes'

const playbook=makePlaybook({day:4,title:C.title,defense:C.defense,steps:day4Steps,
 scout:{setup:scoutSetup,question:C.scoutQ,wants:C.wants,trap:C.trap,Visual:ScoutCooler},
 slides:[{kind:'scout'},
  {kind:'concept',step:0,wide:true,title:b('Same ratio, same taste','La misma razón, el mismo sabor'),help:b('Mix three pitchers. The color shows the ratio: same color means same taste.','Mezcla tres jarras. El color muestra la razón: el mismo color significa el mismo sabor.'),Scene:PitcherScene,buttons:[
   {label:b('2 scoops : 3 cups','2 cucharadas : 3 tazas'),pop:b('The recipe. Scoops are named first, so scoops go first: 2 : 3.','La receta. Las cucharadas se nombran primero, así que van primero: 2 : 3.')},
   {label:b('4 scoops : 6 cups','4 cucharadas : 6 tazas'),pop:b('Both parts doubled. Same color, same taste: 4 : 6 is the same ratio as 2 : 3.','Las dos partes se duplicaron. El mismo color, el mismo sabor: 4 : 6 es la misma razón que 2 : 3.')},
   {label:b('4 scoops : 3 cups','4 cucharadas : 3 tazas'),pop:b('Only the scoops doubled. Way too strong. Change one part and you change the drink.','Solo se duplicaron las cucharadas. Demasiado fuerte. Si cambias una parte, cambias la bebida.')}]},
  {kind:'concept',step:1,wide:true,title:b('Per ONE: the better buy','Por UNO: la mejor compra'),help:b('The store sells bottles in two packs. Find the price of ONE bottle in each pack.','La tienda vende botellas en dos paquetes. Encuentra el precio de UNA botella en cada paquete.'),Scene:BuyScene,replay:[0,1],buttons:[
   {label:b('Pack A','Paquete A'),pop:b('$9 for 12 bottles: 9 ÷ 12 = $0.75 per bottle. Divide by what you want ONE of.','$9 por 12 botellas: 9 ÷ 12 = $0.75 por botella. Divide entre lo que quieres que sea UNO.')},
   {label:b('Pack B','Paquete B'),pop:b('$7 for 8 bottles: 7 ÷ 8 = $0.875 per bottle.','$7 por 8 botellas: 7 ÷ 8 = $0.875 por botella.')},
   {label:b('Which is the better buy?','¿Cuál es la mejor compra?'),pop:b('Pack A costs less per bottle, even though the pack costs more. Per ONE is fair.','El paquete A cuesta menos por botella, aunque el paquete cueste más. Por UNO es justo.')}]},
  {kind:'concept',step:2,wide:true,title:b('Fill the team cooler','Llena el enfriador del equipo'),help:b('Scale the recipe up. Multiply BOTH parts by the same number.','Agranda la receta. Multiplica LAS DOS partes por el mismo número.'),Scene:CoolerScene,buttons:[
   {label:b('Double it','Duplícala'),pop:b('×2: 4 scoops : 6 cups.','×2: 4 cucharadas : 6 tazas.')},
   {label:b('×5','×5'),pop:b('×5: 10 scoops : 15 cups. Still the same taste.','×5: 10 cucharadas : 15 tazas. Sigue el mismo sabor.')},
   {label:b('Fill the team cooler (×15)','Llena el enfriador (×15)'),pop:b('45 cups ÷ 3 = 15, so multiply the scoops by 15 too: 30 scoops.','45 tazas ÷ 3 = 15, así que multiplica las cucharadas por 15 también: 30 cucharadas.')}]},
  {kind:'spot'},{kind:'hoop'},
  {kind:'concept',step:2,title:b('The proportion way','Con una proporción'),help:b('Same answer, written as a proportion. The secret: labels match on both sides.','La misma respuesta, escrita como proporción. El secreto: las etiquetas coinciden en los dos lados.'),Scene:ProportionScene,buttons:[
   {label:b('Line up the labels','Alinea las etiquetas'),pop:b('Scoops on top, cups on the bottom, on BOTH sides. The crossed-out one mixes them up.','Cucharadas arriba, tazas abajo, en LOS DOS lados. La tachada las mezcla.')},
   {label:b('Cross multiply','Multiplica en cruz'),pop:b('3 times x equals 2 times 45, so 3x = 90.','3 por x es igual a 2 por 45, así que 3x = 90.')},
   {label:b('Solve','Resuelve'),pop:b('Divide by 3: x = 30 scoops. Matches the ratio table.','Divide entre 3: x = 30 cucharadas. Coincide con la tabla de razones.')}]},
  {kind:'concept',step:3,title:b('Gallons to cups','De galones a vasos'),help:b('The ACT loves unit changes. Multiply by fractions equal to 1 so the old unit cancels.','Al ACT le encantan los cambios de unidades. Multiplica por fracciones iguales a 1 para que la unidad vieja se cancele.'),Scene:ConvertScene,buttons:[
   {label:b('Gallons → ounces','Galones → onzas'),pop:b('128 ounces in 1 gallon. Gallons go on the bottom so they cancel: 640 ounces.','128 onzas en 1 galón. Los galones van abajo para cancelarse: 640 onzas.')},
   {label:b('Ounces → cups','Onzas → vasos'),pop:b('Each drink cup holds 12 ounces. Ounces on the bottom: 640 ÷ 12 ≈ 53.3.','Cada vaso tiene 12 onzas. Las onzas abajo: 640 ÷ 12 ≈ 53.3.')},
   {label:b('Answer the question','Responde la pregunta'),pop:b('“How many FULL cups?” You cannot pour a third of a cup for a player: 53.','“¿Cuántos vasos LLENOS?” No puedes servir un tercio de vaso: 53.')}]},
  {kind:'beat'},{kind:'skill'},{kind:'final'}],
 spotTitle:C.spotTitle,spotHelp:C.spotHelp,spot:spotDrill,beatParts:beatKinds.length,beat:beatDrill,skillSet:day4SkillSet,codeWidget:day4CodeWidget})

const config:DayConfig={slug:'beta/act-training-4',day:4,title:day4Title,eyebrow:day4Eyebrow,skill:day4Skill,catchphrase:'Same ratio. Same taste.',types:day4Types,info:day4Info,warmup:day4Warmup,question:day4Question,minutes:20,
 Lesson:playbook.Lesson,freshLesson:playbook.freshLesson,lessonDetails:playbook.lessonDetails,startLabel:'Start the Playbook',welcomeNote:'Scout tonight’s defense, mix the team drink, beat the defense, pass Skill Practice, then practice on a screen that looks like the real ACT.'}
export default function Day4(){return <Training config={config}/>}
