'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {desmosScript} from '@/lib/desmos-config'
import {Math as Formula} from '@/components/Math'
import ScratchPad,{type ScratchStroke} from '../../graph-linear/ScratchPad'
import type {RuleId} from '@/lib/ap-precalc-eoc-review'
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
 return <div className="apc-desmos">
  <div className="apc-toolbar"><span>Graph it. Check it.</span>
   {problem&&problem.length>0&&<button type="button" className="apc-btn apc-btn-small" disabled={readOnly||status!=='ready'} onClick={()=>{const c=calc.current;if(!c)return;c.setBlank();c.setExpressions(problem.map((latex,i)=>({id:`eoc${i}`,latex})));c.setMathBounds({left:-10,right:10,bottom:-10,top:10});change.current(c.getState())}}>Put this problem in Desmos</button>}
   <button type="button" className="apc-btn apc-btn-small" disabled={readOnly||status!=='ready'} onClick={()=>{const c=calc.current;if(!c)return;c.setBlank();c.setMathBounds({left:-10,right:10,bottom:-10,top:10});change.current(c.getState())}}>Clear</button>
  </div>
  {status==='loading'&&<p role="status" className="apc-muted">Loading Desmos…</p>}
  {status==='failed'&&<div role="alert" className="apc-muted"><p>Desmos could not load. Your questions, scratch paper and keypad still work.</p><button type="button" className="apc-btn" onClick={()=>{setStatus('loading');setAttempt(n=>n+1)}}>Retry Desmos</button></div>}
  <div ref={el} className="apc-desmos-calc" data-no-translate aria-label="Desmos graphing calculator" style={readOnly?{pointerEvents:'none'}:undefined}/>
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
 return <div className={`apc-keypad apc-answer-keypad ${choices?'apc-keypad-off':''}`}>
  <p className="apc-keypad-note">{choices?'This question has answer choices: tap one on the left. Use Scratch to work it out.':answerLocked?'Answer checked. Tap New problem to keep going.':'Typing into your answer box. Tap the box to move the cursor.'}</p>
  <div className="apc-keys apc-keys-answer">{answerKeys.flat().map(k=><button key={k} type="button" disabled={readOnly} onPointerDown={keep} onMouseDown={keep} className={`apc-key ${/[0-9.]/.test(k)?'apc-key-num':'apc-key-op'}`} aria-label={keyName[k]??k} onClick={()=>onAnswerKey(k)}>{k}</button>)}</div>
  <div className="apc-key-row"><button type="button" className="apc-btn" disabled={readOnly} onPointerDown={keep} onMouseDown={keep} onClick={()=>onAnswerKey('clear')}>Clear</button><button type="button" className="apc-btn apc-btn-go apc-btn-big" disabled={readOnly||!canCheck} onPointerDown={keep} onMouseDown={keep} onClick={onCheck}>Check answer</button></div>
  {!choices&&<p className="apc-muted">Fractions are fine: type -3/4 as − 3 / 4.</p>}
 </div>
}

/* ---------- Rules sheet ---------- */
const rules:{id:RuleId;title:string;items:string[]}[]=[
 {id:'polynomials',title:'Polynomial sign and end behavior',items:['A polynomial can change sign only at its zeros. Mark the zeros, then test one input in each interval.','Odd multiplicity: the graph **crosses** the x-axis. Even multiplicity: it **touches** and turns back.','End behavior comes from the leading term $ax^n$: even $n$, both ends match; odd $n$, the ends are opposite. $a > 0$: $f(x) \\to \\infty$ as $x \\to \\infty$.','$\\le$ or $\\ge$: include the zeros with $[\\ ]$. $<$ or $>$: leave them out with $(\\ )$.']},
 {id:'division',title:'Polynomial division',items:['$\\frac{p(x)}{x - a} = q(x) + \\frac{r}{x - a}$, where $r$ is the remainder.','Synthetic division uses $a$, the **zero** of $x - a$: for $x + 3$, use $-3$.','Bring down the first coefficient, multiply by $a$, add to the next coefficient, and repeat. The last number is the remainder.']},
 {id:'graphs',title:'Increasing, decreasing and concavity',items:['Increasing: the graph rises from left to right. Relative maximum: $f$ changes from increasing to decreasing.','Concave up ($\\cup$): the rate of change is **increasing**. Concave down ($\\cap$): the rate of change is **decreasing**.','A point of inflection is where the concavity changes (and the rate of change has a maximum or minimum).']},
 {id:'zeros',title:'Zeros of polynomials',items:['A degree-$n$ polynomial has exactly $n$ complex zeros, counting multiplicity.','With real coefficients, non-real zeros come in conjugate pairs: if $a + bi$ is a zero, so is $a - bi$.','Real zeros are x-intercepts. Distinct means different: a repeated zero counts once.','Intermediate Value Theorem: if a continuous function changes sign between two inputs, it has a zero between them.']},
 {id:'rational',title:'Rational functions',items:['Factor first. A factor $(x - a)$ only in the denominator: **vertical asymptote** at $x = a$.','A factor that cancels completely (numerator multiplicity $\\ge$ denominator multiplicity): **hole**. Find the limit there by canceling, then substituting.','End behavior: numerator degree smaller, $r(x) \\to 0$; equal degrees, $r(x) \\to$ ratio of leading coefficients; numerator degree larger, $r(x) \\to \\pm\\infty$.','Sign charts: use zeros of the numerator **and** of the denominator. Points not in the domain are never included.']},
 {id:'transformations',title:'Transformations',items:['Additive: $f(x) + k$ moves the graph vertically by $k$; $f(x + h)$ moves it horizontally by $-h$.','Multiplicative: $a\\,f(x)$ is a vertical dilation by $a$ (negative $a$ also reflects); $f(bx)$ is a horizontal dilation by $\\frac{1}{b}$.','$g(x) = f(b(x - h))$: horizontal dilation by $\\frac{1}{b}$, then horizontal translation by $h$.','$g(x) = a\\,f(x) + k$: vertical dilation by $a$, then vertical translation by $k$.']},
 {id:'rates',title:'Rates of change',items:['Average rate of change on $[a, b]$: $\\frac{f(b) - f(a)}{b - a}$, in output units per input unit.','Over equal-length input intervals: constant rates of change → **linear**; rates of change that change by a constant amount → **quadratic**.','Piecewise situations: a constant rate is a straight segment; a stop is a horizontal segment; a faster rate is steeper.']},
 {id:'calculator',title:'Calculator section (questions 18–20)',items:['Desmos is open only on questions 18–20, as on the exam.','Zeros: graph the expression and tap where it crosses the x-axis. Vertical asymptotes come from zeros of the denominator.','Turning points: tap the top of a hill (relative maximum: increasing → decreasing) or the bottom of a valley (relative minimum: decreasing → increasing).','Give answers to three decimal places.']},
]
export function RichText({text}:{text:string}){
 return <>{text.split(/(?<!\\)\$/).map((part,i)=>i%2?<Formula key={i}>{part}</Formula>:<span key={i}>{part.replace(/\\\$/g,'$').split('**').map((t,j)=>j%2?<strong key={j}>{t}</strong>:t)}</span>)}</>
}
function Rules({focus}:{focus:RuleId}){
 const ref=useRef<HTMLElement>(null),box=useRef<HTMLDivElement>(null)
 useEffect(()=>{const el=ref.current,b=box.current;if(el&&b)b.scrollTop=Math.max(0,el.offsetTop-b.offsetTop-8)},[focus])
 return <div className="apc-rules" ref={box}>{rules.map(rule=><section key={rule.id} ref={rule.id===focus?ref:undefined} className={`apc-rule ${rule.id===focus?'apc-rule-focus':''}`}><h3>{rule.title}{rule.id===focus&&<span className="apc-rule-flag">this question</span>}</h3><ul>{rule.items.map(item=><li key={item}><RichText text={item}/></li>)}</ul></section>)}</div>
}

