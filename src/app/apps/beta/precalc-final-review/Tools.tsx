'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {desmosScript} from '@/lib/desmos-config'
import {Math as Formula} from '@/components/Math'
import ScratchPad,{type ScratchStroke} from '../../graph-linear/ScratchPad'
import type {RuleId} from '@/lib/pc-final-review'
import type {} from '../systems-desmos/DesmosPanel'

export type ToolTab='desmos'|'scratch'|'keypad'|'rules'|'save'
export const toolTabs:readonly ToolTab[]=['desmos','scratch','keypad','rules','save']
const tabNames:Record<ToolTab,string>={desmos:'Desmos',scratch:'Scratch',keypad:'Keypad',rules:'Rules',save:'Save'}
const icons:Record<ToolTab,ReactNode>={
 desmos:<path d="M3 21C8 21 9 4 12 4S15 21 21 21M2 12.5H22M12 2V22" />,
 scratch:<path d="M4 20L5 15L16 4L20 8L9 19ZM14 6L18 10M4 20L9 19" />,
 keypad:<path d="M5 3H19V21H5ZM8 7H16M8 11H9M12 11H12.5M15.5 11H16M8 14.5H9M12 14.5H12.5M15.5 14.5H16M8 18H9M12 18H12.5M15.5 18H16" />,
 rules:<path d="M5 3H17L20 6V21H5ZM8 9H17M8 13H17M8 17H13" />,
 save:<path d="M5 3H17L20 6V21H5ZM8 3V8H15V3M8 21V14H17V21" />,
}

/* ---------- Desmos (stays mounted while other tabs are open) ---------- */
type Calc={destroy:()=>void;resize:()=>void;getState:()=>unknown;setState:(s:unknown)=>void;setExpressions:(e:{id:string;latex:string}[])=>void;setBlank:()=>void;setMathBounds:(b:{left:number;right:number;bottom:number;top:number})=>void;observeEvent:(n:string,fn:(n:string,e:{isUserInitiated?:boolean})=>void)=>void}
let loading:Promise<void>|null=null
function loadDesmos(){if(window.Desmos)return Promise.resolve();if(!loading)loading=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=desmosScript;s.async=true;s.onload=()=>window.Desmos?resolve():reject(Error());s.onerror=()=>{loading=null;s.remove();reject(Error())};document.head.append(s)});return loading}
function DesmosTool({saved,revision,readOnly,problem,onChange,visible}:{saved:unknown;revision:number;readOnly:boolean;problem?:string[];onChange:(state:unknown)=>void;visible:boolean}){
 const el=useRef<HTMLDivElement>(null),calc=useRef<Calc|null>(null),initial=useRef(saved),change=useRef(onChange),[status,setStatus]=useState<'loading'|'ready'|'failed'>('loading'),[attempt,setAttempt]=useState(0)
 const mountKey=readOnly?0:revision
 useEffect(()=>{change.current=onChange},[onChange])
 useEffect(()=>{initial.current=saved},[saved])
 useEffect(()=>{let active=true,resize:ResizeObserver|undefined
  loadDesmos().then(()=>{if(!active||!el.current||!window.Desmos)return
   const c=window.Desmos.GraphingCalculator(el.current,{expressions:true,keypad:true,fontSize:16,settingsMenu:false,lockViewport:readOnly}) as unknown as Calc
   calc.current=c;if(initial.current)c.setState(initial.current);else c.setMathBounds({left:-10,right:10,bottom:-10,top:10})
   c.observeEvent('change',(_,e)=>{if(e.isUserInitiated&&!readOnly)change.current(c.getState())})
   resize=new ResizeObserver(()=>c.resize());resize.observe(el.current);setStatus('ready')
  }).catch(()=>active&&setStatus('failed'))
  return()=>{active=false;resize?.disconnect();calc.current?.destroy();calc.current=null}},[attempt,mountKey,readOnly])
 useEffect(()=>{if(readOnly&&saved&&calc.current)calc.current.setState(saved)},[readOnly,saved])
 useEffect(()=>{if(visible)calc.current?.resize()},[visible])
 return <div className="pcf-desmos">
  <div className="pcf-toolbar"><span>Graph it. Check it.</span>
   {problem&&problem.length>0&&<button type="button" className="pcf-btn pcf-btn-small" disabled={readOnly||status!=='ready'} onClick={()=>{const c=calc.current;if(!c)return;c.setBlank();c.setExpressions(problem.map((latex,i)=>({id:`eoc${i}`,latex})));c.setMathBounds({left:-10,right:10,bottom:-10,top:10});change.current(c.getState())}}>Put this problem in Desmos</button>}
   <button type="button" className="pcf-btn pcf-btn-small" disabled={readOnly||status!=='ready'} onClick={()=>{const c=calc.current;if(!c)return;c.setBlank();c.setMathBounds({left:-10,right:10,bottom:-10,top:10});change.current(c.getState())}}>Clear</button>
  </div>
  {status==='loading'&&<p role="status" className="pcf-muted">Loading Desmos…</p>}
  {status==='failed'&&<div role="alert" className="pcf-muted"><p>Desmos could not load. Your questions, scratch paper and keypad still work.</p><button type="button" className="pcf-btn" onClick={()=>{setStatus('loading');setAttempt(n=>n+1)}}>Retry Desmos</button></div>}
  <div ref={el} className="pcf-desmos-calc" data-no-translate aria-label="Desmos graphing calculator" style={readOnly?{pointerEvents:'none'}:undefined}/>
 </div>
}

