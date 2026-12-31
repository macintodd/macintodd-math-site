'use client'
import {type ComponentType,type ReactNode,useEffect,useRef,useState} from 'react'
import {checkDayWord} from '@/lib/act-day-word'
import {pbCopy as C,skillPassPercent,type Drill,type Seg} from '@/lib/act-playbook'
import {BlueStar,GoldStar} from '../act-review/ActMarks'
import BackArrow from './BackArrow'
import {HoopOnce} from './HoopRound'
import type {LessonProps} from './Training'

/** Shared "Playbook" lesson engine for Training Days 2–8 (Day 1 keeps its own tank lesson).
 *  A day lists its slides in order:
 *   scout   – "Tonight's Defense": the problem the student will beat, shown big on a jumbotron with a scouting report
 *   concept – a teaching slide: the numbered steps on the left, three buttons that drive the day's animated scene
 *   custom  – a teaching slide the day draws itself (same three-button "seen" record and Next rule as concept)
 *   spot    – 3 in a row on quick drills (a highlight hint does not count toward the run)
 *   hoop    – 1-minute basketball round
 *   beat    – "Beat the Defense": the scouted problem one part at a time, then a rematch, with a You vs Defense scoreboard
 *   skill   – teacher word, 10 questions, 70% to pass (new set otherwise)
 *   final   – basketball round if passed, then the ACT practice screen
 *  Lesson state is saved with the rest of the practice on the device. Nothing is uploaded. */
export type SceneProps={active:number|null;seen:number[];stamp:number;show:(s:string)=>string}
/** Top = something kept above the slide (Day 2: the word problem). Lines = typed bullets instead of the step's AKA text
 *  and the subtitle; the buttons wait until they are read. tone = a color class for a button and its pop-up. */
export type ConceptSlide={kind:'concept';title:string;help:string;step?:number;buttons:{label:string;pop?:string;tone?:string}[];/** Buttons whose drawing moves: a Replay button under the drawing plays it again. */replay?:number[];Scene:ComponentType<SceneProps>;wide?:boolean;Top?:ComponentType<{active:number|null}>;Lines?:ComponentType<{read:boolean;onDone:()=>void}>}
export type CustomProps={seen:number[];onSeen:(i:number)=>void;show:(s:string)=>string;head:ReactNode;back:()=>void;next:()=>void}
export type Slide={kind:'scout'}|ConceptSlide|{kind:'custom';Slide:ComponentType<CustomProps>}|{kind:'spot'}|{kind:'hoop'}|{kind:'beat'}|{kind:'skill'}|{kind:'final'}
export type PlaybookConfig={
 day:number;title:string;defense:string
 steps:{n:number;title:string;aka:string}[]
 scout:{setup:Seg[];question:string;wants:string;trap:string;Visual?:ComponentType<{show:(s:string)=>string}>}
 slides:Slide[]
 spotTitle:string;spotHelp:string;spot:(n:number,seed:number)=>Drill
 beatParts:number;beat:(game:number,part:number,seed:number)=>Drill
 skillSet:(seed:number)=>Drill[];codeWidget:number
}
type PBState={/** Seconds of basketball left: [after Spot it, after Skill Practice]. One minute each, never refilled (teacher, Dec 30). Missing in older saves. */hoop?:[number,number];slide:number;seen:Record<string,number[]>
 spot:{seed:number;n:number;streak:number;pick:number;checked:boolean;hint:boolean;done:boolean}
 beat:{game:number;part:number;pick:number;checked:boolean;missed:boolean;you:number;def:number;over:boolean}
 code:boolean;skill:{seed:number;i:number;pick:number;checked:boolean;right:number;sets:number;best:number;passed:boolean}}

