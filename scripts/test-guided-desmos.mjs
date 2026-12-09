import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const html=fs.readFileSync('public/apps/beta/guided-desmos-transformations.html','utf8'),script=html.split('<script>')[1].split('</script>')[0]
function run(search=''){
 const elements={},sent=[],memory=new Map();
 function make(tag='div',id=''){
  const classes=new Set(),node={tagName:tag.toUpperCase(),id,value:'',textContent:'',className:'',hidden:false,disabled:false,style:{},dataset:{},children:[],options:[],open:false,tabIndex:0,attrs:{},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},addEventListener(){},focus(){},select(){},blur(){},remove(){},append(child){this.children.push(child);if(child.id)elements[child.id]=child;if(child.tagName==='OPTION')this.options.push(child)},showModal(){this.open=true},close(){this.open=false},classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),toggle:(c,v)=>v?classes.add(c):classes.delete(c),contains:c=>classes.has(c)},getBoundingClientRect:()=>({width:600,height:400,left:0,top:0}),getContext:()=>({setTransform(){},beginPath(){},lineTo(){},moveTo(){},stroke(){}})};
  let inner='';Object.defineProperty(node,'innerHTML',{get:()=>inner,set(value){inner=String(value);for(const match of inner.matchAll(/<([\w-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){const child=make(match[1],match[3]);elements[child.id]=child;child.value=match[2].match(/\bvalue="([^"]*)"/)?.[1]||'';if(match[1]==='select'){const following=inner.slice(match.index+match[0].length);child.value=following.match(/<option value="([^"]*)"/)?.[1]||''}}}});
  node.querySelectorAll=selector=>[...node.children,...Array.from(inner.matchAll(/\bid="([^"]+)"/g),m=>elements[m[1]])].filter(Boolean).filter(e=>selector.split(',').some(t=>e.tagName===t.trim().toUpperCase()));
  return node;
 }
 for(const m of html.split('<script>')[0].matchAll(/<([\w-]+)\b[^>]*\bid="([^"]+)"/g))elements[m[2]]=make(m[1],m[2]);
 const document={addEventListener(){},getElementById:id=>elements[id]||null,createElement:tag=>make(tag),head:make('head'),body:make('body')};
 const window={addEventListener(){},requestAnimationFrame:f=>f(),matchMedia:()=>({matches:true}),clearTimeout(){},setTimeout:f=>0,MathBoardApplet:{publishState:s=>sent.push(s)}};
 const context=vm.createContext({console,URLSearchParams,location:{search},document,window,localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)},confirm:()=>false,devicePixelRatio:1});vm.runInContext(fs.readFileSync('public/apps/mathboard-live-capture.js','utf8'),context);vm.runInContext(script,context);assert.equal(sent.length,0,'no initial publication');return {context,elements,sent}
}
const {context,sent,elements}=run();
vm.runInContext(`
function correctValues(){const l=L(),s=state();s.mathValues={};if(l.type==='eq')s.values.equation=l.g;else if(l.type==='shift'){s.values.hv=String(Math.abs(l.h));s.values.vv=String(Math.abs(l.k));el('hdir').value=l.h<0?'-1':'1';el('vdir').value=l.k<0?'-1':'1'}else if(l.type==='reflection')el('axis').value=l.reflection;else{s.values.factor=String(l.factor);el('scale').value=l.factor>1?'stretch':'shrink';if(l.type==='scale')el('axis').value=l.reflection}}
for(let n=0;n<11;n++){index=n;render();correctValues();checkAnswer();if(!state().correct)throw Error('correct answer rejected '+n);const attempts=state().attempts;checkAnswer();if(state().attempts!==attempts)throw Error('duplicate credit')}
if(earnedStars()!==11)throw Error('wrong star denominator');
if(!el('jump').options.every(o=>o.textContent.startsWith('★ ')))throw Error('completed menu missing stars');
index=5;store[index]={};render();state().values.equation='x+99';checkAnswer();if(!state().missed||state().correct)throw Error('miss flow');const original=L().g;if(el('correction').hidden)throw Error('missing correction');const attempts=state().attempts;checkAnswer();if(state().attempts!==attempts)throw Error('same failed question checked twice');newProblem();if(state().missed||L().g===original||state().correct)throw Error('fresh same-section problem missing');correctValues();checkAnswer();if(!state().correct)throw Error('replacement correct answer rejected');
for(let n=0;n<11;n++)for(let round=1;round<=300;round++){const p=generateProblem(n,round),f=parse(p.f),g=parse(p.g,f.fn);if(p.type!==lessons[n].type)throw Error('skill changed');for(const x of [-3,0,2]){if(!Number.isFinite(g.fn(x)))throw Error('undefined generated math');if(p.type==='shift'&&Math.abs(g.fn(x)-(f.fn(x-p.h)+p.k))>1e-8)throw Error('shift mismatch');if(p.type==='scale'&&Math.abs(g.fn(x)+p.factor*f.fn(x))>1e-8)throw Error('scale mismatch');if(p.type==='reflection'&&Math.abs(g.fn(x)-f.fn(-x))>1e-8)throw Error('reflection mismatch');if(p.type==='horizontal'&&Math.abs(g.fn(x)-f.fn(x/p.factor))>1e-8)throw Error('horizontal mismatch')}}
`,context);
assert(sent.every(s=>!('score'in s)&&!('isComplete'in s)));
const count=sent.length;vm.runInContext(`window.mathBoardAppletSetState({customState:{index:5,tab:'scratch',store:{5:{correct:true,values:{equation:'(x-2)^2+4'},strokes:[[[.2,.3],[.4,.5]]],notes:'kept'}}}});if(currentTab!=='scratch'||earnedStars()!==1||!el('jump').options[5].textContent.startsWith('★ '))throw Error('restored view/stars');`,context);assert.equal(sent.length,count,'restore must not publish');
const mirrored=run('?mathboardDisplay=1');vm.runInContext(`checkAnswer();newProblem();go(3);setTab('scratch');padKey('1');save();`,mirrored.context);assert.equal(mirrored.sent.length,0);assert.equal(vm.runInContext('index',mirrored.context),0);
const transfer=run();vm.runInContext(`
index=5;render();let expressions=[];globalThis.Desmos={Styles:{DASHED:'DASHED'}};
calc={expressionAnalysis:{},setExpression:e=>{expressions=expressions.filter(x=>x.id!==e.id);expressions.push(e)},getExpressions:()=>expressions,getState:()=>({}),resize(){},setBlank(){expressions=[]}};
state().values.equation='(x-2)^2+4';loadAnswer();if(!expressions.some(e=>e.id==='g'&&e.latex==='g(x)=\\\\left(x-2\\\\right)^{2}+4'))throw Error('answer export');
expressions=[{id:'student-f',latex:'f(x)=x^2'},{id:'student-g',latex:'g(x)=f(x-2)+4'}];importDesmosG();if(rawAnswer('equation')!=='f(x-2)+4'||state().correct)throw Error('g import or unintended grading');
expressions.push({id:'duplicate',latex:'g(x)=x'});importDesmosG();if(!el('entryStatus').textContent.includes('just one'))throw Error('duplicate g import');
expressions=[{id:'f',latex:'f(x)=x^3'},{id:'g',latex:'g(x)=f(x-2)+4'}];importDesmosG();if(!el('entryStatus').textContent.includes('different f'))throw Error('mismatched f import');
`,transfer.context);
assert.equal(vm.runInContext("parse(latexAnswer(String.raw`\\frac{1}{2}(x-2)^{2}+4`)).fn(4)",context),6);
assert.equal(vm.runInContext("parse('abs(x-4)+2').tex",context),String.raw`\left|x-4\right|+2`);
assert.equal(vm.runInContext("parse('-x^2').fn(3)",context),-9);
assert(!html.includes('Graph my attempt'));assert(!html.includes('Load example graphs'));
console.log('PASS: 11 section answers, completed-menu stars, once-only rewards, correction/new-problem flow, 3,300 generated problems, two-way Desmos transfer and import guards, parser notation, tab/scratch restore, no-load/no-echo/read-only native behavior.');

