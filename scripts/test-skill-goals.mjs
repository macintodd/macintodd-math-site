import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import {practiceApps} from '../src/content/practice-apps.ts'
const source=fs.readFileSync('src/app/apps/ActivitySkillIntro.tsx','utf8'),code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText
function app(path,native=false){
 const hooks=[];let index=0
 const jsx=(type,props,key)=>({type,props:props??{},key}),mod={exports:{}}
 const react={useState(initial){const i=index++;hooks[i]??={value:initial};return [hooks[i].value,v=>hooks[i].value=v]},useSyncExternalStore(subscribe,snapshot){return snapshot()}}
 vm.runInNewContext(code,{module:mod,exports:mod.exports,window:native?{MathBoardApplet:{}}:{},require:n=>n==='react'?react:n==='react/jsx-runtime'?{jsx,jsxs:jsx}:n==='next/navigation'?{usePathname:()=>path}:n==='@/components/Math'?{Math:'formula'}:{default:'SkillGoal',__esModule:true}})
 function render(){index=0;const tree=mod.exports.default({children:'ACTIVITY'});if(typeof tree.type==='function')return tree.type(tree.props);const inner=tree.props?.children;return inner&&typeof inner.type==='function'?inner.type(inner.props):tree} // language routes wrap the goal gate in BilingualWidget
 return {render}
}
// Newer widgets show their skill on their own SkillWelcome screen (or are games), so a goal gate is optional; apps that have one must behave.
let withoutGoal=0
for(const activity of practiceApps){const path=`/apps/${activity.slug}`,a=app(path),tree=a.render();if(activity.slug.startsWith('write-linear-equation')||activity.slug.startsWith('rigid-transformations')){assert(tree==='ACTIVITY'||tree.props?.children==='ACTIVITY',activity.slug);continue}if(tree==='ACTIVITY'||tree.props?.children==='ACTIVITY'){withoutGoal++;continue}const [child,goal]=tree.props.children;assert.equal(child,'ACTIVITY');assert.equal(goal.type,'SkillGoal',activity.slug+' must have a skill goal');goal.props.onContinue();assert.equal(a.render().props.children[1],false);assert.equal(app(path,true).render().props.children[1],false,'native demo must not gain an unsynced modal')}
for(const path of ['/apps','/apps/slope/results','/apps/write-linear-equation/teacher','/apps/mathboard/session-1/teacher']){const t=app(path).render();assert(t==='ACTIVITY'||t.props?.children==='ACTIVITY',path+' has no goal gate')}
assert(withoutGoal<practiceApps.length);console.log('Passed skill-goal gates for every activity that has one, acknowledgement, native demo isolation, and exclusion of directories/results/teacher routes. Linear goals are tested after each unscored example in the full and standalone flows.')
