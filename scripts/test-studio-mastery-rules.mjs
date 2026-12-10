import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const context=vm.createContext({window:{}})
vm.runInContext(fs.readFileSync('public/apps/beta/transformation-studio-rules.js','utf8'),context)
vm.runInContext(fs.readFileSync('public/apps/beta/transformation-studio-bank.js','utf8'),context)
const R=context.window.TransformationStudioRules,B=context.window.TransformationStudio
const slot=()=>R.normalize({stage:'write',values:{},mathValues:{},checks:{}}),wallet=()=>({tokens:0,keepersEarned:0,keepersUsed:0,streak:0,runs:[]})
let s=slot(),t=wallet()
for(let n=1;n<=3;n++){const record=B.written(0,n-1,112,s.writtenStreak);assert.equal(R.completePair(s,t,record,n,0),true);assert.equal(s.writtenStreak,n);assert.equal(R.canMaster(s),n===3);if(n<3)R.nextWritten(s)}
assert.equal(t.tokens,.5,'two clean pairs earn exactly half');assert.equal(s.writtenRecord.f,'abs(x-3)','third vertical given')
R.completePair(s,t,{},20,0);assert.equal(s.writtenStreak,3,'duplicate submit gives no extra credit')
s=slot();t=wallet();R.completePair(s,t,{},1,2);R.nextWritten(s);R.miss(s,t,'write',2,2);R.completePair(s,t,{},3,2);assert.equal(R.canMaster(s),false);assert.equal(s.writtenStreak,0,'miss without keeper resets run');assert.equal(s.writtenRecords.at(-1).firstTry,false)
s=slot();t={...wallet(),tokens:1};R.completePair(s,t,{},1,1);R.nextWritten(s);assert.equal(R.miss(s,t,'write',2,1),true);assert.equal(t.tokens,0);assert.equal(s.writtenStreak,1);assert.equal(R.miss(s,t,'write',3,1),true,'repeat feedback retains protection');assert.equal(t.keepersUsed,1,'repeated errors never consume repeatedly');R.completePair(s,t,{},4,1);assert.equal(s.writtenStreak,1,'corrected pair earns no mastery');assert.equal(R.canMaster(s),false);assert.equal(t.reward.kind,'protected')
for(const available of [0,.25,.5,.75,1,1.5,2]){const x=slot(),w={...wallet(),tokens:available};const paid=R.skip(x,w);assert.equal(paid,Math.min(.25,available));assert.equal(w.tokens,Math.max(0,available-.25));assert.equal(w.keepersSpentOnNew,paid)}
s=slot();t={...wallet(),tokens:.75};s.writtenStreak=2;assert.equal(R.miss(s,t,'write',1,0),false,'fractional keeper cannot protect until whole');assert.equal(t.tokens,.75)
const legacy={stage:'write',explicitOk:true,writtenRecord:{given:'x^2'},values:{equation:'x^2'},mastered:false};R.normalize(legacy);assert.equal(R.canMaster(legacy),false);assert(legacy.legacyWrittenRecord);assert.equal(legacy.explicitOk,false)
const completed={stage:'done',mastered:true,writtenRecord:{given:'x^2'}};R.normalize(completed);assert.equal(completed.mastered,true,'prior completed goal retained')
for(let section=0;section<5;section++)for(let seed=1;seed<=100;seed++)for(let position=0;position<3;position++){const q=B.written(section,position,seed,position);assert(q.symbolic.includes('f('));if(section===4){assert(q.hint.includes('by '+q.a+' and '));assert(q.hint.endsWith((q.k>=0?'add '+q.k:'subtract '+(-q.k))+'.'));const input=q.h>0?'x-'+q.h:q.h<0?'x+'+(-q.h):'x';assert(q.hint.includes('with '+input+' in'));}if(section===0&&position===2)assert.equal(q.f,'abs(x-3)')}
console.log('PASS: first-try three-pair gate, retry exclusion, single-use protection, half rewards, quarter charges incl zero balance, legacy preservation, 1,500 written variants.')
