// Problem types and the per-student data the teacher analyzes (teacher request, December 29, 2026): for each problem type,
// how many questions a student tried, how many they missed, how often they opened a hint, and how the last ten went.
// Widgets save skillStats/<CODE>/<widget>/<session> (code only, never a name). The Teacher Hub turns it into a file, and the
// Google Sheet's "Analyze data" menu matches codes to names. Skill ids are <lab>_<number>, so a Mixed Review question counts
// toward the same problem type as its module. scripts/test-act-skills.mjs checks the names against the widgets' own lists.
import {newestSessions,type StudentCode} from './act-codes.ts'
const N='Number & Quantity',A='Algebra',F='Functions',G='Geometry',S='Statistics & Probability',E='Essential Skills'
export const actCategories=[N,A,F,G,S,E] as const
export type ActCategory=typeof actCategories[number]
/** Claude's sort of each PreACT and Training Day problem type into ACT's reporting categories. */
export const skillLabs:{id:string;lab:string;skills:readonly (readonly [string,ActCategory])[]}[]=[
 {id:'p5',lab:'PreACT 1–5',skills:[['Read a distance–time graph',F],['Simple probability',S],['Linear inequalities',A],['Evaluate an exponential expression',A],['Read inputs and outputs from a graph',F]]},
 {id:'p6',lab:'PreACT 6–10',skills:[['Midpoints and endpoints',G],['Quadrants',G],['Angles formed by diameters',G],['Graphs of linear inequalities',A],['Scatterplots and correlation',S]]},
 {id:'p11',lab:'PreACT 11–15',skills:[['Diagonals of a parallelogram',G],['Increasing and decreasing',F],['Overlapping groups',S],['Rational or irrational',N],['Probability of a second pick',S]]},
 {id:'p16',lab:'PreACT 16–20',skills:[['Rational expressions',A],['Adding square roots',N],['Radical equations',A],['Powers of i',N],['Systems of inequalities',A]]},
 {id:'p21',lab:'PreACT 21–25',skills:[['Time from two rates',E],['Equilateral triangle vertex',G],['Changing a mean',S],['Graph of a function',F],['Right-triangle trig',G]]},
 {id:'p26',lab:'PreACT 26–30',skills:[['Isosceles angles and bisectors',G],['Power of a product',A],['Translating a graph',F],['Area of a border',G],['Common multiples',N]]},
 {id:'p31',lab:'PreACT 31–36',skills:[['Congruent polygons',G],['Sum of the solutions',A],['Sphere in a cube',G],['Exponential models',F],['Composite functions',F],['Dividing polynomials',A]]},
 {id:'day1',lab:'Training Day 1',skills:[['Predict a value',A],['Choose the model',A],['First time it reaches a goal',A],['What the numbers mean',A],['Solve in context',A],['Budget inequality',A]]},
 {id:'day2',lab:'Training Day 2',skills:[['Choose the system',A],['Solve the word problem',A],['Solve a system',A],['Find x + y fast',A],['How many solutions?',A],['When are they equal?',A]]},
 {id:'day3',lab:'Training Day 3',skills:[['What the slope means',A],['What the intercept means',A],['Slope from two points',A],['Slope from ax + by = c',A],['Line through two points',A],['Change over an interval',F]]},
 {id:'day4',lab:'Training Day 4',skills:[['Better buy',E],['Solve a proportion',E],['Part-to-whole ratio',E],['Convert units',E],['Scale drawings and maps',E],['Distance, rate and time',E]]},
 {id:'day5',lab:'Training Day 5',skills:[['Which equation fits the table?',F],['What the growth factor means',F],['Write the exponential model',F],['Doubling and halving time',F],['The peak of the shot',F],['When does the exponential pass?',F]]},
 {id:'day6',lab:'Training Day 6',skills:[['Score needed for an average',S],['Median from a frequency table',S],['Fix a wrong entry',S],['Probability from a two-way table',S],['Combine two groups',S],['Percent change from data',E]]},
 {id:'day7',lab:'Training Day 7',skills:[['Missing angles',G],['Right triangle word problems',G],['Circumference to area',G],['Composite area',G],['Volume',G],['Similar triangles',G]]},
 {id:'day8',lab:'Training Day 8',skills:[['Distance between points',G],['Find the other endpoint',G],['Perpendicular line',G],['Write the circle equation',G],['Radius through a point',G],['Area on the grid',G]]},
 {id:'pro1',lab:'ACT Pro 1',skills:[['Rational exponents',N],['Complex numbers',N],['Matrices',N],['Scientific notation',N],['Vectors',N]]},
 {id:'pro2',lab:'ACT Pro 2',skills:[['Equations and inequalities',A],['Word problems',A],['Systems of equations',A],['Quadratic equations',A],['Radicals and exponents',A]]},
 {id:'pro3',lab:'ACT Pro 3',skills:[['Function notation',F],['Domain and range',F],['Moving graphs',F],['Features of functions',F],['Logarithms and sequences',F]]},
 {id:'pro4',lab:'ACT Pro 4',skills:[['Triangles and similarity',G],['Right triangles and trig',G],['Circles',G],['Area and volume',G],['Coordinate geometry',G]]},
 {id:'pro5',lab:'ACT Pro 5',skills:[['Averages and spread',S],['Reading data',S],['Trends and samples',S],['Counting outcomes',S],['Probability',S]]},
 {id:'pro6',lab:'ACT Pro 6',skills:[['Percents',E],['Rates',E],['Ratios and proportions',E],['Area and volume in steps',E],['Averages and fractions',E]]},
]

