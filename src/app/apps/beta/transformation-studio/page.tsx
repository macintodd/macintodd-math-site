import BilingualWidget from '@/components/practice/BilingualWidget'
import StudioSession from './StudioSession'
import './studio-session.css'
export const metadata={title:'Write the Transformation: Function Workshop',description:'A guided Desmos journey from parent functions to transforming an already transformed function.'}
export default function Page(){return <BilingualWidget spanishFirst><StudioSession/></BilingualWidget>}
