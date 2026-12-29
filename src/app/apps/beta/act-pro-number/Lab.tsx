'use client'
import makeRoundLab from '../act-review/RoundLab'
import {proNumberChampion,proNumberDesmos,proNumberEyebrow,proNumberInfo,proNumberQuestion,proNumberSkill,proNumberSkills,proNumberTitle} from '@/lib/act-pro-number'
/** ACT Pro Lab · Module 1. Engine: act-review/RoundLab.tsx, plus hints, wrong-choice diagnosis and the formula to know. */
export default makeRoundLab({slug:'beta/act-pro-number',app:'act-pro-number',first:1,roundNo:1,boardId:'pro1',champion:proNumberChampion,back:{href:'/apps/beta/act-pro',label:'ACT Pro modules'},practiceNext:true,actScreen:{section:'NUMBER & QUANTITY'},title:proNumberTitle,round:proNumberEyebrow,skillText:proNumberSkill,skills:proNumberSkills,info:proNumberInfo,question:proNumberQuestion,desmosTip:proNumberDesmos})
