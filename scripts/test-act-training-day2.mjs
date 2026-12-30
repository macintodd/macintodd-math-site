import assert from 'node:assert/strict'
import {day2Question,day2Types} from '../src/lib/act-training-day2.ts'
import {beatDrill,beatKinds,day2SkillSet,spotDrill,ctxs,makeSys,sysDrill,scoutSetup,storyParts,countLines,valueLines,day2Copy,unknownButtons,unknownCopy,unknownLines,unknownStory} from '../src/lib/act-training-day2-lesson.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'
// Independent checks: read the numbers back out of each prompt and recompute the answer.
const nums=s=>(s.replace(/−/g,'-').match(/-?\$?\d[\d,]*/g)??[]).map(x=>Number(x.replace(/[$,]/g,'')))
const val=c=>Number((c.math??'').replace(/\\\$/g,'').replace(/\{,\}/g,''))
const es=(t,what)=>assert.notEqual(spanishText(t),t,'Spanish '+what+': '+t)
const solve2=(a,b,c,d,e,f)=>{const D=a*e-b*d;return [(c*e-b*f)/D,(a*f-c*d)/D]}
let count=0
for(let seed=1;seed<500;seed+=7)for(let type=0;type<6;type++)for(let version=0;version<8;version++){
 const q=day2Question(type,version,seed);assert.deepEqual(q,day2Question(type,version,seed),'deterministic')
 assert.equal(q.choices.length,4);assert.equal(new Set(q.choices.map(c=>c.math??c.text)).size,4,q.id);assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.solution.length>=2)
 es(q.prompt,'prompt');for(const c of q.choices)if(c.text)es(c.text,'choice');for(const s of q.solution)if(s.text)es(s.text,'step')
 const P=q.prompt,p=nums(P),c=q.choices[q.answer]
 if(type===0||type===1){let N,pa,pb,V;if(/^A test/.test(P))[N,V,pa,pb]=p;else [N,pa,pb,V]=p
  const [x,y]=solve2(1,1,N,pa,pb,V);assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>0&&y>0,q.id)
  if(type===1){const pricey=/3-pointers did|adult|T-shirts did|nachos|bigger/.test(P.split('. ').pop());assert.equal(val(c),pricey?y:x,q.id+' '+P)}
  else assert.match(c.math,new RegExp(`\\+[a-z]=${N}\\\\\\\\${pa}[a-z]\\+${pb}[a-z]=${String(V).replace(/\B(?=(\d{3})+$)/g,'{,}')}`),q.id+' '+c.math)}
 if(type===2){const eq=P.split(/ and |\. What/).slice(0,2).map(s=>s.replace(/−/g,'-').replace(/\s/g,''))
  const parse=s=>{if(/^y=/.test(s)){const m=s.match(/^y=(-?\d*)x([+-]\d+)?$/);const k=m[1]===''?1:m[1]==='-'?-1:Number(m[1]);return [-k,1,Number(m[2]??0)]}
   const m=s.match(/^(-?\d*)x([+-]\d*)y=(-?\d+)$/);const co=t=>t===''||t==='+'?1:t==='-'?-1:Number(t);return [co(m[1]),co(m[2]),Number(m[3])]}
  const [a,b,cc]=parse(eq[0]),[d,e,f]=parse(eq[1]),[x,y]=solve2(a,b,cc,d,e,f);assert.equal(val(c),/value of x/.test(P)?x:y,q.id+' '+P)}
 if(type===3){const [a,b,pp,b2,a2,r]=p;assert.equal(a,a2);assert.equal(b,b2);const [x,y]=solve2(a,b,pp,b,a,r);assert.equal(val(c),/x \+ y/.test(P)?x+y:x-y,q.id)}
 if(type===4){if(/value of k/.test(P)){const [a,b,cc,a2,d]=p,k=b*a2/a;assert.equal(val(c),k,q.id);assert.ok(cc*a2/a!==d)}
  else{const [a,b,cc,d,e,f]=p,same=a*e===b*d,ans=!same?'Exactly one':cc*d===a*f?'Infinitely many':'None';assert.equal(c.text,ans,q.id+' '+P)}}
 if(type===5){const [fa,ra,fb,rb]=p,t=(fb-fa)/(ra-rb);assert.ok(Number.isInteger(t)&&t>0);assert.equal(val(c),/what is that cost/.test(P)?fa+ra*t:t,q.id)}
 count++
}
// Lesson drills: four unique choices, Spanish, and the right answers.
let drills=0
for(let seed=1;seed<300;seed++){for(const kind of ['unknown','count','value','system','swap','solve']){const s=makeSys(seed),d=sysDrill(kind,s,seed)
  assert.equal(new Set(d.choices).size,4,d.id);for(const t of [...d.segs.map(g=>g.t),d.ask,d.why,...d.choices].filter(c=>/[a-z]{3}/i.test(c)))es(t,'drill')
  const ans=d.choices[d.answer],[X,Y]=s.c.letters
  if(kind==='count')assert.equal(ans,`${X} + ${Y} = ${s.N}`);if(kind==='solve')assert.equal(Number(ans),s.ask==='b'?s.y:s.x)
  if(kind==='swap')assert.equal(ans,s.c.money?'$'+(s.pa*s.N).toLocaleString('en-US'):String(s.pa*s.N));drills++}
 for(let n=0;n<3;n++)spotDrill(n,seed);for(let g=0;g<2;g++)for(let k=0;k<beatKinds.length;k++)beatDrill(g,k,seed);assert.equal(day2SkillSet(seed).length,10)}
assert.equal(Number(beatDrill(0,4,1).choices[beatDrill(0,4,1).answer]),6,'scouted problem answer: 6 three-pointers')
// Slide 1: the problem kept on screen is the scouted problem, in both languages, and each button lights the right words.
const squash=s=>s.replace(/\s+/g,' ').trim(),joined=f=>squash(storyParts(f(unknownStory)).map(g=>g.t).join(''))
assert.equal(joined(t=>t),squash(scoutSetup.map(g=>g.t).join('')+day2Copy.scoutQ))
assert.equal(joined(spanishText),squash(scoutSetup.map(g=>spanishText(g.t)).join('')+spanishText(day2Copy.scoutQ)))
const lit=(p,line=unknownStory)=>storyParts(line).filter(g=>g.on.includes(p)).map(g=>g.t.trim())
assert.deepEqual(lit('a'),['made','2-pointers']);assert.deepEqual(lit('b'),['3-pointers','How many 3-pointers']);assert.deepEqual(lit('q'),['How many 3-pointers','did they make?'])
assert.deepEqual(lit('a',spanishText(unknownStory)),['encestaron','dobles']);assert.deepEqual(lit('b',spanishText(unknownStory)),['triples','¿Cuántos triples'])
for(const l of [unknownStory,spanishText(unknownStory)])for(const p of 'cxyv')assert.equal(lit(p,l).length,1,p)
assert.deepEqual(['c','x','y','v'].flatMap(p=>lit(p)),['23 baskets','2-pointers','3-pointers','52 points'])
assert.equal(unknownLines.length,4);for(const t of [...unknownLines,...countLines,...valueLines,...Object.values(unknownCopy),...unknownButtons.flatMap(x=>[x.label,x.pop])])es(t,'slide 1')
assert.equal(day2Types.length,6);assert.ok(ctxs.length>=5)
console.log(`ACT Training Day 2: ${count} generated questions and ${drills} lesson drills checked`)
