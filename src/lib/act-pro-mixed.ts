// ACT Pro Lab · Module 6: Mixed Review (teacher plan, December 29, 2026). One timed test drawn from the five category modules
// plus Integrating Essential Skills, in ACT's own shares (act.org: N&Q 10–12%, Algebra, Functions and Geometry 17–20% each,
// Statistics 12–15%, Essential Skills 20%). This file picks the questions and scores them; act-pro-mixed/MixedLab.tsx is the screen.
import {esRows} from './generated-spanish.ts'
import {makeRandom,type RoundQuestion} from './preact-rounds.ts'
import {proNumberDesmos,proNumberQuestion,proNumberSkills} from './act-pro-number.ts'
import {proAlgebraDesmos,proAlgebraQuestion,proAlgebraSkills} from './act-pro-algebra.ts'
import {proFunctionsDesmos,proFunctionsQuestion,proFunctionsSkills} from './act-pro-functions.ts'
import {proGeometryDesmos,proGeometryQuestion,proGeometrySkills} from './act-pro-geometry.ts'
import {proStatsDesmos,proStatsQuestion,proStatsSkills} from './act-pro-stats.ts'
import {proEssentialsDesmos,proEssentialsQuestion,proEssentialsSkills} from './act-pro-essentials.ts'

export const proMixedTitle='ACT Pro Lab · Mixed Review'
export const proMixedEyebrow='ACT PRO · MODULE 6 OF 6'
export const proMixedSkill='Take a timed ACT math test that mixes every category.'
export const proMixedInfo=[
 {label:'Skills',value:'All five ACT categories plus Essential Skills (percents, rates, ratios, area and averages), mixed in the same shares as the real ACT.'},
 {label:'Scoring',value:'One point for each correct answer. A blank counts as a miss, so answer every question. No hints and no right or wrong until the end. This is a practice score, not an ACT scale score.'},
 {label:'Special Features',value:'45 questions in 50 minutes or 25 questions in 28 minutes, countdown clock, bookmarks, answer eliminator, scratch paper, real Desmos, score by category, every question explained, Hoop Shot time and seven-day local resume.'},
] as const

type Q=RoundQuestion<unknown>
type Tip={before:string;type:string[];after:string}|null
export type MixedCategory={key:string;name:string;skills:readonly string[];affirm:string;href?:string;question:(topic:number,version:number,seed:number)=>Q;tip:(q:Q)=>Tip;graph?:boolean}
// Each module's own question type is narrower than Q; only its own questions ever reach its tip().
const cat=(c:Omit<MixedCategory,'question'|'tip'>,question:unknown,tip:unknown):MixedCategory=>({...c,question:question as MixedCategory['question'],tip:tip as MixedCategory['tip']})
export const mixedCategories:readonly MixedCategory[]=[
 cat({key:'act-pro-number',name:'Number & Quantity',skills:proNumberSkills,affirm:'I can solve Number & Quantity questions.',href:'/apps/beta/act-pro-number'},proNumberQuestion,proNumberDesmos),
 cat({key:'act-pro-algebra',name:'Algebra',skills:proAlgebraSkills,affirm:'I can solve Algebra questions.',href:'/apps/beta/act-pro-algebra'},proAlgebraQuestion,proAlgebraDesmos),
 cat({key:'act-pro-functions',name:'Functions',skills:proFunctionsSkills,affirm:'I can solve Functions questions.',href:'/apps/beta/act-pro-functions',graph:true},proFunctionsQuestion,proFunctionsDesmos),
 cat({key:'act-pro-geometry',name:'Geometry',skills:proGeometrySkills,affirm:'I can solve Geometry questions.',href:'/apps/beta/act-pro-geometry'},proGeometryQuestion,proGeometryDesmos),
 cat({key:'act-pro-stats',name:'Statistics & Probability',skills:proStatsSkills,affirm:'I can solve Statistics & Probability questions.',href:'/apps/beta/act-pro-stats'},proStatsQuestion,proStatsDesmos),
 cat({key:'act-pro-essentials',name:'Essential Skills',skills:proEssentialsSkills,affirm:'I can solve Essential Skills questions.'},proEssentialsQuestion,proEssentialsDesmos),
]
/** counts follow mixedCategories. Both sizes give about 67 seconds per question, the real ACT's pace. */
export const mixedForms={full:{minutes:50,counts:[5,9,8,8,6,9],name:'Full test'},class:{minutes:28,counts:[3,5,5,4,3,5],name:'Class period'}} as const
export type MixedForm=keyof typeof mixedForms
export const formSize=(f:MixedForm)=>mixedForms[f].counts.reduce((a,b)=>a+b,0)

