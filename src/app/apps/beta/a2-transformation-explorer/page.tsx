import BilingualWidget from '@/components/practice/BilingualWidget'
import A2Explorer from './A2Explorer'
import '../function-family-graphs/family-graphs.css'
import '../a2-rigid/a2-rigid.css'
import './a2-explorer.css'
export const metadata={title:'A2 Transformation Explorer',description:'Explore k, h, a and b with seven parent functions, matching labeled points and guided questions that go with a printed worksheet.'}
export default function Page(){return <div className="ffg-root a2r-root"><BilingualWidget spanishFirst><A2Explorer/></BilingualWidget></div>}
