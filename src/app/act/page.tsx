import Link from 'next/link'
import {actGroups} from '@/lib/act-hub'
import HubGrid from './HubGrid'
export const metadata={title:'ACT Math Practice',description:'PreACT labs, Training Days, ACT Pro labs and a timed Mixed Review.'}
export default function Act(){return <HubGrid eyebrow="macintodd.net/act" title="ACT Math Practice" lead="Pick one. Have your access code ready." cards={actGroups}>
 <p className="pro-note">No access code? You can still practice. Your scores just won’t be saved.</p>
 <p><Link href="/apps/beta/act-teacher">Teacher Hub</Link></p>
</HubGrid>}
