'use client'
import makeRoundLab from '../act-review/RoundLab'
import {round3Question,round3Title,round3Eyebrow,round3Skill,round3Skills,round3Info} from '@/lib/preact-11-15'
import Figure from './Figure'
/** PreACT Practice Lab · Skills 11–15 (Round 3). Engine: act-review/RoundLab.tsx (same look and rules as Skills 6–10). */
export default makeRoundLab({slug:'beta/preact-11-15',app:'preact-11-15',first:11,roundNo:3,title:round3Title,round:round3Eyebrow,skillText:round3Skill,skills:round3Skills,info:round3Info,question:round3Question,Figure})
