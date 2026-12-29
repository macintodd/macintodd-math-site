'use client'
import makeRoundLab from '../act-review/RoundLab'
import {proAlgebraChampion,proAlgebraDesmos,proAlgebraEyebrow,proAlgebraInfo,proAlgebraQuestion,proAlgebraSkill,proAlgebraSkills,proAlgebraTitle} from '@/lib/act-pro-algebra'
/** ACT Pro Lab · Module 2. Engine: act-review/RoundLab.tsx, plus hints, wrong-choice diagnosis and the formula to know. */
export default makeRoundLab({slug:'beta/act-pro-algebra',app:'act-pro-algebra',first:1,roundNo:2,boardId:'pro2',champion:proAlgebraChampion,back:{href:'/apps/beta/act-pro',label:'ACT Pro modules'},practiceNext:true,actScreen:{section:'ALGEBRA'},title:proAlgebraTitle,round:proAlgebraEyebrow,skillText:proAlgebraSkill,skills:proAlgebraSkills,info:proAlgebraInfo,question:proAlgebraQuestion,desmosTip:proAlgebraDesmos})
