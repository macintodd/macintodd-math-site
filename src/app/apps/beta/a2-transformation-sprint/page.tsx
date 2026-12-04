import BilingualWidget from '@/components/practice/BilingualWidget'
import Sprint from '../a2-review/Sprint'
import '../function-family-graphs/family-graphs.css'
import '../a2-rigid/a2-rigid.css'
import '../a2-transformation-explorer/a2-explorer.css'
import '../a2-transformations-lesson/a2-lesson.css'
import '../a2-review/a2-review.css'
export const metadata={title:'A2 Transformation Sprint (60 seconds)',description:'60-second competition: read g(x) and choose the description of its transformations.'}
export default function Page(){return <div className="ffg-root a2r-root"><BilingualWidget spanishFirst><Sprint/></BilingualWidget></div>}
