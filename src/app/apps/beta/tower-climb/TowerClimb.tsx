'use client'
import Link from 'next/link'
import {useEffect,useId,useRef,useState} from 'react'
import CompletionFlow from '@/components/practice/CompletionFlow'
import SkillWelcome,{SkillIdentityFields} from '@/components/practice/SkillWelcome'
import {badgeHex,connectBoard,randomBadge,type Badge,type BoardBackend,type BoardEntry} from '@/lib/a2-lesson-board'
import {checkGoWord,localDateKey} from '@/lib/a2-go-word'
import {answer,bronzeClosesAt,comboFor,doorOpen,freshClimb,landingEvery,landingOf,maxHearts,restStopEvery,pickType,silverClosesAt,slideOnMiss,stickers,stickersFor,tierFloors,tierNames,tiers,towerInfo,zoneOf,type Climb,type Outcome,type StickerId,type Tier} from '@/lib/tower-climb'
import BadgeMark,{BadgeIcon} from '../a2-transformations-lesson/BadgeMark'
import {CorrectStamp,geometricBurst} from '../eoc-algebra-2-review/Celebrate'
import type {TowerPack,TowerQuestion} from './pack'

/** Tower Climb: pick a topic, pick a door (Bronze +1, Silver +2, Gold +3 floors), answer, climb.
 *  3 in a row ×2, 5 in a row ×3. A miss costs a heart and slides down 2 floors (never below the last landing).
 *  Each new landing (every 10 floors) is a checkpoint and opens a new zone with a sticker; every 30 floors a rest stop refills a heart. Three misses end the climb.
 *  Leaderboard rounds wait for the teacher's go word and post only an anonymous badge, the top floor and best streak.
 *  Names never leave the device. The sticker book is kept on this device with no name attached. */

type Phase='welcome'|'badge'|'lobby'|'climb'|'over'|'report'
type Step='door'|'question'|'feedback'
type Tab='desmos'|'scratch'|'keypad'|'rules'|'save'
type RunRecord={topic:string;top:number;ranked:boolean;answered:number;correct:number;bestStreak:number}
type Stroke={id:number;erase:boolean;path:string}

const stickerKey=(slug:string)=>`tower-climb-stickers:${slug}`
function loadStickers(slug:string):Set<StickerId>{try{const v=JSON.parse(localStorage.getItem(stickerKey(slug))??'[]');return new Set(Array.isArray(v)?v.filter(x=>typeof x==='string'&&stickers.some(s=>s.id===x)):[])}catch{return new Set()}}
function saveStickers(slug:string,owned:Set<StickerId>){try{localStorage.setItem(stickerKey(slug),JSON.stringify([...owned]))}catch{}}

function Heart({full}:{full:boolean}){
 return <svg className={`tc-heart ${full?'tc-heart-full':''}`} viewBox="0 0 32 30" aria-hidden="true"><path d="M16 28C9 22.5 2.5 17.6 2.5 10.2C2.5 5.6 6 2.4 10 2.4C12.8 2.4 14.8 4 16 6.2C17.2 4 19.2 2.4 22 2.4C26 2.4 29.5 5.6 29.5 10.2C29.5 17.6 23 22.5 16 28Z"/><path className="tc-heart-shine" d="M8 8.5C8.6 7 9.8 6.2 11.2 6"/></svg>
}

/** A door: arched, hand-drawn, with planks across it when closed. */
function Door({tier,open,combo,onPick,disabled}:{tier:Tier;open:boolean;combo:number;onPick:()=>void;disabled:boolean}){
 const base=tierFloors[tier],total=base*combo
 return <button type="button" className={`tc-door tc-door-${tier} ${open?'':'tc-door-closed'}`} disabled={!open||disabled} onClick={onPick}
  aria-label={open?`${tierNames[tier]} door: ${tier==='bronze'?'easier':tier==='silver'?'medium':'hardest'} question, climb ${total} ${total===1?'floor':'floors'}`:`${tierNames[tier]} door is closed up here`}>
  <svg viewBox="0 0 120 170" aria-hidden="true" className="tc-door-art">
   <path className="tc-door-frame" d="M10 166V62C10 30 33 8 60 8S110 30 110 62V166Z"/>
   <path className="tc-door-panel" d="M20 160V64C20 38 38 19 60 19S100 38 100 64V160Z"/>
   <path className="tc-door-line" d="M60 20V160M24 100H96" />
   <circle className="tc-door-knob" cx="86" cy="112" r="5"/>
   {!open&&<g className="tc-planks"><path d="M4 76L116 104" /><path d="M4 128L116 100" /></g>}
  </svg>
  <span className="tc-door-label"><b>{tierNames[tier]}</b>{open?<span className="tc-door-floors">{combo>1?<><s>+{base}</s> +{total}</>:<>+{total}</>}<small>{total===1?' floor':' floors'}</small></span>:<span className="tc-door-floors"><small>{tier==='bronze'?`Closed above floor ${bronzeClosesAt-1}`:`Closed above floor ${silverClosesAt-1}`}</small></span>}</span>
 </button>
}

