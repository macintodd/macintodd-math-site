'use client'
import Figure from './Figure'
import makeRoundLab from '../act-review/RoundLab'
import {proFunctionsChampion,proFunctionsDesmos,proFunctionsEyebrow,proFunctionsInfo,proFunctionsQuestion,proFunctionsSkill,proFunctionsSkills,proFunctionsTitle} from '@/lib/act-pro-functions'
/** ACT Pro Lab · Module 3. Engine: act-review/RoundLab.tsx, plus hints, wrong-choice diagnosis and the formula to know. */
export default makeRoundLab({slug:'beta/act-pro-functions',app:'act-pro-functions',first:1,roundNo:3,boardId:'pro3',champion:proFunctionsChampion,back:{href:'/apps/beta/act-pro',label:'ACT Pro modules'},practiceNext:true,actScreen:{section:'FUNCTIONS'},title:proFunctionsTitle,round:proFunctionsEyebrow,skillText:proFunctionsSkill,skills:proFunctionsSkills,info:proFunctionsInfo,question:proFunctionsQuestion,Figure,desmosTip:proFunctionsDesmos})
