import DayTeacher from '../../act-training/DayTeacher'
import {day7Info,day7Title} from '@/lib/act-training-day7'
import {day7CodeWidget} from '@/lib/act-training-day7-lesson'
import '../../act-review/act-review.css'
import '../../act-training/act-training.css'
export const metadata={title:'ACT Training Day 7 · Teacher',description:'Teacher page for ACT Training Day 7: widget information and the Skill Practice word.',robots:{index:false}}
export default function Page(){return <DayTeacher day={7} title={day7Title} info={day7Info} widget={day7CodeWidget}/>}
