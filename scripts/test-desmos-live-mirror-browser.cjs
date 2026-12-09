// Real Desmos + native bridge mock. Two separate browser contexts simulate teacher/projector.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE_URL||'http://localhost:3024';
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})});
 try{for(const slug of ['transformation-studio','transformations-test-review','guided-desmos-transformations']){
  const teacher=await browser.newPage({viewport:{width:1024,height:768}}),tv=await browser.newPage({viewport:{width:1024,height:768}}),errors=[];
  for(const page of [teacher,tv]){page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>{window.sent=[];window.MathBoardApplet={publishState:s=>window.sent.push(s)}})}
  await teacher.goto(`${base}/apps/beta/${slug}`);await tv.goto(`${base}/apps/beta/${slug}?mathboardDisplay=1`);
  await teacher.getByRole('button',{name:'Start Skill Practice',exact:true}).waitFor();
  assert.equal(await teacher.evaluate(()=>sent.length),0,'teacher no mount publish');
  assert.equal(await tv.evaluate(()=>sent.length),0,'receiver no mount publish');
  await teacher.locator('input[name=first]').fill('Mirror');await teacher.locator('input[name=last]').fill('Test');await teacher.locator('select[name=hour]').selectOption('3');await teacher.getByRole('button',{name:'Start Skill Practice',exact:true}).click();
  const frame=await teacher.locator('iframe').elementHandle();const f=await frame.contentFrame();
  await f.waitForFunction(()=>typeof calc!=='undefined'&&calc);
  await teacher.waitForFunction(()=>sent.at(-1)?.customState);
  await tv.evaluate(s=>window.mathBoardAppletSetState(s),await teacher.evaluate(()=>sent.at(-1)));
  await tv.locator('iframe').waitFor();const mirror=await (await tv.locator('iframe').elementHandle()).contentFrame();await mirror.waitForFunction(()=>typeof calc!=='undefined'&&calc);
  async function relay(){const s=await teacher.evaluate(()=>sent.at(-1));await tv.evaluate(s=>window.mathBoardAppletSetState(s),s);return s}
  // Pan a real Desmos graph continuously, checking publications before pointerup.
  const rect=await f.locator('.dcg-graph-outer[role=img]').boundingBox();assert(rect,'real graph loaded');
  const x=rect.x+rect.width*.7,y=rect.y+rect.height*.68;
  await teacher.mouse.move(x,y);const before=await teacher.evaluate(()=>sent.length);const initial=await f.evaluate(()=>calc.getState().graph.viewport);
  await teacher.mouse.down();
  for(let i=1;i<=12;i++){await teacher.mouse.move(x-i*6,y-i*2);await teacher.waitForTimeout(25);if(i===6){assert((await teacher.evaluate(()=>sent.length))>before,'publishes before finger lifts');await relay()}}
  const during=await teacher.evaluate(()=>sent.length);assert(during-before>=2,'multiple updates during held drag');
  await teacher.mouse.up();await teacher.waitForTimeout(150);await relay();await tv.waitForTimeout(100);
  assert.notDeepEqual(await f.evaluate(()=>calc.getState().graph.viewport),initial,'graph actually moved');
  assert.deepEqual(await mirror.evaluate(()=>calc.getState().graph.viewport),await f.evaluate(()=>calc.getState().graph.viewport),'projector matches final viewport');
  // A held pencil stroke is already visible on the projector before pointerup.
  await f.locator('#tab-scratch').click();const box=await f.locator('#scratch').boundingBox();
  await teacher.mouse.move(box.x+30,box.y+30);await teacher.mouse.down();
  for(let i=1;i<=8;i++){await teacher.mouse.move(box.x+30+i*10,box.y+30+i*5);await teacher.waitForTimeout(20)}
  await relay();await tv.waitForTimeout(80);
  const points=await mirror.evaluate(()=>state().strokes.at(-1)?.length||0);assert(points>2,'in-progress scratch stroke mirrors');
  await teacher.mouse.up();await teacher.waitForTimeout(80);const saved=await relay();
  assert.deepEqual(await mirror.evaluate(()=>state().strokes),await f.evaluate(()=>state().strokes),'final stroke matches');
  // Pending live capture must be cancelled when a restore arrives on a controller too.
  const count=await teacher.evaluate(()=>sent.length);await f.evaluate(()=>liveCapture.request());
  await teacher.evaluate(s=>window.mathBoardAppletSetState(s),saved);await teacher.waitForTimeout(200);
  assert.equal(await teacher.evaluate(()=>sent.length),count,'restore cancels pending publish and stays quiet');
  assert.equal(await tv.evaluate(()=>sent.length),0,'receiver never echoes');
  assert.equal(errors.length,0,errors.join('; '));
  console.log(`PASS ${slug}: real held Desmos pan, mid-stroke scratch, final convergence, quiet restore/display.`);
  await teacher.close();await tv.close();
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
