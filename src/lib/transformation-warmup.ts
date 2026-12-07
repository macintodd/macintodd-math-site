export const warmupSlug='warm-ups/transformations'
export const warmupTitle='Transformations Warm-up'
export const warmupSkill='Describe translations from graphs and equations, and evaluate a transformed function.'
export const warmupInfo=[
 {label:'Skills',value:'Read four translations and evaluate one transformed function; matches the classroom warm-up.'},
 {label:'Scoring',value:'Five written answers, 2 points each; completed answers earn at least 1 point. Suggested grades remain open to teacher review.'},
 {label:'Special Features',value:'Letter-and-number keypad, same-device resume, exact written responses and class-period timing on the completion record.'}
] as const
export const warmupQuestions=[
 {prompt:'How did the graph move?',formula:'',direction:'right',distance:3,graph:'absolute',description:'The dashed absolute-value parent has vertex (0, 0); the solid graph has vertex (3, 0).'},
 {prompt:'How did the graph move?',formula:'',direction:'down',distance:4,graph:'quadratic',description:'The dashed quadratic parent has vertex (0, 0); the solid graph has vertex (0, −4).'},
 {prompt:'Compare the new function with the parent. How did the graph move?',formula:String.raw`g(x)=|x+2|\qquad f(x)=|x|`,direction:'left',distance:2},
 {prompt:'Compare the new function with the parent. How did the graph move?',formula:String.raw`g(x)=x^2-4\qquad f(x)=x^2`,direction:'down',distance:4},
 {prompt:'Evaluate the transformed function.',formula:String.raw`f(x)=x^2,\quad g(x)=f(x)+10.\quad g(3)=\;?`}
] as const
export type WarmupGrade={points:number;review:boolean;reason:string}
const words:Record<string,number>={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,nineteen:19,cero:0,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,diecinueve:19}
/** Conservative local rubric, not an AI language judge. Preserve the original response for the teacher. */
export function gradeWarmup(index:number,answer:string):WarmupGrade{
 const s=answer.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/−/g,'-')
 if(!s)return {points:0,review:false,reason:'No answer entered.'}
 if(index===4){
  const exact=s.replace(/\s+/g,'').replace(/^(?:g\(3\)=|answer=|respuesta=)/,'').replace(/[.!]$/,'')
  if(['19','19.0','19.00','nineteen','diecinueve'].includes(exact))return {points:2,review:false,reason:'Correct function value.'}
  if(/^(?:9|9\.0+)$/.test(exact))return {points:1.5,review:false,reason:'The parent value is correct, but the added 10 is missing.'}
  return {points:1,review:true,reason:'Teacher review: check the evaluation and any work shown.'}
 }
 const q=warmupQuestions[index]
 if(!('direction' in q))return {points:1,review:true,reason:'Teacher review needed.'}
 const dirs=[...new Set((s.match(/\b(?:left|right|up|down|upward|upwards|downward|downwards|izquierda|derecha|arriba|abajo)\b/g)??[]).map(w=>({upward:'up',upwards:'up',downward:'down',downwards:'down',izquierda:'left',derecha:'right',arriba:'up',abajo:'down'}[w]??w)))]
 const quantities=s.match(/[-+]?\d+(?:\.\d+)?|\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|nineteen|cero|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|diecinueve)\b/g)??[]
 const values=quantities.map(w=>words[w]??Number(w))
 const ambiguous=dirs.length!==1||values.length!==1||/\b(?:not|no|never|maybe|or|but|instead|except|negative|minus|negativo|menos|sin|nunca|quizas|pero)\b|[?=/]|\b(?:stretch|shrink|reflect|rotate|dilat|reflej|giro)/.test(s)||/n['’]t\b/.test(s)
 if(ambiguous)return {points:1,review:true,reason:'Teacher review: ambiguous wording, extra operations, or missing direction/distance.'}
 if(dirs[0]!==q.direction||values[0]!==q.distance)return {points:1,review:false,reason:'Check the direction and distance. Completion credit retained.'}
 const verb=/\b(?:translat\w*|slid\w*|slide\w*|shift\w*|mov\w*|went|traslad\w*|desliz\w*|desplaz\w*)\b/.test(s)
 return verb?{points:2,review:false,reason:'Correct movement, direction and distance.'}:{points:1.5,review:false,reason:'Direction and distance are correct; add a movement word such as translated or slid.'}
}
