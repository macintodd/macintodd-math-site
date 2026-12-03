'use client'
import {forwardRef,useImperativeHandle,useCallback,useEffect,useLayoutEffect,useRef,type ReactNode,type KeyboardEvent} from 'react'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {SketchFrame} from '@/components/StudySketch'

type Boxes={question:DOMRect;tabs:DOMRect;panel:DOMRect}
/** One question/ink tree in both layouts. Only local user toggles animate, never restores. */
export type WorkspaceHandle={showScratch:()=>void}
export default forwardRef<WorkspaceHandle,{question:ReactNode;answers:ReactNode;scratch:ReactNode;scratchOpen:boolean;onScratchChange:(open:boolean)=>void;readOnly:boolean;resetKey:string;onHint:()=>void;onSolution:()=>void;solution?:ReactNode}>(function ReviewWorkspace({question,answers,scratch,scratchOpen,onScratchChange,readOnly,resetKey,onHint,onSolution,solution},handle){
 const stage=useRef<HTMLDivElement>(null),questionRef=useRef<HTMLElement>(null),tabs=useRef<HTMLDivElement>(null),answerRef=useRef<HTMLElement>(null),scratchRef=useRef<HTMLElement>(null)
 const pending=useRef<Boxes|null>(null),running=useRef<Animation[]>([]),previousKey=useRef(resetKey)
 const {translate:t,displayText}=useWidgetLanguage(),show=displayText??t
 const stop=useCallback(()=>{for(const animation of running.current)animation.cancel();running.current=[]},[])
 function choose(open:boolean){
  if(readOnly||open===scratchOpen)return
  const q=questionRef.current,tools=tabs.current,panel=scratchOpen?scratchRef.current:answerRef.current
  pending.current=q&&tools&&panel?{question:q.getBoundingClientRect(),tabs:tools.getBoundingClientRect(),panel:panel.getBoundingClientRect()}:null
  stop();onScratchChange(open)
 }
 useImperativeHandle(handle,()=>({showScratch:()=>choose(true)}))
 function keys(event:KeyboardEvent<HTMLDivElement>){
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)||readOnly)return
  event.preventDefault();const open=event.key==='End'?true:event.key==='Home'?false:!scratchOpen
  choose(open);event.currentTarget.querySelectorAll<HTMLButtonElement>('[role=tab]')[open?1:0]?.focus()
 }
 useLayoutEffect(()=>{
  if(previousKey.current!==resetKey){previousKey.current=resetKey;pending.current=null;stop()}
  const element=stage.current;if(!element)return
  const bar=element.closest('.bt-widget')?.querySelector('.bt-language-bar'),score=element.closest('.apt-app')?.querySelector('.apt-score')
  const offset=(bar?.getBoundingClientRect().height??37)+(score?.getBoundingClientRect().height??65)+12
  element.style.setProperty('--apt-workspace-offset',`${offset}px`);element.style.scrollMarginTop=`${offset}px`
  const before=pending.current;pending.current=null
  if(!before)return
  // Anchor the working surface below the sticky score; the rest of the page stays accessible.
  window.scrollTo({top:Math.max(0,element.getBoundingClientRect().top+window.scrollY-offset),behavior:'instant'})
  if(readOnly||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const move=(node:HTMLElement|null,from:DOMRect,fade=false)=>{
   if(!node)return;const to=node.getBoundingClientRect();if(!from.width||!from.height||!to.width||!to.height)return
   const animation=node.animate([
    {transformOrigin:'0 0',transform:`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${from.width/to.width},${from.height/to.height})`,opacity:fade?.5:1},
    {transformOrigin:'0 0',transform:'none',opacity:1},
   ],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'})
   running.current.push(animation);animation.onfinish=()=>{running.current=running.current.filter(a=>a!==animation);animation.cancel()}
  }
  move(questionRef.current,before.question);move(tabs.current,before.tabs);move(scratchOpen?scratchRef.current:answerRef.current,before.panel,true)
 },[scratchOpen,resetKey,readOnly,stop])
 useEffect(()=>()=>{for(const animation of running.current)animation.cancel()},[])
 useEffect(()=>{
  const element=stage.current;if(!element)return
  const bar=element.closest('.bt-widget')?.querySelector('.bt-language-bar'),score=element.closest('.apt-app')?.querySelector('.apt-score')
  const resize=new ResizeObserver(()=>{const offset=(bar?.getBoundingClientRect().height??37)+(score?.getBoundingClientRect().height??65)+12;element.style.setProperty('--apt-workspace-offset',`${offset}px`);element.style.scrollMarginTop=`${offset}px`})
  if(bar)resize.observe(bar);if(score)resize.observe(score)
  return()=>resize.disconnect()
 },[])
 return <div ref={stage} className={`apt-layout ${scratchOpen?'apt-layout-scratch':''}`}>
  <section ref={questionRef} className="apt-sheet apt-question"><SketchFrame/>{question}</section>
  <div ref={tabs} className="apt-workspace-tools"><div className="apt-answer-tabs" role="tablist" aria-label={t('Answer workspace')} onKeyDown={keys}>
   <button type="button" role="tab" id="apt-answer-tab" aria-controls="apt-answer-panel" aria-selected={!scratchOpen} tabIndex={scratchOpen?-1:0} onClick={()=>choose(false)}><span aria-hidden="true">{scratchOpen?'← ':''}</span>{show('Answer choices')}</button>
   <button type="button" role="tab" id="apt-scratch-tab" aria-controls="apt-scratch-panel" aria-selected={scratchOpen} tabIndex={scratchOpen?0:-1} onClick={()=>choose(true)}>{show('Scratch paper')}</button>
  </div><div className="apt-help-tools"><button type="button" onClick={onHint} disabled={readOnly}>{show('Hint')}</button><button type="button" onClick={onSolution} disabled={readOnly}>{show('Solution')}</button></div></div>
  <section ref={answerRef} className="apt-sheet apt-answer" role="tabpanel" id="apt-answer-panel" aria-labelledby="apt-answer-tab" hidden={scratchOpen}><SketchFrame/>{answers}</section>
  <section ref={scratchRef} className={`apt-sheet apt-scratch ${solution?'apt-showing-solution':''}`} role="tabpanel" id="apt-scratch-panel" aria-labelledby="apt-scratch-tab" hidden={!scratchOpen}><SketchFrame/><div className="apt-student-ink" hidden={!!solution}>{scratch}</div>{!solution&&<div className="apt-scratch-help"><button type="button" onClick={onHint} disabled={readOnly}>{show('Hint')}</button><button type="button" onClick={onSolution} disabled={readOnly}>{show('Solution')}</button></div>}{solution}</section>
 </div>
})
