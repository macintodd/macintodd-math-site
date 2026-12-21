import assert from 'node:assert/strict'
import {digitShapes,tapsFor,nextProblem,projects} from '../src/lib/tap-add.ts'
// Every digit needs exactly its own value in taps (double points count twice).
for(let n=1;n<=9;n++){assert.equal(tapsFor(n),n,`digit ${n}`);for(const p of digitShapes[n].points){assert.ok(p.x>=0&&p.x<=100&&p.y>=0&&p.y<=140,`point in grid ${n}`)}}
for(let n=1;n<=5;n++)assert.ok(digitShapes[n].points.every(p=>!p.double),`1–5 use single points (${n})`)
// Problems stay in range and never repeat the previous one.
let prev={top:4,bottom:3}
for(let i=0;i<500;i++){const p=nextProblem(i%2?'five':'nine',prev);const max=i%2?5:9;assert.ok(p.top>=1&&p.top<=max&&p.bottom>=1&&p.bottom<=max);assert.ok(p.top!==prev.top||p.bottom!==prev.bottom);prev=p}
for(const k of Object.keys(projects))for(const s of projects[k].slots)assert.equal(s.choices.length,3,`${k}.${s.id}`)
console.log('tap-add ok')
