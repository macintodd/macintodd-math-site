'use client'
import {useLayoutEffect,useMemo,useRef} from 'react'
import katex from 'katex'
import {Math as Formula} from '@/components/Math'
import {penLayout,type MathNode} from '@/lib/math-pen'
function tree(el:Element):MathNode{return{tag:el.localName,text:el.textContent??'',attrs:Object.fromEntries(Array.from(el.attributes).map(a=>[a.name,a.value])),children:Array.from(el.children).map(tree)}}
export default function PenEquation({tex,playing,elapsed,startedAt,run}:{tex:string;playing:boolean;elapsed:number;startedAt:number;run:string}){
 const svg=useRef<SVGSVGElement>(null)
 const box=useMemo(()=>{if(typeof DOMParser==='undefined')return null;try{const doc=new DOMParser().parseFromString(katex.renderToString(tex,{throwOnError:true,output:'mathml'}),'application/xml'),math=doc.querySelector('math');return math?penLayout(tree(math)):null}catch{return null}},[tex])
 useLayoutEffect(()=>{
  if(!svg.current)return
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches,paths=Array.from(svg.current.querySelectorAll('path'))
  const weights=paths.map(p=>Math.max(2,p.getTotalLength())),sum=weights.reduce((a,b)=>a+b,0)||1,animations:Animation[]=[];let delay=0
  const position=reduced?1800:Math.min(1800,Math.max(0,elapsed+(playing&&startedAt?Date.now()-startedAt:0)))
  if(reduced||!playing&&position>=1800)return
  for(let i=0;i<paths.length;i++){const length=paths[i].getTotalLength(),duration=1800*weights[i]/sum,animation=paths[i].animate([{strokeDasharray:`${length} ${length}`,strokeDashoffset:length},{strokeDasharray:`${length} ${length}`,strokeDashoffset:0}],{duration,delay,easing:'linear',fill:'both'});animation.pause();animation.currentTime=position;if(playing&&!reduced)animation.play();animations.push(animation);delay+=duration}
  return()=>animations.forEach(a=>a.cancel())
 },[box,playing,elapsed,startedAt,run])
 if(!box||!box.strokes.length)return <div className="apt-pen-equation apt-pen-fallback"><Formula display>{tex}</Formula></div>
 return <div className="apt-pen-equation"><span className="apt-screenreader-math"><Formula>{tex}</Formula></span><svg ref={svg} viewBox={`0 0 ${box.width+20} ${box.above+box.below+20}`} width={(box.width+20)*1.75} height={(box.above+box.below+20)*1.75} aria-hidden="true" data-pen-strokes={box.strokes.length}><g transform={`translate(10 ${box.above+10})`} fill="none" stroke="#235fb0" strokeWidth=".9" strokeLinecap="round" strokeLinejoin="round">{box.strokes.map((p,i)=><path key={i} d={p.d} transform={`translate(${p.x} ${p.y}) scale(${p.sx} ${p.sy})`}/>)}</g></svg></div>
}
