import BilingualWidget from '@/components/practice/BilingualWidget'
import Review from './Review'
import './review.css'
export const metadata={title:'Transformations Test Review · 15 Questions',description:'A static, any-order 15-question review with Desmos, scratch paper, math keypad, MathBoard scoring and a local completion record.'}
export default function Page(){return <div className="ttr-root"><BilingualWidget spanishFirst><Review/></BilingualWidget></div>}
