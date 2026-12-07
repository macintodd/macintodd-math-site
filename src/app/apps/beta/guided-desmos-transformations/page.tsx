import BilingualWidget from '@/components/practice/BilingualWidget'
import GuidedSession from './GuidedSession'
import './session.css'
export const metadata={title:'Transformations with Desmos: Guided Demonstration',description:'Eleven guided sections with saved progress and a named completion record.'}
export default function Page(){return <BilingualWidget spanishFirst><GuidedSession/></BilingualWidget>}