/* ---------- Answer keypad: no screen; it types straight into the answer box ---------- */
const answerKeys=[['7','8','9','/'],['4','5','6','−'],['1','2','3','.'],['0','←','→','⌫']]
const keyName:Record<string,string>={'⌫':'Backspace','←':'Move cursor left','→':'Move cursor right','/':'Fraction bar','−':'Negative sign'}
/** Keys never take focus (pointerdown is cancelled), so the answer box keeps its cursor and the iPad keyboard stays hidden.
 *  Multiple-choice questions show the same keypad, switched off: there is nothing to type, and Desmos does any arithmetic. */
const keep=(e:{preventDefault:()=>void})=>e.preventDefault()
function Keypad({typedLabel,answerLocked,onAnswerKey,onCheck,canCheck,readOnly:viewOnly}:{typedLabel?:string;answerLocked:boolean;onAnswerKey:(k:string)=>void;onCheck:()=>void;canCheck:boolean;readOnly:boolean}){
 const choices=!typedLabel,readOnly=viewOnly||choices||answerLocked
 return <div className={`pcf-keypad pcf-answer-keypad ${choices?'pcf-keypad-off':''}`}>
  <p className="pcf-keypad-note">{choices?'This question has answer choices: tap one on the left. Need to calculate? Use the Desmos tab.':answerLocked?'Answer checked. Tap New problem to keep going.':'Typing into your answer box. Tap the box to move the cursor.'}</p>
  <div className="pcf-keys pcf-keys-answer">{answerKeys.flat().map(k=><button key={k} type="button" disabled={readOnly} onPointerDown={keep} onMouseDown={keep} className={`pcf-key ${/[0-9.]/.test(k)?'pcf-key-num':'pcf-key-op'}`} aria-label={keyName[k]??k} onClick={()=>onAnswerKey(k)}>{k}</button>)}</div>
  <div className="pcf-key-row"><button type="button" className="pcf-btn" disabled={readOnly} onPointerDown={keep} onMouseDown={keep} onClick={()=>onAnswerKey('clear')}>Clear</button><button type="button" className="pcf-btn pcf-btn-go pcf-btn-big" disabled={readOnly||!canCheck} onPointerDown={keep} onMouseDown={keep} onClick={onCheck}>Check answer</button></div>
  {!choices&&<p className="pcf-muted">Fractions are fine: type -3/4 as − 3 / 4.</p>}
 </div>
}

