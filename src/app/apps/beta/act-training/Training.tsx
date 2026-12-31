'use client'
import {type ComponentType,useCallback,useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import {Math as Formula} from '@/components/Math'
import SkillWelcome from '@/components/practice/SkillWelcome'
import CodeSignIn,{signInProblem,type CodeMode} from '../act-review/CodeSignIn'
import {TeacherSignIn,useTeacher} from '../act-review/TeacherTools'
import {actTeachers} from '@/lib/act-codes'
import CompletionFlow from '@/components/practice/CompletionFlow'
import LocalResumeConfirm from '@/components/practice/LocalResumeConfirm'
import {ResumeChoice,practiceKey} from '../act-review/savedPractice'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {clearProgress,loadProgress,saveProgress} from '@/lib/local-progress'
import type {Choice,Step,TrainingQuestion} from '@/lib/act-training-day1'
import {CorrectStamp,geometricBurst} from '../eoc-algebra-2-review/Celebrate'
import {Basketball,BlueStar,GoldStar} from '../act-review/ActMarks'
import {useSkillStats} from '../act-review/useSkillStats'
import DesmosWindow,{type CalcBox,type ToolTab,clampBox,defaultCalcBox} from './DesmosWindow'
import {Icon} from './icons'
import type {ScratchStroke} from '../../graph-linear/ScratchPad'

/** One ACT Training Day: March Madness welcome and worked-example warm-up, then practice on an ACT-style test screen.
 *  Each question type has its own three-in-a-row streak; three blue stars become a permanent gold star. Local-only. */
export type Warmup={story:string;examples:{question:string;steps:{title:string;text?:string;math?:string}[]}[];rules:string[]}
/** A day can replace the worked-example warm-up with its own lesson component (Day 1: the tank Playbook). */
export type LessonProps={value:unknown;onChange:(v:unknown)=>void;name:string;hour:string;show:(s:string)=>string;onFinish:()=>void}
export type DayConfig={/** Start screen like the PreACT labs: numbered skills, goals first, a ball rolling across the bottom. */labWelcome?:{goals:string[]};Lesson?:ComponentType<LessonProps>;freshLesson?:(seed:number)=>unknown;lessonDetails?:(v:unknown)=>string[];startLabel?:string;welcomeNote?:string;slug:string;day:number;title:string;eyebrow:string;skill:string;catchphrase:string;types:string[];info:{label:string;value:string}[];warmup:Warmup;question:(type:number,version:number,seed:number)=>TrainingQuestion;minutes:number}
type Attempt={question:string;selected:string;correct:string;right:boolean;at:number}
type Topic={version:number;selected:number;checked:boolean;streak:number;best:number;correct:number;missed:number;crossed:number[];history:Attempt[];strokes?:ScratchStroke[]}
const blank=():Topic=>({version:0,selected:-1,checked:false,streak:0,best:0,correct:0,missed:0,crossed:[],history:[]})
type State={identity:{first:string;last:string;hour:string;code?:string;mode?:CodeMode};scene:'welcome'|'warmup'|'practice'|'report';warm:{example:number;step:number};seed:number;current:number;topics:Record<number,Topic>;bookmarks:number[];tool:'pointer'|'eliminate';calcOpen:boolean;calcTab?:ToolTab;calcBox:CalcBox|null;graph?:unknown;timerHidden:boolean;practiceStarted:number;started:number;ended:number;lesson?:unknown}
const fresh=():State=>({identity:{first:'',last:'',hour:''},scene:'welcome',warm:{example:0,step:1},seed:1,current:0,topics:{},bookmarks:[],tool:'pointer',calcOpen:false,calcBox:null,timerHidden:false,practiceStarted:0,started:0,ended:0})
const plain=(c:Choice)=>c.text??(c.math??'').replace(/\\\$/g,'$').replace(/\{,\}/g,',').replace(/\\le/g,'≤').replace(/\\ge/g,'≥').replace(/\\/g,'')
const clock=(ms:number)=>{const s=Math.max(0,Math.ceil(ms/1000));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}

function ChoiceBody({c}:{c:Choice}){return c.math!==undefined?<Formula>{c.math}</Formula>:<span>{c.text}</span>}
function StepLine({s}:{s:Step}){return s.math!==undefined?<div className="acttest-math"><Formula display>{s.math}</Formula></div>:<p>{s.text}</p>}

export default function Training({config}:{config:DayConfig}){
 const {slug,types,warmup}=config,count=types.length
 const [s,setS]=useState<State>(fresh),[saved,setSaved]=useState<State|null>(null),[savedKey,setSavedKey]=useState(slug),[notice,setNotice]=useState(''),[confirm,setConfirm]=useState<'stop'|'resume'|'choice'|null>(null),[dialog,setDialog]=useState<'info'|'review'|'menu'|null>(null),[pop,setPop]=useState<number|null>(null),[banner,setBanner]=useState<{text:string;at:number}|null>(null),[stamp,setStamp]=useState(''),[now,setNow]=useState(0)
 const teacherMode=useTeacher(),dialogRef=useRef<HTMLDialogElement>(null),cleared=useRef(false),cardTop=useRef<HTMLElement>(null),{translate:t,displayText}=useWidgetLanguage(),show=displayText??t
 const stat=s.topics[s.current]??blank(),q=config.question(s.current,stat.version,s.seed),all=Array.from({length:count},(_,i)=>s.topics[i]??blank()),gold=all.filter(a=>a.best>=3).length,totalCorrect=all.reduce((n,a)=>n+a.correct,0),misses=all.reduce((n,a)=>n+a.missed,0),name=`${s.identity.first} ${s.identity.last}`.trim()
 useSkillStats(`day${config.day}`,s.identity.code,all.map((a,i)=>({id:`day${config.day}_${i}`,tries:a.history})),s.scene==='welcome'?0:s.started)
 useEffect(()=>{let active=true;void Promise.resolve().then(()=>{const d=loadProgress<State>(slug);if(active&&d?.data?.started&&d.data.topics&&d.data.current>=0&&d.data.current<count){setSaved(d.data);setSavedKey(slug)}});return()=>{active=false}},[slug,count])
  // A code entered on the start screen shows that code's own saved practice (or none); no code shows the shared one.
 useEffect(()=>{if(s.scene!=='welcome')return;const key=practiceKey(slug,s.identity);if(key===savedKey)return;void Promise.resolve().then(()=>{const d=loadProgress<State>(key);setSavedKey(key);setSaved(d?(d.data.started&&d.data.topics&&d.data.current>=0&&d.data.current<count?d.data:null):null)})
 // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the code or scene changes
 },[s.identity.code,s.scene])
 useEffect(()=>{if(s.started&&s.scene!=='welcome'&&!cleared.current&&!saveProgress(practiceKey(slug,s.identity),s))queueMicrotask(()=>setNotice('This browser could not save progress. Keep this page open until you finish.'))},[s,slug])
 useEffect(()=>{const el=dialogRef.current;if(!el)return;if(dialog&&!el.open)el.showModal();if(!dialog&&el.open)el.close()},[dialog])
 useEffect(()=>{if(!banner)return;const id=window.setTimeout(()=>setBanner(null),3900);return()=>window.clearTimeout(id)},[banner])
 useEffect(()=>{if(s.scene!=='practice')return;const tick=()=>setNow(Date.now());tick();const id=window.setInterval(tick,1000);return()=>window.clearInterval(id)},[s.scene])
 const setBox=useCallback((calcBox:CalcBox)=>setS(old=>({...old,calcBox})),[]),setGraph=useCallback((graph:unknown)=>setS(old=>({...old,graph})),[])
 function updateTopic(patch:Partial<Topic>){setS(old=>({...old,topics:{...old.topics,[old.current]:{...(old.topics[old.current]??blank()),...patch}}}))}
 function start(warm:boolean){const problem=signInProblem(s.identity);if(problem){setNotice(problem);return}if(saved&&s.identity.code&&savedKey===practiceKey(slug,s.identity)){setNotice('Resume the saved work or choose Start over.');return}cleared.current=false;setNotice('');const at=Date.now(),seed=Math.floor(Math.random()*1000000)+1;setS({...fresh(),identity:s.identity,scene:warm?'warmup':'practice',seed,started:at,practiceStarted:warm?0:at,lesson:config.freshLesson?.(seed)})}
 const lessonChange=useCallback((lesson:unknown)=>setS(old=>({...old,lesson})),[])
 function toPractice(){setS(old=>({...old,scene:'practice',practiceStarted:old.practiceStarted||Date.now()}))}
 function choose(i:number){if(stat.checked)return;if(s.tool==='eliminate'){updateTopic({crossed:stat.crossed.includes(i)?stat.crossed.filter(x=>x!==i):[...stat.crossed,i],selected:stat.selected===i?-1:stat.selected});return}updateTopic({selected:i,crossed:stat.crossed.filter(x=>x!==i)})}
 function check(at:number){
  if(stat.checked||stat.selected<0)return
  const right=stat.selected===q.answer,streak=right?stat.streak+1:0,newGold=stat.best<3&&streak>=3,n=s.current+1
  updateTopic({checked:true,streak,best:Math.max(stat.best,Math.min(3,streak)),correct:stat.correct+Number(right),missed:stat.missed+Number(!right),history:[...stat.history,{question:q.prompt,selected:plain(q.choices[stat.selected]),correct:plain(q.choices[q.answer]),right,at}]})
  if(!right)return
  setStamp(q.id);setPop(n)
  if(newGold){const total=gold+1;window.setTimeout(()=>geometricBurst(document.querySelector('.acttest-progress'),total===count?60:30),80);setBanner({at,text:total===count?`Training Day ${config.day} champion! All ${count===6?'six':count} gold stars.`:total===1?`Swish! Your first gold star, question type ${n}.`:`Nothing but net! Gold star on question type ${n}.`})}
 }
 function replacement(){updateTopic({version:stat.version+1,selected:-1,checked:false,crossed:[],strokes:[]});cardTop.current?.scrollIntoView({block:'nearest'})}
 function go(current:number){if(current<0||current>=count)return;setPop(null);setS(old=>({...old,current}));setDialog(null)}
 function stop(){if(!saveProgress(practiceKey(slug,s.identity),s)){setNotice('This browser could not save progress. Keep this page open until you finish.');setConfirm(null);return}setSaved(s);setSavedKey(practiceKey(slug,s.identity));setS(old=>({...old,scene:'welcome'}));setConfirm(null);setDialog(null);setNotice('Progress saved on this iPad. Resume within 7 days.')}
 // Resuming without a code: the practice continues unlogged, even if it was saved with a code (older saves).
 const own=(st:State):State=>s.identity.code||!st.identity.code?st:{...st,identity:{...st.identity,code:undefined,mode:'guest'}}
 function askResume(){if(s.identity.code){resume();return}setConfirm('choice')}
 function haveCode(){setConfirm(null);setS(old=>old.identity.mode==='guest'?{...old,identity:{...old.identity,mode:undefined}}:old);setNotice('Type your access code, then press Resume saved practice.');window.setTimeout(()=>(document.getElementById('act-code') as HTMLInputElement|null)?.focus(),50)}
 function resume(){const d=loadProgress<State>(savedKey);setConfirm(null);if(!d){setSaved(null);setNotice('The saved progress has expired. Start a new practice.');return}cleared.current=false;setS({...own(d.data),calcBox:d.data.calcBox&&clampBox(d.data.calcBox,window.innerWidth,window.innerHeight)});setSaved(null);setNotice('')}
 const report=()=>{setDialog(null);setS(old=>({...old,scene:'report',ended:Date.now()}))}
 const right=stat.checked&&stat.selected===q.answer,secured=stat.best>=3,left=config.minutes*60000-(now-s.practiceStarted),marked=s.bookmarks.includes(s.current)
 const ex=warmup.examples[s.warm.example],lastEx=s.warm.example===warmup.examples.length-1,allShown=s.warm.step>=ex?.steps.length
 return <main className={`act-app acttest-app acttest-${s.scene}`}>
  {s.scene==='welcome'&&<header className="act-header"><div><p className="act-eyebrow"><Basketball/>{show(config.eyebrow)}</p></div></header>}
  {s.scene==='welcome'&&<SkillWelcome catchphrase={config.catchphrase} skill={config.skill} skills={config.labWelcome&&config.types} goalFirst={!!config.labWelcome} visual={config.labWelcome?null:<div className="act-welcome-visual acttest-welcome-visual"><Basketball/><svg viewBox="0 0 150 90" aria-hidden="true"><rect x="4" y="4" width="142" height="82" rx="6" fill="#fff" stroke="#2b3d55" strokeWidth="2"/><rect x="4" y="4" width="142" height="14" rx="6" fill="#1f5fc4"/><path d="M4 18h142" stroke="#2b3d55"/><circle cx="20" cy="36" r="5" fill="none" stroke="#2b3d55" strokeWidth="2"/><circle cx="20" cy="52" r="5" fill="#2b3d55"/><circle cx="20" cy="68" r="5" fill="none" stroke="#2b3d55" strokeWidth="2"/><path d="M32 36h60M32 52h48M32 68h70" stroke="#8796a8" strokeWidth="4" strokeLinecap="round"/></svg></div>} goal={config.labWelcome?<ul className="acttest-goals">{config.labWelcome.goals.map((g,i)=><li key={g}><span>{show(g)}</span>{i===0?<span className="act-goal-stars" aria-hidden="true"><BlueStar on/><BlueStar on/><BlueStar on/></span>:i===1?<GoldStar/>:null}</li>)}</ul>:<><p className="act-welcome-goal"><span className="act-goal-stars"><BlueStar on/><BlueStar on/><BlueStar on/></span> <span aria-hidden="true">→</span> <GoldStar n={1}/></p><p>{show(`Earn a gold star on all ${count} question types.`)}<br/>{show('Three correct in a row, per type.')}</p></>} scoreNote={show(config.welcomeNote??'Start with a 5-minute warm-up, then practice on a screen that looks like the real ACT. A miss resets only that question type’s streak.')}>
   {/* Same sign-in as the PreACT labs (Dec 29): student code, teacher entry or no code. Only tries and misses by question type go to the teacher report. */}
   <CodeSignIn value={s.identity} show={show} teacher={actTeachers.find(x=>x.id===teacherMode.who)??null} onChange={patch=>{setNotice('');setS(old=>({...old,identity:{...old.identity,...patch}}))}}/>
   <TeacherSignIn mode={teacherMode} show={show}/>
   <div className="act-actions"><button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>start(true)}>{show(config.startLabel??'Start Warm-Up')}</button><button type="button" className="act-btn" onClick={()=>start(false)}>{show('Skip to practice')}</button>{saved&&<><button type="button" className="act-btn" onClick={askResume}>{show('Resume saved practice')}</button><button type="button" className="act-btn" onClick={()=>{if(!window.confirm(t('Start over and erase the saved practice?')))return;clearProgress(savedKey);setSaved(null);setNotice('')}}>{show('Start over')}</button></>}</div>
  </SkillWelcome>}
  {s.scene==='welcome'&&config.labWelcome&&<div className="acttest-roll" aria-hidden="true"><span><Basketball/></span></div>}
  {s.scene==='warmup'&&config.Lesson&&<section className="actl-screen">
   <div className="actl-top"><span className="actl-top-day">{show(`TRAINING DAY ${config.day}`)}</span><strong className="actl-top-name" data-no-translate>{name}</strong><div className="actl-top-actions"><button type="button" className="act-btn" onClick={toPractice}>{show('Skip to ACT practice')}</button><button type="button" className="act-btn" onClick={()=>setConfirm('stop')}>{show('Stop & resume later')}</button></div></div>
   <config.Lesson value={s.lesson??config.freshLesson?.(s.seed)} onChange={lessonChange} name={name} hour={s.identity.hour} show={show} onFinish={toPractice}/>
  </section>}
  {s.scene==='warmup'&&!config.Lesson&&ex&&<section className="acttest-warm">
   <div className="acttest-warm-head"><h2>{show('Warm-up: Coach’s Clipboard')}</h2><p>{show('One story, three questions. Tap Show next step and say each step before you see it.')}</p></div>
   <div className="acttest-warm-grid">
    <article className="act-paper acttest-clip"><p className="acttest-story">{show(warmup.story)}</p><p className="acttest-ex-label">{show(`Example ${s.warm.example+1} of ${warmup.examples.length}`)}</p><h3>{show(ex.question)}</h3>
     <ol className="acttest-steps">{ex.steps.slice(0,s.warm.step).map((st,i)=><li key={i}><b>{show(st.title)}</b>{st.text&&<span> {show(st.text)}</span>}{st.math&&<div className="acttest-math"><Formula display>{st.math}</Formula></div>}</li>)}</ol>
     <div className="act-actions">{!allShown&&<button type="button" className="act-btn act-btn-court" onClick={()=>setS(old=>({...old,warm:{...old.warm,step:old.warm.step+1}}))}>{show('Show next step')}</button>}
      {s.warm.example>0&&<button type="button" className="act-btn" onClick={()=>setS(old=>({...old,warm:{example:old.warm.example-1,step:1}}))}>{show('Previous example')}</button>}
      {allShown&&!lastEx&&<button type="button" className="act-btn act-btn-go" onClick={()=>setS(old=>({...old,warm:{example:old.warm.example+1,step:1}}))}>{show('Next example')}</button>}
      {allShown&&lastEx&&<button type="button" className="act-btn act-btn-go act-btn-big" onClick={toPractice}>{show('Start ACT practice')}</button>}
      {!(allShown&&lastEx)&&<button type="button" className="act-btn acttest-skip" onClick={toPractice}>{show('Skip to practice')}</button>}</div>
    </article>
    <aside className="act-paper acttest-rules"><h3>{show('The four steps for every word problem')}</h3><ol>{warmup.rules.map(r=><li key={r}>{show(r)}</li>)}</ol></aside>
   </div>
  </section>}
  {s.scene==='practice'&&<section className="acttest-screen">
   <div className="acttest-top">
    <div className="acttest-arrows"><button type="button" onClick={()=>go(s.current-1)} disabled={s.current===0} aria-label={t('Previous question type')}>{Icon.left}</button><button type="button" onClick={()=>go(s.current+1)} disabled={s.current===count-1} aria-label={t('Next question type')}>{Icon.right}</button></div>
    <button type="button" className="acttest-tbtn" onClick={()=>setDialog('review')}>{show('Review')} {Icon.list}</button>
    <button type="button" className="acttest-tbtn" aria-pressed={marked} onClick={()=>setS(old=>({...old,bookmarks:marked?old.bookmarks.filter(b=>b!==old.current):[...old.bookmarks,old.current]}))}>{Icon.bookmark(marked)} {show(marked?'Bookmarked':'Bookmark')}</button>
    <div className="acttest-tools" role="group" aria-label="Tools">
     <button type="button" aria-pressed={s.tool==='pointer'} aria-label={t('Pointer')} onClick={()=>setS(old=>({...old,tool:'pointer'}))}>{Icon.pointer}</button>
     <button type="button" aria-pressed={s.calcOpen&&(s.calcTab??'desmos')==='desmos'} aria-label={t('Calculator')} onClick={()=>setS(old=>({...old,calcOpen:!(old.calcOpen&&(old.calcTab??'desmos')==='desmos'),calcTab:'desmos',calcBox:old.calcBox??defaultCalcBox()}))}>{Icon.calc}</button>
     <button type="button" aria-pressed={s.calcOpen&&s.calcTab==='scratch'} aria-label={t('Scratch paper')} onClick={()=>setS(old=>({...old,calcOpen:!(old.calcOpen&&old.calcTab==='scratch'),calcTab:'scratch',calcBox:old.calcBox??defaultCalcBox()}))}>{Icon.pencil}</button>
     <button type="button" aria-pressed={s.tool==='eliminate'} aria-label={t('Answer eliminator')} onClick={()=>setS(old=>({...old,tool:old.tool==='eliminate'?'pointer':'eliminate'}))}>{Icon.cross}</button>
    </div>
    <div className="acttest-right">
     <button type="button" className={`acttest-timer ${left<=0?'acttest-timer-up':''}`} onClick={()=>setS(old=>({...old,timerHidden:!old.timerHidden}))} aria-label={t(s.timerHidden?'Show timer':'Hide timer')}>{s.timerHidden?<span className="acttest-timer-hidden">⏱</span>:<span data-no-translate>{clock(left)}</span>}</button>
     <span className="acttest-who" data-no-translate>| {s.identity.mode==='teacher'?name:s.identity.first}</span>
     <button type="button" className="acttest-menu" onClick={()=>setDialog('menu')} aria-label={t('Progress and save')}>{Icon.person}<span aria-hidden="true">▾</span></button>
    </div>
   </div>
   <div className="acttest-strip acttest-progress"><span>{show('ACT PREP')}</span><i>/</i><span>{show(`TRAINING DAY ${config.day}`)}</span><i>/</i><span>{show(`${s.current+1} OF ${count}`)}</span><i>/</i><span className="acttest-bar" role="img" aria-label={`${t('Gold stars')} ${gold}/${count}`}><span style={{width:`${Math.round(gold/count*100)}%`}}/></span><span data-no-translate>{Math.round(gold/count*100)}%</span>
    <span className="acttest-strip-stats"><span className="acttest-goldcount"><GoldStar/> <b data-no-translate>{gold}/{count}</b></span><span>{show('Number correct')} <b data-no-translate>{totalCorrect}</b></span></span></div>
   {left<=0&&!s.timerHidden&&<p className="acttest-timeup" role="status">{show('Time is up. Keep practicing if you like.')}</p>}
   {banner&&<div key={banner.at} className="act-banner" role="status"><Basketball/>{show(banner.text)}</div>}
   <article className="acttest-card" ref={cardTop} aria-labelledby="acttest-prompt">
    <div className="acttest-card-head"><span className="act-chip">{show(types[s.current])}</span><span className="act-run" aria-label={secured?t('Gold star earned.'):`${Math.min(3,stat.streak)} / 3`}>{secured?<><GoldStar n={s.current+1} pop={pop===s.current+1}/>{show('Gold!')}</>:[0,1,2].map(k=><BlueStar key={k} on={stat.streak>k} pop={pop===s.current+1&&k===stat.streak-1}/>)}</span></div>
    <p id="acttest-prompt" className="acttest-prompt">{show(q.prompt)}</p>
    <div className="acttest-answer-area">
     <div className="acttest-choices" role="radiogroup" aria-labelledby="acttest-prompt">{q.choices.map((c,i)=>{const crossed=stat.crossed.includes(i)
      return <div key={q.id+'-'+i} className={`acttest-choice-row ${stat.checked?(i===q.answer?'acttest-correct':i===stat.selected?'acttest-wrong':'acttest-dim'):''} ${crossed?'acttest-crossed':''}`}>
       {s.tool==='eliminate'&&!stat.checked&&<button type="button" className="acttest-x" aria-pressed={crossed} onClick={()=>choose(i)}>{show(crossed?'Restore':'Cross out')} {'ABCD'[i]}</button>}
       <button type="button" role="radio" aria-checked={stat.selected===i} disabled={stat.checked} className="acttest-choice" onClick={()=>s.tool==='eliminate'?choose(i):choose(i)}><span className="acttest-bubble" aria-hidden="true"/><b className="acttest-letter">{'ABCD'[i]}.</b><span className="acttest-choice-body"><ChoiceBody c={c}/></span></button>
      </div>})}</div>
     {right&&stamp===q.id&&<CorrectStamp key={stamp}/>}
    </div>
    {!stat.checked&&<div className="acttest-check"><span className="act-note">{show('Choose an answer, then check it. Turn on the answer eliminator to cross out choices.')}</span><button type="button" className="act-btn act-btn-court" disabled={stat.selected<0} onClick={()=>check(Date.now())}>{show('Check answer')}</button></div>}
    {stat.checked&&<section className={`act-feedback ${right?'act-feedback-right':'act-feedback-miss'}`} role="status"><strong>{show(right?(stat.streak===3?'Gold star—three in a row!':'Correct! Keep building your streak.'):'A useful miss. Learn it, then try a new question.')}</strong>{!right&&<p><b>{show('Correct answer')}: </b><ChoiceBody c={q.choices[q.answer]}/></p>}{q.solution.map((line,i)=><StepLine key={i} s={line}/>)}
     <div className="act-actions"><button type="button" className="act-btn act-btn-go" onClick={replacement}>{show(right?'Next question':'Try a new question')}</button>{secured&&s.current<count-1&&<button type="button" className="act-btn" onClick={()=>go(s.current+1)}>{show('Next question type')}</button>}</div></section>}
   </article>
   {gold===count&&<div className="act-all-done"><strong><Basketball/>{show('Six question types. All gold stars!')}</strong><button type="button" className="act-btn act-btn-go" onClick={report}>{show('Get my completion record')}</button></div>}
   {s.calcOpen&&s.calcBox&&<DesmosWindow box={s.calcBox} onBox={setBox} saved={s.graph} onGraph={setGraph} onClose={()=>setS(old=>({...old,calcOpen:false}))} tab={s.calcTab??'desmos'} onTab={calcTab=>setS(old=>({...old,calcTab}))} scratchKey={q.id} strokes={stat.strokes??[]} onStrokes={strokes=>updateTopic({strokes})}/>}
  </section>}
  {s.scene==='report'&&<CompletionFlow slug={slug} name={name} hour={s.identity.hour} completedAt={s.ended} timing={{startedAt:s.started,endedAt:s.ended}} score={`${gold}/${count} ${t('gold stars')}`} stats={[{label:'Number correct',value:totalCorrect},{label:'Misses',value:misses},{label:'Question types mastered',value:`${gold}/${count}`}]} headline={[gold===count?'All six question types secured.':'Progress record — more practice is available.']} details={[...(config.lessonDetails?.(s.lesson)??[]),...all.flatMap((a,i)=>[`${i+1}. ${t(types[i])} · ${t('Best')}: ${a.best}/3 · ${t('Correct')}: ${a.correct} · ${t('Misses')}: ${a.missed}`,...a.history.map((h,n)=>`${n+1}. ${t(h.right?'Correct':'Missed')} · ${t('Your answer')}: ${h.selected} · ${t('Correct answer')}: ${h.correct} · ${new Date(h.at).toLocaleString()}`)])]} onReturn={()=>setS(old=>({...old,scene:'practice'}))} onImageSaved={()=>{if(gold===count){cleared.current=true;clearProgress(practiceKey(slug,s.identity))}}}/>}
  {notice&&<p className="act-notice" role="alert">{show(notice)}</p>}
  {confirm==='choice'&&<ResumeChoice show={show} onCode={haveCode} onNoCode={()=>setConfirm('resume')} onCancel={()=>setConfirm(null)}/>}{confirm&&confirm!=='choice'&&<LocalResumeConfirm kind={confirm} identity={saved?.identity??s.identity} onNo={()=>setConfirm(null)} onYes={confirm==='stop'?stop:resume}/>}
  <dialog ref={dialogRef} className="act-dialog acttest-dialog" onCancel={e=>{e.preventDefault();setDialog(null)}}>
   {dialog==='info'&&<><h2>{show(config.title)}</h2><ul>{config.info.map(b=><li key={b.label}><b>{show(b.label)}: </b>{show(b.value)}</li>)}</ul></>}
   {dialog==='review'&&<><h2>{show('Review your question types')}</h2><p className="act-muted">{show('Tap a question type to go to it.')}</p><ol className="acttest-review">{types.map((name,i)=>{const a=all[i]
    return <li key={name}><button type="button" aria-current={s.current===i?'step':undefined} onClick={()=>go(i)}><b data-no-translate>{i+1}</b><span>{show(name)}</span>{s.bookmarks.includes(i)&&<span className="acttest-review-mark" aria-label={t('Bookmarked')}>{Icon.bookmark(true)}</span>}<span className="act-mini">{a.best>=3?<GoldStar/>:[0,1,2].map(k=><BlueStar key={k} on={a.streak>k}/>)}</span></button></li>})}</ol></>}
   {dialog==='menu'&&<><h2>{show('Progress and save')}</h2><p className="act-save-name" data-no-translate>{name}</p><p className="act-muted">{show('Section')} <span data-no-translate>{s.identity.hour}</span></p><dl className="acttest-menu-stats"><div><dt>{show('Gold stars')}</dt><dd data-no-translate>{gold}/{count}</dd></div><div><dt>{show('Number correct')}</dt><dd data-no-translate>{totalCorrect}</dd></div><div><dt>{show('Misses')}</dt><dd data-no-translate>{misses}</dd></div></dl>
    <div className="act-actions"><button type="button" className="act-btn act-btn-go" onClick={report}>{show('Get grade report')}</button><button type="button" className="act-btn" onClick={()=>{setDialog(null);setConfirm('stop')}}>{show('Stop & resume later')}</button><button type="button" className="act-btn" onClick={()=>{setDialog(null);setS(old=>({...old,scene:'warmup'}))}}>{show('Back to the warm-up')}</button></div></>}
   <button type="button" className="act-btn" onClick={()=>setDialog(null)}>{show('Close')}</button>
  </dialog>
  {s.scene==='welcome'&&<Link className="act-back" href="/act/training">← {show('Training Days')}</Link>}
 </main>
}
