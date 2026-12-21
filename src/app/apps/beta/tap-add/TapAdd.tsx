'use client'
import {useCallback,useEffect,useRef,useState} from 'react'
import {CorrectStamp,geometricBurst} from '../eoc-algebra-2-review/Celebrate'
import {useActBridge,isObj} from '../act-review/bridge'
import {loadProgress,saveProgress} from '@/lib/local-progress'
import {nextProblem,projects,tapAddInfo,tapAddTitle,tapsFor,levelMax,type Level,type Project} from '@/lib/tap-add'
import {BigDigit,type Tap} from './Digits'
import {NumberLine} from './NumberLine'
import {Builder,Gear,type Build} from './Builder'

type Tab='line'|'keys'|'build'
export type TapAddState={v:1;level:Level;top:number;bottom:number;taps:Tap[];answer:string;result:'none'|'right'|'wrong';tab:Tab;correct:number;parts:number;project:Project;builds:Record<Project,Build>;sound:boolean;infoOpen:boolean;picker:boolean}
type Saved=Pick<TapAddState,'level'|'correct'|'parts'|'project'|'builds'|'sound'>
const SLUG='tap-add',APP='tap-add'

const fresh=():TapAddState=>({v:1,level:'five',top:4,bottom:3,taps:[],answer:'',result:'none',tab:'line',correct:0,parts:0,project:'truck',builds:{truck:{},room:{}},sound:true,infoOpen:false,picker:false})

function readIncoming(incoming:unknown):TapAddState|null{
 if(!isObj(incoming)||incoming.app!==APP||!isObj(incoming.customState))return null
 const s=incoming.customState.state
 if(!isObj(s)||s.v!==1||typeof s.top!=='number'||typeof s.bottom!=='number'||!Array.isArray(s.taps)||!isObj(s.builds))return null
 if(s.top<1||s.top>9||s.bottom<1||s.bottom>9)return null
 return {...fresh(),...(s as Partial<TapAddState>)} as TapAddState
}
const snapshot=(s:TapAddState)=>({app:APP,customState:{state:s}}) // Demonstration: no score, maxScore or isComplete.

function say(text:string,on:boolean){
 if(!on||typeof window==='undefined'||!('speechSynthesis' in window))return
 try{window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=1.05;u.pitch=1.15;window.speechSynthesis.speak(u)}catch{}
}

