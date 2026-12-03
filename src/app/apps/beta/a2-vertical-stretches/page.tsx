import BilingualWidget from '@/components/practice/BilingualWidget'
import Lesson from '../a2-transformations-lesson/Lesson'
import '../function-family-graphs/family-graphs.css'
import '../a2-rigid/a2-rigid.css'
import '../a2-transformation-explorer/a2-explorer.css'
import '../a2-transformations-lesson/a2-lesson.css'
export const metadata={title:'Transformations Lesson 4: Vertical Stretches and Shrinks',description:'Partner lesson with a data sheet: graph a parent function, connect f(x) to g(x) = a · f(x), two questions, a go-word speed round with an anonymous leaderboard, and conclusions.'}
export default function Page(){return <div className="ffg-root a2r-root"><BilingualWidget spanishFirst><Lesson sec="s"/></BilingualWidget></div>}
