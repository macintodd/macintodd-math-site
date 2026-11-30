import BilingualWidget from '@/components/practice/BilingualWidget'
import TestPractice from './TestPractice'
import '../function-family-graphs/family-graphs.css'
import './test-practice.css'
export const metadata={title:'Unit 1B Day 2 · Test Practice',description:'Seven new linear-equation problems, teaching hints and a matching blank handout.'}
export default function Page(){return <div className="ffg-root dt-root"><BilingualWidget spanishFirst><TestPractice/></BilingualWidget></div>}
