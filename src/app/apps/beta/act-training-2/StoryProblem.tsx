'use client'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {storyParts,unknownCopy as U,unknownStory} from '@/lib/act-training-day2-lesson'
import './unknowns.css'
const tone:Record<string,string>={x:'a',y:'b'}
/** The word problem, kept at the top of the first three teaching slides. `lit` = the parts to light, e.g. 'a' or 'cxy'. */
export default function StoryProblem({lit}:{lit:string}){
 const {translate:show}=useWidgetLanguage()
 return <section className="pbu-problem" data-no-translate aria-label={show(U.problem)}><b className="pbu-tag">{show(U.problem)}</b><p>{storyParts(show(unknownStory)).map((g,i)=>{const part=[...lit].find(k=>g.on.includes(k)),q=g.on.includes('q')?'pbu-q-text':''
  return part?<mark key={i+lit} className={`pbu-lit pbu-${tone[part]??part} ${q}`}>{g.t}</mark>:<span key={i} className={q||undefined}>{g.t}</span>})}</p></section>
}
