'use client'
import Figure from './Figure'
import makeRoundLab from '../act-review/RoundLab'
import {proGeometryChampion,proGeometryDesmos,proGeometryEyebrow,proGeometryInfo,proGeometryQuestion,proGeometrySkill,proGeometrySkills,proGeometryTitle} from '@/lib/act-pro-geometry'
/** ACT Pro Lab · Module 4. Engine: act-review/RoundLab.tsx, plus hints, wrong-choice diagnosis and the formula to know. */
export default makeRoundLab({slug:'beta/act-pro-geometry',app:'act-pro-geometry',first:1,roundNo:4,boardId:'pro4',champion:proGeometryChampion,back:{href:'/apps/beta/act-pro',label:'ACT Pro modules'},practiceNext:true,actScreen:{section:'GEOMETRY'},title:proGeometryTitle,round:proGeometryEyebrow,skillText:proGeometrySkill,skills:proGeometrySkills,info:proGeometryInfo,question:proGeometryQuestion,Figure,desmosTip:proGeometryDesmos})
