import DayTeacher from '../../act-training/DayTeacher'
import {day4Info,day4Title} from '@/lib/act-training-day4'
import {day4CodeWidget} from '@/lib/act-training-day4-lesson'
import '../../act-review/act-review.css'
import '../../act-training/act-training.css'
export const metadata={title:'ACT Training Day 4 · Teacher',description:'Teacher page for ACT Training Day 4: widget information and the Skill Practice word.',robots:{index:false}}
export default function Page(){return <DayTeacher day={4} title={day4Title} info={day4Info} widget={day4CodeWidget}/>}
