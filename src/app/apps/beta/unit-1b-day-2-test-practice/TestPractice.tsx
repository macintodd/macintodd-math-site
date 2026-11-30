'use client'
import Link from 'next/link'
import {useCallback,useEffect,useLayoutEffect,useReducer,useRef,useState,useSyncExternalStore} from 'react'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import SkillWelcome,{SkillIdentityFields} from '@/components/practice/SkillWelcome'
import CompletionFlow from '@/components/practice/CompletionFlow'
import {Math as Formula} from '@/components/Math'
import {SketchFrame} from '@/components/StudySketch'
import {installLessonBridge,type LessonMathBoardWindow} from '@/lib/mathboard/lesson-bridge'
import type {CompletionDisplayState} from '@/lib/mathboard/display-mirror'
import {editAnswer} from '@/lib/mathboard/keypad'
import {bank,testTitle,testSlug,testSkill,testInfo,handoutUrl,freshTest,testReducer,testScore,testSnapshot,readTestSnapshot,testStars,fieldNames,givenTex,hintsFor,hintCost,completedProblems,solutionTex} from '@/lib/day2-test-practice'
import ScratchPad from '../../graph-linear/ScratchPad'
import StreakStars from '../function-family-graphs/StreakStars'
import StarRewards from '../function-family-graphs/StarRewards'
import TestGraph from './TestGraph'
import TestDialog from './TestDialog'
const subscribe=()=>()=>{},readDisplay=()=>new URLSearchParams(window.location.search).get('mathboardDisplay')==='1'
export default function TestPractice(){
 const [state,dispatch]=useReducer(testReducer,undefined,freshTest),[revision,setRevision]=useState(0),[scrollY,setScrollY]=useState(0)
 const displayOnly=useSyncExternalStore(subscribe,readDisplay,()=>false),native=typeof window!=='undefined'&&!!(window as LessonMathBoardWindow).MathBoardApplet
 const readonly=useRef(false),interacted=useRef(false),applied=useRef(0),inputs=useRef<(HTMLInputElement|null)[]>([])
 const pendingCaret=useRef<{field:number;index:number;start:number;end:number}|null>(null),applyingCaret=useRef(false),caretRevision=useRef(0)
 const {language,setLanguage,translate:t,displayText}=useWidgetLanguage(),show=displayText??t
 const completionChanged=useCallback((value:CompletionDisplayState)=>dispatch({type:'completion',value}),[])
 useEffect(()=>{const bridge=installLessonBridge(window as LessonMathBoardWindow);readonly.current=bridge.displayOnly;const arm=(e:Event)=>{if(e.isTrusted)interacted.current=true};const events=['pointerdown','keydown','input','click','wheel'];events.forEach(n=>window.addEventListener(n,arm,true));const disconnect=bridge.listen(v=>{const snapshot=readTestSnapshot(v);if(!snapshot)return false;interacted.current=false;dispatch({type:'restore',value:snapshot.customState.state});setLanguage(snapshot.customState.language);setScrollY(snapshot.customState.scrollY);setRevision(n=>n+1);return true});return()=>{disconnect();events.forEach(n=>window.removeEventListener(n,arm,true))}},[setLanguage])
 useEffect(()=>{if(!native)return;let timer:ReturnType<typeof setTimeout>;const scroll=()=>{clearTimeout(timer);timer=setTimeout(()=>setScrollY(Math.round(window.scrollY)),120)};window.addEventListener('scroll',scroll,{passive:true});return()=>{clearTimeout(timer);window.removeEventListener('scroll',scroll)}},[native])
 useEffect(()=>{if(applied.current===revision)return;applied.current=revision;window.scrollTo(0,scrollY)},[revision,scrollY])
 useEffect(()=>{const host=window as LessonMathBoardWindow;if(native&&interacted.current&&!readonly.current&&host.mathBoardLessonBridge?.canPublish())host.MathBoardApplet?.publishState?.(testSnapshot(state,language,scrollY))},[state,language,scrollY,native])
 useEffect(()=>{if(!state.playing||displayOnly||!interacted.current)return;const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;const timer=setTimeout(()=>dispatch({type:'count',value:reduced?10:Math.min(10,state.count+1),playing:!reduced&&state.count<9}),450);return()=>clearTimeout(timer)},[state.playing,state.count,state.countRun,displayOnly,native,revision])
 // Let native typing/selection remain native. Only keypad edits and restores set the caret.
 // Refocusing before React commits the value used to let onFocus overwrite the new caret.
 useLayoutEffect(()=>{
  const pending=pendingCaret.current,restored=caretRevision.current!==revision
  caretRevision.current=revision
  if(!pending&&!restored)return
  pendingCaret.current=null
  if(pending&&(pending.index!==state.index||pending.field!==state.active))return
  const el=inputs.current[state.active];if(!el)return
  applyingCaret.current=true
  if(pending)el.focus({preventScroll:true})
  el.setSelectionRange(pending?.start??state.selection[0],pending?.end??state.selection[1])
  applyingCaret.current=false
 })
 const score=testScore(state),item=state.items[state.index],problem=bank.problems[state.index],stars=testStars(state),all=item.results.every(Boolean),hint=hintsFor(state.index)[state.hintPage]
 const close=()=>dispatch({type:'dialog',value:null}),report=()=>dispatch({type:'report',now:Date.now()})
 const pdf=<a className="dt-download" href={handoutUrl} target="_blank" rel="noopener noreferrer">{show('Download matching blank handout · Form P1')}</a>
 const rememberSelection=(el:HTMLInputElement,field:number)=>{if(!applyingCaret.current&&document.activeElement===el)dispatch({type:'selection',field,selection:[el.selectionStart??el.value.length,el.selectionEnd??el.value.length]})}
 const key=(value:string)=>{
  const el=inputs.current[state.active],focused=el&&document.activeElement===el
  const [start,end]=focused?[el.selectionStart??el.value.length,el.selectionEnd??el.value.length]:state.selection
  const edited=editAnswer(item.answers[state.active],value,start,end)
  pendingCaret.current={field:state.active,index:state.index,start:edited.caret,end:edited.caret}
  dispatch({type:'input',field:state.active,value:edited.value,selection:[edited.caret,edited.caret]})
 }
 const keypad=['7','8','9','+','-','/','4','5','6','(',')','=','1','2','3','x','y','back','0','.',',',...(state.index===6?['C','m']:[]),'clear']
 const tabKey=(event:React.KeyboardEvent<HTMLDivElement>)=>{let tab:number;if(event.key==='Home')tab=0;else if(event.key==='End')tab=1;else if(['ArrowLeft','ArrowRight'].includes(event.key))tab=state.scratchOpen?0:1;else return;event.preventDefault();dispatch({type:'scratch-open',open:tab===1});event.currentTarget.querySelectorAll('button')[tab]?.focus()}
 if(state.scene==='report')return <div className="ffg-report"><CompletionFlow key={`${state.completedAt}-${revision}`} slug={testSlug} name={`${state.first.trim()} ${state.last.trim()}`} hour={state.hour} completedAt={state.completedAt} score={`${score}/10`} stats={[{label:'Problems correct',value:completedProblems(state)},{label:'Answer parts correct',value:state.items.reduce((n,p)=>n+p.results.filter(Boolean).length,0)},{label:'Hints used',value:state.items.reduce((n,p)=>n+p.hints,0)},{label:'Hint deductions',value:state.items.reduce((n,p)=>n+hintCost(p.hints),0)}]} details={testInfo.map(v=>t(v.value))} submissionInstructions={['Submit your paper handout showing your work.','Save this named completion image for manual Classroom submission.']} onReturn={()=>dispatch({type:'return'})} readOnly={displayOnly} mirror={state.completion} onMirrorChange={completionChanged}/></div>
 return <main className={`ffg-app dt-app ${state.scene==='practice'?'dt-practice':''} ${displayOnly?'ffg-display':''}`} inert={displayOnly||undefined}>
 <StarRewards state={stars} restoreRevision={revision}/>
 <header className="ffg-header dt-header"><div><Link href="/apps/beta">{show('← Beta apps')}</Link><div className="ffg-title-row"><h1>{show(testTitle)}</h1><button className="ffg-info-button" type="button" aria-label={t('About this widget')} aria-haspopup="dialog" aria-expanded={state.dialog==='info'} onClick={()=>dispatch({type:'dialog',value:'info'})}>ⓘ</button></div>{pdf}</div>{state.scene!=='welcome'&&<div className="ffg-identity"><strong data-no-translate>{state.first} {state.last}</strong><span>{show('Class hour')} <b data-no-translate>{state.hour}</b></span></div>}</header>
 {state.scene==='welcome'?<SkillWelcome catchphrase="Different clues. One line." subtitle="Write it. Check it. Explain it." skill={testSkill} visual={<TestGraph index={0}/>} goal={<><strong>{show('7 problems · 10 answer parts')}</strong><p>{show('Show your work on the matching handout.')}</p></>} scoreNote={show(testInfo[1].value)}><form onSubmit={e=>{e.preventDefault();dispatch({type:'start'})}}><SkillIdentityFields value={state} onChange={(field,value)=>dispatch({type:'identity',field,value})}/><button className="skill-welcome-start" type="submit">{show('Start Skill Practice')} <span aria-hidden="true">→</span></button></form></SkillWelcome>:<>
 <div className="ffg-progress"><SketchFrame/><StreakStars state={stars}/><div className="ffg-total-correct"><span>{show('Number correct')}</span><strong data-no-translate>{state.correct}</strong></div><div className="ffg-practice-score"><span>{show('Practice score')}</span><strong data-no-translate>{score}<small>/10</small></strong></div><button type="button" onClick={report}>{show('Get grade report')}</button></div>
 <nav className="dt-tabs" aria-label={t('Problems')}>{bank.problems.map((p,i)=><button key={i} type="button" aria-current={state.index===i?'step':undefined} onClick={()=>dispatch({type:'navigate',index:i})}><span>{show('Problem')} {p.number}</span>{state.items[i].results.every(Boolean)&&<span aria-label={t('Correct')}> ✓</span>}</button>)}</nav>
 <section className="dt-workspace"><section className="dt-paper dt-prompt"><SketchFrame/><p className="ffg-eyebrow">{show('FORM P1 · PROBLEM')} {problem.number}</p><h2>{show(problem.prompt)}</h2>{givenTex(state.index)&&<Formula display>{givenTex(state.index)}</Formula>}
 {state.index===1&&<><TestGraph points={state.points} onPoint={x=>dispatch({type:'point',x})} triangle={item.hints>=2} count={10}/><p>{show('Tap an integer point to show or hide coordinates. No hint cost.')}</p></>}
 {state.index===6&&<><p>{show(problem.partA!)}</p><p>{show(problem.partB!)}</p></>}
 {state.index>=2&&state.index<=4&&<p>{show('Use point-slope form on paper, then enter your simplified slope-intercept equation.')}</p>}
 <div className="dt-hint-tools"><div className="dt-hint-summary"><strong>{show('Hints used')}: {item.hints}/3</strong><span>{show('Hint deduction')}: {hintCost(item.hints).toFixed(2)}</span></div><button type="button" onClick={()=>dispatch({type:'hint',page:Math.min(item.hints,2)})}>{show(item.hints===3?'Review hints':'Teaching hint')}<small>{all||item.hints>=2?show('No extra cost'):show('Costs 0.25 points')}</small></button>{item.hints>0&&<button type="button" onClick={()=>dispatch({type:'hint',page:0})}>{show('Review first hint · free')}</button>}
 {state.index===0&&all&&<button type="button" onClick={()=>dispatch({type:'dialog',value:'success'})}>{show('Review graph reminder')}</button>}</div>
 </section><section className="dt-paper dt-entry"><SketchFrame/>
 <div className="dt-work-tabs" role="tablist" aria-label={t('Answer tools')} onKeyDown={tabKey}>
  <button type="button" role="tab" id="dt-answers-tab" aria-controls="dt-answer-panel" aria-selected={!state.scratchOpen} tabIndex={state.scratchOpen?-1:0} onClick={()=>dispatch({type:'scratch-open',open:false})}>{show('Your answers')}</button>
  <button type="button" role="tab" id="dt-scratch-tab" aria-controls="dt-answer-panel" aria-selected={state.scratchOpen} tabIndex={state.scratchOpen?0:-1} onClick={()=>dispatch({type:'scratch-open',open:true})}>{show('Scratch paper')}</button>
 </div>
 <div id="dt-answer-panel" role="tabpanel" aria-labelledby={state.scratchOpen?'dt-scratch-tab':'dt-answers-tab'} className="dt-answer-panel">
 <div className={`dt-fields dt-fields-${fieldNames(state.index).length}`}>{fieldNames(state.index).map((label,j)=><label className="dt-field" key={`${state.index}-${j}`} htmlFor={`dt-answer-${j}`}><span>{show(label)} {state.index===6&&j===1&&<small>{show('(miles)')}</small>}</span><input ref={el=>{inputs.current[j]=el}} id={`dt-answer-${j}`} value={item.answers[j]} className={item.results[j]===true?'dt-right':item.results[j]===false?'dt-wrong':''} inputMode="none" autoComplete="off" spellCheck={false} autoCapitalize="none" aria-describedby="dt-notation" placeholder={state.index===1&&j<2?undefined:state.index===6?(j===0?'C(m)=…':undefined):'y=…'} maxLength={100} onFocus={e=>rememberSelection(e.currentTarget,j)} onSelect={e=>rememberSelection(e.currentTarget,j)} onChange={e=>dispatch({type:'input',field:j,value:e.target.value,selection:[e.target.selectionStart??0,e.target.selectionEnd??0]})} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();dispatch({type:'check'})}}} aria-invalid={item.results[j]===false}/>{item.results[j]!==null&&<small role="status">{show(item.results[j]?'Correct':'Check your work and try again.')}</small>}</label>)}</div>
 <p id="dt-notation" className="dt-notation">{show(state.index===6?'Enter the full function C(m) = … and a numerical distance.':'Enter a complete equation starting with y =. Use / for a fraction.')}</p>
 <div className="dt-tool-area">{state.scratchOpen?<ScratchPad key={`${state.index}-${revision}`} height={300} initialStrokes={item.scratch} initialErase={item.erase} readOnly={displayOnly} onStrokesCommit={strokes=>dispatch({type:'scratch',strokes})} onToolChange={value=>dispatch({type:'erase',value})}/>:<div className="dt-keypad" role="group" aria-label={t('Math keypad')}>{keypad.map(v=><button type="button" key={v} className={`${['x','y','C','m'].includes(v)?'dt-key-variable':['+','-','/','(',')','='].includes(v)?'dt-key-operation':['clear','back'].includes(v)?'dt-key-action':'dt-key-number'} ${v==='clear'&&state.index!==6?'dt-key-wide':''}`} onPointerDown={e=>e.preventDefault()} onClick={()=>key(v)} aria-label={v==='back'?t('Backspace'):v==='clear'?t('Clear answer'):v}>{v==='back'?'⌫':v==='clear'?show('Clear'):v}</button>)}</div>}</div>
 <div className="dt-answer-actions">
 <button className="ffg-primary" type="button" disabled={all} onClick={()=>dispatch({type:'check'})}>{show(all?'Problem correct':'Check answers')}</button><p className="dt-feedback" aria-live="polite">{show(all?'Correct! Keep your work on the handout.':item.results.some(v=>v===false)?'Check the highlighted answers. Correct parts keep their credit.':'')}</p></div></div>
 </section></section>
 <div className="dt-bottom"><button type="button" disabled={state.index===0} onClick={()=>dispatch({type:'navigate',index:state.index-1})}>{show('← Previous problem')}</button>{completedProblems(state)===7&&<span className="dt-all-correct" role="status">{show('All seven problems are correct! Get your grade report when you are ready.')}</span>}{state.index<6?<button type="button" onClick={()=>dispatch({type:'navigate',index:state.index+1})}>{show('Next problem →')}</button>:<button type="button" onClick={report}>{show('Get grade report')}</button>}</div>
 </>}
 <TestDialog open={state.dialog!==null} title={state.dialog==='info'?'About this widget':state.dialog==='success'?'Your equation makes this graph':'A next step for your paper'} onClose={close} readOnly={displayOnly}>
 {state.dialog==='info'?<><ul>{testInfo.map(v=><li key={v.label}><strong>{show(v.label)}:</strong> {show(v.value)}</li>)}</ul>{pdf}</>:state.dialog==='success'?<><Formula display>{solutionTex(0)}</Formula><p>{show('Start at the y-intercept. Move right seven units, then up three units to a second point.')}</p><TestGraph index={0} triangle count={state.count}/><button type="button" onClick={()=>dispatch({type:'count',value:0,playing:true,restart:true})}>{show('Replay slope count')}</button></>:state.dialog==='hint'?<><p className="dt-large-hint">{show(hint.text)}</p>{hint.math&&<Formula display>{hint.math}</Formula>}{state.index===1&&state.hintPage>=1&&<TestGraph triangle count={state.count}/>}<p>{show('Hint deduction for this problem')}: {hintCost(item.hints).toFixed(2)} / 0.50</p><div className="dt-hint-nav">{state.hintPage>0&&<button type="button" onClick={()=>dispatch({type:'hint',page:state.hintPage-1})}>{show('Previous hint · free')}</button>}{state.hintPage<2&&<button type="button" onClick={()=>dispatch({type:'hint',page:state.hintPage+1})}>{show('Next hint')} · {all||item.hints>=state.hintPage+2||item.hints>=2?show('No extra cost'):show('Costs 0.25 points')}</button>}</div></>:null}
 </TestDialog>
 </main>
}
