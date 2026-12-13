'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {desmosScript} from '@/lib/desmos-config'
import {Math as Formula} from '@/components/Math'
import ScratchPad,{type ScratchStroke} from '../../graph-linear/ScratchPad'
import type {RuleId} from '@/lib/eoc-a2-review'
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
 return <div className="eoc-desmos">
  <div className="eoc-toolbar"><span>Graph it. Check it.</span>
   {problem&&problem.length>0&&<button type="button" className="eoc-btn eoc-btn-small" disabled={readOnly||status!=='ready'} onClick={()=>{const c=calc.current;if(!c)return;c.setBlank();c.setExpressions(problem.map((latex,i)=>({id:`eoc${i}`,latex})));c.setMathBounds({left:-10,right:10,bottom:-10,top:10});change.current(c.getState())}}>Put this problem in Desmos</button>}
   <button type="button" className="eoc-btn eoc-btn-small" disabled={readOnly||status!=='ready'} onClick={()=>{const c=calc.current;if(!c)return;c.setBlank();c.setMathBounds({left:-10,right:10,bottom:-10,top:10});change.current(c.getState())}}>Clear</button>
  </div>
  {status==='loading'&&<p role="status" className="eoc-muted">Loading Desmos…</p>}
  {status==='failed'&&<div role="alert" className="eoc-muted"><p>Desmos could not load. Your questions, scratch paper and keypad still work.</p><button type="button" className="eoc-btn" onClick={()=>{setStatus('loading');setAttempt(n=>n+1)}}>Retry Desmos</button></div>}
  <div ref={el} className="eoc-desmos-calc" data-no-translate aria-label="Desmos graphing calculator" style={readOnly?{pointerEvents:'none'}:undefined}/>
 </div>
}

/* ---------- Calculator keypad (no eval: a small arithmetic parser) ---------- */
export function evaluate(source:string):number|null{
 const s=source.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/\s/g,'');let i=0
 const peek=()=>s[i]
 function expr():number{let v=termV();while(peek()==='+'||peek()==='-'){const o=s[i++];const w=termV();v=o==='+'?v+w:v-w}return v}
 function termV():number{let v=power();while(peek()==='*'||peek()==='/'||peek()==='('||peek()==='√'){const o=peek()==='*'||peek()==='/'?s[i++]:'*';const w=power();v=o==='*'?v*w:v/w}return v}
 function power():number{const b=unary();if(peek()==='^'){i++;return b**power()}return b}
 function unary():number{if(peek()==='-'){i++;return -unary()}if(peek()==='√'){i++;return Math.sqrt(unary())}return atom()}
 function atom():number{if(peek()==='('){i++;const v=expr();if(s[i++]!==')')throw Error();return v}const m=s.slice(i).match(/^\d*\.?\d+/);if(!m)throw Error();i+=m[0].length;return Number(m[0])}
 try{if(!s)return null;const v=expr();return i===s.length&&Number.isFinite(v)?v:null}catch{return null}
}
const keys=[['7','8','9','÷','('],['4','5','6','×',')'],['1','2','3','−','^'],['0','.','√','+','⌫']]
const answerKeys=[['7','8','9','/'],['4','5','6','−'],['1','2','3','.'],['0','←','→','⌫']]
const keyName:Record<string,string>={'⌫':'Backspace','←':'Move cursor left','→':'Move cursor right','√':'Square root','^':'Power','/':'Fraction bar','−':'Negative sign'}
/** Keys never take focus (pointerdown is cancelled), so the answer box keeps its cursor and the iPad keyboard stays hidden. */
const keep=(e:{preventDefault:()=>void})=>e.preventDefault()
function Keypad({line,onLine,typedLabel,answerLocked,onAnswerKey,onCheck,canCheck,readOnly:viewOnly}:{line:string;onLine:(v:string)=>void;typedLabel?:string;answerLocked:boolean;onAnswerKey:(k:string)=>void;onCheck:()=>void;canCheck:boolean;readOnly:boolean}){
 const readOnly=viewOnly||(!!typedLabel&&answerLocked)
 if(typedLabel)return <div className="eoc-keypad eoc-answer-keypad">
  <p className="eoc-keypad-note">{answerLocked?'Answer checked. Tap New problem to keep going.':'Typing into your answer box. Tap the box to move the cursor.'}</p>
  <div className="eoc-keys eoc-keys-answer">{answerKeys.flat().map(k=><button key={k} type="button" disabled={readOnly} onPointerDown={keep} onMouseDown={keep} className={`eoc-key ${/[0-9.]/.test(k)?'eoc-key-num':'eoc-key-op'}`} aria-label={keyName[k]??k} onClick={()=>onAnswerKey(k)}>{k}</button>)}</div>
  <div className="eoc-key-row"><button type="button" className="eoc-btn" disabled={readOnly} onPointerDown={keep} onMouseDown={keep} onClick={()=>onAnswerKey('clear')}>Clear</button><button type="button" className="eoc-btn eoc-btn-go eoc-btn-big" disabled={readOnly||!canCheck} onPointerDown={keep} onMouseDown={keep} onClick={onCheck}>Check answer</button></div>
  <p className="eoc-muted">Fractions are fine: type -3/4 as − 3 / 4.</p>
 </div>
 const result=evaluate(line),shown=result===null?'':String(Math.round(result*1e6)/1e6)
 return <div className="eoc-keypad">
  <div className="eoc-calc-screen" aria-live="polite"><span className="eoc-calc-line" data-no-translate>{line||' '}</span><span className="eoc-calc-result" data-no-translate>{shown?`= ${shown}`:' '}</span></div>
  <div className="eoc-keys">{keys.flat().map(k=><button key={k} type="button" disabled={readOnly} className={`eoc-key ${/[0-9.]/.test(k)?'eoc-key-num':'eoc-key-op'}`} aria-label={keyName[k]??k} onClick={()=>onLine(k==='⌫'?line.slice(0,-1):(line+k).slice(0,60))}>{k}</button>)}</div>
  <div className="eoc-key-row"><button type="button" className="eoc-btn" disabled={readOnly} onClick={()=>onLine('')}>Clear</button></div>
  <p className="eoc-muted">A calculator for arithmetic. This question uses answer choices, so pick a choice on the left.</p>
 </div>
}

