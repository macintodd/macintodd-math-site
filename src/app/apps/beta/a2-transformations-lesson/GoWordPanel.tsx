'use client'
import {useEffect,useRef,useState} from 'react'
import {installLessonBridge,type LessonMathBoardWindow} from '@/lib/mathboard/lesson-bridge'
import {goWord,localDateKey} from '@/lib/a2-go-word'
import {headlineTitle,sectionOrder,sections} from '@/lib/a2-lesson'
/** Widget 5 on this page is the A2 Transformation Sprint (60-second competition). */
export const sprintGoTitle='5. Transformation Sprint'
/** Widget 6 is Speed Review (Unit 1B review, 60 seconds). */
export const speedGoTitle='6. Speed Review'
/** Widget 7 is Tower Climb · Algebra 2 (review game; the go word opens leaderboard climbs). */
export const towerGoTitle='7. Tower Climb'
/** Widget 8 is Tower Climb · AP Precalculus. */
export const apcTowerGoTitle='8. Tower Climb · AP Precalc'
const extraTitle=(widget:number)=>widget===8?apcTowerGoTitle:widget===7?towerGoTitle:widget===6?speedGoTitle:sprintGoTitle

/** Teacher control: choose the class hour and widget, then Reveal shows the go word in large letters.
 *  The word comes from today's date, the hour and the widget, so students' widgets check it with no server. */
export type GoWordState={hour:string;widget:number;revealed:boolean;date:string}
/** Snapshot for MathBoard: the teacher's choices are published; a mirrored display applies them. */
export function readGoWordSnapshot(incoming:unknown):GoWordState|null{
 const c=(incoming as {customState?:Partial<GoWordState>}|null)?.customState
 if(!c||typeof c!=='object')return null
 const widget=Number(c.widget)
 return {hour:/^[1-8]$/.test(String(c.hour??''))?String(c.hour):'',widget:widget>=1&&widget<=8?widget:1,revealed:!!c.revealed,date:/^\d{4}-\d{2}-\d{2}$/.test(String(c.date??''))?String(c.date):''}
}

export default function GoWordPanel({compact=false,bridge=false}:{compact?:boolean;bridge?:boolean}){
 const [state,setState]=useState<GoWordState>({hour:'',widget:1,revealed:false,date:''}),[readOnly,setReadOnly]=useState(false)
 const interacted=useRef(false)
 useEffect(()=>{
  if(!bridge)return
  const host=window as LessonMathBoardWindow,b=installLessonBridge(host)
  if(b.displayOnly)queueMicrotask(()=>setReadOnly(true))
  return b.listen(incoming=>{const next=readGoWordSnapshot(incoming);if(!next)return false;interacted.current=false;setState(next);return true})
 },[bridge])
 // Publish only after a teacher action (never on load, never echoing a restore)
 useEffect(()=>{const host=window as LessonMathBoardWindow;if(!bridge||!interacted.current||readOnly||!host.mathBoardLessonBridge?.canPublish()||!host.MathBoardApplet?.publishState)return;host.MathBoardApplet.publishState({customState:state})},[state,bridge,readOnly])
 function change(next:GoWordState){if(readOnly)return;interacted.current=true;setState(next)}
 const word=state.revealed&&state.hour?goWord(state.date,state.hour,state.widget):''
 return <section className={`a2l-go ${compact?'a2l-go-compact':''}`} aria-label="Go word" inert={readOnly?true:undefined}>
  <div className="a2l-go-controls">
   <label>Class hour<select value={state.hour} onChange={e=>change({...state,hour:e.target.value,revealed:false})}><option value="">Choose</option>{Array.from({length:8},(_,i)=><option key={i+1} value={String(i+1)}>{i+1}</option>)}</select></label>
   <label>Widget<select value={state.widget} onChange={e=>change({...state,widget:Number(e.target.value),revealed:false})}>{sectionOrder.map(sec=><option key={sec} value={sections[sec].number}>{headlineTitle(sec)}</option>)}<option value={5}>{sprintGoTitle}</option><option value={6}>{speedGoTitle}</option><option value={7}>{towerGoTitle}</option><option value={8}>{apcTowerGoTitle}</option></select></label>
   {state.revealed?<button type="button" onClick={()=>change({...state,revealed:false})}>Hide</button>
    :<button className="ffg-primary" type="button" disabled={!state.hour} onClick={()=>change({...state,revealed:true,date:localDateKey()})}>Reveal go word</button>}
  </div>
  <div className="a2l-go-word" aria-live="polite">{word?<><span className="a2l-go-label">Go word</span><strong data-no-translate>{word}</strong><span className="a2l-go-label">{`Hour ${state.hour} · ${state.widget>=5?extraTitle(state.widget):headlineTitle(sectionOrder[state.widget-1])}`}</span></>:<span className="a2l-go-wait">{state.hour?'Ready. Press Reveal when everyone is at the go-word screen.':'Choose the class hour.'}</span>}</div>
 </section>
}
