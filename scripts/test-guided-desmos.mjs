import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const html=fs.readFileSync('public/apps/beta/guided-desmos-transformations.html','utf8'),script=html.split('<script>')[1].split('</script>')[0]
function run(search=''){
 const elements={},sent=[],memory=new Map();const element=id=>elements[id]??=( {id,value:'',innerHTML:'',textContent:'',className:'',open:false,style:{},querySelectorAll:()=>[],append(){},addEventListener(){},focus(){},showModal(){this.open=true},close(){this.open=false},getBoundingClientRect:()=>({width:300,height:180,left:0,top:0}),getContext:()=>({setTransform(){},beginPath(){},lineTo(){},moveTo(){},stroke(){}})})
 const document={getElementById:element,createElement:()=>element('script'),querySelectorAll:()=>[element('d0'),element('d1')],head:{append(){}}},context=vm.createContext({console,URLSearchParams,location:{search},document,localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)},window:{addEventListener(){},MathBoardApplet:{publishState:s=>sent.push(s)}},confirm:()=>false,devicePixelRatio:1})
 vm.runInContext(script,context);assert.equal(sent.length,0,'no mount publication');return {context,sent,elements}
}
const {context,sent}=run();vm.runInContext(`
for(let n=0;n<lessons.length;n++){index=n;render();let l=L();if(l.type==='shift'){el('hdir').value=l.h<0?-1:1;el('hv').value=Math.abs(l.h);el('vdir').value=l.k<0?-1:1;el('vv').value=Math.abs(l.k)}else if(l.type==='eq'){calc={setExpression(){},getState(){return {}},setBlank(){},setState(){}};el('equation').value=l.g;globalThis.Desmos={Styles:{DASHED:'DASHED'}}}else if(l.type==='reflection')el('axis').value=l.reflection;else{el('factor').value=l.factor;el('scale').value=l.factor>1?'stretch':'shrink';el('axis').value=l.reflection}el('answer').onsubmit({preventDefault(){}});if(!state().correct)throw Error('correct response rejected: '+l.title);calc=null}
if(parse('-x^2').fn(3)!==-9||parse('2x+1').fn(3)!==7)throw Error('parser precedence');
index=1;render();el('hdir').value=1;el('hv').value=99;el('vdir').value=1;el('vv').value=99;el('answer').onsubmit({preventDefault(){}});if(el('feedback').className!=='no')throw Error('wrong response accepted');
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
