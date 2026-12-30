'use client'
import {useEffect,useRef,useState} from 'react'
import {desmosScript} from '@/lib/desmos-config'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'
// The existing Desmos integration declares the API type globally.
import type {} from '../systems-desmos/DesmosPanel'
let loading:Promise<void>|null=null
function load(){if(window.Desmos)return Promise.resolve();if(!loading)loading=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=desmosScript;script.onload=()=>window.Desmos?resolve():reject(Error());script.onerror=()=>{loading=null;script.remove();reject(Error())};document.head.append(script)});return loading}
export {load as loadDesmos}
/** preset (PreACT 1–5 "See it in Desmos"): when its key changes, these lines are typed into Desmos and saved like a student edit. */
export type CalculatorPreset={key:string;lines:string[];bounds?:{left:number;right:number;bottom:number;top:number}}
export default function Calculator({saved,onChange,preset}:{saved?:unknown;onChange:(state:unknown)=>void;preset?:CalculatorPreset|null}){
 const el=useRef<HTMLDivElement>(null),change=useRef(onChange),initial=useRef(saved),calc=useRef<ReturnType<NonNullable<Window['Desmos']>['GraphingCalculator']>|null>(null),[failed,setFailed]=useState(false),[attempt,setAttempt]=useState(0),{language,translate:t}=useWidgetLanguage()
 useEffect(()=>{change.current=onChange},[onChange])
 const applied=useRef(''),wanted=useRef(preset)
 const applyPreset=()=>{const c=calc.current,p=wanted.current;if(!c||!p||applied.current===p.key)return;applied.current=p.key;c.setBlank();c.setExpressions(p.lines.map((latex,i)=>({id:'see'+i,latex})));if(p.bounds)c.setMathBounds(p.bounds);initial.current=c.getState();change.current(initial.current)}
 useEffect(()=>{wanted.current=preset;applyPreset()})
 // Mirrored display: apply incoming Desmos state (the student's own edits are already in the calculator).
 useEffect(()=>{if(saved!==undefined&&saved!==initial.current&&calc.current){initial.current=saved;calc.current.setState(saved as never)}},[saved])
 useEffect(()=>{let active=true,resize:ResizeObserver|undefined;load().then(()=>{if(!active||!el.current||!window.Desmos)return;const c=window.Desmos.GraphingCalculator(el.current,{expressions:true,keypad:true,fontSize:17,language});calc.current=c;if(initial.current)c.setState(initial.current);else c.setMathBounds({left:-8,right:8,bottom:-8,top:8});applyPreset();c.observeEvent('change',(_,e)=>{if(e.isUserInitiated){initial.current=c.getState();change.current(initial.current)}});resize=new ResizeObserver(()=>c.resize());resize.observe(el.current)}).catch(()=>active&&setFailed(true));return()=>{active=false;resize?.disconnect();calc.current?.destroy();calc.current=null}},[attempt,language])
 return <div className="preact-calculator">{failed&&<div role="alert"><p>{t('Desmos could not load. Your questions and scratch paper still work.')}</p><button onClick={()=>{setFailed(false);setAttempt(n=>n+1)}}>{t('Retry Desmos')}</button></div>}<div ref={el} data-no-translate aria-label="Desmos graphing calculator"/></div>
}
