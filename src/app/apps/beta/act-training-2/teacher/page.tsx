import DayTeacher from '../../act-training/DayTeacher'
import {day2Info,day2Title} from '@/lib/act-training-day2'
import {day2CodeWidget} from '@/lib/act-training-day2-lesson'
import '../../act-review/act-review.css'
import '../../act-training/act-training.css'
export const metadata={title:'ACT Training Day 2 · Teacher',description:'Teacher page for ACT Training Day 2: widget information and the Skill Practice word.',robots:{index:false}}
export default function Page(){return <DayTeacher day={2} title={day2Title} info={day2Info} widget={day2CodeWidget}/>}
