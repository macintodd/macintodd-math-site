/** Shared pieces for the Training Day "Playbook" lessons (Days 2–8): seeded random numbers, bilingual drill
 *  questions (word problem with tagged phrases + one ask + four choices) and the engine's interface copy.
 *  Every English sentence is registered with its Spanish version through `bilingual`. */
import {bilingual as b} from './act-training-spanish.ts'
import type {Choice,Step,TrainingQuestion} from './act-training-day1.ts'

export type Seg={t:string;tag?:string}
/** One lesson question: a problem (segments can be highlighted by tag), what is asked, four choices. */
export type Drill={id:string;segs:Seg[];ask:string;choices:string[];answer:number;why:string;tag?:string}
export type Pair=[string,string]
/** A problem segment: English, Spanish, optional highlight tag. */
export type SegPair=[string,string,string?]

export function rng(seed:number){let s=(Math.imul(seed|0||1,2654435761)>>>0)||1;return (k:number)=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)%k}}
export function shuffle<T>(r:(k:number)=>number,list:T[]):T[]{const a=[...list];for(let i=a.length-1;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
export const pick=<T,>(r:(k:number)=>number,list:readonly T[]):T=>list[r(list.length)]
export const num=(v:number)=>v.toLocaleString('en-US')
/** Register a pair and return the English text. */
export const say=(p:Pair)=>b(p[0],p[1])

/** Build a drill. `wrong` may hold more than three distractors; duplicates of the answer are dropped and the
 *  first three unique ones are used. Throws if fewer than four unique choices remain (tests catch it). */
export function makeDrill(o:{id:string;seed:number;segs:SegPair[];ask:Pair;answer:Pair;wrong:Pair[];why:Pair;tag?:string}):Drill{
 const segs=o.segs.map(([en,es,tag])=>({t:b(en,es),tag}))
 const answer=say(o.answer),seen=new Set([answer]),wrong:string[]=[]
 for(const w of o.wrong){const t=say(w);if(!seen.has(t)){seen.add(t);wrong.push(t)}if(wrong.length===3)break}
 if(wrong.length<3)throw Error(`Drill ${o.id} needs four unique choices`)
 const choices=shuffle(rng(o.seed*7919+17),[answer,...wrong])
 return {id:o.id,segs,ask:say(o.ask),choices,answer:choices.indexOf(answer),why:say(o.why),tag:o.tag}
}
/** Same text in both languages (numbers, equations). */
export const same=(t:string):Pair=>[t,t]

export const pbCopy={
 defenseLed:b('TONIGHT’S DEFENSE','LA DEFENSA DE HOY'),
 scoutTitle:b('Scouting report','Informe del rival'),
 wants:b('What it wants','Lo que pide'),
 trap:b('How it tries to trick you','Cómo intenta engañarte'),
 you:b('YOU','TÚ'),defense:b('DEFENSE','DEFENSA'),
 learn:b('Learn the play','Aprende la jugada'),
 scoutNote:b('You will come back and beat this problem at the end of the Playbook.','Vas a regresar a vencer este problema al final del libro de jugadas.'),
 next:b('Next','Siguiente'),back:b('Back','Atrás'),
 tryAll:b('Tap all three buttons to unlock Next.','Toca los tres botones para desbloquear Siguiente.'),
 check:b('Check','Revisar'),nextQ:b('Next question','Siguiente pregunta'),tryAgain:b('Try again','Intenta otra vez'),
 right:b('Correct!','¡Correcto!'),wrong:b('Not quite.','Todavía no.'),
 hint:b('Highlight it for me','Resáltalo por mí'),hintNote:b('Hint used: this one does not count toward the streak.','Usaste una pista: esta no cuenta para la racha.'),
 ball:b('Basketball practice: 1 minute','Práctica de básquetbol: 1 minuto'),
 ballUsed:b('Basketball practice: minute used','Práctica de básquetbol: minuto usado'),
 ballHelp:b('Tap the court to place the ball, then tap again to shoot. No shot clock this round.','Toca la cancha para colocar el balón y toca otra vez para tirar. En esta ronda no hay reloj de tiro.'),
 beatTitle:b('Beat the Defense','Vence a la defensa'),
 beatHelp:b('Every part you get right scores 2 for you. Every miss scores 2 for the defense. Fix it and keep going.','Cada parte correcta te da 2 puntos. Cada error le da 2 puntos a la defensa. Corrígelo y sigue.'),
 game1:b('Game 1: tonight’s defense','Partido 1: la defensa de hoy'),game2:b('Game 2: the rematch','Partido 2: la revancha'),
 final:b('FINAL','FINAL'),
 beaten:b('Defense beaten! You broke the problem down one part at a time.','¡Venciste a la defensa! Resolviste el problema una parte a la vez.'),
 close:b('Close game. The defense scored on you, so watch for those traps in Skill Practice.','Partido cerrado. La defensa te anotó, así que cuidado con esas trampas en la práctica de destrezas.'),
 toSkill:b('Go to Skill Practice','Ir a la práctica de destrezas'),
 skill:b('Skill Practice','Práctica de destrezas'),
 codeHelp:b('Type the word your teacher shows on the board.','Escribe la palabra que tu maestro muestra en la pizarra.'),
 codeLabel:b('Skill Practice word','Palabra de práctica de destrezas'),codeGo:b('Start Skill Practice','Empezar práctica de destrezas'),
 codeBad:b('That is not today’s word for your section. Check the board.','Esa no es la palabra de hoy para tu sección. Revisa la pizarra.'),
 skillRule:b('10 questions. Get 70% (7 of 10) to pass and earn a basketball round.','10 preguntas. Saca 70% (7 de 10) para pasar y ganar una ronda de básquetbol.'),
 passed:b('You passed Skill Practice!','¡Pasaste la práctica de destrezas!'),
 notPassed:b('Not 70% yet. Repeat the skill with a new set of 10.','Todavía no llegas a 70%. Repite la destreza con un nuevo grupo de 10.'),
 repeat:b('New set of 10','Nuevo grupo de 10'),
 toAct:b('Start ACT practice','Empezar práctica ACT'),
 replay:b('Replay','Repetir')
}
export const skillPassPercent=70

// ---------- ACT practice question helpers (same contract as Day 1) ----------
export type {Choice,Step,TrainingQuestion}
export const tstep=(en:string,es:string):Step=>({text:b(en,es)})
export const mstep=(math:string):Step=>({math})
/** Deterministic picker for one practice question. */
export function qrng(type:number,version:number,seed:number){let s=(Math.imul(seed+type*104729+version*7919,16807)>>>0)||1;return (k:number)=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)%k}}
/** Four unique choices, correct first, then rotated so the answer position varies. */
export function finishQ(q:TrainingQuestion,correct:Choice,distractors:Choice[],rotate:number){
 const keyOf=(c:Choice)=>c.math??c.text??'',seen=new Set([keyOf(correct)]),list=[correct]
 for(const d of distractors){if(list.length===4)break;const k=keyOf(d);if(!seen.has(k)){seen.add(k);list.push(d)}}
 if(list.length!==4)throw Error(`Question ${q.id} needs four unique choices`)
 const r=rotate%4;q.choices=[...list.slice(r),...list.slice(0,r)];q.answer=q.choices.indexOf(correct);return q
}
/** TeX for a number with thousands commas. */
export const tex=(v:number)=>num(v).replace(/,/g,'{,}')
