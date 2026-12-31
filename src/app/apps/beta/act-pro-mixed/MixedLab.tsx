'use client'
import {useCallback,useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import SkillWelcome from '@/components/practice/SkillWelcome'
import CompletionFlow,{type Affirmation} from '@/components/practice/CompletionFlow'
import LocalResumeConfirm from '@/components/practice/LocalResumeConfirm'
import {ResumeChoice,practiceKey} from '../act-review/savedPractice'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {clearProgress,loadProgress,saveProgress} from '@/lib/local-progress'
import {actTeachers,codeName} from '@/lib/act-codes'
import {roundCoach} from '@/lib/preact-rounds-coach'
import {formSize,mixedCategories,mixedClock,mixedForms,mixedQuestion,mixedShotSeconds,mixedStarShare,mixedTest,proMixedEyebrow,proMixedInfo,proMixedSkill,proMixedTitle,scoreMixed,similarItem,type MixedForm} from '@/lib/act-pro-mixed'
import type {ScratchStroke} from '../../graph-linear/ScratchPad'
import CodeSignIn,{signInProblem,type CodeMode} from '../act-review/CodeSignIn'
import {CameraButton,TeacherBar,TeacherSignIn,useTeacher} from '../act-review/TeacherTools'
import {Scoreboard,usePreactBoard} from '../act-review/Scoreboard'
import {useSkillStats} from '../act-review/useSkillStats'
import {RoundExplain} from '../act-review/RoundExplain'
import HoopShotPanel,{type HoopShotHandle} from '../act-review/HoopShotPanel'
import {Basketball,GoldStar} from '../act-review/ActMarks'
import {isObj,useActBridge} from '../act-review/bridge'
import {reportChoice} from '../act-review/RoundLab'
import DesmosWindow,{clampBox,defaultCalcBox,type CalcBox,type ToolTab} from '../act-training/DesmosWindow'
import {Icon} from '../act-training/icons'
import {HoopTutorial} from '../preact-five/Coach'
import QuestionCard from './QuestionCard'

/* ACT Pro Lab · Module 6, Mixed Review: a timed test on the real-ACT screen. Nothing says right or wrong until the end; then
   the score by category, every question explained, "Try one like this", one optional Hoop Shot round and the record sheet.
   The clock counts only time on the test screen: it pauses for Stop & resume later, a closed page or a sleeping iPad.
   Device-only saves. After the test, the scoreboard gets the code name, section and scores, never the typed name. */
const slug='beta/act-pro-mixed',APP='act-pro-mixed'
type Tools={open:boolean;tab:ToolTab;box:CalcBox|null}
type Extra={n:number;selected:number;checked:boolean}
type State={identity:{first:string;last:string;hour:string;code?:string;mode?:CodeMode};scene:'welcome'|'test'|'results'|'review'|'report';form:MixedForm;seed:number;current:number;answers:number[];crossed:Record<number,number[]>;strokes:Record<number,ScratchStroke[]>;bookmarks:number[];eliminate:boolean;clockHidden:boolean;used:number;times:number[];started:number;ended:number;timeUp:boolean;tools:Tools;graph?:unknown;extra:Extra|null;hoop:{made:number;points:number}|null;feel?:Affirmation[]}
const fresh=():State=>({identity:{first:'',last:'',hour:''},scene:'welcome',form:'full',seed:1,current:0,answers:[],crossed:{},strokes:{},bookmarks:[],eliminate:false,clockHidden:false,used:0,times:[],started:0,ended:0,timeUp:false,tools:{open:false,tab:'desmos',box:null},extra:null,hoop:null})
const usable=(v:unknown):v is State=>isObj(v)&&['welcome','test','results','review','report'].includes(String(v.scene))&&(v.form==='full'||v.form==='class')&&Array.isArray(v.answers)&&isObj(v.identity)&&typeof v.current==='number'&&v.current>=0&&v.current<formSize(v.form)
const readState=(incoming:unknown):State|null=>{if(!isObj(incoming)||incoming.app!==APP||!isObj(incoming.customState))return null;const s=incoming.customState.state;return usable(s)?{...fresh(),...s}:null}
/** A changed copy of a list that may still have holes (unanswered questions are -1). */
const put=(list:readonly number[],i:number,v:number,size:number)=>Array.from({length:size},(_,k)=>k===i?v:list[k]??-1)
/** MathBoard snapshot. The score stays 0 until the test is finished, so nothing is given away while it runs. */
function snapshot(s:State){
 const n=formSize(s.form),over=s.scene!=='welcome'&&s.scene!=='test',answered=s.answers.filter(a=>a>=0).length
 let score=0,prompt='',choices:string[]=[]
 if(s.started){const {items,questions}=mixedTest(s.form,s.seed),q=questions[s.current];prompt=q.prompt;choices=q.choices.map((c,i)=>`${'ABCD'[i]}. ${c}`);if(over)score=scoreMixed(items,questions,s.answers).correct}
 return {app:APP,version:1,score,maxScore:n,isComplete:over,scoreDisplay:over?`${score}/${n}`:`${answered} answered`,totalItems:n,answeredItems:answered,longestStreak:0,extraData:{answered,secondsUsed:Math.round(s.used/1000)},
  customState:{state:s,liveView:{scene:s.scene,question:s.current+1,prompt,choices,selected:(s.answers[s.current]??-1)>=0?'ABCD'[s.answers[s.current]]:'',answered}}}
}

export default function MixedLab(){
 const [s,setS]=useState<State>(fresh),[saved,setSaved]=useState<State|null>(null),[savedKey,setSavedKey]=useState(slug),[notice,setNotice]=useState(''),[confirm,setConfirm]=useState<'stop'|'resume'|'choice'|null>(null),[dialog,setDialog]=useState<'review'|'menu'|'finish'|'info'|null>(null),[ticking,setTicking]=useState(0),[court,setCourt]=useState<'closed'|'intro'|'live'|'over'>('closed'),[tutorial,setTutorial]=useState(false)
 const teacherMode=useTeacher(),{translate:t,displayText}=useWidgetLanguage(),show=displayText??t
 const dialogRef=useRef<HTMLDialogElement>(null),cardTop=useRef<HTMLElement>(null),hoop=useRef<HoopShotHandle>(null),pending=useRef(0),lastTick=useRef(0),cleared=useRef(false)
 const size=formSize(s.form),limit=mixedForms[s.form].minutes*60000,{items,questions}=mixedTest(s.form,s.seed)
 const q=questions[s.current],item=items[s.current],category=mixedCategories[item.cat],selected=s.answers[s.current]??-1,answered=questions.filter((_,i)=>(s.answers[i]??-1)>=0).length,blank=size-answered,left=limit-s.used-ticking
 const over=s.scene==='results'||s.scene==='review'||s.scene==='report',score=scoreMixed(items,questions,s.answers),stars=score.byCat.filter(c=>c.correct/c.of>=mixedStarShare).length,shotSeconds=mixedShotSeconds(score.correct)
 const name=`${s.identity.first} ${s.identity.last}`.trim(),alias=s.identity.code?codeName(s.identity.code):'',who=alias||(s.identity.mode==='teacher'?show('Teacher'):s.identity.mode==='guest'?show('No access code'):'')
 const readOnly=useActBridge({state:s,read:readState,snapshot,apply:next=>{setTicking(0);setCourt('closed');setS(next)}})
 const me=over&&s.identity.code?{first:alias,last:'',name:alias,hour:s.identity.hour,code:s.identity.code,gold:stars,of:mixedCategories.length,correct:score.correct,seconds:shotSeconds,points:s.hoop?.points??0,made:s.hoop?.made??0}:null
 const board=usePreactBoard(s.form==='full'?'pro6':'pro6c',me,s.started,readOnly)
 // Answered questions count toward their own module's problem type (blanks are left out). mixedCategories follow pro1 to pro6.
 useSkillStats(s.form==='full'?'pro6':'pro6c',over?s.identity.code:undefined,items.flatMap((x,i)=>{const a=s.answers[i]??-1;return a<0?[]:[{id:`pro${x.cat+1}_${x.topic}`,tries:[{right:a===questions[i].answer}]}]}),s.started,readOnly)
 useEffect(()=>{let active=true;void Promise.resolve().then(()=>{if(new URLSearchParams(location.search).get('mathboardDisplay')==='1')return;const d=loadProgress<State>(slug);if(active&&d?.data?.started&&usable(d.data)){setSaved({...fresh(),...d.data});setSavedKey(slug)}});return()=>{active=false}},[])
  // A code entered on the start screen shows that code's own saved practice (or none); no code shows the shared one.
 useEffect(()=>{if(readOnly||s.scene!=='welcome')return;const key=practiceKey(slug,s.identity);if(key===savedKey)return;void Promise.resolve().then(()=>{const d=loadProgress<State>(key);setSavedKey(key);setSaved(d?(d.data.started&&usable(d.data)?{...fresh(),...d.data}:null):null)})
 // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the code or scene changes
 },[s.identity.code,s.scene])
 useEffect(()=>{if(readOnly)return;if(s.started&&s.scene!=='welcome'&&!cleared.current&&!saveProgress(practiceKey(slug,s.identity),s))queueMicrotask(()=>setNotice('This browser could not save progress. Keep this page open until you finish.'))},[s,readOnly])
 useEffect(()=>{const el=dialogRef.current;if(!el)return;if(dialog&&!el.open)el.showModal();if(!dialog&&el.open)el.close()},[dialog])
 /** Move the seconds since the last save into the test: total time used and time on the question being shown. */
 const bank=useCallback((patch:(old:State)=>Partial<State>=()=>({}))=>{const ms=pending.current;pending.current=0;setTicking(0);setS(old=>{const times=Array.from({length:formSize(old.form)},(_,i)=>(old.times[i]??0)+(i===old.current?ms:0)),next={...old,used:old.used+ms,times};return {...next,...patch(next)}})},[])
 const finish=useCallback((timeUp:boolean,at:number)=>{setDialog(null);setConfirm(null);bank(old=>({scene:'results',ended:at,timeUp,used:Math.min(old.used,mixedForms[old.form].minutes*60000),tools:{...old.tools,open:false}}));window.scrollTo({top:0})},[bank])
 useEffect(()=>{
  if(s.scene!=='test'||readOnly)return
  lastTick.current=Date.now()
  const id=window.setInterval(()=>{const now=Date.now(),gap=now-lastTick.current;lastTick.current=now
   if(gap<15000)pending.current+=gap // a longer gap means the iPad was asleep: the clock was paused
   if(s.used+pending.current>=limit){finish(true,now);return}
   if(pending.current>=10000)bank();else setTicking(pending.current)},500)
  return()=>window.clearInterval(id)
 },[s.scene,s.used,limit,readOnly,bank,finish])
 useEffect(()=>{if(court==='intro')hoop.current?.introRound(shotSeconds,s.identity.first)},[court,shotSeconds,s.identity.first])

 function start(at:number){const problem=signInProblem(s.identity);if(problem){setNotice(problem);return}if(saved&&s.identity.code&&savedKey===practiceKey(slug,s.identity)){setNotice('Resume the saved work or choose Start over.');return}
  cleared.current=false;pending.current=0;setTicking(0);setNotice('');setCourt('closed');setS({...fresh(),identity:s.identity,form:s.form,scene:'test',seed:Math.floor(Math.random()*1000000)+1,started:at});window.scrollTo({top:0})}
 function go(i:number){if(i<0||i>=size)return;setDialog(null);bank(()=>({current:i,extra:null}));cardTop.current?.scrollIntoView({block:'nearest'})}
 function stop(){const ms=pending.current;pending.current=0;setTicking(0);const next={...s,used:s.used+ms};setConfirm(null);setDialog(null);if(!saveProgress(practiceKey(slug,next.identity),next)){setNotice('This browser could not save progress. Keep this page open until you finish.');return}setSaved(next);setSavedKey(practiceKey(slug,next.identity));setS({...next,scene:'welcome'});setNotice('Progress saved on this iPad. Resume within 7 days.')}
 // Resuming without a code: the practice continues unlogged, even if it was saved with a code (older saves).
 const own=(st:State):State=>s.identity.code||!st.identity.code?st:{...st,identity:{...st.identity,code:undefined,mode:'guest'}}
 function askResume(){if(s.identity.code){resume();return}setConfirm('choice')}
 function haveCode(){setConfirm(null);setS(old=>old.identity.mode==='guest'?{...old,identity:{...old.identity,mode:undefined}}:old);setNotice('Type your access code, then press Resume saved practice.');window.setTimeout(()=>(document.getElementById('act-code') as HTMLInputElement|null)?.focus(),50)}
 function resume(){const d=loadProgress<State>(savedKey);setConfirm(null);if(!d||!usable(d.data)){setSaved(null);setNotice('The saved progress has expired. Start a new practice.');return}cleared.current=false;const x=own({...fresh(),...d.data});setS({...x,tools:{...x.tools,box:x.tools.box&&clampBox(x.tools.box,window.innerWidth,window.innerHeight)}});setSaved(null);setNotice('')}
 function again(){clearProgress(practiceKey(slug,s.identity));setSaved(null);setCourt('closed');setS(old=>({...fresh(),identity:old.identity,form:old.form}));window.scrollTo({top:0})}
 const tool=(tab:ToolTab)=>setS(old=>({...old,tools:{open:!(old.tools.open&&old.tools.tab===tab),tab,box:old.tools.box??defaultCalcBox()}}))
 const setBox=useCallback((box:CalcBox)=>setS(old=>({...old,tools:{...old.tools,box}})),[]),setGraph=useCallback((graph:unknown)=>setS(old=>({...old,graph})),[])
 const choose=(i:number)=>setS(old=>({...old,answers:put(old.answers,old.current,i,size),crossed:{...old.crossed,[old.current]:(old.crossed[old.current]??[]).filter(x=>x!==i)}}))
 const cross=(i:number)=>setS(old=>{const list=old.crossed[old.current]??[];return {...old,crossed:{...old.crossed,[old.current]:list.includes(i)?list.filter(x=>x!==i):[...list,i]},answers:old.answers[old.current]===i?put(old.answers,old.current,-1,size):old.answers}})
 const open=(i:number)=>{setS(old=>({...old,scene:'review',current:i,extra:null}));window.scrollTo({top:0})}
 const results=()=>{setS(old=>({...old,scene:'results',extra:null,tools:{...old.tools,open:false}}));window.scrollTo({top:0})}
 const tryOne=()=>{setS(old=>({...old,extra:{n:(old.extra?.n??0)+1,selected:-1,checked:false}}));window.scrollTo({top:0})}

 const marked=s.bookmarks.includes(s.current),teaching=teacherMode.teacher&&!readOnly,testing=s.scene==='test',reviewing=s.scene==='review'
 const extraItem=s.extra?similarItem(item,s.extra.n):null,extraQ=extraItem?mixedQuestion(extraItem):null
 const nextCat=score.next>=0?mixedCategories[score.next]:null,firstMiss=(cat:number)=>items.findIndex((x,i)=>x.cat===cat&&(s.answers[i]??-1)!==questions[i].answer)
 const explain=(x:typeof q,picked:number)=><div className="mix-explain" data-no-translate><RoundExplain key={x.id} q={x} coach={roundCoach[category.key]?.[item.topic]} tip={category.tip(x)} checked right={picked===x.answer} streak={0} gained={0} praise="Nothing but net!" show={t} picked={picked} onDesmos={()=>setS(old=>({...old,tools:{open:true,tab:'desmos',box:old.tools.box??defaultCalcBox()}}))}/></div>
 const strokesKey=s.extra?-1:s.current
 const mark=(i:number)=>(s.answers[i]??-1)<0?'blank':s.answers[i]===questions[i].answer?'hit':'miss'
 const markWord={hit:'Correct',miss:'Shot blocked',blank:'Left blank'} as const
 return <main className={`act-app act-v2 ${testing||reviewing?'acttest-app acttest-practice':''} ${readOnly?'act-readonly':''}`} inert={readOnly||undefined}>
  {!testing&&!reviewing&&<header className="act-header"><div><p className="act-eyebrow"><Basketball/>{show(proMixedEyebrow)}</p><div className="act-title-row"><h1>{show(proMixedTitle)}</h1><button type="button" className="act-info" onClick={()=>setDialog('info')} aria-label="About this widget">i</button>{teaching&&<TeacherBar show={show} onSignOut={teacherMode.signOut}/>}</div></div>
   {over&&<div className="act-identity"><strong data-no-translate>{name}</strong><span><b data-no-translate>{who}</b>{s.identity.hour&&<> · {show('Section')} <b data-no-translate>{s.identity.hour}</b></>}</span></div>}</header>}

  {s.scene==='welcome'&&<SkillWelcome catchphrase="Game day." skill={proMixedSkill} visual={<div className="mix-clock" aria-hidden="true"><Basketball/><b data-no-translate>{mixedForms[s.form].minutes}:00</b></div>} goal={<ul className="pe-goals"><li><span>{show('Answer every question. A guess can score, a blank can’t.')}</span></li><li><span>{show('80% in a category = gold star')}</span> <GoldStar/></li><li><span>{show('Each correct answer = 1 second of Hoop Shot')}</span></li></ul>} scoreNote={show('No hints and no right or wrong until the end. Then every question is explained.')}>
   <div className="mix-forms" role="radiogroup" aria-labelledby="mix-pick"><h3 id="mix-pick">{show('Pick your test')}</h3>{(['full','class'] as const).map(f=><button key={f} type="button" role="radio" aria-checked={s.form===f} className={s.form===f?'mix-on':''} onClick={()=>setS(old=>({...old,form:f}))}><i aria-hidden="true"/><b>{show(mixedForms[f].name)}</b><span><strong data-no-translate>{formSize(f)}</strong> {show('questions')}</span> <span><strong data-no-translate>{mixedForms[f].minutes}</strong> {show('minutes')}</span></button>)}</div>
   <CodeSignIn value={s.identity} show={show} teacher={actTeachers.find(x=>x.id===teacherMode.who)??null} onChange={patch=>{setNotice('');setS(old=>({...old,identity:{...old.identity,...patch}}))}}/>
   <div className="act-actions"><button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>start(Date.now())}>{show('Start the test')}</button>{saved&&<><button type="button" className="act-btn" onClick={askResume}>{show('Resume saved practice')}</button><button type="button" className="act-btn" onClick={()=>{if(!window.confirm(t('Start over and erase the saved practice?')))return;clearProgress(savedKey);setSaved(null);setNotice('')}}>{show('Start over')}</button></>}</div></SkillWelcome>}

  {(testing||reviewing)&&<section className="acttest-screen">
   <div className="acttest-top">
    <div className="acttest-arrows"><button type="button" onClick={()=>go(s.current-1)} disabled={s.current===0} aria-label={t('Previous question')}>{Icon.left}</button><button type="button" onClick={()=>go(s.current+1)} disabled={s.current===size-1} aria-label={t('Next question')}>{Icon.right}</button></div>
    {testing?<><button type="button" className="acttest-tbtn" onClick={()=>setDialog('review')}>{show('Review')} {Icon.list}</button>
     <button type="button" className="acttest-tbtn" aria-pressed={marked} onClick={()=>setS(old=>({...old,bookmarks:marked?old.bookmarks.filter(b=>b!==old.current):[...old.bookmarks,old.current]}))}>{Icon.bookmark(marked)} {show(marked?'Bookmarked':'Bookmark')}</button></>
     :<button type="button" className="acttest-tbtn" onClick={results}>{show('Back to my results')}</button>}
    <div className="acttest-tools" role="group" aria-label={t('Tools')}>
     {testing&&<button type="button" aria-pressed={!s.eliminate} aria-label={t('Pointer')} onClick={()=>setS(old=>({...old,eliminate:false}))}>{Icon.pointer}</button>}
     <button type="button" aria-pressed={s.tools.open&&s.tools.tab==='desmos'} aria-label={t('Calculator')} onClick={()=>tool('desmos')}>{Icon.calc}</button>
     <button type="button" aria-pressed={s.tools.open&&s.tools.tab==='scratch'} aria-label={t('Scratch paper')} onClick={()=>tool('scratch')}>{Icon.pencil}</button>
     {testing&&<button type="button" aria-pressed={s.eliminate} aria-label={t('Answer eliminator')} onClick={()=>setS(old=>({...old,eliminate:!old.eliminate}))}>{Icon.cross}</button>}
    </div>
    <div className="acttest-right">
     {testing&&<button type="button" className={`acttest-timer ${left<=300000?'mix-low':''}`} onClick={()=>setS(old=>({...old,clockHidden:!old.clockHidden}))} aria-label={t(s.clockHidden?'Show timer':'Hide timer')}>{s.clockHidden?<span aria-hidden="true">⏱</span>:<span data-no-translate>{mixedClock(left)}</span>}</button>}
     <span className="acttest-who" data-no-translate>| {s.identity.mode==='teacher'?name:s.identity.first}</span>
     {testing&&<button type="button" className="acttest-menu" onClick={()=>setDialog('menu')} aria-label={t('Progress and save')}>{Icon.person}<span aria-hidden="true">▾</span></button>}
    </div>
   </div>
   <div className="acttest-strip acttest-progress"><span>{show('ACT PRO')}</span><i>/</i><span>{show('MATHEMATICS')}</span><i>/</i><span>{show(`${s.current+1} OF ${size}`)}</span>{testing&&<><i>/</i><span className="acttest-bar" role="img" aria-label={`${t('Answered')} ${answered}/${size}`}><span style={{width:`${Math.round(answered/size*100)}%`}}/></span><span className="acttest-strip-stats"><span>{show('Answered')} <b data-no-translate>{answered}/{size}</b></span></span></>}</div>
   {teaching&&<div className="pro-teacher"><TeacherBar show={show} onSignOut={teacherMode.signOut}/></div>}
   {testing&&<QuestionCard key={q.id} q={q} top={cardTop} selected={selected} crossed={s.crossed[s.current]} eliminate={s.eliminate} onSelect={choose} onCross={cross} head={teaching&&q.figure?<CameraButton show={show}/>:undefined} foot={<div className="acttest-check pro-actions">
     {s.current<size-1?<button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>go(s.current+1)}>{show('Next question')}</button>:null}
     <button type="button" className={`act-btn act-btn-big ${s.current===size-1?'act-btn-go':''}`} onClick={()=>setDialog('finish')}>{show('Finish test')}</button></div>}/>}
   {reviewing&&!extraQ&&<><QuestionCard key={q.id} q={q} top={cardTop} selected={selected} checked head={<><span className="act-chip">{show(category.name)} · {show(category.skills[item.topic])}</span><span className={`pe-status ${mark(s.current)==='hit'?'right':'miss'}`}>{show(markWord[mark(s.current)])}</span>{teaching&&q.figure?<CameraButton show={show}/>:null}</>} foot={<div className="acttest-check pro-actions"><button type="button" className="act-btn act-btn-court act-btn-big" onClick={tryOne}>{show('Try one like this')}</button>{s.current<size-1&&<button type="button" className="act-btn act-btn-big" onClick={()=>go(s.current+1)}>{show('Next question')}</button>}<button type="button" className="act-btn act-btn-big" onClick={results}>{show('Back to my results')}</button></div>}/>{explain(q,selected)}</>}
   {reviewing&&extraQ&&s.extra&&<><QuestionCard key={extraQ.id} q={extraQ} selected={s.extra.selected} checked={s.extra.checked} onSelect={i=>setS(old=>old.extra?{...old,extra:{...old.extra,selected:i}}:old)} head={<><span className="act-chip">{show('Extra shot')} · {show(category.skills[item.topic])}</span>{s.extra.checked&&<span className={`pe-status ${s.extra.selected===extraQ.answer?'right':'miss'}`} role="status">{show(s.extra.selected===extraQ.answer?'Correct!':'Shot blocked')}</span>}</>} foot={<div className="acttest-check pro-actions">{s.extra.checked?<button type="button" className="act-btn act-btn-go act-btn-big" onClick={tryOne}>{show('Try another')}</button>:<button type="button" className="act-btn act-btn-court act-btn-big" disabled={s.extra.selected<0} onClick={()=>setS(old=>old.extra?{...old,extra:{...old.extra,checked:true}}:old)}>{show('Check answer')}</button>}<button type="button" className="act-btn act-btn-big" onClick={()=>setS(old=>({...old,extra:null}))}>{show('Back to my test question')}</button></div>}/>{s.extra.checked&&explain(extraQ,s.extra.selected)}</>}
   {s.tools.open&&s.tools.box&&<DesmosWindow box={s.tools.box} onBox={setBox} saved={s.graph} onGraph={setGraph} onClose={()=>setS(old=>({...old,tools:{...old.tools,open:false}}))} tab={s.tools.tab} onTab={tab=>setS(old=>({...old,tools:{...old.tools,tab}}))} scratchKey={(extraQ??q).id} strokes={s.strokes[strokesKey]??[]} onStrokes={x=>setS(old=>({...old,strokes:{...old.strokes,[strokesKey]:x}}))}/>}
  </section>}

  {s.scene==='results'&&<section className="mix-results">
   {s.timeUp&&<p className="mix-timeup" role="status">{show('Time’s up! Here is your score.')}</p>}
   <div className="mix-top">
    <div className="mix-score"><span>{show('Your score')}</span><strong data-no-translate>{score.correct}<small>/{size}</small></strong><p>{show('Time used')} <b data-no-translate>{mixedClock(s.used)}</b>{blank>0&&<> · {show('Left blank')} <b data-no-translate>{blank}</b></>}</p></div>
    {nextCat?<div className="mix-next"><span>{show('Practice this next')}</span><strong>{show(nextCat.name)}</strong><small><b data-no-translate>{score.byCat[score.next].correct}/{score.byCat[score.next].of}</b> {show('correct answers')}</small>{nextCat.href?<Link className="act-btn act-btn-court act-btn-big" href={nextCat.href}>{show('Go practice')}</Link>:<button type="button" className="act-btn act-btn-court act-btn-big" onClick={()=>open(firstMiss(score.next))}>{show('Go practice')}</button>}</div>
     :<div className="mix-next"><strong>{show('Perfect game!')}</strong></div>}
   </div>
   <h2>{show('Your categories')}</h2>
   <ul className="mix-cats">{score.byCat.map(c=>{const x=mixedCategories[c.cat],star=c.correct/c.of>=mixedStarShare,miss=firstMiss(c.cat);return <li key={x.key}><span className="mix-star">{star&&<GoldStar/>}</span><b>{show(x.name)}</b><span className="mix-bar" aria-hidden="true"><i style={{width:`${c.correct/c.of*100}%`}}/></span><strong data-no-translate>{c.correct}/{c.of}</strong>{x.href?<Link className="act-btn" href={x.href}>{show('Practice this')}</Link>:miss>=0?<button type="button" className="act-btn" onClick={()=>open(miss)}>{show('Practice this')}</button>:<span/>}</li>})}</ul>
   <h2>{show('Tap a question to see how to solve it')}</h2>
   <ol className="mix-grid">{questions.map((x,i)=><li key={x.id}><button type="button" className={`mix-${mark(i)}`} onClick={()=>open(i)} aria-label={`${t('Question')} ${i+1}: ${t(markWord[mark(i)])}`}><b data-no-translate>{i+1}</b><span aria-hidden="true">{mark(i)==='hit'?'✓':mark(i)==='miss'?'↺':'–'}</span></button></li>)}</ol>
   <p className="mix-key"><span className="mix-hit">✓</span> {show('Correct')} <span className="mix-miss">↺</span> {show('Shot blocked')} <span className="mix-blank">–</span> {show('Left blank')}</p>
   <div className="act-actions mix-actions">
    {s.hoop?<span className="mix-hoop"><Basketball/><b data-no-translate>{s.hoop.points}</b> {show('Hoop Shot points')}</span>:<button type="button" className="act-btn act-btn-court act-btn-big" onClick={()=>setCourt('intro')}><Basketball/><span className="mix-shoot">{show('Shoot')} · <span data-no-translate>{shotSeconds} s</span></span></button>}
    <button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>{setS(old=>({...old,scene:'report'}));window.scrollTo({top:0})}}>{show('Get my record sheet')}</button>
    {!s.hoop&&<button type="button" className="act-btn" onClick={()=>setTutorial(true)}>{show('How to shoot')}</button>}
    <button type="button" className="act-btn" onClick={()=>{if(window.confirm(t('Start a new test? This one will be erased from this iPad.')))again()}}>{show('Take a new test')}</button>
   </div>
   {court!=='closed'&&!readOnly&&<section className="acttest-calc acttest-calc-full mix-court" aria-label={t('Hoop Shot')}><header className="acttest-calc-bar"><h2>{show('Hoop Shot')}</h2>{court!=='live'&&<button type="button" className="acttest-calc-close" onClick={()=>setCourt('closed')} aria-label={t('Close')}>×</button>}</header>
    <div className="acttest-calc-body pro-court"><HoopShotPanel ref={hoop} hidden={false} show={show} fanName={s.identity.first} waitingHint={t('Score as many points as possible.')} onShot={()=>setCourt('live')} onSkip={()=>setCourt('closed')} onRoundEnd={r=>{setS(old=>({...old,hoop:{made:r.made,points:r.points}}));window.setTimeout(()=>setCourt('over'),2400)}} overlay={court==='over'?<div className="sb-cover"><Scoreboard entries={board.entries} status={board.status} mine={me?{name:me.name,hour:me.hour}:undefined} show={show} note="Math score = correct answers on this test, at least 10."/></div>:null}/></div></section>}
  </section>}
  {tutorial&&<HoopTutorial show={show} practice={false} onPractice={()=>setTutorial(false)} onDone={()=>setTutorial(false)}/>}

  {s.scene==='report'&&<CompletionFlow slug={slug} name={name} hour={s.identity.hour} completedAt={s.ended} timing={{startedAt:s.started,endedAt:s.ended}} score={`${score.correct}/${size}`} stats={[{label:'Number correct',value:score.correct},{label:'Left blank',value:blank},{label:'Gold stars',value:`${stars}/${mixedCategories.length}`},{label:'Time used',value:`${mixedClock(s.used)} / ${mixedClock(limit)}`},...(s.hoop?[{label:'Hoop Shot points',value:s.hoop.points}]:[])]} headline={[s.form==='full'?'Full test: 45 questions, 50 minutes':'Class period: 25 questions, 28 minutes']}
   details={[...score.byCat.map(c=>`${t(mixedCategories[c.cat].name)}: ${c.correct}/${c.of}`),...questions.map((x,i)=>{const a=s.answers[i]??-1;return `${i+1}. ${t(markWord[mark(i)])} · ${t(mixedCategories[items[i].cat].name)}, ${t(mixedCategories[items[i].cat].skills[items[i].topic])}${mark(i)==='hit'?'':` · ${t('Your answer')}: ${a<0?'–':reportChoice(t(x.choices[a]))} · ${t('Correct answer')}: ${reportChoice(t(x.choices[x.answer]))}`} · ${Math.round((s.times[i]??0)/1000)} s`})]}
   jumpNav affirmations={{items:mixedCategories.map(c=>c.affirm),value:s.feel??mixedCategories.map(()=>0 as Affirmation),onChange:(i,v)=>setS(old=>{const feel=[...(old.feel??mixedCategories.map(()=>0 as Affirmation))];feel[i]=v;return {...old,feel}})}} onReturn={results} onImageSaved={()=>{cleared.current=true;clearProgress(practiceKey(slug,s.identity))}}/>}

  {notice&&<p className="act-notice" role="alert">{show(notice)}</p>}{confirm==='choice'&&<ResumeChoice show={show} onCode={haveCode} onNoCode={()=>setConfirm('resume')} onCancel={()=>setConfirm(null)}/>}{confirm&&confirm!=='choice'&&<LocalResumeConfirm kind={confirm} identity={saved?.identity??s.identity} onNo={()=>setConfirm(null)} onYes={confirm==='stop'?stop:resume}/>}
  <dialog ref={dialogRef} className={`act-dialog acttest-dialog mix-dialog ${dialog==='review'?'mix-wide':''}`} onCancel={e=>{e.preventDefault();setDialog(null)}}>
   {dialog==='info'&&<><h2>{show(proMixedTitle)}</h2><ul>{proMixedInfo.map(b=><li key={b.label}><b>{show(b.label)}: </b>{show(b.value)}</li>)}</ul></>}
   {dialog==='review'&&<><h2>{show('Review your questions')}</h2><p className="mix-key"><span className="mix-done">1</span> {show('Answered')} <span className="mix-todo">2</span> {show('Blank')} <span className="mix-flag">{Icon.bookmark(true)}</span> {show('Bookmarked')}</p><ol className="mix-grid">{questions.map((x,i)=>{const done=(s.answers[i]??-1)>=0,flag=s.bookmarks.includes(i);return <li key={x.id}><button type="button" aria-current={s.current===i?'step':undefined} className={done?'mix-done':'mix-todo'} onClick={()=>go(i)} aria-label={`${t('Question')} ${i+1}: ${t(done?'Answered':'Blank')}${flag?`, ${t('Bookmarked')}`:''}`}><b data-no-translate>{i+1}</b>{flag&&<span className="mix-flag">{Icon.bookmark(true)}</span>}</button></li>})}</ol><div className="act-actions"><button type="button" className="act-btn act-btn-go" onClick={()=>setDialog('finish')}>{show('Finish test')}</button></div></>}
   {dialog==='finish'&&<><h2>{show('Finish the test?')}</h2>{blank>0?<><p className="mix-blanks"><b data-no-translate>{blank}</b> {show('still blank')}</p><p>{show('Guess! A wrong answer never takes points away.')}</p></>:<p className="mix-blanks">{show('Every question is answered.')}</p>}<p>{show('Time left')}: <b data-no-translate>{mixedClock(left)}</b>. {show('You can’t change answers after you finish.')}</p><div className="act-actions">{blank>0&&<button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>go(questions.findIndex((_,i)=>(s.answers[i]??-1)<0))}>{show('Go to the first blank')}</button>}<button type="button" className={`act-btn act-btn-big ${blank?'':'act-btn-go'}`} onClick={()=>finish(false,Date.now())}>{show('Finish and see my score')}</button></div></>}
   {dialog==='menu'&&<><h2>{show('Your progress')}</h2><p className="act-save-name" data-no-translate>{name}</p><p className="act-muted"><b data-no-translate>{who}</b>{s.identity.hour&&<> · {show('Section')} <span data-no-translate>{s.identity.hour}</span></>}</p><dl className="acttest-menu-stats"><div><dt>{show('Answered')}</dt><dd data-no-translate>{answered}/{size}</dd></div><div><dt>{show('Time left')}</dt><dd data-no-translate>{mixedClock(left)}</dd></div></dl><p>{show('Your work saves by itself on this iPad.')}</p>
    <div className="act-actions"><button type="button" className="act-btn act-btn-go" onClick={()=>setDialog('finish')}>{show('Finish test')}</button><button type="button" className="act-btn" onClick={()=>{setDialog(null);setConfirm('stop')}}>{show('Stop & resume later')}</button><button type="button" className="act-btn" onClick={()=>setDialog('info')}>{show('About this widget')}</button></div></>}
   <button type="button" className="act-btn" onClick={()=>setDialog(null)}>{show('Close')}</button>
  </dialog>
  {s.scene==='welcome'&&<Link className="act-back" href="/act/pro">← {show('ACT Pro modules')}</Link>}
  {s.scene==='welcome'&&!readOnly&&!teacherMode.teacher&&<TeacherSignIn mode={teacherMode} show={show}/>}
 </main>
}
