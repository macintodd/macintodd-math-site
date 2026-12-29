// PreACT Skills 1–5 coaching (Dec 28 2026): 45 s gold shot rules, Explain-tab graph highlights, Desmos presets, Spanish.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
const load=(file,stubs={})=>{const ctx={exports:{},require:n=>{if(stubs[n])return stubs[n];throw new Error('unexpected import '+n)}};ctx.module={exports:ctx.exports};vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,ctx);return ctx.exports}
const five=load('src/lib/preact-five.ts')
const hoop=load('src/app/apps/beta/act-review/hoop45.tsx',{'react/jsx-runtime':{jsx:()=>null,jsxs:()=>null,Fragment:'f'},'./ActMarks':{Basketball:()=>null}})
const explain=load('src/lib/preact-five-explain.ts',{'./preact-five':five})
const {hoopAfterCheck,secondsEarned,normalizeHoop45}=hoop
// Gold locks in 45 s; three extra correct answers in a row add 9, 10, 11 (max 75) and start the round.
let t={...hoopAfterCheck({},true,true).patch};assert.equal(t.hoopSecs,45);assert.equal(t.hoop,'ready')
const gains=[];for(let n=0;n<3;n++){const r=hoopAfterCheck(t,true,false);gains.push(r.gained);t={...t,...r.patch};assert.equal(r.autoShoot,n===2)}
assert.equal(gains.join(),"9,10,11");assert.equal(t.hoopSecs,75)
// After the third extra correct, nothing more is added.
assert.equal(Object.keys(hoopAfterCheck(t,true,false).patch).length,0)
// A miss keeps the time and restarts the run: +5, then +7, then +8.
t={...hoopAfterCheck({},true,true).patch};t={...t,...hoopAfterCheck(t,false,false).patch};assert.equal(t.hoopSecs,45);assert.equal(t.hoopRun,0)
const after=[];for(let n=0;n<3;n++){const r=hoopAfterCheck(t,true,false);after.push(r.gained);t={...t,...r.patch}}
assert.equal(after.join(),"5,7,8");assert.equal(t.hoopSecs,65)
// Shooting does not erase the seconds earned (the math score).
assert.equal(secondsEarned([{...t,hoop:'used'},{hoopEarned:45},{}]),110)
// Old saves (Dec 19 rules) become a fresh 45 s shot.
const migrated=normalizeHoop45({0:{best:3,hoop:'ready',hoopBonus:5},1:{best:1}},null);assert.equal(migrated[0].hoopSecs,45);assert.equal(migrated[1].hoop,undefined)
const {spanishText}=await import('../src/lib/beta-spanish.ts')
// Explain tab: every graph question gets a highlight with a label; algebra skills get Desmos lines.
let graphs=0,desmos=0
for(let seed=1;seed<=400;seed++)for(let topic=0;topic<5;topic++)for(let v=0;v<6;v++){const q=five.preactQuestion(topic,v,seed);if(q.graph){const h=explain.graphHighlight(q);assert.ok(h&&h.label,`highlight ${topic} ${q.variant}`);if(h.segments)assert.ok(h.segments.every(i=>i>=0&&i<q.graph.points.length-1),`segment ${q.variant}`);graphs++}
 const d=explain.desmosPreset(q,topic);if(topic===2||topic===3){assert.ok(d&&d.lines.length,`desmos ${topic}`);assert.ok(d.lines.every(l=>!l.includes('?')));desmos++}else assert.equal(d,null)
 if(topic===1){const p=explain.probabilityCounts(q);assert.ok(p&&p.favorable>0&&p.favorable<p.total)}}
// Number Sense: guess-and-check lines are true inside / false outside; the written-out power reaches the real answer.
let senses=0
for(let seed=1;seed<=400;seed++)for(let v=0;v<8;v++){for(const topic of [1,2,3]){const q=five.preactQuestion(topic,v,seed),ns=explain.numberSense(q,topic);assert.ok(ns&&ns.steps.length>=2,`sense ${topic}`);senses++
 if(topic===2){assert.ok(ns.steps[2].endsWith('true ✓'),ns.steps.join(' | '));assert.ok(ns.steps[3].endsWith('false ✗'),ns.steps.join(' | '))}
 if(topic===3)assert.ok(ns.steps.at(-1).endsWith(`=${q.choices[q.answer]}$`),ns.steps.join(' | '))
 if(topic===1)assert.ok(ns.steps.at(-1).endsWith(`=${q.choices[q.answer]}$`))
 for(const line of ns.steps)assert.notEqual(spanishText(line),line,'Spanish missing: '+line)}
 for(const topic of [0,4])assert.equal(explain.numberSense(five.preactQuestion(topic,v,seed),topic),null)}
assert.equal(explain.preactAffirmations.length,5)
// Spanish for every new student-facing line.
for(const s of [...explain.preactAffirmations,'See it in Desmos','Next question','Get completion report','Complete Reflection','Return to Practice','Shot blocked','How to solve:','Algebraically','Read the graph','Number Sense','Guess and check','Write it out','Is it more or less than half?','I’m confident','I’m OK','I need more practice','Get 3 in a row to earn 45 seconds of shooting',explain.desmosTip(2),explain.desmosTip(3)])assert.notEqual(spanishText(s),s,'Spanish missing: '+s)
console.log(`PASS 45 s gold + bonus to 75 s, miss keeps time, auto-shoot after 3 extra, migration, ${graphs} graph highlights, ${desmos} Desmos presets, ${senses} Number Sense methods, Spanish.`)
