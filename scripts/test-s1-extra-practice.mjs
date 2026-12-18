// node --experimental-strip-types scripts/test-s1-extra-practice.mjs
import assert from 'node:assert/strict'
import katex from 'katex'
import {lineCorrect,xpQuestion,typeCount,types,plotCorrect,onTarget,districtEmail,dueAt,desmosFinds,sideTyped} from '../src/lib/s1-extra-practice.ts'
import {typedCorrect} from '../src/lib/eoc-a2-review.ts'

assert.equal(typeCount,30);assert.equal(types.length,30)
const tex=text=>{const parts=String(text).split(/(?<!\\)\$/);assert.equal(parts.length%2,1,`unbalanced $ in ${text}`);for(let i=1;i<parts.length;i+=2)katex.renderToString(parts[i],{throwOnError:true})}
const bad=s=>/undefined|NaN|Infinity|\+ -|- -|\{-?0\}|\b1x\b|[^\d.]1x|\+ 0\b|\bx\^2\b.*\bx\^2\b.*= x/.test(s)
let count=0
const fails=new Map()
for(let n=1;n<=30;n++)for(let seed=1;seed<=80;seed++)for(let v=0;v<8;v++)try{
 const q=xpQuestion(n,seed*7919,v);count++
 const texts=[q.prompt,...q.hints,...q.solution,...(q.desmosHints??[]),...q.choices.map(c=>c.text??'')]
 texts.forEach(tex);for(const t of texts)assert.ok(!bad(t),`type ${n}: odd text "${t}"`)
 assert.ok(q.hints.length>=1,`type ${n} hints`)
 if(q.prove&&!q.typed)assert.equal(q.choices.length,4,`type ${n} prove has choices`)
 if(q.proveLine){const a=q.proveLine.answer;assert.ok(a.points.every(p=>Number.isInteger(p.x)&&Math.abs(p.x)<=10),`type ${n} number line in range ${JSON.stringify(a)}`);assert.ok(lineCorrect(a,{points:[...a.points].reverse(),shade:a.shade}));assert.ok(!lineCorrect(a,{points:a.points.map(p=>({...p,closed:!p.closed})),shade:a.shade}))}
 const P=q.plot??q.prove
 if(P){
  const t=P.target,R=P.range
  // a correct answer exists on the grid
  const pts=[];for(let x=-R;x<=R;x++)for(let y=-R;y<=R;y++)if(onTarget(t,{x,y}))pts.push({x,y})
  let ans
  if(t.kind==='points')ans=t.pts
  else if(t.kind==='line'||t.kind==='vline')ans=pts.slice(0,2)
  else{const v0={x:t.h,y:t.k};ans=[v0,pts.find(p=>p.x<t.h),pts.find(p=>p.x>t.h)]}
  assert.ok(ans.every(Boolean)&&plotCorrect(P,ans),`type ${n}: plot solvable ${JSON.stringify(t)}`)
  assert.ok(t.kind==='points'&&P.need===1||!plotCorrect(P,[{x:R+5,y:0},...ans.slice(1)]),`type ${n}: off-graph point rejected`)
  assert.ok(ans.every(p=>Math.abs(p.x)<=R&&Math.abs(p.y)<=R),`type ${n}: answer on the grid`)
 }
 if(q.plot){assert.equal(q.choices.length,0)}else if(q.typed){
  assert.equal(q.choices.length,0);assert.ok(Number.isFinite(q.typed.value))
  const s=Number.isInteger(q.typed.value)?String(q.typed.value):(()=>{for(let d=1;d<=20;d++){const m=q.typed.value*d;if(Math.abs(m-Math.round(m))<1e-9)return `${Math.round(m)}/${d}`}})()
  assert.ok(typedCorrect(q,s),`type ${n}: typed ${s} accepted for ${q.typed.value}`)
 }else{
  assert.equal(q.choices.length,4,`type ${n} has 4 choices: ${q.prompt}`)
  assert.equal(new Set(q.choices.map(c=>JSON.stringify(c))).size,4,`type ${n} distinct choices`)
  assert.ok(q.answer>=0&&q.answer<4)
 }
}catch(e){if(!fails.has(n))fails.set(n,e.message.split('\n')[0])}
for(const [n,m] of fails)console.log(`FAIL type ${n}: ${m}`)
assert.equal(fails.size,0)
assert.ok(districtEmail('a.student@dps61.org')&&districtEmail('T@DPS61.NET')&&!districtEmail('x@gmail.com')&&!districtEmail('x@dps61.net.evil.com')&&!districtEmail(''))
assert.equal(new Date(dueAt).toISOString(),'2027-01-09T06:00:00.000Z')
// Desmos check on types 1–3: the sides agree exactly at the answer
for(const n of [1,2,3])for(let seed=1;seed<=200;seed++){const q=xpQuestion(n,seed,0);assert.ok(q.check,`type ${n} has a check`);const x=q.typed.value
 assert.ok(Math.abs(q.check.lhs(x)-q.check.rhs(x))<1e-9,`type ${n} sides equal at answer`);assert.ok(Math.abs(q.check.lhs(x+1)-q.check.rhs(x+1))>1e-9,`type ${n} sides differ off answer`)}
