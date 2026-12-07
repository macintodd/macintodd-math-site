import BilingualWidget from '@/components/practice/BilingualWidget'
import Warmup from './Warmup'
import './warmup.css'
export const metadata={title:'Transformations Warm-up',description:'Five written transformation questions with partial credit, a custom keyboard, and class-period timing.'}
export default function Page(){return <BilingualWidget spanishFirst><Warmup/></BilingualWidget>}
