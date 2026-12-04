import BilingualWidget from '@/components/practice/BilingualWidget'
import ReviewPractice from '../a2-review/ReviewPractice'
import '../function-family-graphs/family-graphs.css'
import '../a2-rigid/a2-rigid.css'
import '../a2-transformation-explorer/a2-explorer.css'
import '../a2-transformations-lesson/a2-lesson.css'
import '../a2-review/a2-review.css'
export const metadata={title:'Practice: Stretches, Shrinks and Reflections',description:'Identify vertical stretches, shrinks and reflections over the x-axis from graphs and equations.'}
export default function Page(){return <div className="ffg-root a2r-root"><BilingualWidget spanishFirst><ReviewPractice mode="stretch"/></BilingualWidget></div>}