/* ---------- Rules sheet ---------- */
const rules:{id:RuleId;title:string;items:string[]}[]=[
 {id:'inequality',title:'Inequalities',items:['Solve like an equation, but **flip the sign** when you multiply or divide by a negative number.','$<$ or $>$: open circle. $\\le$ or $\\ge$: closed circle.','"At most" / "no more than" means $\\le$. "At least" / "no less than" means $\\ge$.']},
 {id:'literal',title:'Equations and formulas',items:['Distribute first, then collect the variable terms on one side.','To solve a formula for a letter, undo the operations in reverse order: add/subtract first, then multiply/divide.','Whatever you do to one side, do to the **whole** other side.']},
 {id:'lines',title:'Slope and lines',items:['Slope: $m = \\frac{y_2 - y_1}{x_2 - x_1}$','Slope-intercept: $y = mx + b$, where $b$ is the y-intercept $(0, b)$.','Point-slope: $y - y_1 = m(x - x_1)$']},
 {id:'parallel',title:'Parallel and perpendicular',items:['Parallel lines: **same** slope.','Perpendicular lines: **opposite reciprocal** slopes, e.g. $\\frac{2}{3}$ and $-\\frac{3}{2}$.']},
 {id:'absolute',title:'Absolute value',items:['Isolate the absolute value first.','$|A| = c$, $c > 0$: $A = c$ or $A = -c$. $|A| = 0$: one solution. $|A| = $ negative: **no solution**.','$|A| < c$: $-c < A < c$ (between, "and").','$|A| > c$: $A < -c$ or $A > c$ ("or").']},
 {id:'functions',title:'Functions',items:['$f(3)$ means replace every $x$ with $(3)$.','Parent functions: linear $y = x$, quadratic $y = x^2$, cubic $y = x^3$, absolute value $y = |x|$.']},
 {id:'quadratics',title:'Parabolas',items:['Vertex form $y = a(x - h)^2 + k$: vertex $(h, k)$, axis of symmetry $x = h$.','$a > 0$ opens up (minimum). $a < 0$ opens down (maximum).','y-intercept: $f(0)$. x-intercepts: solve $f(x) = 0$ (factor).','Falling object: $h = -16t^2 + h_0$ feet. It lands when $h = 0$.']},
 {id:'transformations',title:'Transformations of f(x)',items:['$f(x) + k$: up $k$. $f(x) - k$: down $k$.','$f(x - h)$: right $h$. $f(x + h)$: left $h$.','$-f(x)$: reflect over the x-axis.','$a \\cdot f(x)$: vertical stretch ($a > 1$) or shrink ($0 < a < 1$).','Points on the x-axis do not move in a reflection over the x-axis or a vertical stretch.']},
 {id:'models',title:'Linear models',items:['Slope = rate of change: how much $y$ changes for **one** unit of $x$.','y-intercept = starting value (when $x = 0$).','To predict when $y$ reaches 0, set $y = 0$ and solve.']},
]
export function RichText({text}:{text:string}){
 return <>{text.split(/(?<!\\)\$/).map((part,i)=>i%2?<Formula key={i}>{part}</Formula>:<span key={i}>{part.replace(/\\\$/g,'$').split('**').map((t,j)=>j%2?<strong key={j}>{t}</strong>:t)}</span>)}</>
}
function Rules({focus}:{focus:RuleId}){
 const ref=useRef<HTMLElement>(null),box=useRef<HTMLDivElement>(null)
 useEffect(()=>{const el=ref.current,b=box.current;if(el&&b)b.scrollTop=Math.max(0,el.offsetTop-b.offsetTop-8)},[focus])
 return <div className="eoc-rules" ref={box}>{rules.map(rule=><section key={rule.id} ref={rule.id===focus?ref:undefined} className={`eoc-rule ${rule.id===focus?'eoc-rule-focus':''}`}><h3>{rule.title}{rule.id===focus&&<span className="eoc-rule-flag">this question</span>}</h3><ul>{rule.items.map(item=><li key={item}><RichText text={item}/></li>)}</ul></section>)}</div>
}

