'use client'
import {useCallback,useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import {Math as Formula} from '@/components/Math'
import SkillWelcome from '@/components/practice/SkillWelcome'
import CompletionFlow from '@/components/practice/CompletionFlow'
import LocalResumeConfirm from '@/components/practice/LocalResumeConfirm'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {loadProgress,saveProgress,clearProgress} from '@/lib/local-progress'
import {installLessonBridge,type LessonMathBoardWindow} from '@/lib/mathboard/lesson-bridge'
import type {CompletionDisplayState} from '@/lib/mathboard/display-mirror'
import {warmupSlug as slug,warmupTitle,warmupSkill,warmupInfo,warmupQuestions,gradeWarmup} from '@/lib/transformation-warmup'
import WarmupGraph from './Graph'
type Field='first'|'last'|'answer'
type Session={version:1;scene:'welcome'|'questions'|'report';first:string;last:string;hour:string;answers:string[];current:number;startedAt:number;endedAt:number;active:Field;info:boolean;confirm:'stop'|'resume'|null;notice:string;completion:CompletionDisplayState|null}
const fresh=():Session=>({version:1,scene:'welcome',first:'',last:'',hour:'',answers:['','','','',''],current:0,startedAt:0,endedAt:0,active:'first',info:false,confirm:null,notice:'',completion:null})
function valid(v:unknown):v is Session{if(!v||typeof v!=='object')return false;const s=v as Session;return s.version===1&&['welcome','questions','report'].includes(s.scene)&&typeof s.first==='string'&&typeof s.last==='string'&&typeof s.hour==='string'&&Array.isArray(s.answers)&&s.answers.length===5&&s.answers.every(a=>typeof a==='string'&&a.length<=240)&&Number.isInteger(s.current)&&s.current>=0&&s.current<5&&Number.isFinite(s.startedAt)&&Number.isFinite(s.endedAt)&&['first','last','answer'].includes(s.active)}
export default function Warmup(){
 const [s,setS]=useState<Session>(fresh),[saved,setSaved]=useState<Session|null>(null),[external,setExternal]=useState(false)
 const {language,setLanguage}=useWidgetLanguage(),dirty=useRef(false),restored=useRef(false),sRef=useRef(s),infoDialog=useRef<HTMLDialogElement>(null),firstRef=useRef<HTMLInputElement>(null),lastRef=useRef<HTMLInputElement>(null),answerRef=useRef<HTMLTextAreaElement>(null),infoButton=useRef<HTMLButtonElement>(null)
 const caret=useRef({start:0,end:0}),imageSaved=useRef(false),lastLanguage=useRef(language)
 useEffect(()=>{sRef.current=s},[s])
 const change=useCallback((patch:Partial<Session>)=>{dirty.current=true;imageSaved.current=false;setS(old=>({...old,...patch}))},[])
 useEffect(()=>{
  const bridge=installLessonBridge(window as LessonMathBoardWindow)
  const unlisten=bridge.listen(raw=>{
   const envelope=raw as {customState?:{widget?:string;state?:Session;saved?:Session|null;language?:'en'|'es'}}
   const data=envelope?.customState
   if(data?.widget!==slug||!valid(data.state))return false
   restored.current=true;dirty.current=false;setS(data.state);setSaved(valid(data.saved)?data.saved:null);sRef.current=data.state;setExternal(bridge.displayOnly);if(data.language)setLanguage(data.language);return true
  })
  let active=true
  void Promise.resolve().then(()=>{if(!active)return;setExternal(bridge.displayOnly);if(!restored.current&&!bridge.displayOnly){const local=loadProgress<Session>(slug);if(local&&valid(local.data)){setSaved(local.data);setS(old=>({...old,first:local.data.first,last:local.data.last,hour:local.data.hour}))}}})
  return ()=>{active=false;unlisten()}
 },[setLanguage])
 const grades=s.answers.map((a,i)=>gradeWarmup(i,a)),total=grades.reduce((n,g)=>n+g.points,0),answered=s.answers.filter(a=>a.trim()).length,review=grades.filter(g=>g.review).length
 useEffect(()=>{
  if((!dirty.current&&lastLanguage.current===language)||external)return;lastLanguage.current=language;dirty.current=false
  const bridge=installLessonBridge(window as LessonMathBoardWindow),mb=(window as LessonMathBoardWindow).MathBoardApplet
  if(bridge.canPublish()&&mb?.publishState)mb.publishState({score:total,maxScore:10,isComplete:!!s.completion?.record&&!!s.completion.confidence&&!!s.completion.difficulty,totalItems:5,answeredItems:answered,scoreDisplay:`${total}/10 (suggested)`,extraData:{teacherReviewCount:review,loginTime:s.startedAt,completionTime:s.endedAt},customState:{widget:slug,state:s,saved,language}})
  if(s.startedAt&&!imageSaved.current&&s.scene!=='welcome')saveProgress(slug,s)
 },[s,saved,language,total,answered,review,external])
 useEffect(()=>{const d=infoDialog.current;if(s.info&&!d?.open)d?.showModal();if(!s.info&&d?.open){d.close();infoButton.current?.focus()}},[s.info])
 const mirror=useCallback((completion:CompletionDisplayState)=>{if(JSON.stringify(sRef.current.completion)!==JSON.stringify(completion))change({completion})},[change])
 function capture(el:HTMLInputElement|HTMLTextAreaElement){caret.current={start:el.selectionStart??el.value.length,end:el.selectionEnd??el.value.length}}
 function activate(field:Field,el:HTMLInputElement|HTMLTextAreaElement){capture(el);change({active:field})}
 function edit(value:string){if(s.active==='answer'){const a=[...s.answers];a[s.current]=value;change({answers:a,endedAt:0,completion:null})}else change({[s.active]:value})}
 function key(value:string){
  const el=s.active==='answer'?answerRef.current:s.active==='first'?firstRef.current:lastRef.current;if(!el)return
  const text=el.value,start=el.selectionStart??caret.current.start,end=el.selectionEnd??caret.current.end
  if(value==='←'||value==='→'){const pos=Math.max(0,Math.min(text.length,(value==='←'?start-1:end+1)));el.focus();el.setSelectionRange(pos,pos);caret.current={start:pos,end:pos};return}
  let next=text,pos=start
  if(value==='Clear'){next='';pos=0}else if(value==='⌫'){next=text.slice(0,start===end?Math.max(0,start-1):start)+text.slice(end);pos=start===end?Math.max(0,start-1):start}else{const insertion=value==='Space'?' ':value;next=text.slice(0,start)+insertion+text.slice(end);pos=start+insertion.length}
  const limit=s.active==='answer'?240:40;if(next.length>limit)return
  edit(next);requestAnimationFrame(()=>{el.focus({preventScroll:true});el.setSelectionRange(pos,pos);caret.current={start:pos,end:pos}})
 }
 function keyboard(){return <section className="tw-keyboard" aria-label="On-screen keyboard"><div className="tw-alpha">{['qwertyuiop','asdfghjkl','zxcvbnm'].map(row=><div key={row}>{[...row].map(letter=><button key={letter} type="button" onPointerDown={e=>e.preventDefault()} onClick={()=>key(letter)} data-no-translate>{letter}</button>)}</div>)}<div>{['←','Space','→','⌫','Clear'].map(k=><button className={k==='Clear'?'clear':k==='⌫'?'delete':''} type="button" key={k} onPointerDown={e=>e.preventDefault()} onClick={()=>key(k)} aria-label={k==='←'?'Move cursor left':k==='→'?'Move cursor right':k==='⌫'?'Delete previous character':k}>{k}</button>)}</div></div><div className="tw-numbers">{['7','8','9','4','5','6','1','2','3','−','0','.'].map(k=><button className={k==='Clear'?'clear':k==='⌫'?'delete':''} key={k} type="button" onPointerDown={e=>e.preventDefault()} onClick={()=>key(k)} aria-label={k==='⌫'?'Delete previous character':k}>{k}</button>)}</div></section>}
 function start(){if(!s.first.trim()||!s.last.trim()||!s.hour){change({notice:'Enter your first name, last name and class hour.'});return}clearProgress(slug);setSaved(null);change({...fresh(),first:s.first.trim(),last:s.last.trim(),hour:s.hour,scene:'questions',startedAt:Date.now(),active:'answer'})}
 function stop(){const data={...sRef.current,confirm:null};if(!saveProgress(slug,data)){change({confirm:null,notice:'This browser could not save progress. Keep this page open until you finish.'});return}setSaved(data);change({scene:'welcome',confirm:null,notice:'Progress saved on this iPad. Resume within 7 days.'})}
 function resume(){if(!saved)return;const local=loadProgress<Session>(slug);if(!local||!valid(local.data)){setSaved(null);change({confirm:null,notice:'This saved warm-up has expired or is unavailable. Start a new warm-up.'});return}change({...local.data,confirm:null,notice:'',info:false});setSaved(null)}
 function navigation(i:number){change({current:i,active:'answer',notice:''});caret.current={start:s.answers[i].length,end:s.answers[i].length};requestAnimationFrame(()=>{const el=answerRef.current;if(el){el.focus({preventScroll:true});el.setSelectionRange(s.answers[i].length,s.answers[i].length)}})}
 const identity={first:s.first,last:s.last,hour:s.hour},name=`${s.first} ${s.last}`.trim()
 const dialogs=<>{s.confirm&&<LocalResumeConfirm kind={s.confirm} identity={saved??identity} onNo={()=>change({confirm:null})} onYes={s.confirm==='stop'?stop:resume}/>}<dialog ref={infoDialog} className="tw-info" onCancel={e=>{e.preventDefault();change({info:false})}} aria-label="About this widget"><h2>About this widget</h2><ul>{warmupInfo.map(b=><li key={b.label}><b>{b.label}: </b>{b.value}</li>)}</ul><button onClick={()=>change({info:false})}>Close information</button></dialog></>
 if(s.scene==='report')return <div className="tw-root" inert={external?true:undefined}><CompletionFlow slug={slug} name={name} hour={s.hour} completedAt={s.endedAt} timing={{startedAt:s.startedAt,endedAt:s.endedAt}} score={`${total}/10 · suggested`} stats={[{label:'Answered',value:`${answered}/5`},{label:'Teacher review',value:review}]} headline={['Suggested score — your teacher makes the final decision.']} details={s.answers.flatMap((answer,i)=>[`Question ${i+1} · ${grades[i].points}/2${grades[i].review?' · TEACHER REVIEW':''}`,`Response: ${answer}`,grades[i].reason])} onReturn={()=>change({scene:'questions',active:'answer'})} onSave={()=>change({confirm:'stop'})} onImageSaved={()=>{imageSaved.current=true;clearProgress(slug)}} readOnly={external} mirror={s.completion} onMirrorChange={mirror}/>{dialogs}</div>
 const question=warmupQuestions[s.current]
 return <main className="tw-root study-page" inert={external?true:undefined}>
 <header className="tw-heading"><div><Link href="/apps?category=Warm-ups">← Warm-ups</Link><h1>{warmupTitle} <button ref={infoButton} className="tw-info-button" aria-label="About this widget" onClick={()=>change({info:true})}>i</button></h1></div>{s.scene!=='welcome'&&<aside><strong data-no-translate>{name}</strong><span>Class hour <span data-no-translate>{s.hour}</span> · <span data-no-translate>{answered}/5</span> answered</span><button onClick={()=>change({confirm:'stop'})}>Stop & resume later</button></aside>}</header>
 {s.scene==='welcome'?<><SkillWelcome catchphrase="Small moves. Clear explanations." skill={warmupSkill} visual={<WarmupGraph/>} goal={<p>Answer all five questions.<br/>Describe the movement precisely.</p>} scoreNote="2 points per problem. A completed answer earns at least 1 point. Your exact words appear on the record for teacher review.">
 <div className="skill-welcome-fields">{(['first','last'] as const).map(field=><label key={field}>{field==='first'?'First name':'Last name'}<input ref={field==='first'?firstRef:lastRef} value={s[field]} maxLength={40} inputMode="none" autoComplete="off" onFocus={e=>activate(field,e.currentTarget)} onSelect={e=>capture(e.currentTarget)} onChange={e=>change({[field]:e.target.value})}/></label>)}<label>Class hour<select value={s.hour} onChange={e=>change({hour:e.target.value})}><option value="">—</option>{[1,2,3,4,5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label></div>
 <div className="tw-actions"><button className="primary" onClick={start}>Start Skill Practice</button>{saved&&<button onClick={()=>change({first:saved.first,last:saved.last,hour:saved.hour,confirm:'resume'})}>Resume saved warm-up</button>}</div>
 </SkillWelcome>{keyboard()}</>:<>
 <nav className="tw-nav" aria-label="Question navigation">{s.answers.map((a,i)=><button type="button" key={i} aria-current={s.current===i?'step':undefined} onClick={()=>navigation(i)}><span data-no-translate>{i+1}</span>{a.trim()?' ✓':''}</button>)}<button className="tw-submit" onClick={()=>answered<5?change({notice:'Answer all five questions before finishing.'}):change({scene:'report',endedAt:s.endedAt||Date.now(),notice:''})}>Finish & reflect</button></nav>
 <div className="tw-work"><section className="tw-question"><p className="tw-eyebrow">Question <span data-no-translate>{s.current+1} / 5</span></p><h2>{question.prompt}</h2>{question.formula&&<div className="tw-formula"><Formula>{question.formula}</Formula></div>}{'graph' in question?<><WarmupGraph kind={question.graph}/><p className="tw-legend"><span>┄ Dashed: original f</span><span>━ Solid: new g</span></p></>:<p>Work without a calculator.</p>}{s.current<4&&<p className="tw-reminder">Use a movement word, a direction, and a number of units.</p>}</section>
 <section className="tw-answer"><label htmlFor="warmup-answer">{s.current===4?<Formula>{'g(3)='}</Formula>:'Describe the transformation:'}</label><textarea id="warmup-answer" ref={answerRef} value={s.answers[s.current]} inputMode="none" maxLength={240} placeholder={s.current===4?'Enter the value':'Write your answer here'} onFocus={e=>activate('answer',e.currentTarget)} onSelect={e=>capture(e.currentTarget)} onChange={e=>{const a=[...s.answers];a[s.current]=e.target.value;change({answers:a,active:'answer',endedAt:0,completion:null})}}/>{keyboard()}<div className="tw-actions"><button disabled={s.current===0} onClick={()=>navigation(s.current-1)}>Previous</button><button className="primary" onClick={()=>s.current<4?navigation(s.current+1):answered<5?change({notice:'Answer all five questions before finishing.'}):change({scene:'report',endedAt:s.endedAt||Date.now(),notice:''})}>{s.current===4?'Finish & reflect':'Next question'}</button></div><p className="tw-small">You can visit any question and edit your answers before finishing.</p></section></div></>}
 {s.notice&&<p role="alert" className="tw-notice">{s.notice}</p>}{dialogs}
 </main>
}
