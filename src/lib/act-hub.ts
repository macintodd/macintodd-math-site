// macintodd.net/act (teacher request, December 29, 2026): one short address for students and teachers, with a start page
// for each ACT family. The ACT Pro modules live in act-pro.ts; this file lists the PreACT labs and the Training Days.
export type HubCard={href:string;big:string;small:string;eyebrow:string;name:string;text:string}
export const actGroups:HubCard[]=[
 {href:'/act/preact',big:'7',small:'labs',eyebrow:'PreACT March Madness',name:'PreACT Labs',text:'Skills 1–36. Three in a row earns a gold star.'},
 {href:'/act/training',big:'8',small:'days',eyebrow:'Learn it, then practice it',name:'Training Days',text:'A short lesson first, then ACT practice.'},
 {href:'/act/pro',big:'5',small:'modules',eyebrow:'Looks like the real ACT',name:'ACT Pro Labs',text:'One module for each ACT math category.'},
 {href:'/apps/beta/act-pro-mixed',big:'45',small:'questions',eyebrow:'Timed test',name:'Mixed Review',text:'The whole test in 50 minutes, or 25 questions in 28.'},
]
export const preactLabs:HubCard[]=[
 {href:'/apps/beta/preact-five',big:'1–5',small:'skills',eyebrow:'Round 1',name:'Skills 1–5',text:'Distance–time graphs, probability, inequalities, exponents, reading a graph'},
 {href:'/apps/beta/preact-six-ten',big:'6–10',small:'skills',eyebrow:'Round 2',name:'Skills 6–10',text:'Midpoints, quadrants, angles, graphs of inequalities, scatterplots'},
 {href:'/apps/beta/preact-11-15',big:'11–15',small:'skills',eyebrow:'Round 3',name:'Skills 11–15',text:'Parallelograms, increasing and decreasing, groups, irrational numbers, probability'},
 {href:'/apps/beta/preact-16-20',big:'16–20',small:'skills',eyebrow:'Round 4',name:'Skills 16–20',text:'Rational expressions, square roots, radical equations, powers of i, systems'},
 {href:'/apps/beta/preact-21-25',big:'21–25',small:'skills',eyebrow:'Round 5',name:'Skills 21–25',text:'Rates, equilateral triangles, means, graphs of functions, trig'},
 {href:'/apps/beta/preact-26-30',big:'26–30',small:'skills',eyebrow:'Round 6',name:'Skills 26–30',text:'Isosceles triangles, powers, moving graphs, area of a border, multiples'},
 {href:'/apps/beta/preact-31-36',big:'31–36',small:'skills',eyebrow:'Round 7',name:'Skills 31–36',text:'Congruence, solutions, spheres, exponential models, composite functions, polynomials'},
]
export const trainingDays:HubCard[]=([
 ['Linear Equations in Context','Build an equation from a word problem'],
 ['Systems of Linear Equations','Two unknowns, two equations'],
 ['Slope and Intercept','What the slope and the intercept mean'],
 ['Ratios, Rates and Proportions','Unit rates, scale drawings, converting units'],
 ['Growth Models','Linear, exponential and quadratic'],
 ['Data and Tables','Means, medians and two-way tables'],
 ['Geometry','Angles, triangles, circles and volume'],
 ['Coordinate Geometry','Distance, midpoints and circle equations'],
] as const).map(([name,text],i)=>({href:`/apps/beta/act-training-${i+1}`,big:String(i+1),small:'day',eyebrow:`Training Day ${i+1}`,name,text}))
