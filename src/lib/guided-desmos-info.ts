export const guidedTitle='Transformations with Desmos: Guided Demonstration'
export const guidedSkill='Graph, describe and write translations, vertical scaling and reflections over the x-axis.'
export const guidedInfo=[{label:'Skills',value:'Translations (h and k), vertical scaling (a), and reflections over the x-axis with absolute-value and quadratic functions.'},{label:'Scoring',value:'Completion record: earn one star by answering correctly in each of the 11 sections; retries do not lower a grade.'},{label:'Special Features',value:'Desmos, scratch work and keypad tabs; same-device seven-day resume; named section checklist and class-period timing on the final record.'}] as const
export const guidedSections=['Graph a parent and a child','Your turn: compare two vertices','Use function notation in Desmos','Your turn: function notation','Write and test your own equation','Your turn: write a translation','Translate a function that has already moved','Your turn: move the existing graph up','Stretch, then reflect','Your turn: shrink and reflect','Independent check: combine transformations']
export type GuidedEngine={version:number;index:number;store:Record<string,{correct?:boolean;attempts?:number;completedAt?:number;[key:string]:unknown}>;tab:string;[key:string]:unknown}
/** Preserve the original 13-section save's supported work when upgrading to the current 11 sections. */
export function normalizeGuidedProgress<T extends GuidedEngine>(data:T):T{
 if(data.version===2)return data
 const kept:GuidedEngine['store']={};for(let i=0;i<10;i++)if(data.store[i])kept[i]=data.store[i]
 if(data.store[12])kept[10]=data.store[12]
 return {...data,version:2,index:Math.max(0,Math.min(10,data.index)),store:kept}
}