export type ToolProps={tab:ToolTab;onTab:(tab:ToolTab)=>void;readOnly:boolean;revision:number
 desmos:unknown;onDesmos:(s:unknown)=>void;problemLatex?:string[]
 scratch:ScratchStroke[];onScratch:(s:ScratchStroke[])=>void;scratchKey:string
 calcLine:string;onCalcLine:(v:string)=>void;typedLabel?:string;answerLocked:boolean;onAnswerKey:(k:string)=>void;onCheck:()=>void;canCheck:boolean
 rule:RuleId;save:ReactNode}
export default function Tools(p:ToolProps){
 return <section className="eoc-tools" aria-label="Your tools">
  <div className="eoc-tabs" role="tablist" aria-label="Tools">{toolTabs.map(t=><button key={t} type="button" role="tab" id={`eoc-tab-${t}`} aria-controls={`eoc-panel-${t}`} aria-selected={p.tab===t} tabIndex={p.tab===t?0:-1} className={`eoc-tab eoc-tab-${t}`} onClick={()=>p.onTab(t)}
   onKeyDown={e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;const i=toolTabs.indexOf(t),n=toolTabs[(i+(e.key==='ArrowRight'?1:toolTabs.length-1))%toolTabs.length];p.onTab(n);document.getElementById(`eoc-tab-${n}`)?.focus()}}>
   <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{icons[t]}</svg><span>{tabNames[t]}</span></button>)}</div>
  <div className={`eoc-tab-panel eoc-panel-${p.tab}`}>
   <div role="tabpanel" id="eoc-panel-desmos" aria-labelledby="eoc-tab-desmos" hidden={p.tab!=='desmos'}><DesmosTool saved={p.desmos} revision={p.revision} readOnly={p.readOnly} problem={p.problemLatex} onChange={p.onDesmos} visible={p.tab==='desmos'}/></div>
   <div role="tabpanel" id="eoc-panel-scratch" aria-labelledby="eoc-tab-scratch" hidden={p.tab!=='scratch'}><ScratchPad key={p.scratchKey} height={420} strokes={p.scratch} onStrokesChange={p.onScratch} readOnly={p.readOnly}/></div>
   <div role="tabpanel" id="eoc-panel-keypad" aria-labelledby="eoc-tab-keypad" hidden={p.tab!=='keypad'}><Keypad line={p.calcLine} onLine={p.onCalcLine} typedLabel={p.typedLabel} answerLocked={p.answerLocked} onAnswerKey={p.onAnswerKey} onCheck={p.onCheck} canCheck={p.canCheck} readOnly={p.readOnly}/></div>
   <div role="tabpanel" id="eoc-panel-rules" aria-labelledby="eoc-tab-rules" hidden={p.tab!=='rules'}>{p.tab==='rules'&&<Rules focus={p.rule}/>}</div>
   <div role="tabpanel" id="eoc-panel-save" aria-labelledby="eoc-tab-save" hidden={p.tab!=='save'}>{p.save}</div>
  </div>
 </section>
}
