'use client'
import Calculator from '../preact-five/Calculator'
import ScratchPad,{type ScratchStroke} from '../../graph-linear/ScratchPad'
import ToolWindow,{clampBox,type CalcBox} from './ToolWindow'

export {clampBox,type CalcBox}
export const defaultCalcBox=():CalcBox=>{const vw=typeof window==='undefined'?1024:window.innerWidth,vh=typeof window==='undefined'?768:window.innerHeight,w=Math.min(440,vw-24),h=Math.min(560,vh-140);return {x:Math.max(12,vw-w-24),y:Math.min(150,Math.max(60,vh-h-12)),w,h}}
/** Scratch pad height (in its 504-wide drawing units) that fills a window of this size. */
export const scratchHeight=(box:CalcBox)=>Math.max(200,Math.round(504*(box.h-190)/Math.max(200,box.w-20)))

export type ToolTab='desmos'|'scratch'
const tabs=[{key:'desmos',label:'Desmos'},{key:'scratch',label:'Scratch paper'}] as const
/** Pop-out tool window like the ACT test screen's Desmos: drag by the title bar, resize from the lower-right corner.
 *  Teacher addition (December 19, 2026): a Scratch paper tab beside Desmos for classroom demos and quick scratch work
 *  (the real ACT has no on-screen scratch paper; later Training Days may drop this tab). Scratch work is kept per question. */
export default function DesmosWindow({box,onBox,saved,onGraph,onClose,tab,onTab,scratchKey,strokes,onStrokes}:{box:CalcBox;onBox:(b:CalcBox)=>void;saved?:unknown;onGraph:(state:unknown)=>void;onClose:()=>void;tab:ToolTab;onTab:(tab:ToolTab)=>void;scratchKey:string;strokes:ScratchStroke[];onStrokes:(strokes:ScratchStroke[])=>void}){
 return <ToolWindow box={box} onBox={onBox} title={tab==='desmos'?'Desmos Graphing Calculator':'Scratch paper'} tabs={tabs} tab={tab} onTab={onTab} onClose={onClose}>
  <div className="acttest-calc-body" role="tabpanel" id="acttest-panel-desmos" aria-labelledby="acttest-tab-desmos" hidden={tab!=='desmos'}><Calculator saved={saved} onChange={onGraph}/></div>
  {tab==='scratch'&&<div className="acttest-calc-body acttest-scratch" role="tabpanel" id="acttest-panel-scratch" aria-labelledby="acttest-tab-scratch"><ScratchPad key={scratchKey} height={scratchHeight(box)} initialStrokes={strokes} onStrokesCommit={onStrokes}/></div>}
 </ToolWindow>
}