vm.runInContext(`
if(lessons.length!==11||lessons.some(l=>['reflection','horizontal'].includes(l.type)||l.reflection==='y'))throw Error('unsupported section');
const legacy=migrate({index:12,store:{9:{correct:true},10:{correct:true},11:{correct:true},12:{correct:true}}});if(legacy.index!==10||Object.keys(legacy.store).length!==2||!legacy.store[10].correct)throw Error('legacy migration');
for(let n=0;n<11;n++)for(let r=1;r<=300;r++){const p=generateProblem(n,r);if(p.reflection==='y'||p.type==='horizontal'||p.g.includes('f(-x)'))throw Error('unsupported generated transformation')}
el('pause').onclick();if(!el('pauseDialog').open)throw Error('pause dialog missing');el('returnPractice').onclick();if(el('pauseDialog').open)throw Error('return did not dismiss');el('pause').onclick();el('quitPractice').onclick();if(el('pauseTitle').textContent!=='Practice paused'||el('leavePractice').hidden)throw Error('quit save missing');
`,context);
console.log('PASS: curriculum restrictions, legacy progress migration, pause/return/quit saving.');

vm.runInContext(`localStorage.setItem=()=>{throw Error('blocked')};el('pause').onclick();el('quitPractice').onclick();if(!el('pauseError').textContent.includes('could not save')||!el('leavePractice').hidden)throw Error('blocked save claimed success');`,context);

const {guidedSections,normalizeGuidedProgress}=await import('../src/lib/guided-desmos-info.ts')
assert.deepEqual(Array.from(vm.runInContext('lessons.map(l=>l.title)',context)),guidedSections)
const oldSave=normalizeGuidedProgress({version:1,index:12,store:{0:{correct:true},10:{correct:true},12:{correct:true}},tab:'scratch'})
assert.equal(oldSave.index,10);assert.equal(Object.keys(oldSave.store).length,2);assert(oldSave.store[10].correct);assert.equal(oldSave.tab,'scratch')
assert(html.includes('s.completedAt=Date.now()'))
console.log('PASS: report sections match the lesson; legacy session upgrade preserves supported stars and current section.')
