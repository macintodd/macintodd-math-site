'use client'
import Link from 'next/link'
import {useEffect,useId,useMemo,useRef,useState} from 'react'
import CompletionFlow from '@/components/practice/CompletionFlow'
import SkillWelcome,{SkillIdentityFields} from '@/components/practice/SkillWelcome'
import {Math as Formula} from '@/components/Math'
import {SketchFrame} from '@/components/StudySketch'
import {aValues,equationLines,explorerFamilies,explorerHandoutUrl,explorerInfo,explorerNames,explorerSlug,explorerTitle,identityVars,numberLabel,questionSet,targetsMet,toggleVar,varLabels,varOrder,type ExplorerFamily,type VarKey,type Vars} from '@/lib/a2-explorer'
import ExplorerGraph from './ExplorerGraph'

type Answer={choice:string;correct:boolean;firstTry:boolean}
const welcomePath=(shift:number,up:number)=>Array.from({length:41},(_,i)=>{const x=-5+i/4;return `${i?'L':'M'}${(120+(x+shift)*16).toFixed(1)} ${(150-(x*x+up)*16).toFixed(1)}`}).join(' ')

function Information({open,onOpenChange}:{open:boolean;onOpenChange:(open:boolean)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),title=useId()
 useEffect(()=>{const element=dialog.current;if(!element)return;if(open&&!element.open)element.showModal();if(!open&&element.open)element.close()},[open])
 useEffect(()=>{const element=dialog.current;return()=>element?.close()},[])
 return <>
  <button className="ffg-info-button" type="button" aria-label="About this widget" aria-haspopup="dialog" aria-expanded={open} onClick={()=>onOpenChange(true)}><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 3C33 3 33 29 16 29C-1 29-1 3 16 3ZM16 4C32 3 32 28 16 28C0 29 1 4 16 4Z"/><text x="16" y="23" textAnchor="middle">i</text></svg></button>
  <dialog ref={dialog} className="ffg-info-dialog" aria-labelledby={title} onCancel={event=>{event.preventDefault();onOpenChange(false)}}>
   <header><h2 id={title}>About this widget</h2><button type="button" aria-label="Close information" onClick={()=>onOpenChange(false)}><span aria-hidden="true">×</span></button></header>
   <ul>{explorerInfo.map(item=><li key={item.label}><strong>{item.label}:</strong> {item.value}</li>)}</ul>
  </dialog>
 </>
}

