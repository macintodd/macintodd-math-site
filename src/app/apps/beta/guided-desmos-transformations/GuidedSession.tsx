'use client'
import {useCallback,useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import SkillWelcome,{SkillIdentityFields} from '@/components/practice/SkillWelcome'
import CompletionFlow from '@/components/practice/CompletionFlow'
import LocalResumeConfirm from '@/components/practice/LocalResumeConfirm'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {clearProgress,loadProgress,saveProgress} from '@/lib/local-progress'
import {installLessonBridge,type LessonMathBoardWindow} from '@/lib/mathboard/lesson-bridge'
import type {CompletionDisplayState} from '@/lib/mathboard/display-mirror'
import {translateGuidedFrame} from './frame-language'
import {guidedTitle,guidedSkill,guidedInfo,guidedSections,normalizeGuidedProgress,type GuidedEngine} from '@/lib/guided-desmos-info'
const slug='beta/guided-desmos-transformations',saveSlug='guided-desmos-transformations'
type Engine=GuidedEngine
type Identity={first:string;last:string;hour:string}
type Session={identity:Identity;scene:'welcome'|'practice'|'report';startedAt:number;endedAt:number;legacyTiming:boolean;completion:CompletionDisplayState|null;confirm:'stop'|'resume'|null;info:boolean;notice:string}
type Snapshot=Engine&{session?:Session;language?:'en'|'es'}
const emptyEngine=():Engine=>({version:2,index:0,store:{},tab:'desmos'})
const fresh=():Session=>({identity:{first:'',last:'',hour:''},scene:'welcome',startedAt:0,endedAt:0,legacyTiming:false,completion:null,confirm:null,info:false,notice:''})
function usable(data:unknown):data is Snapshot{if(!data||typeof data!=='object')return false;const d=data as Snapshot;return !!d.store&&typeof d.store==='object'&&Number.isInteger(d.index)&&d.index>=0}
export default function GuidedSession(){
 const [s,setS]=useState<Session>(fresh),[engine,setEngine]=useState<Engine>(emptyEngine),[saved,setSaved]=useState<Snapshot|null>(null),[external,setExternal]=useState(false),[mounted,setMounted]=useState(false),[frameLoad,setFrameLoad]=useState(0)
 const frame=useRef<HTMLIFrameElement>(null),dialog=useRef<HTMLDialogElement>(null),engineRef=useRef(engine),sessionRef=useRef(s),dirty=useRef(false),restored=useRef(false),ready=useRef(false),imageSaved=useRef(false),frameSources=useRef(new WeakMap<Text,{english:string;rendered:string}>())
 const {language,setLanguage,translate:t}=useWidgetLanguage(),lastLanguage=useRef(language)
 useEffect(()=>{engineRef.current=engine;sessionRef.current=s},[s,engine])
 const change=useCallback((patch:Partial<Session>)=>{dirty.current=true;imageSaved.current=false;setS(old=>({...old,...patch}))},[])
 const sendEngine=useCallback((data:Engine)=>{frame.current?.contentWindow?.postMessage({type:'guided-restore',snapshot:{customState:data}},location.origin)},[])
 useEffect(()=>{
  const bridge=installLessonBridge(window as LessonMathBoardWindow)
  const stop=bridge.listen(raw=>{const incoming=(raw as {customState?:Snapshot})?.customState;if(!usable(incoming))return false;const data=normalizeGuidedProgress(incoming);dirty.current=false;restored.current=true;setExternal(bridge.displayOnly);engineRef.current=data;setEngine(data);const session=data.session??{...fresh(),scene:'practice' as const,legacyTiming:true};sessionRef.current=session;setS(session);if(data.language)setLanguage(data.language);setMounted(true);if(ready.current)sendEngine(data);return true})
  let active=true
  void Promise.resolve().then(()=>{if(!active)return;setExternal(bridge.displayOnly);if(!restored.current&&!bridge.displayOnly){const local=loadProgress<Snapshot>(saveSlug);if(local&&usable(local.data)){setSaved(normalizeGuidedProgress(local.data));if(local.data.session?.identity)setS(old=>({...old,identity:local.data.session!.identity}))}}})
  return()=>{active=false;stop()}
 },[sendEngine,setLanguage])
 useEffect(()=>{
  function receive(event:MessageEvent){if(event.origin!==location.origin||event.source!==frame.current?.contentWindow)return
   if(event.data?.type==='guided-ready'){ready.current=true;sendEngine(engineRef.current);return}
   if(external)return
   if(event.data?.type==='guided-pause'){change({confirm:'stop'});return}
   if(event.data?.type!=='guided-state'||!usable(event.data.snapshot?.customState))return
   const data=event.data.snapshot.customState as Engine;engineRef.current=data;dirty.current=true;imageSaved.current=false;setEngine(data);setS(old=>({...old,endedAt:0,completion:null}))
  }
  window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive)
 },[change,external,sendEngine])
 useEffect(()=>{if(frame.current&&frameLoad)return translateGuidedFrame(frame.current,language,frameSources.current)},[language,frameLoad])
 const count=guidedSections.filter((_,i)=>engine.store[i]?.correct===true).length,done=count===guidedSections.length
 useEffect(()=>{
  if(external||!dirty.current&&lastLanguage.current===language)return;dirty.current=false;lastLanguage.current=language
  const data:Snapshot={...engine,session:s,language},mb=(window as LessonMathBoardWindow).MathBoardApplet
  if(mb?.publishState)mb.publishState({isComplete:done&&!!s.completion?.record,totalItems:11,answeredItems:count,extraData:{sectionsCompletedCorrectly:count},customState:data})
  if(s.startedAt&&s.scene!=='welcome'&&!imageSaved.current&&!saveProgress(saveSlug,data))setS(old=>({...old,notice:'This browser could not save progress. Keep this page open until you finish.'}))
 },[s,engine,language,external,done,count])
 useEffect(()=>{const d=dialog.current;if(s.info&&!d?.open)d?.showModal();if(!s.info&&d?.open)d.close()},[s.info])
 useEffect(()=>{if(s.scene!=='practice')return;const fit=()=>{const f=frame.current;if(f)f.style.height=`${Math.max(350,innerHeight-f.getBoundingClientRect().top-8)}px`};const n=requestAnimationFrame(fit);window.addEventListener('resize',fit);return()=>{cancelAnimationFrame(n);window.removeEventListener('resize',fit)}},[s.scene,mounted])
 const mirror=useCallback((completion:CompletionDisplayState)=>{if(JSON.stringify(sessionRef.current.completion)!==JSON.stringify(completion))change({completion})},[change])
 function identityValid(){return s.identity.first.trim()&&s.identity.last.trim()&&/^[1-8]$/.test(s.identity.hour)}
 function start(){if(!identityValid()){change({notice:'Enter your first name, last name and class hour.'});return}if(saved&&!confirm('Start a new practice and replace the saved progress on this iPad?'))return;clearProgress(saveSlug);setSaved(null);const data=emptyEngine();engineRef.current=data;setEngine(data);change({...fresh(),identity:s.identity,scene:'practice',startedAt:Date.now()});setMounted(true);if(ready.current)sendEngine(data)}
 function askResume(){if(!saved)return;const identity=saved.session?.identity??s.identity;if(!identity.first.trim()||!identity.last.trim()||!identity.hour){change({notice:'Enter your name and hour to attach your earlier saved work.'});return}change({identity,confirm:'resume'})}
 function resume(){const local=loadProgress<Snapshot>(saveSlug);if(!local||!usable(local.data)){setSaved(null);change({confirm:null,notice:'The saved progress has expired or is unavailable. Start a new practice.'});return}const data=normalizeGuidedProgress(local.data),old=data.session;engineRef.current=data;setEngine(data);change({...fresh(),...old,identity:old?.identity??s.identity,startedAt:old?.startedAt||Date.now(),legacyTiming:old?.legacyTiming??!old?.startedAt,scene:old?.scene==='report'?'report':'practice',confirm:null,notice:''});setMounted(true);if(ready.current)sendEngine(data);setSaved(null)}
 function pause(){const session={...s,confirm:null},data:Snapshot={...engineRef.current,session,language};if(!saveProgress(saveSlug,data)){change({confirm:null,notice:'This browser could not save progress. Keep this page open until you finish.'});return}setSaved(data);change({scene:'welcome',confirm:null,notice:'Progress saved on this iPad. Resume within 7 days.'})}
 const name=`${s.identity.first} ${s.identity.last}`.trim()
 const checks=guidedSections.map((title,i)=>({title,correct:engine.store[i]?.correct===true,attempts:engine.store[i]?.attempts??0,at:engine.store[i]?.completedAt}))
 const extras=<>{s.confirm&&<LocalResumeConfirm kind={s.confirm} identity={s.identity} onNo={()=>change({confirm:null})} onYes={s.confirm==='stop'?pause:resume}/>}<dialog ref={dialog} className="gd-info" onCancel={event=>{event.preventDefault();change({info:false})}}><h2>About this widget</h2><ul>{guidedInfo.map(b=><li key={b.label}><b>{b.label}: </b>{b.value}</li>)}</ul><button onClick={()=>change({info:false})}>Close information</button></dialog></>
 return <div className="gd-session" inert={external?true:undefined}>
 {s.scene==='welcome'&&<><header className="gd-title"><Link href="/apps/beta">← Beta apps</Link><h1>{guidedTitle} <button aria-label="About this widget" onClick={()=>change({info:true})}>i</button></h1></header><SkillWelcome catchphrase="Explore it. Explain it. Keep your progress." skill={guidedSkill} visual={<svg viewBox="0 0 300 210" role="img" aria-label="Absolute value parent and translated child"><path d="M15 170H290M120 15V200" stroke="#8aa0b4"/><path d="M15 65L120 170L275 15" fill="none" stroke="#2464b4" strokeWidth="3" strokeDasharray="7 5"/><path d="M60 30L180 150L290 40" fill="none" stroke="#bf3e32" strokeWidth="3"/></svg>} goal={<p>Earn a star in all 11 sections.<br/>Save your named completion record.</p>} scoreNote="Your answers, graphs and scratch work stay on this iPad for seven days from the first save."><SkillIdentityFields value={s.identity} onChange={(field,value)=>change({identity:{...s.identity,[field]:value}})}/><div className="gd-actions"><button className="gd-start" onClick={start}>Start Skill Practice</button>{saved&&<button onClick={askResume}>Resume saved practice</button>}</div></SkillWelcome></>}
 {s.scene==='practice'&&<div className="gd-banner"><strong data-no-translate>{name}</strong><span>Class hour <span data-no-translate>{s.identity.hour}</span></span><b><span data-no-translate>{count}/11</span> sections correct</b><button onClick={()=>change({confirm:'stop'})}>Stop & resume later</button><button onClick={()=>change({scene:'report',endedAt:s.endedAt||Date.now(),notice:''})}>{done?'Final completion record':'View progress record'}</button></div>}
 {mounted&&<iframe ref={frame} title="Guided Desmos transformations workspace" src={`/apps/beta/guided-desmos-transformations.html?embedded=1${external?'&mathboardDisplay=1':''}`} className="gd-frame" hidden={s.scene!=='practice'} onLoad={()=>{ready.current=true;setFrameLoad(n=>n+1);sendEngine(engineRef.current)}}/>}
 {s.scene==='report'&&<><CompletionFlow slug={slug} name={name} hour={s.identity.hour} completedAt={s.endedAt} timing={{startedAt:s.startedAt||null,endedAt:s.endedAt}} score={done?t('Completed'):`${count}/11 ${t('sections correct')} · ${t('In progress')}`}  stats={[{label:'Completed correctly',value:`${count}/11`},{label:'Answer checks',value:checks.reduce((n,c)=>n+c.attempts,0)}]} headline={[done?'All 11 sections answered correctly.':'Progress record — more sections remain.',...(s.legacyTiming?['Earlier saved work retained; its original start time was not recorded.']:[])]} details={checks.map((c,i)=>`${c.correct?'★':'☆'} ${i+1}. ${t(c.title)} — ${t(c.correct?'Completed correctly':'Not yet complete')} · ${t('Answer checks')}: ${c.attempts}${c.at?` · ${new Date(c.at).toLocaleString()}`:''}`)} onReturn={()=>change({scene:'practice'})} onSave={()=>change({confirm:'stop'})} onImageSaved={()=>{if(done){imageSaved.current=true;clearProgress(saveSlug)}}} readOnly={external} mirror={s.completion} onMirrorChange={mirror}/>{!s.completion?.record&&<section className="gd-checklist"><h2>{done?'All sections completed correctly':'Your section progress'}</h2><ul>{checks.map((c,i)=><li key={i}><span className={c.correct?'gd-star':''} aria-hidden="true">{c.correct?'★':'☆'}</span><span>{i+1}. {c.title}</span><b>{c.correct?'Completed correctly':'Not yet complete'}</b></li>)}</ul></section>}</>}
 {s.notice&&<p role="alert" className="gd-notice">{s.notice}</p>}{extras}</div>
}