/* ---------- Rules sheet ---------- */
const rules:{id:RuleId;title:string;items:string[]}[]=[
 {id:'coordinate',title:'Midpoint and distance (1.1)',items:['Midpoint: $\\left(\\frac{x_1 + x_2}{2}, \\frac{y_1 + y_2}{2}\\right)$','Distance: $d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$','Simplify radicals: $\\sqrt{45} = \\sqrt{9 \\cdot 5} = 3\\sqrt{5}$.']},
 {id:'lines',title:'Lines (1.3)',items:['Slope: $m = \\frac{y_2 - y_1}{x_2 - x_1}$','Point-slope: $y - y_1 = m(x - x_1)$. Slope-intercept: $y = mx + b$.','Parallel lines: **same** slope. Perpendicular lines: **opposite reciprocal** slopes, e.g. $\\frac{2}{3}$ and $-\\frac{3}{2}$.']},
 {id:'piecewise',title:'Piecewise functions (1.4)',items:['Find the condition that is true for your x-value, then use **only** that piece.','Watch the endpoints: $<$ does not include the number, $\\le$ does.','In a story, read the conditions as limits, like "for hours over 40".']},
 {id:'domain',title:'Domain (1.4)',items:['Denominator: cannot be 0. Square root: radicand $\\ge 0$. Square root in a denominator: radicand $> 0$.','Polynomials and cube roots: all real numbers, $(-\\infty, \\infty)$.','Interval notation: $[$ includes, $($ excludes; $\\infty$ always gets $($.']},
 {id:'rate',title:'Average rate of change (1.5)',items:['$\\frac{f(x_2) - f(x_1)}{x_2 - x_1}$: the slope of the secant line.','Units: output units **per** input unit (feet per second).','Negative: decreasing on average. Positive: increasing on average.']},
 {id:'parents',title:'Parent functions (1.6)',items:['Constant $f(x) = c$, identity $f(x) = x$, absolute value $\\left|x\\right|$, square root $\\sqrt{x}$, squaring $x^2$, cubic $x^3$, reciprocal $\\frac{1}{x}$.','$\\sqrt{x}$: domain and range $[0, \\infty)$. $x^2$ and $\\left|x\\right|$: range $[0, \\infty)$. $\\frac{1}{x}$: domain and range $(-\\infty, 0) \\cup (0, \\infty)$.']},
 {id:'transformations',title:'Transformations (1.7)',items:['$g(x) = a\\,f(x - h) + k$','$x - h$ inside: right $h$. $x + h$ inside: left $h$.','$+k$ outside: up $k$. $-k$: down $k$.','$a < 0$: reflect in the x-axis. $|a| > 1$: vertical stretch. $0 < |a| < 1$: vertical shrink. $f(-x)$: reflect in the y-axis.']},
 {id:'symmetry',title:'Even and odd functions (1.5)',items:['Even: $f(-x) = f(x)$, symmetric about the y-axis.','Odd: $f(-x) = -f(x)$, symmetric about the origin.','Polynomials: all even powers (a constant counts) means even; all odd powers means odd; mixed means neither.']},
 {id:'combos',title:'Combinations and composition (1.8)',items:['$(f + g)(x) = f(x) + g(x)$, $(fg)(x) = f(x) \\cdot g(x)$','$f(g(x))$: find $g(x)$ first, then put it into $f$. Work from the inside out.','Usually $f(g(x)) \\ne g(f(x))$: order matters.']},
 {id:'inverse',title:'Inverse functions (1.9)',items:['$f$ has an inverse function only if it is one-to-one: it passes the **horizontal** line test.','To find $f^{-1}$: write $y = f(x)$, swap $x$ and $y$, solve for $y$.','Check: $f(f^{-1}(x)) = x$ and $f^{-1}(f(x)) = x$. The graphs are reflections in $y = x$.','The domain of $f^{-1}$ is the range of $f$.']},
]
export function RichText({text}:{text:string}){
 return <>{text.split(/(?<!\\)\$/).map((part,i)=>i%2?<Formula key={i}>{part}</Formula>:<span key={i}>{part.replace(/\\\$/g,'$').split('**').map((t,j)=>j%2?<strong key={j}>{t}</strong>:t)}</span>)}</>
}
function Rules({focus}:{focus:RuleId}){
 const ref=useRef<HTMLElement>(null),box=useRef<HTMLDivElement>(null)
 useEffect(()=>{const el=ref.current,b=box.current;if(el&&b)b.scrollTop=Math.max(0,el.offsetTop-b.offsetTop-8)},[focus])
 return <div className="pcf-rules" ref={box}>{rules.map(rule=><section key={rule.id} ref={rule.id===focus?ref:undefined} className={`pcf-rule ${rule.id===focus?'pcf-rule-focus':''}`}><h3>{rule.title}{rule.id===focus&&<span className="pcf-rule-flag">this question</span>}</h3><ul>{rule.items.map(item=><li key={item}><RichText text={item}/></li>)}</ul></section>)}</div>
}

