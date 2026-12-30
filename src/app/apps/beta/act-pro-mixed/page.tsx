import BilingualWidget from '@/components/practice/BilingualWidget'
import Lab from './MixedLab'
import '../act-review/act-review.css'
import '../preact-six-ten/preact-six.css'
import '../act-training/act-training.css'
import '../act-pro-number/pro.css'
import './mixed.css'
export const metadata={title:'ACT Pro Lab · Mixed Review',description:'Timed ACT math practice test with every category in the real ACT shares.'}
export default function Page(){return <BilingualWidget spanishFirst><Lab/></BilingualWidget>}
