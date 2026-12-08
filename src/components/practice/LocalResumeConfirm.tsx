'use client'
import {useEffect,useId,useRef} from 'react'
import {useWidgetLanguage} from './BilingualWidget'
import './local-resume-confirm.css'

/** Explicit confirmation for local-only saves. Escape always cancels, never stops/resumes. */
/** message replaces the stop warning when the activity can also resume elsewhere (e.g. a MathBoard-connected save). */
export default function LocalResumeConfirm({kind,identity,message,onYes,onNo}:{kind:'stop'|'resume';identity?:{first:string;last:string;hour:string};message?:string;onYes:()=>void;onNo:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),heading=useId(),{translate:t,displayText}=useWidgetLanguage(),show=displayText??t
 useEffect(()=>{const el=dialog.current,previous=document.activeElement;if(el&&!el.open)el.showModal();return()=>{el?.close();if(previous instanceof HTMLElement&&previous.isConnected)previous.focus()}},[])
 return <dialog className="local-resume-confirm" ref={dialog} aria-labelledby={heading} onCancel={e=>{e.preventDefault();onNo()}}>
  <h2 id={heading}>{show(kind==='stop'?'Are you sure?':'Is this you?')}</h2>
  {kind==='stop'?<p>{show(message??'You may only resume on this iPad, using the same browser. Your work will be saved for 7 days from the first save.')}</p>:<><p>{show('Check the saved first name, last name and class hour before resuming.')}</p><dl><dt>{show('First name')}</dt><dd data-no-translate>{identity?.first}</dd><dt>{show('Last name')}</dt><dd data-no-translate>{identity?.last}</dd><dt>{show('Class hour')}</dt><dd data-no-translate>{identity?.hour}</dd></dl></>}
  <div><button type="button" autoFocus onClick={onNo}>{show(kind==='stop'?'No, keep working':'No, this is not me')}</button><button type="button" className="local-resume-yes" onClick={onYes}>{show(kind==='stop'?'Yes, stop & save':'Yes, resume my work')}</button></div>
 </dialog>
}
