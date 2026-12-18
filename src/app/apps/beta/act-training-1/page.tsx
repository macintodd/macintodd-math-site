import BilingualWidget from '@/components/practice/BilingualWidget'
import Day1 from './Day1'
import '../act-review/act-review.css'
import '../act-training/act-training.css'
export const metadata={title:'ACT Training Day 1 · Linear Equations in Context',description:'Worked-example warm-up, then six original ACT-style question types on linear equations, inequalities and functions in context, on an ACT-style test screen.'}
export default function Page(){return <BilingualWidget spanishFirst><Day1/></BilingualWidget>}
