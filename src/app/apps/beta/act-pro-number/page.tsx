import BilingualWidget from '@/components/practice/BilingualWidget'
import Lab from './Lab'
import '../act-review/act-review.css'
import '../preact-six-ten/preact-six.css'
import '../act-training/act-training.css'
import './pro.css'
export const metadata={title:'ACT Pro Lab · Number & Quantity',description:'ACT Number & Quantity practice: rational exponents, complex numbers, matrices, scientific notation and vectors.'}
export default function Page(){return <BilingualWidget spanishFirst><Lab/></BilingualWidget>}
