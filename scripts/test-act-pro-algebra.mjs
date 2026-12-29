// ACT Pro Lab · Algebra: every generated answer is recomputed from the printed question, not from q.data.
import assert from 'node:assert/strict'
import katex from 'katex'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {proAlgebraQuestion as Q,proAlgebraDesmos,proAlgebraSkills,proAlgebraInfo,proAlgebraSkill,proAlgebraTitle} from '../src/lib/act-pro-algebra.ts'
import {roundCoach} from '../src/lib/preact-rounds-coach.ts'
assert.equal(proAlgebraSkills.length,5);assert.equal(roundCoach['act-pro-algebra'].length,5)
const near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b))
/** Small TeX calculator: + − × ÷, powers, fractions, roots, |…|, implied multiplication. -x^2 means -(x^2). */
function parse(tex){
 const t=tex.replace(/\\left|\\right|\\ /g,'').match(/\\[a-z]+|\\%|\d+(?:\.\d+)?|[a-zA-Z]|[-+*(){}^|]/g)??[];let i=0
 const eat=c=>{assert.equal(t[i],c,`${tex} at ${i}`);i++},inside=(open,close)=>{eat(open);const v=sum();eat(close);return v}
 const atom=()=>{const c=t[i]
  if(c==='(')return inside('(',')');if(c==='{')return inside('{','}');if(c==='|'){const v=inside('|','|');return o=>Math.abs(v(o))}
  i++;if(c==='\\frac'){const a=atom(),b=atom();return o=>a(o)/b(o)}if(c==='\\sqrt'){const a=atom();return o=>Math.sqrt(a(o))}
  if(/^\d/.test(c??'')){const n=Number(c);return ()=>n}assert(/^[a-zA-Z]$/.test(c??''),`${tex}: ${c}`);return o=>{assert(c in o,`${c} in ${tex}`);return o[c]}}
 const power=()=>{let a=atom();if(t[i]==='^'){i++;const b=atom(),a0=a;a=o=>a0(o)**b(o)}while(t[i]==='\\%'){i++;const a0=a;a=o=>a0(o)/100}return a}
 const signed=()=>{if(t[i]==='-'){i++;const a=signed();return o=>-a(o)}return power()}
 const product=()=>{let a=signed();for(;;){const c=t[i],a0=a;if(c==='\\cdot'||c==='*'){i++;const b=signed();a=o=>a0(o)*b(o)}else if(c==='\\div'){i++;const b=signed();a=o=>a0(o)/b(o)}else if(c&&/^(\(|\\frac|\\sqrt|\d|[a-zA-Z]$)/.test(c)){const b=power();a=o=>a0(o)*b(o)}else return a}}
 function sum(){let a=product();for(;;){const c=t[i],a0=a;if(c==='+'||c==='-'){i++;const b=product();a=c==='+'?o=>a0(o)+b(o):o=>a0(o)-b(o)}else return a}}
 const v=sum();assert.equal(i,t.length,`unread TeX in ${tex}`);return v
}
const cache=new Map(),calc=(tex,vars={})=>{let f=cache.get(tex);if(!f)cache.set(tex,f=parse(tex));return f(vars)}
const sides=(eq,vars)=>eq.split('=').map(s=>calc(s,vars))
const holds=(eq,vars)=>{const [l,r]=sides(eq,vars);return near(l,r)}
const num=c=>calc(c),list=c=>c.split(',\\ ').map(Number),nums=s=>(s.match(/\d+/g)??[]).map(Number)
const roots=(eq,lo=-80,hi=80)=>{const out=[];for(let x=lo;x<=hi;x++)if(holds(eq,{x}))out.push(x);return out}
/** [a,b,c] of ax+by=c */
const row=s=>{const [l,r]=s.split('=');const at=(x,y)=>calc(l,{x,y,k:0});return [at(1,0),at(0,1),Number(r)]}
const system=g=>g.replace('\\begin{cases}','').replace('\\end{cases}','').split('\\\\')
const cramer=([a,b,e],[c,d,f])=>{const D=a*d-b*c;return [(e*d-b*f)/D,(a*f-e*c)/D]}
const flat=s=>s.replace(/\*\*/g,'').replace(/\s+/g,'').toLowerCase(),mixed=new Map()
const pieces=line=>{const got=line.split('$').map((s,i)=>i%2?`$${s}$`:s.split('**').map(t=>/[a-z]{2}/i.test(t)?spanishText(t.trim()):t).join('')).join(''),want=spanishText(line);if(flat(got)!==flat(want))mixed.set(line.replace(/-?\d+/g,"#"),[line,want,got])}
const seen=proAlgebraSkills.map(()=>new Set()),letters=[0,0,0,0],math=new Set();let checked=0
for(let seed=1;seed<=250;seed++)for(let topic=0;topic<5;topic++)for(let version=0;version<12;version++){
 const q=Q(topic,version,seed),A=q.choices[q.answer],g=q.givens[0]??'',label=`${q.variant} ${q.prompt} ${g} → ${A} | ${q.choices.join(' | ')}`;checked++;seen[topic].add(q.variant);letters[q.answer]++
 assert.equal(new Set(q.choices).size,4,label);assert.equal(q.traps.length,4);q.traps.forEach((t,i)=>assert.equal(!!t,i!==q.answer,label));assert.equal(new Set(q.traps).size,4,label);assert.equal(q.hints.length,2);assert(q.formula?.tex)
 const everything=[q.prompt,...q.givens,...q.solution,...q.hints,...q.traps,...q.choices].join(' ');assert(!/NaN|undefined|Infinity|(^|[^\d.])1[xyks]|\+-|--|\+\+|\+0(?!\.)|\.\d{3,}/.test(everything),everything)
 const only=f=>q.choices.forEach((c,i)=>assert.equal(!!f(c),i===q.answer,`${label} choice ${c}`))
 const words=nums(q.prompt)
 switch(q.variant){
  case 'distribute-equation':case 'radical':case 'same-base':only(c=>holds(g,{x:num(c)}));break
  case 'inequality-flip':{const [,l,op,r]=g.match(/^(.*?)(<|>|\\le|\\ge)(.*)$/),cmp={'<':(a,b)=>a<b,'>':(a,b)=>a>b,'\\le':(a,b)=>a<=b,'\\ge':(a,b)=>a>=b}
   only(c=>{const [,o,k]=c.match(/^x(<|>|\\le|\\ge) (-?\d+)$/);for(let x=-30;x<=30;x+=.5)if(cmp[op](calc(l,{x}),Number(r))!==cmp[o](x,Number(k)))return false;return true});break}
  case 'absolute-value':case 'factor':{const all=roots(g);assert.equal(all.length,2,label);only(c=>String(list(c))===String(all));break}
  case 'solve-for-y':only(c=>[-3,2].every(x=>holds(g,{x,y:calc(c.slice(2),{x})})));break
  case 'choose-equation':{const [f,r]=/fee of|joining|sign up/.test(q.prompt)?words:[];assert(f&&r);only(c=>[1,2,7].every(x=>{let total=f;for(let i=0;i<x;i++)total+=r;return calc(c.slice(2),{x})===total}));break}
  case 'same-cost':{const [a,r,b,s]=words;only(c=>a+r*num(c)===b+s*num(c));break}
  case 'consecutive':{const S=words[0],odd=/odd/.test(q.prompt),big=/greatest/.test(q.prompt);only(c=>{const n=num(c),three=big?[n-4,n-2,n]:[n,n+2,n+4];return three.reduce((a,b)=>a+b)===S&&three.every(v=>v%2===(odd?1:0))});break}
  case 'at-most':{const [b,f,r]=words;only(c=>f+r*num(c)<=b&&f+r*(num(c)+1)>b);break}
  case 'eliminate':{const [,y]=cramer(...system(g).map(row));only(c=>near(num(c),y));break}
  case 'x-plus-y':{const [x,y]=cramer(...system(g).map(row));only(c=>near(num(c),x+y));break}
  case 'no-solution':{const [[a,b,e],[c,,f]]=system(g).map(row);only(k=>a*num(k)===b*c&&a*f!==c*e);break}
  case 'tickets':{const [A1,S1,N,R]=words;only(c=>A1*(N-num(c))+S1*num(c)===R);break}
  case 'leading-coefficient':{const pos=/positive/.test(q.prompt);only(c=>holds(g,{x:num(c)})&&(num(c)>0)===pos);let same=0;for(let i=-600;i<=600;i++)if(i&&holds(g,{x:i/60})&&(i>0)===pos)same++;assert.equal(same,1,label);break}
  case 'quadratic-formula':only(c=>['+','-'].every(s=>Math.abs(sides(g,{x:calc(c.replace('\\pm',s))})[0])<1e-9));break
  case 'one-solution':{const b=calc(g.split('=')[0],{x:1,k:0})-1;only(c=>b*b-4*num(c)===0);break}
  case 'extraneous':{const all=roots(g);assert.equal(all.length,1,label);only(c=>c===`$${all[0]}$ only`);const other=[...q.choices.join(' ').matchAll(/\$(-?\d+)\$/g)].map(m=>Number(m[1])).filter(v=>v!==all[0]);const [l,r]=g.split('=');assert(other.every(x=>near(calc(l,{x}),-calc(r,{x}))),label);break}
  case 'percent-change':{const [P,r]=words,up=/grows|earns/.test(q.prompt);only(c=>[1,2,3].every(t=>{let v=P;for(let i=0;i<t;i++)v+=(up?1:-1)*v*r/100;return near(calc(c,{t}),v)}));break}
  default:assert.fail(q.variant)
 }
 // every worked step that is a plain numeric equation must be true
 for(const line of [...q.solution,...q.hints,...q.traps])for(const m of line.split('$').filter((_,i)=>i%2)){
  if(!m.includes('=')||/[a-zA-Z]/.test(m.replace(/\\(cdot|div|sqrt|frac|%)/g,'')))continue
  const v=m.split('=').map(s=>calc(s));assert(v.every(s=>near(s,v[0])),`${m} in ${label}`)}
 // equations in x keep the right answer from line to line
 if(['distribute-equation','radical'].includes(q.variant))for(const line of q.solution)for(const m of line.split('$').filter((_,i)=>i%2))if(/=/.test(m))assert(holds(m,{x:num(A)}),`${m} in ${label}`)
 const n=Q(topic,version+1,seed);assert.notEqual(JSON.stringify([n.prompt,n.givens]),JSON.stringify([q.prompt,q.givens]),'next version differs')
 if(seed<=60){
  const tip=proAlgebraDesmos(q);for(const line of [q.prompt,...q.hints,...q.traps.filter(Boolean),q.formula.name,...q.solution,...(q.textChoices?q.choices:[]),...(tip?[tip.before,tip.after]:[])]){assert.notEqual(spanishText(line),line,`Spanish: ${line}`);pieces(line);assert.equal((line.match(/\*\*/g)??[]).length%2,0,line)}
  for(const t of [...q.givens,...(q.textChoices?[]:q.choices),q.formula.tex,...[q.prompt,...q.hints,...q.traps,...q.solution].flatMap(l=>l.split('$').filter((_,i)=>i%2)),...(tip?.type??[])])math.add(t)
 }
}
assert.equal(mixed.size,0,mixed.size+'\n'+[...mixed.values()].slice(0,60).map(v=>v.join('\n   ')).join('\n'))
for(const t of math)katex.renderToString(t,{throwOnError:true,strict:'error'})
assert.deepEqual(seen.map(s=>s.size),[4,4,4,4,4]);assert(letters.every(n=>n>checked*.12),String(letters))
for(const s of [proAlgebraTitle,proAlgebraSkill,...proAlgebraSkills,...proAlgebraInfo.map(i=>i.value),...roundCoach['act-pro-algebra'].flatMap(c=>[c.affirm,c.sense.title,...c.sense.steps]),'ALGEBRA','Need a hint?','Not now'])assert.notEqual(spanishText(s),s,s)
console.log(`PASS ${checked} ACT Pro Algebra questions recomputed from the printed problem; one correct choice each; ${math.size} formulas parse; answer letters A–D ${letters.join('/')}.`)