export const reduced=()=>typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
/** 0 → 1 over `ms` after each new stamp (instant with reduced motion). For scene animations. */
export function useProgress(stamp:number,ms:number){
 const [p,setP]=useState(1)
 useEffect(()=>{if(!stamp)return;if(reduced()){queueMicrotask(()=>setP(1));return}const t0=performance.now();let f=0;const loop=()=>{const v=Math.min(1,(performance.now()-t0)/ms);setP(v);if(v<1)f=requestAnimationFrame(loop)};f=requestAnimationFrame(loop);return()=>cancelAnimationFrame(f)},[stamp,ms])
 return p
}
export function Typed({text,speed=24}:{text:string;speed?:number}){
 const [n,setN]=useState(0)
 useEffect(()=>{if(reduced()){queueMicrotask(()=>setN(text.length));return}let i=0;queueMicrotask(()=>setN(0));const id=window.setInterval(()=>{i+=1;setN(i);if(i>=text.length)window.clearInterval(id)},speed);return()=>window.clearInterval(id)},[text,speed])
 return <span className="actl-typed" aria-label={text}><span aria-hidden="true">{text.slice(0,n)}</span>{n<text.length&&<span className="actl-caret" aria-hidden="true"/>}</span>
}
function Steps({steps,upto,show,aka=true}:{steps:PlaybookConfig['steps'];upto:number;show:(s:string)=>string;aka?:boolean}){
 return <ol className="actl-steps">{steps.slice(0,upto+1).map((st,i)=>{const current=i===upto
  return <li key={st.n} className={current?'actl-current':'actl-faded'}><span className="actl-num">{st.n}</span><div><strong>{current?<Typed key={show(st.title)} text={show(st.title)}/>:show(st.title)}</strong>{current&&aka&&<p className="actl-aka">{show(st.aka)}</p>}</div></li>})}</ol>
}
function Problem({segs,mark,show,tag}:{segs:Seg[];mark:boolean;show:(s:string)=>string;tag?:string}){
 return <p className="actl-problem">{segs.map((g,i)=><span key={i} className={mark&&g.tag&&(!tag||g.tag===tag)?`actl-mark pb-mark-${g.tag}`:undefined}>{show(g.t)}</span>)}</p>
}
export function Scoreboard({you,def,show,label}:{you:number;def:number;show:(s:string)=>string;label?:string}){
 return <div className="pb-board" role="img" aria-label={`${show(C.you)} ${you}, ${show(C.defense)} ${def}`}>{label&&<span className="pb-board-label">{label}</span>}<span className="pb-team"><b>{show(C.you)}</b><span className="pb-led" key={'y'+you}>{String(you).padStart(2,'0')}</span></span><span className="pb-team pb-def"><b>{show(C.defense)}</b><span className="pb-led" key={'d'+def}>{String(def).padStart(2,'0')}</span></span></div>
}
function Choices({q,pick,checked,onPick,show}:{q:Drill;pick:number;checked:boolean;onPick:(i:number)=>void;show:(s:string)=>string}){
 return <div className="actl-choices" role="radiogroup" aria-label={show(q.ask)}>{q.choices.map((c,i)=><button key={q.id+i} type="button" role="radio" aria-checked={pick===i} disabled={checked} className={`actl-choice ${checked?(i===q.answer?'actl-right':i===pick?'actl-wrong':''):''}`} onClick={()=>onPick(i)}><b>{'ABCD'[i]}</b>{show(c)}</button>)}</div>
}

