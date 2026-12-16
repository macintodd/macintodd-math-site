// Tower Climb (December 16, 2026): climb rules, doors, landings, stickers, topics, go word 7, leaderboard section t and card.
// Run: node --experimental-strip-types scripts/test-tower-climb.mjs
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from '../src/lib/tower-climb.ts'
import {reviewQuestion,questionCount} from '../src/lib/eoc-a2-review.ts'
import * as APC from '../src/lib/ap-precalc-eoc-review.ts'
import {practiceApps} from '../src/content/practice-apps.ts'
import {sectionLabels} from '../src/lib/a2-lesson-board.ts'
import {checkGoWord,goWord,localDateKey} from '../src/lib/a2-go-word.ts'

// Topics: every tier has questions; every EOC type appears exactly once outside Mixed; Mixed holds all 22
const base=T.a2Topics.filter(t=>t.id!=='mixed'),seen=base.flatMap(t=>T.tiers.flatMap(x=>t.types[x])).sort((a,b)=>a-b)
assert.deepEqual(seen,Array.from({length:questionCount},(_,i)=>i+1),'each EOC question type in exactly one topic')
for(const t of T.a2Topics)for(const x of T.tiers)assert.ok(t.types[x].length>0,`${t.id} has ${x} questions`)
assert.equal(T.a2Topics.find(t=>t.id==='mixed').types.gold.length+T.a2Topics.find(t=>t.id==='mixed').types.silver.length+T.a2Topics.find(t=>t.id==='mixed').types.bronze.length,22)

// Every type generates a usable question
for(let n=1;n<=questionCount;n++)for(let v=1;v<=40;v++){const q=reviewQuestion(n,12345+v,v);assert.ok(q.typed||q.choices.length===4&&q.answer>=0&&q.answer<4,`q${n} usable`)}

// AP Precalc: each of the 20 types in exactly one topic; every tier filled; questions usable
const apcSeen=T.apcTopics.filter(t=>t.id!=='mixed').flatMap(t=>T.tiers.flatMap(x=>t.types[x])).sort((a,b)=>a-b)
assert.deepEqual(apcSeen,Array.from({length:APC.questionCount},(_,i)=>i+1),'each AP type in exactly one topic')
for(const t of T.apcTopics)for(const x of T.tiers)assert.ok(t.types[x].length>0,`apc ${t.id} has ${x}`)
for(let n=1;n<=APC.questionCount;n++)for(let v=1;v<=40;v++){const q=APC.reviewQuestion(n,777+v,v);assert.ok(q.typed||q.choices.length===4&&q.answer>=0&&q.answer<4,`apc q${n} usable`)}

