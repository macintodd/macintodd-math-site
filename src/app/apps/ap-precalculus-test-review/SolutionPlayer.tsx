'use client'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import type {ReviewQuestion} from '@/lib/ap-test-review'
import {helpFor,type HelpView} from '@/lib/ap-test-review-help'
import PenEquation from './PenEquation'
export default function SolutionPlayer({q,view,playing,run,onStep,onPlay,onReplay,onRead,onClose,math,readOnly}:{q:ReviewQuestion;view:HelpView;playing:boolean;run:number;onStep:(step:number)=>void;onPlay:()=>void;onReplay:()=>void;onRead:()=>void;onClose:()=>void;math:(tex:string)=>string;readOnly:boolean}){
 const {translate:t,displayText}=useWidgetLanguage(),show=displayText??t,steps=helpFor(q).steps,index=Math.min(view.step,steps.length-1)
 return <section className="apt-solution-player" aria-label={t('Worked solution replay')}>
 <header><div><strong>{show('Worked solution')}</strong><span>{show('Step')} {index+1} / {steps.length}</span></div><button type="button" onClick={onClose} disabled={readOnly}>{show('My scratch work')}</button></header>
 <div className="apt-solution-paper" role="group" aria-label={t('Written solution steps')}>
 <div className="apt-current-step" key={index}><h3>{show(steps[index].label)}</h3><PenEquation tex={math(steps[index].tex)} playing={playing} elapsed={view.elapsed} startedAt={view.startedAt} run={`${run}-${index}`}/></div>
 {index===steps.length-1&&<p className="apt-solution-reason">{show(q.reason)}</p>}
 </div>
 <footer><button type="button" disabled={readOnly||index===0} onClick={()=>onStep(index-1)}>{show('Previous step')}</button><button type="button" className="apt-primary" disabled={readOnly} onClick={onPlay}>{show(playing?'Pause':'Play')}</button><button type="button" disabled={readOnly||index===steps.length-1} onClick={()=>onStep(index+1)}>{show('Next step')}</button><button type="button" disabled={readOnly} onClick={onReplay}>{show('Replay')}</button><button type="button" disabled={readOnly} onClick={onRead}>{show('Read all steps')}</button></footer>
 </section>
}
