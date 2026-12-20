import DayTeacher from '../../act-training/DayTeacher'
import {day3Info,day3Title} from '@/lib/act-training-day3'
import {day3CodeWidget} from '@/lib/act-training-day3-lesson'
import '../../act-review/act-review.css'
import '../../act-training/act-training.css'
export const metadata={title:'ACT Training Day 3 · Teacher',description:'Teacher page for ACT Training Day 3: widget information and the Skill Practice word.',robots:{index:false}}
export default function Page(){return <DayTeacher day={3} title={day3Title} info={day3Info} widget={day3CodeWidget}/>}
