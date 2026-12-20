import DayTeacher from '../../act-training/DayTeacher'
import {day6Info,day6Title} from '@/lib/act-training-day6'
import {day6CodeWidget} from '@/lib/act-training-day6-lesson'
import '../../act-review/act-review.css'
import '../../act-training/act-training.css'
export const metadata={title:'ACT Training Day 6 · Teacher',description:'Teacher page for ACT Training Day 6: widget information and the Skill Practice word.',robots:{index:false}}
export default function Page(){return <DayTeacher day={6} title={day6Title} info={day6Info} widget={day6CodeWidget}/>}
