'use client'
import {useCallback,useEffect,useRef,useState,type ComponentType,type ReactNode,type Ref} from 'react'
import {Math as Formula} from '@/components/Math'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import type {RoundQuestion} from '@/lib/preact-rounds'
import ToolWindow,{clampBox,type CalcBox} from '../act-training/ToolWindow'
import {scratchHeight} from '../act-training/DesmosWindow'
import {Icon} from '../act-training/icons'
import {CorrectStamp} from '../eoc-algebra-2-review/Celebrate'
import {Basketball,BlueStar,GoldStar} from './ActMarks'
import {hoopSeconds,type Hoop45Topic} from './hoop45'
import type {HoopRound} from './hoop'

/* ACT Pro practice screen (teacher, December 29, 2026): looks like the real ACT test screen used in Training Day 1, with
   one floating window for Desmos, Scratch paper, Explain and Hoop Shot. Basketball scoring and the game stay. PreACT labs
   keep their own look. RoundLab.tsx owns all rules and state; this file only draws the screen. */
export type ActTab='explain'|'scratch'|'desmos'|'game'
/** Saved with the practice. auto: the window opened by itself (Check answer or hint) and closes on Next question. */
export type ActView={open:boolean;auto?:boolean;box?:CalcBox;bookmarks:number[];eliminate?:boolean;clockHidden?:boolean}
export const freshView=():ActView=>({open:false,bookmarks:[]})
type Topic=Hoop45Topic&{selected:number;checked:boolean;streak:number;best:number;correct:number;missed:number;crossed?:number[]}

const tabs=[{key:'desmos',label:'Desmos'},{key:'scratch',label:'Scratch paper'},{key:'explain',label:'Explain'},{key:'game',label:'Hoop Shot'}] as const
const titles:Record<ActTab,string>={desmos:'Desmos Graphing Calculator',scratch:'Scratch paper',explain:'Explain',game:'Hoop Shot'}
/** Where the window first opens. It only floats on top: it never moves or resizes the question (teacher, Dec 29 2026). */
function defaultBox():CalcBox{
 const vw=window.innerWidth,vh=window.innerHeight
 return vw>=1000?{x:vw-508,y:Math.min(186,vh-370),w:496,h:Math.max(360,vh-194)}:{x:8,y:Math.round(vh*.5),w:vw-16,h:Math.round(vh*.5)-8}
}
const mmss=(ms:number)=>{const s=Math.max(0,Math.floor(ms/1000));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}
/** Time on this question. It counts up and stops when the answer is checked; tap it to hide it, like the ACT's clock. */
function QuestionClock({stopped}:{stopped:boolean}){
 const [ms,setMs]=useState(0),from=useRef(0)
 useEffect(()=>{if(stopped)return;from.current||=Date.now();const id=window.setInterval(()=>setMs(Date.now()-from.current),1000);return()=>window.clearInterval(id)},[stopped])
 return <span data-no-translate>{mmss(ms)}</span>
}

export type ActScreenProps<F>={
 section:string;skills:readonly string[];current:number;all:Topic[];rounds:HoopRound[];gold:number;correct:number;misses:number;earned:number
 first:string;name:string;alias:string;hour:string;q:RoundQuestion<F>;stat:Topic;right:boolean;stamp:string;pop:number|null
 view:ActView;onView:(patch:Partial<ActView>)=>void;tab:ActTab;onTab:(tab:ActTab)=>void;shooting:boolean
 Figure?:ComponentType<{figure:F}>;ChoiceFigure?:ComponentType<{figure:F;label:string}>;text:(value:string)=>ReactNode
 onTopic:(patch:Partial<Topic>)=>void;onCheck:()=>void;onNext:()=>void;onNextSkill:()=>void;go:(i:number)=>void
 onReport:()=>void;reportLabel:string;onStop:()=>void;onInfo:()=>void;allDone:string
 hints:boolean;teacherBar?:ReactNode;camera?:ReactNode;banner?:ReactNode;hoopStrip:ReactNode;top:Ref<HTMLElement>
 explain:ReactNode;desmos:ReactNode;game:ReactNode;scratch:(height:number)=>ReactNode}

