'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import Link from 'next/link'
import {Math as Formula} from '@/components/Math'
import SkillWelcome,{SkillIdentityFields} from '@/components/practice/SkillWelcome'
import CompletionFlow from '@/components/practice/CompletionFlow'
import LocalResumeConfirm from '@/components/practice/LocalResumeConfirm'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {clearProgress,loadProgress,saveProgress} from '@/lib/local-progress'
import ScratchPad,{type ScratchStroke} from '../../graph-linear/ScratchPad'
import {CorrectStamp,geometricBurst} from '../eoc-algebra-2-review/Celebrate'
import {Basketball,BlueStar,GoldStar} from './ActMarks'
import HoopShotPanel,{gameTabIcon,type HoopShotHandle,type HoopShotRoundEnd} from './HoopShotPanel'
import {HoopCard,bankLabel,hoopAfterCheck,hoopSeconds,normalizeHoop,type HoopLive,type HoopRound} from './hoop'
import {useActBridge,incomingState} from './bridge'
import {CameraButton,TeacherBar,useTeacher} from './TeacherTools'
import Calculator from '../preact-five/Calculator'
import type {RoundConfig} from '@/lib/preact-rounds'
/** PreACT March Madness rounds 3+ (Skills 11–15, 16–20, ...): one engine with the exact look, rules, Hoop Shot time,
 *  teacher tools and MathBoard bridge of Skills 6–10 (preact-six-ten/Lab.tsx, left as is). Device-only; no uploads.
 *  Each round supplies its questions and figures through a RoundConfig. */
