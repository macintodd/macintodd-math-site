// ACT Pro Lab · Functions: every generated answer is recomputed from the printed question (or the drawn graph), not from q.data.
import assert from 'node:assert/strict'
import katex from 'katex'
import {calc} from './tex-calc.mjs'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {proFunctionsQuestion as Q,proFunctionsDesmos,proFunctionsSkills,proFunctionsInfo,proFunctionsSkill,proFunctionsTitle,curveY} from '../src/lib/act-pro-functions.ts'
import {roundCoach} from '../src/lib/preact-rounds-coach.ts'
assert.equal(proFunctionsSkills.length,5);assert.equal(roundCoach['act-pro-functions'].length,5)
const near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b))
const rhs=g=>g.slice(g.indexOf('=')+1),num=c=>calc(c),nums=s=>(s.match(/-?\d+/g)??[]).map(Number)
const cmp={'<':(a,b)=>a<b,'>':(a,b)=>a>b,'\\le':(a,b)=>a<=b,'\\ge':(a,b)=>a>=b}
/** "x\ge 3", "-4\le x<3" → test function */
const region=c=>{let m=c.match(/^([xy])(<|>|\\le|\\ge)\s*(-?\d+)$/);if(m)return x=>cmp[m[2]](x,Number(m[3]));m=c.match(/^(-?\d+)(<|\\le)\s*x(<|\\le)\s*(-?\d+)$/);assert(m,c);return x=>cmp[m[2]](Number(m[1]),x)&&cmp[m[3]](x,Number(m[4]))}
const grid=Array.from({length:161},(_,i)=>(i-80)/4)
const flat=s=>s.replace(/\*\*/g,'').replace(/\s+/g,'').toLowerCase(),mixed=new Map()
const pieces=line=>{const got=line.split('$').map((s,i)=>i%2?`$${s}$`:s.split('**').map(t=>/[a-z]{2}/i.test(t)?spanishText(t.trim()):t).join('')).join(''),want=spanishText(line);if(flat(got)!==flat(want))mixed.set(line.replace(/-?\d+/g,'#'),[line,want,got])}
const seen=proFunctionsSkills.map(()=>new Set()),letters=[0,0,0,0],spots={},math=new Set();let checked=0
for(let seed=1;seed<=250;seed++)for(let topic=0;topic<5;topic++)for(let version=0;version<12;version++){
 const q=Q(topic,version,seed),A=q.choices[q.answer],g=q.givens[0]??'',label=`${q.variant} ${q.prompt} ${q.givens} ${JSON.stringify(q.figure)??''} → ${A} | ${q.choices.join(' | ')}`;checked++;seen[topic].add(q.variant);letters[q.answer]++;(spots[q.variant]??=[0,0,0,0])[q.answer]++
 assert.equal(new Set(q.choices).size,4,label);q.traps.forEach((t,i)=>assert.equal(!!t,i!==q.answer,label));assert.equal(q.traps.length,4);assert.equal(new Set(q.traps).size,4,label);assert.equal(q.hints.length,2);assert(q.formula?.tex)
 const everything=[q.prompt,...q.givens,...q.solution,...q.hints,...q.traps,...q.choices].join(' ');assert(!/NaN|undefined|Infinity|(^|[^\d.])1[xyks](?!\w)|\+-|--|\+\+|\+0(?!\.)|\.\d{3,}/.test(everything),everything)
 const only=f=>q.choices.forEach((c,i)=>assert.equal(!!f(c),i===q.answer,`${label} choice ${c}`)),ask=Number(q.prompt.match(/f\((?:g\()?(-?\d+)\)/)?.[1])
 const f=x=>calc(rhs(g),{x}),gg=x=>calc(rhs(q.givens[1]),{x})
 switch(q.variant){
  case 'evaluate':only(c=>num(c)===f(ask));break
  case 'composition-value':only(c=>num(c)===f(gg(ask)));break
  case 'composition-rule':only(c=>[-2,1,5].every(x=>calc(c,{x})===f(gg(x))));break
  case 'find-input':{const v=Number(q.prompt.match(/f\(k\)=(-?\d+)/)[1]);only(c=>near(f(num(c)),v));break}
  case 'domain-root':{const inner=g.match(/\\sqrt\{(.*)\}$/)[1];only(c=>grid.every(x=>region(c)(x)===(calc(inner,{x})>=0)));break}
  case 'domain-fraction':{const [,top,bottom]=g.match(/\\frac\{(.*?)\}\{(.*)\}$/),bad=[];for(let x=-30;x<=30;x++)if(calc(bottom,{x})===0)bad.push(x);assert.equal(bad.length,2);assert(bad.every(x=>calc(top,{x})!==0));only(c=>String(c.split(',\\ ').map(Number))===String(bad));break}
  case 'range-vertex':{const ys=grid.map(f),lo=Math.min(...ys),hi=Math.max(...ys),up=f(20)>f(0)&&f(-20)>f(0);only(c=>{const r=region(c),edge=up?lo:hi;return r(edge)&&!r(edge+(up?-.5:.5))&&r(edge+(up?.5:-.5))});break}
  case 'domain-graph':{const [a,,b]=q.figure.points,[l,r]=q.figure.closed;assert.notEqual(l,r);only(c=>{const inR=region(c);return grid.every(x=>inR(x)===(x>a[0]&&x<b[0]||x===a[0]&&l||x===b[0]&&r))});break}
  case 'shift-equation':{const m=q.prompt.match(/(right|left) \$(\d+)\$ units and (up|down) \$(\d+)\$/),h=(m[1]==='right'?1:-1)*m[2],k=(m[3]==='up'?1:-1)*m[4],base=q.prompt.match(/\$y=(.*?)\$/)[1];only(c=>[-9,-4,-1,0,1,4,9].every(x=>{const a=calc(c.slice(2),{x:x+h}),b=calc(base,{x})+k;return Number.isNaN(b)?Number.isNaN(a):near(a,b)}));break}
  case 'shift-words':{const [,i,o]=g.match(/f\(x([+-]\d+)\)([+-]\d+)$/),h=-i,k=Number(o);only(c=>c===`${h>0?'Right':'Left'} $${Math.abs(h)}$, ${k>0?'up':'down'} $${Math.abs(k)}$`);break}
  case 'move-point':{const [a,b]=nums(q.prompt.match(/\((-?\d+,\\ -?\d+)\)/)[1].replace('\\ ','')),[,n,i]=q.prompt.match(/\$y=(-?\d*)f\(x([+-]\d+)\)\$/),N=n==='-'?-1:Number(n);only(c=>{const [x,y]=nums(c.replace('\\ ',''));return x+Number(i)===a&&y===N*b});break}
  case 'graph-equation':assert(Math.abs(q.figure.h)<=5&&Math.abs(q.figure.k)<=5);only(c=>grid.every(x=>near(calc(c.slice(2),{x}),curveY(q.figure,x))));break
  case 'piecewise':{const rules=g.match(/\{cases\}(.*)\\end/)[1].split('\\\\').map(s=>s.split(',&')),fit=rules.filter(([,r])=>region(r)(ask));assert.equal(fit.length,1);only(c=>num(c)===calc(fit[0][0],{x:ask}));break}
  case 'average-rate':{const [a,b]=[...q.prompt.matchAll(/x=(-?\d+)/g)].map(m=>Number(m[1]));only(c=>near(num(c),(f(b)-f(a))/(b-a)));break}
  case 'positive-graph':case 'negative-graph':{const s=/>0/.test(q.prompt)?1:-1;only(c=>grid.every(x=>region(c)(x)===(s*curveY(q.figure,x)>0)));break}
  case 'maximum-time':{let best=-1,top=-Infinity;for(let t=0;t<=20;t+=.25){const y=calc(rhs(g),{t});if(y>top){top=y;best=t}}only(c=>num(c)===best);break}
  case 'log-equation':{const [,b,inner,n]=g.match(/^\\log_\{(\d+)\}\((.*)\)=(\d+)$/);only(c=>calc(inner,{x:num(c)})===b**n);break}
  case 'log-product':case 'log-quotient':{const [u,v]=[...q.prompt.matchAll(/\\log_b [xy]=(\d+)/g)].map(m=>Number(m[1])),inner=q.prompt.match(/value of \$\\log_b (.*)\$\?/)[1];only(c=>near(num(c),Math.log2(calc(inner,{x:2**u,y:2**v}))));break}
  case 'arithmetic':{const t=nums(g),n=Number(q.prompt.match(/number \$(\d+)\$/)[1]),d=t[1]-t[0];assert(t.length===4&&t[3]-t[2]===d&&t[2]-t[1]===d);let v=t[0];for(let i=1;i<n;i++)v+=d;only(c=>num(c)===v);break}
  case 'geometric':{const t=nums(g);only(c=>t.every((v,i)=>calc(c,{n:i+1})===v));break}
  default:assert.fail(q.variant)
 }
 // every worked step that is a plain numeric equation must be true
 for(const line of [...q.solution,...q.hints,...q.traps])for(const m0 of line.split('$').filter((_,i)=>i%2)){
  const m=m0.replace(/^[fgkt](\([^=]*\))?=/,'').replace(/^t=/,'');if(!m.includes('=')||/[a-zA-Z<>]|\\[gln]e/.test(m.replace(/\\(cdot|div|sqrt|frac)/g,'')))continue
  const v=m.split('=').map(s=>calc(s));assert(v.every(s=>near(s,v[0])),`${m} in ${label}`)}
 // f(3)=… and g(3)=… in a step must match the given rule
 if(/evaluate|composition-value|average-rate/.test(q.variant))for(const line of [...q.solution,...q.hints])for(const [,name,at,v] of line.matchAll(/\b([fg])\((-?\d+)\)=(-?\d+)(?=\$)/g))assert.equal(calc(rhs(q.givens[name==='g'?1:0]),{x:Number(at)}),Number(v),`${line} in ${label}`)
 const n=Q(topic,version+1,seed);assert.notEqual(JSON.stringify([n.prompt,n.givens,n.figure]),JSON.stringify([q.prompt,q.givens,q.figure]),'next version differs')
 if(seed<=60){
  const tip=proFunctionsDesmos(q);for(const line of [q.prompt,...q.hints,...q.traps.filter(Boolean),q.formula.name,...q.solution,...(q.textChoices?q.choices:[]),...(tip?[tip.before,tip.after]:[])]){assert.notEqual(spanishText(line),line,`Spanish: ${line}`);pieces(line);assert.equal((line.match(/\*\*/g)??[]).length%2,0,line)}
  for(const t of [...q.givens,...(q.textChoices?[]:q.choices),q.formula.tex,...[q.prompt,...q.hints,...q.traps,...q.solution,...(q.textChoices?q.choices:[])].flatMap(l=>l.split('$').filter((_,i)=>i%2)),...(tip?.type??[])])math.add(t)
 }
}
assert.equal(mixed.size,0,mixed.size+'\n'+[...mixed.values()].map(v=>v.join('\n   ')).join('\n'))
for(const t of math)katex.renderToString(t,{throwOnError:true,strict:'error'})
assert.deepEqual(seen.map(s=>s.size),[4,4,4,5,5]);assert(letters.every(n=>n>checked*.12),String(letters))
for(const s of [proFunctionsTitle,proFunctionsSkill,...proFunctionsSkills,...proFunctionsInfo.map(i=>i.value),...roundCoach['act-pro-functions'].flatMap(c=>[c.affirm,c.sense.title,...c.sense.steps]),'FUNCTIONS','A graph on a grid from negative 8 to 8'])assert.notEqual(spanishText(s),s,s)
// no kind of question may favor one letter
for(const [k,n] of Object.entries(spots)){const all=n.reduce((a,b)=>a+b);assert(all<60||n.every(x=>x>all*.1&&x<all*.45),`${k} answer letters ${n}`)}
console.log(`PASS ${checked} ACT Pro Functions questions recomputed from the printed problem; one correct choice each; ${math.size} formulas parse; answer letters A–D ${letters.join('/')}.`)
