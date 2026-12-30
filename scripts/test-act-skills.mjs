// Problem-type data for the teacher's "Analyze data": names match the widgets, tries are counted right, sessions add up once.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {actCategories,skillLabs,skillStat,skillStats,skillsCsv} from '../src/lib/act-skills.ts'
import {newestSessions,scoresCsv} from '../src/lib/act-codes.ts'
import {actGroups,preactLabs,trainingDays} from '../src/lib/act-hub.ts'
import {proModules} from '../src/lib/act-pro.ts'
import {mixedCategories} from '../src/lib/act-pro-mixed.ts'
const sources=[['p5','preact-five','preactSkills'],['p6','preact-six-ten','preactSixSkills'],['p11','preact-11-15','round3Skills'],['p16','preact-16-20','round4Skills'],['p21','preact-21-25','round5Skills'],['p26','preact-26-30','round6Skills'],['p31','preact-31-36','round7Skills'],...[1,2,3,4,5,6,7,8].map(d=>[`day${d}`,`act-training-day${d}`,`day${d}Types`])]
for(const [id,file,key] of sources)assert.deepEqual(skillLabs.find(l=>l.id===id).skills.map(s=>s[0]),[...(await import(`../src/lib/${file}.ts`))[key]],id)
// Mixed Review sends pro<category + 1>_<topic>, so its category order must be modules 1 to 6
mixedCategories.forEach((c,i)=>assert.deepEqual(skillLabs.find(l=>l.id===`pro${i+1}`).skills.map(s=>s[0]),[...c.skills],c.name))
assert.equal(skillLabs.length,sources.length+6)
for(const l of skillLabs)for(const [,c] of l.skills)assert.ok(actCategories.includes(c))
mixedCategories.forEach((c,i)=>assert.ok(skillLabs.find(l=>l.id===`pro${i+1}`).skills.every(s=>s[1]===c.name)))
const C={right:true},H={right:true,hint:true},M={right:false},X={right:false,hint:true}
assert.deepEqual(skillStat([C,H,M,X,C]),{a:5,m:2,h:2,r:'CHMXC'})
assert.equal(skillStat([M,M,...Array(10).fill(C)]).r,'C'.repeat(10))
assert.deepEqual(skillStats([{id:'pro1_0',tries:[C]},{id:'pro1_1',tries:[]},{id:'pro1_0',tries:[M]}]),{pro1_0:{a:2,m:1,h:0,r:'CM'}})
// a session resumed later on is saved twice (same start time): only the newest copy counts, for skills and for scores
const e=(updatedAt,day,s)=>({uid:'u',day,updatedAt,s})
const tree={CKKE9K:{p5:{'aaa-k1':e(1,'2027-01-07',{p5_0:skillStat([M,M])}),'bbb-k1':e(5,'2027-01-08',{p5_0:skillStat([M,M,C])}),'aaa-k2':e(9,'2027-01-12',{p5_0:skillStat([C]),p5_2:skillStat([M])})},pro6c:{'aaa-k3':e(3,'2027-01-07',{pro1_4:skillStat([M])})},pro1:{'aaa-k4':e(4,'2027-01-09',{pro1_4:skillStat([H,X])})}}}
const csv=skillsCsv({CKKE9K:{section:'2',teacher:'todd',addedAt:1}},tree).trim().split('\n')
assert.equal(csv[0],'Access code,Section,Skill ID,Problem type,ACT category,Lab,Tries,Misses,Hints used,Last ten,Last worked')
assert.deepEqual(csv.slice(1),['CKKE9K,2,p5_0,Read a distance–time graph,Functions,PreACT 1–5,4,2,0,MMCC,2027-01-12','CKKE9K,2,p5_2,Linear inequalities,Algebra,PreACT 1–5,1,1,0,M,2027-01-12','CKKE9K,2,pro1_4,Vectors,Number & Quantity,ACT Pro 1,3,2,2,MHX,2027-01-09'])
assert.equal(newestSessions(tree.CKKE9K.p5).length,2);assert.deepEqual(newestSessions(undefined),[])
const p=(updatedAt,correct)=>({gold:1,of:5,correct,seconds:0,points:0,made:0,day:'2027-01-07',updatedAt})
assert.match(scoresCsv({},{CKKE9K:{p5:{'aaa-k1':p(1,3),'bbb-k1':p(2,8)}}}).split('\n')[1],/^CKKE9K,,1,8,0,0,1,/)
// rules: writes only for listed codes, reads only for teachers, nothing else accepted
const s=JSON.parse(readFileSync(new URL('../docs/apcalc-survey.rules.json',import.meta.url))).rules.skillStats
assert.match(s['.read'],/teacherAuth/);assert.match(s.$code.$widget.$session['.write'],/studentCodes/);assert.equal(s.$code.$widget.$session.$other['.validate'],false)
// macintodd.net/act: every card opens a page that exists
const {existsSync}=await import('node:fs')
assert.equal(preactLabs.length,7);assert.equal(trainingDays.length,8)
for(const c of [...actGroups,...preactLabs,...trainingDays,...proModules])assert.ok(existsSync(new URL(`../src/app${c.href}/page.tsx`,import.meta.url)),c.href)
const info=readFileSync(new URL('../public/info.html',import.meta.url),'utf8')
assert.ok(info.indexOf('<h2>ACT</h2>')<info.indexOf('Teaching the A2'),'ACT comes first');assert.ok(info.includes('href="/apps/beta/act-teacher"'))
console.log('PASS ACT skill data: names, counts, resumed sessions, file, rules, /act pages, info page')
