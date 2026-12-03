'use client'
import {useEffect,useRef} from 'react'
import {Math as Formula} from '@/components/Math'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import type {ReviewQuestion} from '@/lib/ap-test-review'
import {helpFor,type HelpView} from '@/lib/ap-test-review-help'
export default function TeachingDialog({q,view,onHint,onSolution,onClose,math,readOnly}:{q:ReviewQuestion;view:HelpView;onHint:(page:number)=>void;onSolution:()=>void;onClose:()=>void;math:(tex:string)=>string;readOnly:boolean}){
 const ref=useRef<HTMLDialogElement>(null),opener=useRef<HTMLElement|null>(null),{translate:t,displayText}=useWidgetLanguage(),show=displayText??t,open=view.mode==='hint'||view.mode==='steps',help=helpFor(q)
 useEffect(()=>{const el=ref.current;if(open&&!el?.open){opener.current=document.activeElement as HTMLElement;el?.showModal()}if(!open&&el?.open){el.close();if(!readOnly){const source=opener.current;source?.isConnected&&source.getClientRects().length?source.focus():document.getElementById('apt-scratch-tab')?.focus()}}},[open,readOnly])
 useEffect(()=>{const el=ref.current;return()=>el?.close()},[])
 return <dialog ref={ref} className="apt-teaching-dialog" aria-labelledby="apt-teaching-title" inert={readOnly||undefined} onCancel={e=>{e.preventDefault();if(!readOnly)onClose()}}><header><h2 id="apt-teaching-title">{show(view.mode==='hint'?'A hint for your next step':'Worked solution')}</h2><button type="button" aria-label={t('Close explanation')} onClick={onClose} disabled={readOnly}>×</button></header>
 {view.mode==='hint'?<><p className="apt-hint-number">{show('Hint')} {view.hint+1} / {help.hints.length}</p><p className="apt-hint-copy">{show(help.hints[view.hint])}</p><p>{show('Help use is recorded. There is no scoring penalty.')}</p><div className="apt-help-actions">{view.hint>0&&<button type="button" onClick={()=>onHint(view.hint-1)} disabled={readOnly}>{show('Previous hint')}</button>}{view.hint<help.hints.length-1&&<button type="button" onClick={()=>onHint(view.hint+1)} disabled={readOnly}>{show('Another hint')}</button>}<button type="button" onClick={onSolution} disabled={readOnly}>{show('Watch the solution')}</button></div></>:<><ol className="apt-written-steps">{help.steps.map((step,i)=><li key={i}><h3>{show(step.label)}</h3><Formula display>{math(step.tex)}</Formula></li>)}</ol><p>{show(q.reason)}</p><h3>{show('Correct answer')}</h3><Formula display>{math(q.choices[q.answer])}</Formula></>}
 <button className="apt-primary" type="button" onClick={onClose} disabled={readOnly}>{show(view.mode==='steps'?'Back to the replay':'Back to my work')}</button></dialog>
}
