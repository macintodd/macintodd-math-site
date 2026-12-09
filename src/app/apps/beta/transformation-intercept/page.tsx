import BilingualWidget from '@/components/practice/BilingualWidget'
import Intercept from './Intercept'
import './intercept.css'
export const metadata={title:'Transformation Intercept',description:'Aim a transformed function and intercept falling targets.'}
export default function Page(){return <BilingualWidget spanishFirst><Intercept/></BilingualWidget>}
