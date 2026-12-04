import BilingualWidget from '@/components/practice/BilingualWidget'
import ReviewPractice from '../a2-review/ReviewPractice'
import '../function-family-graphs/family-graphs.css'
import '../a2-rigid/a2-rigid.css'
import '../a2-transformation-explorer/a2-explorer.css'
import '../a2-transformations-lesson/a2-lesson.css'
import '../a2-review/a2-review.css'
export const metadata={title:'A2 Transformations Review',description:'Review every skill in the A2 Transformation Sequence one section at a time, or mixed together.'}
export default function Page(){return <div className="ffg-root a2r-root"><BilingualWidget spanishFirst><ReviewPractice mode="review"/></BilingualWidget></div>}