export type SkillTry={right:boolean;hint?:boolean}
/** a = questions tried, m = missed, h = questions where a hint was opened, r = the last ten, oldest first:
 *  C correct, H correct with a hint, M missed, X missed with a hint. */
export type SkillStat={a:number;m:number;h:number;r:string}
export type SkillEntry={uid:string;day:string;updatedAt:number;s:Record<string,SkillStat>}
export type SkillTree=Record<string,Record<string,Record<string,SkillEntry>>>
export function skillStat(tries:readonly SkillTry[]):SkillStat{return {a:tries.length,m:tries.filter(t=>!t.right).length,h:tries.filter(t=>t.hint).length,r:tries.slice(-10).map(t=>t.right?t.hint?'H':'C':t.hint?'X':'M').join('')}}
/** Every problem type with at least one checked question, keyed <lab>_<number>. */
export function skillStats(groups:readonly {id:string;tries:readonly SkillTry[]}[]):Record<string,SkillStat>{
 const by=new Map<string,SkillTry[]>();for(const g of groups)if(g.tries.length)by.set(g.id,[...(by.get(g.id)??[]),...g.tries])
 return Object.fromEntries([...by].map(([id,tries])=>[id,skillStat(tries)]))
}
const cell=(v:string|number)=>{const t=String(v);return /[",\n]/.test(t)?`"${t.replace(/"/g,'""')}"`:t}
/** The file for the sheet's "Analyze data": one row per code and problem type, sessions added together in time order. */
export function skillsCsv(codes:Record<string,StudentCode>,tree:SkillTree):string{
 const out:(string|number)[][]=[['Access code','Section','Skill ID','Problem type','ACT category','Lab','Tries','Misses','Hints used','Last ten','Last worked']]
 for(const code of Object.keys(tree).sort()){
  const total=new Map<string,SkillStat&{day:string}>()
  const sessions=Object.values(tree[code]??{}).flatMap(w=>newestSessions(w)).filter(x=>x?.s).sort((a,b)=>a.updatedAt-b.updatedAt)
  for(const x of sessions)for(const [id,v] of Object.entries(x.s)){const o=total.get(id);total.set(id,{a:(o?.a??0)+v.a,m:(o?.m??0)+v.m,h:(o?.h??0)+v.h,r:((o?.r??'')+v.r).slice(-10),day:x.day})}
  for(const lab of skillLabs)lab.skills.forEach(([name,category],i)=>{const v=total.get(`${lab.id}_${i}`);if(v)out.push([code,codes[code]?.section??'',`${lab.id}_${i}`,name,category,lab.lab,v.a,v.m,v.h,v.r,v.day])})
 }
 return out.map(r=>r.map(cell).join(',')).join('\n')+'\n'
}
