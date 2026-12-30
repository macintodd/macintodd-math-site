'use client'
import Figure from '../act-pro-geometry/Figure'
import makeRoundLab from '../act-review/RoundLab'
import {proStatsChampion,proStatsDesmos,proStatsEyebrow,proStatsInfo,proStatsQuestion,proStatsSkill,proStatsSkills,proStatsTitle} from '@/lib/act-pro-stats'
/** ACT Pro Lab · Module 5. Engine: act-review/RoundLab.tsx, plus hints, wrong-choice diagnosis and the formula to know. */
export default makeRoundLab({slug:'beta/act-pro-stats',app:'act-pro-stats',first:1,roundNo:5,boardId:'pro5',champion:proStatsChampion,back:{href:'/apps/beta/act-pro',label:'ACT Pro modules'},practiceNext:true,actScreen:{section:'STATISTICS'},title:proStatsTitle,round:proStatsEyebrow,skillText:proStatsSkill,skills:proStatsSkills,info:proStatsInfo,question:proStatsQuestion,Figure,desmosTip:proStatsDesmos})
