'use client'
import {useEffect,useRef,useState} from 'react'
import {installLessonBridge,type LessonMathBoardWindow} from '@/lib/mathboard/lesson-bridge'

/** Native MathBoard bridge for the ACT review widgets (docs/webwidget-Design-Guidelines.md).
 *  - Never publishes on load or because of a restore; publishing starts after the student's own input.
 *  - Live changes (answer picks, scratch strokes, Desmos, tabs, shooting score) are coalesced in a 50 ms window and flushed
 *    on pointer release and when the page is hidden, so the second display follows while the student works.
 *  - `?mathboardDisplay=1` (the external display) is read-only: it only applies incoming state.
 *  Returns true when this page is a read-only mirrored display. */
export function useActBridge<S>({state,read,snapshot,apply}:{state:S;read:(incoming:unknown)=>S|null;snapshot:(s:S)=>Record<string,unknown>;apply:(s:S)=>void}):boolean{
 const [readOnly,setReadOnly]=useState(false),interacted=useRef(false),pending=useRef<number|null>(null),latest=useRef<Record<string,unknown>|null>(null),fns=useRef({read,apply})
 useEffect(()=>{fns.current={read,apply}},[read,apply])
 useEffect(()=>{
  const host=window as LessonMathBoardWindow,bridge=installLessonBridge(host)
  if(bridge.displayOnly)queueMicrotask(()=>setReadOnly(true))
  const arm=(e:Event)=>{if(e.isTrusted)interacted.current=true},events=['pointerdown','keydown','input','click','wheel']
  const send=()=>{if(latest.current&&host.MathBoardApplet?.publishState&&host.mathBoardLessonBridge?.canPublish())host.MathBoardApplet.publishState(latest.current)}
  const flush=()=>{if(pending.current!==null){clearTimeout(pending.current);pending.current=null;send()}}
  events.forEach(n=>window.addEventListener(n,arm,true));window.addEventListener('pointerup',flush,true);window.addEventListener('pointercancel',flush,true);window.addEventListener('pagehide',flush)
  const disconnect=bridge.listen(incoming=>{const s=fns.current.read(incoming);if(!s)return false;if(pending.current!==null){clearTimeout(pending.current);pending.current=null}interacted.current=false;fns.current.apply(s);return true})
  ;(host as LessonMathBoardWindow&{__actBridgeSend?:()=>void}).__actBridgeSend=send
  return()=>{disconnect();flush();events.forEach(n=>window.removeEventListener(n,arm,true));window.removeEventListener('pointerup',flush,true);window.removeEventListener('pointercancel',flush,true);window.removeEventListener('pagehide',flush)}
 },[])
 useEffect(()=>{
  latest.current=snapshot(state)
  const host=window as LessonMathBoardWindow&{__actBridgeSend?:()=>void}
  if(!interacted.current||readOnly||!host.MathBoardApplet||!host.mathBoardLessonBridge?.canPublish())return
  if(pending.current===null)pending.current=window.setTimeout(()=>{pending.current=null;host.__actBridgeSend?.()},50)
 },[state,snapshot,readOnly])
 return readOnly
}

export const isObj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
/** customState.state from an incoming MathBoard snapshot, if it looks like this app's state. */
export function incomingState(incoming:unknown,app:string,skills=5):Record<string,unknown>|null{
 if(!isObj(incoming)||incoming.app!==app||!isObj(incoming.customState))return null
 const s=incoming.customState.state
 if(!isObj(s)||!['welcome','practice','report'].includes(String(s.scene))||!isObj(s.topics)||!isObj(s.identity)||typeof s.current!=='number'||!Number.isInteger(s.current)||s.current<0||s.current>=skills)return null
 return s
}
