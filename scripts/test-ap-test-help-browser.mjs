import assert from 'node:assert/strict'
import {createRequire}from'node:module'
import{mkdtempSync}from'node:fs'
import{tmpdir}from'node:os'
import{join}from'node:path'
import katex from 'katex'
import{freshReview,reviewDeck,reviewSlug,reviewTotals}from'../src/lib/ap-test-review.ts'
import{helpFor,freshHelpView}from'../src/lib/ap-test-review-help.ts'
import{penLayout}from'../src/lib/math-pen.ts'
import{reviewMathTex}from'../src/lib/ap-test-review-presentation.ts'
import{spanishText}from'../src/lib/beta-spanish.ts'
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),browser=await chromium.launch({headless:true,...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})}),origin=process.argv[2]||'http://127.0.0.1:3107',artifacts=mkdtempSync(join(tmpdir(),'ap-help-')),errors=[],posts=[]
const fixture=(id,version=2)=>{const deck=reviewDeck(42,version);return{customState:{widget:reviewSlug,version:1,language:'en',scrollY:0,state:{first:'Help',last:'Student',hour:'3',p:{...freshReview(42),version,index:deck.findIndex(q=>q.id===id)},selected:-1,message:'',resume:'',saved:false,info:false,scratch:false,strokes:[],erase:false,completion:null,resumeMirror:null,helpView:freshHelpView()}}}}
async function open({width=1024,height=768,motion='no-preference',restore=fixture('end-zero'),display=false}={}){const context=await browser.newContext({viewport:{width,height},hasTouch:true,reducedMotion:motion}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.method()==='POST')posts.push(r.url())});await page.addInitScript(({restore})=>{window.__states=[];window.MathBoardApplet={publishState:s=>window.__states.push(JSON.parse(JSON.stringify(s)))};let fn;Object.defineProperty(window,'mathBoardAppletSetState',{configurable:true,get(){return fn},set(v){fn=v;v(restore)}})},{restore});await page.goto(origin+'/apps/ap-precalculus-test-review'+(display?'?mathboardDisplay=1':''),{waitUntil:'networkidle'});return{page,context}}
const snap=p=>p.evaluate(()=>window.__states.at(-1)),state=async p=>(await snap(p)).customState.state
const overflow=async p=>{assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(await p.locator('.katex-error').count(),0)}
try{
 const{page:p,context}=await open();assert.equal(await p.evaluate(()=>window.__states.length),0)
 // Independently verify every generated MathML tree is completely supported, including Spanish.
 let rendered=0
 for(const version of[1,2])for(const q of reviewDeck(42,version))for(const step of helpFor(q).steps)for(const es of[false,true]){
  const tex=reviewMathTex(step.tex,es?spanishText:undefined),markup=katex.renderToString(tex,{output:'mathml',throwOnError:true}),tree=await p.evaluate(markup=>{const root=new DOMParser().parseFromString(markup,'application/xml').querySelector('math');function tree(el){return{tag:el.localName,text:el.textContent,attrs:Object.fromEntries([...el.attributes].map(a=>[a.name,a.value])),children:[...el.children].map(tree)}}return tree(root)},markup),box=penLayout(tree)
  assert(box&&box.strokes.length>0,`${q.id}: ${tex}`);assert(Number.isFinite(box.width)&&box.width>0);assert(box.strokes.every(s=>[s.x,s.y,s.sx,s.sy].every(Number.isFinite)));rendered++
 }
 await p.locator('.apt-help-tools').getByRole('button',{name:'Hint',exact:true}).click();assert(await p.getByRole('dialog').isVisible());assert((await p.locator('.apt-hint-copy').innerText()).includes('highest powers'));await p.getByRole('button',{name:'Another hint',exact:true}).click();assert((await p.locator('.apt-hint-copy').innerText()).includes('denominator'));assert.equal((await state(p)).p.help.filter(Boolean).length,1)
 const hintSnapshot=await snap(p);await p.getByRole('button',{name:'Back to my work',exact:true}).click()
 // Preserve student ink through playback.
 await p.getByRole('tab',{name:'Scratch paper',exact:true}).click();await p.waitForTimeout(300);const b=await p.locator('.scratch-surface').boundingBox();await p.mouse.move(b.x+25,b.y+60);await p.mouse.down();await p.mouse.move(b.x+100,b.y+120,{steps:5});await p.mouse.up();await p.waitForTimeout(80);const ink=await p.locator('.scratch-surface>path').getAttribute('d')
 await p.locator('.apt-scratch-help').getByRole('button',{name:'Solution',exact:true}).click();await p.waitForTimeout(350);assert(await p.locator('.apt-current-step svg').isVisible());assert.equal(await p.locator('.apt-pen-fallback').count(),0);const current=await state(p);assert.equal(current.p.help[current.p.index],3);assert.equal(reviewTotals(current.p).firstAnswered,0);assert.equal((await snap(p)).score,0);assert.equal((await snap(p)).extraData.questionsUsingHints,1);assert.equal((await snap(p)).extraData.questionsViewingSolutions,1)
 await p.getByRole('button',{name:'Pause',exact:true}).click();const paused=await snap(p),elapsed=paused.customState.state.helpView.elapsed;assert(elapsed>100&&elapsed<3000);const count=await p.evaluate(()=>window.__states.length);await p.waitForTimeout(600);assert.equal(await p.evaluate(()=>window.__states.length),count,'no frame publication');assert.equal((await state(p)).helpView.step,0)
 await p.screenshot({path:join(artifacts,'paused-ink.png'),fullPage:true});await p.getByRole('button',{name:'Play',exact:true}).click();await p.waitForTimeout(3000-elapsed+160);assert.equal((await state(p)).helpView.step,1);await p.getByRole('button',{name:'Pause',exact:true}).click()
 await p.getByRole('button',{name:'Read all steps',exact:true}).click();assert(await p.locator('.apt-written-steps').isVisible());await p.screenshot({path:join(artifacts,'all-steps.png'),fullPage:true});await p.getByRole('button',{name:'Back to the replay',exact:true}).click();await p.getByRole('button',{name:'My scratch work',exact:true}).click();assert.equal(await p.locator('.scratch-surface>path').getAttribute('d'),ink)
 // Early help restore is quiet, no old animation replay; help dialogs restore too.
 for(const saved of[paused,hintSnapshot])for(const display of[false,true]){const{page:q,context:c}=await open({restore:saved,display});assert.equal(await q.evaluate(()=>window.__states.length),0);if(saved===paused){assert(await q.locator('.apt-current-step').isVisible());if(!display)assert(await q.getByRole('button',{name:'Play',exact:true}).isVisible())}else assert(await q.getByRole('dialog').isVisible());await q.waitForTimeout(350);assert.equal(await q.evaluate(()=>window.__states.length),0);await c.close()}
 await context.close()
 // Actual SVG playback for all 24 current items and representative legacy expressions.
 for(const[width,height,motion]of[[1024,700,'no-preference'],[390,844,'reduce']]){
  const{page:q,context:c}=await open({width,height,motion});for(const item of reviewDeck(42)){
   const f=fixture(item.id);await q.evaluate(f=>window.mathBoardAppletSetState(f),f);await q.locator('.apt-help-tools').getByRole('button',{name:'Solution',exact:true}).click();await q.getByRole('button',{name:'Pause',exact:true}).click()
   for(let i=0;i<helpFor(item).steps.length;i++){if(i)await q.getByRole('button',{name:'Next step',exact:true}).click();if(item.id==='equiv-divide'&&i===1)await q.screenshot({path:join(artifacts,`division-columns-${width}.png`),fullPage:true});assert.equal(await q.locator('.apt-pen-fallback').count(),0,item.id);assert(await q.locator('.apt-current-step svg').isVisible());await overflow(q)}
   if(['equiv-divide','end-sign'].includes(item.id)){await q.screenshot({path:join(artifacts,`${item.id}-${width}.png`),fullPage:true});const b=await q.locator('.apt-solution-player footer').boundingBox();if(width>700)assert(b.y+b.height<=height+2,'replay controls within iPad screen')}
   if(motion==='reduce')assert.equal(await q.locator('.apt-current-step').evaluate(e=>e.getAnimations({subtree:true}).length),0)
  }
  await c.close()
 }
 const spanish=fixture('equiv-divide');spanish.customState.language='es';const{page:q,context:c}=await open({restore:spanish});await q.locator('.apt-help-tools').getByRole('button',{name:/Solución/}).click();await q.getByRole('button',{name:/Pausar/}).click();await q.getByRole('button',{name:/Leer todos/}).click();assert((await q.locator('.apt-written-steps').innerText()).includes('Multiplica y resta'));await overflow(q);await q.screenshot({path:join(artifacts,'spanish.png'),fullPage:true});await c.close()
 // Teacher-facing counts survive resume codes and appear in the reflected local record.
 const final=fixture('end-zero');final.customState.state.p={...final.customState.state.p,phase:'summary',first:reviewDeck(42).map(q=>q.answer),completedAt:Date.now(),help:Array.from({length:24},(_,i)=>i===0?3:i===1?1:0)}
 const {page:record,context:recordContext}=await open({restore:final});await record.getByRole('button',{name:'Finish & reflect',exact:true}).click();assert((await record.locator('.completion-summary').innerText()).includes('Questions using hints: 2'));assert((await record.locator('.completion-summary').innerText()).includes('Questions viewing solutions: 1'));assert.equal((await snap(record)).isComplete,false)
 await record.getByRole('button',{name:'Get Completion Record',exact:true}).click();assert(await record.getByRole('button',{name:'Return to reflection',exact:true}).isVisible());await record.getByRole('button',{name:'Return to reflection',exact:true}).click();await record.locator('.completion-stars').nth(0).getByRole('button').nth(3).click();await record.locator('.completion-stars').nth(1).getByRole('button').nth(2).click();await record.getByRole('button',{name:'Get Completion Record',exact:true}).click();await record.waitForFunction(()=>window.__states.at(-1).isComplete);assert((await record.locator('.completion-image').getAttribute('src')).startsWith('data:image/png'));assert.equal((await snap(record)).score,24);assert.equal((await snap(record)).extraData.questionsUsingHints,2);await recordContext.close()
 assert.deepEqual(errors,[]);assert.deepEqual(posts,[]);console.log(`Help browser checks passed: ${rendered} bilingual MathML layouts; all current pen replays, help history/grades, ink preservation, timing, native restore/read-only, Spanish, reduced motion, iPad/phone. Artifacts: ${artifacts}`)
}finally{await browser.close()}
