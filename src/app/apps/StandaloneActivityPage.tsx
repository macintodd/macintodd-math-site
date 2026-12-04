'use client'
import {useEffect,useSyncExternalStore} from 'react'
const subscribe=()=>()=>{},clientReady=()=>true,serverReady=()=>false
const inMathBoard=()=>Boolean((window as Window&{MathBoardApplet?:unknown}).MathBoardApplet)
/** Browser page frame only. MathBoard follows the same native destination as the former redirect. */
export default function StandaloneActivityPage({src,title}:{src:string;title:string}){
 const ready=useSyncExternalStore(subscribe,clientReady,serverReady),native=useSyncExternalStore(subscribe,inMathBoard,serverReady)
 useEffect(()=>{if(ready&&native)window.location.replace(src)},[ready,native,src])
 return ready&&!native?<iframe className="standalone-activity-frame" src={src} title={title} allow="fullscreen; clipboard-write; autoplay" allowFullScreen/>:<p className="standalone-activity-loading" role="status">Opening {title}…</p>
}
