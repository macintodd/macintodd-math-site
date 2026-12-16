import {a2TransformationSequence,appCategories,type AppCategory,type PracticeApp} from '../content/practice-apps.ts'
export type DirectoryCategory=AppCategory|'beta'|'all'
export const categoryCookie='macintodd-practice-category'
export const defaultCategory:DirectoryCategory='Functions'
export function parseDirectoryCategory(value:string|undefined):DirectoryCategory{
 try{const decoded=decodeURIComponent(value??'');return decoded==='beta'||decoded==='all'||appCategories.some(category=>category===decoded)?decoded as DirectoryCategory:defaultCategory}catch{return defaultCategory}
}
export function filterDirectoryApps<T extends Pick<PracticeApp,'slug'|'category'|'courses'|'title'|'description'|'group'|'listed'>>(apps:T[],category:DirectoryCategory,course='',query=''):T[]{
 const search=query.trim().toLocaleLowerCase()
 return apps.filter(app=>(category==='all'||(category==='beta'?app.slug.startsWith('beta/'):app.category===category&&(!app.slug.startsWith('beta/')||app.listed||category==='Transformations'&&app.group===a2TransformationSequence)))&&(!course||app.courses.some(item=>item===course))&&(!search||`${app.title} ${app.description}`.toLocaleLowerCase().includes(search)))
}

/** Course groups in the Transformations category, with the numbered A2 sequence in teaching order. */
export function transformationGroups<T extends Pick<PracticeApp,'group'|'title'>>(apps:T[]){
 const a2=apps.filter(app=>app.group===a2TransformationSequence).sort((a,b)=>(Number.parseInt(a.title,10)||1000)-(Number.parseInt(b.title,10)||1000))
 return [{title:'PC Transformations',apps:apps.filter(app=>app.group!==a2TransformationSequence)},{title:'A2 Transformations',apps:a2}].filter(group=>group.apps.length)
}
