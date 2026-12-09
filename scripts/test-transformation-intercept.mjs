import assert from 'node:assert/strict'
import {targetFor,targetFormula,equationMatches,expressionValue} from '../src/lib/transformation-intercept.ts'
for(let seed=1;seed<100;seed++)for(let round=0;round<10;round++){
 const q=targetFor(round,seed),expected=targetFormula(q),input=q.h>0?`x-${q.h}`:q.h<0?`x+${-q.h}`:'x',symbolic=`f(${input})${q.k>=0?'+':''}${q.k}`
 assert.ok(equationMatches(expected,q));assert.ok(equationMatches(symbolic,q));assert.ok(!equationMatches(expected+'+1',q));assert.ok(!equationMatches(q.family==='abs'?`(x-${q.h})^2+(${q.k})`:`abs(x-${q.h})+(${q.k})`,q));assert.ok(q.h>=-4&&q.h<=4&&q.k>=-4&&q.k<=4);if(round<3)assert.equal(q.h,0);if(round>=3&&round<6)assert.equal(q.k,0)
}
assert.equal(expressionValue('|x-3|+2',1,'abs'),4);assert.equal(expressionValue('-x^2',3,'square'),-9)
for(const bad of ['alert(1)','x;fetch(1)','globalThis','x^','f(x','1/0'])assert.throws(()=>equationMatches(bad,targetFor(1,1)))
console.log('PASS 990 translated targets, both notations, wrong-shape rejection, bounds and safe parser.')
