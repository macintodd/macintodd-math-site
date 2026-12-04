import assert from 'node:assert/strict'
import {freshGraphFamilyState,graphFamilyReducer,graphFamilySnapshot,readGraphFamilySnapshot}from'../src/lib/function-family-graphs.ts'
let s=freshGraphFamilyState();assert.equal(graphFamilyReducer(s,{type:'speed-access',seed:12}),s)
for(const[field,value]of Object.entries({first:'Speed',last:'Student',hour:'3'}))s=graphFamilyReducer(s,{type:'identity',field,value})
s=graphFamilyReducer(s,{type:'speed-access',seed:12});assert.equal(s.scene,'ready');assert.equal(s.practice.correct,0);assert.equal(s.practice.best,0)
assert(readGraphFamilySnapshot(graphFamilySnapshot(s,'en',0)))
s=graphFamilyReducer(s,{type:'start-speed',now:1000});assert.equal(s.scene,'speed');assert.equal(s.speed.remainingMs,60000);assert.equal(graphFamilySnapshot(s,'en',0).score,0)
s=graphFamilyReducer(s,{type:'tick',now:61000});assert.equal(s.scene,'speed-result');assert.equal(s.speed.reason,'time')
assert.equal(readGraphFamilySnapshot({...graphFamilySnapshot(s,'en',0),customState:{state:{...s,speedAccess:'yes'},language:'en',scrollY:0}}),null)
console.log('Passed explicit speed shortcut, identity guard, real 60-second timer, no free mastery credit and native snapshot restoration.')
