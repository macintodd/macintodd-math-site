import BilingualWidget from '@/components/practice/BilingualWidget'
import SpeedReview from '../a2-review/SpeedReview'
import '../function-family-graphs/family-graphs.css'
import '../a2-rigid/a2-rigid.css'
import '../a2-transformation-explorer/a2-explorer.css'
import '../a2-transformations-lesson/a2-lesson.css'
import '../a2-review/a2-review.css'
export const metadata={title:'Speed Review (60 seconds)',description:'60-second Unit 1B review competition: parent functions, transformations and writing g(x), all multiple choice.'}
export default function Page(){return <div className="ffg-root a2r-root"><BilingualWidget spanishFirst><SpeedReview/></BilingualWidget></div>}
