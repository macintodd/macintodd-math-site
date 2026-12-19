import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import * as React from 'react'
import * as jsx from 'react/jsx-runtime'
import {renderToStaticMarkup} from 'react-dom/server'
import * as content from '../src/content/practice-apps.ts'
import {lessons} from '../src/content/lessons.ts'
import * as directory from '../src/lib/practice-directory.ts'
for(const app of content.practiceApps){assert(fs.existsSync(`src/app/apps/${app.slug}/page.tsx`));for(const ref of app.lessons)assert(lessons.some(lesson=>lesson.course===ref.course&&lesson.slug===ref.slug))}
const {parseDirectoryCategory,filterDirectoryApps,defaultCategory}=directory
assert.equal(defaultCategory,'Functions')
for(const invalid of [undefined,'','%zz','unrecognized'])assert.equal(parseDirectoryCategory(invalid),'Functions')
for(const category of [...content.appCategories,'all','beta'])assert.equal(parseDirectoryCategory(encodeURIComponent(category)),category)
for(const category of content.appCategories)assert.deepEqual(filterDirectoryApps(content.practiceApps,category).map(app=>app.slug),content.practiceApps.filter(app=>app.category===category&&(!app.slug.startsWith('beta/')||app.listed||category==='Transformations'&&app.group===content.a2TransformationSequence)).map(app=>app.slug))
assert.equal(filterDirectoryApps(content.practiceApps,'all').length,content.practiceApps.length)
for(const slug of ['beta/a2-tower-climb','beta/ap-precalc-tower-climb','beta/hoop-shot'])assert(filterDirectoryApps(content.practiceApps,'Games').some(app=>app.slug===slug),slug)
for(const slug of ['beta/preact-five','beta/preact-six-ten','beta/preact-11-15','beta/preact-16-20','beta/preact-21-25','beta/preact-26-30','beta/preact-31-36'])assert(filterDirectoryApps(content.practiceApps,'ACT').some(app=>app.slug===slug),slug)
assert(filterDirectoryApps(content.practiceApps,'beta').every(app=>app.slug.startsWith('beta/')))
assert(filterDirectoryApps(content.practiceApps,'Functions','precalculus','PARENT').every(app=>app.courses.includes('precalculus')&&`${app.title} ${app.description}`.toLowerCase().includes('parent')))
assert.equal(filterDirectoryApps(content.practiceApps,'Functions','','not-a-math-widget').length,0)
const apps=content.practiceApps.map(app=>({...app,lessons:app.lessons.map(ref=>({key:`${ref.course}/${ref.slug}`,course:ref.course,href:`/courses/${ref.course}/${ref.slug}`,label:ref.slug}))}))
const testModule={exports:{}}
const modules={'@/components/StudySketch':{SketchDivider:()=>jsx.jsx('svg',{'aria-hidden':true})},'react':React,'react/jsx-runtime':jsx,'@/content/practice-apps':content,'@/lib/practice-directory':directory,'./category-preference':{subscribeCategory:()=>()=>{},readCategory:()=>defaultCategory,rememberCategory:()=>{}},'./WidgetCard':{__esModule:true,default:({app})=>jsx.jsx('article',{children:jsx.jsx('a',{href:`/apps/${app.slug}`,children:app.title})})}}
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/app/apps/AppDirectory.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,{module:testModule,exports:testModule.exports,require(name){assert(name in modules,name);return modules[name]}})
for(const category of ['Functions','Transformations','beta','all']){
 const html=renderToStaticMarkup(jsx.jsx(testModule.exports.default,{apps,initialCategory:category}))
 assert.equal((html.match(/<article>/g)??[]).length,filterDirectoryApps(content.practiceApps,category).length)
 assert(html.includes('Beta apps')&&html.includes('All categories'))
 if(category==='Transformations'){assert(html.indexOf('PC Transformations')<html.indexOf('A2 Transformations'));assert.equal((html.match(/class="transformation-course-group"/g)??[]).length,2);assert(!html.includes('class="transformation-course-group" open=""'));assert.equal(directory.transformationGroups(filterDirectoryApps(content.practiceApps,'Transformations'))[1].apps.length,17);assert.deepEqual(directory.transformationGroups(filterDirectoryApps(content.practiceApps,'Transformations'))[1].apps.slice(0,6).map(a=>parseInt(a.title)),[1,2,3,4,5,6]);assert.deepEqual(directory.transformationGroups(filterDirectoryApps(content.practiceApps,'Transformations'))[1].apps.slice(6).map(a=>a.slug),['beta/a2-transformation-explorer','beta/a2-vertical-translations','beta/a2-horizontal-translations','beta/a2-reflections','beta/a2-vertical-stretches','beta/a2-stretch-reflect','beta/a2-go-word','beta/a2-transformations-review','beta/a2-transformation-sprint','beta/a2-speed-review','beta/a2-transformations-quiz'])}
 if(category==='Functions')assert(!html.includes('href="/apps/beta/'))
}
let cookie='';const listeners=new Set(),window={addEventListener:(name,fn)=>listeners.add(fn),removeEventListener:(name,fn)=>listeners.delete(fn),dispatchEvent:()=>listeners.forEach(fn=>fn())}
function preference(blocked=false){const doc={};Object.defineProperty(doc,'cookie',{get:()=>cookie,set:value=>{if(blocked)throw Error('cookies blocked');assert(value.includes('Path=/apps')&&value.includes('SameSite=Lax')&&value.includes('Secure'));cookie=value.split(';')[0]}});const mod={exports:{}};vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/app/apps/category-preference.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{module:mod,exports:mod.exports,require:()=>directory,document:doc,window,location:{protocol:'https:'},Event});return mod.exports}
const store=preference();assert.equal(store.readCategory(),'Functions');let notified=0;const unsubscribe=store.subscribeCategory(()=>notified++);store.rememberCategory('Transformations');assert.equal(store.readCategory(),'Transformations');assert.equal(notified,1);unsubscribe();assert.equal(preference().readCategory(),'Transformations');const blocked=preference(true);blocked.rememberCategory('beta');assert.equal(blocked.readCategory(),'beta')
console.log('Passed category defaults/validation, All/Beta isolation, class/search filters, SSR category views, preference-cookie persistence and cookie-blocked session fallback.')
