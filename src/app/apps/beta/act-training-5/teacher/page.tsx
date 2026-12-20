import DayTeacher from '../../act-training/DayTeacher'
import {day5Info,day5Title} from '@/lib/act-training-day5'
import {day5CodeWidget} from '@/lib/act-training-day5-lesson'
import '../../act-review/act-review.css'
import '../../act-training/act-training.css'
export const metadata={title:'ACT Training Day 5 · Teacher',description:'Teacher page for ACT Training Day 5: widget information and the Skill Practice word.',robots:{index:false}}
export default function Page(){return <DayTeacher day={5} title={day5Title} info={day5Info} widget={day5CodeWidget}/>}