export default function makeRoundLab<F>(cfg:RoundConfig<F>){
const {slug,app:APP,first,title:roundTitle,round:roundEyebrow,skillText,skills:roundSkills,info:roundInfo,question:roundQuestion,Figure,ChoiceFigure}=cfg
const roundNo=cfg.roundNo,N=roundSkills.length,six=N===6
// Six-skill rounds (Skills 31–36) say six instead of five; Spanish rows live with the round's questions.
const words={catch:six?'Six skills. Three in a row.':'Five skills. Three in a row.',goal:six?'Get a gold star on all 6 skills!':'Get a gold star on all 5 skills!',done:six?'Six gold stars. All six skills secured!':'Five gold stars. All five skills secured!',head:six?'All six skills secured.':'All five skills secured.',champ:six?'All six gold stars.':'All five gold stars.'}
type Attempt={question:string;given:string[];selected:string;correct:string;right:boolean;at:number}
type Topic={version:number;selected:number;checked:boolean;streak:number;best:number;correct:number;missed:number;history:Attempt[];strokes:ScratchStroke[];graph?:unknown;hoop?:'ready'|'used';hoopBonus?:number;hoopBonusOver?:boolean}
const blank=():Topic=>({version:0,selected:-1,checked:false,streak:0,best:0,correct:0,missed:0,history:[],strokes:[]})
type Tab='scratch'|'desmos'|'game'|'save'
type State={identity:{first:string;last:string;hour:string};scene:'welcome'|'practice'|'report';seed:number;current:number;topics:Record<number,Topic>;tab:Tab;started:number;ended:number;hoopLive?:HoopLive;hoopRounds?:HoopRound[]}
// Saves from before the redesign may hold tab 'answers' (answers now sit under the question).
const normalizeSave=(s:State):State=>{const n:State={...s,tab:(['scratch','desmos','game','save'] as string[]).includes(s.tab)?s.tab:'scratch'};return {...n,topics:normalizeHoop(n.topics,s.hoopLive),hoopLive:null,hoopRounds:Array.isArray(s.hoopRounds)?s.hoopRounds:[]}}
const fresh=():State=>({identity:{first:'',last:'',hour:''},scene:'welcome',seed:1,current:0,topics:{},tab:'scratch',started:0,ended:0})
const questionOf=(s:State)=>{const stat=s.topics[s.current]??blank();return roundQuestion(s.current,stat.version,s.seed)}
/** MathBoard snapshot: score = gold stars out of N (the widget's own grade). customState.state restores the whole widget; liveView is a plain-text summary. */
function snapshot(s:State){
 const all=Array.from({length:N},(_,i)=>s.topics[i]??blank()),gold=all.filter(a=>a.best>=3).length,correct=all.reduce((n,a)=>n+a.correct,0),missed=all.reduce((n,a)=>n+a.missed,0),stat=all[s.current]
 let prompt='',choices:string[]=[];try{const q=questionOf(s);prompt=q.prompt;choices=q.choices.map((c,i)=>`${'ABCD'[i]}. ${c}`)}catch{}
 const rounds=s.hoopRounds??[]
 return {app:APP,version:1,score:gold,maxScore:N,isComplete:gold===N,scoreDisplay:`${gold}/${N}`,totalItems:N,answeredItems:all.filter(a=>a.correct+a.missed>0).length,longestStreak:all.reduce((m,a)=>Math.max(m,a.streak),0),
  extraData:{goldStars:gold,numberCorrect:correct,misses:missed,currentSkill:s.current+1,shootingRounds:rounds.length,shotsMade:rounds.reduce((n,r)=>n+r.made,0),shootingPoints:rounds.reduce((n,r)=>n+r.points,0)},
  customState:{state:s,liveView:{scene:s.scene,skill:s.current+1,version:stat.version+1,prompt,choices,selected:stat.selected>=0?'ABCD'[stat.selected]:'',checked:stat.checked,blueStars:Math.min(3,stat.streak),gold:stat.best>=3,tool:s.tab,shooting:s.hoopLive??null,goldStars:gold,numberCorrect:correct}}}
}
function readState(incoming:unknown):State|null{const v=incomingState(incoming,APP,N);if(!v)return null;const st=v as unknown as State;return {...fresh(),...st,topics:st.topics,tab:(['scratch','desmos','game','save'] as string[]).includes(st.tab)?st.tab:'scratch'}}
const reportChoice=(text:string)=>text.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g,'($1)/($2)').replace(/\\le/g,'≤').replace(/\\ge/g,'≥').replace(/\\approx/g,'≈').replace(/\^\\circ/g,'°').replace(/\\mathrm\{([^}]+)\}/g,'$1').replace(/\\ /g,' ').replace(/\\,/g,' ').replace(/\s+/g,' ').trim()
function Rich({value}:{value:string}){return <>{value.split('$').map((s,i)=>i%2?<Formula key={i}>{s}</Formula>:<span key={i}>{s}</span>)}</>}
const tabIcons:Record<Tab,ReactNode>={desmos:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21C8 21 9 4 12 4S15 21 21 21M2 12.5H22M12 2V22"/></svg>,game:gameTabIcon,scratch:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l4-1L19 8l-3-3L5 16l-1 4zM14 7l3 3"/></svg>,save:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h11l3 3v15H5zM8 3v6h8V3M8 21v-7h8v7"/></svg>}
return function RoundLab(){
 const [s,setS]=useState<State>(fresh),[saved,setSaved]=useState<State|null>(null),[notice,setNotice]=useState(''),[confirm,setConfirm]=useState<'stop'|'resume'|null>(null),[info,setInfo]=useState(false),[pop,setPop]=useState<{n:number;at:number}|null>(null),[banner,setBanner]=useState<{text:string;at:number}|null>(null),[stamp,setStamp]=useState(''),[shooting,setShooting]=useState(false),teacherMode=useTeacher()
 const dialog=useRef<HTMLDialogElement>(null),cleared=useRef(false),questionTop=useRef<HTMLElement>(null),hoop=useRef<HoopShotHandle>(null),tabBeforeShot=useRef<Tab|null>(null),{translate:t,displayText}=useWidgetLanguage(),show=displayText??t
 const stat=s.topics[s.current]??blank(),q=roundQuestion(s.current,stat.version,s.seed),all=Array.from({length:N},(_,i)=>s.topics[i]??blank()),gold=all.filter(a=>a.best>=3).length,totalCorrect=all.reduce((n,a)=>n+a.correct,0),misses=all.reduce((n,a)=>n+a.missed,0),name=`${s.identity.first} ${s.identity.last}`.trim()
 const readOnly=useActBridge({state:s,read:readState,snapshot,apply:next=>{setStamp('');setShooting(false);setS(new URLSearchParams(location.search).get('mathboardDisplay')==='1'?next:normalizeSave(next))}})
 useEffect(()=>{let active=true;void Promise.resolve().then(()=>{if(new URLSearchParams(location.search).get('mathboardDisplay')==='1')return;const d=loadProgress<State>(slug);if(active&&d?.data?.started&&d.data.current>=0&&d.data.current<N&&d.data.topics){setSaved(normalizeSave(d.data));setS(old=>({...old,identity:d.data.identity}))}});return()=>{active=false}},[])
 useEffect(()=>{if(readOnly)return;if(s.started&&s.scene!=='welcome'&&!cleared.current&&!saveProgress(slug,s))queueMicrotask(()=>setNotice('This browser could not save progress. Keep this page open until you finish.'))},[s,readOnly])
 useEffect(()=>{if(info&&!dialog.current?.open)dialog.current?.showModal();if(!info&&dialog.current?.open)dialog.current.close()},[info])
 useEffect(()=>{if(!banner)return;const id=window.setTimeout(()=>setBanner(null),3900);return()=>window.clearTimeout(id)},[banner])
 function updateTopic(patch:Partial<Topic>){setS(old=>({...old,topics:{...old.topics,[old.current]:{...(old.topics[old.current]??blank()),...patch}}}))}
 function start(){if(!s.identity.first.trim()||!s.identity.last.trim()||!s.identity.hour){setNotice('Enter your first name, last name and class hour.');return}if(saved){setNotice('Resume the saved work or choose Start over.');return}cleared.current=false;setNotice('');setS({...fresh(),identity:s.identity,scene:'practice',seed:Math.floor(Math.random()*1000000)+1,started:Date.now()})}
 const label=(i:number)=>q.choiceFigures?`${t('Graph')} ${'ABCD'[i]}: ${reportChoice(q.choices[i])}`:q.choices[i]
 function check(at:number){
  if(stat.checked||stat.selected<0)return
  const right=stat.selected===q.answer,streak=right?stat.streak+1:0,newGold=stat.best<3&&streak>=3,n=s.current+first
  const h=hoopAfterCheck(stat,right,newGold)
  updateTopic({checked:true,streak,best:Math.max(stat.best,Math.min(3,streak)),correct:stat.correct+Number(right),missed:stat.missed+Number(!right),history:[...stat.history,{question:q.prompt,given:q.givens,selected:label(stat.selected),correct:label(q.answer),right,at}],...h.patch})
  // Full bonus (70 s): start shooting after the CORRECT stamp.
  if(h.autoShoot)window.setTimeout(()=>shoot(s.current,{...stat,...h.patch}),1300)
  if(!right)return
  setStamp(q.id);setPop({n,at})
  if(newGold){
   const count=gold+1
   window.setTimeout(()=>geometricBurst(document.getElementById(`act-nav-${n}`),count===N?60:30),80)
   if(count===N)window.setTimeout(()=>geometricBurst(document.querySelector('.act-progress'),60),500)
   setBanner({at,text:count===N?`Round ${roundNo} champion! ${words.champ}`:count===1?`Swish! Your first gold star, skill ${n}.`:`Nothing but net! Gold star on skill ${n}.`})
  }
 }
 // Shooting time: open the Hoop Shot tab full width and start the timed round for this skill.
 function shoot(skill:number,topic:Topic){
  if(topic.hoop!=='ready')return
  const seconds=hoopSeconds(topic)
  setS(old=>{if(old.tab!=='game')tabBeforeShot.current=old.tab;return {...old,tab:'game',hoopLive:{skill,seconds,made:0,points:0,left:seconds},topics:{...old.topics,[skill]:{...(old.topics[skill]??blank()),hoop:'used'}}}})
  setShooting(true);hoop.current?.startRound(seconds)
  window.requestAnimationFrame(()=>document.querySelector('.act-tools')?.scrollIntoView({block:'nearest',behavior:'smooth'}))
 }
 function onShot(r:{made:number;points:number;left:number}){setS(old=>old.hoopLive?{...old,hoopLive:{...old.hoopLive,...r}}:old)}
 // Round over: keep its score, then after the TIME! splash go back to the question and the tab the student was using.
 function roundEnd(r:HoopShotRoundEnd){
  setS(old=>{const live=old.hoopLive;return {...old,hoopLive:null,hoopRounds:[...(old.hoopRounds??[]),{skill:live?.skill??old.current,seconds:r.seconds,made:r.made,points:r.points,attempts:r.attempts}]}})
  window.setTimeout(()=>{setShooting(false);const back=tabBeforeShot.current;tabBeforeShot.current=null;if(back)setS(old=>old.tab==='game'?{...old,tab:back}:old)},2400)
 }
 function replacement(){updateTopic({version:stat.version+1,selected:-1,checked:false,strokes:[],graph:undefined});questionTop.current?.scrollIntoView({block:'nearest'})}
 function go(current:number){setS(old=>({...old,current}))}
 function stop(){if(!saveProgress(slug,s)){setNotice('This browser could not save progress. Keep this page open until you finish.');setConfirm(null);return}setSaved(s);setS(old=>({...old,scene:'welcome'}));setConfirm(null);setNotice('Progress saved on this iPad. Resume within 7 days.')}
 function resume(){const d=loadProgress<State>(slug);setConfirm(null);if(!d){setSaved(null);setNotice('The saved progress has expired. Start a new practice.');return}cleared.current=false;setS(normalizeSave(d.data));setSaved(null);setNotice('')}
 const report=()=>setS(old=>({...old,scene:'report',ended:Date.now()}))
 const right=stat.checked&&stat.selected===q.answer,run=Math.min(3,stat.streak),secured=stat.best>=3,graphChoices=!!q.choiceFigures
 return <main className={`act-app ${readOnly?'act-readonly':''}`} inert={readOnly||undefined}>
  <header className="act-header"><div><p className="act-eyebrow"><Basketball/>{show(roundEyebrow)}</p><div className="act-title-row"><h1>{show(roundTitle)}</h1><button type="button" className="act-info" onClick={()=>setInfo(true)} aria-label="About this widget">i</button>{teacherMode.teacher&&!readOnly&&<TeacherBar show={show} onSignOut={teacherMode.signOut}/>}</div></div>
   {s.scene==='practice'&&<div className="act-identity"><strong data-no-translate>{name}</strong><span>{show('Class hour')} <b data-no-translate>{s.identity.hour}</b></span></div>}</header>
  {s.scene==='welcome'&&<SkillWelcome catchphrase={words.catch} skill={skillText} visual={<div className="act-welcome-visual"><Basketball/></div>} goal={<><p className="act-welcome-goal"><span className="act-goal-stars"><BlueStar on/><BlueStar on/><BlueStar on/></span> <span aria-hidden="true">→</span> <GoldStar n={1}/></p><p>{show('Earn a gold star in each skill.')}<br/>{show('Three correct in a row, per skill.')}</p></>} scoreNote={show('A miss resets only the current skill’s streak. Gold already earned stays yours.')}><SkillIdentityFields value={s.identity} onChange={(field,value)=>setS(old=>({...old,identity:{...old.identity,[field]:value}}))}/><div className="act-actions"><button type="button" className="act-btn act-btn-go act-btn-big" onClick={start}>{show('Start Skill Practice')}</button>{saved&&<><button type="button" className="act-btn" onClick={()=>setConfirm('resume')}>{show('Resume saved practice')}</button><button type="button" className="act-btn" onClick={()=>{if(!window.confirm(t('Start over and erase the saved practice?')))return;clearProgress(slug);setSaved(null);setNotice('')}}>{show('Start over')}</button></>}</div></SkillWelcome>}
  {s.scene==='practice'&&<>
   <div className="act-progress">
    <p className="act-goal"><span className="act-goal-stars" aria-hidden="true"><BlueStar on/><BlueStar on/><BlueStar on/></span> <span>{show('3 blue stars in a row = 1 gold star.')}</span> <strong>{show(words.goal)}</strong></p>
    <div className="act-stat"><span>{show('Number correct')}</span><strong data-no-translate>{totalCorrect}</strong></div>
    <div className="act-stat"><span>{show('Misses')}</span><strong data-no-translate>{misses}</strong></div>
    <div className="act-stat act-stat-gold"><span>{show('Gold stars')}</span><strong data-no-translate>{gold}<small>/{N}</small></strong></div>
    <button type="button" className="act-btn" onClick={report}>{show('Get grade report')}</button>
   </div>
   <nav className="act-nav" style={six?{gridTemplateColumns:"repeat(6,minmax(0,1fr))"}:undefined} aria-label="Choose a question type">{roundSkills.map((skill,i)=>{const n=i+first,topic=all[i],won=topic.best>=3,popping=pop?.n===n
    return <button key={i} id={`act-nav-${n}`} type="button" onClick={()=>go(i)} aria-current={s.current===i?'step':undefined} className={`act-nav-btn ${won?'act-nav-gold':''}`} aria-label={`${t('Question type')} ${n}: ${t(skill)}. ${won?t('Gold star earned.'):`${Math.min(3,topic.streak)} / 3`}`}>
     {won?<GoldStar n={n} pop={popping}/>:<b className="act-nav-num" data-no-translate>{n}</b>}<span className="act-nav-name">{show(skill)}</span>{topic.hoop==='ready'&&<span className="act-nav-hoop" title={`${hoopSeconds(topic)} s`}><Basketball/></span>}{!won&&<span className="act-mini">{[0,1,2].map(k=><BlueStar key={k} on={topic.streak>k} pop={popping&&k===topic.streak-1}/>)}</span>}</button>})}</nav>
   {banner&&<div key={banner.at} className="act-banner" role="status"><Basketball/>{show(banner.text)}</div>}
   <div className={`act-workspace ${(shooting||readOnly&&!!s.hoopLive)&&s.tab==='game'?'act-shooting':''}`}>
    <section className="act-paper act-problem" ref={questionTop} aria-labelledby="act-prompt">
     <div className="act-problem-head"><span className="act-qnum" data-no-translate>{s.current+first}</span><span className="act-chip">{show(roundSkills[s.current])}</span><span className="act-version">{show('Version')} {stat.version+1}</span>
      <span className="act-run" aria-label={secured?t('Gold star earned.'):`${run} / 3`}>{secured?<><GoldStar/>{show('Gold!')}</>:[0,1,2].map(k=><BlueStar key={k} on={stat.streak>k}/>)}</span>{bankLabel(stat)&&<span className="act-bank" data-no-translate><Basketball/>{bankLabel(stat)}</span>}{teacherMode.teacher&&!readOnly&&<CameraButton show={show}/>}</div>
     <h2 id="act-prompt"><Rich value={show(q.prompt)}/></h2>
     {q.givens.map((g,i)=><div className="act-given" key={i}><Formula display>{g}</Formula></div>)}
     {q.figure&&Figure&&<div className="act-figure"><Figure figure={q.figure}/></div>}
     <div className="act-answer-area">
      <div className={`act-choices ${graphChoices?'act-choices-graphs':''} ${q.wide?'act-choices-wide':''}`}>{q.choices.map((choice,i)=>{const fig=q.choiceFigures?.[i],name=`${t('Graph')} ${'ABCD'[i]}`;return <button key={q.id+'-'+i} type="button" disabled={stat.checked} aria-pressed={stat.selected===i} aria-label={fig?name:undefined} className={`act-choice ${stat.checked?(i===q.answer?'act-right':i===stat.selected?'act-wrong':'act-dim'):stat.selected===i?'act-picked':''}`} onClick={()=>updateTopic({selected:i})}><b className="act-letter" aria-hidden="true">{'ABCD'[i]}</b><span className="act-choice-body">{fig&&ChoiceFigure?<ChoiceFigure figure={fig} label={name}/>:q.textChoices?<Rich value={show(choice)}/>:<Formula>{choice}</Formula>}</span></button>})}</div>
      {right&&stamp===q.id&&<CorrectStamp key={stamp}/>}
     </div>
     {!stat.checked&&<div className="act-actions"><button type="button" className="act-btn act-btn-court act-btn-big" disabled={stat.selected<0} onClick={()=>check(Date.now())}>{show('Check answer')}</button><span className="act-note">{show(graphChoices?'Compare the four graphs, then check. A replacement tests the same skill.':'Choose one answer, then check. A replacement tests the same skill.')}</span></div>}
     {stat.checked&&<section className={`act-feedback ${right?'act-feedback-right':'act-feedback-miss'}`} role="status"><strong>{show(right?(stat.streak===3?'Gold star—three in a row!':'Correct! Keep building your streak.'):'A useful miss. Learn it, then try a replacement.')}</strong>{!right&&<p><b>{show('Correct answer')}: </b>{graphChoices?<>{t('Graph')} {'ABCD'[q.answer]} · <Formula>{q.choices[q.answer]}</Formula></>:q.textChoices?<Rich value={show(q.choices[q.answer])}/>:<Formula>{q.choices[q.answer]}</Formula>}</p>}{right&&graphChoices&&<p><Formula>{q.choices[q.answer]}</Formula></p>}{q.solution.map((line,i)=><p key={i}><Rich value={show(line)}/></p>)}<div className="act-actions"><button type="button" className="act-btn act-btn-go" onClick={replacement}>{show(right?'Next version':'Try replacement problem')}</button>{secured&&s.current<N-1&&<button type="button" className="act-btn" onClick={()=>go(s.current+1)}>{show('Next skill')}</button>}</div></section>}
     <HoopCard topic={stat} show={show} onShoot={()=>shoot(s.current,stat)} onBonus={replacement}/>
    </section>
    <section className="act-tools" aria-label="Tools">
     <div className="act-tabs" role="tablist">{(['desmos','scratch','game','save'] as const).map(tab=><button key={tab} type="button" role="tab" id={'tab-'+tab} className={`act-tab act-tab-${tab}`} aria-selected={s.tab===tab} aria-controls={'panel-'+tab} onClick={()=>{if(tab!=='game'){setShooting(false);tabBeforeShot.current=null}setS(old=>({...old,tab}))}}>{tabIcons[tab]}{show({scratch:'Scratch paper',desmos:'Desmos',game:'Hoop Shot',save:'Save'}[tab])}</button>)}</div>
     <section className="act-tab-panel" role="tabpanel" id="panel-scratch" aria-labelledby="tab-scratch" hidden={s.tab!=='scratch'}><ScratchPad key={q.id} height={420} smooth strokes={stat.strokes} onStrokesChange={strokes=>updateTopic({strokes})} readOnly={readOnly}/></section>
     {s.tab==='desmos'&&<section className="act-tab-panel" role="tabpanel" id="panel-desmos" aria-labelledby="tab-desmos"><Calculator key={q.id} saved={stat.graph} onChange={graph=>updateTopic({graph})}/></section>}
     <HoopShotPanel ref={hoop} hidden={s.tab!=='game'} readOnly={readOnly} live={s.hoopLive} onShot={onShot} onRoundEnd={roundEnd} fanName={s.identity.first} show={show}/>
     <section className="act-tab-panel act-save" role="tabpanel" id="panel-save" aria-labelledby="tab-save" hidden={s.tab!=='save'}><h3>{show('Your progress')}</h3><p className="act-save-name" data-no-translate>{name}</p><p className="act-muted">{show('Class hour')} <span data-no-translate>{s.identity.hour}</span></p><dl><div><dt>{show('Gold stars')}</dt><dd data-no-translate>{gold}/{N}</dd></div><div><dt>{show('Number correct')}</dt><dd data-no-translate>{totalCorrect}</dd></div><div><dt>{show('Misses')}</dt><dd data-no-translate>{misses}</dd></div></dl><p>{show('Every skill has its own streak. You may move freely between them.')}</p><button type="button" className="act-btn act-btn-go" onClick={()=>setConfirm('stop')}>{show('Stop & resume later')}</button><button type="button" className="act-btn" onClick={report}>{show('View progress record')}</button></section>
    </section>
   </div>
   {gold===N&&<div className="act-all-done"><strong><Basketball/>{show(words.done)}</strong><button type="button" className="act-btn act-btn-go" onClick={report}>{show('Get my completion record')}</button></div>}
  </>}
  {s.scene==='report'&&<CompletionFlow slug={slug} name={name} hour={s.identity.hour} completedAt={s.ended} timing={{startedAt:s.started,endedAt:s.ended}} score={`${gold}/${N} ${t('gold stars')}`} stats={[{label:'Number correct',value:totalCorrect},{label:'Misses',value:misses},{label:'Question types mastered',value:`${gold}/${N}`}]} headline={[gold===N?words.head:'Progress record — more practice is available.']} details={all.flatMap((a,i)=>[`${i+first}. ${t(roundSkills[i])} · ${t('Best')}: ${a.best}/3 · ${t('Correct')}: ${a.correct} · ${t('Misses')}: ${a.missed}`,...a.history.map((h,n)=>`${n+1}. ${t(h.right?'Correct':'Missed')} · ${t('Your answer')}: ${reportChoice(h.selected)} · ${t('Correct answer')}: ${reportChoice(h.correct)} · ${new Date(h.at).toLocaleString()}`)])} onReturn={()=>setS(old=>({...old,scene:'practice'}))} onImageSaved={()=>{if(gold===N){cleared.current=true;clearProgress(slug)}}}/>}
  {notice&&<p className="act-notice" role="alert">{show(notice)}</p>}{confirm&&<LocalResumeConfirm kind={confirm} identity={saved?.identity??s.identity} onNo={()=>setConfirm(null)} onYes={confirm==='stop'?stop:resume}/>}
  <dialog ref={dialog} className="act-dialog" onCancel={e=>{e.preventDefault();setInfo(false)}}><h2>{show(roundTitle)}</h2><ul>{roundInfo.map(b=><li key={b.label}><b>{show(b.label)}: </b>{show(b.value)}</li>)}</ul><button type="button" className="act-btn" onClick={()=>setInfo(false)}>{show('Close')}</button></dialog>
  {s.scene==='welcome'&&<Link className="act-back" href="/apps/beta">← {show('Beta apps')}</Link>}
  {s.scene==='welcome'&&!readOnly&&!teacherMode.teacher&&<p className="act-teacher-signin"><button type="button" className="act-link" disabled={teacherMode.busy} onClick={teacherMode.signIn}>{show('Teacher sign-in')}</button>{teacherMode.message&&<span role="alert"> {show(teacherMode.message)}</span>}</p>}
 </main>
}
}