export default function ActScreen<F>({top,onView,...p}:ActScreenProps<F>){
 const {q,stat,view,tab,current,skills,Figure,ChoiceFigure}=p,count=skills.length
 const {translate:t,displayText}=useWidgetLanguage(),show=displayText??t
 const [dialog,setDialog]=useState<'review'|'menu'|null>(null),ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=ref.current;if(!el)return;if(dialog&&!el.open)el.showModal();if(!dialog&&el.open)el.close()},[dialog])
 const setBox=useCallback((box:CalcBox)=>onView({box}),[onView])
 const open=view.open||p.shooting,marked=view.bookmarks.includes(current),crossed=stat.crossed??[],secured=stat.best>=3
 const box=clampBox(view.box??defaultBox(),window.innerWidth,window.innerHeight)
 const toggle=(k:ActTab)=>{if(open&&tab===k){onView({open:false,auto:false});return}p.onTab(k);onView({open:true,auto:false})}
 const cross=(i:number)=>p.onTopic({crossed:crossed.includes(i)?crossed.filter(x=>x!==i):[...crossed,i],selected:stat.selected===i?-1:stat.selected})
 const pick=(i:number)=>view.eliminate?cross(i):p.onTopic({selected:i,crossed:crossed.filter(x=>x!==i)})
 const jump=(i:number)=>{setDialog(null);p.go(i)}
 const stars=(a:Topic)=>a.best>=3?<GoldStar/>:[0,1,2].map(k=><BlueStar key={k} on={a.streak>k}/>)
 /** Review list (teacher, Dec 29 2026): a basketball and the seconds while a shot is waiting, then the score once taken. */
 const shot=(i:number)=>{const a=p.all[i],done=p.rounds.filter(r=>r.skill===i).at(-1)
  if(a.hoop==='ready')return <span className="pro-shot pro-shot-ready"><Basketball/><span><b data-no-translate>{hoopSeconds(a)}</b><small>{show('sec to shoot')}</small></span></span>
  return done?<span className="pro-shot pro-shot-done"><span><b><span data-no-translate>{done.points}</span> {show('pts')}</b><small>{show('your score')}</small></span></span>:null}
 return <section className="acttest-screen">
  <div className="acttest-top">
   <div className="acttest-arrows"><button type="button" onClick={()=>p.go(current-1)} disabled={current===0} aria-label={t('Previous skill')}>{Icon.left}</button><button type="button" onClick={p.onNextSkill} disabled={current===count-1} aria-label={t('Next skill')}>{Icon.right}</button></div>
   <button type="button" className="acttest-tbtn" onClick={()=>setDialog('review')}>{show('Review')} {Icon.list}</button>
   <button type="button" className="acttest-tbtn" aria-pressed={marked} onClick={()=>onView({bookmarks:marked?view.bookmarks.filter(b=>b!==current):[...view.bookmarks,current]})}>{Icon.bookmark(marked)} {show(marked?'Bookmarked':'Bookmark')}</button>
   <div className="acttest-tools" role="group" aria-label={t('Tools')}>
    <button type="button" aria-pressed={!view.eliminate} aria-label={t('Pointer')} onClick={()=>onView({eliminate:false})}>{Icon.pointer}</button>
    <button type="button" aria-pressed={open&&tab==='desmos'} aria-label={t('Calculator')} onClick={()=>toggle('desmos')}>{Icon.calc}</button>
    <button type="button" aria-pressed={open&&tab==='scratch'} aria-label={t('Scratch paper')} onClick={()=>toggle('scratch')}>{Icon.pencil}</button>
    <button type="button" aria-pressed={!!view.eliminate} aria-label={t('Answer eliminator')} onClick={()=>onView({eliminate:!view.eliminate})}>{Icon.cross}</button>
   </div>
   <div className="acttest-right">
    <button type="button" className="acttest-timer" onClick={()=>onView({clockHidden:!view.clockHidden})} aria-label={t(view.clockHidden?'Show timer':'Hide timer')}><span hidden={view.clockHidden}><QuestionClock key={q.id} stopped={stat.checked}/></span>{view.clockHidden&&<span aria-hidden="true">⏱</span>}</button>
    <span className="acttest-who" data-no-translate>| {p.first}</span>
    <button type="button" className="acttest-menu" onClick={()=>setDialog('menu')} aria-label={t('Progress and save')}>{Icon.person}<span aria-hidden="true">▾</span></button>
   </div>
  </div>
  <div className="acttest-strip acttest-progress"><span>{show('ACT PRO')}</span><i>/</i><span>{show(p.section)}</span><i>/</i><span>{show(`${current+1} OF ${count}`)}</span><i>/</i><span className="acttest-bar" role="img" aria-label={`${t('Gold stars')} ${p.gold}/${count}`}><span style={{width:`${Math.round(p.gold/count*100)}%`}}/></span>
   <span className="acttest-strip-stats"><span className="acttest-goldcount"><GoldStar/> <b data-no-translate>{p.gold}/{count}</b></span><span>{show('Number correct')} <b data-no-translate>{p.correct}</b></span><button type="button" className="pro-strip-hoop" aria-pressed={open&&tab==='game'} onClick={()=>toggle('game')}><Basketball/>{show('Hoop Shot')}</button></span></div>
  {p.teacherBar&&<div className="pro-teacher">{p.teacherBar}</div>}
  {p.banner}
  <article className="acttest-card" ref={top} aria-labelledby="act-prompt">
   <div className="acttest-card-head"><span className="act-chip">{show(skills[current])}</span><span className="act-run" aria-label={secured?t('Gold star earned.'):`${Math.min(3,stat.streak)} / 3`}>{secured?<><GoldStar n={current+1} pop={p.pop===current+1}/>{show('Gold!')}</>:[0,1,2].map(k=><BlueStar key={k} on={stat.streak>k} pop={p.pop===current+1&&k===stat.streak-1}/>)}{p.camera}</span></div>
   <h2 id="act-prompt" className="acttest-prompt">{p.text(show(q.prompt))}</h2>
   {q.givens.map((g,i)=><div className="act-given pro-given" key={i}><Formula display>{g}</Formula></div>)}
   {q.figure&&Figure&&<div className="act-figure"><Figure figure={q.figure}/></div>}
   <div className="acttest-answer-area">
    <div className="acttest-choices" role="radiogroup" aria-labelledby="act-prompt">{q.choices.map((c,i)=>{const out=crossed.includes(i),fig=q.choiceFigures?.[i],label=`${t('Graph')} ${'ABCD'[i]}`
     return <div key={q.id+'-'+i} className={`acttest-choice-row ${stat.checked?(i===q.answer?'acttest-correct':i===stat.selected?'pro-missed':'acttest-dim'):''} ${out?'acttest-crossed':''}`}>
      {view.eliminate&&!stat.checked&&<button type="button" className="acttest-x" aria-pressed={out} onClick={()=>cross(i)}>{show(out?'Restore':'Cross out')} <span data-no-translate>{'ABCD'[i]}</span></button>}
      <button type="button" role="radio" aria-checked={stat.selected===i} aria-label={fig?label:undefined} disabled={stat.checked} className="acttest-choice" onClick={()=>pick(i)}><span className="acttest-bubble" aria-hidden="true"/><b className="acttest-letter" data-no-translate>{'ABCD'[i]}.</b><span className="acttest-choice-body">{fig&&ChoiceFigure?<ChoiceFigure figure={fig} label={label}/>:q.textChoices?p.text(show(c)):<Formula>{c}</Formula>}</span></button>
     </div>})}</div>
    {p.right&&p.stamp===q.id&&<CorrectStamp key={p.stamp}/>}
   </div>
   <div className="acttest-check pro-actions">
    {!stat.checked?<><button type="button" className="act-btn act-btn-court act-btn-big" disabled={stat.selected<0} onClick={p.onCheck}>{show('Check answer')}</button>{p.hints&&<button type="button" className="act-btn act-btn-big" onClick={()=>{p.onTab('explain');onView({open:true,auto:true})}}>{show('Need a hint?')}</button>}</>
     :<><span className={`pe-status ${p.right?'right':'miss'}`} role="status">{show(p.right?'Correct!':'Shot blocked')}</span><button type="button" className="act-btn act-btn-go act-btn-big pe-next" onClick={p.onNext}>{show('Next question')}<span className="pe-mini" aria-hidden="true">{stars(stat)}</span></button><button type="button" className="act-btn act-btn-big" onClick={()=>{p.onTab('explain');onView({open:true,auto:true})}}>{show('Explain')}</button></>}
    <button type="button" className="act-btn act-btn-big" onClick={p.onNextSkill}>{show('Next skill')}</button>
   </div>
   {p.hoopStrip}
  </article>
  {p.gold===count&&<div className="act-all-done"><strong><Basketball/>{show(p.allDone)}</strong><button type="button" className="act-btn act-btn-go" onClick={p.onReport}>{show(p.reportLabel)}</button></div>}
  <ToolWindow className="pro-window" box={box} onBox={setBox} title={titles[tab]} tabs={tabs} tab={tab} onTab={k=>{p.onTab(k);onView({open:true,auto:view.auto&&k==='explain'})}} onClose={()=>{if(p.shooting)p.onTab('scratch');onView({open:false,auto:false})}} hidden={!open} full={p.shooting&&tab==='game'}>
   <div className="acttest-calc-body pro-explain" role="tabpanel" id="acttest-panel-explain" aria-labelledby="acttest-tab-explain" hidden={tab!=='explain'}>{p.explain}
    {/* The window can cover the question's own buttons (it floats on top), so Next question is here too. */}
    {stat.checked&&<button type="button" className="act-btn act-btn-go act-btn-big pro-next-here" onClick={p.onNext}>{show('Next question')}</button>}</div>
   {open&&tab==='desmos'&&<div className="acttest-calc-body" role="tabpanel" id="acttest-panel-desmos" aria-labelledby="acttest-tab-desmos">{p.desmos}</div>}
   {open&&tab==='scratch'&&<div className="acttest-calc-body acttest-scratch" role="tabpanel" id="acttest-panel-scratch" aria-labelledby="acttest-tab-scratch">{p.scratch(scratchHeight(box))}</div>}
   <div className="acttest-calc-body pro-court" id="acttest-panel-game" hidden={tab!=='game'}>{p.game}</div>
  </ToolWindow>
  <dialog ref={ref} className="act-dialog acttest-dialog" onCancel={e=>{e.preventDefault();setDialog(null)}}>
   {dialog==='review'&&<><h2>{show('Review your skills')}</h2><p className="act-muted">{show('Tap a skill to go to it.')}</p><ol className="acttest-review">{skills.map((skill,i)=><li key={skill}><button type="button" aria-current={current===i?'step':undefined} onClick={()=>jump(i)}><b data-no-translate>{i+1}</b><span>{show(skill)}</span>{view.bookmarks.includes(i)&&<span className="acttest-review-mark" aria-label={t('Bookmarked')}>{Icon.bookmark(true)}</span>}{shot(i)}<span className="act-mini">{stars(p.all[i])}</span></button></li>)}</ol></>}
   {dialog==='menu'&&<><h2>{show('Your progress')}</h2><p className="act-save-name" data-no-translate>{p.name}</p><p className="act-muted"><b data-no-translate>{p.alias}</b>{p.hour&&<> · {show('Section')} <span data-no-translate>{p.hour}</span></>}</p><dl className="acttest-menu-stats"><div><dt>{show('Gold stars')}</dt><dd data-no-translate>{p.gold}/{count}</dd></div><div><dt>{show('Number correct')}</dt><dd data-no-translate>{p.correct}</dd></div><div><dt>{show('Misses')}</dt><dd data-no-translate>{p.misses}</dd></div><div><dt>{show('Shot seconds earned')}</dt><dd data-no-translate>{p.earned}</dd></div></dl>
    <p>{show('Your work saves by itself on this iPad.')}</p>
    <div className="act-actions"><button type="button" className="act-btn act-btn-go" onClick={()=>{setDialog(null);p.onReport()}}>{show(p.reportLabel)}</button><button type="button" className="act-btn" onClick={()=>{setDialog(null);p.onStop()}}>{show('Stop & resume later')}</button><button type="button" className="act-btn" onClick={()=>{setDialog(null);p.onInfo()}}>{show('About this widget')}</button></div></>}
   <button type="button" className="act-btn" onClick={()=>setDialog(null)}>{show('Close')}</button>
  </dialog>
 </section>
}
