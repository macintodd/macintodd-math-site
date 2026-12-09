import assert from 'node:assert/strict'
import {preactQuestion,fraction} from '../src/lib/preact-five.ts'
for(let seed=1;seed<=200;seed++)for(let topic=0;topic<5;topic++)for(let v=0;v<20;v++){
 const q=preactQuestion(topic,v,seed);assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4);assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.solution.length>=3);assert.ok(!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(q.givens.join('')+q.choices.join('')+q.solution.join('')))
 if(topic===0){assert.equal(q.graph.kind,'trip');assert.equal(q.graph.points.length,6);const p=q.graph.points,flat=p.slice(1).map((point,i)=>point[1]===p[i][1]);assert.equal(flat.filter(Boolean).length,1);const i=flat.indexOf(true);assert.equal(q.choices[q.answer],`\\overline{${'ABCDEF'[i]}${'ABCDEF'[i+1]}}`)}
 if(topic===1){const [a,b]=q.counts;assert.equal(q.choices[q.answer],fraction(a,a+b));assert.ok(a>=4&&a!==b)}
 if(topic===2){const m=q.givens[0].match(/^(\d*)x([+-]\d+) \\(ge|le) (\d*)x([+-]\d+)$/);assert.ok(m,q.givens[0]);const a=Number(m[1]||1),b=Number(m[2]),c=Number(m[4]||1),d=Number(m[5]),bound=(d-b)/(a-c),rel=m[3]==='ge'?'le':'ge';assert.equal(q.choices[q.answer],`x \\${rel} ${bound}`)}
 if(topic===3){const m=q.givens[0].match(/=(\d+)-\(-([\d]+)\)\^x/),e=Number(q.givens[1].match(/\((\d+)\)/)[1]);assert.equal(Number(q.choices[q.answer]),Number(m[1])-(-Number(m[2]))**e)}
 if(topic===4){assert.equal(q.graph.kind,'points');assert.equal(q.graph.points.length,5);const xs=[...new Set(q.graph.points.map(p=>p[0]))].sort((a,b)=>a-b);assert.equal(q.choices[q.answer],`\\{${xs.join(',')}\\}`);assert.equal(xs.length,4)}
 const n=preactQuestion(topic,v+1,seed);assert.notEqual(JSON.stringify([q.prompt,q.givens,q.graph,q.counts]),JSON.stringify([n.prompt,n.givens,n.graph,n.counts]),`identical consecutive ${topic}`)
}
console.log('PASS 20,000 original variants: four unique choices, mathematically verified answers, graph fidelity, nonidentical replacements and LaTeX safety.')
