import BilingualWidget from '@/components/practice/BilingualWidget'
import Activity from './Activity'
import {actTitle} from '@/lib/act-function-translations'
import './act.css'
export const metadata={title:actTitle}
export default function Page(){return <BilingualWidget spanishFirst><div className="act-root"><Activity/></div></BilingualWidget>}
