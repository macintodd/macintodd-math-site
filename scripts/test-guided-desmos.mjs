import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const html=fs.readFileSync('public/apps/beta/guided-desmos-transformations.html','utf8'),script=html.split('<script>')[1].split('</script>')[0]
function run(search=''){
 const elements={},sent=[],memory=new Map();const element=id=>elements[id]??=( {id,value:'',innerHTML:'',textContent:'',className:'',open:false,style:{},dataset:{},setAttribute(){},blur(){},classList:{add(){},remove(){},toggle(){}},querySelectorAll:()=>[],append(){},addEventListener(){},focus(){},showModal(){this.open=true},close(){this.open=false},getBoundingClientRect:()=>({width:300,height:180,left:0,top:0}),getContext:()=>({setTransform(){},beginPath(){},lineTo(){},moveTo(){},stroke(){}})})
 const document={getElementById:element,createElement:()=>element('created-'+Object.keys(elements).length),querySelectorAll:()=>[element('d0'),element('d1')],head:{append(){}},body:element('body')},context=vm.createContext({console,URLSearchParams,location:{search},document,localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)},window:{matchMedia:()=>({matches:true}),addEventListener(){},MathBoardApplet:{publishState:s=>sent.push(s)}},confirm:()=>false,devicePixelRatio:1})
 vm.runInContext(script,context);assert.equal(sent.length,0,'no mount publication');return {context,sent,elements}
}
const {context,sent}=run();vm.runInContext(`
for(let n=0;n<lessons.length;n++){index=n;render();let l=L();if(l.type==='shift'){el('hdir').value=l.h<0?-1:1;el('hv').value=Math.abs(l.h);el('vdir').value=l.k<0?-1:1;el('vv').value=Math.abs(l.k)}else if(l.type==='eq'){calc={setExpression(){},getState(){return {}},setBlank(){},setState(){}};el('equation').value=l.g;globalThis.Desmos={Styles:{DASHED:'DASHED'}}}else if(l.type==='reflection')el('axis').value=l.reflection;else{el('factor').value=l.factor;el('scale').value=l.factor>1?'stretch':'shrink';el('axis').value=l.reflection}el('answer').onsubmit({preventDefault(){}});if(!state().correct)throw Error('correct response rejected: '+l.title);calc=null}
if(parse('-x^2').fn(3)!==-9||parse('2x+1').fn(3)!==7)throw Error('parser precedence');
index=1;store[index]={};render();el('hdir').value=1;el('hv').value=99;el('vdir').value=1;el('vv').value=99;el('answer').onsubmit({preventDefault(){}});if(el('feedback').className!=='no')throw Error('wrong response accepted');
`,context)
assert(sent.length>0);assert(sent.every(s=>!('score'in s)&&!('isComplete'in s)))
const before=sent.length;vm.runInContext(`window.mathBoardAppletSetState({customState:{index:4,store:{4:{notes:'Restored'}}}})`,context);assert.equal(sent.length,before);assert.equal(context.document.getElementById('notes').value,'Restored')
const mirrored=run('?mathboardDisplay=1');vm.runInContext('save()',mirrored.context);assert.equal(mirrored.sent.length,0)
console.log('PASS: 13 answer paths, incorrect feedback, parser precedence, guarded customState-only publication, no-load/no-echo restore and read-only publication.')

assert.equal(vm.runInContext("parse('abs(x-4)+2').tex",context),String.raw`\left|x-4\right|+2`)
assert.equal(vm.runInContext("parse('(x-2)^2+4').tex",context),String.raw`\left(x-2\right)^{2}+4`)
assert.equal(vm.runInContext("parse('x^2').tex",context),'x^{2}')
assert.equal(vm.runInContext("parse('x-(x+1)').tex",context),String.raw`x-\left(x+1\right)`)
assert.equal(vm.runInContext("parse('(-x)^2').fn(3)",context),9)
console.log('PASS: minimal Desmos notation with necessary power/subtraction grouping retained.')

vm.runInContext(`
index=0;store[index]={};render();el('hv').value='0';openPad('hv');padKey('4');if(el('hv').value!=='4')throw Error('numeric replacement');
if(!el('hv').readOnly||el('hv').inputMode!=='none')throw Error('native keyboard not suppressed');
padKey('graph');if(!el('answerPad').hidden)throw Error('keypad dismissal');
index=9;store[index]={};render();el('factor').value='1';openPad('factor');padKey('1');padKey('/');padKey('2');if(numberAnswer(el('factor').value)!==.5)throw Error('fraction answer');padKey('=');if(el('factor').value!=='0.5')throw Error('fraction evaluation');
index=5;store[index]={};render();chooseModel('quadratic');toggleTransformation('h');padKey('2');toggleTransformation('k');padKey('4');if(el('equation').value!=='(x-2)^2+4')throw Error('builder equation');
openPad('builder-k');padKey('9');if(el('equation').value!=='(x-2)^2+9')throw Error('blank replacement');
padKey('back');padKey('4');if(el('equation').value!=='(x-2)^2+4')throw Error('blank editing');
chooseModel('absolute');openPad('builder-h');padKey('-');padKey('3');openPad('builder-k');padKey('-');padKey('5');if(el('equation').value!=='abs(x+3)-5')throw Error('signed builder shifts');
index=6;store[index]={};render();if(builder().model!=='given')throw Error('already transformed base lost');toggleTransformation('h');padKey('-');padKey('3');if(el('equation').value!=='f(x+3)')throw Error('given function translation');

`,context)
console.log('PASS: readonly/inputmode suppression; numeric/fraction entry, five-family/given-function builder, signed blank replacement, editing and return-to-graph.')

