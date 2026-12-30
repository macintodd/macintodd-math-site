import BilingualWidget from '@/components/practice/BilingualWidget'
import Lab from './Lab'
import '../act-review/act-review.css'
import '../preact-six-ten/preact-six.css'
import '../act-training/act-training.css'
import '../act-pro-number/pro.css'
export const metadata={title:'ACT Pro Lab · Statistics & Probability',description:'ACT Statistics & Probability practice: averages, tables, graphs, trend lines, samples, counting and probability.'}
export default function Page(){return <BilingualWidget spanishFirst><Lab/></BilingualWidget>}
