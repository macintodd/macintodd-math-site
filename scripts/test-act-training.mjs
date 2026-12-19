import assert from 'node:assert/strict'
import {day1Question,day1Types,day1Warmup} from '../src/lib/act-training-day1.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'
// Independent checks: read the numbers back out of each prompt and recompute the answer.
const nums=s=>(s.match(/\$?\d[\d,]*/g)??[]).map(x=>Number(x.replace(/[$,]/g,'')))
const val=c=>Number((c.math??'').replace(/\\\$/g,'').replace(/\{,\}/g,''))
let count=0
for(let seed=1;seed<400;seed+=7)for(let type=0;type<day1Types.length;type++)for(let version=0;version<8;version++){
 const q=day1Question(type,version,seed),again=day1Question(type,version,seed)
 assert.deepEqual(q,again,'deterministic')
 assert.equal(q.choices.length,4);assert.equal(new Set(q.choices.map(c=>c.math??c.text)).size,4,q.id)
 assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.solution.length>=2)
 assert.notEqual(spanishText(q.prompt),q.prompt,'Spanish prompt '+q.id)
 for(const c of q.choices)if(c.text)assert.notEqual(spanishText(c.text),c.text,'Spanish choice '+c.text)
 for(const st of q.solution)if(st.text)assert.notEqual(spanishText(st.text),st.text,'Spanish step '+st.text)
 const p=nums(q.prompt),c=q.choices[q.answer]
 if(type===0){const [a,r,t]=p,down=/drains|spent/.test(q.prompt);assert.equal(val(c),down?a-r*t:a+r*t,q.id);if(down)assert.ok(a-r*t>0)}
 if(type===1){const [a,r]=p,down=/drains|spent/.test(q.prompt);assert.match(c.math,new RegExp(`=${a}${down?'-':'\\+'}${r}[a-z]$`),q.id)}
 if(type===2){const [a,r,goal]=p,k=Math.ceil((goal-a)/r);assert.equal(val(c),k,q.id);assert.ok((goal-a)%r!==0)}
 if(type===3){const [r,f,asked]=p;assert.ok(r!==f);assert.ok(asked===r?/each|every|of each/.test(c.text):/no matter|sign-up/.test(c.text),q.id+' '+c.text)}
 if(type===4){const [r,f,total]=p;assert.equal(val(c),(total-f)/r,q.id);assert.ok(Number.isInteger((total-f)/r))}
 if(type===5){const [B,f,pr]=p;if(/greatest/.test(q.prompt))assert.equal(val(c),Math.floor((B-f)/pr),q.id);else assert.equal(c.math,`${f}+${pr}${c.math.match(/\+\d+([a-z])/)[1]}\\le ${B}`,q.id)}
 count++
}
for(const ex of day1Warmup.examples){assert.notEqual(spanishText(ex.question),ex.question);for(const s of ex.steps){assert.notEqual(spanishText(s.title),s.title,s.title);if(s.text)assert.notEqual(spanishText(s.text),s.text,s.text)}}
assert.notEqual(spanishText(day1Warmup.story),day1Warmup.story)
console.log(`ACT Training Day 1: ${count} generated questions checked`)
