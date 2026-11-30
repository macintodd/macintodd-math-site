import assert from 'node:assert/strict'
import vm from 'node:vm'
import katex from 'katex'
import {readFileSync} from 'node:fs'
import {bank,freshTest,testReducer as reduce,fieldRight,hintsFor,givenTex,solutionTex,lineFor,testScore,testSnapshot,readTestSnapshot,completedProblems,testStars,testSkill} from '../src/lib/day2-test-practice.ts'
import {lessonBridgeBootstrap} from '../src/lib/mathboard/lesson-bridge.ts'
import {readStarTrail} from '../src/lib/function-family-stars.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'
const start=()=>{let s=freshTest();for(const [field,value]of [['first','Test'],['last','Student'],['hour','3']])s=reduce(s,{type:'identity',field,value});return reduce(s,{type:'start'})}
const answers=[['y=3x/7-5'],['-3/5','(0,4)','y=-3x/5+4'],['y=-3x-5'],['y=3x+2'],['y=-3x/4+2'],['y=-7'],['C(m)=0.65m+7','40']]
const input=(s,j,v)=>reduce(s,{type:'input',field:j,value:v,selection:[v.length,v.length]})
const valid=s=>{const snap=testSnapshot(s,'es',125);assert.deepEqual(readTestSnapshot(JSON.parse(JSON.stringify(snap))),snap);assert.deepEqual(readStarTrail(testStars(s)).completed,s.runs)}
const reflection=`How independently can you ${testSkill[0].toLowerCase()+testSkill.slice(1).replace(/\.$/,'')}?`;assert.notEqual(spanishText(reflection),reflection);
let s=start();valid(s);assert.equal(testScore(s),0)
for(let i=0;i<7;i++){s=reduce(s,{type:'navigate',index:i});for(let j=0;j<answers[i].length;j++){assert(fieldRight(i,j,answers[i][j]));s=input(s,j,answers[i][j])}s=reduce(s,{type:'check'});assert(s.items[i].results.every(Boolean));valid(s);const same=reduce(s,{type:'check'});assert.equal(same,s);if(i===0){assert.equal(s.dialog,'success');s=reduce(s,{type:'dialog',value:null})}}
assert.equal(completedProblems(s),7);assert.equal(testScore(s),10);assert.equal(s.correct,7)
for(let i=0;i<7;i++){s=reduce(s,{type:'navigate',index:i});s=reduce(s,{type:'hint',page:2});assert.equal(s.items[i].hints,0,'mastered review is free');valid(s)}
let h=start();for(let i=0;i<7;i++){h=reduce(h,{type:'navigate',index:i});for(let page=0;page<3;page++){h=reduce(h,{type:'hint',page});assert.equal(h.items[i].hints,page+1);assert.equal(testSnapshot(h,'en',0).extraData.hintDeductions,i*.5+Math.min(.5,.25*(page+1)));valid(h)}h=reduce(h,{type:'dialog',value:null});for(let j=0;j<answers[i].length;j++)h=input(h,j,answers[i][j]);h=reduce(h,{type:'check'});h=reduce(h,{type:'dialog',value:null});valid(h)}assert.equal(testScore(h),6.5)
// Partial field credit, independent rechecks, no duplicate stars, edits invalidate only changed credit.
let p=reduce(start(),{type:'navigate',index:1});p=input(p,0,'-3/5');p=input(p,1,'4');p=input(p,2,'y=3x/5+4');p=reduce(p,{type:'check'});assert.equal(testScore(p),2);assert.equal(p.correct,0);valid(p);p=input(p,2,'y=-3x/5+4');p=reduce(p,{type:'check'});assert.equal(testScore(p),3);assert.equal(p.correct,1);p=input(p,2,'y=x');assert.equal(testScore(p),2);p=reduce(p,{type:'check'});valid(p);p=input(p,2,'y=-3x/5+4');p=reduce(p,{type:'check'});assert.equal(p.correct,1);valid(p)
for(const [i,j,bad]of [[0,0,'3x/7-5'],[0,0,'y=3/7(x-1)-5'],[1,0,'-3/0'],[1,1,'(4,0)'],[6,0,'y=.65x+7'],[6,1,'33'],[5,0,'y=7'],[0,0,'alert(1)']])assert(!fieldRight(i,j,bad),bad)
for(let i=0;i<7;i++){katex.renderToString(givenTex(i),{throwOnError:true});katex.renderToString(solutionTex(i),{throwOnError:true});for(const hint of hintsFor(i)){assert.notEqual(spanishText(hint.text),hint.text);if(hint.math)katex.renderToString(hint.math,{throwOnError:true})}const line=lineFor(i);assert(Number.isFinite(line.m)&&Number.isFinite(line.b))}
for(const x of [-5,0,5]){assert(Number.isInteger(lineFor(1).m*x+lineFor(1).b));p=reduce(p,{type:'point',x});assert(p.points.includes(x));p=reduce(p,{type:'point',x});assert(!p.points.includes(x))}
// Early report is not complete until both reflections and the current-language local image exist.
s=reduce(s,{type:'report',now:12345});assert(!testSnapshot(s,'en',0).isComplete);s=reduce(s,{type:'completion',value:{confidence:4,difficulty:3,record:{image:'data:image/png;base64,eA==',identity:'test',language:'en'},notice:false,error:''}});assert(testSnapshot(s,'en',0).isComplete);assert(!testSnapshot(s,'es',0).isComplete);valid(s)
for(const change of [q=>q.customState.state.items[0].answers.push('extra'),q=>q.customState.state.points.push(99),q=>q.customState.state.items[1].results[0]=false,q=>q.customState.state.completion.record.image='https://example.com/x']){const v=structuredClone(testSnapshot(s,'en',0));change(v);assert.equal(readTestSnapshot(v),null)}
// Early callback accepts a queued state; restoration never publishes. Regular browser is guarded.
const calls=[],listeners={};const host={location:{pathname:'/apps/beta/unit-1b-day-2-test-practice',search:''},MathBoardApplet:{publishState:v=>calls.push(v)},addEventListener:(n,fn)=>listeners[n]=fn,removeEventListener:()=>{}};vm.runInNewContext(lessonBridgeBootstrap,{window:host,URLSearchParams});assert.equal(typeof host.mathBoardAppletSetState,'function');const snap=testSnapshot(p,'en',0);host.mathBoardAppletSetState(snap);let restored;host.mathBoardLessonBridge.listen(v=>{restored=v;return true});assert.deepEqual(restored,snap);assert.equal(calls.length,0);assert(!host.mathBoardLessonBridge.canPublish());listeners.pointerdown({isTrusted:true});assert(host.mathBoardLessonBridge.canPublish())
const source=readFileSync('src/content/day2-test-practice.json');assert.equal(bank.formId,'P1');assert.equal(bank.problems.length,7);console.log('Day 2 test practice: grading, caps, retries, stars, dialogs, graph points, Spanish, TeX, snapshots and early bridge passed. Bank SHA256:',(await import('node:crypto')).createHash('sha256').update(source).digest('hex'))
