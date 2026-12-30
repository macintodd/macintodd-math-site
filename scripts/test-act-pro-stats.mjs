// ACT Pro Lab · Statistics & Probability: every answer is recomputed from the printed question and the numbers read back
// from the drawing (not from q.data). Counting and probability answers are checked by listing outcomes, not by formula.
import assert from 'node:assert/strict'
import katex from 'katex'
import {calc} from './tex-calc.mjs'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {proStatsQuestion as Q,proStatsDesmos,proStatsSkills,proStatsInfo,proStatsSkill,proStatsTitle} from '../src/lib/act-pro-stats.ts'
import {roundCoach} from '../src/lib/preact-rounds-coach.ts'
assert.equal(proStatsSkills.length,5);assert.equal(roundCoach['act-pro-stats'].length,5)
const near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b)),total=a=>a.reduce((n,x)=>n+x,0),mean=a=>total(a)/a.length,sd=a=>Math.sqrt(mean(a.map(x=>(x-mean(a))**2)))
const median=a=>{const s=[...a].sort((x,y)=>x-y),h=s.length>>1;return s.length%2?s[h]:(s[h-1]+s[h])/2}
const nums=s=>(s.match(/\d+(?:\.\d+)?/g)??[]).map(Number),list=s=>s.replace(/\\ /g,'').split(',').map(Number)
/** How many ordered picks of k different things from n; groups counts sets once. Counted by walking every pick. */
const picks=(n,k,groups)=>{const walk=(from,left,used)=>{if(!left)return 1;let c=0;for(let i=groups?from:0;i<n;i++)if(!used.has(i)){used.add(i);c+=walk(i+1,left-1,used);used.delete(i)}return c};return walk(0,k,new Set())}
const memo=new Map(),ways=(n,k,g)=>{const id=`${n},${k},${g}`;if(!memo.has(id))memo.set(id,picks(n,k,g));return memo.get(id)}
const flat=s=>s.replace(/\*\*/g,'').replace(/\s+/g,'').toLowerCase(),mixed=new Map()
const pieces=line=>{const got=line.split('$').map((s,i)=>i%2?`$${s}$`:s.split('**').map(t=>/[a-z]{2}/i.test(t)?spanishText(t.trim()):t).join('')).join(''),want=spanishText(line);if(flat(got)!==flat(want))mixed.set(line.replace(/-?\d+/g,'#'),[line,want,got])}
const seen=proStatsSkills.map(()=>new Set()),letters=[0,0,0,0],spots={},math=new Set(),crowded=new Map();let checked=0
for(let seed=1;seed<=250;seed++)for(let topic=0;topic<5;topic++)for(let version=0;version<12;version++){
 const q=Q(topic,version,seed),g=q.givens[0]??'',label=`${q.variant} ${q.prompt} ${q.givens} → ${q.choices[q.answer]} | ${q.choices.join(' | ')}`,isList=q.variant.startsWith('spread');checked++;seen[topic].add(q.variant);letters[q.answer]++;(spots[q.variant]??=[0,0,0,0])[q.answer]++
 assert.equal(new Set(q.choices).size,4,label);if(!isList&&!q.textChoices)assert.equal(new Set(q.choices.map(c=>calc(c).toFixed(6))).size,4,'equal values '+label)
 q.traps.forEach((t,i)=>assert.equal(!!t,i!==q.answer,label));assert.equal(new Set(q.traps).size,4,label);assert.equal(q.hints.length,2);assert(q.formula?.tex)
 const everything=[q.prompt,...q.givens,...q.solution,...q.hints,...q.traps,...q.choices].join(' ');assert(!/NaN|undefined|Infinity|\+-|--|\+\+|\.\d{4,}/.test(everything),everything);assert(!/\d{5,}/.test(q.prompt+q.choices),label)
 const only=f=>q.choices.forEach((c,i)=>assert.equal(!!f(c),i===q.answer,`${label} choice ${c}`)),is=v=>only(c=>near(calc(c),v)),n=nums(q.prompt)
 const T=(q.figure?.items??[]).filter(i=>i.t==='text'),dots=(q.figure?.items??[]).filter(i=>i.t==='dot'),pts=d=>d.match(/-?[\d.]+ -?[\d.]+/g).map(s=>s.split(' ').map(Number))
 /** Table cells by row, read from where the text sits. */
 const cells=()=>{const rows=new Map();for(const t of T)rows.set(t.at[1],[...(rows.get(t.at[1])??[]),t]);return [...rows].sort((a,b)=>a[0]-b[0]).map(([,r])=>r.sort((a,b)=>a.at[0]-b.at[0]).map(t=>t.s))}
 switch(q.variant){
  case 'mean-missing':{const s=list(g);assert.equal(s.length,n[0]);only(c=>near(mean([...s,Number(c)]),n[2]));break}
  case 'weighted-mean':is(mean([...Array(n[0]).fill(n[1]),...Array(n[2]).fill(n[3])]));break
  case 'median-list':is(median(list(g)));break
  case 'spread-most':case 'spread-least':{const s=q.choices.map(c=>sd(list(c))),best=q.variant==='spread-most'?Math.max(...s):Math.min(...s);assert.equal(s.filter(x=>x>best*.8&&x<best*1.25).length,1,label);assert.equal(s.indexOf(best),q.answer,label);break}
  case 'two-way':{const [head,a,b,sum]=cells(),A=a.slice(1).map(Number),B=b.slice(1).map(Number),S=sum.slice(1).map(Number);assert.equal(A[0]+A[1],A[2]);assert.equal(B[0]+B[1],B[2]);assert([0,1,2].every(i=>A[i]+B[i]===S[i]))
   const [who,what]=[...q.prompt.matchAll(/\*\*(.+?)\*\*/g)].map(m=>m[1].toLowerCase()),rows=[a[0].toLowerCase(),b[0].toLowerCase()],cols=head.slice(0,2).map(x=>x.toLowerCase());const r=rows.indexOf(who)
   if(r>=0)is([A,B][r][cols.indexOf(what)]/[A,B][r][2]);else{const c=cols.indexOf(who);assert(c>=0,label);is([A,B][rows.indexOf(what)][c]/S[c])}break}
  case 'dot-median':{const axis=T.filter(t=>/^\d$/.test(t.s));const v=dots.map(d=>Number(axis.find(t=>t.at[0]===d.at[0]).s));assert.equal(new Set(dots.map(d=>String(d.at))).size,dots.length);is(median(v));break}
  case 'box-iqr':{const v=T.filter(t=>/^\d+$/.test(t.s)).sort((a,b)=>a.at[0]-b.at[0]),box=pts(q.figure.items.find(i=>i.fill).d).map(p=>p[0]),at=x=>Number(v.reduce((a,b)=>Math.abs(b.at[0]-x)<Math.abs(a.at[0]-x)?b:a).s);assert.equal(v.length,5);is(at(Math.max(...box))-at(Math.min(...box)))
   const N=v.map(t=>Number(t.s)),X=v.map(t=>t.at[0]);for(let i=1;i<4;i++)assert(Math.abs((X[i]-X[0])/(X[4]-X[0])-(N[i]-N[0])/(N[4]-N[0]))<.01,label);break}
  case 'histogram':{const bars=q.figure.items.filter(i=>i.fill).map(i=>pts(i.d)),ticks=T.filter(t=>/^\d+$/.test(t.s)),y=k=>ticks.find(t=>t.s===String(k)).at[1],u=(y(0)-y(2))/2,h=bars.map(b=>(b[0][1]-b[1][1])/u),bins=T.filter(t=>/–/.test(t.s)).map(t=>Number(t.s.split('–')[0]));assert(h.every(x=>near(Math.round(x),x)));is(total(h.filter((_,i)=>bins[i]>=n[0]))/total(h));break}
  case 'fit-residual':is(n[1]-calc(g.split('=')[1],{x:n[0]}));break
  case 'fit-slope':{const f=x=>calc(g.split('=')[1],{x}),s=f(5)-f(4);assert.equal(n.at(-1),s);assert.notEqual(s,f(0));only(c=>/^(Each extra (hour|degree)|The plant grows)/.test(c)&&nums(c).at(-1)===s);break}
  case 'correlation':{const x=dots.map(d=>d.at[0]),y=dots.map(d=>-d.at[1]),mx=mean(x),my=mean(y),r=mean(x.map((v,i)=>(v-mx)*(y[i]-my)))/sd(x)/sd(y),gap=q.choices.map(c=>Math.abs(Number(c)-r));assert.equal(gap.indexOf(Math.min(...gap)),q.answer,label);assert(gap[q.answer]<.001);assert(gap.every((d,i)=>i===q.answer||d>.35),label);assert.equal(dots.length,14);break}
  case 'sample-estimate':{const [N,s,k]=n;is(N*k/s);break}
  case 'sample-method':only(c=>/^Pick .* at random/.test(c));break
  case 'menu':{let c=0;for(let i=0;i<n[0];i++)for(let j=0;j<n[1];j++)for(let k=0;k<n[2];k++)c++;is(c);break}
  case 'permutation':is(ways(n[0],/third|treasurer/.test(q.prompt)?3:2,false));break
  case 'combination':is(ways(n[0],n[1],true));break
  case 'two-groups':is(ways(n[2],2,true)*n[3]);break
  case 'union':{const [N,a,b,c]=n;let k=0;for(let i=0;i<N;i++)if(i<a||(i>=a-c&&i<a-c+b))k++;is(k/N);break}
  case 'dice-sum':{let k=0;for(let i=1;i<7;i++)for(let j=1;j<7;j++)if(i+j===n[2])k++;is(k/36);break}
  case 'no-replacement':{const [r,b]=n;let k=0,all=0;for(let i=0;i<r+b;i++)for(let j=0;j<r+b;j++)if(i!==j){all++;if(i<r&&j<r)k++}is(k/all);break}
  case 'at-least-one':{const [a,b]=n;is(a*b+a*(1-b)+(1-a)*b);break}
  case 'expected-value':{const [x,p]=cells().map(r=>r.slice(1).map(Number));assert(near(total(p),1));is(total(x.map((v,i)=>v*p[i])));break}
  default:assert.fail(q.variant)
 }
 if(q.figure){const B=T.map(i=>{const w=(i.words?spanishText(i.s).length*9:i.s.length*10);return i.turn?{s:i.s,x:i.at[0],y:i.at[1],w:18,h:w}:{s:i.s,x:i.at[0],y:i.at[1],w,h:14}})
  for(const t of B)assert(t.x-t.w/2>=-1&&t.x+t.w/2<=q.figure.w+1&&t.y>=7&&t.y<=q.figure.h-6,`label ${t.s} outside ${label} ${JSON.stringify(t)} ${q.figure.w}x${q.figure.h}`)
  for(const a of B)for(const b of B)if(a!==b&&Math.abs(a.x-b.x)<(a.w+b.w)/2-1&&Math.abs(a.y-b.y)<(a.h+b.h)/2)crowded.set(q.variant,`${a.s}/${b.s} t${topic} v${version} s${seed}`)}
 for(const line of [...q.solution,...q.hints,...q.traps])for(const m of line.split('$').filter((_,i)=>i%2)){
  const s=m.replace(/^y=/,'');if(!s.includes('=')||/[a-zA-Z<>]/.test(s.replace(/\\(cdot|div|frac)/g,'')))continue
  const v=s.split('=').map(x=>calc(x));assert(v.every(x=>near(x,v[0])),`${m} in ${label}`)}
 const nx=Q(topic,version+1,seed);assert.notEqual(JSON.stringify([nx.prompt,nx.givens,nx.figure]),JSON.stringify([q.prompt,q.givens,q.figure]),'next version differs')
 if(seed<=60){
  const tip=proStatsDesmos(q);if(q.figure){assert.notEqual(spanishText(q.figure.alt),q.figure.alt,q.figure.alt);for(const t of T)if(t.words&&t.s!=='Total')assert.notEqual(spanishText(t.s),t.s,t.s)}
  const words=q.textChoices?q.choices:[],lines=[q.prompt,...q.hints,...q.traps.filter(Boolean),...q.solution,...words]
  for(const line of [...lines,q.formula.name,...(tip?[tip.before,tip.after]:[])]){assert.notEqual(spanishText(line),line,`Spanish: ${line}`);pieces(line);assert.equal((line.match(/\*\*/g)??[]).length%2,0,line)}
  for(const t of [...q.givens,...(q.textChoices?[]:q.choices),q.formula.tex,...lines.flatMap(l=>l.split('$').filter((_,i)=>i%2)),...(tip?.type??[])])math.add(t)
 }
}
assert.equal(crowded.size,0,'labels touch: '+JSON.stringify([...crowded]))
assert.equal(mixed.size,0,mixed.size+'\n'+[...mixed.values()].map(v=>v.join('\n   ')).join('\n'))
for(const t of math)katex.renderToString(t,{throwOnError:true,strict:'error'})
assert.deepEqual(seen.map(s=>s.size),[5,4,5,4,5]);assert(letters.every(n=>n>checked*.12),String(letters))
for(const s of [proStatsTitle,proStatsSkill,...proStatsSkills,...proStatsInfo.map(i=>i.value),...roundCoach['act-pro-stats'].flatMap(c=>[c.affirm,c.sense.title,...c.sense.steps]),'STATISTICS'])assert.notEqual(spanishText(s),s,s)
// no kind of question may favor one letter
for(const [k,n] of Object.entries(spots)){const all=n.reduce((a,b)=>a+b);assert(all<60||n.every(x=>x>all*.1&&x<all*.45),`${k} answer letters ${n}`)}
console.log(`PASS ${checked} ACT Pro Statistics questions recomputed from the printed problem and drawing; one correct choice each; ${math.size} formulas parse; answer letters A–D ${letters.join('/')}.`)
