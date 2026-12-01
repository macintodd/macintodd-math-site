import BilingualWidget from '@/components/practice/BilingualWidget'
import PlantGrowth from './PlantGrowth'
import './plant-growth.css'
export const metadata={title:'Plant Growth Lab',description:'Watch corn grow next to a metric ruler. Record day-height pairs and discover rate of change, starting height and function notation.'}
export default function Page(){return <div className="plant-root"><BilingualWidget spanishFirst><PlantGrowth/></BilingualWidget></div>}
