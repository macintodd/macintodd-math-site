import Link from 'next/link'
import {trainingDays} from '@/lib/act-hub'
import HubGrid from '../HubGrid'
export const metadata={title:'ACT Training Days',description:'Eight ACT Training Days: a short lesson, then ACT practice.'}
export default function TrainingDays(){return <HubGrid eyebrow="Learn it, then practice it" title="ACT Training Days" lead="Pick the day your teacher tells you." cards={trainingDays}><p><Link href="/act">← ACT Math Practice</Link></p></HubGrid>}
