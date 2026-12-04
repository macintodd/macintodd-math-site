import {cookies} from 'next/headers'
import {lessons,courses} from '@/content/lessons'
import {practiceApps} from '@/content/practice-apps'
import {categoryCookie,parseDirectoryCategory} from '@/lib/practice-directory'
import AppDirectory from './AppDirectory'
import {NotebookDoodles,NotebookStar} from '@/components/NotebookDoodles'
import './directory.css'
import './widget-cards.css'
export const metadata={title:'Practice apps'}
export default async function AppsPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 // ?category=Transformations (from the teacher info page) opens that category; otherwise the remembered choice.
 const linked=(await searchParams).category,fromLink=typeof linked==='string'&&parseDirectoryCategory(linked)===linked?linked:undefined
 const initialCategory=parseDirectoryCategory(fromLink??(await cookies()).get(categoryCookie)?.value)
 const apps=practiceApps.map(app=>({...app,lessons:app.lessons.map(ref=>{const lesson=lessons.find(item=>item.course===ref.course&&item.slug===ref.slug);if(!lesson)throw Error(`Missing app lesson: ${ref.slug}`);return {key:`${ref.course}/${ref.slug}`,href:`/courses/${ref.course}/${ref.slug}`,course:ref.course,label:`${courses.find(item=>item.id===ref.course)!.title} · ${lesson.unit} · ${lesson.number}: ${lesson.title}`}})}))
 return <div className="shell course-page app-directory study-page"><header className="page-heading notebook-directory-heading"><NotebookDoodles/><p className="eyebrow">A PAGE FOR YOUR NEXT “AHA.”</p><h1><span>Try it.</span> <span>Check it.</span> <span>Get it.<NotebookStar/></span></h1><p>Choose a topic, explore a demonstration, or practice a skill.</p></header><AppDirectory apps={apps} initialCategory={initialCategory} linkedCategory={fromLink}/></div>
}
