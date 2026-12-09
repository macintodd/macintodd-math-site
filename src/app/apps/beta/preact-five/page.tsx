import BilingualWidget from '@/components/practice/BilingualWidget'
import Lab from './Lab'
import './preact.css'
export const metadata={title:'PreACT Practice Lab · Five Skills',description:'Five original ACT-style question types, replacement problems and three-in-a-row mastery.'}
export default function Page(){return <BilingualWidget spanishFirst><Lab/></BilingualWidget>}