/** The tower: a window of floors around the climber, with landings, zone colors, the best height and the climber's badge. */
function Tower({climb,badge}:{climb:Climb;badge:Badge}){
 // Drawn at 1:1 in a fixed 92 × 408 box, so the climber's pixel position matches the floor lines exactly
 const W=92,H=408,span=16,lo=Math.max(0,climb.floor-5),hi=lo+span,fy=(f:number)=>H-10-(f-lo)*(H-20)/span,L=10,R=W-18
 const rows=Array.from({length:span+1},(_,i)=>lo+i)
 return <div className="tc-tower" aria-label={`Tower: floor ${climb.floor}, best ${climb.top}.`} role="img">
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
   {rows.slice(0,-1).map(f=><rect key={`z${f}`} x={L} y={fy(f+1)} width={R-L} height={fy(f)-fy(f+1)} fill={zoneOf(f).sky[0]}/>)}
   <path className="tc-tower-wall" d={`M${L} ${H}V0M${R} ${H}V0`}/>
   {rows.map(f=>f%landingEvery===0
    ?<g key={f}><path className="tc-landing" d={`M${L-5} ${fy(f)}H${R+2}`}/><text className="tc-landing-num" x={W-1} y={fy(f)+4}>{f}</text></g>
    :<path key={f} className="tc-floorline" d={`M${L} ${fy(f)}H${R}`}/>)}
   {climb.top>=lo&&climb.top<=hi&&climb.top>climb.floor&&<g className="tc-flag" transform={`translate(${L+5} ${fy(climb.top)})`}><path d="M0 0V-16M0 -16L13 -11.5L0 -7"/></g>}
  </svg>
  <div className="tc-climber" style={{top:`${30+fy(climb.floor)}px`,left:`${(L+R)/2+2}px`,['--badge' as string]:badgeHex(badge.color)}}><BadgeIcon icon={badge.icon} className="a2l-badge-icon tc-climber-icon"/></div>
  <p className="tc-tower-zone" style={{color:zoneOf(climb.floor).ink}}>{zoneOf(climb.floor).name}</p>
 </div>
}

function StickerChip({id,fresh}:{id:StickerId;fresh?:boolean}){
 const s=stickers.find(x=>x.id===id);if(!s)return null
 return <span className={`tc-sticker ${s.rare?'tc-sticker-rare':''} ${fresh?'tc-sticker-fresh':''}`}><span className="tc-sticker-face" aria-hidden="true">{s.emoji}</span><span className="tc-sticker-name">{s.name}</span></span>
}
function StickerBook({owned,onClose}:{owned:Set<StickerId>;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),title=useId()
 useEffect(()=>{const el=dialog.current;if(el&&!el.open)el.showModal()},[])
 return <dialog ref={dialog} className="eoc-dialog tc-book" aria-labelledby={title} onCancel={e=>{e.preventDefault();onClose()}}>
  <header><h2 id={title}>{`Sticker book · ${owned.size}/${stickers.length}`}</h2><button type="button" className="eoc-btn eoc-btn-small" aria-label="Close sticker book" onClick={onClose}>×</button></header>
  <ul className="tc-book-grid">{stickers.map(s=>{const have=owned.has(s.id);return <li key={s.id} className={have?'tc-have':'tc-missing'}>
   <span className={`tc-sticker ${s.rare?'tc-sticker-rare':''}`}><span className="tc-sticker-face" aria-hidden="true">{have?s.emoji:'?'}</span><span className="tc-sticker-name">{have||!s.rare?s.name:'Rare surprise'}</span></span><small>{s.how}</small></li>})}</ul>
  <p className="eoc-muted">Stickers stay on this device and browser. Your name is not saved with them.</p>
 </dialog>
}
function Information({open,onOpenChange}:{open:boolean;onOpenChange:(open:boolean)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),title=useId()
 useEffect(()=>{const el=dialog.current;if(!el)return;if(open&&!el.open)el.showModal();if(!open&&el.open)el.close()},[open])
 return <>
  <button className="eoc-info" type="button" aria-label="About this game" aria-haspopup="dialog" aria-expanded={open} onClick={()=>onOpenChange(true)}>i</button>
  <dialog ref={dialog} className="eoc-dialog" aria-labelledby={title} onCancel={e=>{e.preventDefault();onOpenChange(false)}}>
   <header><h2 id={title}>About Tower Climb</h2><button type="button" className="eoc-btn eoc-btn-small" aria-label="Close information" onClick={()=>onOpenChange(false)}>×</button></header>
   <ul>{towerInfo.map(item=><li key={item.label}><strong>{item.label}:</strong> {item.value}</li>)}</ul>
  </dialog>
 </>
}

