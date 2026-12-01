import assert from 'node:assert/strict'
import {a2SingleQuestion,a2RigidFamilies,rigidQuestion,sameCurve,curveValue} from '../src/lib/rigid-skills.ts'
import {kinds,fromKind,transformLabel} from '../src/lib/transformation-notation.ts'
// Algebra 2 single graphical transformations: only the five A2 parents, a visible change, and one unambiguous correct choice.
const identity={h:0,k:0,rx:false,ry:false},labelTransforms=new Map()
for(const n of [1,2,3,4])for(const k of kinds){const t=fromKind(k,n);labelTransforms.set(transformLabel(t),t)}
let seed=12345;const rng=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32
const seenFamilies=new Set(),seenKinds=new Set(),familyCounts={}
for(let i=0;i<5000;i++){
 const q=a2SingleQuestion(i,false,rng)
 assert(a2RigidFamilies.includes(q.family),q.family);seenFamilies.add(q.family);familyCounts[q.family]=(familyCounts[q.family]??0)+1
 assert(!sameCurve(q.family,identity,q.transform),'transformation must visibly change the graph')
 assert.equal(q.choices.length,6);assert.equal(new Set(q.choices).size,6);assert(q.choices.includes(q.answer))
 for(const choice of q.choices){const t=labelTransforms.get(choice);assert(t,choice)
  assert(!sameCurve(q.family,identity,t),'no invisible distractors')
  if(choice!==q.answer)assert(!sameCurve(q.family,t,q.transform),`equivalent distractor ${choice} for ${q.answer} on ${q.family}`)}
 const kind=Object.entries({up:q.transform.k>0,down:q.transform.k<0,left:q.transform.h<0,right:q.transform.h>0,reflectX:q.transform.rx,reflectY:q.transform.ry}).find(([,v])=>v)[0];seenKinds.add(`${q.family}:${kind}`)
}
assert.deepEqual([...seenFamilies].sort(),[...a2RigidFamilies].sort())
for(const f of a2RigidFamilies)assert(familyCounts[f]>800&&familyCounts[f]<1200,`${f}: ${familyCounts[f]} of 5000`)
for(const kind of ['up','down','reflectX'])assert(seenKinds.has(`constant:${kind}`))
for(const f of ['constant','absolute','quadratic'])assert(!seenKinds.has(`${f}:reflectY`),`${f} y-axis reflection is invisible`)
assert(!seenKinds.has('constant:left')&&!seenKinds.has('constant:right'))
assert.equal(curveValue('constant',{h:0,k:0,rx:true,ry:false},3),-1)
// The unscored example stays the Skill 4 example, and Precalculus Skill 4 still uses its own families.
assert.deepEqual(a2SingleQuestion(0,true),rigidQuestion(4,0,true))
console.log('Passed 5,000 A2 single rigid graph questions: five families only, visible changes, six unique non-equivalent choices.')
// Two graphical transformations: four A2 parents (a constant line cannot show two distinct moves), never reducible to one move, six unique non-equivalent two-move choices.
{const {a2DoubleQuestion,a2DoubleFamilies,looksSimpler}=await import('../src/lib/rigid-skills.ts')
 const pool=new Map();for(const n of [1,2,3,4])for(const h of [-n,n])for(const k of [-n,n])for(const t of [{h,k,rx:false,ry:false},{h,k:0,rx:true,ry:false},{h:0,k,rx:true,ry:false},{h:0,k,rx:false,ry:true}])pool.set(transformLabel(t),t)
 const counts={},shapes=new Set()
 for(let i=0;i<4000;i++){const q=a2DoubleQuestion(i,false,rng);assert(a2DoubleFamilies.includes(q.family),q.family);counts[q.family]=(counts[q.family]??0)+1
  assert(!looksSimpler(q.family,q.transform),`${q.family} ${q.answer} looks like one move`)
  assert.equal(q.choices.length,6);assert.equal(new Set(q.choices).size,6);assert(q.choices.includes(q.answer));assert(q.answer.includes('; then'))
  for(const choice of q.choices){const t=pool.get(choice)??q.transform;assert(!looksSimpler(q.family,t),choice);if(choice!==q.answer)assert(!sameCurve(q.family,t,q.transform),`equivalent ${choice} vs ${q.answer} on ${q.family}`)}
  shapes.add(`${q.family}:${Number(q.transform.rx)}${Number(q.transform.ry)}${Number(!!q.transform.h)}${Number(!!q.transform.k)}`)}
 for(const f of a2DoubleFamilies)assert(counts[f]>800,`${f}: ${counts[f]}`)
 for(const f of ['absolute','quadratic'])assert(!shapes.has(`${f}:0101`),`${f}: y-axis reflection is invisible`)
 const demo=a2DoubleQuestion(0,true);assert.equal(demo.family,'quadratic');assert.equal(demo.answer,'Translated left 2 units; then translated up 1 unit')
 console.log('Passed 4,000 A2 two-move graph questions: four parents, no one-move look-alikes, six unique non-equivalent choices.')}
