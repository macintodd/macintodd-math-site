// ACT Pro Lab (teacher plan, December 29, 2026): one engine (act-review/RoundLab.tsx), six modules that follow ACT's own
// reporting categories. Question counts are ACT's published ranges for the 45-question test: 50 minutes, 4 choices,
// 41 scored questions + unscored field-test questions (act.org "Preparing for the ACT" and the reporting category table).
import {esRows} from './generated-spanish.ts'
export type ProModule={n:number;name:string;skills:string;share:string;items:string;href?:string}
export const proModules:ProModule[]=[
 {n:1,name:'Number & Quantity',skills:'Rational exponents, complex numbers, matrices, scientific notation, vectors',share:'10–12%',items:'4–5',href:'/apps/beta/act-pro-number'},
 {n:2,name:'Algebra',skills:'Equations, inequalities, systems, quadratics, word problems',share:'17–20%',items:'7–8',href:'/apps/beta/act-pro-algebra'},
 {n:3,name:'Functions',skills:'Notation, domain and range, moving graphs, logarithms, sequences',share:'17–20%',items:'7–8',href:'/apps/beta/act-pro-functions'},
 {n:4,name:'Geometry',skills:'Triangles, trig ratios, circles, volume, coordinate plane',share:'17–20%',items:'7–8',href:'/apps/beta/act-pro-geometry'},
 {n:5,name:'Statistics & Probability',skills:'Mean and median, two-way tables, counting, probability',share:'12–15%',items:'5–6',href:'/apps/beta/act-pro-stats'},
 {n:6,name:'Mixed Review',skills:'All categories plus Integrating Essential Skills, on the clock',share:'100%',items:'45',href:'/apps/beta/act-pro-mixed'},
]
export const actProTitle='ACT Pro Lab'
export const actProInfo=[
 {label:'Skills',value:'Six modules that follow the ACT math test: Number & Quantity, Algebra, Functions, Geometry, Statistics & Probability, then a timed Mixed Review.'},
 {label:'Scoring',value:'Each module has its own gold stars.'},
 {label:'Special Features',value:'Modules 1 to 5 are three-in-a-row practice. Mixed Review is a timed test with the results at the end.'},
] as const
esRows(`Rational exponents, complex numbers, matrices, scientific notation, vectors	Exponentes racionales, números complejos, matrices, notación científica, vectores`)
