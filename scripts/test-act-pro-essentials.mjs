// ACT Pro Lab · Integrating Essential Skills: every answer is recomputed from the printed question (not from the generator),
// most of them by checking the story forward: take the answer, act out the problem, and see if the printed numbers come back.
import assert from 'node:assert/strict'
import katex from 'katex'
import {calc} from './tex-calc.mjs'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {proEssentialsQuestion as Q,proEssentialsDesmos,proEssentialsSkills} from '../src/lib/act-pro-essentials.ts'
import {roundCoach} from '../src/lib/preact-rounds-coach.ts'
assert.equal(proEssentialsSkills.length,5);assert.equal(roundCoach['act-pro-essentials'].length,5)
const near=(a,b)=>Math.abs(a-b)<=1e-7*Math.max(1,Math.abs(a),Math.abs(b))
const flat=s=>s.replace(/\*\*/g,'').replace(/\s+/g,'').toLowerCase(),mixed=new Map()
const pieces=line=>{const got=line.split('$').map((s,i)=>i%2?`$${s}$`:s.split('**').map(t=>/[a-z]{2}/i.test(t)?spanishText(t.trim()):t).join('')).join(''),want=spanishText(line);if(flat(got)!==flat(want))mixed.set(line.replace(/-?\d+/g,'#'),[line,want,got])}
const seen=proEssentialsSkills.map(()=>new Set()),letters=[0,0,0,0],spots={},math=new Set();let checked=0
for(let seed=1;seed<=250;seed++)for(let topic=0;topic<5;topic++)for(let version=0;version<12;version++){
 const q=Q(topic,version,seed),label=`${q.variant} ${q.prompt} → ${q.choices[q.answer]} | ${q.choices.join(' | ')}`;checked++;seen[topic].add(q.variant);letters[q.answer]++;(spots[q.variant]??=[0,0,0,0])[q.answer]++
 const value=c=>calc(c.replace('\\%',''));assert.equal(new Set(q.choices.map(c=>value(c).toFixed(6))).size,4,'equal values '+label)
 q.traps.forEach((t,i)=>assert.equal(!!t,i!==q.answer,label));assert.equal(new Set(q.traps).size,4,label);assert.equal(q.hints.length,2);assert(q.formula?.tex)
 const everything=[q.prompt,...q.solution,...q.hints,...q.traps,...q.choices].join(' ');assert(!/NaN|undefined|Infinity|\+-|--|\+\+|\.\d{4,}/.test(everything),everything);assert(!/\d{5,}/.test(q.prompt+q.choices),label)
 const n=q.prompt.split('$').filter((_,i)=>i%2).map(m=>calc(m.replace('\\%',''))),only=f=>q.choices.forEach((c,i)=>assert.equal(!!f(value(c)),i===q.answer,`${label} choice ${c}`))
 switch(q.variant){
  case 'discount-tax':{const [P,d,t]=n;only(v=>near(v,(P-P*d/100)+(P-P*d/100)*t/100));break}
  case 'before-increase':{const [r,V]=n;only(v=>near(v+v*r/100,V));break}
  case 'percent-up':{const [A,B]=n;only(v=>near(A+A*v/100,B));break}
  case 'percent-down':{const [A,B]=n;only(v=>near(A-A*v/100,B));break}
  case 'average-speed':{const [d1,r1,d2,r2]=n;only(v=>near(v*(d1/r1+d2/r2),d1+d2));break}
  case 'parts-per-hour':{const [x,k,h]=n;let made=0;for(let t=k;t<=60*h;t+=k)made+=x;only(v=>v===made);break}
  case 'gas-cost':{const [D,M,c]=n;only(v=>near(v/c*M,2*D));break}
  case 'ratio-difference':{const [a,b,N]=n;const J=N*a/(a+b),S=N-J;assert(Number.isInteger(J)&&near(J/S,a/b));only(v=>v===S-J);break}
  case 'map-scale':{const [s,M,w]=n;only(v=>near(v/w,M/s));break}
  case 'recipe':{const [c,k,N]=n;only(v=>near(v/N,c/k));break}
  case 'carpet':{const [L,W,c]=n;let tiles=0;for(let i=0;i<L;i+=3)for(let j=0;j<W;j+=3)tiles++;only(v=>v===tiles*c);break}
  case 'path':{const [L,W,w]=n;let cells=0;for(let i=-w;i<L+w;i++)for(let j=-w;j<W+w;j++)if(i<0||j<0||i>=L||j>=W)cells++;only(v=>v===cells);const t=q.figure.items.filter(i=>i.t==='text').map(i=>i.s);assert.deepEqual(t.slice(1),[String(L),String(W)]);break}
  case 'fill-tank':{const [l,w,h,f,r]=n;only(v=>near(l*w*h*f+r*v,l*w*h));break}
  case 'drop-lowest':{const [k,M,L]=n;only(v=>near(v*(k-1)+L,k*M));assert(L<M);break}
  case 'gas-tank':{const [a,g,c]=n;only(v=>near(v*a-g,v*c));break}
  case 'money-left':{const [a,b,X]=n;only(v=>{const left=v-v*a;return near(left-left*b,X)});break}
  default:assert.fail(q.variant)
 }
 for(const line of [...q.solution,...q.hints,...q.traps])for(const m of line.split('$').filter((_,i)=>i%2)){
  if(!m.includes('=')||/[a-zA-Z<>]/.test(m.replace(/\\(cdot|div|frac)/g,'')))continue
  const v=m.split('=').map(x=>calc(x));assert(v.every(x=>near(x,v[0])),`${m} in ${label}`)}
 const nx=Q(topic,version+1,seed);assert.notEqual(nx.prompt,q.prompt,'next version differs')
 if(q.figure)for(const t of q.figure.items.filter(i=>i.t==='text'))assert(t.at[0]>12&&t.at[1]>10&&t.at[0]<q.figure.w-12&&t.at[1]<q.figure.h-8,label)
 if(seed<=60){
  const tip=proEssentialsDesmos(q);if(q.figure){assert.notEqual(spanishText(q.figure.alt),q.figure.alt);assert.notEqual(spanishText('pool'),'pool')}
  assert(tip?.type.length,label);for(const t of tip.type)calc(t)
  const lines=[q.prompt,...q.hints,...q.traps.filter(Boolean),...q.solution]
  for(const line of [...lines,q.formula.name,tip.before,tip.after]){assert.notEqual(spanishText(line),line,`Spanish: ${line}`);pieces(line);assert.equal((line.match(/\*\*/g)??[]).length%2,0,line)}
  for(const t of [...q.choices,q.formula.tex,...lines.flatMap(l=>l.split('$').filter((_,i)=>i%2)),...tip.type])math.add(t)
 }
}
assert.equal(mixed.size,0,mixed.size+'\n'+[...mixed.values()].map(v=>v.join('\n   ')).join('\n'))
for(const t of math)katex.renderToString(t,{throwOnError:true,strict:'error'})
assert.deepEqual(seen.map(s=>s.size),[4,3,3,3,3]);assert(letters.every(n=>n>checked*.2),String(letters))
for(const s of [...proEssentialsSkills,...roundCoach['act-pro-essentials'].flatMap(c=>[c.affirm,c.sense.title,...c.sense.steps])])assert.notEqual(spanishText(s),s,s)
for(const [k,n] of Object.entries(spots)){const all=n.reduce((a,b)=>a+b);assert(all<60||n.every(x=>x>all*.1&&x<all*.45),`${k} answer letters ${n}`)}
console.log(`PASS ${checked} ACT Pro essential-skills questions recomputed from the printed problem; one correct choice each; ${math.size} formulas parse; answer letters A–D ${letters.join('/')}.`)
