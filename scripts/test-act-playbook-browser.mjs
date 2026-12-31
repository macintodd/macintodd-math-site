// Browser walkthrough of a Playbook Training Day (Days 2–8): scouting report, every concept slide's three buttons,
// Spot it (3 in a row), basketball round, Beat the Defense (both games), Skill Practice word + 10 questions,
// second basketball round, then the ACT practice screen (one correct answer), Spanish and an iPad portrait check.
// Usage: DAY=2 BASE_URL=http://localhost:3024 node --experimental-strip-types scripts/test-act-playbook-browser.mjs
// Takes about 3 minutes (two 1-minute rounds); ROUNDS=skip presses Skip shooting instead. Screenshots go to SHOTS (default /tmp).
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {goWord,localDateKey} from '../src/lib/a2-go-word.ts'
const day=Number(process.env.DAY||2)
const L=await import(`../src/lib/act-training-day${day}-lesson.ts`),Q=await import(`../src/lib/act-training-day${day}.ts`)
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const base=process.env.BASE_URL||'http://localhost:3024',shots=process.env.SHOTS||'/tmp',slug=`beta/act-training-${day}`
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true}),errors=[]
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|desmos/i.test(m.text()))errors.push(m.text())})
const lesson=()=>p.evaluate(s=>JSON.parse(localStorage.getItem('macintodd.progress.'+s)).data.lesson,slug)
const btn=name=>p.getByRole('button',{name,exact:true})
const esc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
const pickText=async text=>{await p.locator('.actl-choice').filter({hasText:new RegExp(`^[A-D]${esc(text)}$`)}).first().click()}
await p.goto(`${base}/apps/${slug}`);await btn('English').click().catch(()=>{})
await p.getByLabel('First name').fill('Test');await p.getByLabel('Last name').fill('Student');await btn('No access code? Practice without saving scores').click()
await btn('Start the Playbook').click()
const skip=process.env.ROUNDS==='skip',endRound=async()=>{if(skip){await p.waitForTimeout(3500);await btn('Skip shooting').click();return}await p.getByRole('button',{name:'Next',exact:true}).waitFor({timeout:75000});await btn('Next').click()}
// Reopen the saved lesson with some fields changed
const reopen=async patch=>{await p.evaluate(([s,d])=>{const k='macintodd.progress.'+s,v=JSON.parse(localStorage.getItem(k));Object.assign(v.data.lesson,d);localStorage.setItem(k,JSON.stringify(v))},[slug,patch]);await p.reload();await btn('Resume saved practice').click();await btn('I don’t have a code').click();await p.getByRole('button',{name:/Yes/}).first().click({timeout:3000}).catch(()=>{})}
let shot=0,replays=0
const snap=async name=>{await p.screenshot({path:`${shots}/pb${day}-${String(++shot).padStart(2,'0')}-${name}.png`})}
for(let guard=0;guard<30;guard++){
 const l=await lesson()
 if(await p.locator('.pb-jumbo').count()){await p.waitForTimeout(2500);await snap('scout');await btn('🏀 Learn the play').click();continue}
 // Bullets typed one at a time (Day 2 slides 1 to 3): Next until the buttons appear.
 // The step button is gone while a line types; a tap on the list shows the whole line.
 if(await p.locator('.pbu-lines').count())while(!await p.locator('.actl-buttons').count()){await p.locator('.actp-bullets').click();const step=p.locator('.actp-step');if(await step.count())await step.click();await p.waitForTimeout(60)}
 if(await p.locator('.actl-right').count()&&await p.locator('.actl-buttons .act-btn').count()){
  const n=await p.locator('.actl-buttons .act-btn').count()
  for(let i=0;i<n;i++){await p.locator('.actl-buttons .act-btn').nth(i).click();await p.waitForTimeout(i===n-1?3200:1600)
   // Replay under a moving drawing: it plays again and ends on the same picture
   if(await p.locator('.pb-replay').count()){const pic=()=>p.locator('.actl-right .pb-svg').first().innerHTML();await p.waitForTimeout(1600);const end=await pic();await p.locator('.pb-replay button').click();await p.waitForTimeout(150);assert.notEqual(await pic(),end,'Replay plays again');await p.waitForTimeout(3300);assert.equal(await pic(),end,'Replay ends on the same picture');if(!replays++)await snap('replay')}}
  // Back: a small arrow in the corner of the box, never in the row with Next
  assert.equal(await p.locator('.actl-nav .actp-back').count(),0)
  await snap('concept');await btn('Next').click();continue}
 if(await p.locator('.acthoop').count()){await p.waitForTimeout(3000);await snap('hoop');const at=(await lesson()).slide;await endRound()
  // One minute only: the time left is saved, there is no way back, and a used minute opens no court
  const now=await lesson();assert.equal(now.slide,at+1);assert.ok(skip?now.hoop[0]<60:now.hoop[0]===0,'time left '+now.hoop[0]);assert.equal(await btn('Back').count(),0,'no way back to basketball')
  await reopen({slide:at,hoop:[0,60]});assert.equal(await p.locator('.acthoop').count(),0);assert.ok(await p.getByText('Basketball practice: minute used').count());await snap('hoop-used');await btn('Next').click();continue}
 if(await p.getByRole('heading',{name:/Beat the Defense|Spot/}).count()===0&&await p.locator('.actl-code').count()){
  await p.getByLabel('Skill Practice word').fill(goWord(localDateKey(),'3',L[`day${day}CodeWidget`]));await snap('code');await btn('Start Skill Practice').click();continue}
 if(await p.locator('.pb-final').count()){await snap('beat-final');await btn('Go to Skill Practice').click();continue}
 const h=(await p.locator('.actl-head h2').first().innerText().catch(()=>'')).trim()
 if(/^Skill Practice/.test(h)){const qs=L[`day${day}SkillSet`](l.skill.seed);for(let i=0;i<10;i++){const q=qs[i];await pickText(q.choices[q.answer]);if(i===0)await snap('skill');await btn('Check').click();await btn('Next').click()}
  assert.ok(await p.getByText('You passed Skill Practice!').count());await snap('skill-pass');await btn('🏀 Basketball practice: 1 minute').click()
  await p.waitForTimeout(2000);await endRound();assert.ok((await lesson()).hoop[1]<60);break}
 if(/Beat the Defense/.test(h)){for(let game=0;game<2;game++)for(let part=0;part<L.beatKinds.length;part++){const q=L.beatDrill(game,part,l.spot.seed)
   if(game===0&&part===0){await pickText(q.choices[(q.answer+1)%4]);await btn('Check').click();await snap('beat-miss');await btn('Try again').click()}
   await pickText(q.choices[q.answer]);await btn('Check').click();if(game===1&&part===L.beatKinds.length-1)await snap('beat');await btn('Next').click()}
  continue}
 if(l.slide!==undefined&&await p.locator('.act-run').count()){const sp=l.spot
  for(let k=0;k<3;k++){const n=sp.n+k,q=L.spotDrill(n,sp.seed*13+n);await pickText(q.choices[q.answer]);await btn('Check').click();if(k<2)await btn('Next question').click()}
  await snap('spot');await btn('🏀 Basketball practice: 1 minute').click();continue}
 throw Error('Unknown slide '+JSON.stringify(l).slice(0,300))
}
// ACT practice screen
await p.locator('.acttest-screen').waitFor();assert.match(await p.locator('.acttest-strip').innerText(),new RegExp(`TRAINING DAY ${day}`))
const st=await p.evaluate(s=>JSON.parse(localStorage.getItem('macintodd.progress.'+s)).data,slug)
const q=Q[`day${day}Question`](0,0,st.seed);await p.locator('.acttest-choice').nth(q.answer).click();await btn('Check answer').click()
assert.ok(await p.locator('.act-feedback-right').count(),'ACT practice correct answer accepted');await snap('act')
assert.equal(Q[`day${day}Types`].length,6)
// Spanish and iPad portrait
await btn('Español').click();await p.waitForTimeout(600);await snap('act-es');await btn('English').click()
await p.setViewportSize({width:768,height:1024});await p.waitForTimeout(400);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'no horizontal overflow on iPad portrait')
assert.deepEqual(errors,[],errors.join('\n'))
assert.ok(replays>0,'at least one Replay button');await b.close();console.log(`ACT Training Day ${day} Playbook walkthrough passed`)
