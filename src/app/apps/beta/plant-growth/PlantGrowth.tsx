'use client'
import Link from 'next/link'
import {useEffect,useRef,useState,useSyncExternalStore,type PointerEvent} from 'react'
import {Math as Formula} from '@/components/Math'
import {SketchFrame} from '@/components/StudySketch'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
import {installLessonBridge,type LessonMathBoardWindow} from '@/lib/mathboard/lesson-bridge'
import {freshPlant,growth,heightAt,dayAt,rulerHeight,currentDay,recordPoint,pairOf,fmt,plantInfo,plantSnapshot,readPlantSnapshot,type PlantState} from '@/lib/plant-growth'
const subscribe=()=>()=>{}
const readDisplay=()=>new URLSearchParams(window.location.search).get('mathboardDisplay')==='1'
const ground=424,py=(h:number)=>ground-h*1.85,gx=(d:number)=>55+d*4.35
export default function PlantGrowth(){
 const [state,setState]=useState(freshPlant),[clock,setClock]=useState(0),[scrollY,setScrollY]=useState(0),[revision,setRevision]=useState(0)
 const {language,setLanguage,translate:t,displayText}=useWidgetLanguage(),show=displayText??t
 const displayOnly=useSyncExternalStore(subscribe,readDisplay,()=>false),interacted=useRef(false),readOnly=useRef(false),applied=useRef(0),dialog=useRef<HTMLDialogElement>(null)
 const day=Number((state.playing?currentDay(state,clock):state.day).toFixed(2)),height=heightAt(day),pair=pairOf(state)
 useEffect(()=>{
  const host=window as LessonMathBoardWindow,bridge=installLessonBridge(host)
  readOnly.current=bridge.displayOnly
  const arm=(e:Event)=>{if(e.isTrusted)interacted.current=true}
  const events=['pointerdown','keydown','input','click','wheel'];events.forEach(n=>window.addEventListener(n,arm,true))
  const off=bridge.listen(incoming=>{const v=readPlantSnapshot(incoming);if(!v)return false;interacted.current=false;setState(v.customState.state);setLanguage(v.customState.language);setScrollY(v.customState.scrollY);setRevision(n=>n+1);return true})
  let timer:ReturnType<typeof setTimeout>|undefined
  const settled=()=>{clearTimeout(timer);timer=setTimeout(()=>setScrollY(Math.round(window.scrollY)),140)}
  window.addEventListener('scroll',settled,{passive:true})
  return()=>{off();clearTimeout(timer);window.removeEventListener('scroll',settled);events.forEach(n=>window.removeEventListener(n,arm,true))}
 },[setLanguage])
 useEffect(()=>{if(revision!==applied.current){applied.current=revision;window.scrollTo(0,scrollY)}},[revision,scrollY])
 useEffect(()=>{const host=window as LessonMathBoardWindow;if(!interacted.current||readOnly.current||!host.mathBoardLessonBridge?.canPublish()||!host.MathBoardApplet?.publishState)return;host.MathBoardApplet.publishState(plantSnapshot(state,language,scrollY))},[state,language,scrollY])
 useEffect(()=>{if(!state.playing)return;const timer=setInterval(()=>{const now=Date.now();setClock(now);if(currentDay(state,now)>=90)setState(s=>({...s,day:90,playing:false}))},80);return()=>clearInterval(timer)},[state])
 useEffect(()=>{const d=dialog.current;if(!d)return;if(state.infoOpen&&!d.open)d.showModal();if(!state.infoOpen&&d.open)d.close()},[state.infoOpen])
 const update=(patch:Partial<PlantState>)=>setState(s=>({...s,...patch}))
 const save=(d:number)=>setState(s=>recordPoint(s,d))
 function rulerTap(e:PointerEvent<SVGRectElement>){if(displayOnly)return;const svg=e.currentTarget.ownerSVGElement,ctm=svg?.getScreenCTM();if(!svg||!ctm)return;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(ctm.inverse());save(dayAt(rulerHeight((ground-q.y)/1.85)))}
 function selectPoint(d:number){setState(s=>({...s,day:d,playing:false,selected:s.selected.includes(d)?s.selected.filter(v=>v!==d):[...s.selected.slice(-1),d]}))}
 const togglePlay=()=>{if(state.playing)update({day:currentDay(state,Date.now()),playing:false});else update({day:state.day>=90?0:state.day,playing:true,startedAt:Date.now()})}
 const plantHeight=height*1.85,top=ground-plantHeight,leafWidth=Math.min(78,plantHeight*.34)
 const lastDay=Math.max(day,...state.points)
 return <main className="plant-app" inert={displayOnly?true:undefined}>
  <header className="plant-header"><div><Link href="/apps/beta">{show('← Beta apps')}</Link><div className="plant-title"><h1>{show('Plant Growth Lab')}</h1><button type="button" className="plant-info" aria-label={t('About this widget')} aria-haspopup="dialog" aria-expanded={state.infoOpen} onClick={()=>update({infoOpen:true})}>i</button></div></div><p>{show('A little taller. A little later.')}<span>{show('An idealized 90-day summer')}</span></p></header>
  <p className="plant-skill"><strong>{show('Skill')}:</strong> {show('Use height and time to discover rate of change and a linear function.')}</p>
  <div className="plant-layout">
   <section className="plant-paper plant-scene"><SketchFrame/><div className="plant-view-tabs" role="group" aria-label={t('Choose a view')}><button type="button" aria-pressed={state.view==='plant'} onClick={()=>update({view:'plant'})}>{show('Plant & ruler')}</button><button type="button" aria-pressed={state.view==='graph'} onClick={()=>update({view:'graph'})}>{show('Height vs. day')}</button></div>
    <div className="plant-readout"><div><span>{show('Day')}</span><strong data-no-translate>{fmt(day)}</strong></div><div><span>{show('Height')}</span><strong data-no-translate>{fmt(height)} <small>cm</small></strong></div></div>
    {state.view==='plant'?<svg className="plant-canvas" viewBox="0 0 500 470" role="img" aria-label={t('Corn plant growing beside a metric ruler')}>
     <defs><linearGradient id="plant-sky" x2="0" y2="1"><stop stopColor="#eff6f2"/><stop offset="1" stopColor="#fffdf5"/></linearGradient><linearGradient id="plant-leaf"><stop stopColor="#2e714b"/><stop offset="1" stopColor="#75a651"/></linearGradient></defs>
     <rect x="10" y="12" width="480" height="440" rx="14" fill="url(#plant-sky)"/><circle cx="78" cy="65" r="23" fill="#e6c66c" opacity=".5"/><path d="M15 424Q120 414 250 424T485 424V451H15Z" fill="#b7a17c"/><path d="M16 436Q170 429 340 438T482 435" stroke="#7c654c" fill="none" opacity=".4"/>
     <path d={`M210 ${ground}Q207 ${ground-plantHeight*.5} 210 ${top}`} stroke="#467d40" strokeWidth={Math.min(8,Math.max(2,plantHeight/40))} fill="none" strokeLinecap="round"/>
     {Array.from({length:10},(_,i)=>{const enabled=i<2?1:Math.max(0,Math.min(1,(day-i*5)/8)),side=i%2?-1:1,y=ground-plantHeight*(.13+i*.078),w=leafWidth*enabled*(1-i*.03),rise=Math.min(35,plantHeight*.10);return <path key={i} d={`M210 ${y}Q${210+side*w*.5} ${y-rise*.2} ${210+side*w} ${y-rise}Q${210+side*w*.68} ${y+rise*.43} 210 ${y}Z`} fill="url(#plant-leaf)" stroke="#376c3f" strokeWidth=".7"/>})}
     {day>55&&<g transform={`translate(215 ${ground-plantHeight*.45})`}><ellipse cx="0" cy="0" rx="8" ry="18" fill="#d3b65b"/><path d="M-7 18Q-12-5 2-22Q15 3-7 18Z" fill="#69944a"/></g>}
     {day>65&&<g stroke="#bb9c45" strokeWidth="2" fill="none"><path d={`M210 ${top+20}V${top}m0 15l-11-10m11 5l12-7m-12 2l-6-4`}/></g>}
     <path d={`M214 ${top}H360`} stroke="#a65324" strokeWidth="1.6" strokeDasharray="4 4"/><circle cx="210" cy={top} r="4" fill="#a65324"/>
     <rect x="360" y="42" width="72" height="389" rx="7" fill="#fffaf0" stroke="#9c8a6a" strokeWidth="1.6"/>
     {Array.from({length:41},(_,i)=>{const cm=i*5,y=py(cm);return <g key={cm}><path d={`M361 ${y}h${cm%20===0?22:cm%10===0?15:9}`} stroke="#7c654c"/>{cm%20===0&&<text x="390" y={y+5} fontSize="15" fill="#594833" data-no-translate>{cm}</text>}</g>})}<text x="395" y="30" textAnchor="middle" fontSize="16" fill="#594833">cm</text>
     <path d={`M350 ${top}l-10-6v12Z`} fill="#a65324"/>
     <rect x="334" y="42" width="115" height="389" fill="transparent" role="slider" aria-label={t('Choose plant height in centimeters')} aria-valuemin={3} aria-valuemax={183} aria-valuenow={Number(height.toFixed(1))} tabIndex={displayOnly?-1:0} className="plant-ruler-touch" onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId)}} onPointerUp={rulerTap} onKeyDown={e=>{let h:number|undefined;if(e.key==='ArrowUp'||e.key==='ArrowRight')h=height+1;if(e.key==='ArrowDown'||e.key==='ArrowLeft')h=height-1;if(e.key==='Home')h=3;if(e.key==='End')h=183;if(h!==undefined){e.preventDefault();save(dayAt(rulerHeight(h)))}}}/>
     <text x="26" y="464" fill="#655c50" fontSize="14">{show('Height is measured from the soil.')}</text>
    </svg>:<svg className="plant-canvas" viewBox="0 0 500 470" role="img" aria-label={t('Graph of height in centimeters against day')}>
     <defs><marker id="plant-axis-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#28415b"/></marker></defs>
     {Array.from({length:11},(_,i)=><g key={i}><path d={`M55 ${py(i*20)}H450`} stroke="#d9dfdc"/><text x="46" y={py(i*20)+5} textAnchor="end" fontSize="14" fill="#536577" data-no-translate>{i*20}</text></g>)}
     {Array.from({length:10},(_,i)=><g key={i}><path d={`M${gx(i*10)} 49V424`} stroke="#e0e5e0"/><text x={gx(i*10)} y="446" textAnchor="middle" fontSize="14" fill="#536577" data-no-translate>{i*10}</text></g>)}
     <path d="M55 429V43M50 424H461" fill="none" stroke="#28415b" strokeWidth="2"/><text x="57" y="27" fill="#28415b" fontSize="16">{show('Height (cm)')}</text><text x="450" y="468" textAnchor="end" fill="#28415b" fontSize="16">{show('Day')}</text>
     <path d={`M55 ${py(3)}L${gx(lastDay)} ${py(heightAt(lastDay))}`} stroke="#417e51" strokeWidth="3" fill="none"/>
     {state.rateOpen&&pair&&<path d={`M${gx(pair[0])} ${py(heightAt(pair[0]))}H${gx(pair[1])}V${py(heightAt(pair[1]))}`} fill="none" stroke="#a65324" strokeDasharray="6 4" strokeWidth="2.5"/>}
     {state.points.map((d,i)=><g key={d} role="button" tabIndex={displayOnly?-1:0} aria-label={`${t('Select data point')} (${fmt(d)}, ${fmt(heightAt(d))})`} onClick={()=>selectPoint(d)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectPoint(d)}}} className="plant-graph-point"><circle cx={gx(d)} cy={py(heightAt(d))} r="13" fill="transparent"/><circle cx={gx(d)} cy={py(heightAt(d))} r={state.selected.includes(d)?7:5} fill={state.selected.includes(d)?'#a65324':'#2359a1'} stroke="white" strokeWidth="2"/>{state.selected.includes(d)&&<text x={gx(d)+(d>70?-8:10)} y={py(heightAt(d))+(i%2?-13:21)} textAnchor={d>70?'end':'start'} fontSize="16" fill="#183651" stroke="white" strokeWidth="4" paintOrder="stroke" data-no-translate>({fmt(d)}, {fmt(heightAt(d))})</text>}</g>)}
     <circle cx={gx(day)} cy={py(height)} r="4" fill="#417e51"/>
    </svg>}
    <p className="plant-instruction">{show(state.view==='plant'?'Tap the ruler to grow to that height and save its data point.':'Tap a saved point to select it. Choose two to compare.')}</p>
    <div className="plant-controls"><button className="plant-primary" type="button" onClick={togglePlay}>{show(state.playing?'Pause':'Grow through summer')}</button><button type="button" onClick={()=>save(currentDay(state,Date.now()))}>{show('Save this point')}</button><button type="button" onClick={()=>setState(freshPlant())}>{show('Start over')}</button></div>
    <label className="plant-day-slider"><span>{show('Move through the days')}</span><input aria-label={t('Day slider')} type="range" min="0" max="90" step="0.5" value={day} onChange={e=>update({day:Number(e.target.value),playing:false})}/><span data-no-translate>0 — 90</span></label>
   </section>
   <section className="plant-sidebar"><div className="plant-paper plant-data"><SketchFrame/><h2>{show('Our growing collection')}</h2><p>{show('Select two rows. What changed in height? How much time passed?')}</p><div className="plant-table-scroll"><table><thead><tr><th>{show('Compare')}</th><th><Formula>{'d'}</Formula> <span>{show('(days)')}</span></th><th><Formula>{'H(d)'}</Formula> <span>(cm)</span></th><th>{show('Data point')}</th></tr></thead><tbody>{state.points.map(d=><tr key={d} className={state.selected.includes(d)?'plant-selected':''}><td><button type="button" aria-label={`${t('Select data point')} (${fmt(d)}, ${fmt(heightAt(d))})`} aria-pressed={state.selected.includes(d)} onClick={()=>selectPoint(d)}>{state.selected.includes(d)?'✓':'○'}</button></td><td data-no-translate>{fmt(d)}</td><td data-no-translate>{fmt(heightAt(d))}</td><td data-no-translate>({fmt(d)}, {fmt(heightAt(d))})</td></tr>)}</tbody></table></div><p className="plant-small">{show('Up to 12 points are kept. Day 0 always stays.')}</p></div>
    <div className="plant-paper plant-math"><SketchFrame/><h2>{show('From a plant to a function')}</h2><p>{show('How many centimeters does the plant grow per day?')}</p><button type="button" disabled={!pair} aria-expanded={state.rateOpen} onClick={()=>update({rateOpen:!state.rateOpen})}>{show(state.rateOpen?'Hide rate calculation':'Compare the rate')}</button>{!pair&&<p className="plant-small">{show('Choose two different data points first.')}</p>}
     {state.rateOpen&&pair&&<div className="plant-reveal"><Formula display>{`m=\\frac{\\Delta H}{\\Delta d}=\\frac{${fmt(heightAt(pair[1]))}-${fmt(heightAt(pair[0]))}}{${fmt(pair[1])}-${fmt(pair[0])}}=2\\ \\text{cm/day}`}</Formula><p>{show('The slope is the change in height divided by the change in days.')}</p></div>}
     <button type="button" aria-expanded={state.modelOpen} onClick={()=>update({modelOpen:!state.modelOpen})}>{show(state.modelOpen?'Hide function rule':'Reveal the function rule')}</button>
     {state.modelOpen&&<div className="plant-reveal"><Formula display>{'H(d)=2d+3'}</Formula><p><strong>{show('Slope')}:</strong> {show('2 centimeters per day.')}</p><p><strong>{show('Starting height')}:</strong> {show('3 centimeters at Day 0. This is the vertical intercept.')}</p><Formula>{`H(${fmt(day)})=2(${fmt(day)})+3=${fmt(height)}`}</Formula><p>{show('H(d) means the height of the plant d days after Day 0.')}</p></div>}
    </div>
   </section>
  </div><p className="plant-model-note">{show('This is a simplified constant-growth model for learning. Real corn does not grow at a constant rate all summer.')}</p>
  <dialog ref={dialog} className="plant-dialog" aria-labelledby="plant-about-title" inert={displayOnly?true:undefined} onCancel={e=>{e.preventDefault();update({infoOpen:false})}}><header><h2 id="plant-about-title">{show('About this widget')}</h2><button type="button" onClick={()=>update({infoOpen:false})} aria-label={t('Close information')}>×</button></header><ul>{plantInfo.map(item=><li key={item.label}><strong>{show(item.label)}:</strong> {show(item.value)}</li>)}</ul><p>{show('The ruler records exact whole centimeters, so a point may occur halfway through a day.')}</p></dialog>
 </main>
}