const c={lhsTex:'2x+3',rhsTex:'x+7',lhs:v=>2*v+3,rhs:v=>v+7,rhsHasX:true}
assert.ok(sideTyped({id:'a',latex:'2(4)+3',value:11},4,11))
assert.ok(!sideTyped({id:'a',latex:'11',value:11},4,11),'bare result does not count')
assert.ok(!sideTyped({id:'a',latex:'2x+3',value:11},4,11),'x still in it')
assert.ok(!sideTyped({id:'a',latex:'5+6',value:11},4,11),'must contain the student x')
assert.ok(sideTyped({id:'a',latex:'2\\left(-4\\right)+3',value:-5},-4,-5))
assert.deepEqual(desmosFinds(c,4,[{id:'a',latex:'2(4)+3',value:11}]),{left:true,right:false})
assert.deepEqual(desmosFinds(c,4,[{id:'a',latex:'2(4)+3',value:11},{id:'b',latex:'4+7',value:11}]),{left:true,right:true})
assert.deepEqual(desmosFinds(c,5,[{id:'a',latex:'2(5)+3',value:13},{id:'b',latex:'5+7',value:12}]),{left:true,right:true})
assert.deepEqual(desmosFinds({...c,rhsHasX:false},5,[{id:'a',latex:'2\\cdot5+3',value:13}]),{left:true,right:true})
console.log(`ok: ${count} problems across 30 types`)

// Teacher report: by-due vs now, late, minutes, CSV quoting
{const {reportRows,reportCsv,firstOpen}=await import('../src/lib/s1-extra-practice-store.ts')
 const t=(passedAt,tries)=>({tries,correct:3,helped:0,missed:tries-3,hints:0,dhints:0,run:3,best:3,passedAt,triesToPass:tries})
 const data={students:{u:{name:'Lee, "Sam"',email:'s@dps61.net',startedAt:0,updatedAt:0,current:3,seed:1,types:{1:t(dueAt-1000,3),2:t(dueAt+1000,8)}}},sessions:{u:{a:{start:0,last:600000},b:{start:1e6,last:1e6+60000,end:1e6+120000}}}}
 const [r]=reportRows(data,dueAt);assert.equal(r.passedByDue,1);assert.equal(r.passedNow,2);assert.equal(r.late,1);assert.equal(r.minutes,12)
 const csv=reportCsv(data,dueAt);assert.ok(csv.includes('"Lee, ""Sam"""'));assert.ok(csv.includes('LATE'));assert.equal(csv.split('\n').length,2)
 assert.equal(firstOpen({types:{1:t(1,3),3:t(1,3)}}),2);assert.equal(firstOpen({types:{}}),1)
 console.log('ok: report')}
