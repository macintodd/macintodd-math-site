'use client'
import Training,{type DayConfig} from '../act-training/Training'
import {day1Eyebrow,day1Info,day1Question,day1Skill,day1Title,day1Types,day1Warmup} from '@/lib/act-training-day1'
const config:DayConfig={slug:'beta/act-training-1',day:1,title:day1Title,eyebrow:day1Eyebrow,skill:day1Skill,catchphrase:'Read the problem. Beat the defense.',tankLesson:true,types:day1Types,info:day1Info,warmup:day1Warmup,question:day1Question,minutes:20}
export default function Day1(){return <Training config={config}/>}