export type MixedItem={cat:number;topic:number;version:number;seed:number}
/** The test's questions in order. Within a category the five skills take turns, and neighbors come from different categories. */
export function mixedItems(form:MixedForm,seed:number):MixedItem[]{
 const r=makeRandom(0,0,seed,101),items=mixedForms[form].counts.flatMap((n,c)=>{const order=r.shuffle([0,1,2,3,4]),seeds=order.map(()=>r.between(1,900000));return Array.from({length:n},(_,j)=>({cat:c,topic:order[j%5],version:Math.floor(j/5),seed:seeds[j%5]}))})
 let left=r.shuffle(items);const out:MixedItem[]=[]
 while(left.length){
  // Take from whichever category has the most left when it must go now; otherwise the next one that is not a repeat.
  const last=out.at(-1)?.cat,count=(c:number)=>left.filter(x=>x.cat===c).length,must=left.find(x=>x.cat!==last&&count(x.cat)>left.length/2),pick=must??left.find(x=>x.cat!==last)??left[0]
  out.push(pick);left=left.filter(x=>x!==pick)
 }
 return out
}
export const mixedQuestion=(i:MixedItem):Q=>{const c=mixedCategories[i.cat],q=c.question(i.topic,i.version,i.seed);return {...q,id:`${c.key}-${q.id}`}}
let last:{key:string;items:MixedItem[];questions:Q[]}|null=null
/** The whole test for a size and seed (the latest one is remembered, because the screen asks on every change). */
export function mixedTest(form:MixedForm,seed:number){const key=`${form}${seed}`;if(last?.key!==key){const items=mixedItems(form,seed);last={key,items,questions:items.map(mixedQuestion)}}return last}
/** Another question of the same kind, for "Try one like this" after the test. n = 1, 2, 3… */
export function similarItem(i:MixedItem,n:number):MixedItem{
 const plain=(q:Q)=>q.variant.replace(/-(up|down|most|least)$/,''),text=(q:Q)=>JSON.stringify([q.prompt,q.givens,q.figure,[...q.choices].sort()]),first=mixedQuestion(i),seen=new Set([text(first)])
 for(let v=i.version+1;v<i.version+500;v++){const next={...i,version:v},q=mixedQuestion(next);if(plain(q)!==plain(first)||seen.has(text(q)))continue;seen.add(text(q));if(seen.size>n)return next}
 return {...i,version:i.version+n}
}
export type MixedScore={correct:number;blank:number;byCat:{cat:number;correct:number;of:number}[];next:number}
/** next = the category to practice first: lowest share correct, then the one with more questions on the test; -1 when nothing was missed. */
export function scoreMixed(items:readonly MixedItem[],questions:readonly Q[],answers:readonly number[]):MixedScore{
 const byCat=mixedCategories.map((_,cat)=>({cat,correct:0,of:0}));let correct=0,blank=0
 items.forEach((x,i)=>{const a=answers[i]??-1;byCat[x.cat].of++;if(a<0)blank++;else if(a===questions[i].answer){correct++;byCat[x.cat].correct++}})
 const missed=byCat.filter(c=>c.correct<c.of).sort((a,b)=>a.correct/a.of-b.correct/b.of||b.of-a.of)
 return {correct,blank,byCat,next:missed[0]?.cat??-1}
}
/** A category earns its gold star at this share correct. */
export const mixedStarShare=.8
/** Hoop Shot time after the test: 1 second for each correct answer, at least 10 so everyone gets to shoot. */
export const mixedShotSeconds=(correct:number)=>Math.max(10,correct)
/** Milliseconds left as 49:58. */
export const mixedClock=(ms:number)=>{const s=Math.max(0,Math.ceil(ms/1000));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}
// Test and results words (skills and category names shared with the modules already have their Spanish).
esRows(`Take a timed ACT math test that mixes every category.	Haz un examen de matemáticas ACT con tiempo que mezcla todas las categorías.
All five ACT categories plus Essential Skills (percents, rates, ratios, area and averages), mixed in the same shares as the real ACT.	Las cinco categorías del ACT más Habilidades esenciales (porcentajes, tasas, razones, área y promedios), mezcladas en las mismas proporciones que el ACT real.
One point for each correct answer. A blank counts as a miss, so answer every question. No hints and no right or wrong until the end. This is a practice score, not an ACT scale score.	Un punto por cada respuesta correcta. Una pregunta en blanco cuenta como error, así que contesta todas. Sin pistas y sin decir si está bien o mal hasta el final. Este es un puntaje de práctica, no un puntaje de la escala del ACT.
45 questions in 50 minutes or 25 questions in 28 minutes, countdown clock, bookmarks, answer eliminator, scratch paper, real Desmos, score by category, every question explained, Hoop Shot time and seven-day local resume.	45 preguntas en 50 minutos o 25 preguntas en 28 minutos, reloj en cuenta regresiva, marcadores, eliminador de respuestas, papel de borrador, Desmos real, puntaje por categoría, cada pregunta explicada, tiempo de Hoop Shot y reanudación local por siete días.
ACT Pro Lab · Mixed Review	ACT Pro Lab · Repaso mixto
ACT PRO · MODULE 6 OF 6	ACT PRO · MÓDULO 6 DE 6
Essential Skills	Habilidades esenciales
Number & Quantity	Número y cantidad
Algebra	Álgebra
Functions	Funciones
Geometry	Geometría
Statistics & Probability	Estadística y probabilidad
Game day.	Día de juego.
Practice this	Practicar
Math score = correct answers on this test, at least 10.	Puntaje de matemáticas = respuestas correctas en este examen, al menos 10.
Extra shot	Tiro extra
correct answers	respuestas correctas
MATHEMATICS	MATEMÁTICAS
I can solve Number & Quantity questions.	Puedo resolver preguntas de Número y cantidad.
I can solve Algebra questions.	Puedo resolver preguntas de Álgebra.
I can solve Functions questions.	Puedo resolver preguntas de Funciones.
I can solve Geometry questions.	Puedo resolver preguntas de Geometría.
I can solve Statistics & Probability questions.	Puedo resolver preguntas de Estadística y probabilidad.
I can solve Essential Skills questions.	Puedo resolver preguntas de Habilidades esenciales.
Answer every question. A guess can score, a blank can’t.	Contesta todas las preguntas. Una adivinanza puede dar puntos; una en blanco, no.
80% in a category = gold star	80 % en una categoría = estrella dorada
Each correct answer = 1 second of Hoop Shot	Cada respuesta correcta = 1 segundo de Hoop Shot
No hints and no right or wrong until the end. Then every question is explained.	Sin pistas y sin decir si está bien o mal hasta el final. Después se explica cada pregunta.
Pick your test	Elige tu examen
Full test	Examen completo
Class period	Una clase
Start the test	Empezar el examen
Back to my results	Volver a mis resultados
Finish test	Terminar el examen
Try one like this	Prueba una parecida
Try another	Prueba otra
Back to my test question	Volver a mi pregunta del examen
Left blank	En blanco
Blank	En blanco
Answered	Contestadas
Shot blocked	Tiro bloqueado
Time’s up! Here is your score.	¡Se acabó el tiempo! Este es tu puntaje.
Your score	Tu puntaje
Time used	Tiempo usado
Time left	Tiempo restante
Go practice	Ir a practicar
Perfect game!	¡Juego perfecto!
Your categories	Tus categorías
Tap a question to see how to solve it	Toca una pregunta para ver cómo se resuelve
Hoop Shot points	Puntos de Hoop Shot
Get my record sheet	Obtener mi hoja de registro
Take a new test	Hacer un examen nuevo
Start a new test? This one will be erased from this iPad.	¿Empezar un examen nuevo? Este se borrará de este iPad.
Review your questions	Revisa tus preguntas
Finish the test?	¿Terminar el examen?
still blank	todavía en blanco
Guess! A wrong answer never takes points away.	¡Adivina! Una respuesta incorrecta nunca quita puntos.
Every question is answered.	Todas las preguntas están contestadas.
You can’t change answers after you finish.	No puedes cambiar respuestas después de terminar.
Go to the first blank	Ir a la primera en blanco
Finish and see my score	Terminar y ver mi puntaje
Full test: 45 questions, 50 minutes	Examen completo: 45 preguntas, 50 minutos
Class period: 25 questions, 28 minutes	Una clase: 25 preguntas, 28 minutos
Nothing but net!	¡Canasta limpia!`)
