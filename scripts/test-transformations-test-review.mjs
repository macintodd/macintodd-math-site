import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const html=fs.readFileSync('public/apps/beta/transformations-review-workspace.html','utf8'),script=html.split('<script>')[1].split('</script>')[0]
function run(search=''){
 const elements={},sent=[],memory=new Map();
 function make(tag='div',id=''){
  const classes=new Set(),node={tagName:tag.toUpperCase(),id,value:'',textContent:'',className:'',hidden:false,disabled:false,style:{},dataset:{},children:[],options:[],open:false,tabIndex:0,attrs:{},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},addEventListener(){},focus(){},select(){},blur(){},remove(){},append(child){this.children.push(child);if(child.id)elements[child.id]=child;if(child.tagName==='OPTION')this.options.push(child)},showModal(){this.open=true},close(){this.open=false},classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),toggle:(c,v)=>v?classes.add(c):classes.delete(c),contains:c=>classes.has(c)},getBoundingClientRect:()=>({width:600,height:400,left:0,top:0}),getContext:()=>({setTransform(){},beginPath(){},lineTo(){},moveTo(){},stroke(){}})};
  let inner='';Object.defineProperty(node,'innerHTML',{get:()=>inner,set(value){inner=String(value);for(const match of inner.matchAll(/<([\w-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){const child=make(match[1],match[3]);elements[child.id]=child;child.value=match[2].match(/\bvalue="([^"]*)"/)?.[1]||'';if(match[1]==='select'){const following=inner.slice(match.index+match[0].length);child.value=following.match(/<option value="([^"]*)"/)?.[1]||''}}}});
  node.querySelectorAll=selector=>[...node.children,...Array.from(inner.matchAll(/\bid="([^"]+)"/g),m=>elements[m[1]])].filter(Boolean).filter(e=>selector.split(',').some(t=>e.tagName===t.trim().toUpperCase()));
  return node;
 }
 for(const m of html.split('<script>')[0].matchAll(/<([\w-]+)\b[^>]*\bid="([^"]+)"/g))elements[m[2]]=make(m[1],m[2]);
 const document={querySelectorAll:()=>[],documentElement:{},createTreeWalker:()=>({nextNode:()=>null}),addEventListener(){},getElementById:id=>elements[id]||null,createElement:tag=>make(tag),head:make('head'),body:make('body')};
 const listeners={};const parent={postMessage:m=>sent.push(m)};const window={addEventListener(k,f){listeners[k]=f},requestAnimationFrame:f=>f(),matchMedia:()=>({matches:true}),clearTimeout(){},setTimeout:f=>0,MathBoardApplet:{publishState:s=>sent.push(s)}};
 const context=vm.createContext({requestAnimationFrame:f=>f(),console,URLSearchParams,NodeFilter:{SHOW_TEXT:4},parent,location:{search,origin:'https://test.local'},document,window,localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)},confirm:()=>false,devicePixelRatio:1});vm.runInContext(fs.readFileSync('public/apps/beta/transformations-review-bank.js','utf8'),context);context.TransformationReview=window.TransformationReview;vm.runInContext(script,context);assert.equal(sent.filter(m=>m.kind==='transformation-review-state').length,0,'no load publication');return {context,elements,sent,listeners,parent}
}