// Climbing
let c=T.freshClimb(),o
o=T.answer(c,'bronze',true);assert.equal(o.climb.floor,1);assert.equal(o.combo,1)
o=T.answer(o.climb,'silver',true);assert.equal(o.climb.floor,3)
o=T.answer(o.climb,'gold',true);assert.equal(o.combo,2,'3 in a row doubles');assert.equal(o.climb.floor,9)
o=T.answer(o.climb,'bronze',true);assert.equal(o.climb.floor,11,'4th: ×2');assert.deepEqual(o.landings,[10]);assert.equal(o.climb.hearts,3)
o=T.answer(o.climb,'gold',true);assert.equal(o.combo,3,'5 in a row triples');assert.equal(o.climb.floor,20);assert.deepEqual(o.landings,[20])
// Misses: −1 heart, slide 2 but never below the highest landing reached
o=T.answer(o.climb,'gold',false);assert.equal(o.climb.floor,20,'landing catches');assert.equal(o.slid,0);assert.equal(o.climb.hearts,2);assert.equal(o.climb.streak,0)
o=T.answer(o.climb,'bronze',true);o=T.answer(o.climb,'bronze',true);o=T.answer(o.climb,'bronze',true);assert.equal(o.climb.floor,24,'1+1+2')
o=T.answer(o.climb,'silver',false);assert.equal(o.climb.floor,22);assert.equal(o.slid,2)
// Heart back on a new landing only (not on re-reaching an old one)
c={...T.freshClimb(),floor:8,top:12,hearts:1};o=T.answer(c,'gold',true);assert.deepEqual(o.landings,[],'re-reaching floor 10 is not new');assert.equal(o.climb.hearts,1)
c={...T.freshClimb(),floor:28,top:28,hearts:1};o=T.answer(c,'gold',true);assert.deepEqual(o.landings,[30]);assert.equal(o.climb.hearts,2);assert.ok(o.heartBack)
c={...T.freshClimb(),floor:18,top:18,hearts:1};o=T.answer(c,'gold',true);assert.deepEqual(o.landings,[20]);assert.equal(o.climb.hearts,1,'floor 20 is not a rest stop');assert.ok(!o.heartBack)
c={...T.freshClimb(),floor:58,top:58,hearts:3};o=T.answer(c,'gold',true);assert.equal(o.climb.hearts,3,'hearts capped at 3')
// Game over after the last heart; no further changes
c={...T.freshClimb(),hearts:1,floor:5,top:5};o=T.answer(c,'gold',false);assert.ok(o.climb.over);assert.equal(o.climb.floor,3)
assert.equal(T.answer(o.climb,'gold',true).climb.floor,3,'no climbing after the end')
// Doors close high up
assert.ok(T.doorOpen('bronze',24)&&!T.doorOpen('bronze',25));assert.ok(T.doorOpen('silver',49)&&!T.doorOpen('silver',50));assert.ok(T.doorOpen('gold',299))
// Floor cap for the leaderboard rules (≤ 300)
c={...T.freshClimb(),floor:299,top:299,streak:9};assert.equal(T.answer(c,'gold',true).climb.floor,300)
// Zones
assert.equal(T.zoneOf(0).name,'The Garden');assert.equal(T.zoneOf(95).name,'The Galaxy Crown');assert.equal(T.zoneOf(300).name,'The Galaxy Crown')

// Stickers
c=T.freshClimb();let s=[];o=T.answer(c,'bronze',true)
for(let i=0;i<9;i++){const b=o.climb;o=T.answer(b,'bronze',true);s.push(...T.stickersFor(b,o,'bronze',true,new Set(s),()=>0.99))}
assert.ok(s.includes('combo-3')&&s.includes('combo-5')&&s.includes('combo-10'),'combo stickers');assert.ok(s.includes('zone-1'),'floor 10 sticker');assert.ok(s.includes('perfect-10'),'no-miss floor 10')
assert.equal(new Set(s).size,s.length,'no duplicate stickers')
const before={...T.freshClimb(),floor:9,top:9,hearts:1};o=T.answer(before,'gold',true)
assert.ok(T.stickersFor(before,o,'gold',true,new Set(),()=>0.99).includes('comeback'))
assert.ok(T.stickersFor(before,o,'gold',true,new Set(),()=>0).some(id=>id.startsWith('rare-')),'rare drop on gold')
assert.ok(!T.stickersFor(before,o,'silver',true,new Set(),()=>0).some(id=>id.startsWith('rare-')),'no rare drop on silver')
const allRare=new Set(T.stickers.filter(x=>x.rare).map(x=>x.id));assert.ok(!T.stickersFor(before,o,'gold',true,allRare,()=>0).some(id=>id.startsWith('rare-')),'no rare when all owned')
assert.equal(new Set(T.stickers.map(x=>x.id)).size,T.stickers.length)

// pickType avoids an immediate repeat
const topic=T.a2Topics.find(t=>t.id==='functions');for(let i=0;i<50;i++)assert.notEqual(T.pickType(topic,'gold',19,Math.random),19)

// Go word 7, section t, rules, card
assert.equal(sectionLabels.t,'Tower Climb');assert.ok(sectionLabels.p)
const d=localDateKey(new Date());assert.ok(checkGoWord(goWord(d,'3',7),'3',7))
const rules=readFileSync(new URL('../docs/apcalc-survey.rules.json',import.meta.url),'utf8');assert.ok(rules.includes("newData.val() === 't'")&&rules.includes("newData.val() === 'p'"),'rules accept sections t and p')
const card=practiceApps.find(a=>a.slug==='beta/a2-tower-climb');assert.ok(card&&card.category==='Games'&&card.descriptionBullets.length===3)
assert.ok(practiceApps.some(a=>a.slug==='beta/ap-precalc-tower-climb'&&a.courses.includes('precalculus')))
console.log('Tower Climb tests passed')
