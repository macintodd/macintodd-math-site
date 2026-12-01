import assert from 'node:assert/strict'
import katex from 'katex'
import {matchDeck,matchFamilies,functionKey,functionValue,functionEquation,freshMatch,chooseCard,coverCards,isMatch,validMatch,saveMatch,loadMatch} from '../src/lib/function-match.ts'
import {spanishText} from '../src/lib/beta-spanish.ts'
const id={first:'Test',last:'Student',hour:'3'}
let checked=0
for(let seed=0;seed<500;seed++){
 const {functions,cards}=matchDeck(seed);assert.deepEqual(matchDeck(seed),{functions,cards});assert.equal(functions.length,18);assert.equal(cards.length,36);assert.equal(new Set(functions.map(functionKey)).size,18)
 const fingerprints=new Set(functions.map(f=>Array.from({length:25},(_,i)=>functionValue(f,(i-12)/2)).join(',')));assert.equal(fingerprints.size,18)
 for(const family of matchFamilies){assert(functions.some(f=>f.family===family&&f.h===0&&f.k===0));assert.equal(functions.filter(f=>f.family===family).length,['constant','linear'].includes(family)?3:4)}
 functions.forEach((f,pair)=>{checked++;assert(Number.isInteger(f.h)&&Math.abs(f.h)<=2);assert(Number.isInteger(f.k)&&f.k>=-3&&f.k<=2);if(f.family==='constant')assert.equal(f.h,0);assert.equal(cards.filter(c=>c.pair===pair&&c.kind==='equation').length,1);assert.equal(cards.filter(c=>c.pair===pair&&c.kind==='graph').length,1);katex.renderToString(functionEquation(f),{throwOnError:true});if(f.family==='linear')assert.equal(functionValue(f,0),f.k-f.h);if(f.family==='constant')assert.equal(functionValue(f,4),1+f.k);if(f.family==='quadratic'||f.family==='absolute'||f.family==='cubic')assert.equal(functionValue(f,f.h),f.k)})
 let p=freshMatch(seed);assert(validMatch(p));assert.deepEqual(loadMatch(saveMatch(p,id),id),p)
 const first=0,other=cards.findIndex(c=>c.pair!==cards[first].pair);p=chooseCard(p,first,1000);assert.equal(p.turns,0);assert.strictEqual(chooseCard(p,first,1000),p);assert.deepEqual(loadMatch(saveMatch(p,id),id),p)
 p=chooseCard(p,other,1000);assert.equal(p.turns,1);assert(!isMatch(p));assert.equal(p.matched.length,0);assert(validMatch(p));assert.strictEqual(chooseCard(p,cards.findIndex((c,i)=>i!==first&&i!==other),1000),p);assert.deepEqual(loadMatch(saveMatch(p,id),id),p);p=coverCards(p);assert.equal(p.open.length,0)
 for(let pair=0;pair<18;pair++){
  const indices=cards.map((c,i)=>c.pair===pair?i:-1).filter(i=>i>=0)
  p=chooseCard(p,indices[0],1000);assert(validMatch(p));p=chooseCard(p,indices[1],1000);assert(isMatch(p));assert.equal(p.matched.length,pair+1);assert(validMatch(p));assert.deepEqual(loadMatch(saveMatch(p,id),id),p);assert.strictEqual(chooseCard(p,indices[1],1000),p)
 }
 assert.equal(p.turns,19);assert.equal(p.completedAt,1000);assert.equal(p.matched.length,18);assert.strictEqual(chooseCard(p,0,2000),p);assert.strictEqual(coverCards(p),p)
 const code=saveMatch(p,id);assert(code.length<=46);assert.throws(()=>loadMatch(code,{...id,first:'Other'}));assert.throws(()=>loadMatch(code+'!',id));assert(!validMatch({...p,matched:[0,0]}));assert(!validMatch({...p,completedAt:null}))
}
assert.equal(functionEquation({family:'constant',h:0,k:0}),'y=1');assert.equal(functionEquation({family:'quadratic',h:2,k:-3}),'y=(x-2)^{2}-3');assert.equal(functionEquation({family:'absolute',h:-2,k:1}),String.raw`y=\lvert x+2\rvert+1`)
for(const str of ['Flip it. Spot it. Match it.','Turn these cards back','Find all 18 equation–graph pairs','Function Flip · Equation & Graph Match'])assert.notEqual(spanishText(str),str)
console.log(`Passed ${checked} functions: unique equivalent graphs, five parents, translations only, 36-card pair coverage, duplicate/rapid-tap locks, complete games, score/code round trips and Spanish.`)
