// Browser walkthrough of the ACT Training Day 1 lesson ("The Playbook"): build A = 40 + 10t, starting
// amounts, fill rates, everyday problems, spot the parts, basketball round, guided problems, Skill Practice word + 10 questions, then the ACT screen.
// Run against a started site: BASE_URL (default http://localhost:3024). PART=1 (default) walks the opening slides, PART=2 the rest (starting from work saved in the old format).
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {idKinds,idQuestion,guidedKinds,skillSet,skillCodeWidget} from '../src/lib/act-training-day1-lesson.ts'
import {checks,countChecks,stories} from '../src/lib/act-training-day1-opening.ts'
import {goWord,localDateKey} from '../src/lib/a2-go-word.ts'
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const base=process.env.BASE_URL||'http://localhost:3024',shots=process.env.SHOTS||'/tmp'
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true}),errors=[],part=process.env.PART||'1';p.setDefaultTimeout(12000)
// REAL_DESMOS=1 uses desmos.com; otherwise a small stand-in with the same calls, for places where desmos.com is blocked.
if(!process.env.REAL_DESMOS)await p.route('https://www.desmos.com/**',r=>r.fulfill({contentType:'text/javascript',body:`window.Desmos={GraphingCalculator(el){let rows=[{id:'1',type:'expression',latex:''}],b={left:-10,right:10,bottom:-10,top:10};const on={},fire=n=>(on[n]||[]).forEach(f=>f(n,{})),draw=()=>{el.textContent='[stand-in for Desmos] '+rows.map(r=>r.latex).join(' | ')+' '+JSON.stringify(b)};const c={graphpaperBounds:{get mathCoordinates(){return b}},observe:(n,f)=>(on[n]=on[n]||[]).push(f),observeEvent:(n,f)=>(on[n]=on[n]||[]).push(f),getExpressions:()=>rows,setExpression(e){const i=rows.findIndex(r=>r.id===e.id);if(i<0)rows.push({type:'expression',...e});else rows[i]={...rows[i],...e};draw();fire('change')},removeExpression(e){rows=rows.filter(r=>r.id!==e.id);draw()},setMathBounds(x){b=x;draw();fire('graphpaperBounds')},getState:()=>({rows,b}),setState(s){rows=s.rows;b=s.b;draw()},resize(){},destroy(){el.textContent=''}};window.fakeDesmos=c;draw();return c}}`}))
p.on('pageerror',e=>errors.push(e.message))
const lesson=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('macintodd.progress.beta/act-training-1')).data.lesson)
const btn=name=>p.getByRole('button',{name,exact:true})
await p.goto(base+'/apps/beta/act-training-1');await btn('English').click().catch(()=>{})
assert.equal(await p.locator('.act-header h1').count(),0,'no title on the student page')
const signIn=async()=>{const i=p.locator('.code-signin input');await i.nth(0).fill('Test');await i.nth(1).fill('Student');await btn('No access code? Practice without saving scores').click()}
await signIn()
assert.equal(await p.locator('.skill-welcome-skills li').count(),6);assert.ok(await p.locator('.acttest-roll').count());await p.screenshot({path:shots+'/actl-0-start.png'});await btn('Start the Playbook').click()
assert.equal((await p.locator('.actl-top-name').innerText()).trim(),'Test Student')
const quick=async(q,shot,next='Next')=>{const c=p.locator('.actp-check .actl-choice');await c.nth((q.answer+1)%q.choices.length).click();await btn('Check').click();assert.ok(await p.locator('.actp-hint').count(),'a miss gives a hint');for(const nx of await btn('Next').all())assert.ok(await nx.isDisabled());await c.nth(q.answer).click();await btn('Check').click();assert.ok(await p.locator('.actp-yes').count());await p.screenshot({path:shots+shot});await btn(next).click()}
const typed=async()=>{await p.locator('.actp-bullets').click();await p.waitForTimeout(150)}
if(part==='1'){
// Slide 1: the two forms, the word problem with its question, then What is y? b? m? x?, one line at a time
const row=()=>p.locator('.actp-named').nth(1).locator('.actp-row').getAttribute('aria-label'),lines=async n=>{for(let i=0;i<n;i++){await typed();if(i<n-1)await btn('Next').click()}assert.equal(await p.locator('.actp-bullets li').count(),n)}
await p.screenshot({path:shots+'/actl-1a-meet.png'});await btn('See example').click();assert.equal(await btn('What is y?').count(),0,'problem first');assert.ok(/Write the model/.test(await p.locator('.actp-problem').innerText()))
await btn('Back').click();assert.ok(await btn('See example').count(),'back to the previous view');await btn('See example').click();await p.waitForTimeout(4600);await p.screenshot({path:shots+'/actl-1b-problem.png'});assert.equal(await btn('What is b?').count(),0,'one idea at a time')
await btn('What is y?').click();await p.waitForTimeout(500);assert.equal(await btn('Next').count(),0,'Next waits for the line');assert.equal(await btn('Substitute A → y').count(),0);await lines(2);await p.screenshot({path:shots+'/actl-1c-y.png'});await btn('Substitute A → y').click();assert.equal(await row(),'A =')
await btn('What is b?').click();await lines(3);await p.waitForTimeout(300);assert.ok(await p.locator('.acttank-point').count());await p.screenshot({path:shots+'/actl-1d-b.png'});await btn('Substitute 40 → b').click();assert.equal(await row(),'A = 40 gallons');assert.equal(await btn('What is m?').count(),0,'clues first');await p.waitForTimeout(1000);await btn('Next').click();await p.waitForTimeout(300);await typed();assert.equal(await p.locator('.actp-clues li').count(),4);await p.screenshot({path:shots+'/actl-1d-clues.png'})
await btn('What is m?').click();await lines(3);assert.equal(await p.locator('.actp-frac>span').count(),2);await p.waitForTimeout(2500);assert.ok(/50/.test(await p.locator('.acttank-big').innerHTML()),'one minute went by');await p.locator('.acttank-replay').click();await p.waitForTimeout(150);assert.ok(/40/.test(await p.locator('.acttank-big').innerHTML()),'replay starts at 40 again');await p.waitForTimeout(2600);assert.ok(/50/.test(await p.locator('.acttank-big').innerHTML()),'and fills one more time');await p.screenshot({path:shots+'/actl-1e-m.png'});await btn('Substitute 10 → m').click();assert.equal(await row(),'A = 40 + 10x')
await btn('What is x?').click();await lines(3);await p.waitForTimeout(200);await p.screenshot({path:shots+'/actl-1f-x.png'});await btn('Substitute t → x').click();assert.equal(await row(),'A = 40 + 10t')
for(const m of ['1 minute','2 minutes','3 minutes']){await btn(m).click();await p.waitForTimeout(Number(m[0])*900+300);if(m[0]==='2')await p.waitForTimeout(900),await p.screenshot({path:shots+'/actl-1g-plug2.png'})}
await p.waitForTimeout(900);assert.ok(/70 gallons/.test(await p.locator('.actp-plug').innerText()));assert.equal(await p.locator('.actp-tally span').count(),3)
await btn('What is m?').click();assert.equal(await row(),'A = 40 + 10t','looking back keeps the equation');await btn('What is x?').click();await btn('Fill the tank').click();await quick(checks.meet,'/actl-1h-check.png')
// Slide 2: starting amounts
for(const n of ['Start with 100 gallons','Start with 30 gallons','Start empty']){await btn(n).click();await p.waitForTimeout(60);assert.equal(Number(await p.locator('.acttank-big').innerHTML()),n.includes('100')?100:n.includes('30')?30:0,'the amount is there at once');await p.waitForTimeout(300);if(n.includes('30'))await p.screenshot({path:shots+'/actl-2-start.png'})}
await quick(checks.start,'/actl-2-check.png')
// Slide 3: pick a rate, meet (0, 0), tap the red valve on the drawing, fill for 10 minutes
for(const r of [10,20,50]){await btn(`Fill at ${r} gal/min`).click();await typed();if(r===10)await p.screenshot({path:shots+'/actl-3-origin.png'});await (r===10?p.locator('.acttank-valve').click():p.locator('.actp-valve').click());await p.waitForTimeout(r===50?2500:4900);if(r===50){await p.screenshot({path:shots+'/actl-3-filling.png'});await p.waitForTimeout(2500)}}
assert.deepEqual((await lesson()).rates,[10,20,50]);await p.screenshot({path:shots+'/actl-3-rate.png'});await quick(checks.rate,'/actl-3-check.png')
// Slide 4: everyday problems, find A / b / m, then use the slider
// First: what is x counting? One line at a time, work 3 hours, then three quick questions
await lines(3);assert.equal(await p.locator('.actp-check').count(),0);await p.screenshot({path:shots+'/actl-4a-count.png'})
await btn('Work 1 hour').click();await btn('Work 1 more hour').click();await btn('Work 1 more hour').click();await p.waitForTimeout(1000);assert.ok(/x = 3 hours[\s\S]*\$36/.test(await p.locator('.actx-board').innerText()));await p.screenshot({path:shots+'/actl-4b-worked.png'})
for(const [i,c] of countChecks.entries()){await quick(c,`/actl-4c-check${i}.png`,i<2?'Next question':'Go to the problems')}
await btn('Back').click();await btn('Go to the problems').click()
for(const [i,st] of stories.entries()){await p.locator('.actp-tabs button').nth(i).click();for(const n of ['What is y?','Starting amount (b)','Slope (m)','What is x?'])await btn(n).click()
 assert.ok(await p.locator('.actl-mark').count()>=3);if(st.key==='drain')assert.equal((await p.locator('.actp-loud').innerText()).trim(),'DRAINS');await btn('Check').click();assert.ok(await p.locator('.actp-hint').count());await p.locator('.actp-slide input').fill(String(st.target));if(i===0)await btn('More').click(),await btn('Less').click()
 await btn('Check').click();assert.ok(await p.locator('.actp-yes').count(),st.key);await p.screenshot({path:`${shots}/actl-4-${st.key}.png`})}
await btn('Next').click()
assert.equal((await lesson()).slide,4)
// Spanish and iPad portrait on the graph slide
await p.evaluate(()=>{const k='macintodd.progress.beta/act-training-1',s=JSON.parse(localStorage.getItem(k));s.data.lesson.slide=3;localStorage.setItem(k,JSON.stringify(s))});await p.reload();await btn('Resume saved practice').click();await btn('I don’t have a code').click();await p.getByRole('button',{name:/Yes/}).first().click({timeout:3000}).catch(()=>{});await btn('Español').click();await p.setViewportSize({width:820,height:1180});await p.waitForTimeout(300);assert.ok(await p.getByRole('heading',{name:'Los problemas lineales están en todas partes'}).count());await p.screenshot({path:shots+'/actl-es-portrait.png'});await btn('Volver').click();await p.getByRole('heading',{name:'¿Qué está contando x?'}).waitFor();await p.screenshot({path:shots+'/actl-es-count.png'})
}else{
// Work saved before the Dec 29 2026 rewrite (slide 3 was "Spot the parts") opens on the same activity
await p.evaluate(()=>{const k='macintodd.progress.beta/act-training-1',s=JSON.parse(localStorage.getItem(k)),l=s.data.lesson;s.data.lesson={slide:3,found:[0,1,2],starts:[100,30,0],vol:0,rates:[10,20,50],examples:[],id:l.id,guided:l.guided,code:false,skill:l.skill};localStorage.setItem(k,JSON.stringify(s))})
await p.reload();await btn('Resume saved practice').click();await btn('I don’t have a code').click();await p.getByRole('button',{name:/Yes/}).first().click({timeout:3000}).catch(()=>{})
// Slide 5: spot the parts, a hint first (does not count), then 3 in a row
let l=await lesson(),q=idQuestion(idKinds[0],l.id.seed*13);await btn('Highlight it for me').click();assert.ok(await p.locator('.actl-mark').count());assert.equal(await btn('Back').count(),0,'a new section has no Back')
await p.locator('.actl-choice').nth(q.answer).click();await btn('Check').click();assert.equal((await lesson()).id.streak,0);await p.screenshot({path:shots+'/actl-5-spot.png'});await btn('Next question').click()
for(let k=1;k<=3;k++){l=await lesson();q=idQuestion(idKinds[l.id.n%3],l.id.seed*13+l.id.n);await p.locator('.actl-choice').nth(q.answer).click();await btn('Check').click();if(k<3)await btn('Next question').click()}
assert.ok((await lesson()).id.done);await p.getByRole('button',{name:/Basketball practice/}).click()
// Slide 6: basketball, 1 minute
await p.waitForSelector('.acthoop iframe');await p.waitForTimeout(5000);await p.screenshot({path:shots+'/actl-6-hoop.png'});l=await lesson();assert.ok(l.hoop[0]<60&&l.hoop[0]>=50,'the minute is being used: '+l.hoop[0])
// Reloading or coming back never refills the minute; a used minute turns the button off
const putBack=async patch=>{await p.evaluate(d=>{const k='macintodd.progress.beta/act-training-1',s=JSON.parse(localStorage.getItem(k));Object.assign(s.data.lesson,d);localStorage.setItem(k,JSON.stringify(s))},patch);await p.reload();await btn('Resume saved practice').click();await btn('I don’t have a code').click();await p.getByRole('button',{name:/Yes/}).first().click({timeout:3000}).catch(()=>{})}
await putBack({slide:4,hoop:[0,60]});assert.ok(await p.getByRole('button',{name:/minute used/}).isDisabled());await p.screenshot({path:shots+'/actl-6-used.png'});await putBack({slide:5,hoop:[0,60]});assert.equal(await p.locator('.acthoop').count(),0);await btn('Next').click()
// Slide 7: wrap-up, a full problem in Desmos, one line at a time
assert.equal(await btn('Back').count(),0,'no way back to basketball')
const read=async n=>{for(let i=0;i<n;i++){await p.locator('.actp-bullets').click();await p.waitForTimeout(150);if(i<n-1)await btn('Next').click()}},shot=n=>p.screenshot({path:`${shots}/actl-7${n}.png`}),fake=!process.env.REAL_DESMOS
await read(3);await btn('Next').click()
await read(1);await p.waitForTimeout(fake?200:3000);assert.equal(await btn('Next').count(),0,'type it first');await shot('a-type')
if(fake){await p.evaluate(()=>window.fakeDesmos.setExpression({id:'1',latex:'y=25x+150'}));assert.ok(await p.getByText('It is in Desmos!').count(),'typed by the student');await p.evaluate(()=>window.fakeDesmos.setExpression({id:'1',latex:''}))}
await p.getByRole('button',{name:/Enter it for me/}).click();await p.waitForTimeout(1600);await shot('b-line');await btn('Next').click()
await read(1);assert.equal(await btn('Next').count(),0);await shot('c-window');await btn('Set the window for me').click();await p.waitForTimeout(600);await shot('d-window');await btn('Next').click()
await read(2);await p.getByRole('button',{name:/Enter it for me/}).click();await p.waitForTimeout(1400);await btn('Next').click()
const answer=async(bad,good)=>{const i=p.locator('.actw-form input');await i.fill(bad);await btn('Check').click();assert.ok(await p.locator('.actp-hint').count());await i.fill(good);await btn('Check').click();assert.ok(await p.locator('.actw-answer').count())}
await read(1);await answer('27','825');await shot('e-value');await btn('Next').click()
await read(2);await p.getByRole('button',{name:/Enter it for me/}).click();await p.waitForTimeout(1300);await btn('Next').click()
await read(1);await btn('Show the point for me').click();await p.waitForTimeout(400);await shot('f-point');await answer('1000','34');await btn('Next').click()
await p.locator('.actp-check .actl-choice').nth(1).click();await btn('Check').click();await btn('Next').click()
// Slide 8: entering the practice; the Skill Practice word is an extra door
assert.equal(await p.locator('.actw-splash ol li').count(),6);assert.equal(await btn('Back').count(),0);await p.waitForTimeout(1700);await p.screenshot({path:shots+'/actl-8-splash.png'})
await btn('Español').click();await p.waitForTimeout(300);assert.ok(await p.getByText('Ahora entras a la práctica',{exact:false}).count());await btn('English').click()
await btn('My teacher gave me a Skill Practice word').click()
// Extra: two guided problems, five parts each
for(let pr=0;pr<2;pr++)for(let part=0;part<5;part++){l=await lesson();q=idQuestion(guidedKinds[part],l.id.seed*7+500+pr*41);await p.locator('.actl-choice').nth(q.answer).click();await btn('Check').click()
 if(pr===1&&part===3)await p.screenshot({path:shots+'/actl-7-guided.png'})
 await (part<4?btn('Next'):pr===0?btn('Problem 2'):btn('Skill Practice')).click()}
// Extra: Skill Practice word (a wrong word is refused), then 10 questions
await p.getByLabel('Skill Practice word').fill('NOPE');await btn('Start Skill Practice').click();assert.ok(await p.getByRole('alert').filter({hasText:'not today'}).count())
await p.getByLabel('Skill Practice word').fill(goWord(localDateKey(),'9',skillCodeWidget).toLowerCase());await btn('Start Skill Practice').click()
l=await lesson();const set=skillSet(l.skill.seed)
for(let i=0;i<10;i++){await p.locator('.actl-choice').nth(i<3?(set[i].answer+1)%4:set[i].answer).click();await btn('Check').click();if(i===0)await p.screenshot({path:shots+'/actl-8-skill.png'});await btn('Next').click()}
await p.screenshot({path:shots+'/actl-8-result.png'});l=await lesson();assert.equal(l.skill.best,7);assert.ok(l.skill.passed)
await p.getByRole('button',{name:/Basketball practice/}).click();await btn('Skip shooting').click()
await btn('Next: start the practice').click();await p.waitForSelector('.acttest-card');await p.screenshot({path:shots+'/actl-9-act.png'})
}
// iPad portrait: lesson slide fits without sideways scrolling
await p.setViewportSize({width:768,height:1024});const over=await p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);assert.ok(over<=1,'no horizontal overflow '+over)
assert.deepEqual(errors,[]);await b.close();console.log('ACT Training Day 1 lesson walkthrough passed')
