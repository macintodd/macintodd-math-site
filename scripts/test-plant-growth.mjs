import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import * as plant from '../src/lib/plant-growth.ts'
import {installLessonBridge,lessonBridgeBootstrap} from '../src/lib/mathboard/lesson-bridge.ts'
const {freshPlant,heightAt,dayAt,rulerHeight,recordPoint,currentDay,plantSnapshot,readPlantSnapshot,pairOf}=plant
assert.equal(heightAt(0),3);assert.equal(heightAt(90),183)
for(let height=3;height<=183;height++){const day=dayAt(height);assert.equal(heightAt(day),height);assert(Number.isInteger(day*2));assert.equal(rulerHeight(height),height)}
assert.equal(rulerHeight(-10),3);assert.equal(rulerHeight(250),183)
for(let a=0;a<90;a+=.5)for(let b=a+.5;b<=90;b+=.5)assert.equal((heightAt(b)-heightAt(a))/(b-a),2)
let s=recordPoint(freshPlant(),20);assert.deepEqual(s.points,[0,20]);assert.deepEqual(pairOf(s),[0,20]);assert.equal(heightAt(20),43)
s=recordPoint(s,20);assert.deepEqual(s.points,[0,20]);assert.deepEqual(s.selected,[0,20])
for(let d=1;d<=90;d++)s=recordPoint(s,d)
assert.equal(s.points.length,12);assert.equal(s.points[0],0);assert(s.selected.every(d=>s.points.includes(d)))
const live={...s,day:10,playing:true,startedAt:1000};assert.equal(currentDay(live,3000),22);assert.equal(currentDay(live,100000),90)
const snap=plantSnapshot(live,'es',122);assert(readPlantSnapshot(JSON.parse(JSON.stringify(snap))))
for(const key of ['score','maxScore','isComplete'])assert(!(key in snap),'Concept tool must not fabricate tracking')
for(const patch of [{day:NaN},{points:[0,1,1]},{points:[0,91]},{selected:[45,45]},{view:'fake'},{startedAt:-1}])assert.equal(readPlantSnapshot({...snap,customState:{...snap.customState,state:{...live,...patch}}}),null)
const host={location:{search:''},addEventListener(){}};const bridge=installLessonBridge(host)
assert.equal(bridge.canPublish(),false);host.mathBoardAppletSetState(snap);let restored;bridge.listen(v=>{restored=readPlantSnapshot(v);return !!restored});assert.deepEqual(restored,snap);assert.equal(bridge.canPublish(),false)
const bootstrapHost={...host,location:{search:'?mathboardDisplay=1',pathname:'/apps/beta/plant-growth'},mathBoardLessonBridge:undefined};vm.runInNewContext(lessonBridgeBootstrap,{window:bootstrapHost,URLSearchParams});assert(bootstrapHost.mathBoardLessonBridge.displayOnly);assert.equal(bootstrapHost.mathBoardLessonBridge.canPublish(),false)
const component=fs.readFileSync('src/app/apps/beta/plant-growth/PlantGrowth.tsx','utf8');assert(component.includes('ctm.inverse()'));assert(component.includes('getScreenCTM'));assert(!/fetch\(|localStorage|sessionStorage/.test(component))
console.log('Passed 16,290 pair-rate checks, ruler coordinates and bounds, duplicate/retained data, play timing, local no-tracking snapshots, invalid/foreign snapshot guards, early restore and display-only no echo.')
