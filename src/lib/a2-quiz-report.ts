// What the A2 Transformations Quiz sends to MathBoard with an optional Macintodd ID (December 8, 2026).
// Teacher request: everything the widget knows, except the student's name and class hour (SOPPA).
// All values are strings (MathBoard stores metadata as raw key-value strings).
import {quizLength,reviewSkillInfo,reviewSkills,type ReviewQuestion} from './a2-review.ts'

export type QuizAwayEvent={kind:'left'|'fullscreen'|'reopened';at:number;seconds:number}
export const quizClock=(ms:number)=>{const s=Math.max(0,Math.round(ms/1000));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}
/** Student-facing text for a choice: its words, or "Graph B" for a graph choice. */
export function choiceLabel(q:ReviewQuestion,id?:string){const c=q.choices.find(c=>c.id===id);return c?(c.text??(c.graph?`Graph ${String.fromCharCode(65+q.choices.indexOf(c))}`:id??'')):'(no answer)'}
export function awayCounts(events:QuizAwayEvent[]){return {left:events.filter(e=>e.kind==='left').length,seconds:Math.round(events.reduce((n,e)=>n+e.seconds,0)),fullscreen:events.filter(e=>e.kind==='fullscreen').length,reopened:events.filter(e=>e.kind==='reopened').length}}

export type QuizReflection={question:string;confidence:number;confidenceLabel:string;difficulty:number;difficultyLabel:string}
export function quizMathBoardMetadata({questions,answers,events,startedAt,submittedAt,seed,reflection}:{questions:ReviewQuestion[];answers:Record<string,string>;events:QuizAwayEvent[];startedAt:number;submittedAt:number;seed:number;reflection:QuizReflection}){
 const correct=questions.filter(q=>answers[q.id]===q.answer).length,away=awayCounts(events)
 const meta:Record<string,string>={
  scoreDisplay:`${correct}/${quizLength}`,
  answered:String(questions.filter(q=>answers[q.id]).length),
  startedAt:new Date(startedAt).toISOString(),
  submittedAt:new Date(submittedAt).toISOString(),
  timeUsed:quizClock(submittedAt-startedAt),
  timeUsedSeconds:String(Math.round((submittedAt-startedAt)/1000)),
  timesLeftQuiz:String(away.left),
  secondsAway:String(away.seconds),
  fullScreenExits:String(away.fullscreen),
  reopened:String(away.reopened),
  awayEvents:JSON.stringify(events.map(e=>({kind:e.kind,at:new Date(e.at).toISOString(),seconds:Math.round(e.seconds)}))),
  reflectionQuestion1:reflection.question,
  reflectionAnswer1:`${reflection.confidence}/5 — ${reflection.confidenceLabel}`,
  reflectionQuestion2:'How was this widget’s practice for you?',
  reflectionAnswer2:`${reflection.difficulty}/5 — ${reflection.difficultyLabel}`,
  quizSeed:String(seed),
 }
 for(const skill of reviewSkills){const items=questions.filter(q=>q.skill===skill);if(items.length)meta[`skill_${skill}`]=`${reviewSkillInfo[skill].title}: ${items.filter(q=>answers[q.id]===q.answer).length}/${items.length}`}
 questions.forEach((q,i)=>{
  const shown=q.display.kind==='tex'?q.display.lines[q.display.lines.length-1]:undefined
  meta[`q${String(i+1).padStart(2,'0')}`]=JSON.stringify({skill:reviewSkillInfo[q.skill].title,prompt:q.prompt,...(shown?{shown}:{}),studentAnswer:choiceLabel(q,answers[q.id]),correctAnswer:choiceLabel(q,q.answer),correct:answers[q.id]===q.answer})
 })
 return {score:correct,possible:quizLength,metadata:meta}
}
