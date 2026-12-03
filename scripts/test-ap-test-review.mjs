import assert from 'node:assert/strict'
import katex from 'katex'
import {legacyReviewBank} from '../src/lib/ap-test-review-bank-v1.ts'
import {reviewBank} from '../src/lib/ap-test-review-bank.ts'
import {reviewDeck,freshReview,recordReviewAnswer,reviewTotals,validReview,saveReview,loadReview} from '../src/lib/ap-test-review.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'
assert.equal(reviewBank.length,24)
assert.equal(new Set(reviewBank.map(q=>q.id)).size,24)
const ids={first:'Test',last:'Student',hour:'8'}
for(let seed=0;seed<100;seed++){
 const d=reviewDeck(seed);assert.deepEqual(d,reviewDeck(seed));assert.equal(d.length,24)
 for(const q of d){assert.equal(new Set(q.choices).size,4);assert.equal(q.choices[q.answer],reviewBank.find(b=>b.id===q.id).options[0]);for(const tex of [q.given,...q.choices,...q.work].filter(Boolean))katex.renderToString(tex,{throwOnError:true});for(const s of [q.stem,q.reason,q.topic])assert.notEqual(spanishText(s),s,s)}
 let p=freshReview(seed)
 for(let i=0;i<24;i++){p={...p,index:i};p=recordReviewAnswer(p,i%3===0?(d[i].answer+1)%4:d[i].answer);assert.strictEqual(recordReviewAnswer(p,d[i].answer),p);assert(validReview(p));const code=saveReview(p,ids);assert.deepEqual(loadReview(code,ids),p)}
 assert.equal(reviewTotals(p).firstCorrect,16);p={...p,phase:'first-summary'};assert(validReview(p));const missed=reviewTotals(p).missed;assert.equal(missed.length,8)
 for(const [n,i] of missed.entries()){p={...p,phase:'second',index:i};p=recordReviewAnswer(p,n%2?d[i].answer:(d[i].answer+1)%4);assert.strictEqual(recordReviewAnswer(p,d[i].answer),p);assert(validReview(p));assert.deepEqual(loadReview(saveReview(p,ids),ids),p)}
 const t=reviewTotals(p);assert.equal(t.firstCorrect,16);assert.equal(t.recovered,4);assert.equal(t.combined,20);assert.equal(t.secondAnswered,8)
 p={...p,phase:'report',completedAt:Date.now()};assert(validReview(p));const code=saveReview(p,ids);assert.deepEqual(loadReview(code,ids),p);assert.throws(()=>loadReview(code,{...ids,hour:'3'}));assert.throws(()=>loadReview(code.slice(0,-1)+'!',ids));assert.throws(()=>loadReview(code,{...ids,first:'Other'}))
 assert(!validReview({...p,first:Array(24).fill(-1)}));assert(!validReview({...p,second:Array(24).fill(7)}))
}
// Independent numerical/algebraic checks, not the choice-position metadata.
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`)
near(-8/12,-2/3);near(6/8,3/4)
for(const x of [-9,-1,0,8]){
 near(((x-6)**2*(x+2))/((x-6)*(x+2)**3),(x-6)/(x+2)**2)
 near((x*x-16)/(x-4),x+4)
 near((x*x+3*x-10)/(x*x-4),(x+5)/(x+2))
 near((2*x*x-3*x+7)/(x-2),2*x+1+9/(x-2))
 near((-3*x*x+10*x-5)/(x-3),-3*x+1-2/(x-3))
 near((2*x-1)**3,8*x**3-12*x*x+6*x-1)
}
near(3**3-4*3**2+2*3+9,6)
const xs=[0,1,2,3,4],ys=[11,15,18,23,25],mean=a=>a.reduce((s,v)=>s+v,0)/a.length,m=xs.reduce((s,x,i)=>s+(x-mean(xs))*(ys[i]-mean(ys)),0)/xs.reduce((s,x)=>s+(x-mean(xs))**2,0),b=mean(ys)-m*mean(xs)
near(m,3.6);near(b,11.2);assert.equal(((35-b)/m).toFixed(2),'6.61')
near(54*4/36,6);near(((20+60/6)-(20+60/2))/4,-5)
for(const q of reviewBank.filter(q=>q.table&&q.id!=='model-regression'))for(const [x,y] of q.table){if(y==='undefined')continue;near(q.id==='table-limits'?-3/(Number(x)-1):2/(Number(x)-4)**2,Number(y.replace('−','-')))}
// Perfect and all-missed sessions avoid fake second-pass credit or division by zero.
for(const right of [true,false]){const d=reviewDeck(42);let p={...freshReview(42),first:d.map(q=>right?q.answer:(q.answer+1)%4),phase:'first-summary'};assert(validReview(p));assert.equal(reviewTotals(p).missed.length,right?0:24);p={...p,phase:right?'summary':'second',index:0};assert(validReview(p))}
console.log('AP review: 2,400 shuffled item checks, first/second-pass locks and scores, resume integrity, Spanish, KaTeX, and independent algebra/model/table checks passed.')
const {practiceApps,appCategories}=await import('../src/content/practice-apps.ts')
assert(appCategories.includes('AP Precalculus'));assert.deepEqual(practiceApps.filter(a=>a.category==='AP Precalculus').map(a=>a.slug).sort(),['ap-precalculus-1-7-1-11b','ap-precalculus-test-review','ap-rational-practice'])

assert(reviewBank.every(q=>!q.calc&&!q.id.startsWith('model-')))
assert(!reviewBank.some(q=>/regression|calculator|workshop|sensor|cooling|greenhouse/i.test(q.stem)))
// Old issued codes must keep their original deck and original earned grade.
const oldDeck=reviewDeck(987,1),oldProgress={...freshReview(987),version:undefined,first:oldDeck.map(q=>q.answer),phase:'first-summary'}
assert.deepEqual(oldDeck.map(q=>q.id).sort(),legacyReviewBank.map(q=>q.id).sort())
const oldCode=saveReview(oldProgress,ids),oldRestored=loadReview(oldCode,ids)
assert.equal(oldRestored.version,undefined);assert.equal(reviewTotals(oldRestored).firstCorrect,24)
// Original sign-interval answers and graph trend: test points on every interval and endpoints.
for(const x of [-12,-5,-4,-3,0,0.99,1,1.01,2,5,12]){if(x!==1)assert.equal((x+4)/(x-1)>0,x<-4||x>1);if(x!==3)assert.equal((x+4)*(x-1)/(x-3)**2<=0,x>=-4&&x<=1)}
const trend=x=>4-3/(x+1);assert(trend(0)<trend(1)&&trend(1)<trend(2));assert(trend(1)-trend(0)>trend(2)-trend(1))
for(const x of [-8,-3,0,2,5]){if(x!==-2&&x!==1)near(((x-1)*(x+5))/((x-1)*(x+2)),1+3/(x+2));if(x!==-4&&x!==2)near(-2*(x+4)*(x-5)/((x+4)*(x-2)),-2*(x-5)/(x-2));if(x!==-6&&x!==4)near((x+6)*(x-2)**2*(x-4)/((x+6)**2*(x-4)),(x-2)**2/(x+6));if(x!==-5/3)near(((2*x-1)**3-8*x**3+12*x*x)/(3*x+5),(6*x-1)/(3*x+5))}
console.log('Updated no-calculator rational-only coverage, sign intervals, zeros, graph features/trend, canceled leading terms, and backward-compatible legacy codes passed.')

near(4/(-1-3)-2,-3);assert(-1-2/0.001<-1000)
for(const q of reviewBank.filter(q=>q.graph)){assert(q.graph.a>=-6&&q.graph.a<=6);assert(q.graph.k>=-6&&q.graph.k<=6);if(q.graph.hole!==undefined){const y=q.graph.k+q.graph.c/(q.graph.hole-q.graph.a);assert(Math.abs(y)<6);if(q.id==='graph-hole-limit')near(y,-3);if(q.id==='graph-expression')near(y,2)}}

// Presentation: approach conditions stack underneath lim in inline choices as well as displays.
const {reviewMathTex}=await import('../src/lib/ap-test-review-presentation.ts')
let displayedLimits=0
for(const bank of [legacyReviewBank,reviewBank])for(const q of bank)for(const tex of [q.given,...q.options,...q.work].filter(Boolean)){
 const formatted=reviewMathTex(tex),html=katex.renderToString(formatted,{throwOnError:true,displayMode:false})
 if(/\\lim(?![A-Za-z])/.test(tex)){assert(formatted.startsWith('\\displaystyle '));assert(html.includes('op-limits'));assert((formatted.match(/\\lim\\limits/g)||[]).length===(tex.match(/\\lim(?![A-Za-z])/g)||[]).length);displayedLimits++}
 else assert.equal(formatted,tex)
}
assert(displayedLimits>20)
assert.equal(reviewMathTex(String.raw`f(2)\text{ undefined}`,s=>s===' undefined'?' no definida':s),String.raw`f(2)\text{ no definida}`)
console.log(`Presentation: ${displayedLimits} current/legacy limit expressions render with stacked LaTeX approach notation; other authored expressions stay unchanged.`)
