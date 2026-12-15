/** MathBoard browser-report record for the AP Precalculus EOC review.
 *  Everything the widget knows except the student's name and class hour (SOPPA): those stay on the device.
 *  Values are strings, as MathBoard's submissions expect. */
import {concepts,questionCount} from './ap-precalc-eoc-review.ts'

export type ReportStat={tries:number;own:number;helped:number;missed:number;run:number;best:number;gold:boolean;version:number;hints:number;triesToGold?:number;saves?:number;desmosHints?:number}
export type ReportInput={stats:Record<number,ReportStat>;savers:{quarters:number;used:number};startedAt:number|null;finishedAt:number;reflection:{question:string;confidence:number;difficulty:number}}

/** Same labels as PracticeReflection (the completion record). */
const confidence=['I need help','I need more practice','I can do some steps','I can do it independently','I can explain it']
const difficulty=['Too easy','A little easy','Just right','A little difficult','Too difficult']
const quarters=(q:number)=>`${Math.floor(q/4)}${['','¼','½','¾'][q%4]}`

export function apcReportMetadata(input:ReportInput){
 const all=Object.values(input.stats),gold=all.filter(s=>s.gold).length
 const minutes=input.startedAt?Math.max(0,Math.round((input.finishedAt-input.startedAt)/60000)):0
 const metadata:Record<string,string>={
  scoreDisplay:`${gold}/${questionCount} gold stars`,
  goldStars:String(gold),
  numberCorrect:String(all.reduce((n,s)=>n+s.own+s.helped,0)),
  problemsAnswered:String(all.reduce((n,s)=>n+s.tries,0)),
  missed:String(all.reduce((n,s)=>n+s.missed,0)),
  hintsUsed:String(all.reduce((n,s)=>n+s.hints,0)),
  desmosHintsUsed:String(all.reduce((n,s)=>n+(s.desmosHints??0),0)),
  streakSaversUsed:String(input.savers.used),
  streakSaversLeft:quarters(input.savers.quarters),
  startedAt:input.startedAt?new Date(input.startedAt).toISOString():'',
  submittedAt:new Date(input.finishedAt).toISOString(),
  timeUsedMinutes:String(minutes),
  reflectionQuestion1:input.reflection.question,
  reflectionAnswer1:`${input.reflection.confidence}/5 ${confidence[input.reflection.confidence-1]??''}`.trim(),
  reflectionQuestion2:'How was this widget’s practice for you?',
  reflectionAnswer2:`${input.reflection.difficulty}/5 ${difficulty[input.reflection.difficulty-1]??''}`.trim(),
 }
 concepts.forEach((concept,i)=>{const s=input.stats[i+1]
  metadata[`q${String(i+1).padStart(2,'0')}`]=JSON.stringify(s?{concept,gold:s.gold,blueStars:Math.min(s.run,3),tries:s.tries,triesToGold:s.triesToGold??null,correctNoHint:s.own,correctWithHint:s.helped,missed:s.missed,hints:s.hints,desmosHints:s.desmosHints??0,streakSaversUsed:s.saves??0}:{concept,practiced:false})})
 return {score:gold,possible:questionCount,metadata}
}
