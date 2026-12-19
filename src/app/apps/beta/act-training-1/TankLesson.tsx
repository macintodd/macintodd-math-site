'use client'
import {useEffect,useId,useState,type ReactNode} from 'react'
import {fillRates,startAmounts,tankExamples,volumeAt,quickQuestion,practiceLength,practicePass} from '@/lib/act-training-tank'
import CourtRound from './CourtRound'

export type LessonProgress={slide:number;starts:number[];rates:number[];examples:number[];warm:number;round:number;results:boolean[];streak:number;earned:boolean;courtEnded:boolean;courtStarted?:boolean;code:string}
export const freshLesson=():LessonProgress=>({slide:1,starts:[],rates:[],examples:[],warm:0,round:0,results:[],streak:0,earned:false,courtEnded:false,code:''})
const colors=['#116d9b','#a14019','#713ba1']
const y=(v:number)=>230-v*1.9
const gx=(t:number,max:number)=>251+t*228/max

function TankGraph({volume,flow,maxTime,lines,targets=false,showGraph=false}:{volume:number;flow:number;maxTime:number;lines:{start:number;rate:number;time:number;color:string}[];targets?:boolean;showGraph?:boolean}){
 const id=useId()
 return <svg className="day1-tank" viewBox={showGraph?'0 0 514 295':'0 0 206 295'} role="img" aria-label={`Tank contains ${Math.round(volume)} gallons.${showGraph?' Graph of volume in gallons versus time in minutes.':''}`}>
  <defs><linearGradient id={id} x2="0" y2="1"><stop stopColor="#ff9b68"/><stop offset="1" stopColor="#db5037"/></linearGradient><clipPath id={id+'clip'}><rect x="35" y="40" width="117" height="190" rx="11"/></clipPath></defs>
  <path d="M15 62V19H89V62 M114 230V254H178V272" fill="none" stroke="#61798e" strokeWidth="13" strokeLinejoin="round"/>
  <rect x="35" y="40" width="117" height="190" rx="11" fill="#eaf5fa" stroke="#244661" strokeWidth="3"/>
  <g clipPath={`url(#${id+'clip'})`}><rect x="35" y={y(volume)} width="117" height={230-y(volume)} fill={`url(#${id})`}/>{flow>0&&<path className="day1-stream" d={`M89 40V${Math.max(54,y(volume))}`} stroke="#ef6942" strokeWidth="10"/>}</g>
  {flow<0&&<path className="day1-stream" d="M114 232V254H178V281" fill="none" stroke="#ef6942" strokeWidth="8"/>}
  {[[51,19,flow>0],[147,254,flow<0]].map(([x,pos,on])=><g key={String(x)} transform={`translate(${x} ${pos})`}><circle r="10" fill={on?'#197345':'#895019'} stroke="white" strokeWidth="2"/><path d="M-5 0H5 M0 -5V5" stroke="white" strokeWidth="2"/></g>)}
  {[0,25,50,75,100].map(v=><g key={v}><path d={`M152 ${y(v)}h7`} stroke="#244661"/><text x="163" y={y(v)+5} fontSize="15">{v}</text></g>)}
  <rect x="48" y="105" width="91" height="53" rx="8" fill="#fff" opacity=".94"/><text x="93" y="128" textAnchor="middle" fontSize="23" fontWeight="800">{Math.round(volume)}</text><text x="93" y="148" textAnchor="middle" fontSize="13">gal</text>
  <text x="20" y="279" fontSize="14" fontWeight="700">{flow>0?'INLET OPEN':flow<0?'DRAIN OPEN':'VALVES CLOSED'}</text>
  {showGraph&&<g>
   <text x="250" y="19" fontSize="14" fontWeight="700">Volume (gal)</text>
   {[0,25,50,75,100].map(v=><g key={v}><line x1="251" x2="479" y1={y(v)} y2={y(v)} stroke={targets&&v>=50?'#7a625d':'#cdd8df'} strokeDasharray={targets&&v>=50?'5 4':undefined}/><text x="245" y={y(v)+5} textAnchor="end" fontSize="14">{v}</text></g>)}
   <path d="M251 38V230H485" fill="none" stroke="#244661" strokeWidth="2"/>
   {Array.from({length:Math.floor(maxTime)+1},(_,i)=> i% (maxTime>10?2:1)===0&&<text key={i} x={gx(i,maxTime)} y="249" textAnchor="middle" fontSize="13">{i}</text>)}
   <text x="365" y="275" textAnchor="middle" fontSize="14" fontWeight="700">Time (min)</text>
   {lines.map(({start,rate,time,color})=><g key={rate}><line x1="251" y1={y(start)} x2={gx(time,maxTime)} y2={y(volumeAt(start,rate,time))} stroke={color} strokeWidth="3"/>
    {Array.from({length:Math.floor(time+0.0001)+1},(_,i)=><circle key={i} cx={gx(i,maxTime)} cy={y(volumeAt(start,rate,i))} r="3.4" fill={color}/>)}
    {targets&&[50,75,100].map(target=>{
     const at=(target-start)/rate
     return at>=0&&at<=time?<g key={target}><line x1={gx(at,maxTime)} x2={gx(at,maxTime)} y1={y(target)} y2="230" stroke={color} strokeDasharray="3 4"/><circle cx={gx(at,maxTime)} cy={y(target)} r="5" fill="white" stroke={color} strokeWidth="2"/></g>:null
    })}
   </g>)}
  </g>}
 </svg>
}

