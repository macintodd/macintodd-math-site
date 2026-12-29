'use client'
import {useEffect,useRef,type ReactNode} from 'react'
import {useWidgetLanguage} from '@/components/practice/BilingualWidget'

export type CalcBox={x:number;y:number;w:number;h:number}
const minW=300,minH=320
/** Keep the window on screen: at least its title bar must stay reachable. */
export function clampBox(b:CalcBox,vw:number,vh:number):CalcBox{const w=Math.max(minW,Math.min(b.w,vw-8)),h=Math.max(minH,Math.min(b.h,vh-8));return {w,h,x:Math.max(0,Math.min(b.x,vw-w)),y:Math.max(0,Math.min(b.y,vh-48))}}

/** The ACT screen's floating window: drag by the title bar, resize from the lower-right corner, tabs under the title.
 *  Training Days put Desmos and Scratch paper in it (DesmosWindow.tsx); ACT Pro adds Explain and Hoop Shot (act-review/ActScreen.tsx).
 *  hidden keeps the contents mounted (the Hoop Shot game must not reload); full fills the screen while shooting. */
export default function ToolWindow<K extends string>({box,onBox,title,tabs,tab,onTab,onClose,hidden,full,className='',children}:{box:CalcBox;onBox:(b:CalcBox)=>void;title:string;tabs:readonly {key:K;label:string;icon?:ReactNode}[];tab:K;onTab:(tab:K)=>void;onClose:()=>void;hidden?:boolean;full?:boolean;className?:string;children:ReactNode}){
 const {translate:t}=useWidgetLanguage(),drag=useRef<{mode:'move'|'size';px:number;py:number;start:CalcBox;id:number}|null>(null),latest=useRef(box)
 useEffect(()=>{latest.current=box},[box])
 useEffect(()=>{const fit=()=>onBox(clampBox(latest.current,window.innerWidth,window.innerHeight));window.addEventListener('resize',fit);return()=>window.removeEventListener('resize',fit)},[onBox])
 function down(mode:'move'|'size',e:React.PointerEvent){if(e.button>0||full)return;e.preventDefault();(e.currentTarget as Element).setPointerCapture(e.pointerId);drag.current={mode,px:e.clientX,py:e.clientY,start:latest.current,id:e.pointerId}}
 function move(e:React.PointerEvent){const d=drag.current;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.px,dy=e.clientY-d.py,s=d.start;onBox(clampBox(d.mode==='move'?{...s,x:s.x+dx,y:s.y+dy}:{...s,w:s.w+dx,h:s.h+dy},window.innerWidth,window.innerHeight))}
 function up(e:React.PointerEvent){if(drag.current?.id===e.pointerId)drag.current=null}
 function key(mode:'move'|'size',e:React.KeyboardEvent){const step=e.shiftKey?40:12,dx=e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0,dy=e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0;if(!dx&&!dy)return;e.preventDefault();const s=latest.current;onBox(clampBox(mode==='move'?{...s,x:s.x+dx,y:s.y+dy}:{...s,w:s.w+dx,h:s.h+dy},window.innerWidth,window.innerHeight))}
 return <section className={`acttest-calc ${full?'acttest-calc-full':''} ${className}`} hidden={hidden} style={full?undefined:{left:box.x,top:box.y,width:box.w,height:box.h}} aria-label={t(title)}>
  <header className="acttest-calc-bar" onPointerDown={e=>down('move',e)} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
   <span className="acttest-calc-grip" role="button" tabIndex={0} aria-label={t('Drag to move the calculator')} onKeyDown={e=>key('move',e)}/>
   <h2>{t(title)}</h2>
   <button type="button" className="acttest-calc-close" onPointerDown={e=>e.stopPropagation()} onClick={onClose} aria-label={t('Close calculator')}>×</button>
  </header>
  <div className="acttest-calc-tabs" role="tablist">{tabs.map(({key:k,label,icon})=><button key={k} type="button" role="tab" id={'acttest-tab-'+k} aria-selected={tab===k} aria-controls={'acttest-panel-'+k} onClick={()=>onTab(k)}>{icon}{t(label)}</button>)}</div>
  {children}
  {!full&&<span className="acttest-calc-size" role="button" tabIndex={0} aria-label={t('Drag to resize the calculator')} onPointerDown={e=>down('size',e)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={e=>key('size',e)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M15 5L5 15M15 10L10 15"/></svg></span>}
 </section>
}