export default function TapAdd(){
 const [s,setS]=useState<TapAddState>(fresh)
 const [stamp,setStamp]=useState(0),[nudge,setNudge]=useState(0)
 const answerRef=useRef<HTMLButtonElement>(null),dialogRef=useRef<HTMLDialogElement>(null),loaded=useRef(false)
 const apply=useCallback((next:TapAddState)=>setS(next),[])
 const readOnly=useActBridge({state:s,read:readIncoming,snapshot,apply})

 // Rewards and settings stay on this device (local-progress, 7 days). No names, nothing uploaded.
 useEffect(()=>{const saved=loadProgress<Saved>(SLUG)?.data;queueMicrotask(()=>{if(saved)setS(p=>({...p,...saved,builds:{truck:saved.builds?.truck??{},room:saved.builds?.room??{}}}));loaded.current=true})},[])
 useEffect(()=>{if(!loaded.current||readOnly)return;saveProgress<Saved>(SLUG,{level:s.level,correct:s.correct,parts:s.parts,project:s.project,builds:s.builds,sound:s.sound})},[s.level,s.correct,s.parts,s.project,s.builds,s.sound,readOnly])
 useEffect(()=>{const d=dialogRef.current;if(!d)return;if(s.infoOpen&&!d.open)d.showModal();if(!s.infoOpen&&d.open)d.close()},[s.infoOpen])

 // Start on the larger number (green dots), then count on the smaller one. Equal numbers start on the top.
 const firstSide:'t'|'b'=s.top>=s.bottom?'t':'b',big=Math.max(s.top,s.bottom),small=Math.min(s.top,s.bottom)
 const firstTaps=tapsFor(big),total=firstTaps+tapsFor(small),count=s.taps.length,sum=s.top+s.bottom
 const countedFirst=count>=firstTaps,allCounted=count>=total,finished=s.result==='right'

 function tap(side:'t'|'b',i:number){
  if(finished)return
  const n=count+1
  setS(p=>({...p,taps:[...p.taps,{s:side,i,n}],tab:p.tab==='build'?'line':p.tab,result:p.result==='wrong'?'none':p.result}))
  say(String(n),s.sound)
  if(n===total)setTimeout(()=>setS(p=>p.taps.length===total&&p.result==='none'?{...p,tab:'keys'}:p),700)
 }
 function blocked(){setNudge(k=>k+1);say(`Start on the bigger number, the ${big}`,s.sound)}
 function type(d:string){if(finished)return;setS(p=>({...p,answer:(p.answer+d).slice(0,2),result:'none'}))}
 function back(){if(finished)return;setS(p=>({...p,answer:p.answer.slice(0,-1),result:'none'}))}
 function check(){
  if(!s.answer||finished)return
  if(Number(s.answer)===sum){
   setS(p=>({...p,result:'right',correct:p.correct+1,parts:p.parts+1}));setStamp(k=>k+1)
   say(`Correct! ${s.top} plus ${s.bottom} is ${sum}. You earned a part!`,s.sound)
   requestAnimationFrame(()=>geometricBurst(answerRef.current,30))
  }else{setS(p=>({...p,result:'wrong'}));say('Not yet. Count the dots again.',s.sound)}
 }
 function setProblem(top:number,bottom:number,extra:Partial<TapAddState>={}){setS(p=>({...p,top,bottom,taps:[],answer:'',result:'none',tab:'line',...extra}))}
 function newProblem(){const n=nextProblem(s.level,{top:s.top,bottom:s.bottom});setProblem(n.top,n.bottom)}
 function countAgain(){setS(p=>({...p,taps:[],answer:'',result:'none',tab:'line'}))}
 function pick(slot:string,choice:number){
  setS(p=>{const b=p.builds[p.project],isNew=b[slot]===undefined
   if(isNew&&p.parts<1)return p
   return {...p,parts:p.parts-(isNew?1:0),builds:{...p.builds,[p.project]:{...b,[slot]:choice}}}})
  const def=projects[s.project],b=s.builds[s.project]
  if(b[slot]===undefined&&def.slots.filter(x=>b[x.id]!==undefined).length+1===def.slots.length)say(def.done,s.sound)
 }
 function newBuild(){setS(p=>({...p,builds:{...p.builds,[p.project]:{}}}))}

 // A keyboard also works (digits, Backspace, Enter) for teachers presenting from a laptop.
 useEffect(()=>{
  const k=(e:KeyboardEvent)=>{if(readOnly||s.infoOpen||e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)return
   if(/^[0-9]$/.test(e.key))type(e.key);else if(e.key==='Backspace')back();else if(e.key==='Enter'&&!(e.target instanceof HTMLButtonElement))check()}
  window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)
 })

 const prompt=finished?`Correct! ${s.top} + ${s.bottom} = ${sum}`
  :s.result==='wrong'?'Not yet. Tap Count again and count every dot.'
  :count===0?`Start on the bigger number, the ${big}. Tap the blinking dot!`
  :!countedFirst?`Keep tapping the green dots on the ${big}!`
  :!allCounted?`Now keep counting on the ${small}!`
  :'What number did you stop on? Type it in the box.'
 const def=projects[s.project],buildDone=def.slots.every(x=>s.builds[s.project][x.id]!==undefined)

 return <main className={`eoc-app ta-app ${readOnly?'eoc-readonly':''}`}>
  <header className="eoc-header ta-header">
   <div>
    <a className="eoc-back" href="/apps/beta">← Beta apps</a>
    <p className="eoc-eyebrow">DEMO · EARLY ADDITION · TOUCH POINTS</p>
    <div className="eoc-title-row"><h1>{tapAddTitle}</h1><button type="button" className="eoc-info" aria-label="About Tap & Add" onClick={()=>setS(p=>({...p,infoOpen:true}))}>i</button></div>
   </div>
   <div className="ta-stats">
    <div className="eoc-stat"><span>Number correct</span><strong>{s.correct}</strong></div>
    <div className="eoc-stat eoc-stat-gold"><span>Parts</span><strong className="ta-parts-stat"><Gear/>{s.parts}</strong></div>
    <button type="button" className={`eoc-btn eoc-btn-small ta-sound ${s.sound?'ta-on':''}`} aria-pressed={s.sound} onClick={()=>setS(p=>({...p,sound:!p.sound}))}>
     <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4Z" fill="currentColor"/>{s.sound?<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>:<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>}</svg>
     {s.sound?'Say numbers: on':'Say numbers: off'}
    </button>
   </div>
  </header>

  <div className="ta-workspace">
   <section className="eoc-paper ta-sheet" aria-label="Addition problem">
    <div className="ta-toolbar">
     <div className="ta-level" role="group" aria-label="Number size">
      {(['five','nine'] as const).map(l=><button key={l} type="button" className={`eoc-btn eoc-btn-small ${s.level===l?'ta-on':''}`} aria-pressed={s.level===l} onClick={()=>{const n=nextProblem(l,{top:s.top,bottom:s.bottom});setProblem(n.top,n.bottom,{level:l})}}>{l==='five'?'1 to 5':'1 to 9'}</button>)}
     </div>
     <button type="button" className={`eoc-btn eoc-btn-small ${s.picker?'ta-on':''}`} aria-expanded={s.picker} onClick={()=>setS(p=>({...p,picker:!p.picker}))}>Pick numbers</button>
     <button type="button" className="eoc-btn eoc-btn-small" onClick={countAgain}>Count again</button>
    </div>
    {s.picker&&<div className="ta-picker">
     {(['top','bottom'] as const).map(which=>{const v=s[which],max=levelMax.nine
      return <div key={which} className="ta-stepper"><span>{which==='top'?'Top':'Bottom'}</span>
       <button type="button" className="eoc-key eoc-key-num" aria-label={`${which} number down`} disabled={v<=1} onClick={()=>which==='top'?setProblem(v-1,s.bottom):setProblem(s.top,v-1)}>−</button>
       <strong>{v}</strong>
       <button type="button" className="eoc-key eoc-key-num" aria-label={`${which} number up`} disabled={v>=max} onClick={()=>which==='top'?setProblem(v+1,s.bottom):setProblem(s.top,v+1)}>+</button>
      </div>})}
    </div>}

    <p className={`ta-prompt ${finished?'ta-prompt-right':''} ${s.result==='wrong'?'ta-prompt-wrong':''}`} aria-live="polite">{prompt}</p>

    <div className="ta-problem">
     <div className="ta-count-bubble" aria-label={`Count: ${count}`}><span>Count</span><strong key={count} className={count?'ta-bump':''}>{count}</strong></div>
     <div className="ta-stack">
      {(['t','b'] as const).map(side=>{const n=side==='t'?s.top:s.bottom,isFirst=side===firstSide
       const digit=<BigDigit n={n} side={side} taps={s.taps} big={isFirst} active={isFirst?!countedFirst:countedFirst&&!allCounted} done={isFirst?countedFirst:allCounted} onTap={i=>tap(side,i)} onBlocked={isFirst?()=>{}:blocked} label={`${side==='t'?'Top':'Bottom'} number ${n}${isFirst?', the bigger number':''}`}/>
       return <div key={side} className="ta-row"><span className="ta-plus" aria-hidden="true">{side==='b'?'+':''}</span>{isFirst?<div key={`w${nudge}`} className={nudge?'ta-wiggle':''}>{digit}</div>:digit}</div>})}
      <div className="ta-bar" aria-hidden="true"/>
      <div className="ta-answer-row eoc-answer-area">
       <div className="ta-actions">
        {finished?<button type="button" className="eoc-btn eoc-btn-go eoc-btn-big" onClick={newProblem}>Next problem</button>
      :<button type="button" className="eoc-btn eoc-btn-go eoc-btn-big" disabled={!s.answer} onClick={check}>Check</button>}
        {finished&&<button type="button" className="eoc-btn eoc-btn-big" onClick={()=>setS(p=>({...p,tab:'build'}))}><Gear/> Use my part</button>}
        {!finished&&<button type="button" className="eoc-btn" onClick={newProblem}>New problem</button>}
       </div>
       <button ref={answerRef} type="button" className={`ta-answer ${s.result==='wrong'?'ta-answer-wrong':''} ${finished?'ta-answer-right':''}`} aria-label={`Answer box${s.answer?`: ${s.answer}`:''}. Tap to open the keypad.`} onClick={()=>setS(p=>({...p,tab:'keys'}))}>{s.answer||<span className="ta-caret"/>}</button>
       {stamp>0&&finished&&<CorrectStamp key={stamp}/>}
      </div>
     </div>
    </div>
   </section>

   <section className="ta-tools" aria-label="Helpers">
    <div className="eoc-tabs" role="tablist">
     <button type="button" role="tab" className="eoc-tab eoc-tab-desmos" aria-selected={s.tab==='line'} onClick={()=>setS(p=>({...p,tab:'line'}))}>Number line</button>
     <button type="button" role="tab" className="eoc-tab eoc-tab-keypad" aria-selected={s.tab==='keys'} onClick={()=>setS(p=>({...p,tab:'keys'}))}>Keypad</button>
     <button type="button" role="tab" className="eoc-tab eoc-tab-scratch" aria-selected={s.tab==='build'} onClick={()=>setS(p=>({...p,tab:'build'}))}>{s.project==='truck'?'Build my truck':'Decorate my room'}{s.parts>0&&<span className="ta-badge">{s.parts}</span>}</button>
    </div>
    <div className="eoc-tab-panel ta-panel" role="tabpanel">
     {s.tab==='line'&&<div className="ta-line-tab">
      <h2 className="ta-h2">Hop along the number line</h2>
      <NumberLine first={big} second={small} count={count}/>
      <p className="ta-legend"><span className="ta-key-top">Green hops</span> count the {big}. <span className="ta-key-bottom">Orange hops</span> count on the {small}.</p>
     </div>}
     {s.tab==='keys'&&<div className="ta-keys-tab">
      <NumberLine first={big} second={small} count={count} compact/>
      <div className="ta-keypad" role="group" aria-label="Number keys">
       {[1,2,3,4,5,6,7,8,9].map(d=><button key={d} type="button" className="eoc-key eoc-key-num ta-key" onClick={()=>type(String(d))} disabled={finished}>{d}</button>)}
       <button type="button" className="eoc-key eoc-key-op ta-key" onClick={back} disabled={finished} aria-label="Erase">⌫</button>
       <button type="button" className="eoc-key eoc-key-num ta-key" onClick={()=>type('0')} disabled={finished}>0</button>
       <button type="button" className="eoc-key ta-key ta-key-check" onClick={check} disabled={finished||!s.answer}>Check</button>
      </div>
     </div>}
     {s.tab==='build'&&<>
      <Builder project={s.project} builds={s.builds} parts={s.parts} onProject={p=>setS(x=>({...x,project:p}))} onPick={pick}/>
      {buildDone&&<button type="button" className="eoc-btn eoc-btn-small" onClick={newBuild}>Start a new {s.project==='truck'?'truck':'room'}</button>}
     </>}
    </div>
   </section>
  </div>

  <dialog ref={dialogRef} className="eoc-dialog" onClose={()=>setS(p=>p.infoOpen?{...p,infoOpen:false}:p)} aria-labelledby="ta-info-title">
   <header><h2 id="ta-info-title">{tapAddTitle}</h2><button type="button" className="eoc-btn eoc-btn-small" onClick={()=>setS(p=>({...p,infoOpen:false}))}>Close</button></header>
   <ul>{tapAddInfo.map(b=><li key={b.label}><strong>{b.label}:</strong> {b.value}</li>)}</ul>
  </dialog>
 </main>
}
