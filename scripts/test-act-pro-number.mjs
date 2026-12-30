// ACT Pro Lab · Number & Quantity: every generated answer is recomputed from the printed question, not from q.data.
import assert from 'node:assert/strict'
import katex from 'katex'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {proNumberQuestion as Q,proNumberDesmos,proNumberSkills,proNumberInfo} from '../src/lib/act-pro-number.ts'
import {proModules} from '../src/lib/act-pro.ts'
import {roundCoach} from '../src/lib/preact-rounds-coach.ts'
assert.equal(proNumberSkills.length,5);assert.equal(roundCoach['act-pro-number'].length,5);assert.equal(proModules.length,6)
const near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b))
// numeric value of an exponent/radical expression at x
const frac=/\\frac\{([^{}]+)\}\{([^{}]+)\}/g
const value=(tex,x)=>{let js=tex.replace(/\\left|\\right/g,'').replace(/\\tfrac/g,'\\frac').replace(frac,'(($1)/($2))').replace(/\\sqrt\[(\d)\]\{x\^\{(\d+)\}\}/g,'((x**$2)**(1/$1))').replace(/\\sqrt\{x\^\{(\d+)\}\}/g,'((x**$1)**(1/2))').replace(/\\sqrt\{(\d+)\}/g,'($1**0.5)').replace(/\^\{/g,'**(').replace(/\}/g,')').replace(/(\d)x/g,'$1*x').replace(/(\d|^)\(\((\d+\)\/)/g,'$1(($2');return Function('x',`return ${js}`)(x)}
const ctext=s=>{if(!s.endsWith('i'))return [Number(s),0];const m=s.match(/^(-?\d+(?=[+-]))?([+-]?\d*)i$/);assert(m,`complex ${s}`);return [Number(m[1]??0),/\d/.test(m[2])?Number(m[2]):m[2]==='-'?-1:1]}
const mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c]
const matrices=s=>[...s.matchAll(/\\begin\{bmatrix\}(-?\d+)&(-?\d+)\\\\(-?\d+)&(-?\d+)\\end\{bmatrix\}/g)].map(m=>m.slice(1).map(Number))
const scis=s=>[...s.matchAll(/([\d.]+)\\times 10\^\{(-?\d+)\}/g)].map(m=>[Number(m[1]),Number(m[2])])
const vecs=s=>[...s.matchAll(/\\langle (-?\d+),\\,(-?\d+)\\rangle/g)].map(m=>m.slice(1).map(Number))
// The page translates one text node at a time (split at $math$ and **bold**). Joined together they must give the whole Spanish line.
const flat=s=>s.replace(/\*\*/g,'').replace(/\s+/g,'').toLowerCase(),mixed=new Map()
const pieces=line=>{const got=line.split('$').map((s,i)=>i%2?`$${s}$`:s.split('**').map(t=>/[a-z]{2}/i.test(t)?spanishText(t.trim()):t).join('')).join(''),want=spanishText(line);if(flat(got)!==flat(want))mixed.set(line.replace(/-?\d+/g,'#'),[want,got])}
const seen=proNumberSkills.map(()=>new Set());let checked=0
const letters=[0,0,0,0],spots={}
const math=new Set()
for(let seed=1;seed<=300;seed++)for(let topic=0;topic<5;topic++)for(let version=0;version<12;version++){
 const q=Q(topic,version,seed),A=q.choices[q.answer],label=`${q.variant} ${q.prompt} ${q.givens} → ${A} | ${q.choices.join(' | ')}`;checked++;seen[topic].add(q.variant);letters[q.answer]++;(spots[q.variant]??=[0,0,0,0])[q.answer]++
 assert.equal(new Set(q.choices).size,4,label);assert.equal(q.traps.length,4);q.traps.forEach((t,i)=>assert.equal(!!t,i!==q.answer,label));assert.equal(q.hints.length,2);assert(q.formula?.tex)
 const everything=[q.prompt,...q.givens,...q.solution,...q.hints,...q.traps,...q.choices].join(' ');assert(!/NaN|undefined|(^|[^\d.])1i|\+-|--|\+\+/.test(everything),everything)
 if(topic===0){
  for(const x of /x/.test(q.givens[0])?[1.7,2.3]:[1]){const g=value(q.givens[0],x);q.choices.forEach((c,i)=>assert.equal(near(value(c,x),g),i===q.answer,label))}
 }else if(topic===1){
  const g=q.givens[0],parts=[...g.matchAll(/\(([^()]+)\)/g)].map(m=>ctext(m[1]));let r
  if(q.variant==='difference')r=[parts[0][0]-parts[1][0],parts[0][1]-parts[1][1]]
  else if(q.variant==='power-of-i'){r=parts[0];for(let n=Number(g.match(/i\^\{(\d+)\}/)[1]);n>0;n--)r=mul(r,[0,1])}
  else r=mul(parts[0],parts[1])
  q.choices.forEach((c,i)=>{const v=ctext(c);assert.equal(v[0]===r[0]&&v[1]===r[1],i===q.answer,label+` = ${r}`)})
 }else if(topic===2){
  if(q.variant==='dimensions'){const [a,b,c,d]=q.prompt.match(/\d+/g).map(Number);assert.equal(b,c);assert.equal(A,`${a}\\times ${d}`,label)}
  else{const [a,b]=matrices(q.givens[0]);let r
   if(q.variant==='product')r=[0,1,2,3].map(k=>{const row=k>>1,col=k&1;return a[row*2]*b[col]+a[row*2+1]*b[col+2]})
   else{const [,k,op]=q.prompt.match(/\$(\d)A([+-])B\$/);r=a.map((v,i)=>Number(k)*v+(op==='-'?-1:1)*b[i])}
   q.choices.forEach((c,i)=>assert.equal(String(matrices(c)[0])===String(r),i===q.answer,label))}
 }else if(topic===3){
  const word=q.variant.endsWith('units'),[[a,e],[b,f]]=scis(word?q.prompt:q.givens[0]),times=q.variant.startsWith('multiply')
  const r=(times?a*b:a/b)*10**(times?e+f:e-f)*(word?(times?1e-3:1e3):1)
  q.choices.forEach((c,i)=>{const [[m,n]]=scis(c);assert(m>=1&&m<10,label);assert.equal(near(m*10**n/r,1),i===q.answer,label)})
 }else{
  const [u,v]=vecs(q.givens[0]??'');let r
  if(q.variant==='magnitude')r=Math.hypot(...u)
  else if(q.variant==='magnitude-of-sum')r=Math.hypot(u[0]+v[0],u[1]+v[1])
  else if(q.variant==='from-points'){const [a,b,c,d]=q.prompt.replace(/\\,/g,'').match(/-?\d+/g).map(Number);r=[c-a,d-b]}
  else{const [,j,op,k]=q.prompt.match(/\$(\d)\\mathbf\{u\}([+-])(\d?)\\mathbf\{v\}\$/),s=(op==='-'?-1:1)*Number(k||1);r=u.map((x,i)=>Number(j)*x+s*v[i])}
  q.choices.forEach((c,i)=>{const same=Array.isArray(r)?String(vecs(c)[0])===String(r):near(Number(c.replace(/(\d*)\\sqrt\{(\d+)\}/,(_,a,b)=>(a||1)*Math.sqrt(b))),r);assert.equal(same,i===q.answer,label)})
 }
 // every worked step that is a plain numeric equation must be true
 for(const line of q.solution)for(const m of line.split('$').filter((_,i)=>i%2)){
  if(/[a-zA-Z{}]/.test(m.replace(/\\cdot|\\div/g,'').replace(/\^2/g,''))||!m.includes('='))continue
  const sides=m.split('=').map(s=>Function(`return ${s.replace(/\\cdot/g,'*').replace(/\\div/g,'/').replace(/\^2/g,'**2').replace(/(\d)\(/g,'$1*(').replace(/(^|[^\d)])-(\d+)\*\*/g,'$1-($2)**')}`)());assert(sides.every(s=>near(s,sides[0])),`${m} in ${label}`)}
 const n=Q(topic,version+1,seed);assert.notEqual(JSON.stringify([n.prompt,n.givens]),JSON.stringify([q.prompt,q.givens]),'next version differs')
 if(seed<=60){
  const tip=proNumberDesmos(q);for(const line of [q.prompt,...q.hints,...q.traps.filter(Boolean),q.formula.name,...q.solution.filter(s=>/[a-z]{3}/.test(s.replace(/\$[^$]*\$/g,''))),...(tip?[tip.before,tip.after]:[])]){assert.notEqual(spanishText(line),line,`Spanish: ${line}`);pieces(line);assert.equal((line.match(/\*\*/g)??[]).length%2,0,line)}
  for(const t of [...q.givens,...q.choices,q.formula.tex,...[q.prompt,...q.hints,...q.traps,...q.solution].flatMap(l=>l.split('$').filter((_,i)=>i%2)),...(tip?.type??[])])math.add(t)
 }
}
assert.equal(mixed.size,0,[...mixed.values()].slice(0,14).map(v=>v.join('\n   ')).join('\n'))
for(const t of math)katex.renderToString(t,{throwOnError:true,strict:'error'})
assert.deepEqual(seen.map(s=>s.size),[4,4,4,4,5]);assert(letters.every(n=>n>checked*.12),String(letters))
for(const s of [...proNumberSkills.filter(s=>s!=='Matrices'),...proNumberInfo.map(i=>i.value),...roundCoach['act-pro-number'].flatMap(c=>[c.affirm,c.sense.title,...c.sense.steps]),'Need a hint?','Show hint 1','Formula to know','Practice this next'])assert.notEqual(spanishText(s),s,s)
// no kind of question may favor one letter
for(const [k,n] of Object.entries(spots)){const all=n.reduce((a,b)=>a+b);assert(all<60||n.every(x=>x>all*.1&&x<all*.45),`${k} answer letters ${n}`)}
console.log(`PASS ${checked} ACT Pro Number & Quantity questions recomputed from the printed problem; one correct choice each; ${math.size} formulas parse; answer letters A–D ${letters.join('/')}.`)
