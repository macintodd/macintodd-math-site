// Browser-to-MathBoard reporting (December 8, 2026): hash, session claiming, progress, submission and the quiz metadata.
import assert from 'node:assert/strict'
const B=await import('../src/lib/mathboard/browser-report.ts')
const Q=await import('../src/lib/a2-quiz-report.ts')
const R=await import('../src/lib/a2-review.ts')

// Hash must match MathBoard: trim + lowercase + SHA-256 hex
assert.equal(await B.hashMacintoddID('  ABC '),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')

// In-memory Firestore stand-in that applies the v3 rule ideas (roster on create, owner/stale on update)
function fakeBackend(uid,store){
 return {uid,
  getAssignment:async code=>store.assignments[code]??null,
  getSession:async(code,hash)=>store.sessions[`${code}/${hash}`]??null,
  createSession:async(code,hash,d)=>{if(!store.assignments[code]?.isOpen||!store.roster.includes(hash))throw Error('permission-denied');store.sessions[`${code}/${hash}`]={...d,isComplete:false,lastActiveMs:store.now}},
  updateSession:async(code,hash,{touch,release,...d})=>{const s=store.sessions[`${code}/${hash}`];if(!s)throw Error('not-found');const stale=store.now-(s.lastActiveMs??0)>15*60000;if(s.ownerUID!==uid&&!stale)throw Error('permission-denied');Object.assign(s,d,release?{lastActiveMs:0}:touch?{lastActiveMs:store.now}:{})},
  getProgress:async(code,hash)=>store.progress[`${code}/${hash}`]??null,
  setProgress:async(code,hash,progressData,counts)=>{const s=store.sessions[`${code}/${hash}`];if(!store.assignments[code]?.isOpen||s?.ownerUID!==uid)throw Error('permission-denied');store.progress[`${code}/${hash}`]={progressData,...counts,savedMs:store.now}},
  addSubmission:async(code,id,d)=>{const s=store.sessions[`${code}/${d.alternateIDHash}`];if(s?.ownerUID!==uid||!(d.score>=0&&d.score<=d.possible))throw Error('permission-denied');store.submissions.push({id,...d})},
 }
}
const hash=await B.hashMacintoddID('ALG-7K2QX'),code='a2-transformations-quiz'
const store={now:Date.now(),assignments:{},roster:[hash],sessions:{},progress:{},submissions:[]}
const asDevice=uid=>{globalThis.window={__mathboardBrowserMock:fakeBackend(uid,store)}}
asDevice('ipad-1')
assert.equal((await B.loginToMathBoard(code,'ALG-7K2QX',store.now)).reason,'unavailable')
store.assignments[code]={isOpen:false}
assert.equal((await B.loginToMathBoard(code,'ALG-7K2QX',store.now)).reason,'closed')
store.assignments[code]={isOpen:true}
assert.equal((await B.loginToMathBoard(code,'WRONG-ID',store.now)).reason,'not-recognized')
let r=await B.loginToMathBoard(code,' alg-7k2qx ',store.now);assert.ok(r.ok);assert.equal(r.progress,null);assert.equal(r.session.hash,hash)
await B.saveMathBoardProgress(r.session,{seed:5,answers:{q1:'a'},current:1,events:[],startedAt:1,submittedAt:null},{currentScore:1,questionsAnswered:3})
{const saved=store.progress[`${code}/${hash}`];assert.equal(saved.currentScore,1);assert.equal(saved.questionsAnswered,3);assert.ok(Number.isInteger(saved.currentScore));assert.ok(!('currentScore' in JSON.parse(saved.progressData)),'counts are top-level, not in the JSON')}
// Same browser may reclaim after a reload; another device is locked out for 15 minutes
assert.ok((await B.loginToMathBoard(code,'ALG-7K2QX',store.now)).ok)
asDevice('ipad-2');assert.equal((await B.loginToMathBoard(code,'ALG-7K2QX',store.now)).reason,'active-elsewhere')
// Stop & resume later releases the lock so the other device can continue with the cloud progress
asDevice('ipad-1');await B.releaseMathBoardSession(r.session)
asDevice('ipad-2');r=await B.loginToMathBoard(code,'ALG-7K2QX',store.now);assert.ok(r.ok);assert.equal(r.progress.data.seed,5);assert.deepEqual(r.progress.data.answers,{q1:'a'})
// Old device can no longer write
asDevice('ipad-1');await assert.rejects(B.saveMathBoardProgress({code,hash,sessionToken:'x'},{},{currentScore:0,questionsAnswered:0}))

// Quiz metadata: everything except names and class hour, all strings
asDevice('ipad-2')
const questions=R.quizQuestions(77),answers=Object.fromEntries(questions.slice(0,15).map(q=>[q.id,q.answer]))
const events=[{kind:'left',at:Date.UTC(2026,11,8,15,1),seconds:12.4},{kind:'fullscreen',at:Date.UTC(2026,11,8,15,2),seconds:0}]
const m=Q.quizMathBoardMetadata({questions,answers,events,startedAt:Date.UTC(2026,11,8,15,0),submittedAt:Date.UTC(2026,11,8,15,14,5),seed:77,reflection:{question:'How independently can you identify transformations?',confidence:4,confidenceLabel:'I can do it independently',difficulty:3,difficultyLabel:'Just right'}})
assert.equal(m.score,15);assert.equal(m.possible,20)
assert.equal(m.metadata.scoreDisplay,'15/20');assert.equal(m.metadata.timeUsed,'14:05');assert.equal(m.metadata.timesLeftQuiz,'1');assert.equal(m.metadata.fullScreenExits,'1');assert.equal(m.metadata.secondsAway,'12')
assert.equal(m.metadata.reflectionAnswer1,'4/5 — I can do it independently');assert.equal(m.metadata.reflectionAnswer2,'3/5 — Just right')
for(let i=1;i<=20;i++){const row=JSON.parse(m.metadata[`q${String(i).padStart(2,'0')}`]);assert.equal(row.correct,i<=15);assert.ok(row.correctAnswer&&row.studentAnswer)}
assert.equal(JSON.parse(m.metadata.q20).studentAnswer,'(no answer)')
assert.ok(Object.values(m.metadata).every(v=>typeof v==='string'))
assert.equal(Object.keys(m.metadata).filter(k=>k.startsWith('skill_')).length,R.reviewSkills.length)
const blob=JSON.stringify(m).toLowerCase();for(const word of ['first','last','name','hour'])assert.ok(!Object.keys(m.metadata).some(k=>k.toLowerCase().includes(word)),`no ${word} key`)
assert.ok(!blob.includes('selfreportedname')&&!blob.includes('classhour'))
await B.submitMathBoardScore(r.session,m.score,m.possible,m.metadata)
assert.equal(store.submissions.length,1);assert.equal(store.submissions[0].alternateIDHash,hash);assert.equal(store.sessions[`${code}/${hash}`].isComplete,true)
assert.ok(!('classHour' in store.submissions[0])&&!('selfReportedName' in store.submissions[0]))
console.log('MathBoard browser report: hash, roster/closed/unavailable checks, one-device lock with reload and release, cloud resume, name-free metadata and submission.')
