'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import Link from 'next/link'
import {Math as Formula} from '@/components/Math'
import SkillWelcome from '@/components/practice/SkillWelcome'
import CodeSignIn,{signInProblem,type CodeMode} from '../act-review/CodeSignIn'
import CompletionFlow from '@/components/practice/CompletionFlow'
import LocalResumeConfirm from '@/components/practice/LocalResumeConfirm'
import {ResumeChoice,practiceKey} from '../act-review/savedPractice'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {clearProgress,loadProgress,saveProgress} from '@/lib/local-progress'
import {preactQuestion,legacyPreactQuestion,preactTitle,preactRound,preactSkill,preactSkills,preactInfo} from '@/lib/preact-five'
import ScratchPad,{type ScratchStroke} from '../../graph-linear/ScratchPad'
import {CorrectStamp,geometricBurst} from '../eoc-algebra-2-review/Celebrate'
import {Basketball,BlueStar,GoldStar} from '../act-review/ActMarks'
import HoopShotPanel,{gameTabIcon,type HoopShotHandle,type HoopShotRoundEnd} from '../act-review/HoopShotPanel'
import type {HoopLive,HoopRound} from '../act-review/hoop'
import {HoopStrip,goldSeconds,hoopAfterCheck,hoopSeconds,normalizeHoop45,secondsEarned,type Hoop45Topic} from '../act-review/hoop45'
import type {Affirmation} from '@/components/practice/CompletionFlow'
import {graphHighlight,desmosPreset,preactAffirmations} from '@/lib/preact-five-explain'
import {ExplainPanel,GoldSplash,HoopTutorial,LeaveWarning} from './Coach'
import type {CalculatorPreset} from './Calculator'
import './coach.css'
import {useActBridge,incomingState} from '../act-review/bridge'
import {CameraButton,TeacherBar,TeacherSignIn,useTeacher} from '../act-review/TeacherTools'
import {Scoreboard,usePreactBoard} from '../act-review/Scoreboard'
import {useSkillStats} from '../act-review/useSkillStats'
import {actTeachers,codeName} from '@/lib/act-codes'
import Calculator from './Calculator'
import Graph from './Graph'
const slug='beta/preact-five'
type Attempt={question:string;given:string[];selected:string;correct:string;right:boolean;at:number}
type Topic=Hoop45Topic&{bankVersion?:number;version:number;selected:number;checked:boolean;streak:number;best:number;correct:number;missed:number;history:Attempt[];strokes:ScratchStroke[];graph?:unknown;hoopBonus?:number;hoopBonusOver?:boolean}
const blank=():Topic=>({bankVersion:2,version:0,selected:-1,checked:false,streak:0,best:0,correct:0,missed:0,history:[],strokes:[]})
type Tab='explain'|'scratch'|'desmos'|'game'|'save'
const TABS:Tab[]=['explain','desmos','scratch','game','save']
// Device flag only (no student data): the first-time Hoop Shot tutorial has been shown on this iPad.
const TUTORIAL_KEY='preact-five-hoop-tutorial-v1'
type State={identity:{first:string;last:string;hour:string;code?:string;mode?:CodeMode};scene:'welcome'|'practice'|'report';seed:number;current:number;topics:Record<number,Topic>;tab:Tab;started:number;ended:number;hoopLive?:HoopLive;hoopRounds?:HoopRound[];feel?:Affirmation[]}
// Saves from before the redesign may hold tab 'answers' (answers now sit under the question) and topics without bankVersion.
const normalizeSave=(s:State):State=>{const n:State={...s,tab:TABS.includes(s.tab)&&s.tab!=='game'?s.tab:'scratch',topics:Object.fromEntries(Object.entries(s.topics).map(([i,t])=>[i,{...t,bankVersion:t.bankVersion??1}]))};return {...n,topics:normalizeHoop45(n.topics,s.hoopLive?.skill??null),hoopLive:null,hoopRounds:Array.isArray(s.hoopRounds)?s.hoopRounds:[]}}
const fresh=():State=>({identity:{first:'',last:'',hour:''},scene:'welcome',seed:1,current:0,topics:{},tab:'scratch',started:0,ended:0})
const APP='preact-five'
const questionOf=(s:State)=>{const stat=s.topics[s.current]??blank();return (stat.bankVersion===1?legacyPreactQuestion:preactQuestion)(s.current,stat.version,s.seed)}
/** MathBoard snapshot: score = gold stars out of 5 (the widget's own grade). customState.state restores the whole widget; liveView is a plain-text summary. */
function snapshot(s:State){
 const all=Array.from({length:5},(_,i)=>s.topics[i]??blank()),gold=all.filter(a=>a.best>=3).length,correct=all.reduce((n,a)=>n+a.correct,0),missed=all.reduce((n,a)=>n+a.missed,0),stat=all[s.current]
 let prompt='',choices:string[]=[];try{const q=questionOf(s);prompt=q.prompt;choices=q.choices.map((c,i)=>`${'ABCD'[i]}. ${c}`)}catch{}
 const rounds=s.hoopRounds??[]
 return {app:APP,version:1,score:gold,maxScore:5,isComplete:gold===5,scoreDisplay:`${gold}/5`,totalItems:5,answeredItems:all.filter(a=>a.correct+a.missed>0).length,longestStreak:all.reduce((m,a)=>Math.max(m,a.streak),0),
  extraData:{goldStars:gold,numberCorrect:correct,misses:missed,currentSkill:s.current+1,shotSecondsEarned:secondsEarned(all),shootingRounds:rounds.length,shotsMade:rounds.reduce((n,r)=>n+r.made,0),shootingPoints:rounds.reduce((n,r)=>n+r.points,0)},
  customState:{state:s,liveView:{scene:s.scene,skill:s.current+1,version:stat.version+1,prompt,choices,selected:stat.selected>=0?'ABCD'[stat.selected]:'',checked:stat.checked,blueStars:Math.min(3,stat.streak),gold:stat.best>=3,tool:s.tab,shooting:s.hoopLive??null,goldStars:gold,numberCorrect:correct}}}
}
function readState(incoming:unknown):State|null{const v=incomingState(incoming,APP);if(!v)return null;const st=v as unknown as State;return {...fresh(),...st,topics:st.topics,tab:TABS.includes(st.tab)?st.tab:'scratch'}}
const tokenColors:Record<string,string>={orange:'#d98742',teal:'#398a8b'}
const reportChoice=(text:string)=>text.replace(/\\overline\{([^}]+)\}/g,'$1').replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g,'($1)/($2)').replace(/\\le/g,'≤').replace(/\\ge/g,'≥').replace(/\\([{}])/g,'$1').replace(/\\mathrm\{([^}]+)\}/g,'$1').replace(/\\,/g,' ')
function Rich({value}:{value:string}){return <>{value.split('$').map((s,i)=>i%2?<Formula key={i}>{s}</Formula>:<span key={i}>{s}</span>)}</>}
const tabIcons:Record<Tab,ReactNode>={explain:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/></svg>,desmos:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21C8 21 9 4 12 4S15 21 21 21M2 12.5H22M12 2V22"/></svg>,game:gameTabIcon,scratch:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l4-1L19 8l-3-3L5 16l-1 4zM14 7l3 3"/></svg>,save:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h11l3 3v15H5zM8 3v6h8V3M8 21v-7h8v7"/></svg>}
export default function Lab(){
 const [s,setS]=useState<State>(fresh),[saved,setSaved]=useState<State|null>(null),[savedKey,setSavedKey]=useState(slug),[notice,setNotice]=useState(''),[confirm,setConfirm]=useState<'stop'|'resume'|'choice'|null>(null),[info,setInfo]=useState(false),[pop,setPop]=useState<{n:number;at:number}|null>(null),[banner,setBanner]=useState<{text:string;at:number}|null>(null),[stamp,setStamp]=useState(''),[shooting,setShooting]=useState(false),teacherMode=useTeacher()
 const [goldSplash,setGoldSplash]=useState(false),[leaveWarn,setLeaveWarn]=useState(false),[gained,setGained]=useState(0),[tutorial,setTutorial]=useState<'practice'|'replay'|null>(null),[preset,setPreset]=useState<CalculatorPreset|null>(null),[ping,setPing]=useState(0)
 const dialog=useRef<HTMLDialogElement>(null),cleared=useRef(false),questionTop=useRef<HTMLElement>(null),hoop=useRef<HoopShotHandle>(null),tabBeforeShot=useRef<Tab|null>(null),toolTab=useRef<Tab>('scratch'),tutorialRound=useRef(false),presetCount=useRef(0),{translate:t,displayText}=useWidgetLanguage(),show=displayText??t
 const stat=s.topics[s.current]??blank(),q=(stat.bankVersion===1?legacyPreactQuestion:preactQuestion)(s.current,stat.version,s.seed),all=Array.from({length:5},(_,i)=>s.topics[i]??blank()),gold=all.filter(a=>a.best>=3).length,totalCorrect=all.reduce((n,a)=>n+a.correct,0),misses=all.reduce((n,a)=>n+a.missed,0),name=`${s.identity.first} ${s.identity.last}`.trim(),alias=s.identity.code?codeName(s.identity.code):'',earned=secondsEarned(all)
 const readOnly=useActBridge({state:s,read:readState,snapshot,apply:next=>{setStamp('');setShooting(false);setS(new URLSearchParams(location.search).get('mathboardDisplay')==='1'?next:normalizeSave(next))}})
 // Live scoreboard: the code's random code name, section and scores. The typed name never leaves the device.
 const rounds=s.hoopRounds??[],boardMe=s.scene==='practice'&&s.identity.code?{first:alias,last:'',name:alias,hour:s.identity.hour,code:s.identity.code,gold,of:5,correct:totalCorrect,seconds:earned,points:rounds.reduce((n,r)=>n+r.points,0),made:rounds.reduce((n,r)=>n+r.made,0)}:null
 const board=usePreactBoard('p5',boardMe,s.started,readOnly)
 useSkillStats('p5',s.identity.code,all.map((a,i)=>({id:`p5_${i}`,tries:a.history})),s.scene==='welcome'?0:s.started,readOnly)
 useEffect(()=>{let active=true;void Promise.resolve().then(()=>{if(new URLSearchParams(location.search).get('mathboardDisplay')==='1')return;const d=loadProgress<State>(slug);if(active&&d?.data?.started&&d.data.current>=0&&d.data.current<5&&d.data.topics){setSaved(normalizeSave(d.data));setSavedKey(slug)}});return()=>{active=false}},[])
  // A code entered on the start screen shows that code's own saved practice (or none); no code shows the shared one.
 useEffect(()=>{if(readOnly||s.scene!=='welcome')return;const key=practiceKey(slug,s.identity);if(key===savedKey)return;void Promise.resolve().then(()=>{const d=loadProgress<State>(key);setSavedKey(key);setSaved(d?(d.data.started&&d.data.current>=0&&d.data.current<5&&d.data.topics?normalizeSave(d.data):null):null)})
 // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the code or scene changes
 },[s.identity.code,s.scene])
 useEffect(()=>{if(readOnly)return;if(s.started&&s.scene!=='welcome'&&!cleared.current&&!saveProgress(practiceKey(slug,s.identity),s))queueMicrotask(()=>setNotice('This browser could not save progress. Keep this page open until you finish.'))},[s,readOnly])
 useEffect(()=>{if(info&&!dialog.current?.open)dialog.current?.showModal();if(!info&&dialog.current?.open)dialog.current.close()},[info])
 useEffect(()=>{if(!banner)return;const id=window.setTimeout(()=>setBanner(null),3900);return()=>window.clearTimeout(id)},[banner])
 function updateTopic(patch:Partial<Topic>){setS(old=>({...old,topics:{...old.topics,[old.current]:{...(old.topics[old.current]??blank()),...patch}}}))}
 const tutorialSeen=()=>{try{return localStorage.getItem(TUTORIAL_KEY)==='1'}catch{return true}}
 const markTutorial=()=>{try{localStorage.setItem(TUTORIAL_KEY,'1')}catch{}}
 function start(){
  const problem=signInProblem(s.identity);if(problem){setNotice(problem);return}if(saved&&s.identity.code&&savedKey===practiceKey(slug,s.identity)){setNotice('Resume the saved work or choose Start over.');return}
  cleared.current=false;setNotice('');const first=!readOnly&&!tutorialSeen()
  setS({...fresh(),identity:s.identity,scene:'practice',seed:Math.floor(Math.random()*1000000)+1,started:Date.now(),tab:first?'game':'scratch'})
  // First time on this iPad: open the court full width and explain shooting before the first question.
  if(first){setShooting(true);setTutorial('practice')}
 }
 function finishTutorial(){markTutorial();setTutorial(null);setShooting(false);setS(old=>({...old,tab:'scratch'}))}
 function practiceRound(){markTutorial();setTutorial(null);tutorialRound.current=true;hoop.current?.introRound(20,s.identity.first)}
 function check(at:number){
  if(stat.checked||stat.selected<0)return
  const right=stat.selected===q.answer,streak=right?stat.streak+1:0,newGold=stat.best<3&&streak>=3,n=s.current+1
  const h=hoopAfterCheck(stat,right,newGold)
  // The explanation opens in its own tab; remember the tool tab to go back to on Next question.
  setS(old=>{if(old.tab!=='explain'&&old.tab!=='game')toolTab.current=old.tab;return {...old,tab:'explain',topics:{...old.topics,[old.current]:{...(old.topics[old.current]??blank()),checked:true,streak,best:Math.max(stat.best,Math.min(3,streak)),correct:stat.correct+Number(right),missed:stat.missed+Number(!right),history:[...stat.history,{question:q.prompt,given:q.givens,selected:q.choices[stat.selected],correct:q.choices[q.answer],right,at}],...h.patch}}}})
  setGained(newGold?0:h.gained);setPing(at)
  if(h.autoShoot)window.setTimeout(()=>shoot(s.current,{...stat,...h.patch}),1300)
  if(!right)return
  setStamp(q.id);setPop({n,at})
  if(newGold){
   const count=gold+1
   window.setTimeout(()=>geometricBurst(document.getElementById(`act-nav-${n}`),count===5?60:30),80)
   if(count===5)window.setTimeout(()=>geometricBurst(document.querySelector('.act-progress'),60),500)
   setBanner({at,text:count===5?'Round 1 champion! All five gold stars.':count===1?`Swish! Your first gold star, skill ${n}.`:`Nothing but net! Gold star on skill ${n}.`})
   window.setTimeout(()=>setGoldSplash(true),1100)
  }
 }
 // Shooting time: open the court full width with the "Now shooting" pop-over; the round starts when the student presses Shoot.
 function shoot(skill:number,topic:Topic){
  if(topic.hoop!=='ready')return
  const seconds=hoopSeconds(topic)
  setGoldSplash(false)
  setS(old=>{if(old.tab!=='game')tabBeforeShot.current=old.tab==='explain'?toolTab.current:old.tab;return {...old,tab:'game',hoopLive:{skill,seconds,made:0,points:0,left:seconds},topics:{...old.topics,[skill]:{...(old.topics[skill]??blank()),hoop:'used'}}}})
  setShooting(true);hoop.current?.introRound(seconds,s.identity.first)
  window.requestAnimationFrame(()=>document.querySelector('.act-tools')?.scrollIntoView({block:'nearest',behavior:'smooth'}))
 }
 // "Not now" puts the shot back, ready for later (shooting is never required).
 function skipShot(){
  const skill=s.hoopLive?.skill,back=tutorialRound.current?'scratch':tabBeforeShot.current;tutorialRound.current=false;tabBeforeShot.current=null
  setShooting(false);setS(old=>({...old,tab:back??old.tab,hoopLive:null,topics:skill===undefined?old.topics:{...old.topics,[skill]:{...(old.topics[skill]??blank()),hoop:'ready'}}}))
 }
 function onShot(r:{made:number;points:number;left:number}){setS(old=>old.hoopLive?{...old,hoopLive:{...old.hoopLive,...r}}:old)}
 // Round over: keep its score (not the tutorial's practice round), then after the TIME! splash go back to the question.
 function roundEnd(r:HoopShotRoundEnd){
  const practice=tutorialRound.current;tutorialRound.current=false
  if(!practice)setS(old=>{const live=old.hoopLive;return {...old,hoopLive:null,hoopRounds:[...(old.hoopRounds??[]),{skill:live?.skill??old.current,seconds:r.seconds,made:r.made,points:r.points,attempts:r.attempts}]}})
  window.setTimeout(()=>{setShooting(false);const back=practice?'scratch':tabBeforeShot.current;tabBeforeShot.current=null;if(back)setS(old=>old.tab==='game'?{...old,tab:back}:old)},2400)
 }
 function backToTools(){setS(old=>old.tab==='explain'?{...old,tab:toolTab.current}:old)}
 function nextQuestion(){updateTopic({bankVersion:2,version:stat.version+1,selected:-1,checked:false,strokes:[],graph:undefined});setGained(0);backToTools();questionTop.current?.scrollIntoView({block:'nearest'})}
 function go(current:number){setGained(0);setS(old=>({...old,current,tab:old.tab==='explain'?toolTab.current:old.tab}))}
 function nextSkill(){if(stat.best<3){setLeaveWarn(true);return}go((s.current+1)%5)}
 function seeInDesmos(){const d=desmosPreset(q,s.current);if(!d)return;presetCount.current++;setPreset({key:`${q.id}-${presetCount.current}`,...d});setS(old=>({...old,tab:'desmos'}))}
 function stop(){if(!saveProgress(practiceKey(slug,s.identity),s)){setNotice('This browser could not save progress. Keep this page open until you finish.');setConfirm(null);return}setSaved(s);setSavedKey(practiceKey(slug,s.identity));setS(old=>({...old,scene:'welcome'}));setConfirm(null);setNotice('Progress saved on this iPad. Resume within 7 days.')}
 // Resuming without a code: the practice continues unlogged, even if it was saved with a code (older saves).
 const own=(st:State):State=>s.identity.code||!st.identity.code?st:{...st,identity:{...st.identity,code:undefined,mode:'guest'}}
 function askResume(){if(s.identity.code){resume();return}setConfirm('choice')}
 function haveCode(){setConfirm(null);setS(old=>old.identity.mode==='guest'?{...old,identity:{...old.identity,mode:undefined}}:old);setNotice('Type your access code, then press Resume saved practice.');window.setTimeout(()=>(document.getElementById('act-code') as HTMLInputElement|null)?.focus(),50)}
 function resume(){const d=loadProgress<State>(savedKey);setConfirm(null);if(!d){setSaved(null);setNotice('The saved progress has expired. Start a new practice.');return}cleared.current=false;setS(own(normalizeSave(d.data)));setSaved(null);setNotice('')}
 const report=()=>setS(old=>({...old,scene:'report',ended:Date.now()}))
 const reportLabel=gold===5?'Get completion report':'Get grade report'
 const right=stat.checked&&stat.selected===q.answer,run=Math.min(3,stat.streak),secured=stat.best>=3,highlight=stat.checked?graphHighlight(q):null
 const nextStars=<span className="pe-mini" aria-hidden="true">{secured?<GoldStar/>:[0,1,2].map(k=><BlueStar key={k} on={stat.streak>k}/>)}</span>
 return <main className={`act-app act-v2 ${readOnly?'act-readonly':''}`} inert={readOnly||undefined}>
  <header className="act-header"><div><p className="act-eyebrow"><Basketball/>{show(preactRound)}</p><div className="act-title-row"><h1>{show(preactTitle)}</h1><button type="button" className="act-info" onClick={()=>setInfo(true)} aria-label="About this widget">i</button>{teacherMode.teacher&&!readOnly&&<TeacherBar show={show} onSignOut={teacherMode.signOut}/>}</div></div>
   {s.scene==='practice'&&<div className="act-identity"><strong data-no-translate>{name}</strong><span><b data-no-translate>{alias||(s.identity.mode==='teacher'?show('Teacher'):s.identity.mode==='guest'?show('No access code'):'')}</b>{s.identity.hour&&<> · {show('Section')} <b data-no-translate>{s.identity.hour}</b></>}</span></div>}</header>
  {s.scene==='welcome'&&<SkillWelcome catchphrase="Five skills. Three in a row." skill={preactSkill} skills={preactSkills} goalFirst visual={<div className="pe-bounce" aria-hidden="true"><div className="pe-bounce-x"><div className="pe-bounce-y"><Basketball/></div></div><span className="pe-bounce-floor"/></div>} goal={<ul className="pe-goals"><li><span>{show('3 correct in a row per skill')}</span> <span className="act-goal-stars" aria-hidden="true"><BlueStar on/><BlueStar on/><BlueStar on/></span></li><li><span>{show('Earn a gold star in each skill')}</span> <GoldStar/></li><li><span>{show('Each gold star = 45 seconds of Hoop Shot')}</span></li></ul>} scoreNote={show('A miss resets only the current skill’s streak. Gold already earned stays yours.')}><CodeSignIn value={s.identity} show={show} teacher={actTeachers.find(x=>x.id===teacherMode.who)??null} onChange={patch=>{setNotice('');setS(old=>({...old,identity:{...old.identity,...patch}}))}}/><div className="act-actions"><button type="button" className="act-btn act-btn-go act-btn-big" onClick={start}>{show('Start Skill Practice')}</button><button type="button" className="act-btn pe-replay" onClick={()=>setTutorial('replay')}><Basketball/>{show('How to shoot')}</button>{saved&&<><button type="button" className="act-btn" onClick={askResume}>{show('Resume saved practice')}</button><button type="button" className="act-btn" onClick={()=>{if(!window.confirm(t('Start over and erase the saved practice?')))return;clearProgress(savedKey);setSaved(null);setNotice('')}}>{show('Start over')}</button></>}</div></SkillWelcome>}
  {s.scene==='practice'&&<>
   <div className="act-progress">
    <p className="act-goal"><span className="act-goal-stars" aria-hidden="true"><BlueStar on/><BlueStar on/><BlueStar on/></span> <span>{show('3 blue stars in a row = 1 gold star.')}</span> <strong>{show('Get a gold star on all 5 skills!')}</strong></p>
    <div className="act-stat"><span>{show('Number correct')}</span><strong data-no-translate>{totalCorrect}</strong></div>
    <div className="act-stat"><span>{show('Misses')}</span><strong data-no-translate>{misses}</strong></div>
    <div className="act-stat act-stat-gold"><span>{show('Gold stars')}</span><strong data-no-translate>{gold}<small>/5</small></strong></div>
    <button type="button" className={`act-btn ${gold===5?'act-btn-go':''}`} onClick={report}>{show(reportLabel)}</button>
   </div>
   <nav className="act-nav" aria-label="Choose a question type">{preactSkills.map((skill,i)=>{const n=i+1,topic=all[i],won=topic.best>=3,popping=pop?.n===n
    return <button key={i} id={`act-nav-${n}`} type="button" onClick={()=>go(i)} aria-current={s.current===i?'step':undefined} className={`act-nav-btn ${won?'act-nav-gold':''}`} aria-label={`${t('Question type')} ${n}: ${t(skill)}. ${won?t('Gold star earned.'):`${Math.min(3,topic.streak)} / 3`}`}>
     {won?<GoldStar n={n} pop={popping}/>:<b className="act-nav-num" data-no-translate>{n}</b>}<span className="act-nav-name">{show(skill)}</span>{topic.hoop==='ready'&&<span className="act-nav-hoop" title={`${hoopSeconds(topic)} s`}><Basketball/></span>}{!won&&<span className="act-mini">{[0,1,2].map(k=><BlueStar key={k} on={topic.streak>k} pop={popping&&k===topic.streak-1}/>)}</span>}</button>})}</nav>
   {banner&&<div key={banner.at} className="act-banner" role="status"><Basketball/>{show(banner.text)}</div>}
   <div className={`act-workspace ${(shooting||readOnly&&!!s.hoopLive)&&s.tab==='game'?'act-shooting':''}`}>
    <section className="act-paper act-problem" ref={questionTop} aria-labelledby="act-prompt">
     <div className="act-problem-head"><span className="act-qnum" data-no-translate>{s.current+1}</span><span className="act-chip">{show(preactSkills[s.current])}</span><span className="act-version">{show('Version')} {stat.version+1}</span>
      <span className="act-run" aria-label={secured?t('Gold star earned.'):`${run} / 3`}>{secured?<><GoldStar/>{show('Gold!')}</>:[0,1,2].map(k=><BlueStar key={k} on={stat.streak>k}/>)}</span>{stat.hoop==='ready'&&<span className="act-bank" data-no-translate><Basketball/>{hoopSeconds(stat)} s</span>}{teacherMode.teacher&&!readOnly&&<CameraButton show={show}/>}</div>
     <h2 id="act-prompt">{show(q.prompt)}</h2>
     {q.collection&&<div className="act-collection"><strong>{show('Collection contents')}</strong>{q.collection.groups.map((g,gi)=><p key={g.label} className={stat.checked&&q.collection!.selected.includes(gi)?'pe-favorable':''}><span className="act-token" style={{background:g.color}} aria-hidden="true"/> <b data-no-translate>{g.count}</b> {show(g.label+' '+q.collection!.object+'s')}</p>)}</div>}
     {q.counts&&<div className="act-collection"><p><span className="act-token" style={{background:tokenColors.orange}} aria-hidden="true"/> <b data-no-translate>{q.counts[0]}</b> {show('orange items')}</p><p><span className="act-token" style={{background:tokenColors.teal}} aria-hidden="true"/> <b data-no-translate>{q.counts[1]}</b> {show('teal items')}</p></div>}
     {q.givens.map((g,i)=><div className="act-given" key={i}><Formula display>{g}</Formula></div>)}
     {q.graph&&<div className="act-figure"><Graph graph={q.graph} highlight={highlight}/></div>}
     <div className="act-answer-area">
      <div className="act-choices">{q.choices.map((choice,i)=><button key={q.id+'-'+i} type="button" disabled={stat.checked} aria-pressed={stat.selected===i} className={`act-choice ${stat.checked?(i===q.answer?'act-right':i===stat.selected?'act-wrong':'act-dim'):stat.selected===i?'act-picked':''}`} onClick={()=>updateTopic({selected:i})}><b className="act-letter" aria-hidden="true">{'ABCD'[i]}</b><span className="act-choice-body"><Formula>{choice}</Formula></span></button>)}</div>
      {right&&stamp===q.id&&<CorrectStamp key={stamp}/>}
     </div>
     <div className="act-actions">
      {!stat.checked?<button type="button" className="act-btn act-btn-court act-btn-big" disabled={stat.selected<0} onClick={()=>check(Date.now())}>{show('Check answer')}</button>
       :<><span className={`pe-status ${right?'right':'miss'}`} role="status">{show(right?'Correct!':'Missed. See Explain →')}</span><button type="button" className="act-btn act-btn-go act-btn-big pe-next" onClick={nextQuestion}>{show('Next question')}{nextStars}</button></>}
      <button type="button" className="act-btn act-btn-big" onClick={nextSkill}>{show('Next skill')}</button>
     </div>
     <HoopStrip topic={stat} show={show} onShoot={()=>shoot(s.current,stat)}/>
    </section>
    <section className="act-tools" aria-label="Tools">
     <div className="act-tabs" role="tablist">{TABS.map(tab=><button key={tab} type="button" role="tab" id={'tab-'+tab} className={`act-tab act-tab-${tab} ${tab==='explain'&&ping&&s.tab==='explain'?'pe-ping':''}`} aria-selected={s.tab===tab} aria-controls={'panel-'+tab} onClick={()=>{if(tab!=='game'){setShooting(false);tabBeforeShot.current=null}if(tab!=='explain'&&tab!=='game')toolTab.current=tab;setS(old=>({...old,tab}))}}>{tabIcons[tab]}{show({explain:'Explain',scratch:'Scratch paper',desmos:'Desmos',game:'Hoop Shot',save:'Save'}[tab])}</button>)}</div>
     <section className="act-tab-panel" role="tabpanel" id="panel-explain" aria-labelledby="tab-explain" hidden={s.tab!=='explain'}><ExplainPanel key={q.id+String(stat.checked)} q={q} topic={s.current} checked={stat.checked} right={right} streak={stat.streak} gained={gained} show={show} onDesmos={seeInDesmos}/></section>
     <section className="act-tab-panel" role="tabpanel" id="panel-scratch" aria-labelledby="tab-scratch" hidden={s.tab!=='scratch'}><ScratchPad key={q.id} height={420} smooth strokes={stat.strokes} onStrokesChange={strokes=>updateTopic({strokes})} readOnly={readOnly}/></section>
     {s.tab==='desmos'&&<section className="act-tab-panel" role="tabpanel" id="panel-desmos" aria-labelledby="tab-desmos"><Calculator key={q.id} saved={stat.graph} onChange={graph=>updateTopic({graph})} preset={preset?.key.startsWith(q.id)?preset:null}/></section>}
     <HoopShotPanel ref={hoop} hidden={s.tab!=='game'} readOnly={readOnly} live={s.hoopLive} onShot={onShot} onRoundEnd={roundEnd} fanName={s.identity.first} show={show} onSkip={skipShot} waitingHint={t(`Get 3 in a row to earn ${goldSeconds} seconds of shooting`)} overlay={tutorial==='practice'&&!readOnly?<HoopTutorial show={show} practice onPractice={practiceRound} onDone={finishTutorial}/>:!readOnly&&!shooting&&!s.hoopLive?<div className="sb-cover"><Scoreboard entries={board.entries} status={board.status} mine={boardMe?{name:boardMe.name,hour:boardMe.hour}:undefined} show={show}/></div>:null}/>
     <section className="act-tab-panel act-save" role="tabpanel" id="panel-save" aria-labelledby="tab-save" hidden={s.tab!=='save'}><h3>{show('Your progress')}</h3><p className="act-save-name" data-no-translate>{name}</p><p className="act-muted">{show('Section')} <span data-no-translate>{s.identity.hour}</span></p><dl><div><dt>{show('Gold stars')}</dt><dd data-no-translate>{gold}/5</dd></div><div><dt>{show('Number correct')}</dt><dd data-no-translate>{totalCorrect}</dd></div><div><dt>{show('Misses')}</dt><dd data-no-translate>{misses}</dd></div><div><dt>{show('Shot seconds earned')}</dt><dd data-no-translate>{earned}</dd></div></dl><p>{show('Every skill has its own streak. You may move freely between them.')}</p><button type="button" className="act-btn act-btn-go" onClick={()=>setConfirm('stop')}>{show('Stop & resume later')}</button><button type="button" className="act-btn" onClick={report}>{show(reportLabel)}</button></section>
    </section>
   </div>
   {gold===5&&<div className="act-all-done"><strong><Basketball/>{show('Five gold stars. All five skills secured!')}</strong><button type="button" className="act-btn act-btn-go" onClick={report}>{show(reportLabel)}</button></div>}
   {goldSplash&&!readOnly&&<GoldSplash show={show} onShoot={()=>shoot(s.current,stat)} onMore={()=>{setGoldSplash(false);nextQuestion()}}/>}
   {leaveWarn&&!readOnly&&<LeaveWarning run={run} show={show} onBack={()=>setLeaveWarn(false)} onLeave={()=>{setLeaveWarn(false);go((s.current+1)%5)}}/>}
  </>}
  {s.scene==='report'&&<CompletionFlow slug={slug} name={name} hour={s.identity.hour} completedAt={s.ended} timing={{startedAt:s.started,endedAt:s.ended}} score={`${gold}/5 ${t('gold stars')}`} stats={[{label:'Number correct',value:totalCorrect},{label:'Misses',value:misses},{label:'Question types mastered',value:`${gold}/5`},{label:'Shot seconds earned',value:earned}]} headline={[gold===5?'All five skills secured.':'Progress record — more practice is available.']} details={all.flatMap((a,i)=>[`${i+1}. ${t(preactSkills[i])} · ${t('Best')}: ${a.best}/3 · ${t('Correct')}: ${a.correct} · ${t('Misses')}: ${a.missed}`,...a.history.map((h,n)=>`${n+1}. ${t(h.right?'Correct':'Missed')} · ${t('Your answer')}: ${reportChoice(h.selected)} · ${t('Correct answer')}: ${reportChoice(h.correct)} · ${new Date(h.at).toLocaleString()}`)])} jumpNav affirmations={{items:preactAffirmations,value:s.feel??[0,0,0,0,0],onChange:(i,v)=>setS(old=>{const feel=[...(old.feel??[0,0,0,0,0])] as Affirmation[];feel[i]=v;return {...old,feel}})}} onReturn={()=>setS(old=>({...old,scene:'practice'}))} onImageSaved={()=>{if(gold===5){cleared.current=true;clearProgress(practiceKey(slug,s.identity))}}}/>}
  {notice&&<p className="act-notice" role="alert">{show(notice)}</p>}{confirm==='choice'&&<ResumeChoice show={show} onCode={haveCode} onNoCode={()=>setConfirm('resume')} onCancel={()=>setConfirm(null)}/>}{confirm&&confirm!=='choice'&&<LocalResumeConfirm kind={confirm} identity={saved?.identity??s.identity} onNo={()=>setConfirm(null)} onYes={confirm==='stop'?stop:resume}/>}
  {tutorial==='replay'&&<HoopTutorial show={show} practice={false} onPractice={()=>setTutorial(null)} onDone={()=>setTutorial(null)}/>}
  <dialog ref={dialog} className="act-dialog" onCancel={e=>{e.preventDefault();setInfo(false)}}><h2>{show(preactTitle)}</h2><ul>{preactInfo.map(b=><li key={b.label}><b>{show(b.label)}: </b>{show(b.value)}</li>)}</ul><button type="button" className="act-btn" onClick={()=>setInfo(false)}>{show('Close')}</button></dialog>
  {s.scene==='welcome'&&<Link className="act-back" href="/act/preact">← {show('PreACT Labs')}</Link>}
  {s.scene==='welcome'&&!readOnly&&!teacherMode.teacher&&<TeacherSignIn mode={teacherMode} show={show}/>}
 </main>
}
