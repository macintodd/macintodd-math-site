'use client'
import {useState} from 'react'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {pbCopy as C} from '@/lib/act-playbook'
import {day2Steps,unknownButtons,unknownCopy as U,unknownLines} from '@/lib/act-training-day2-lesson'
import BackArrow from '../act-training/BackArrow'
import {Cue,StepLines} from '../act-training-1/Bits'
import {Typed,type CustomProps} from '../act-training/Playbook'
import {CourtScene} from './Scenes'
import StoryProblem from './StoryProblem'
import './unknowns.css'
/** Slide 1 of the Day 2 Playbook, "Name the two unknowns" (teacher rewrite, Dec 30 2026).
 *  The problem stays at the top of the slide. Four bullets type one at a time, then three buttons each light the same
 *  thing in one color everywhere: button, words in the problem, court and callout.
 *  a = orange (2-pointers), b = blue (3-pointers), q = a second blue (what the question wants, also the 3-pointers).
 *  Whole lines are translated here, so the slide is data-no-translate and the typewriter works in Spanish. */
export default function Unknowns({seen,onSeen,head,back,next}:CustomProps){
 const {translate:show}=useWidgetLanguage()
 const [active,setActive]=useState<number|null>(null),[read,setRead]=useState(seen.length>0),[all]=useState(seen.length>0)
 const on=active===null?null:unknownButtons[active],ready=seen.length>=unknownButtons.length,cue=unknownButtons.findIndex((_,i)=>!seen.includes(i))
 return <div className="pbu">{head}<div data-no-translate>
  <StoryProblem lit={on?.part??''}/>
  <div className="actl-grid"><section className="act-paper actl-left"><BackArrow label={show(C.back)} onClick={back}/>
   <h3 className="pbu-title"><span className="actl-num">1</span><Typed key={show(day2Steps[0].title)} text={show(day2Steps[0].title)}/></h3>
   <div className="pbu-lines"><StepLines key={show(unknownLines[0])} lines={unknownLines.map(show)} next={show(C.next)} all={all||read} onDone={()=>setRead(true)}/></div>
   {read&&<><p className="pbu-help">{show(U.tap)}</p>
    <div className="actl-buttons">{unknownButtons.map((b,i)=><Cue key={b.part} on={i===cue}><button type="button" className={`act-btn pbu-btn pbu-btn-${b.part} ${active===i?`pbu-${b.part}`:seen.includes(i)?'pbu-seen':''}`} aria-pressed={active===i} onClick={()=>{setActive(i);onSeen(i)}}>{show(b.label)}</button></Cue>)}</div></>}
   {on&&<p key={on.part} className={`pbu-callout pbu-${on.part}`} role="status">{show(on.pop)}</p>}
   <div className="act-actions actl-nav">{read&&<button type="button" className="act-btn act-btn-go act-btn-big" disabled={!ready} onClick={next}>{show(C.next)}</button>}{read&&!ready&&<span className="act-note">{show(C.tryAll)}</span>}</div>
  </section><aside className="actl-right"><CourtScene active={active} seen={seen} show={show}/></aside></div></div></div>
}