for(const [latex,expected] of [
 [String.raw`\left(x-2\right)^{2}+4`,8],
 [String.raw`\frac{1}{2}x^{2}`,8],
 [String.raw`-2\left|x+1\right|+3`,-7],
 [String.raw`\sqrt{\frac{16}{4}}`,2],
 [String.raw`f\left(x-2\right)+4`,8],
]){
 context.latexCase=latex;
 assert.equal(vm.runInContext('parse(latexAnswer(latexCase),x=>x*x).fn(4)',context),expected,latex);
}
context.latexCase=String.raw`\frac{1}{}`;
assert(Number.isNaN(vm.runInContext('numberAnswer(latexAnswer(latexCase))',context)));
context.latexCase=String.raw`\text{bad}`;
assert.throws(()=>vm.runInContext('latexAnswer(latexCase)',context));
console.log('PASS: structured fractions, exponents, absolute values, roots and function calls retain answer-checking semantics; incomplete/unsupported math rejected.');

const gate=run();vm.runInContext(`
let expressions=[];globalThis.Desmos={Styles:{DASHED:'DASHED'}};
calc={expressionAnalysis:{g:{isGraphable:true,isError:false}},getExpressions:()=>expressions,setExpression:e=>{expressions=expressions.filter(x=>x.id!==e.id);expressions.push(e)},setMathBounds(){},getState:()=>({}),setState(){},setBlank(){expressions=[]}};
index=5;render();chooseModel('quadratic');toggleTransformation('h');padKey('2');toggleTransformation('k');padKey('9');
el('answer').onsubmit({preventDefault(){}});if(!state().review.locked||!el('checkAnswer').disabled)throw Error('miss must lock retry');
const attempts=state().attempts;openPad('builder-k');padKey('4');el('answer').onsubmit({preventDefault(){}});if(state().correct||state().attempts!==attempts)throw Error('direct retry bypass');
confirmGraphReview();if(!state().review.locked)throw Error('observation without graph unlocked');
graphForReview();if(!reviewGraphIsCurrent())throw Error('expected graph not accepted');
expressions.find(e=>e.id==='g').hidden=true;el('reviewY').value='13';confirmGraphReview();if(!state().review.locked)throw Error('hidden graph unlocked');
graphForReview();el('reviewY').value='8';confirmGraphReview();if(!state().review.locked)throw Error('wrong observation unlocked');
el('reviewY').value='13';confirmGraphReview();if(state().review.locked||el('checkAnswer').disabled)throw Error('valid graph and observation did not unlock');
el('answer').onsubmit({preventDefault(){}});if(!state().correct||earnedStars()!==1)throw Error('retry success did not earn star');
el('answer').onsubmit({preventDefault(){}});if(earnedStars()!==1)throw Error('duplicate star');
`,gate.context)
const savedSent=gate.sent.length;vm.runInContext(`window.mathBoardAppletSetState({customState:{index:5,store:{5:{correct:true,builder:{model:'quadratic',h:true,k:true,a:false,r:false,values:{h:'2',k:'4',a:''}}}}}});if(earnedStars()!==1)throw Error('restored stars');`,gate.context);assert.equal(gate.sent.length,savedSent,'no restore echo with rewards');
vm.runInContext(`
index=5;store[index]={};render();
for(const model of ['constant','linear','absolute','quadratic','cubic','given'])for(const h of [-3,0,2])for(const k of [-5,0,4])for(const a of [.5,1,2])for(const r of [false,true]){
 const b={model,h:model!=='constant',k:true,a:true,r,values:{h:String(h),k:String(k),a:String(a)}};
 const source=builderSource(b),actual=parse(source,x=>(x-5)**2+4).fn(3),input=model==='constant'?3:3-h;
 const base={constant:()=>1,linear:()=>input,absolute:()=>Math.abs(input),quadratic:()=>input**2,cubic:()=>input**3,given:()=>(input-5)**2+4}[model]();
 if(Math.abs(actual-((r?-1:1)*a*base+k))>1e-8)throw Error('builder semantic mismatch: '+source);
}
`,gate.context)
console.log('PASS: 324 builder combinations, fixed missed-attempt graph/observation gate, hidden-graph rejection, retry credit, duplicate prevention, persisted stars and quiet restoration.');
