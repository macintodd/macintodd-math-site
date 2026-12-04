import type {ReactNode} from 'react'
import ActivitySkillIntro from './ActivitySkillIntro'
import ActivityPageShell from './ActivityPageShell'
export default function AppsLayout({children}:{children:ReactNode}){
 return <ActivityPageShell><ActivitySkillIntro>{children}</ActivitySkillIntro></ActivityPageShell>
}
