import BilingualWidget from '@/components/practice/BilingualWidget'
import Quiz from '../a2-review/Quiz'
import '../function-family-graphs/family-graphs.css'
import '../a2-rigid/a2-rigid.css'
import '../a2-transformation-explorer/a2-explorer.css'
import '../a2-transformations-lesson/a2-lesson.css'
import '../a2-review/a2-review.css'
export const metadata={title:'A2 Transformations Quiz',description:'20-question quiz over the A2 Transformation Sequence that records every time the student leaves the quiz.'}
export default function Page(){return <div className="ffg-root a2r-root"><BilingualWidget spanishFirst><Quiz/></BilingualWidget></div>}
