import BilingualWidget from '@/components/practice/BilingualWidget'
import A2RigidPractice from '../a2-rigid/A2RigidPractice'
import '../function-family-graphs/family-graphs.css'
import '../a2-rigid/a2-rigid.css'
export const metadata={title:'6. Identify Rigid Transformations from f(x) Notation'}
export default function Page(){return <div className="ffg-root a2r-root"><BilingualWidget spanishFirst><A2RigidPractice variant="notation"/></BilingualWidget></div>}
