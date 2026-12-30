'use client'
import {useEffect,useRef,useState,type RefObject} from 'react'
import {entries,firstBounds,goodBounds,isTyped,wrap as W,type Bounds,type Entry} from '@/lib/act-training-day1-wrapup'
import {loadDesmos} from '../preact-five/Calculator'
import type {Calculator} from '../systems-desmos/DesmosPanel'
import {reduced,type Say} from './Bits'
export type DesmosHandle={enter:(e:Entry)=>void;setWindow:()=>void;point:(x:number,y:number)=>void}
export type DesmosSeen={typed:Entry[];bounds:Bounds|null;failed:boolean}
/** The real Desmos calculator beside the wrap-up steps. It reports what is typed and what the window shows,
 *  and can type a line for the student, key by key. Nothing is saved or sent. */
export default function RealDesmos({handle,onSeen,language,t}:{handle:RefObject<DesmosHandle|null>;onSeen:(s:DesmosSeen)=>void;language:string;t:Say}){
 const el=useRef<HTMLDivElement>(null),seen=useRef(onSeen),keep=useRef<unknown>(null),[state,setState]=useState<'loading'|'ready'|'failed'>('loading'),[attempt,setAttempt]=useState(0)
 useEffect(()=>{seen.current=onSeen},[onSeen])
 useEffect(()=>{let live=true,resize:ResizeObserver|undefined,c:Calculator|undefined;const timers:number[]=[]
  loadDesmos().then(()=>{if(!live||!el.current||!window.Desmos)return
   const calc=c=window.Desmos.GraphingCalculator(el.current,{expressions:true,keypad:true,settingsMenu:true,zoomButtons:true,fontSize:18,language,border:false})
   if(keep.current)calc.setState(keep.current);else calc.setMathBounds(firstBounds)
   const look=()=>{if(!live)return;const rows=calc.getExpressions();seen.current({typed:(Object.keys(entries) as Entry[]).filter(k=>rows.some(r=>isTyped(k,r.latex))),bounds:calc.graphpaperBounds?.mathCoordinates??null,failed:false})}
   calc.observeEvent('change',look);calc.observe('graphpaperBounds',look)
   const tidyUp=()=>calc.getExpressions().forEach(r=>{if(r.id&&r.type==='expression'&&!r.latex&&!r.id.startsWith('coach-'))calc.removeExpression({id:r.id})})
   handle.current={
    enter:e=>{const {keys,color}=entries[e];tidyUp();if(reduced()){calc.setExpression({id:'coach-'+e,latex:keys.join(''),color});look();return}
     keys.forEach((_,i)=>timers.push(window.setTimeout(()=>{calc.setExpression({id:'coach-'+e,latex:keys.slice(0,i+1).join(''),color});if(i===keys.length-1)look()},i*130)))},
    setWindow:()=>{calc.setMathBounds(goodBounds);look()},
    point:(x,y)=>{tidyUp();calc.setExpression({id:'coach-point',latex:`(${x},${y})`,color:'#000000',showLabel:true,label:`(${x}, ${y})`})}
   }
   resize=new ResizeObserver(()=>calc.resize());resize.observe(el.current);setState('ready');look()
  }).catch(()=>{if(live){setState('failed');seen.current({typed:[],bounds:null,failed:true})}})
  return()=>{live=false;timers.forEach(window.clearTimeout);resize?.disconnect();if(c){keep.current=c.getState();c.destroy()}handle.current=null}
 },[attempt,language,handle])
 return <div className="actw-desmos">{state==='loading'&&<p role="status">{t(W.loading)}</p>}{state==='failed'&&<div role="alert"><p>{t(W.failed)}</p><button type="button" className="act-btn act-btn-go" onClick={()=>{setState('loading');setAttempt(n=>n+1)}}>{t(W.retry)}</button></div>}<div ref={el} className="actw-desmos-box" data-no-translate aria-label="Desmos graphing calculator"/></div>
}
