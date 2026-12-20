import DayTeacher from '../../act-training/DayTeacher'
import {day8Info,day8Title} from '@/lib/act-training-day8'
import {day8CodeWidget} from '@/lib/act-training-day8-lesson'
import '../../act-review/act-review.css'
import '../../act-training/act-training.css'
export const metadata={title:'ACT Training Day 8 · Teacher',description:'Teacher page for ACT Training Day 8: widget information and the Skill Practice word.',robots:{index:false}}
export default function Page(){return <DayTeacher day={8} title={day8Title} info={day8Info} widget={day8CodeWidget}/>}