export type ToolProps={tab:ToolTab;onTab:(tab:ToolTab)=>void;readOnly:boolean;revision:number
 desmos:unknown;onDesmos:(s:unknown)=>void;problemLatex?:string[]
 scratch:ScratchStroke[];onScratch:(s:ScratchStroke[])=>void;scratchKey:string
 typedLabel?:string;answerLocked:boolean;onAnswerKey:(k:string)=>void;onCheck:()=>void;canCheck:boolean
 rule:RuleId;save:ReactNode}
export default function Tools(p:ToolProps){
 return <section className="pcf-tools" aria-label="Your tools">
  <div className="pcf-tabs" role="tablist" aria-label="Tools">{toolTabs.map(t=><button key={t} type="button" role="tab" id={`pcf-tab-${t}`} aria-controls={`pcf-panel-${t}`} aria-selected={p.tab===t} tabIndex={p.tab===t?0:-1} className={`pcf-tab pcf-tab-${t}`} onClick={()=>p.onTab(t)}
   onKeyDown={e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;const i=toolTabs.indexOf(t),n=toolTabs[(i+(e.key==='ArrowRight'?1:toolTabs.length-1))%toolTabs.length];p.onTab(n);document.getElementById(`pcf-tab-${n}`)?.focus()}}>
   <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{icons[t]}</svg><span>{tabNames[t]}</span></button>)}</div>
  <div className={`pcf-tab-panel pcf-panel-${p.tab}`}>
   <div role="tabpanel" id="pcf-panel-desmos" aria-labelledby="pcf-tab-desmos" hidden={p.tab!=='desmos'}><DesmosTool saved={p.desmos} revision={p.revision} readOnly={p.readOnly} problem={p.problemLatex} onChange={p.onDesmos} visible={p.tab==='desmos'}/></div>
   <div role="tabpanel" id="pcf-panel-scratch" aria-labelledby="pcf-tab-scratch" hidden={p.tab!=='scratch'}><ScratchPad key={p.scratchKey} height={420} strokes={p.scratch} onStrokesChange={p.onScratch} readOnly={p.readOnly}/></div>
   <div role="tabpanel" id="pcf-panel-keypad" aria-labelledby="pcf-tab-keypad" hidden={p.tab!=='keypad'}><Keypad typedLabel={p.typedLabel} answerLocked={p.answerLocked} onAnswerKey={p.onAnswerKey} onCheck={p.onCheck} canCheck={p.canCheck} readOnly={p.readOnly}/></div>
   <div role="tabpanel" id="pcf-panel-rules" aria-labelledby="pcf-tab-rules" hidden={p.tab!=='rules'}>{p.tab==='rules'&&<Rules focus={p.rule}/>}</div>
   <div role="tabpanel" id="pcf-panel-save" aria-labelledby="pcf-tab-save" hidden={p.tab!=='save'}>{p.save}</div>
  </div>
 </section>
}