export default function TankLesson({progress:p,setProgress,show,seed,unlockCode,toPractice,teacher=false,scores=[],onCourt,roomForm}:{progress:LessonProgress;setProgress:(p:LessonProgress)=>void;show:(s:string)=>ReactNode;seed:number;unlockCode?:(word:string)=>Promise<boolean>;toPractice:()=>void;teacher?:boolean;scores?:{alias:string;score:number}[];onCourt?:(active:boolean,score:number)=>void;roomForm?:ReactNode}){
 const [start,setStart]=useState(0),[run,setRun]=useState<{start:number;rate:number;end:number;key:number}|null>(null),[time,setTime]=useState(0)
 const [selected,setSelected]=useState(-1),[checked,setChecked]=useState(false),[help,setHelp]=useState(false),[entry,setEntry]=useState(''),[error,setError]=useState('')
 const [demo,setDemo]=useState(false)
 const patch=(next:Partial<LessonProgress>)=>setProgress({...p,...next})
 const slide=(n:number)=>{setRun(null);setTime(0);setSelected(-1);setChecked(false);setHelp(false);setError('');patch({slide:n})}
 const total=run?Math.abs((run.end-run.start)/run.rate):0
 const running=!!run&&time<total
 useEffect(()=>{
  if(!run)return
  const begin=performance.now(),delay=p.slide===7?750:0
  let frame=0
  const tick=(now:number)=>{const t=Math.min(total,Math.max(0,now-begin-delay)/550);setTime(t);if(t<total)frame=requestAnimationFrame(tick)}
  frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)
 },[run,total,p.slide])
 const play=(initial:number,rate:number,end:number)=>{setTime(0);setRun({start:initial,rate,end,key:Date.now()})}
 const button=(label:string,action:()=>void,disabled=false,pressed?:boolean)=><button type="button" className="act-btn" onClick={action} disabled={disabled} aria-pressed={pressed}>{show(label)}</button>
 const next=(label:string,n:number,disabled=false)=><button type="button" className="act-btn act-btn-go" disabled={disabled} onClick={()=>slide(n)}>{show(label)}</button>
 const quick=p.slide===5, warm=p.slide===3
 const index=quick?p.results.length-(checked?1:0):p.warm
 const question=quickQuestion(seed,Math.max(0,index)+(warm?1:0),quick?p.round:0)
 const passed=p.results.length===practiceLength&&p.results.filter(Boolean).length>=practicePass
 const right=selected===question.answerIndex
 function check(){
  if(checked||selected<0)return
  setChecked(true)
  if(quick){const results=[...p.results,right],streak=right?p.streak+1:0;patch({results,streak,earned:p.earned||streak>=3})}
 }
 function advance(){
  setChecked(false);setSelected(-1);setHelp(false)
  if(warm){if(p.warm===0)patch({warm:1});else slide(4)}
 }
 async function unlock(){
  const word=entry.trim().toUpperCase()
  if(teacher&&word==='DEMO'){patch({slide:5,code:word});return}
  if(!unlockCode){setError('Join your teacher’s class room to use the practice code.');return}
  try{
   if(await unlockCode(word)){patch({slide:5,code:word});setError('');return}
   setError('Check the code on the teacher screen.')
  }catch{setError('This code is not open yet. Check the teacher screen and try again.')}
 }
 const lines=p.slide===2?p.rates.map(rate=>({start:0,rate,time:run?.rate===rate?time:100/rate,color:colors[fillRates.indexOf(rate as typeof fillRates[number])]})):run?[{start:run.start,rate:run.rate,time,color:run.rate<0?colors[1]:colors[0]}]:[]
 const storyIndex=question.story.indexOf(question.highlight)
 const story=help&&storyIndex>=0?<>{show(question.story.slice(0,storyIndex))}<mark>{show(question.highlight)}</mark>{show(question.story.slice(storyIndex+question.highlight.length))}</>:show(question.story)
 return <section className="day1-lesson" aria-label="The Problem: Defense">
  <div className="day1-kicker">{show('The Problem (Defense)')} <span>{show('Trying to keep you from scoring')}</span><small>{show('Slide')} {p.slide}</small></div>
  {teacher&&<nav className="day1-buttons" aria-label="Demo slides">{[1,2,3,4,5,6,7].map(n=><button className="act-btn" key={n} type="button" aria-current={p.slide===n?'step':undefined} onClick={()=>{setDemo(n===6);slide(n)}}>{n}</button>)}</nav>}
  {(p.slide===1||p.slide===2||p.slide===7)&&<div className="day1-grid">
   <article className="act-paper day1-copy">
    {p.slide===1&&<><h2>{show('1. What are we measuring?')}</h2><p className="day1-focus">{show('Drink in the tank, in gallons.')}</p><h3>{show('2. Find the starting amount.')}</h3><p>{show('Also called the initial amount, base fee, flat fee or base price. It is the y-intercept when the input starts at zero.')}</p><div className="day1-buttons">{startAmounts.map(n=><span key={n}>{button(n?`${n} gallons`:'Empty tank',()=>{setStart(n);patch({starts:[...new Set([...p.starts,n])]})},false,p.starts.length>0&&start===n)}</span>)}</div>{p.starts.includes(0)&&start===0&&<p className="day1-note">{show('Empty means 0 gallons at minute 0. Other clues: starts at zero, starts at ground level, no starting fee.')}</p>}{next('Next: watch the rate',2,!teacher&&p.starts.length<3)}</>}
    {p.slide===2&&<><p className="day1-recap">{show('1. Name the amount and its units.  2. Find the starting amount.')}</p><h2 className="day1-type">{show('3. How fast does it change?')}</h2><p>{show('Rate of change is the slope. Look for “per”: gallons per minute, dollars per item, dollars per hour or feet per second.')}</p><p className="day1-focus">{show('Start at 0 gallons. Try each fill rate.')}</p><div className="day1-buttons">{fillRates.map((rate,i)=><span key={rate} style={{borderBottom:`4px solid ${colors[i]}`}}>{button(`Fill at ${rate} gal/min`,()=>{patch({rates:[...new Set([...p.rates,rate])]});play(0,rate,100)},running,run?.rate===rate)}</span>)}</div><p>{show('Each dot marks one whole minute. Which line rises fastest?')}</p>{next('Try two together',3,!teacher&&(p.rates.length<3||running))}</>}
    {p.slide===7&&<><p className="day1-recap">{show('1. Name the quantity and its units.  2. Find the start.  3. Find the rate.')}</p><h2>{show('4. Build the equation.')}</h2><p className="day1-focus">{show('Amount now = starting amount + (rate × time)')}</p><p>{show('Use a negative rate when the tank drains. Here, t is the number of minutes.')}</p><div className="day1-buttons">{tankExamples.map((ex,i)=><span key={i}>{button(`Example ${i+1}`,()=>{patch({examples:[...new Set([...p.examples,i])]});play(ex.start,ex.rate,ex.end)},false,run?.start===ex.start)}</span>)}</div>{run&&<div className="day1-example" key={run.key}><p>{show(`Start at ${run.start} gallons. ${run.rate>0?'Fill':'Drain'} at ${Math.abs(run.rate)} gal/min.`)}</p><strong><span>V(t) = </span><span>{run.start}</span><span> {run.rate<0?'−':'+'} {Math.abs(run.rate)}t</span></strong><p>{show('Use the dotted lines to read when the tank reaches 50, 75 or 100 gallons.')}</p><ul>{[50,75,100].map(target=>{
      const at=(target-run.start)/run.rate
      return at>=0&&at<=time?<li key={target}>{target} gal · {Number(at.toFixed(2))} min</li>:null
     })}</ul></div>}<button type="button" className="act-btn act-btn-go" onClick={toPractice}>{show('Continue to ACT practice')}</button></>}
   </article>
   <aside className="act-paper day1-visual"><TankGraph volume={run?volumeAt(run.start,run.rate,time):p.slide===1?start:0} flow={running?run.rate:0} maxTime={p.slide===7?Math.max(10,Math.ceil(total)):10} showGraph={p.slide!==1} targets={p.slide===7} lines={lines}/></aside>
  </div>}
  {(warm||quick)&&<article className="act-paper day1-questions">
   <p className="day1-recap">{show('What are we measuring? Where does it start? How fast does it change?')}</p>
   <h2>{show(warm?'Try two together':'Quick Practice')}</h2><p>{warm?`${p.warm+1} / 2`:`${Math.min(10,Math.max(0,index)+1)} / 10`}</p>
   {quick&&p.results.length===10&&!checked?<><h3>{p.results.filter(Boolean).length}/10</h3><p>{show(passed?'You met the 70% goal.':'Repeat the skill with a fresh set. Aim for at least 7 out of 10.')}</p>
    {passed? p.earned?next('Play the one-minute basketball round',6):button('Build a streak of 3',()=>{patch({round:p.round+1,results:[],streak:0})}):button('Try a new set of 10',()=>{patch({round:p.round+1,results:[],streak:0,earned:false})})}
   </>:<><p className="day1-story">{story}</p><h3>{show(question.prompt)}</h3>
    <div className="day1-choices">{question.choices.map((choice,i)=><button type="button" className="act-btn" key={i} aria-pressed={selected===i} disabled={checked} onClick={()=>setSelected(i)}>{show(choice)}</button>)}</div>
    <div className="day1-buttons">{!checked&&button('Highlight a clue',()=>setHelp(true),help)}{checked?button(quick&&p.results.length===10?'See result':'Next',advance):button('Check answer',check,selected<0)}</div>
    {quick&&<p>{show('Correct in a row:')} {p.streak}</p>}
    {checked&&<p role="status">{show(right?'Correct!':'Look at the clue and compare it with the answer.')}{!right&&<> <strong>{show(question.choices[question.answerIndex])}</strong></>}</p>}</>}
  </article>}
  {p.slide===4&&<article className="act-paper day1-questions"><h2>{show('Ready for Skill Practice?')}</h2><p>{show('Enter the code from your teacher. Get at least 7 out of 10 and build a streak of 3 to earn basketball practice.')}</p><form onSubmit={e=>{e.preventDefault();void unlock()}}><label>{show('Practice code')} <input value={entry} onChange={e=>setEntry(e.target.value.toUpperCase())} autoCapitalize="characters" maxLength={12}/></label><button className="act-btn act-btn-go" type="submit">{show('Open Quick Practice')}</button></form>{error&&<p role="alert">{show(error)}</p>}{roomForm}<button type="button" className="act-btn" onClick={toPractice}>{show('Go to independent ACT practice')}</button></article>}
  {p.slide===6&&<CourtRound finished={p.courtEnded&&!demo} previouslyStarted={!!p.courtStarted&&!demo} onStart={()=>{if(!teacher)patch({courtStarted:true})}} onFinish={()=>{patch({courtEnded:true});setDemo(false)}} scores={scores} onCourt={onCourt} show={show} next={()=>slide(7)}/>}
 </section>
}