const {context,sent,elements,listeners,parent}=run();
function restore(){listeners.message({origin:'https://test.local',source:parent,data:{kind:'transformation-review-restore',data:{seed:1729,index:0,store:{},tab:'desmos',totals:{correct:0,streak:0,best:0,runs:[]}}}})}
restore();assert.equal(sent.filter(m=>m.kind==='transformation-review-state').length,0,'restore is quiet');
vm.runInContext(`
const positionForType=type=>Array.from({length:15},(_,i)=>i).find(i=>TransformationReview.generate(i,0,1).slot===type);
let expressions=[];calc={getExpressions:()=>expressions,getState:()=>({expressions:{list:expressions}}),setState(){},setBlank(){expressions=[]},resize(){}};
function correctValues(){const q=L(),s=state(),f=parse(q.f).fn,g=parse(q.g,f).fn;for(const field of q.fields){let v=field.expected;if(field.type==='choice'){el(field.id).value=v;s.values[field.id]=v}else{if(field.type==='point')v='('+v.join(',')+')';if(field.type==='curvePoint'){const vertex=q.vertex?.[field.curve]||field.exclude||[0,0],j=Number(field.id.slice(-1))||0,x=vertex[0]+(q.plot?[-2,0,2][j]:1);v='('+x+','+(field.curve==='f'?f(x):g(x))+')'}s.values[field.id]=String(v)}}if(q.plot)expressions=[{id:'f',latex:'f(x)='+parse(q.f).tex},{id:'g',latex:'g(x)='+parse(q.g,f).tex}];}
for(let trial=1;trial<=35;trial++){store={};totals={correct:0,streak:0,best:0,runs:[]};seed=trial*137;for(let n=0;n<15;n++){index=n;render();correctValues();checkAnswer();if(!state().correct)throw Error('correct rejected '+n+' seed '+seed+': '+state().message);let old=totals.correct;checkAnswer();if(totals.correct!==old)throw Error('duplicate score')}if(earnedStars()!==15||totals.correct!==15)throw Error('wrong score')}
index=positionForType(7);store[index]={};render();state().values.equation='x+999';checkAnswer();if(!state().missed||state().earned)throw Error('miss flow');const old=L().given.join('')+L().prompt;const tries=state().attempts;checkAnswer();if(state().attempts!==tries)throw Error('same miss resubmitted');newProblem();if(state().missed||L().given.join('')+L().prompt===old)throw Error('new version absent');correctValues();checkAnswer();if(!state().earned||state().firstTry)throw Error('retry credit');
index=2;store[index]={};render();correctValues();state().values.f1=state().values.f0;checkAnswer();if(!state().missed)throw Error('duplicate graph points accepted');
index=positionForType(6);store[index]={};render();correctValues();state().values.notation='x^2';checkAnswer();if(!state().missed)throw Error('missing f-notation accepted');
for(let n=0;n<15;n++)for(let v=0;v<300;v++){const q=TransformationReview.generate(n,v,24681);parse(q.f);if(!q.graph||!q.onlyFamily)parse(q.g,parse(q.f).fn);if(q.fields.length===0||q.explanation.length<10||q.solution.length===0)throw Error('incomplete bank question');if(q.prompt.includes('y-axis')||q.prompt.includes('horizontal shrink'))throw Error('out of scope')}
`,context);
const before=sent.filter(m=>m.kind==='transformation-review-state').length;restore();assert.equal(sent.filter(m=>m.kind==='transformation-review-state').length,before,'no restore echo');
const mirrored=run('?mathboardDisplay=1');mirrored.listeners.message({origin:'https://test.local',source:mirrored.parent,data:{kind:'transformation-review-restore',data:{seed:1,index:0,store:{},totals:{correct:0,streak:0,best:0,runs:[]}}}});vm.runInContext("checkAnswer();newProblem();go(4);setTab('scratch');padKey('2');save();",mirrored.context);assert.equal(mirrored.sent.filter(m=>m.kind==='transformation-review-state').length,0);
console.log('PASS: 525 accepted complete answers, 4,500 generated versions, graph-point validation, f-notation, fresh same-type retries, first-try tracking, duplicate guards and quiet/read-only restores.');
vm.runInContext(`
for(let seed=1;seed<=100;seed++)for(let slot=0;slot<15;slot++){
 const q=TransformationReview.generate(slot,seed,seed*19),f=parse(q.f).fn,g=parse(q.g,f).fn;
 const by=id=>q.fields.find(x=>x.id===id)?.expected;
 if(q.slot===5){if(!equal(by('value'),f(2))||!equal(by('point')[1],-f(2)))throw Error('reflection/evaluation mismatch');for(const x of [-3,0,2])if(!equal(g(x),-f(x)))throw Error('reflection math')}
 if(q.slot===6){const explicit=by('equation');if(!equivalent(explicit,q.g,f))throw Error('horizontal substitution mismatch')}
 if(q.slot===10||q.slot===11||q.slot===14){const h=by('h')*(by('hd')==='left'?-1:1),k=by('k')*(by('vd')==='down'?-1:1),a=by('factor')*(by('reflect')==='x-axis'?-1:1);for(const x of [-3,0,2])if(!equal(g(x),a*f(x-h)+k))throw Error('description disagrees with graph')}
}
`,context);
console.log('PASS: 1,500 independent transformation, evaluation, substitution and description consistency checks.');

vm.runInContext(`for(const n of [4,12])for(let r=0;r<50;r++){index=positionForType(n);store[index]={};render();state().missed=true;const old=JSON.stringify([L().f,L().g]);newProblem();if(JSON.stringify([L().f,L().g])===old)throw Error('same static graph regenerated')}`,context);
