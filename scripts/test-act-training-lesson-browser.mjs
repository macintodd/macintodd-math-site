// Browser walkthrough of the ACT Training Day 1 lesson ("The Playbook"): tank slides, spot the parts,
// basketball round, equation examples, guided problems, Skill Practice word + 10 questions, then the ACT screen.
// Run against a started site: BASE_URL (default http://localhost:3024). Takes about 3 minutes (two 1-minute rounds).
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {idKinds,idQuestion,guidedKinds,skillSet,skillCodeWidget} from '../src/lib/act-training-day1-lesson.ts'
import {goWord,localDateKey} from '../src/lib/a2-go-word.ts'
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const base=process.env.BASE_URL||'http://localhost:3024',shots=process.env.SHOTS||'/tmp'
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true}),errors=[]
p.on('pageerror',e=>errors.push(e.message))
const lesson=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('macintodd.progress.beta/act-training-1')).data.lesson)
const btn=name=>p.getByRole('button',{name,exact:true})
await p.goto(base+'/apps/beta/act-training-1');await btn('English').click().catch(()=>{})
assert.equal(await p.locator('.act-header h1').count(),0,'no title on the student page')
await p.getByLabel('First name').fill('Test');await p.getByLabel('Last name').fill('Student');await p.getByLabel('Class hour').selectOption('3')
await btn('Start the Playbook').click()
assert.equal((await p.locator('.actl-top-name').innerText()).trim(),'Test Student')
// Slide 1: what are you finding
for(const n of ['How much drink is in the cooler?','How long has it been filling?','How fast is it filling?'])await btn(n).click()
await p.waitForTimeout(1200);await p.screenshot({path:shots+'/actl-1-find.png'});await btn('Next').click()
// Slide 2: starting amount
for(const n of ['Start with 100 gallons','Start with 30 gallons','Start empty']){await btn(n).click();await p.waitForTimeout(1500)}
assert.ok(await p.getByText('starts at ground level',{exact:false}).count(),'zero AKA note');await p.screenshot({path:shots+'/actl-2-start.png'});await btn('Next').click()
// Slide 3: rate with the graph
for(const r of [10,20,50]){await btn(`Fill at ${r} gal/min`).click();await p.waitForTimeout(r===50?2500:5000)}
await p.waitForTimeout(2600);assert.deepEqual((await lesson()).rates.sort((a,c)=>a-c),[10,20,50]);await p.screenshot({path:shots+'/actl-3-rate.png'});await btn('Next').click()
// Slide 4: spot the parts, a hint first (does not count), then 3 in a row
let l=await lesson(),q=idQuestion(idKinds[0],l.id.seed*13);await btn('Highlight it for me').click();assert.ok(await p.locator('.actl-mark').count())
await p.locator('.actl-choice').nth(q.answer).click();await btn('Check').click();assert.equal((await lesson()).id.streak,0);await p.screenshot({path:shots+'/actl-4-spot.png'});await btn('Next question').click()
for(let k=1;k<=3;k++){l=await lesson();q=idQuestion(idKinds[l.id.n%3],l.id.seed*13+l.id.n);await p.locator('.actl-choice').nth(q.answer).click();await btn('Check').click();if(k<3)await btn('Next question').click()}
assert.ok((await lesson()).id.done);await p.getByRole('button',{name:/Basketball practice/}).click()
// Slide 5: basketball, 1 minute
await p.waitForSelector('.acthoop iframe');await p.waitForTimeout(3000);await p.screenshot({path:shots+'/actl-5-hoop.png'})
await p.waitForSelector('.acthoop-over',{timeout:70000});await p.screenshot({path:shots+'/actl-5-hoop-over.png'});await btn('Next').click()
// Slide 6: build the equation
for(const e of ['Example 1','Example 2','Example 3']){await btn(e).click();await p.waitForTimeout(e==='Example 1'?1200:400);if(e==='Example 1')await p.screenshot({path:shots+'/actl-6-build.png'});await p.waitForFunction(n=>JSON.parse(localStorage.getItem('macintodd.progress.beta/act-training-1')).data.lesson.examples.length>=n,['Example 1','Example 2','Example 3'].indexOf(e)+1,{timeout:15000})}
await p.waitForTimeout(400);await p.screenshot({path:shots+'/actl-6-formula.png'});await btn('Next').click()
// Slide 7: two guided problems, five parts each
for(let pr=0;pr<2;pr++)for(let part=0;part<5;part++){l=await lesson();q=idQuestion(guidedKinds[part],l.id.seed*7+500+pr*41);await p.locator('.actl-choice').nth(q.answer).click();await btn('Check').click()
 if(pr===1&&part===3)await p.screenshot({path:shots+'/actl-7-guided.png'})
 await (part<4?btn('Next'):pr===0?btn('Problem 2'):btn('Skill Practice')).click()}
// Slide 8: Skill Practice word (a wrong word is refused), then 10 questions
await p.getByLabel('Skill Practice word').fill('NOPE');await btn('Start Skill Practice').click();assert.ok(await p.getByRole('alert').filter({hasText:'not today'}).count())
await p.getByLabel('Skill Practice word').fill(goWord(localDateKey(),'3',skillCodeWidget).toLowerCase());await btn('Start Skill Practice').click()
l=await lesson();const set=skillSet(l.skill.seed)
for(let i=0;i<10;i++){await p.locator('.actl-choice').nth(i<3?(set[i].answer+1)%4:set[i].answer).click();await btn('Check').click();if(i===0)await p.screenshot({path:shots+'/actl-8-skill.png'});await btn('Next').click()}
await p.screenshot({path:shots+'/actl-8-result.png'});l=await lesson();assert.equal(l.skill.best,7);assert.ok(l.skill.passed)
await p.getByRole('button',{name:/Basketball practice/}).click();await p.waitForSelector('.acthoop-over',{timeout:75000});await btn('Next').click()
await p.waitForSelector('.acttest-card');await p.screenshot({path:shots+'/actl-9-act.png'})
// iPad portrait: lesson slide fits without sideways scrolling
await p.setViewportSize({width:768,height:1024});await p.goto(base+'/apps/beta/act-training-1');await btn('Resume saved practice').click();await p.getByRole('button',{name:/Yes/}).first().click()
await p.evaluate(()=>0);const over=await p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);assert.ok(over<=1,'no horizontal overflow '+over)
assert.deepEqual(errors,[]);await b.close();console.log('ACT Training Day 1 lesson walkthrough passed')
