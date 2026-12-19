'use client'
import makeRoundLab from '../act-review/RoundLab'
import {round5Question,round5Title,round5Eyebrow,round5Skill,round5Skills,round5Info} from '@/lib/preact-21-25'
import Figure,{RelationGraph} from './Figure'
/** PreACT Practice Lab · Skills 21–25 (Round 5). Engine: act-review/RoundLab.tsx (same look and rules as Skills 6–10). */
export default makeRoundLab({slug:'beta/preact-21-25',app:'preact-21-25',first:21,roundNo:5,title:round5Title,round:round5Eyebrow,skillText:round5Skill,skills:round5Skills,info:round5Info,question:round5Question,Figure,ChoiceFigure:RelationGraph})
