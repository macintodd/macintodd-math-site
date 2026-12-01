import BilingualWidget from '@/components/practice/BilingualWidget'
import Practice from './Practice'
import {reviewTitle} from '@/lib/ap-test-review'
import './review.css'
export const metadata={title:reviewTitle}
export default function Page(){return <BilingualWidget spanishFirst><div className="apt-root"><Practice/></div></BilingualWidget>}
