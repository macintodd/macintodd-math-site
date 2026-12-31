'use client'
import {useEffect,useId,useRef} from 'react'
import '@/components/practice/local-resume-confirm.css'

/* Saved practice on shared iPads (teacher, Dec 31 2026). Each access code has its own save on the iPad, so one student never
   lands in another student's work, and several students can each keep a save on the same iPad. Practice without a code
   (and teacher practice) uses the activity's one shared save, and resuming it asks "Is this you?" with the saved name.
   Resuming without a code never carries a code along: that practice continues unlogged (no scores sent). */
export function practiceKey(slug:string,identity:{code?:string}){return identity.code?`${slug}~${identity.code}`:slug}

/** "Resume saved practice" without a code entered: I have a code / I don't have a code. */
export function ResumeChoice({show,onCode,onNoCode,onCancel}:{show:(s:string)=>string;onCode:()=>void;onNoCode:()=>void;onCancel:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),heading=useId()
 useEffect(()=>{const el=dialog.current;if(el&&!el.open)el.showModal();return()=>el?.close()},[])
 return <dialog className="local-resume-confirm resume-choice" ref={dialog} aria-labelledby={heading} onCancel={e=>{e.preventDefault();onCancel()}}>
  <h2 id={heading}>{show('Do you have an access code?')}</h2>
  <p>{show('With your code, your saved practice counts and your scores are recorded.')}</p>
  <div><button type="button" onClick={onNoCode}>{show('I don’t have a code')}</button><button type="button" className="local-resume-yes" autoFocus onClick={onCode}>{show('I have a code')}</button></div>
 </dialog>
}
