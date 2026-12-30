'use client'
import Training,{type DayConfig} from '../act-training/Training'
import {day1Eyebrow,day1Goals,day1Info,day1Question,day1Skill,day1Title,day1Types,day1Warmup} from '@/lib/act-training-day1'
import Lesson,{freshLesson,lessonDetails} from './Lesson'
const config:DayConfig={slug:'beta/act-training-1',day:1,title:day1Title,eyebrow:day1Eyebrow,skill:day1Skill,catchphrase:'Find it. Start it. Rate it. Build it.',types:day1Types,info:day1Info,warmup:day1Warmup,question:day1Question,minutes:20,
 Lesson,freshLesson,lessonDetails,labWelcome:{goals:day1Goals},startLabel:'Start the Playbook',welcomeNote:'Learn linear equations with a tank, spot the parts, earn a basketball round, solve a problem with Desmos, then practice on a screen that looks like the real ACT.'}
export default function Day1(){return <Training config={config}/>}