export default function TowerClimb({pack}:{pack:TowerPack}){
 const {Graph,Tools,RichText}=pack
 const [identity,setIdentity]=useState({first:'',last:'',hour:''}),[phase,setPhase]=useState<Phase>('welcome'),[entryError,setEntryError]=useState(''),[infoOpen,setInfoOpen]=useState(false)
 const [badge,setBadge]=useState<Badge>(()=>randomBadge(()=>.5)),[badgeBusy,setBadgeBusy]=useState(false),[goOpen,setGoOpen]=useState(false),[word,setWord]=useState(''),[wrongWord,setWrongWord]=useState(false),[askWord,setAskWord]=useState(false)
 const [topicId,setTopicId]=useState(pack.topics[pack.topics.length-1].id),[ranked,setRanked]=useState(false)
 const [climb,setClimb]=useState<Climb>(freshClimb),[step,setStep]=useState<Step>('door'),[tier,setTier]=useState<Tier>('bronze')
 const [qn,setQn]=useState(0),[version,setVersion]=useState(0),[seed,setSeed]=useState(1)
 const [selected,setSelected]=useState(-1),[typed,setTyped]=useState(''),[right,setRight]=useState(false),[dhints,setDhints]=useState(0)
 const [outcome,setOutcome]=useState<Outcome|null>(null),[fresh,setFresh]=useState<StickerId[]>([]),[runStickers,setRunStickers]=useState<StickerId[]>([])
 const [owned,setOwned]=useState<Set<StickerId>>(()=>new Set()),[bookOpen,setBookOpen]=useState(false)
 const [history,setHistory]=useState<RunRecord[]>([]),[finishedAt,setFinishedAt]=useState(0),[startedAt,setStartedAt]=useState<number|null>(null),[boardNote,setBoardNote]=useState('')
 const [tab,setTab]=useState<Tab>('scratch'),[scratch,setScratch]=useState<Stroke[]>([]),[desmos,setDesmos]=useState<unknown>(null)
 const [banner,setBanner]=useState<{text:string;at:number}|null>(null),[stamp,setStamp]=useState(0),[confirmEnd,setConfirmEnd]=useState(false)
 const board=useRef<{backend:BoardBackend;id:string;startedAt:number}|null>(null),lastType=useRef<number|null>(null),answerRef=useRef<HTMLInputElement>(null),caret=useRef<{s:number;e:number}|null>(null)
 const {first,last,hour}=identity,name=`${first.trim()} ${last.trim()}`
 const topic=pack.topics.find(t=>t.id===topicId)??pack.topics[0]
 const q:TowerQuestion|null=phase==='climb'&&step!=='door'&&qn?pack.question(qn,seed,version):null
 const checked=step==='feedback'

 useEffect(()=>{const s=loadStickers(pack.slug);queueMicrotask(()=>setOwned(s))},[pack.slug])
 // Browser tests (development builds only) read the current question to answer it correctly
 useEffect(()=>{if(process.env.NODE_ENV!=='production')(window as Window&{__towerQ?:TowerQuestion|null}).__towerQ=q})
 useEffect(()=>{if(!banner)return;const t=setTimeout(()=>setBanner(null),3600);return()=>clearTimeout(t)},[banner])

 function entry(status:'live'|'done',c:Climb,b:NonNullable<typeof board.current>):BoardEntry{const t=b.backend.now();return {uid:b.backend.uid,color:badge.color,icon:badge.icon,hour,section:pack.section,points:Math.min(300,c.top),best:Math.min(300,c.bestStreak),status,startedAt:b.startedAt,updatedAt:t,...(status==='done'?{finishedAt:t}:{})}}
 function post(status:'live'|'done',c:Climb){const b=board.current;if(!b||!ranked)return;b.backend.save(b.id,entry(status,c,b)).catch(()=>setBoardNote('The leaderboard is offline. Your climb still counts here.'))}

 function enter(){
  if(!first.trim()||!last.trim()||!/^[1-8]$/.test(hour)){setEntryError('Enter your first name, last name, and class hour.');return}
  setEntryError('');setPhase('badge');setBadge(randomBadge());setBadgeBusy(true);setStartedAt(Date.now())
  // One badge per student per class period, shared with the other speed rounds; a random badge after 8 s
  let settled=false;const settle=(b?:Badge)=>{if(settled)return;settled=true;if(b)setBadge(b);setBadgeBusy(false)}
  setTimeout(()=>settle(),8000)
  connectBoard().then(b=>b.reserveBadge?b.reserveBadge(localDateKey(new Date()),hour):Promise.reject()).then(b=>settle(b),()=>settle())
 }
 function award(ids:StickerId[]){if(!ids.length)return;setOwned(o=>{const n=new Set(o);ids.forEach(i=>n.add(i));saveStickers(pack.slug,n);return n});setRunStickers(r=>[...r,...ids.filter(i=>!r.includes(i))]);setFresh(ids)}
 function start(rankedRun:boolean){
  const c=freshClimb();setClimb(c);setRanked(rankedRun);setStep('door');setOutcome(null);setFresh([]);setRunStickers([]);setSeed(Math.floor(Math.random()*2**31));setVersion(0);lastType.current=null
  setBoardNote('');setScratch([]);setTab('scratch');setConfirmEnd(false);setPhase('climb');board.current=null
  award(owned.has('zone-0')?[]:['zone-0'])
  if(rankedRun)connectBoard().then(backend=>{board.current={backend,id:`${backend.uid.slice(0,12)}-${Date.now().toString(36)}`,startedAt:backend.now()};post('live',c)}).catch(()=>setBoardNote('The leaderboard is offline. Your climb still counts here.'))
 }
 function pickDoor(t:Tier){
  if(!doorOpen(t,climb.floor))return
  const n=pickType(topic,t,lastType.current,Math.random);lastType.current=n
  setTier(t);setQn(n);setVersion(v=>v+1);setSelected(-1);setTyped('');setDhints(0);setRight(false);setFresh([]);caret.current=null;setScratch([])
  setStep('question');setTab(pack.question(n,seed,version+1).typed?'keypad':'scratch')
 }
 function check(){
  if(!q||checked)return
  if(q.typed?!typed.trim():selected<0)return
  const ok=q.typed?pack.typedCorrect(q,typed):selected===q.answer,before=climb,o=answer(climb,tier,ok)
  setClimb(o.climb);setOutcome(o);setRight(ok);setStep('feedback');post(o.climb.over?'done':'live',o.climb)
  award(stickersFor(before,o,tier,ok,owned,Math.random))
  if(ok){setStamp(Date.now())
   if(o.landings.length){const L=o.landings[o.landings.length-1];setBanner({at:Date.now(),text:`Landing! Floor ${L}: ${zoneOf(L).name}${o.heartBack?' · +1 heart':''}`});window.setTimeout(()=>geometricBurst(document.querySelector('.tc-tower'),36),120)}
   else if(o.combo>1&&o.climb.streak===(o.combo===2?3:5))setBanner({at:Date.now(),text:o.combo===2?'Combo! Every climb is doubled.':'Mega combo! Every climb is tripled.'})
  }
  if(o.climb.over)setHistory(h=>[...h,{topic:topic.name,top:o.climb.top,ranked,answered:o.climb.answered,correct:o.climb.correct,bestStreak:o.climb.bestStreak}])
 }
 function next(){if(climb.over){setPhase('over');return}setStep('door');setFresh([]);setTab(t=>t==='keypad'?'scratch':t)}
 function endClimb(){
  const c={...climb,over:true};setClimb(c);post('done',c);setConfirmEnd(false)
  setHistory(h=>[...h,{topic:topic.name,top:c.top,ranked,answered:c.answered,correct:c.correct,bestStreak:c.bestStreak}]);setPhase('over')
 }
 function keyIn(k:string){
  if(checked)return
  const el=answerRef.current,v=typed,focused=!!el&&document.activeElement===el
  const s0=focused?el.selectionStart??v.length:caret.current?.s??v.length,e0=focused?el.selectionEnd??v.length:caret.current?.e??v.length
  let nextV=v,at=s0
  if(k==='⌫'){if(s0!==e0)nextV=v.slice(0,s0)+v.slice(e0);else if(s0>0){nextV=v.slice(0,s0-1)+v.slice(s0);at=s0-1}}
  else if(k==='←')at=Math.max(0,s0-1)
  else if(k==='→')at=Math.min(v.length,e0+1)
  else if(k==='clear'){nextV='';at=0}
  else{const ch=k==='−'?'-':k;nextV=(v.slice(0,s0)+ch+v.slice(e0)).slice(0,20);at=Math.min(nextV.length,s0+ch.length)}
  caret.current={s:at,e:at};if(nextV!==v)setTyped(nextV)
  requestAnimationFrame(()=>{const box=answerRef.current;if(!box)return;box.focus({preventScroll:true});box.setSelectionRange(at,at)})
 }

 const bestRanked=history.filter(r=>r.ranked).reduce((n,r)=>Math.max(n,r.top),0),bestAny=history.reduce((n,r)=>Math.max(n,r.top),0)
 const totalCorrect=history.reduce((n,r)=>n+r.correct,0),totalAnswered=history.reduce((n,r)=>n+r.answered,0)
 if(phase==='report'){
  const best=history.reduce<RunRecord|null>((a,b)=>!a||b.top>a.top?b:a,null)
  return <div className="eoc-report"><CompletionFlow key={finishedAt} timing={{startedAt,endedAt:finishedAt}} slug={pack.slug} name={name} hour={hour} completedAt={finishedAt} score={`Top floor ${bestAny}`}
   stats={[{label:'Best climb',value:best?`Floor ${best.top} (${best.topic}${best.ranked?', leaderboard':', practice'})`:'None'},{label:'Best leaderboard climb',value:history.some(r=>r.ranked)?`Floor ${bestRanked}`:'None'},{label:'Climbs played',value:history.length},{label:'Number correct',value:`${totalCorrect} of ${totalAnswered}`},{label:'Best streak',value:history.reduce((n,r)=>Math.max(n,r.bestStreak),0)},{label:'Stickers collected',value:`${owned.size}/${stickers.length}`}]}
   details={['Tower Climb: Bronze, Silver and Gold questions climb 1, 2 and 3 floors; 3 in a row doubles the climb and 5 in a row triples it.','Three misses end a climb. The score is the highest floor reached.',`Leaderboard badge: ${badge.color} ${badge.icon}`]}
   onReturn={()=>setPhase(history.length?'over':'lobby')}/></div>
 }

 const combo=comboFor(climb.streak+1),zone=zoneOf(climb.floor)
 return <main className={`eoc-app ${pack.rootClass??''} tc-app tc-phase-${phase}`} style={phase==='climb'||phase==='over'?{['--tc-sky1' as string]:zone.sky[0],['--tc-sky2' as string]:zone.sky[1]}:undefined}>
  <header className="eoc-header">
   <div><Link href={pack.backHref} className="eoc-back">{pack.backLabel}</Link><p className="eoc-eyebrow">{pack.eyebrow}</p><div className="eoc-title-row"><h1>{pack.title}</h1><Information open={infoOpen} onOpenChange={setInfoOpen}/></div></div>
   {phase!=='welcome'&&<div className="eoc-identity"><strong data-no-translate>{name}</strong><span>Class hour <b data-no-translate>{hour}</b></span>{!badgeBusy&&phase!=='badge'&&<BadgeMark badge={badge}/>}</div>}
  </header>

  {phase==='welcome'?<SkillWelcome catchphrase="How high can you climb?" subtitle="Pick a door. Answer. Climb." skill={pack.skill} visual={pack.visual}
    goal={<><p>Bronze <strong>+1</strong> · Silver <strong>+2</strong> · Gold <strong>+3</strong> floors</p><p>3 in a row <strong>×2</strong> · 5 in a row <strong>×3</strong></p><p>3 hearts. Climb as high as you can.</p></>}
    scoreNote="Score = the highest floor you reach. A miss costs a heart and slides you down 2 floors, but never below your last landing. Every 10 floors is a landing; every 30 floors gives back a heart.">
   <form onSubmit={e=>{e.preventDefault();enter()}}><SkillIdentityFields value={identity} onChange={(field,value)=>setIdentity(v=>({...v,[field]:value}))}/><button className="skill-welcome-start" type="submit">Start<span aria-hidden="true">→</span></button>
    {entryError&&<p role="alert" className="eoc-error">{entryError}</p>}<p className="eoc-muted">Your name stays on this device. The leaderboard shows only a random color and icon.</p></form>
  </SkillWelcome>

  :phase==='badge'?<section className="eoc-paper tc-card">{badgeBusy?<><h2>Choosing a badge nobody in your class has…</h2><p className="tc-big">One moment.</p></>:<><h2>{`Welcome, ${first.trim()}!`}</h2><p className="tc-big">Your climber is <BadgeMark badge={badge}/></p><p>The leaderboard shows only your badge, never your name.</p><button className="eoc-btn eoc-btn-go eoc-btn-big" type="button" onClick={()=>setPhase('lobby')}>Next</button></>}</section>

  :phase==='lobby'?<section className="eoc-paper tc-card tc-lobby">
   <h2>Choose your tower</h2>
   <div className="tc-topics" role="radiogroup" aria-label="Topic">{pack.topics.map(t=><button key={t.id} type="button" role="radio" aria-checked={t.id===topicId} className={`tc-topic ${t.id===topicId?'tc-topic-on':''}`} onClick={()=>setTopicId(t.id)}><b>{t.name}</b><span>{t.blurb}</span></button>)}</div>
   <ul className="tc-rules">
    <li>Before each question, pick a door: <b className="tc-t-bronze">Bronze</b> climbs 1 floor, <b className="tc-t-silver">Silver</b> 2, <b className="tc-t-gold">Gold</b> 3. Harder doors, bigger climbs.</li>
    <li>3 in a row doubles every climb. 5 in a row triples it.</li>
    <li>A miss costs a heart and slides you down {slideOnMiss} floors, never below your last landing. Every {landingEvery} floors is a landing with a new sticker. Every {restStopEvery} floors a rest stop gives back a heart.</li>
    <li>The air gets thin: Bronze doors close at floor {bronzeClosesAt}, Silver doors at floor {silverClosesAt}.</li>
    <li>Three misses and the climb is over. Your score is the highest floor you reach. Desmos, scratch paper and the keypad are on the right.</li>
   </ul>
   <div className="tc-start-row">
    {goOpen?<button className="eoc-btn eoc-btn-go eoc-btn-big" type="button" onClick={()=>start(true)}>Start a leaderboard climb</button>
     :askWord?<form className="tc-goword" onSubmit={e=>{e.preventDefault();if(checkGoWord(word,hour,pack.goWidget)){setGoOpen(true);start(true)}else setWrongWord(true)}}>
      <label>Go word<input autoComplete="off" autoCapitalize="characters" spellCheck={false} value={word} onChange={e=>{setWord(e.target.value);setWrongWord(false)}}/></label>
      <button className="eoc-btn eoc-btn-go" type="submit" disabled={!word.trim()}>Go!</button></form>
     :<button className="eoc-btn eoc-btn-go eoc-btn-big" type="button" onClick={()=>setAskWord(true)}>Leaderboard climb (go word)</button>}
    <button className="eoc-btn eoc-btn-big" type="button" onClick={()=>start(false)}>Practice climb</button>
    <button className="eoc-btn" type="button" onClick={()=>setBookOpen(true)}>{`Sticker book (${owned.size}/${stickers.length})`}</button>
    <a className="eoc-btn" href={pack.boardHref} target="_blank" rel="noreferrer">Leaderboard ↗</a>
   </div>
   {wrongWord&&<p className="eoc-error" role="alert">That is not the go word for your class hour yet. Check the spelling and your class hour.</p>}
   {history.length>0&&<p className="eoc-muted">{`Best climb today: floor ${bestAny}.`} <button type="button" className="eoc-btn eoc-btn-small" onClick={()=>{setFinishedAt(Date.now());setPhase('report')}}>Get completion record</button></p>}
  </section>

  :phase==='over'?<section className="eoc-paper tc-card tc-over">
   <h2>{climb.hearts<=0?'Out of hearts!':'Climb ended.'}</h2>
   <p className="tc-score" data-no-translate>{climb.top}</p><p className="tc-big">{`highest floor · ${zoneOf(climb.top).name}`}</p>
   <p>{`${climb.correct} of ${climb.answered} correct · best streak ${climb.bestStreak} · ${ranked?'leaderboard climb':'practice climb'}`}</p>
   {climb.top>0&&climb.top===bestAny&&history.length>1&&<p className="tc-newbest">New personal best today!</p>}
   {runStickers.length>0&&<div className="tc-run-stickers"><p>Stickers this climb</p><div>{runStickers.map(id=><StickerChip key={id} id={id}/>)}</div></div>}
   {boardNote&&<p className="eoc-muted">{boardNote}</p>}
   <p className="eoc-muted">{`Best climb today: ${bestAny}${history.some(r=>r.ranked)?` · best leaderboard climb: ${bestRanked}`:''}`}</p>
   <div className="tc-start-row">
    {goOpen?<button className="eoc-btn eoc-btn-go eoc-btn-big" type="button" onClick={()=>start(true)}>Climb again (leaderboard)</button>:null}
    <button className={`eoc-btn eoc-btn-big ${goOpen?'':'eoc-btn-go'}`} type="button" onClick={()=>setPhase('lobby')}>Change topic or play again</button>
    <button className="eoc-btn" type="button" onClick={()=>setBookOpen(true)}>Sticker book</button>
    <button className="eoc-btn" type="button" onClick={()=>{setFinishedAt(Date.now());setPhase('report')}}>Get completion record</button>
   </div>
  </section>

  :<>
   <div className="eoc-progress tc-hud">
    <div className="tc-hearts" aria-label={`${climb.hearts} of ${maxHearts} hearts`}>{Array.from({length:maxHearts},(_,i)=><Heart key={i} full={i<climb.hearts}/>)}</div>
    <div className="eoc-stat"><span>Floor</span><strong data-no-translate>{climb.floor}</strong></div>
    <div className="eoc-stat"><span>Best</span><strong data-no-translate>{climb.top}</strong></div>
    <div className={`eoc-stat tc-combo ${climb.streak>=2?'tc-combo-on':''}`}><span>Streak</span><strong data-no-translate>{climb.streak}{climb.streak>=3&&<small>{` ×${comboFor(climb.streak)}`}</small>}</strong></div>
    <span className="tc-zone-name" style={{color:zone.ink}}>{zone.emoji} {zone.name}</span>
    <span className={`tc-chip ${ranked?'tc-chip-ranked':''}`}>{ranked?'LEADERBOARD':'PRACTICE'}</span>
    <button type="button" className="eoc-btn eoc-btn-small" onClick={()=>setConfirmEnd(true)}>End climb</button>
   </div>
   {confirmEnd&&<div className="tc-confirm" role="alertdialog" aria-label="End this climb?"><p>{`End this climb now? Your score will be floor ${climb.top}.`}</p><button type="button" className="eoc-btn eoc-btn-go" onClick={endClimb}>Yes, end it</button><button type="button" className="eoc-btn" onClick={()=>setConfirmEnd(false)}>Keep climbing</button></div>}
   {banner&&<div key={banner.at} className="eoc-banner" role="status">{banner.text}</div>}
   <div className="eoc-workspace tc-workspace">
    <Tower climb={climb} badge={badge}/>
    <section className="eoc-paper eoc-problem tc-problem" aria-live="polite">
     {step==='door'?<div className="tc-doors-wrap">
      <h2>Pick a door</h2>
      <p className="tc-door-note">{climb.streak>=2?`Streak ${climb.streak}. ${combo>1?`Your next climb is ×${combo}!`:'One more for a ×2 combo!'}`:combo>1?`×${combo} combo!`:`Next landing: floor ${landingOf(climb.top)+landingEvery}.${climb.hearts<maxHearts?` A heart comes back at floor ${Math.ceil((climb.top+1)/restStopEvery)*restStopEvery}.`:''}`}</p>
      <div className="tc-doors">{tiers.map(t=><Door key={t} tier={t} open={doorOpen(t,climb.floor)} combo={combo} disabled={false} onPick={()=>pickDoor(t)}/>)}</div>
     </div>
     :q&&<>
      <div className="eoc-problem-head"><span className={`tc-tier tc-tier-${tier}`}>{tierNames[tier]}</span><span className="eoc-chip">{pack.concept(qn)}</span></div>
      <h2 id="tc-prompt">{q.prompt.split('\n').map((line,i)=><span key={i} className="eoc-line"><RichText text={line}/></span>)}</h2>
      {q.graph!=null&&<div className="eoc-figure"><Graph spec={q.graph as never}/></div>}
      {q.table&&<div className="eoc-table-wrap"><table className="eoc-table"><tbody>{q.table.rowLabels.map((label,r)=><tr key={label}><th scope="row">{label}</th>{q.table!.columns[r].map((v,c)=><td key={c} data-no-translate>{v}</td>)}</tr>)}</tbody></table></div>}
      <div className="eoc-answer-area">
       {q.typed?<label className="eoc-typed"><span><RichText text={`$${q.typed.label.replace(/=$/,'').trim()}$`}/> =</span>
         <input ref={answerRef} value={typed} disabled={checked} inputMode="none" onFocus={()=>setTab('keypad')} onSelect={e=>{caret.current={s:e.currentTarget.selectionStart??0,e:e.currentTarget.selectionEnd??0}}} autoComplete="off" spellCheck={false} maxLength={20} placeholder="Tap here, then use the keypad" aria-label="Your answer"
          className={checked?(right?'eoc-right':'eoc-wrong'):''} onChange={e=>setTyped(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')check()}}/>{q.typed.unit&&<span>{q.typed.unit}</span>}</label>
        :<div className={`eoc-choices ${q.choices.some(c=>c.graph)?'eoc-choices-graphs':''}`}>{q.choices.map((c,i)=><button key={`${q.id}-${i}`} type="button" disabled={checked} aria-pressed={selected===i}
          className={`eoc-choice ${checked?(i===q.answer?'eoc-right':i===selected?'eoc-wrong':'eoc-dim'):selected===i?'eoc-picked':''}`} onClick={()=>setSelected(i)}>
          <b className="eoc-letter" aria-hidden="true">{'ABCD'[i]}</b><span className="eoc-choice-body">{c.graph?<Graph spec={c.graph as never} small/>:<RichText text={c.text??''}/>}</span></button>)}</div>}
       {checked&&right&&<CorrectStamp key={stamp}/>}
      </div>
      {!checked&&<div className="eoc-actions"><button type="button" className="eoc-btn eoc-btn-go eoc-btn-big" disabled={q.typed?!typed.trim():selected<0} onClick={check}>Check answer</button>
       {q.desmosHints?.length&&!pack.desmosLocked?.(qn)?dhints<q.desmosHints.length&&<button type="button" className="eoc-btn eoc-btn-small eoc-btn-desmos" onClick={()=>{setDhints(dhints+1);setTab('desmos')}}>{dhints?'Next Desmos hint':'Desmos hint (free)'}</button>:null}</div>}
      {!checked&&dhints>0&&<section className="eoc-help" aria-label="Desmos hints">{(q.desmosHints??[]).slice(0,dhints).map((h,i)=><p key={i} className="eoc-desmos-hint"><b>{`Desmos hint ${i+1}.`}</b> <RichText text={h}/></p>)}</section>}
      {checked&&outcome&&<div className={`eoc-feedback ${right?'eoc-feedback-right':'eoc-feedback-miss'}`} role="status">
       {right?<><strong>{`Correct! +${outcome.gained} ${outcome.gained===1?'floor':'floors'}`}</strong>{outcome.combo>1&&<p>{`${tierNames[tier]} +${tierFloors[tier]} × ${outcome.combo} combo.`}</p>}{outcome.landings.length>0&&<p>{`You reached the landing at floor ${outcome.landings[outcome.landings.length-1]}.${outcome.heartBack?' One heart back!':''}`}</p>}</>
        :<><strong>{climb.over?'Out of hearts. The climb is over.':`Not this time. −1 heart${outcome.slid?`, down ${outcome.slid} ${outcome.slid===1?'floor':'floors'}`:' (the landing caught you)'}.`}</strong>
         <p>{q.typed?<>Correct answer: <b data-no-translate>{Number.isInteger(q.typed.value)?q.typed.value:`${q.typed.value.toFixed(4).replace(/0+$/,'')}…`}</b></>:<>Correct answer: <b>{`(${'ABCD'[q.answer]})`}</b></>}</p></>}
       {fresh.length>0&&<div className="tc-new-stickers"><span>New sticker!</span>{fresh.map(id=><StickerChip key={id} id={id} fresh/>)}</div>}
       <details className="eoc-solution" open={!right}><summary>Worked solution</summary>{q.solution.map((s,i)=><p key={i}><RichText text={s}/></p>)}</details>
      </div>}
      {checked&&<div className="eoc-next"><button type="button" className="eoc-btn eoc-btn-go eoc-btn-big" onClick={next}>{climb.over?'See my climb':'Next door →'}</button></div>}
     </>}
    </section>
    <Tools tab={tab} onTab={setTab} readOnly={false} revision={0} desmos={desmos} onDesmos={setDesmos} problemLatex={q?.desmos} desmosLocked={!!qn&&step!=='door'&&!!pack.desmosLocked?.(qn)}
     scratch={scratch} onScratch={setScratch} scratchKey={`${qn}-${version}`} typedLabel={q?.typed?.label} answerLocked={checked||!q}
     onAnswerKey={keyIn} onCheck={check} canCheck={!!typed.trim()&&!checked} rule={pack.rule(qn||1)}
     save={<div className="eoc-save tc-save"><h3>Your climb</h3><p className="eoc-save-name" data-no-translate>{name}</p>
      <dl><div><dt>Floor</dt><dd>{climb.floor}</dd></div><div><dt>Best</dt><dd>{climb.top}</dd></div><div><dt>Correct</dt><dd>{`${climb.correct}/${climb.answered}`}</dd></div></dl>
      <button type="button" className="eoc-btn" onClick={()=>setBookOpen(true)}>{`Sticker book (${owned.size}/${stickers.length})`}</button>
      <button type="button" className="eoc-btn" onClick={()=>setConfirmEnd(true)}>End climb</button>
      <p className="eoc-muted">Climbs are not saved if you leave the page. Get your completion record from the end-of-climb screen.</p></div>}/>
   </div>
  </>}
  {bookOpen&&<StickerBook owned={owned} onClose={()=>setBookOpen(false)}/>}
 </main>
}
