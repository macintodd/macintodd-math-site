// ACT Pro Lab · Mixed Review: ACT's shares, question order, scoring, "Try one like this", and Spanish with all modules loaded.
import assert from 'node:assert/strict'
import {spanishText} from '../src/lib/beta-spanish.ts'
import {roundCoach} from '../src/lib/preact-rounds-coach.ts'
import {formSize,mixedCategories,mixedClock,mixedForms,mixedItems,mixedQuestion,mixedShotSeconds,mixedTest,proMixedInfo,proMixedSkill,proMixedTitle,scoreMixed,similarItem} from '../src/lib/act-pro-mixed.ts'
assert.equal(formSize('full'),45);assert.equal(formSize('class'),25)
// act.org reporting categories: share of the test, in percent, for the full size
const shares=[[10,12],[17,20],[17,20],[17,20],[12,15],[20,20]]
mixedForms.full.counts.forEach((n,i)=>{const s=n/45*100;assert(s>=shares[i][0]&&s<=shares[i][1],`${mixedCategories[i].name} ${s}`)})
for(const f of ['full','class']){const pace=mixedForms[f].minutes*60/formSize(f);assert(Math.abs(pace-3000/45)<1,`${f} pace ${pace}`)}
for(const c of mixedCategories){assert.equal(c.skills.length,5);assert.equal(roundCoach[c.key].length,5)}
const same=q=>[q.prompt,...q.givens,JSON.stringify(q.figure??''),...q.choices].join('|'),kind=q=>q.variant.replace(/-(up|down|most|least)$/,''),letters=[0,0,0,0]
let total=0;const changed=new Map()
for(let seed=1;seed<=300;seed++)for(const form of ['full','class']){
 const items=mixedItems(form,seed),qs=items.map(mixedQuestion);total+=qs.length;assert.equal(items.length,formSize(form))
 assert.deepEqual(items.map(i=>JSON.stringify(i)),mixedItems(form,seed).map(i=>JSON.stringify(i)),'a saved test comes back the same')
 mixedForms[form].counts.forEach((n,c)=>{const mine=items.filter(i=>i.cat===c);assert.equal(mine.length,n);assert.equal(new Set(mine.map(i=>i.topic)).size,Math.min(5,n),'skills take turns')
  const kinds=items.flatMap((x,i)=>x.cat===c?[`${x.topic} ${qs[i].variant}`]:[]);assert.equal(new Set(kinds).size,kinds.length,`same kind twice: ${kinds}`)})
 items.forEach((x,i)=>i&&assert.notEqual(x.cat,items[i-1].cat,'neighbors differ'))
 assert.equal(new Set(qs.map(same)).size,qs.length);assert.equal(new Set(qs.map(q=>q.id)).size,qs.length)
 for(const q of qs){letters[q.answer]++;assert.equal(q.choices.length,4);assert(q.answer>=0&&q.answer<4)}
 // Spanish: loading six modules together must not change the wording any line had when it was made
 if(seed<=150){const seen=[];items.forEach((x,i)=>{const q=mixedQuestion(x),tip=mixedCategories[x.cat].tip(q);assert(qs[i].formula);for(const l of [q.prompt,...q.solution,...q.traps.filter(Boolean),...(q.textChoices?q.choices:[]),q.formula.name,...(tip?[tip.before,tip.after]:[])]){if(!/[a-z]{3}/i.test(l.replace(/\$[^$]*\$/g,'')))continue;const sp=spanishText(l);assert.notEqual(sp,l,l);seen.push([l,sp])}})
  for(const [l,sp] of seen){const now=spanishText(l);if(now.toLowerCase()!==sp.toLowerCase())changed.set(l,[sp,now])}}
 // scoring: all right, all blank, one category missed
 const key=qs.map(q=>q.answer),all=scoreMixed(items,qs,key);assert.equal(all.correct,qs.length);assert.equal(all.next,-1);assert.equal(all.blank,0)
 const none=scoreMixed(items,qs,[]);assert.equal(none.correct,0);assert.equal(none.blank,qs.length);assert.equal(none.next,mixedForms[form].counts.indexOf(Math.max(...mixedForms[form].counts)))
 const cat=seed%6,part=scoreMixed(items,qs,key.map((a,i)=>items[i].cat===cat?(a+1)%4:a));assert.equal(part.next,cat);assert.equal(part.correct,qs.length-mixedForms[form].counts[cat]);assert.equal(part.blank,0);assert.equal(part.byCat[cat].correct,0)
 assert.equal(mixedTest(form,seed).questions.length,qs.length)
 if(seed<=40)items.forEach((x,i)=>{const a=mixedQuestion(similarItem(x,1)),b=mixedQuestion(similarItem(x,2));for(const n of [a,b]){assert.equal(kind(n),kind(qs[i]));assert.notEqual(same(n),same(qs[i]))}assert.notEqual(same(a),same(b))})
}
assert.equal(changed.size,0,JSON.stringify([...changed].slice(0,5)))
assert(letters.every(n=>n>total*.2),String(letters))
assert.equal(mixedClock(3000000),'50:00');assert.equal(mixedClock(59001),'1:00');assert.equal(mixedClock(0),'0:00');assert.equal(mixedClock(-5),'0:00')
assert.equal(mixedShotSeconds(0),10);assert.equal(mixedShotSeconds(31),31)
for(const s of [proMixedTitle,proMixedSkill,...proMixedInfo.map(i=>i.value),...mixedCategories.flatMap(c=>[c.name,c.affirm,...c.skills])].filter(s=>s!=='Matrices'))assert.notEqual(spanishText(s),s,s)
console.log(`PASS ${total} Mixed Review questions in 600 tests: ACT shares, order, scoring, similar questions and Spanish; answer letters A–D ${letters.join('/')}.`)
