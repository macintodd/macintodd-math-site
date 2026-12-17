'use client'
import {forwardRef,useEffect,useImperativeHandle,useRef} from 'react'

// Hoop Shot (public/games/hoop-shot) as a tab inside the ACT review widgets.
// The iframe stays mounted while hidden so its scoreboard keeps counting between shots.
// award() earns one shot; the game answers with a 'hoopshot-result' message when the shot ends.
export type HoopShotResult={made:boolean;points:number;kind:string;total:number}
export type HoopShotHandle={award:()=>void}
type Props={hidden:boolean;onResult:(r:HoopShotResult)=>void}

const HoopShotPanel=forwardRef<HoopShotHandle,Props>(function HoopShotPanel({hidden,onResult},ref){
 const frame=useRef<HTMLIFrameElement>(null),ready=useRef(false),queued=useRef(0),latest=useRef(onResult)
 useEffect(()=>{latest.current=onResult},[onResult])
 const send=(shots:number)=>frame.current?.contentWindow?.postMessage({type:'hoopshot-award',shots},window.location.origin)
 useImperativeHandle(ref,()=>({award(){if(ready.current)send(1);else queued.current++}}),[])
 useEffect(()=>{
  function onMessage(e:MessageEvent){
   if(e.origin!==window.location.origin||e.source!==frame.current?.contentWindow||!e.data||typeof e.data!=='object')return
   if(e.data.type==='hoopshot-ready'){ready.current=true;if(queued.current){send(queued.current);queued.current=0}}
   if(e.data.type==='hoopshot-result')latest.current({made:!!e.data.made,points:Number(e.data.points)||0,kind:String(e.data.kind??''),total:Number(e.data.total)||0})
  }
  window.addEventListener('message',onMessage);return()=>window.removeEventListener('message',onMessage)
 },[])
 return <section className="act-tab-panel act-game" role="tabpanel" id="panel-game" aria-labelledby="tab-game" hidden={hidden}>
  <iframe ref={frame} src="/games/hoop-shot/index.html?embed=1" title="Hoop Shot basketball game" className="act-game-frame" data-no-translate/>
 </section>
})
export default HoopShotPanel

export const gameTabIcon=<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.6 5.6c3 3 3 9.8 0 12.8M18.4 5.6c-3 3-3 9.8 0 12.8"/></svg>
