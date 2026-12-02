import BilingualWidget from '@/components/practice/BilingualWidget'
import Lesson from './Lesson'
import '../function-family-graphs/family-graphs.css'
import '../a2-rigid/a2-rigid.css'
import '../a2-transformation-explorer/a2-explorer.css'
import './a2-lesson.css'
export const metadata={title:'A2 Transformations Lesson',description:'Partner lesson with the Transformations Guide: graph a parent function, connect f(x) to g(x), practice translations, a 60-second speed round with an anonymous leaderboard, and a checkpoint for each section.'}
export default function Page(){return <div className="ffg-root a2r-root"><BilingualWidget spanishFirst><Lesson/></BilingualWidget></div>}
