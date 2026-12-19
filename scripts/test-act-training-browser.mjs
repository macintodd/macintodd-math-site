// Browser walkthrough of ACT Training Day 1 (run against a started site: BASE_URL, default http://localhost:3024).
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {day1Question} from '../src/lib/act-training-day1.ts'
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const base=process.env.BASE_URL||'http://localhost:3024',shots=process.env.SHOTS||'/tmp'
const b=await chromium.launch(process.env.CHROME_BINARY?{executablePath:process.env.CHROME_BINARY}:{}),p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true}),errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto(base+'/apps/beta/act-training-1');await p.getByRole('button',{name:'English',exact:true}).click().catch(()=>{})
await p.getByLabel('First name').fill('Test');await p.getByLabel('Last name').fill('Student');await p.getByLabel('Class hour').selectOption('3')
await p.screenshot({path:shots+'/act1-welcome.png'})
const button=name=>p.getByRole('button',{name,exact:true})
await button('Start the lesson').click()
assert.equal(await p.getByRole('heading',{name:'ACT Training Day 1 · Linear Equations in Context'}).count(),0)
assert.equal(await button('Next: watch the rate').isEnabled(),false)
for(const label of ['100 gallons','30 gallons','Empty tank'])await button(label).click()
await button('Next: watch the rate').click()
for(const rate of [10,20,50])await button(`Fill at ${rate} gal/min`).click()
await button('Try two together').click()
for(let i=0;i<2;i++){
 await p.locator('.day1-choices button').first().click()
 await button('Highlight a clue').click()
 assert.ok(await p.locator('mark').isVisible())
 await button('Check answer').click()
 await button('Next').click()
}
await p.getByRole('heading',{name:'Ready for Skill Practice?'}).waitFor()
assert.equal(await button('Play the one-minute basketball round').count(),0)
await button('Go to independent ACT practice').click()
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('macintodd.progress.beta/act-training-1')).data)
await p.waitForSelector('.acttest-card')
await p.screenshot({path:shots+'/act1-practice.png'})
// Eliminator crosses out a wrong choice, then a wrong answer resets nothing but counts a miss
let st=await saved(),q=day1Question(0,0,st.seed)
await p.getByRole('button',{name:'Answer eliminator'}).click();const wrong=(q.answer+1)%4
await p.locator('.acttest-x').nth(wrong).click();assert.equal((await saved()).topics[0].crossed[0],wrong)
await p.screenshot({path:shots+'/act1-eliminator.png'})
await p.getByRole('button',{name:'Pointer'}).click()
await p.locator('.acttest-choice').nth(wrong).click();await p.getByRole('button',{name:'Check answer',exact:true}).click()
st=await saved();assert.equal(st.topics[0].missed,1)
await p.getByRole('button',{name:'Try a new question',exact:true}).click()
// Gold star on every type: three correct in a row each
for(let type=0;type<6;type++){
 if(type>0)await p.getByRole('button',{name:'Next question type'}).first().click()
 for(let k=0;k<3;k++){st=await saved();const topic=st.topics[type]??{version:0};q=day1Question(type,topic.version,st.seed)
  assert.equal((await p.locator('.acttest-prompt').innerText()).trim(),q.prompt)
  await p.locator('.acttest-choice').nth(q.answer).click();await p.getByRole('button',{name:'Check answer',exact:true}).click()
  if(type===4&&k===0)await p.screenshot({path:shots+'/act1-feedback.png'})
  if(k<2)await p.getByRole('button',{name:'Next question',exact:true}).click()}
 assert.equal((await saved()).topics[type].best,3)}
assert.equal(await p.locator('.acttest-bar>span').evaluate(e=>e.style.width),'100%')
// Bookmark and review
await p.getByRole('button',{name:'Bookmark'}).click();assert.deepEqual((await saved()).bookmarks,[5])
await p.getByRole('button',{name:'Review'}).click();await p.screenshot({path:shots+'/act1-review.png'});await p.locator('.acttest-review button').nth(1).click();assert.equal((await saved()).current,1)
// Calculator window opens, moves and resizes
await p.getByRole('button',{name:'Calculator'}).click();await p.waitForSelector('.acttest-calc')
let box=await p.locator('.acttest-calc').boundingBox();const bar=await p.locator('.acttest-calc-bar h2').boundingBox()
await p.mouse.move(bar.x+40,bar.y+10);await p.mouse.down();await p.mouse.move(bar.x-260,bar.y+40,{steps:6});await p.mouse.up()
let moved=await p.locator('.acttest-calc').boundingBox();assert.ok(moved.x<box.x-200,'moved left')
const grip=await p.locator('.acttest-calc-size').boundingBox();await p.mouse.move(grip.x+18,grip.y+18);await p.mouse.down();await p.mouse.move(grip.x+80,grip.y+60,{steps:5});await p.mouse.up()
const sized=await p.locator('.acttest-calc').boundingBox();assert.ok(sized.width>moved.width+40,'resized')
await p.waitForTimeout(1500);await p.screenshot({path:shots+'/act1-desmos.png'})
await p.getByRole('button',{name:'Close calculator'}).click()
// Scratch paper tab: draw, save per question, flip back to Desmos
await p.getByRole('button',{name:'Scratch paper'}).first().click();await p.waitForSelector('.acttest-scratch .scratch-surface')
const pad=await p.locator('.acttest-scratch .scratch-surface').boundingBox()
await p.mouse.move(pad.x+40,pad.y+40);await p.mouse.down();await p.mouse.move(pad.x+160,pad.y+90,{steps:8});await p.mouse.move(pad.x+220,pad.y+50,{steps:6});await p.mouse.up();await p.waitForTimeout(300)
st=await saved();assert.ok((st.topics[st.current].strokes??[]).length>=1,'scratch stroke saved')
await p.screenshot({path:shots+'/act1-scratch.png'})
await p.getByRole('tab',{name:'Desmos'}).click();assert.equal(await p.locator('#acttest-panel-desmos').isHidden(),false)
await p.getByRole('tab',{name:'Scratch paper'}).click();assert.ok(await p.locator('.acttest-scratch path').count()>=1,'stroke still shown')
await p.getByRole('button',{name:'Close calculator'}).click()
// Spanish
await p.getByRole('button',{name:'Español',exact:true}).click();await p.waitForTimeout(400);await p.screenshot({path:shots+'/act1-spanish.png'})
assert.ok(/Sea|¿|Escribe|Revisar/.test(await p.locator('.acttest-screen').innerText()))
await p.getByRole('button',{name:'English',exact:true}).click().catch(()=>{})
// Report
await p.getByRole('button',{name:'Get my completion record',exact:true}).click();await p.waitForTimeout(300)
await p.screenshot({path:shots+'/act1-report.png'})
// iPad portrait
await p.setViewportSize({width:768,height:1024});await p.goto(base+'/apps/beta/act-training-1');await p.getByRole('button',{name:'Resume saved practice',exact:true}).click();await p.getByRole('button',{name:/Yes/}).first().click()
await p.getByRole('button',{name:'Continue practice',exact:true}).click()
await p.waitForSelector('.acttest-card');const over=await p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);assert.ok(over<=1,'no horizontal overflow '+over)
await p.screenshot({path:shots+'/act1-portrait.png'})
assert.deepEqual(errors,[]);await b.close();console.log('ACT Training Day 1 browser walkthrough passed')
