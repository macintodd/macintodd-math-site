import Link from 'next/link'
import {preactLabs} from '@/lib/act-hub'
import HubGrid from '../HubGrid'
export const metadata={title:'PreACT Labs',description:'Seven PreACT practice labs, Skills 1–36.'}
export default function PreactLabs(){return <HubGrid eyebrow="PreACT March Madness" title="PreACT Labs" lead="Pick a lab. Get 3 in a row on each skill." cards={preactLabs}><p><Link href="/act">← ACT Math Practice</Link></p></HubGrid>}
