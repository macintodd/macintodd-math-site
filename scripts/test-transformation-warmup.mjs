import assert from 'node:assert/strict'
import {gradeWarmup,warmupQuestions} from '../src/lib/transformation-warmup.ts'
assert.equal(warmupQuestions.length,5)
const cases=[
 [0,'translated right 3 units',2,false],[0,'right 3',1.5,false],[0,'Moved three units to the right.',2,false],
 [0,'slid right 2',1,false],[0,'translated left 3',1,false],[0,'not right 3',1,true],
 [0,'translated right −3',1,false],[0,"doesn't move right 3",1,true],[0,'moved right negative three',1,true],[0,'right 3 or left 3',1,true],[0,'right 3 and reflected',1,true],[0,'translated right -3',1,false],
 [1,'shifted down four units',2,false],[2,'slid left 2',2,false],[3,'went down 4',2,false],
 [2,'se traslado 2 unidades a la izquierda',2,false],[1,'trasladada cuatro unidades abajo',2,false],
 [4,'19',2,false],[4,'g(3) = 19',2,false],[4,'9',1.5,false],[4,'19 or 9',1,true],
 [4,'19/2',1,true],[4,'7',1,true],[0,'',0,false],[4,'',0,false]
]
for(const [i,a,p,r]of cases){const g=gradeWarmup(i,a);assert.equal(g.points,p,a);assert.equal(g.review,r,a)}
for(let i=0;i<5;i++)for(const answer of ['???','up','something','1','left 4','translated down 4'])assert.ok(gradeWarmup(i,answer).points>=1)
const {lessonBridgeBootstrap}=await import('../src/lib/mathboard/lesson-bridge.ts')
new Function(lessonBridgeBootstrap)
console.log(`${cases.length} rubric cases passed; all nonblank responses retain the 1-point floor.`)