export type ToolProps={tab:ToolTab;onTab:(tab:ToolTab)=>void;readOnly:boolean;revision:number
 desmos:unknown;onDesmos:(s:unknown)=>void;problemLatex?:string[]
 scratch:ScratchStroke[];onScratch:(s:ScratchStroke[])=>void;scratchKey:string
 typedLabel?:string;answerLocked:boolean;onAnswerKey:(k:string)=>void;onCheck:()=>void;canCheck:boolean
 rule:RuleId;save:ReactNode
 /** Desmos is available only on the calculator section (questions 18–20), as on the exam. */
 desmosOpen:boolean}
export default function Tools(p:ToolProps){
 const tabs=toolTabs.filter(t=>t!=='desmos'||p.desmosOpen)
 return <section className="apc-tools" aria-label="Your tools">
  <div className="apc-tabs" role="tablist" aria-label="Tools">{toolTabs.map(t=>{const locked=t==='desmos'&&!p.desmosOpen
   return <button key={t} type="button" role="tab" id={`apc-tab-${t}`} aria-controls={`apc-panel-${t}`} aria-selected={p.tab===t} aria-disabled={locked||undefined} tabIndex={p.tab===t?0:-1} className={`apc-tab apc-tab-${t} ${locked?'apc-tab-locked':''}`} onClick={()=>p.onTab(t)}
   title={locked?'Desmos opens on the calculator section, questions 18–20':undefined}
   onKeyDown={e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;const i=tabs.indexOf(t),n=tabs[(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];p.onTab(n);document.getElementById(`apc-tab-${n}`)?.focus()}}>
   <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{icons[t]}</svg><span>{tabNames[t]}</span>{locked&&<span className="apc-lock" aria-hidden="true">🔒</span>}</button>})}</div>
  <div className={`apc-tab-panel apc-panel-${p.tab}`}>
   <div role="tabpanel" id="apc-panel-desmos" aria-labelledby="apc-tab-desmos" hidden={p.tab!=='desmos'}>{p.desmosOpen?<DesmosTool saved={p.desmos} revision={p.revision} readOnly={p.readOnly} problem={p.problemLatex} onChange={p.onDesmos} visible={p.tab==='desmos'}/>
    :<div className="apc-desmos-locked"><p><strong>No calculator on questions 1–17.</strong></p><p>On the exam, questions 1–17 are the no-calculator part. Desmos opens on questions 18–20, the calculator section. Use Scratch to work it out.</p></div>}</div>
   <div role="tabpanel" id="apc-panel-scratch" aria-labelledby="apc-tab-scratch" hidden={p.tab!=='scratch'}><ScratchPad key={p.scratchKey} height={420} strokes={p.scratch} onStrokesChange={p.onScratch} readOnly={p.readOnly}/></div>
   <div role="tabpanel" id="apc-panel-keypad" aria-labelledby="apc-tab-keypad" hidden={p.tab!=='keypad'}><Keypad typedLabel={p.typedLabel} answerLocked={p.answerLocked} onAnswerKey={p.onAnswerKey} onCheck={p.onCheck} canCheck={p.canCheck} readOnly={p.readOnly}/></div>
   <div role="tabpanel" id="apc-panel-rules" aria-labelledby="apc-tab-rules" hidden={p.tab!=='rules'}>{p.tab==='rules'&&<Rules focus={p.rule}/>}</div>
   <div role="tabpanel" id="apc-panel-save" aria-labelledby="apc-tab-save" hidden={p.tab!=='save'}>{p.save}</div>
  </div>
 </section>
}
