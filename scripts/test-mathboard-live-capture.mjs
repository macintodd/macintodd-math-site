import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
let now=0,id=0,count=0,value=0
const pending=new Map(),seen=[]
const window={setTimeout(fn,delay){const key=++id;pending.set(key,{fn,at:now+delay});return key},clearTimeout(key){pending.delete(key)}}
const context=vm.createContext({window})
vm.runInContext(fs.readFileSync('public/apps/mathboard-live-capture.js','utf8'),context)
const stream=window.createMathBoardLiveCapture(()=>{count++;seen.push(value)})
function advance(to){for(;;){const next=[...pending].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>to)break;now=next[1].at;pending.delete(next[0]);next[1].fn()}now=to}
assert.equal(count,0,'no mount publish')
for(let t=0;t<500;t+=10){advance(t);value=t;stream.request()}
assert.equal(count,9,'sustained interaction publishes every 50ms, not only after it stops')
value=499;stream.flush();assert.equal(seen.at(-1),499,'final flush reads latest state')
advance(1000);assert.equal(count,10,'no idle stream')
stream.request();stream.cancel();advance(1100);assert.equal(count,10,'restore cancels stale work')
stream.flush();assert.equal(count,10,'no extra release when nothing changed')
console.log('PASS: continuous bounded updates, latest-state final flush, cancellation, no load/idle publication.')
