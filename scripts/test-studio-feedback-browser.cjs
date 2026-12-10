const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})});
 try{
  const p=await b.newPage({viewport:{width:1024,height:768}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{window.sent=[];window.MathBoardApplet={publishState:s=>sent.push(s)}});
  await p.goto((process.env.BASE_URL||'http://localhost:3024')+'/apps/beta/transformation-studio');
  await p.locator('input[name=first]').fill('Test');await p.locator('input[name=last]').fill('Student');await p.locator('select[name=hour]').selectOption('3');await p.getByRole('button',{name:'Start Skill Practice',exact:true}).click();
  const f=await (await p.locator('iframe').elementHandle()).contentFrame();
  await f.waitForFunction(()=>typeof calc!=='undefined'&&calc&&window.MathfieldElement);
  assert.equal(await f.locator('.split-flap-overlay').count(),0,'no entry/restore animation');
  await f.evaluate(()=>calc.setExpression({id:'1',latex:'f(x)=x^2'}));
  await f.locator('#checkAnswer').click();
  assert.equal(await f.evaluate(()=>state().step),0,'success waits for Next');
  assert((await f.locator('#feedback').textContent()).includes('That is correct! Remember:'));
  await f.locator('#next').click();
  assert.equal(await f.locator('#slideNumber').evaluate(n=>n.childNodes[0].textContent),'Slide 1.2');
  assert((await f.locator('#directions .split-flap-overlay').count())===1,'directions flip');
  assert((await f.locator('#given .split-flap-overlay').count())===1,'function flips');
  assert.equal(await f.locator('#given .flap-top math-field').evaluate(n=>n.value),'f(x)=x^2','old equation remains on folding leaf');
  await f.evaluate(()=>{const pulse=document.getAnimations().find(a=>a.animationName==='studio-correct-pulse');pulse.pause();pulse.currentTime=220});
  const green=await f.locator('#questionCard').evaluate(n=>({border:getComputedStyle(n).borderColor,shadow:getComputedStyle(n).boxShadow}));
  assert.equal(green.border,'rgb(57, 255, 20)');assert(green.shadow.includes('24px'),'bright green glow');
  assert.equal(await f.locator('#feedback').evaluate(n=>Array.from(n.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join('')),'','new question has no old fact outside decorative flaps');
  await f.evaluate(()=>{for(const animation of document.getAnimations())if(animation.effect?.target?.closest('.split-flap-overlay')){animation.pause();animation.currentTime=160}});
  if(process.env.SCREENSHOT_PATH)await p.screenshot({path:process.env.SCREENSHOT_PATH});
  await f.evaluate(()=>{for(const animation of document.getAnimations())if(animation.effect?.target?.closest('.split-flap-overlay'))animation.play()});
  await f.waitForFunction(()=>!document.querySelector('.split-flap-overlay'));
  assert.equal(await f.locator('#given math-field').evaluate(n=>n.value),'f(2)=4','new equation remains');
  await f.evaluate(()=>document.getAnimations().find(a=>a.animationName==='studio-correct-pulse')?.finish());
  assert.notEqual(await f.locator('#questionCard').evaluate(n=>getComputedStyle(n).borderColor),'rgb(57, 255, 20)','green glow ends after its one-second pulse');
  const sent=await p.evaluate(()=>sent.length);await p.waitForTimeout(180);assert.equal(await p.evaluate(()=>sent.length),sent,'animation never publishes frames');
  await f.evaluate(()=>render());assert.equal(await f.locator('.split-flap-overlay').count(),0,'unchanged render stays quiet');
  // Answer slide 1.2, then restore while the transition is running.
  await f.evaluate(()=>calc.setExpression({id:'2',latex:'f(2)'}));await f.locator('#checkAnswer').click();await f.locator('#next').click();
  assert((await f.locator('.split-flap-overlay').count())>0);
  // Wait for the iframe's asynchronous state message, not just the click's DOM changes.
  await p.waitForFunction(()=>sent.at(-1)?.customState?.store?.[0]?.step===2);
  const snapshot=await p.evaluate(()=>sent.at(-1)),before=await p.evaluate(()=>sent.length);
  await p.evaluate(s=>window.mathBoardAppletSetState(s),snapshot);await p.waitForTimeout(180);
  assert.equal(await f.locator('.split-flap-overlay').count(),0,'restore clears transient leaves');assert.equal(await p.evaluate(()=>sent.length),before,'quiet restore');
  await p.emulateMedia({reducedMotion:'reduce'});
  await f.evaluate(()=>{state().message='Good noticing. Keep going.';renderFeedback()});
  assert.equal(await f.locator('#feedback').textContent(),'Correct. Keep going.','legacy message cleaned');
  await f.evaluate(()=>go(1));assert.equal(await f.locator('.split-flap-overlay').count(),0,'reduced motion changes immediately');
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.getByRole('button',{name:'Español',exact:true}).click();
  await f.evaluate(()=>showMessage('Correct. Keep going.',true));
  await f.waitForFunction(()=>document.getElementById('feedback').childNodes[0]?.textContent==='Correcto. Sigue adelante.');
  await f.waitForFunction(()=>!document.querySelector('.split-flap-overlay'));
  await f.evaluate(()=>render());
  assert.equal(await f.locator('.split-flap-overlay').count(),0,'Spanish unchanged render does not flip: '+JSON.stringify(await f.locator('.split-flap-overlay').evaluateAll(nodes=>nodes.map(n=>n.parentElement.id))));
  assert.equal(errors.length,0,errors.join('; '));
  console.log('PASS: actual correct-answer green glow, old/new hinged text and math, cleanup, no animation publications, quiet restore, legacy wording and reduced motion.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
