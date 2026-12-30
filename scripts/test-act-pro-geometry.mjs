// ACT Pro Lab · Geometry: every generated answer is recomputed from the printed question (and the labels in the drawing), not from q.data.
import assert from 'node:assert/strict'
import katex from 'katex'
import {calc} from './tex-calc.mjs'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {proGeometryQuestion as Q,proGeometryDesmos,proGeometrySkills,proGeometryInfo,proGeometrySkill,proGeometryTitle} from '../src/lib/act-pro-geometry.ts'
import {roundCoach} from '../src/lib/preact-rounds-coach.ts'
assert.equal(proGeometrySkills.length,5);assert.equal(roundCoach['act-pro-geometry'].length,5)
const near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b)),PI=Math.PI,rad=PI/180
/** Printed TeX → number: degrees dropped, \pi and sin/cos/tan of degrees filled in. */
const num=c=>calc(c.replace(/\\(sin|cos|tan)\s*(\d+)\^\\circ/g,(_,f,d)=>`(${Math[f](d*rad).toFixed(15)})`).replace(/\^\\circ/g,'').replace(/\\pi/g,'P').replace(/\\left|\\right/g,''),{P:PI})
const ints=s=>(s.match(/-?\d+/g)??[]).map(Number)
const flat=s=>s.replace(/\*\*/g,'').replace(/\s+/g,'').toLowerCase(),mixed=new Map()
const pieces=line=>{const got=line.split('$').map((s,i)=>i%2?`$${s}$`:s.split('**').map(t=>/[a-z]{2}/i.test(t)?spanishText(t.trim()):t).join('')).join(''),want=spanishText(line);if(flat(got)!==flat(want))mixed.set(line.replace(/-?\d+/g,'#'),[line,want,got])}
const seen=proGeometrySkills.map(()=>new Set()),letters=[0,0,0,0],spots={},math=new Set();let checked=0,crowded=new Map()
for(let seed=1;seed<=250;seed++)for(let topic=0;topic<5;topic++)for(let version=0;version<12;version++){
 const q=Q(topic,version,seed),A=q.choices[q.answer],g=q.givens[0]??'',label=`${q.variant} ${q.prompt} ${q.givens} → ${A} | ${q.choices.join(' | ')}`;checked++;seen[topic].add(q.variant);letters[q.answer]++;(spots[q.variant]??=[0,0,0,0])[q.answer]++
 assert.equal(new Set(q.choices).size,4,label);assert.equal(new Set(q.choices.map(c=>/[xy,]/.test(c)?c:num(c).toFixed(6))).size,4,'equal values '+label);q.traps.forEach((t,i)=>assert.equal(!!t,i!==q.answer,label));assert.equal(new Set(q.traps).size,4,label);assert.equal(q.hints.length,2);assert(q.formula?.tex)
 const everything=[q.prompt,...q.givens,...q.solution,...q.hints,...q.traps,...q.choices].join(' ');assert(!/NaN|undefined|Infinity|(^|[^\d.])1(\\pi|\\sqrt|[xy])|\+-|--|\+\+|\+0(?!\.)|\.\d{3,}/.test(everything),everything)
 const only=f=>q.choices.forEach((c,i)=>assert.equal(!!f(c),i===q.answer,`${label} choice ${c}`)),is=v=>only(c=>near(num(c),v)),n=ints(q.prompt.replace(/\^\\circ/g,''))
 const texts=(q.figure?.items??[]).filter(i=>i.t==='text').map(i=>i.s),labels=texts.map(s=>s.replace('°',''))
 const shown=(...v)=>{for(const x of v)assert(labels.includes(String(x)),`${x} missing in drawing ${labels} ${label}`)}
 const poly=q.figure?.items.find(i=>i.t==='path'&&i.d.endsWith('Z'))?.d.match(/-?[\d.]+ -?[\d.]+/g)?.map(s=>s.split(' ').map(Number)),len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const angle=(v,a,b)=>Math.acos(((a[0]-v[0])*(b[0]-v[0])+(a[1]-v[1])*(b[1]-v[1]))/len(v,a)/len(v,b))/rad,close=(a,b,e=.6)=>assert(Math.abs(a-b)<e,`drawing ${a} vs ${b} ${label}`)
 switch(q.variant){
  case 'exterior-angle':shown(n[0],n[1]);is(180-(180-n[0]-n[1]));close(angle(...poly),n[0]);close(angle(poly[1],poly[0],poly[2]),n[1]);break
  case 'isosceles':shown(n[0]);is((180-n[0])/2);close(angle(...poly),n[0]);close(len(poly[0],poly[1]),len(poly[0],poly[2]));break
  case 'similar-side':{const [ab,bc,ac,de]=n;shown(ab,bc,ac,de);is(bc*de/ab);assert(ab+bc>ac&&ab+ac>bc&&ac+bc>ab);close(len(poly[0],poly[1])/ab,len(poly[1],poly[2])/bc,.1);break}
  case 'area-ratio':is(n[2]*(n[1]/n[0])**2);break
  case 'trig-ratio':{const [o,a]=n,f=q.prompt.match(/\\(sin|cos|tan) A/)[1];shown(o,a);is({sin:o/Math.hypot(o,a),cos:a/Math.hypot(o,a),tan:o/a}[f]);break}
  case 'trig-side':{const [t,s]=n;shown(t,s,'x');close(angle(...poly),t);
   // which sides carry x and the number: measure the drawing
   const at=s=>{const x=q.figure.items.find(i=>i.t==='text'&&i.s===String(s)).at;return [['hyp',0,1],['opp',1,2],['adj',0,2]].map(([k,i,j])=>[len(x,[(poly[i][0]+poly[j][0])/2,(poly[i][1]+poly[j][1])/2]),k]).sort((a,b)=>a[0]-b[0])[0][1]}
   const size={hyp:1,opp:Math.sin(t*rad),adj:Math.cos(t*rad)};only(c=>Math.abs(num(c)-s*size[at('x')]/size[at(s)])<1e-9);break}
  case 'special-leg':shown(45,n[1],'x');is(n[1]*Math.SQRT2);break
  case 'special-short':shown(60,n[1],'x');is(n[1]*Math.tan(60*rad));break
  case 'special-hyp':shown(60,n[1],'x');is(n[1]*Math.sin(60*rad));break
  case 'pythagoras-leg':shown(n[0],n[1]);is(Math.sqrt(n[0]**2-n[1]**2));break
  case 'pythagoras-diagonal':shown(n[0],n[1]);is(Math.hypot(n[0],n[1]));break
  case 'arc-length':shown(n[0],n[1]);is(n[1]*rad*n[0]);break
  case 'sector-area':shown(n[0],n[1]);is(n[1]*rad*n[0]**2/2);break
  case 'inscribed-angle':shown(n[0]);is(n[0]/2);break
  case 'chord':shown(n[0],n[1]);is(2*Math.sqrt(n[0]**2-n[1]**2));break
  case 'floor-area':{const [W,s,t,H]=labels.map(Number);is(W*s+t*(H-s));const k=len(poly[0],poly[1])/W;close(len(poly[1],poly[2])/k,s,.2);close(len(poly[3],poly[2])/k,W-t,.2);close(len(poly[4],poly[5])/k,t,.2);close(len(poly[5],poly[0])/k,H,.2);break}
  case 'cylinder':shown(n[0],n[1]);is(PI*(n[0]/2)**2*n[1]);break
  case 'cone':shown(n[0],n[1]);is(PI*n[0]**2*n[1]/3);break
  case 'box-surface':{const [l,w,h]=n;shown(l,w,h);is(2*l*w+2*l*h+2*w*h);break}
  case 'distance':{const [a,b,c,d]=ints(g);is(Math.hypot(c-a,d-b));break}
  case 'circle-equation':{const c=q.figure.items.find(i=>i.strong).d.match(/^M(-?[\d.]+) (-?[\d.]+)a([\d.]+)/).slice(1).map(Number),r=c[2]/17,h=(c[0]+c[2]-160)/17,k=(160-c[1])/17;assert(Math.abs(h)+r<8.01&&Math.abs(k)+r<8.01);only(e=>{const [l,v]=e.split('=');return [0,1,2,5].every(t=>Math.abs(calc(l.replace(/x/g,`(${(h+r*Math.cos(t)).toFixed(12)})`).replace(/y/g,`(${(k+r*Math.sin(t)).toFixed(12)})`))-v)<1e-6)});break}
  case 'ellipse-axis':{const L=g.split('=')[0];let best=0;const [,h]=L.match(/x([+-]\d+)/),[,k]=L.match(/y([+-]\d+)/),f=(x,y)=>calc(L,{x,y});const reach=(dx,dy)=>{let lo=0,hi=50;for(let i=0;i<60;i++){const t=(lo+hi)/2;f(-h+dx*t,-k+dy*t)<1?lo=t:hi=t}return lo};best=2*Math.max(reach(1,0),reach(0,1));only(c=>Math.abs(num(c)-best)<1e-6);break}
  case 'circle-center':{const L=g.split('=')[0],f=(x,y)=>calc(L,{x,y});only(c=>{const [h,k]=ints(c.replace('\\ ',''));return f(h,k)<0&&[1,2].every(t=>f(h+t,k)===f(h-t,k)&&f(h,k+t)===f(h,k-t))});break}
  default:assert.fail(q.variant)
 }
 // labels must stay inside the drawing and off each other
 if(q.figure&&q.variant!=='circle-equation'){const T=q.figure.items.filter(i=>i.t==='text').map(i=>({s:i.s,x:i.at[0],y:i.at[1],w:i.s.length*10}));for(const t of T)assert(t.x-t.w/2>=-1&&t.x+t.w/2<=q.figure.w+1&&t.y>=7&&t.y<=q.figure.h-6,`label ${t.s} outside ${label} ${JSON.stringify(t)} ${q.figure.w}x${q.figure.h}`)
  for(const a of T)for(const b of T)if(a!==b&&Math.abs(a.x-b.x)<(a.w+b.w)/2-1&&Math.abs(a.y-b.y)<14)crowded.set(q.variant,`${a.s}/${b.s} t${topic} v${version} s${seed}`)}
 for(const line of [...q.solution,...q.hints,...q.traps])for(const m of line.split('$').filter((_,i)=>i%2)){
  const s=m.replace(/^[xr](\^2)?=/,'');if(!s.includes('=')||/[a-zA-Z<>]|\\angle/.test(s.replace(/\\(cdot|div|sqrt|frac|pi|circ|left|right|sin|cos|tan)/g,'')))continue
  const v=s.split('=').map(num);assert(v.every(x=>near(x,v[0])),`${m} in ${label}`)}
 const nx=Q(topic,version+1,seed);assert.notEqual(JSON.stringify([nx.prompt,nx.givens,nx.figure]),JSON.stringify([q.prompt,q.givens,q.figure]),'next version differs')
 if(seed<=60){
  const tip=proGeometryDesmos(q);if(q.figure)assert.notEqual(spanishText(q.figure.alt),q.figure.alt,q.figure.alt)
  for(const line of [q.prompt,...q.hints,...q.traps.filter(Boolean),q.formula.name,...q.solution,...(tip?[tip.before,tip.after]:[])]){assert.notEqual(spanishText(line),line,`Spanish: ${line}`);pieces(line);assert.equal((line.match(/\*\*/g)??[]).length%2,0,line)}
  for(const t of [...q.givens,...q.choices,q.formula.tex,...[q.prompt,...q.hints,...q.traps,...q.solution].flatMap(l=>l.split('$').filter((_,i)=>i%2)),...(tip?.type??[])])math.add(t)
 }
}
assert.equal(crowded.size,0,'labels touch: '+JSON.stringify([...crowded]))
assert.equal(mixed.size,0,mixed.size+'\n'+[...mixed.values()].map(v=>v.join('\n   ')).join('\n'))
for(const t of math)katex.renderToString(t,{throwOnError:true,strict:'error'})
assert.deepEqual(seen.map(s=>s.size),[4,7,4,4,4]);assert(letters.every(n=>n>checked*.12),String(letters))
for(const s of [proGeometryTitle,proGeometrySkill,...proGeometrySkills,...proGeometryInfo.map(i=>i.value),...roundCoach['act-pro-geometry'].flatMap(c=>[c.affirm,c.sense.title,...c.sense.steps]),'GEOMETRY'])assert.notEqual(spanishText(s),s,s)
// no kind of question may favor one letter
for(const [k,n] of Object.entries(spots)){const all=n.reduce((a,b)=>a+b);assert(all<60||n.every(x=>x>all*.1&&x<all*.45),`${k} answer letters ${n}`)}
console.log(`PASS ${checked} ACT Pro Geometry questions recomputed from the printed problem; one correct choice each; ${math.size} formulas parse; answer letters A–D ${letters.join('/')}.`)