export function makePlaybook(cfg:PlaybookConfig){
 const freshLesson=(seed:number):PBState=>({hoop:[60,60],slide:0,seen:{},spot:{seed,n:0,streak:0,pick:-1,checked:false,hint:false,done:false},beat:{game:0,part:0,pick:-1,checked:false,missed:false,you:0,def:0,over:false},code:false,skill:{seed:seed+11,i:0,pick:-1,checked:false,right:0,sets:0,best:-1,passed:false}})
 function lessonDetails(v:unknown):string[]{const l=v as PBState|undefined;if(!l?.skill)return[];return [`Lesson slide reached: ${l.slide+1} of ${cfg.slides.length}`,l.beat?.over?`Beat the Defense: ${l.beat.you}–${l.beat.def}`:'Beat the Defense not finished',l.skill.best>=0?`Skill Practice best: ${l.skill.best}/10 (${l.skill.passed?'passed':'not passed yet'}) · sets tried: ${l.skill.sets}`:'Skill Practice not started']}

 function Lesson({value,onChange,name,hour,show,onFinish}:LessonProps){
  const l=value as PBState,set=(patch:Partial<PBState>)=>onChange({...l,...patch})
  const [active,setActive]=useState<{i:number;at:number}|null>(null),[readAt,setReadAt]=useState(-1),[code,setCode]=useState(''),[codeBad,setCodeBad]=useState(false)
  const top=useRef<HTMLDivElement>(null)
  useEffect(()=>{top.current?.scrollIntoView({block:'nearest'})},[l.slide])
  const slide=cfg.slides[l.slide]??cfg.slides[0],go=(n:number)=>{setActive(null);set({slide:Math.max(0,Math.min(cfg.slides.length-1,n))})},next=()=>go(l.slide+1)
  // Work saved before the limit: a student already past the first round has used it.
  const hoop:[number,number]=l.hoop??[l.slide>cfg.slides.findIndex(s=>s.kind==='hoop')?0:60,60]
  // No Back button on the slide after basketball, so a student cannot return to it.
  const back=l.slide>0&&cfg.slides[l.slide-1].kind!=='hoop'&&<BackArrow label={show(C.back)} onClick={()=>go(l.slide-1)}/>
  const nav=(ok:boolean)=><div className="act-actions actl-nav"><button type="button" className="act-btn act-btn-go act-btn-big" disabled={!ok} onClick={next}>{show(C.next)}</button>{!ok&&<span className="act-note">{show(C.tryAll)}</span>}</div>
  const head=<header className="actl-head"><h2>{show(cfg.title)}</h2><p>{show(cfg.defense)}</p></header>
  const wrap=(body:ReactNode)=><div className="actl" ref={top}>{body}</div>

  if(slide.kind==='scout'){const V=cfg.scout.Visual
   return wrap(<section className="pb-jumbo" aria-labelledby="pb-defense">
    <div className="pb-jumbo-top"><span className="pb-led-label" id="pb-defense">{show(C.defenseLed)} · {show(`TRAINING DAY ${cfg.day}`)}</span><Scoreboard you={0} def={0} show={show}/></div>
    <div className={`pb-jumbo-body ${V?'':'pb-jumbo-solo'}`}><div className="pb-jumbo-text">
     <p className="pb-setup"><Typed text={cfg.scout.setup.map(g=>show(g.t)).join('')} speed={18}/></p>
     <p className="pb-question">{show(cfg.scout.question)}</p></div>
     {V&&<div className="pb-jumbo-visual"><V show={show}/></div>}</div>
    <div className="pb-report"><h3>{show(C.scoutTitle)}</h3><dl><div><dt>{show(C.wants)}</dt><dd>{show(cfg.scout.wants)}</dd></div><div><dt>{show(C.trap)}</dt><dd>{show(cfg.scout.trap)}</dd></div></dl><p className="act-muted">{show(C.scoutNote)}</p></div>
    <div className="act-actions"><button type="button" className="act-btn act-btn-go act-btn-big" onClick={next}>🏀 {show(C.learn)}</button></div>
   </section>)}

  if(slide.kind==='concept'){const key=String(l.slide),seen=l.seen[key]??[],S=slide.Scene,Top=slide.Top,Lines=slide.Lines,read=!Lines||readAt===l.slide||seen.length>0,tone=active!==null?slide.buttons[active.i]?.tone:undefined,pop=active!==null?slide.buttons[active.i]?.pop:undefined
   const press=(i:number)=>{setActive(old=>({i,at:(old?.at??0)+1}));if(!seen.includes(i))set({seen:{...l.seen,[key]:[...seen,i]}})}
   return wrap(<>{head}{Top&&<Top active={active?.i??null}/>}<div className={`actl-grid ${slide.wide?'actl-grid-wide':''}`}><section className="act-paper actl-left">{back}
     {slide.step!==undefined?<Steps steps={cfg.steps} upto={slide.step} show={show} aka={!Lines}/>:<h3 className="pb-concept-title">{show(slide.title)}</h3>}
     {Lines&&<Lines key={'lines'+key} read={read} onDone={()=>setReadAt(l.slide)}/>}
     {slide.step!==undefined&&!Lines&&<h3 className="pb-concept-sub">{show(slide.title)}</h3>}{read&&<><p className={Lines?'pbu-help':'pb-concept-help'}>{show(slide.help)}</p>
     <div className="actl-buttons">{slide.buttons.map((b,i)=><button key={i} type="button" className={`act-btn ${active?.i===i?(b.tone?`pb-tone ${b.tone}`:'act-btn-court'):''}`} aria-pressed={seen.includes(i)} onClick={()=>press(i)}>{show(b.label)}</button>)}</div></>}
     {pop&&<p className={`actl-unit pb-pop ${tone?`pb-tone ${tone}`:''}`} key={active?.at} role="status">{show(pop)}</p>}{read&&nav(seen.length>=slide.buttons.length)}</section>
    <aside className="actl-right"><S active={active?.i??null} seen={seen} stamp={active?.at??0} show={show}/>{active!==null&&slide.replay?.includes(active.i)&&<div className="pb-replay"><button type="button" className="act-btn" onClick={()=>press(active.i)}><span aria-hidden="true">↻</span> {show(C.replay)}</button></div>}</aside></div></>)}

  if(slide.kind==='custom'){const key=String(l.slide),seen=l.seen[key]??[],S=slide.Slide
   return wrap(<S key={key} seen={seen} onSeen={i=>{if(!seen.includes(i))set({seen:{...l.seen,[key]:[...seen,i]}})}} show={show} head={head} back={()=>go(l.slide-1)} next={next}/>)}

  if(slide.kind==='spot'){const sp=l.spot,q=cfg.spot(sp.n,sp.seed*13+sp.n),right=sp.checked&&sp.pick===q.answer
   const check=()=>{const ok=sp.pick===q.answer,streak=ok?(sp.hint?sp.streak:sp.streak+1):0;set({spot:{...sp,checked:true,streak,done:sp.done||streak>=3}})}
   return wrap(<><header className="actl-head"><h2>{show(cfg.spotTitle)}</h2><p>{show(cfg.spotHelp)}</p><span className="act-run" aria-label={`${Math.min(3,sp.streak)} / 3`}>{sp.done?<GoldStar n={1} pop/>:[0,1,2].map(i=><BlueStar key={i} on={i<sp.streak}/>)}</span></header>
    <section className="act-paper actl-card">{back}<Problem segs={q.segs} mark={sp.hint||sp.checked} tag={q.tag} show={show}/><h3 className="actl-ask">{show(q.ask)}</h3>
     <Choices q={q} pick={sp.pick} checked={sp.checked} onPick={i=>set({spot:{...sp,pick:i}})} show={show}/>
     {!sp.checked?<div className="act-actions"><button type="button" className="act-btn act-btn-court" disabled={sp.pick<0} onClick={check}>{show(C.check)}</button>{!sp.hint&&q.tag&&<button type="button" className="act-btn" onClick={()=>set({spot:{...sp,hint:true}})}>{show(C.hint)}</button>}{sp.hint&&<span className="act-note">{show(C.hintNote)}</span>}</div>
      :<div className={`act-feedback ${right?'act-feedback-right':'act-feedback-miss'}`} role="status"><strong>{show(right?C.right:C.wrong)}</strong><p>{show(q.why)}</p>{right&&sp.hint&&<p className="act-note">{show(C.hintNote)}</p>}
       <div className="act-actions">{sp.done?<button type="button" className="act-btn act-btn-go act-btn-big" onClick={next}>🏀 {show(C.ball)}</button>:<button type="button" className="act-btn act-btn-go" onClick={()=>set({spot:{...sp,n:sp.n+1,pick:-1,checked:false,hint:false}})}>{show(C.nextQ)}</button>}</div></div>}
    </section></>)}

  if(slide.kind==='hoop')return wrap(<HoopOnce key="first" left={hoop[0]} onLeft={n=>set({hoop:[n,hoop[1]]})} onDone={next} used={C.ballUsed} next={C.next} title={C.ball} help={C.ballHelp} show={show}/>)

  if(slide.kind==='beat'){const g=l.beat
   if(g.over)return wrap(<section className={`pb-final ${g.you>g.def?'pb-final-win':''}`} role="status">{back}<span className="pb-led-label">{show(C.final)}</span><Scoreboard you={g.you} def={g.def} show={show}/><p>{show(g.you>g.def?C.beaten:C.close)}</p><div className="act-actions"><button type="button" className="act-btn act-btn-go act-btn-big" onClick={next}>{show(C.toSkill)}</button></div></section>)
   const q=cfg.beat(g.game,g.part,l.spot.seed),right=g.checked&&g.pick===q.answer,lastPart=g.part===cfg.beatParts-1
   const done=[...Array(g.part)].map((_,k)=>{const pq=cfg.beat(g.game,k,l.spot.seed);return {ask:pq.ask,ans:pq.choices[pq.answer]}})
   const check=()=>{const ok=g.pick===q.answer;set({beat:{...g,checked:true,you:g.you+(ok&&!g.missed?2:0),def:g.def+(ok?0:2),missed:g.missed||!ok}})}
   const advance=()=>set({beat:lastPart?(g.game===0?{...g,game:1,part:0,pick:-1,checked:false,missed:false}:{...g,over:true}):{...g,part:g.part+1,pick:-1,checked:false,missed:false}})
   return wrap(<><header className="actl-head pb-beat-head"><h2>{show(C.beatTitle)}</h2><p>{show(C.beatHelp)}</p><Scoreboard you={g.you} def={g.def} show={show} label={show(g.game===0?C.game1:C.game2)}/></header>
    <section className={`act-paper actl-card pb-beat ${g.game===0?'pb-beat-boss':''}`}>{back}<Problem segs={q.segs} mark={g.checked||g.missed} show={show}/>
     {done.length>0&&<ol className="actl-done">{done.map((d,k)=><li key={k}><span>{show(d.ask)}</span> <b>{show(d.ans)}</b></li>)}</ol>}
     <h3 className="actl-ask"><span className="actl-num">{g.part+1}</span> {show(q.ask)}</h3>
     <Choices q={q} pick={g.pick} checked={g.checked} onPick={i=>set({beat:{...g,pick:i}})} show={show}/>
     {!g.checked?<div className="act-actions"><button type="button" className="act-btn act-btn-court" disabled={g.pick<0} onClick={check}>{show(C.check)}</button></div>
      :<div className={`act-feedback ${right?'act-feedback-right':'act-feedback-miss'}`} role="status"><strong>{show(right?C.right:C.wrong)}</strong><p>{show(q.why)}</p><div className="act-actions">
       {right?<button type="button" className="act-btn act-btn-go" onClick={advance}>{show(C.next)}</button>:<button type="button" className="act-btn act-btn-go" onClick={()=>set({beat:{...g,pick:-1,checked:false}})}>{show(C.tryAgain)}</button>}</div></div>}
    </section></>)}

  if(slide.kind==='skill'){const k=l.skill
   if(!l.code)return wrap(<><section className="act-paper actl-card actl-code">{back}<h2>{show(C.skill)}</h2><p>{show(C.skillRule)}</p><p>{show(C.codeHelp)}</p>
    <form onSubmit={e=>{e.preventDefault();if(checkDayWord(code,hour,cfg.codeWidget)){setCodeBad(false);set({code:true,skill:{...k,sets:Math.max(1,k.sets)}})}else setCodeBad(true)}}><label>{show(C.codeLabel)}<input value={code} onChange={e=>setCode(e.target.value)} autoCapitalize="characters" autoComplete="off" spellCheck={false} data-no-translate/></label><button type="submit" className="act-btn act-btn-go">{show(C.codeGo)}</button></form>
    {codeBad&&<p className="act-notice" role="alert">{show(C.codeBad)}</p>}</section></>)
   const qs=cfg.skillSet(k.seed)
   if(k.i>=qs.length){const pct=k.right*10,pass=pct>=skillPassPercent
    return wrap(<section className={`act-paper actl-card actl-result ${pass?'actl-pass':''}`}><h2>{show(C.skill)}</h2><Scoreboard you={k.right} def={qs.length-k.right} show={show}/><p className="actl-score"><b data-no-translate>{k.right}/10</b> · <span data-no-translate>{pct}%</span></p><p>{show(pass?C.passed:C.notPassed)}</p>
     <div className="act-actions">{pass?<button type="button" className="act-btn act-btn-go act-btn-big" onClick={next}>🏀 {show(C.ball)}</button>:<button type="button" className="act-btn act-btn-go act-btn-big" onClick={()=>set({skill:{...k,seed:k.seed+101,i:0,pick:-1,checked:false,right:0,sets:k.sets+1}})}>{show(C.repeat)}</button>}</div></section>)}
   const q=qs[k.i],right=k.checked&&k.pick===q.answer,wrongSoFar=k.i+Number(k.checked)-k.right
   return wrap(<><header className="actl-head"><h2>{show(C.skill)} · <span data-no-translate>{k.i+1}/10</span></h2><p>{show(C.skillRule)}</p><Scoreboard you={k.right} def={wrongSoFar} show={show}/></header>
    <section className="act-paper actl-card"><Problem segs={q.segs} mark={k.checked} show={show}/><h3 className="actl-ask">{show(q.ask)}</h3>
     <Choices q={q} pick={k.pick} checked={k.checked} onPick={i=>set({skill:{...k,pick:i}})} show={show}/>
     {!k.checked?<div className="act-actions"><button type="button" className="act-btn act-btn-court" disabled={k.pick<0} onClick={()=>{const ok=k.pick===q.answer,r=k.right+Number(ok),last=k.i===qs.length-1,pass=r*10>=skillPassPercent;set({skill:{...k,checked:true,right:r,...(last?{best:Math.max(k.best,r),passed:k.passed||pass}:{})}})}}>{show(C.check)}</button></div>
      :<div className={`act-feedback ${right?'act-feedback-right':'act-feedback-miss'}`} role="status"><strong>{show(right?C.right:C.wrong)}</strong><p>{show(q.why)}</p><div className="act-actions"><button type="button" className="act-btn act-btn-go" onClick={()=>set({skill:{...k,i:k.i+1,pick:-1,checked:false}})}>{show(C.next)}</button></div></div>}
    </section></>)}

  return wrap(<>{l.skill.passed?<HoopOnce key="last" left={hoop[1]} onLeft={n=>set({hoop:[hoop[0],n]})} onDone={onFinish} used={C.ballUsed} next={C.toAct} title={C.ball} help={C.ballHelp} show={show}/>:<section className="act-paper actl-card"><button type="button" className="act-btn act-btn-go act-btn-big" onClick={onFinish}>{show(C.toAct)}</button></section>}<p className="act-muted" data-no-translate>{name}</p></>)
 }
 return {Lesson,freshLesson,lessonDetails}
}
