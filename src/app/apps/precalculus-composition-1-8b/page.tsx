import BilingualWidget from '@/components/practice/BilingualWidget'
import Practice from './Practice'
import {compositionTitle} from '@/lib/composition-practice'
import './practice.css'
export const metadata={title:compositionTitle}
export default function Page(){return <BilingualWidget spanishFirst><div className="cmp-root"><Practice/></div></BilingualWidget>}
