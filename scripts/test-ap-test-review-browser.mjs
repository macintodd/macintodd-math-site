// Optional external Playwright; this is not an application dependency.
import assert from 'node:assert/strict'
import {createRequire}from'node:module'
import{mkdtempSync}from'node:fs'
import{tmpdir}from'node:os'
import{join}from'node:path'
import{freshReview,reviewDeck,reviewSlug,reviewTotals,saveReview,loadReview}from'../src/lib/ap-test-review.ts'
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const browser=await chromium.launch({headless:true,...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})})
const origin=process.argv[2]||'http://127.0.0.1:3106',artifacts=mkdtempSync(join(tmpdir(),'macintodd-ap-workspace-')),errors=[],posts=[]
async function open({width=1024,height=768,restore=null,display=false,motion='no-preference',native=true}={}){
 const context=await browser.newContext({viewport:{width,height},hasTouch:true,reducedMotion:motion}),page=await context.newPage()
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.method()==='POST')posts.push(r.url())})
 await page.addInitScript(({restore,native})=>{window.__states=[];window.__motions=[];if(native)window.MathBoardApplet={publishState:s=>window.__states.push(JSON.parse(JSON.stringify(s)))};const animate=Element.prototype.animate;Element.prototype.animate=function(frames,options){window.__motions.push({className:this.className,duration:options.duration});return animate.call(this,frames,options)};if(restore){let fn;Object.defineProperty(window,'mathBoardAppletSetState',{configurable:true,get(){return fn},set(value){fn=value;window.__early=document.readyState;value(restore)}})}},{restore,native})
 await page.goto(origin+'/apps/ap-precalculus-test-review'+(display?'?mathboardDisplay=1':''),{waitUntil:'networkidle'});return{page,context}
}
const snap=p=>p.evaluate(()=>window.__states.at(-1))
const state=async p=>(await snap(p)).customState.state
const settle=p=>p.waitForTimeout(310)
async function overflow(p){assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal page overflow');assert.equal(await p.locator('.katex-error').count(),0)}
async function expanded(p,wide=true){await settle(p);const b=await p.evaluate(()=>Object.fromEntries(['.apt-layout','.apt-question','.apt-answer-tabs','.apt-scratch','.scratch-surface'].map(s=>[s,document.querySelector(s).getBoundingClientRect().toJSON()])));assert(b['.apt-question'].bottom<=b['.apt-scratch'].top+1);assert(b['.scratch-surface'].width>=b['.apt-layout'].width*.9);assert(b['.scratch-surface'].height>260);if(wide){assert(b['.apt-answer-tabs'].right<=b['.apt-question'].left+1);assert(b['.scratch-surface'].bottom<=await p.evaluate(()=>innerHeight)+2,JSON.stringify(b))}await overflow(p)}
const fixture=(id,version=2)=>{const deck=reviewDeck(42,version),index=deck.findIndex(q=>q.id===id);assert(index>=0,id);return{customState:{widget:reviewSlug,version:1,language:'en',scrollY:0,state:{first:'Workspace',last:'Student',hour:'2',p:{...freshReview(42),version,index},selected:1,message:'',resume:'',saved:false,info:false,scratch:false,strokes:[],erase:false,completion:null,resumeMirror:null}}}}
try{
 // All current questions keep the same prompt/choice order and selection while moving.
 const{page:p,context}=await open({restore:fixture('end-zero')});assert.equal(await p.evaluate(()=>window.__states.length),0);assert.equal(await p.evaluate(()=>window.__early),'loading')
 assert((await p.locator('.apt-choices .op-limits').count())>0);assert((await p.locator('.apt-choices munder').count())>0)
 await p.screenshot({path:join(artifacts,'limits.png'),fullPage:true})
 for(let i=0;i<24;i++){
  await p.getByRole('button',{name:`Question ${i+1}`,exact:true}).click();const prompt=await p.locator('.apt-question h2').innerText(),choices=await p.locator('.apt-choices').innerText()
  await p.locator('.apt-choices>button').nth(1).click();await p.evaluate(()=>{window.__question=document.querySelector('.apt-question');window.__surface=document.querySelector('.scratch-surface')})
  await p.getByRole('tab',{name:'Scratch paper',exact:true}).click();await expanded(p)
  assert.equal(await p.locator('.apt-question h2').innerText(),prompt);assert(await p.evaluate(()=>window.__question===document.querySelector('.apt-question')&&window.__surface===document.querySelector('.scratch-surface')))
  assert.equal((await state(p)).selected,1)
  if(i===0)await p.screenshot({path:join(artifacts,'expanded.png'),fullPage:true})
  await p.getByRole('tab',{name:'Answer choices',exact:true}).click();await settle(p);assert.equal(await p.locator('.apt-choices').innerText(),choices);assert.equal(await p.locator('.apt-choices>button').nth(1).getAttribute('aria-pressed'),'true');await overflow(p)
 }
 // Ink commits once after a stroke. Tool/layout survive hide/show and quiet early restoration.
 await p.getByRole('tab',{name:'Scratch paper',exact:true}).click();await expanded(p);const surface=await p.locator('.scratch-surface').boundingBox(),before=await p.evaluate(()=>window.__states.length)
 await p.mouse.move(surface.x+60,surface.y+60);await p.mouse.down();await p.mouse.move(surface.x+160,surface.y+110,{steps:6});await p.waitForTimeout(40);assert.equal(await p.evaluate(()=>window.__states.length),before);await p.mouse.up();await p.waitForFunction(()=>window.__states.at(-1).customState.state.strokes.length===1)
 await p.getByRole('button',{name:'Eraser',exact:true}).click();const saved=await snap(p),path=await p.locator('.scratch-surface>path').getAttribute('d');await p.getByRole('tab',{name:'Answer choices',exact:true}).click();await settle(p);await p.getByRole('tab',{name:'Scratch paper',exact:true}).click();await expanded(p);assert.equal(await p.locator('.scratch-surface>path').getAttribute('d'),path)
 // Rapid reversal starts at the current visual bounds and cancels the old motion.
 for(let i=0;i<4;i++){await p.locator('#apt-answer-tab').dispatchEvent('click');await p.locator('#apt-scratch-tab').dispatchEvent('click');assert((await p.locator('.apt-layout').evaluate(e=>e.getAnimations({subtree:true}).length))<=3)}
 await expanded(p);assert.equal(await p.locator('.scratch-surface>path').getAttribute('d'),path)
 // A native restore interrupting local motion is immediate, quiet and animation-free.
 await p.locator('#apt-answer-tab').dispatchEvent('click');const prior=await p.evaluate(()=>window.__states.length);await p.evaluate(saved=>window.mathBoardAppletSetState(saved),saved);await settle(p);assert.equal(await p.evaluate(()=>window.__states.length),prior);assert.equal(await p.locator('.apt-layout').evaluate(e=>e.getAnimations({subtree:true}).length),0);assert(await p.locator('.apt-layout-scratch').isVisible())
 const motions=await p.evaluate(()=>window.__motions);assert(motions.length>=144);assert(motions.every(m=>m.duration===240));const count=await p.evaluate(()=>window.__states.length);await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>window.__states.length),count,'no animation-frame publication')
 await context.close()
 for(const display of[false,true]){const{page:q,context:c}=await open({restore:saved,display});assert(await q.locator('.apt-layout-scratch').isVisible());assert.equal(await q.locator('.scratch-surface>path').getAttribute('d'),path);assert.equal(await q.locator('.scratch-tools button[aria-pressed=true]').innerText(),'Eraser');assert.equal(await q.evaluate(()=>window.__states.length),0);assert.equal(await q.evaluate(()=>window.__motions.length),0);await q.waitForTimeout(300);assert.equal(await q.evaluate(()=>window.__states.length),0);await c.close()}
 // Graph questions, long equations, Spanish, small screens, legacy saved questions.
 for(const[width,height]of[[1024,700],[1180,820],[768,1024],[390,844]]){for(const id of['graph-one-sided','construct-numerator']){const{page:q,context:c}=await open({width,height,restore:fixture(id)});await q.getByRole('tab',{name:'Scratch paper',exact:true}).click();await expanded(q,width>700);await q.screenshot({path:join(artifacts,`${id}-${width}.png`),fullPage:true});await q.getByRole('tab',{name:'Answer choices',exact:true}).click();await settle(q);await overflow(q);await c.close()}}
 const{page:r,context:rc}=await open({motion:'reduce',restore:fixture('end-zero')});await r.getByRole('tab',{name:'Scratch paper',exact:true}).press('Home');await r.getByRole('tab',{name:'Answer choices',exact:true}).press('End');assert.equal(await r.locator('.apt-layout-scratch').count(),1);assert.equal(await r.evaluate(()=>window.__motions.length),0);await rc.close()
 const{page:es,context:ec}=await open({restore:fixture('end-zero')});await es.getByRole('button',{name:'Español',exact:true}).click();await es.locator('#apt-scratch-tab').click();await expanded(es);await es.screenshot({path:join(artifacts,'spanish.png'),fullPage:true});await es.locator('#apt-answer-tab').click();await settle(es);assert((await es.locator('.apt-choices .op-limits').count())>0);await ec.close()
 const{page:legacy,context:lc}=await open({restore:fixture('table-limits',1)});await legacy.getByRole('tab',{name:'Scratch paper',exact:true}).click();await expanded(legacy);await lc.close()
 // Ordinary browser, immutable first score, locked attempts, local code round-trip.
 const{page:n,context:nc}=await open({native:false});await n.locator('[name=first]').fill('Ordinary');await n.locator('[name=last]').fill('Browser');await n.locator('[name=hour]').selectOption('1');await n.getByRole('button',{name:'Start Skill Practice',exact:true}).click();await n.getByRole('tab',{name:'Scratch paper',exact:true}).click();await expanded(n);await n.getByRole('tab',{name:'Answer choices',exact:true}).click();await settle(n);await n.locator('.apt-choices>button').first().click();await n.getByRole('button',{name:'Check answer',exact:true}).click();assert.equal(await n.locator('.apt-choices>button:disabled').count(),4);await nc.close()
 const progress=saved.customState.state.p;assert.deepEqual(loadReview(saveReview(progress,{first:'Workspace',last:'Student',hour:'2'}),{first:'Workspace',last:'Student',hour:'2'}),progress);assert.equal(reviewTotals(progress).firstAnswered,0)
 assert.deepEqual(errors,[]);assert.deepEqual(posts,[]);console.log('Passed 24 question/choice layouts, stacked limits, full-width scratch, stable question/ink DOM and selected answer, 240ms compositor motion, rapid/native/reduced motion safety, ink/tool/legacy restore, Spanish, iPad/phone, locked checks and no data POSTs. Screenshots:',artifacts)
}finally{await browser.close()}