/** A2 Transformation Sequence 7. Exploration with guided questions; names and answers stay on this device. */
export default function A2Explorer(){
 const [identity,setIdentity]=useState({first:'',last:'',hour:''}),[scene,setScene]=useState<'welcome'|'choose'|'explore'|'report'>('welcome'),[entryError,setEntryError]=useState('')
 const [selected,setSelected]=useState<VarKey[]>(['k']),[family,setFamily]=useState<ExplorerFamily>('quadratic'),[values,setValues]=useState<Vars>({...identityVars}),[pinned,setPinned]=useState<number[]>([])
 const [round,setRound]=useState(0),[answers,setAnswers]=useState<Record<string,Answer>>({}),[explored,setExplored]=useState<VarKey[]>([]),[tried,setTried]=useState<ExplorerFamily[]>(['quadratic']),[finishedAt,setFinishedAt]=useState(0),[infoOpen,setInfoOpen]=useState(false)
 const name=`${identity.first.trim()} ${identity.last.trim()}`
 // A fresh set for each choice of variables, function and round; answering never regenerates it
 const questions=useMemo(()=>questionSet(selected,family,round),[selected,family,round])
 const lines=equationLines(family,selected,values),all=Object.values(answers),firstTry=all.filter(a=>a.firstTry&&a.correct).length,answered=all.filter(a=>a.correct).length
 const setDone=questions.every(q=>answers[q.id]?.correct)
 function start(){if(!identity.first.trim()||!identity.last.trim()||!/^[1-8]$/.test(identity.hour)){setEntryError('Enter your first name, last name, and class hour.');return}setEntryError('');setScene('choose')}
 function explore(){if(!selected.length)return;setValues({...identityVars});setPinned([]);setRound(r=>r+1);setExplored(e=>varOrder.filter(v=>e.includes(v)||selected.includes(v)));setScene('explore')}
 function chooseFamily(f:ExplorerFamily){setFamily(f);setPinned([]);setTried(t=>t.includes(f)?t:[...t,f])}
 function answer(id:string,choice:string,correct:boolean){setAnswers(a=>a[id]?.correct?a:{...a,[id]:{choice,correct,firstTry:!a[id]}})}
 function report(){setFinishedAt(Date.now());setScene('report')}
 if(scene==='report')return <div className="a2r-report"><CompletionFlow key={finishedAt} slug={explorerSlug} name={name} hour={identity.hour} completedAt={finishedAt} score={`${firstTry}/${answered} first try`} stats={[{label:'Variables explored',value:explored.join(', ')||'none'},{label:'Questions answered',value:answered},{label:'Correct on the first try',value:firstTry},{label:'Functions tried',value:tried.map(f=>explorerNames[f]).join(', ')}]} details={['Exploration activity: the questions guide the worksheet and are not a grade.','Turn in your worksheet with this completion record.']} onReturn={()=>setScene('explore')}/></div>
 return <main className={`ffg-app a2x-app ${scene==='explore'?'a2x-exploring':''}`}>
  <header className={`ffg-header ${scene==='explore'?'a2r-compact-header':''}`}><div><Link href="/apps/beta">← Beta apps</Link><p className="ffg-eyebrow">ALGEBRA 2 · A2 TRANSFORMATION SEQUENCE</p><div className="ffg-title-row"><h1>{explorerTitle}</h1><Information open={infoOpen} onOpenChange={setInfoOpen}/></div></div>{scene!=='welcome'&&<div className="ffg-identity"><strong data-no-translate>{name}</strong><span>Class hour <b data-no-translate>{identity.hour}</b></span></div>}</header>
  {scene==='welcome'?<SkillWelcome catchphrase="Change it. Watch it. Discover it." subtitle="One variable at a time" skill="Explain what k, h, a and b do to a graph"
   visual={<svg viewBox="0 0 240 170" role="img" aria-label="The parent y equals x squared, dashed blue, and the parabola moved right 2 and up 1, solid red."><path d="M10 150H230M120 165V5" stroke="#abbcc9"/><path d={welcomePath(0,0)} fill="none" stroke="#245ecb" strokeWidth="3" strokeDasharray="7 5"/><path d={welcomePath(2,1)} fill="none" stroke="#b84d13" strokeWidth="3"/><text x="70" y="40" fill="#245ecb" fontSize="17">f</text><text x="200" y="40" fill="#b84d13" fontSize="17">g</text></svg>}
   goal={<><p>Explore <strong>k, h, a, b</strong></p><p>Answer the guided questions</p></>} scoreNote="Exploration activity: no grade. Use it with the printed worksheet.">
   <form onSubmit={e=>{e.preventDefault();start()}}><SkillIdentityFields value={identity} onChange={(field,value)=>setIdentity(v=>({...v,[field]:value}))}/><button className="skill-welcome-start" type="submit">Start Exploring<span aria-hidden="true">→</span></button>
    {entryError&&<p role="alert" className="a2r-error">{entryError}</p>}<p className="a2r-privacy">Your name and answers stay on this device. Nothing is uploaded. <a href={explorerHandoutUrl} target="_blank" rel="noreferrer">Open the worksheet (PDF)</a></p></form>
  </SkillWelcome>
  :scene==='choose'?<section className="a2x-paper a2x-choose"><SketchFrame/><p className="ffg-eyebrow">CHOOSE WHAT TO INVESTIGATE</p><h2>Which variable will you explore?</h2><div className="a2x-full-model"><Formula display>{String.raw`g(x)=a\,f\!\left(b(x-h)\right)+k`}</Formula></div><p>Your worksheet goes in order: <strong>k</strong>, then <strong>h</strong>, then <strong>a</strong>, then <strong>b</strong>. Variables you do not choose stay at a = 1, b = 1, h = 0, k = 0. b is only 1 or −1, and h and b are explored separately.</p>
   <fieldset className="a2x-vars"><legend>Variables</legend>{varOrder.map(key=><label key={key} className={selected.includes(key)?'a2x-on':''}><input type="checkbox" checked={selected.includes(key)} onChange={()=>setSelected(s=>toggleVar(s,key))}/><strong>{key}</strong><span>{varLabels[key]}</span></label>)}</fieldset>
   <div className="a2x-actions"><button className="ffg-primary" type="button" disabled={!selected.length} onClick={explore}>Explore →</button><a className="a2x-sheet" href={explorerHandoutUrl} target="_blank" rel="noreferrer">Worksheet (PDF)</a>{answered>0&&<button type="button" onClick={report}>Get my report</button>}</div></section>
  :<>
   <div className="a2x-toolbar"><div className="a2x-families" role="group" aria-label="Parent function">{explorerFamilies.map(f=><button key={f} type="button" aria-pressed={family===f} onClick={()=>chooseFamily(f)}>{explorerNames[f]}</button>)}</div><div className="a2x-actions"><span className="a2x-count">Questions correct <b>{answered}</b> · first try <b>{firstTry}</b></span><button type="button" onClick={()=>setScene('choose')}>Change variables</button><button type="button" onClick={report}>Get my report</button></div></div>
   <section className="a2x-workspace">
    <section className="a2x-paper a2x-graph-panel"><SketchFrame/><div className="a2r-legend" aria-hidden="true"><span className="a2r-parent">┄ Parent f</span><span className="a2r-child">━ Transformed g</span></div><ExplorerGraph family={family} values={values} pinned={pinned} onToggle={t=>setPinned(p=>p.includes(t)?p.filter(v=>v!==t):[...p,t])}/><p className="a2r-graph-note">Tap a point where either curve crosses grid lines. Its matching point appears on the other curve and follows the sliders. {pinned.length>0&&<button type="button" className="a2x-clear" onClick={()=>setPinned([])}>Clear points</button>}</p></section>
    <section className="a2x-side">
     <section className="a2x-paper a2x-equations" aria-label="Equations"><SketchFrame/>
      <div><span className="a2x-eq-label">Parent</span><Formula>{lines.parent}</Formula></div><div><span className="a2x-eq-label">Model</span><Formula>{lines.model}</Formula></div><div><span className="a2x-eq-label">Your values</span><Formula>{lines.withValues}</Formula></div><div className="a2x-final"><span className="a2x-eq-label">Equation</span><Formula>{lines.equation}</Formula></div>
     </section>
     <section className="a2x-paper a2x-sliders" aria-label="Sliders"><SketchFrame/>{varOrder.filter(key=>selected.includes(key)).map(key=>key==='b'?<div key={key} className="a2x-slider"><span><strong>b</strong><b>{values.b===1?'1':'−1'}</b></span><div className="a2x-b" role="group" aria-label="b value">{([1,-1] as const).map(b=><button key={b} type="button" aria-pressed={values.b===b} onClick={()=>setValues(v=>({...v,b}))}>b = {b===1?'1':'−1'}</button>)}</div></div>
      :<label key={key} className="a2x-slider"><span><strong>{key}</strong><b>{numberLabel(values[key])}</b></span><input type="range" aria-label={`Parameter ${key}`} aria-valuetext={numberLabel(values[key])} min={key==='a'?0:-6} max={key==='a'?aValues.length-1:6} step={1} value={key==='a'?aValues.indexOf(values.a):values[key]} onChange={e=>{const n=Number(e.target.value);setValues(v=>({...v,[key]:key==='a'?aValues[n]:n}))}}/></label>)}
      <button type="button" className="a2x-reset" onClick={()=>setValues({...identityVars})}>Reset to the parent</button></section>
     <section className="a2x-paper a2x-questions" aria-label="Questions"><SketchFrame/><h2>Questions</h2>
      {questions.map((q,i)=>{const ready=targetsMet(q,selected,values),done=answers[q.id];return <article key={q.id} className="a2x-question">
       {q.section&&(i===0||questions[i-1].section!==q.section)&&<h3>{q.variable} · {q.section}</h3>}
       <p className="a2x-prompt"><b>{i+1}.</b> {q.prompt}</p>
       <p className={`a2x-target ${ready?'a2x-ready':''}`}>{ready?'✓ Sliders set: ':'Set the slider: '}{(Object.keys(q.targets) as VarKey[]).map(key=>`${key} = ${numberLabel(q.targets[key]!)}`).join(', ')}</p>
       <div className="a2x-choices">{q.choices.map(choice=><button key={choice} type="button" disabled={!ready||!!done?.correct} className={done?.choice===choice?(done.correct?'a2r-correct':'a2r-wrong'):done?.correct&&choice===q.answer?'a2r-correct':''} onClick={()=>answer(q.id,choice,choice===q.answer)}>{choice}</button>)}</div>
       {done&&<p className={`a2x-feedback ${done.correct?'a2x-right':''}`} role="status">{done.correct?'✓ ':'Not quite. Try again. '}{done.correct?q.explain:''}</p>}
      </article>})}
      <div className="a2x-actions"><button type="button" className={setDone?'ffg-primary':''} onClick={()=>{setRound(r=>r+1);setValues({...identityVars});setPinned([])}}>{setDone?'New questions →':'Skip to new questions'}</button></div>
     </section>
    </section>
   </section>
  </>}
 </main>
}
