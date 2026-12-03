import Link from 'next/link'
import GoWordPanel from '../a2-transformations-lesson/GoWordPanel'
import {lessonHubPath} from '@/lib/a2-lesson'
import '../function-family-graphs/family-graphs.css'
import '../a2-transformations-lesson/a2-lesson.css'
export const metadata={title:'A2 Transformations · Go Word',description:'Teacher go word for the A2 Transformations Lesson speed round. Choose the class hour and widget, then reveal the word on the display.'}
export default function Page(){return <div className="ffg-root"><main className="ffg-app a2l-go-page"><header className="ffg-header"><div><Link href={lessonHubPath}>← A2 Transformations Lesson</Link><p className="ffg-eyebrow">TEACHER · SPEED ROUND</p><h1>Go Word</h1></div></header><GoWordPanel bridge/><p className="a2l-note">Each class hour and widget has its own word today. Students type it on the speed-round screen; the 60-second round starts right away.</p></main></div>}
