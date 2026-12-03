import Link from 'next/link'
import {SketchFrame} from '@/components/StudySketch'
import {goWordPath,headlineTitle,lessonBoardPath,sectionOrder,sections,sheetUrl} from '@/lib/a2-lesson'
import '../function-family-graphs/family-graphs.css'
import './a2-lesson.css'
export const metadata={title:'A2 Transformations Lesson',description:'Four partner widgets with data sheets: vertical translations, horizontal translations, reflections, and vertical stretches and shrinks. Teacher go word and anonymous speed-round leaderboard.'}
/** The lesson is now four separate widgets. This page keeps the old link working and gathers the widgets, data sheets and teacher tools. */
export default function Page(){
 return <div className="ffg-root"><main className="ffg-app a2l-hub">
  <header className="ffg-header"><div><Link href="/apps/beta">← Beta apps</Link><p className="ffg-eyebrow">ALGEBRA 2 · A2 TRANSFORMATION SEQUENCE</p><h1>A2 Transformations Lesson</h1></div></header>
  <p className="a2l-direction">Four separate widgets. Each one has a two-sided data sheet, a 60-second speed round that starts with your teacher’s go word, and its own completion record.</p>
  <ol className="a2l-hub-list">{sectionOrder.map(sec=><li key={sec} className="a2x-paper"><SketchFrame/><h2><Link href={`/apps/${sections[sec].slug}`}>{headlineTitle(sec)}</Link></h2><p>{sections[sec].subtitle}</p><p><Link className="ffg-primary a2l-hub-open" href={`/apps/${sections[sec].slug}`}>Open widget →</Link> <a href={sheetUrl(sec)} target="_blank" rel="noreferrer">Data sheet (PDF)</a></p></li>)}</ol>
  <section className="a2x-paper a2l-hub-teacher"><SketchFrame/><h2>Teacher tools</h2><ul><li><a href={lessonBoardPath} target="_blank" rel="noreferrer">Speed-round leaderboard ↗</a> (second display)</li><li><a href={goWordPath} target="_blank" rel="noreferrer">Go word ↗</a> (load in MathBoard, choose the class hour and widget, press Reveal)</li></ul></section>
 </main></div>
}
