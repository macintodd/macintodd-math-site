// Shared by the ACT Pro modules: choices tied to a named mistake, number formatting, and the Spanish for the Pro screen.
import {esRows} from './generated-spanish.ts'
import {frac,gcd,numberOf,type RoundQuestion} from './preact-rounds.ts'

export type ProQuestion<F=never>=RoundQuestion<F>
export type Trap=[choice:string,why:string]
/** Four distinct choices, each wrong one with its trap. order 'numeric' sorts number choices the way the ACT does. */
export function finishTraps<F=never>(q:ProQuestion<F>,correct:string,traps:Trap[],rotate:number,numeric=false):ProQuestion<F>{
 const seen=new Set([correct]),used=traps.filter(([c])=>!seen.has(c)&&!!seen.add(c)).slice(0,3)
 if(used.length!==3)throw Error('Question needs four unique choices: '+q.id+' '+q.variant)
 const all:Trap[]=[[correct,''],...used]
 const list=numeric?[...all].sort((a,b)=>numberOf(a[0])-numberOf(b[0])):[...all.slice(rotate%4),...all.slice(0,rotate%4)]
 q.choices=list.map(x=>x[0]);q.traps=list.map(x=>x[1]);q.answer=q.choices.indexOf(correct);return q
}
export const distinct=(correct:string,traps:Trap[])=>new Set([correct,...traps.map(t=>t[0])]).size>=4
/** a/b in lowest terms as TeX (an integer when it divides). */
export const ratio=(a:number,b:number)=>{const g=gcd(a,b)*(b<0?-1:1),n=a/g,d=b/g;return d===1?String(n):`${n<0?'-':''}${frac(Math.abs(n),d)}`}
/** Parentheses around negatives inside worked steps. */
export const p=(n:number)=>n<0?`(${n})`:String(n)
/** 3x, x, -x */
export const co=(n:number,v='x')=>`${n===1?'':n===-1?'-':n}${v}`
/** A signed term: +3x, -x */
export const more=(n:number,v='x')=>`${n<0?'-':'+'}${co(Math.abs(n),v)}`
export const plus=(n:number)=>n<0?`-${-n}`:`+${n}`
export const lin=(a:number,b:number,v='x')=>co(a,v)+(b?plus(b):'')
export const quad=(a:number,b:number,c:number)=>`${co(a,'x^2')}${b?more(b):''}${c?plus(c):''}`
/** Two numbers in order: -5, 2 */
export const two=(a:number,b:number)=>a<b?`${a},\\ ${b}`:`${b},\\ ${a}`

esRows(`Need a hint?	¿Necesitas una pista?
You can still answer. But this one won’t earn a star.	Todavía puedes contestar. Pero esta no ganará estrella.
Your streak stays safe.	Tu racha sigue a salvo.
Show hint 1	Mostrar pista 1
Show hint 2	Mostrar pista 2
Hint 1	Pista 1
Hint 2	Pista 2
Correct, with a hint. Your streak is safe.	Correcto, con una pista. Tu racha está a salvo.
Formula to know	Fórmula que debes saber
The ACT does not give you this one.	El ACT no te da esta fórmula.
What happened with	Qué pasó con
Practice this next	Practica esto ahora
Go to this skill	Ir a esta habilidad
correct so far	correctas hasta ahora
ACT Pro modules	Módulos ACT Pro
ACT PRO	ACT PRO
Previous skill	Habilidad anterior
Review your skills	Revisa tus habilidades
Tap a skill to go to it.	Toca una habilidad para ir a ella.
sec to shoot	seg para tirar
Earn more time: answer correctly	Gana más tiempo: responde bien
Maximum time. Time to shoot!	Tiempo máximo. ¡A tirar!
pts	pts
your score	tu puntaje
Your work saves by itself on this iPad.	Tu trabajo se guarda solo en este iPad.
About this widget	Acerca de esta práctica
Tools	Herramientas
Gold stars out of 5. Three blue stars in a row on a skill become its gold star. A miss resets only that skill’s run. With a hint, a correct answer keeps the run but adds no star.	Estrellas doradas de 5. Tres estrellas azules seguidas en una habilidad se convierten en su estrella dorada. Un error reinicia solo la racha de esa habilidad. Con una pista, una respuesta correcta conserva la racha pero no agrega estrella.
Two hints, the formula to know, what went wrong on each wrong choice, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.	Dos pistas, la fórmula que debes saber, qué salió mal en cada opción incorrecta, papel de borrador, Desmos real, tiempo de Hoop Shot y reanudación local por siete días.`)
