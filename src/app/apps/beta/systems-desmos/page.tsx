import BilingualWidget from '@/components/practice/BilingualWidget'
import Lesson from './Lesson'
import './systems.css'
export const metadata={title:'Systems: The Meeting Point',description:'Discover shared solutions with real Desmos, then build and interpret models in an interactive night-market story.'}
export default function Page(){return <BilingualWidget spanishFirst><Lesson/></BilingualWidget>}
