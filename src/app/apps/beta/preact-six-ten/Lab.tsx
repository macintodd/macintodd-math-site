'use client'
import makeRoundLab from '../act-review/RoundLab'
import {preactSixDesmos,preactSixQuestion,preactSixTitle,preactSixRound,preactSixSkill,preactSixSkills,preactSixInfo,type InequalityFigure,type ScatterFigure,type SixFigure,type SixQuestion} from '@/lib/preact-six-ten'
import Figure,{InequalityGraph,ScatterGraph} from './Figure'
import MidpointSketch from './MidpointSketch'
/** PreACT Practice Lab · Skills 6–10 (Round 2). Since Dec 28 2026 it runs on the shared engine act-review/RoundLab.tsx
 *  (the Skills 1–5 format the teacher approved). Same save slug and app id as before, so saved work and MathBoard keep working. */
function ChoiceFigure({figure,label}:{figure:SixFigure;label:string}){
 return figure.kind==='inequality'?<InequalityGraph f={figure as InequalityFigure} label={label}/>:<ScatterGraph f={figure as ScatterFigure} label={label}/>
}
export default makeRoundLab<SixFigure>({slug:'beta/preact-six-ten',app:'preact-six-ten',first:6,roundNo:2,title:preactSixTitle,round:preactSixRound,skillText:preactSixSkill,skills:preactSixSkills,info:preactSixInfo,question:preactSixQuestion,Figure,ChoiceFigure,Sketch:MidpointSketch,desmosTip:q=>preactSixDesmos(q as SixQuestion)})
