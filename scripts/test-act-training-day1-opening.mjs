// Day 1 Playbook opening: every line has Spanish, bold marks are paired, and the numbers in the problems agree.
import assert from 'node:assert/strict'
import * as M from '../src/lib/act-training-day1-opening.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {actSections,checkDayWord} from '../src/lib/act-day-word.ts'
import {goWord,localDateKey} from '../src/lib/a2-go-word.ts'
let lines=0
const spanish=s=>{const es=spanishText(s);assert.ok(!/[a-z]/i.test(s)||es!==s,'Spanish: '+s);for(const t of [s,es]){assert.equal((t.match(/\*\*/g)??[]).length%2,0,'bold pairs: '+t);assert.equal((t.match(/==/g)??[]).length%2,0,'highlight pairs: '+t);assert.equal((t.match(/\[\[/g)??[]).length,(t.match(/\]\]/g)??[]).length,'math marks: '+t)}const n=t=>(t.replace(/40 \+ 10x/g,'').match(/\d+/g)??[]).sort().join();assert.equal(n(es),n(s),'same numbers in Spanish: '+s);lines++}
Object.values(M.opening).forEach(spanish);[...M.why40,...M.why10,...M.whatY,...M.meetProblem.map(g=>g.t),M.modelsBelow].forEach(spanish)
for(const c of M.startChoices)spanish(c.label)
for(const c of M.rateChoices){spanish(c.label);spanish(M.filledLine(c.rate));for(const f of [true,false])M.originLines(c.rate,f).forEach(spanish)}
for(const q of Object.values(M.checks)){[q.ask,q.right,q.help].forEach(spanish);assert.equal(q.choices.length,4);q.choices.forEach(spanish);assert.ok(q.answer>=0&&q.answer<4)}
const num=s=>Number(s.match(/\d+/)[0])
for(const s of M.stories){
 [s.label,s.xAxis,s.yAxis,s.xWord,s.ask,...Object.values(s.notes),...s.segs.map(g=>g.t)].forEach(spanish)
 const seg=k=>s.segs.filter(g=>g.tag===k);for(const k of ['find','start','rate'])assert.ok(seg(k).length>=1,s.key+' '+k);const said=k=>num(seg(k).map(g=>g.t).join(' '))
 assert.equal(said('start'),s.start,s.key);assert.equal(said('rate'),Math.abs(s.rate),s.key)
 const goal=s.key==='ride'?16:num(s.ask);assert.equal(M.amountAt(s.start,s.rate,s.target),goal,s.key+' slider answer');assert.ok(s.target>0&&s.target<s.xMax)
 for(let x=0;x<=s.xMax;x++){const a=M.amountAt(s.start,s.rate,x);assert.ok(a>=0&&a<=s.yMax,s.key+' stays on the graph');spanish(M.slideHint(s,x))}
 spanish(M.slideRight(s))
}
assert.ok(M.stories.length>=M.storiesNeeded)
// Wrap-up problem and splash screen
const W=await import('../src/lib/act-training-day1-wrapup.ts');[...W.catProblem.map(g=>g.t),...Object.values(W.wrap),...W.buildLines,...W.aLines,...W.bLines,...Object.values(W.splash),W.wrapCheck.ask,W.wrapCheck.right,W.wrapCheck.help,...W.wrapCheck.choices].filter(s=>s!=='wrap').forEach(spanish)
assert.equal(W.catAt(W.cat.days),825);assert.equal(W.catGoalDay,34);assert.equal(W.catAt(34),1000);assert.equal(W.catAt(22),700);assert.ok(W.catAt(W.cat.xMax)<=W.cat.yMax)
// Skill Practice word: each section has its own; no section (guest, teacher, offline) may use any section's word.
const d=new Date(2027,0,7);for(const s of actSections){const w=goWord(localDateKey(d),s,101);assert.ok(checkDayWord(w,s,101,d));assert.ok(checkDayWord(w.toLowerCase(),'',101,d))}
assert.ok(!checkDayWord('NOPE','',101,d)&&!checkDayWord('NOPE','4',101,d))
console.log(`Day 1 opening: ${lines} lines checked in English and Spanish`)
