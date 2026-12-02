import assert from 'node:assert/strict'
import {compositionQuestions as qs,fieldCorrect,freshComposition,checkField,changeAnswer,revealHint,compositionTotals,saveComposition,loadComposition,validComposition} from '../src/lib/composition-practice.ts'
import {expressionCorrect,intervalCorrect,parseExpression} from '../src/lib/composition-math.ts'
assert.equal(qs.length,33)
const expected=[['x^2+3*x+3'],['40'],['(-∞,7)∪(7,∞)'],['17'],['25'],['7'],['25'],['13'],['16'],['x+5','x+5','x-6'],['-4*x-28','-4*x+7','x+14'],['(x-1)^2','x^2-1','x-2'],['3*x^4','(3*x)^4','x^16'],['x','x','x^9+3*x^6+3*x^3+2'],['1/x^3','1/(x^3)','x'],['0'],['-1'],['0'],['-1'],['-1'],['1']]
expected.forEach((parts,i)=>parts.forEach((a,j)=>assert.ok(fieldCorrect(a,qs[i].fields[j]),`Q${i+1}${j}: ${a}`)))
// Calculate numerical composition answers directly from the source functions, independently.
const f=x=>2*x-1,g=x=>x*x
assert.deepEqual([f(g(3)),g(f(3)),f(g(-2)),g(f(-2)),f(f(4)),g(g(2))],[17,25,7,25,13,16])
const table=new Map([[-2,[0,2]],[-1,[2,1]],[0,[1,-2]],[1,[-1,0]],[2,[-2,-1]]]),tf=x=>table.get(x)[0],tg=x=>table.get(x)[1]
assert.deepEqual([tf(tg(0)),tg(tf(-1)),tf(tf(2)),tg(tg(-2)),tf(tg(-1)),tg(tf(1))],[0,-1,0,-1,-1,1])
for(let i=21;i<27;i++){const field=qs[i].fields[0];assert.equal(field.choices.filter((_,j)=>fieldCorrect(String(j),field)).length,1)}
const N=T=>10*T*T-20*T+600,T=t=>3*t+2
for(const t of [0,.5,1,2,4,6])assert.ok(Math.abs(N(T(t))-(90*t*t+60*t+600))<1e-9)
assert.equal(N(T(.5)),652.5);const time=(-1+Math.sqrt(91))/3;assert.ok(Math.abs(N(T(time))-1500)<1e-9);assert.ok(fieldCorrect(time.toFixed(3),qs[27].fields[3]));assert.ok(!fieldCorrect('2.8',qs[27].fields[3]));assert.ok(!fieldCorrect('(-1-sqrt(91))/3',qs[27].fields[3]))
assert.equal(.9*25795-2000,21215.5);assert.equal(.9*(25795-2000),21415.5)
for(const [a,b] of [['[-4,4]','[-4,4]'],['(−∞, 7) ∪ (7, ∞)','(-∞,7)∪(7,∞)'],['(-2,2)∪(2,∞)∪(-∞,-2)','(-∞,-2)∪(-2,2)∪(2,∞)'],['[-1,infinity)','[-1,∞)']])assert.ok(intervalCorrect(a,b))
for(const a of ['[-∞,∞]','(-∞,7]∪(7,∞)','x!=7','R','(7,7)','(-∞,∞)∪bad'])assert.ok(!intervalCorrect(a,'(-∞,7)∪(7,∞)'))
for(const a of ['x+4','x^2+3x+4','window.location','Math.sqrt(4)','x;alert(1)','x**2','Infinity','x^100000'])assert.ok(!expressionCorrect(a,'x^2+3x+3'))
assert.ok(expressionCorrect('(x^2+4)+(3x-1)','x^2+3x+3'));assert.ok(!expressionCorrect('x^16+x','x^16'));assert.ok(!expressionCorrect('-4(x+7)','-4x+7'));assert.ok(parseExpression('sqrt(91)'));assert.ok(!parseExpression('document.cookie'))
let p=freshComposition();p=changeAnswer(p,0,'wrong');p=checkField(p,0,Date.now());assert.equal(compositionTotals(p).misses,1);const duplicate=checkField(p,0,Date.now());assert.equal(duplicate,p);p=revealHint(p,0);assert.equal(compositionTotals(p).hints,1)
for(let i=0;i<33;i++){p={...p,index:i};for(let j=0;j<qs[i].fields.length;j++){p=changeAnswer(p,j,expected[i]?.[j]??qs[i].fields[j].expected);p=checkField(p,j,Date.now())}}
assert.equal(compositionTotals(p).correct,33);assert.equal(compositionTotals(p).misses,1);assert.ok(p.completedAt);assert.ok(validComposition(p));const id={first:'Shawn',last:'Todd',hour:'3'},code=saveComposition(p,id);assert.deepEqual(loadComposition(code,id),p);assert.throws(()=>loadComposition(code,{...id,first:'Mike'}));assert.throws(()=>loadComposition(code.slice(0,-1)+'!',id));p=changeAnswer(p,0,'bad');assert.equal(compositionTotals(p).correct,32);assert.equal(p.completedAt,null)
console.log('All 33 questions, compositions, source table, applications, domains, equivalent expressions, free retries/hints, credit invalidation and resume checks passed.')
