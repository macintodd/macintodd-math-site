import {skillGoals,skillTitles,type RigidSkill} from './rigid-skills.ts'
import {practiceApps} from '@/content/practice-apps'
export const reportColors={activity:'#174d8c',student:'#653d91',score:'#087366',text:'#111111',muted:'#425466',paper:'#ffffff'}
const skills:Record<string,string>={
 'beta/preact-11-15':'Use the diagonals of a parallelogram, read where a graph increases, count overlapping groups, spot irrational numbers and find the probability of a second pick.',
 'beta/preact-16-20':'Simplify rational expressions, add square roots, solve radical equations, find powers of i and write a system of inequalities.',
 'beta/preact-21-25':'Find a total time from two rates, place the vertex of an equilateral triangle, update a mean, recognize the graph of a function and set up right-triangle trigonometry.',
 'beta/preact-26-30':'Find angles with isosceles triangles and bisectors, raise a product to a fraction power, translate a parent graph, find the area of a border and use common multiples.',
 'beta/preact-31-36':'Use congruent polygons, find the sum of the solutions of an equation, relate a sphere to the cube around it, interpret an exponential model, compose functions and divide polynomials.',
 'beta/preact-six-ten':'Find midpoints and endpoints, locate quadrants, find angles formed by diameters, match linear inequalities to their graphs and recognize correlation in scatterplots.',
 'beta/preact-five':'Interpret graphs, find simple probabilities, solve linear inequalities, evaluate exponential expressions and identify domains and ranges from plotted points.',
 'beta/transformation-intercept':'Write translations of quadratic and absolute-value functions to place their vertex at a specified point.',
 'beta/transformation-studio':'Write transformed functions in terms of f and explicitly, including transformations of an already transformed function.',
 'beta/transformations-test-review':'Identify, graph and write function transformations using h, k and a.',
 'beta/guided-desmos-transformations':'Graph, describe and write translations, vertical scaling and reflections over the x-axis.',
 'warm-ups/transformations':'Describe translations from graphs and equations, and evaluate a transformed function.',
 'beta/systems-desmos':'Solve and interpret a system by finding the point that makes both equations true.',
 'precalculus-composition-1-8b':'Evaluate, compose and decompose functions, interpret compositions, and determine domains in interval notation.',
 'function-match':'Match constant, linear, absolute value, quadratic, and cubic equations to their graphs, including horizontal and vertical shifts.',
 'ap-precalculus-test-review':'Analyze rational-function graphs, limits, signs, zeros, holes, asymptotes, and equivalent forms.',
 'beta/a2-tower-climb':'Review semester 1 Algebra 2 by topic: equations, inequalities, absolute value, lines, functions, transformations and parabolas.',
 'beta/ap-precalc-tower-climb':'Review AP Precalculus 1.1–1.12 by topic: rates of change, polynomial and rational functions, and transformations.',
 'beta/ap-precalc-eoc-review':'Review every AP Precalculus semester 1 final concept: polynomial and rational functions, zeros, asymptotes, end behavior, transformations and rates of change.',
 'beta/precalc-final-review':'Review every precalculus semester 1 final concept: lines, piecewise functions, domain, rate of change, parent functions, transformations, compositions and inverses.',
 'beta/s1-extra-practice':'Show you can do the fundamentals of every semester 1 topic: equations, inequalities, absolute value, functions, lines, transformations and parabolas.',
 'beta/eoc-algebra-2-review':'Review every semester 1 final concept: equations, inequalities, absolute value, formulas, lines, functions, transformations and parabolas.',
 'beta/rational-test-review':'Analyze rational functions (Topics 1.7–1.11): asymptotes, holes, zeros, limits from graphs and algebra, rate of change and sign-chart inequalities.',
 'beta/unit-1b-day-2-test-practice':'Write linear equations from slopes, graphs and points, and use a linear cost model.',
 'beta/a2-vertical-translations':'Describe and write vertical translations of parent functions: g(x) = f(x) + k.',
 'beta/a2-horizontal-translations':'Describe and write horizontal translations of parent functions: g(x) = f(x − h).',
 'beta/a2-reflections':'Describe and write reflections of parent functions in the x-axis: g(x) = −f(x).',
 'beta/a2-vertical-stretches':'Describe and write vertical stretches and shrinks of parent functions: g(x) = a · f(x).',
 'beta/a2-stretch-reflect':'Identify vertical stretches, shrinks and reflections over the x-axis from graphs and equations: g(x) = a · f(x).',
 'beta/a2-transformations-review':'Review the A2 Transformation Sequence: function families, parent functions and transformations from graphs, notation and equations.',
 'beta/a2-speed-review':'Review the Unit 1B test skills: parent functions and families, transformations from graphs and equations, and writing g(x) from a described transformation.',
 'beta/a2-transformation-sprint':'Read a function’s equation and describe its transformations: translations, reflections over the x-axis, and vertical stretches and shrinks.',
 'beta/a2-transformations-quiz':'Identify function families, graph and evaluate parent functions, and describe transformations from graphs, notation and equations.',
 'beta/a2-transformation-explorer':'Explain how k, h, a and b move, reflect and stretch the graph of a parent function.',
 'beta/two-rigid-graphs':'Compare linear, absolute value, quadratic, and cubic parent graphs with a transformed graph to identify two rigid transformations in order.',
 'beta/single-rigid-graphs':'Compare constant, linear, absolute value, quadratic, and cubic parent graphs with a transformed graph to identify one rigid transformation.',
 'beta/rigid-transformation-notation':'Identify the direction of a shift or the axis of a reflection from f(x) notation.',
 'beta/graph-evaluate-parent-functions':'Graph and evaluate constant, linear, absolute value, quadratic, and cubic parent functions.',
 'beta/function-family-equations':'Identify constant, linear, absolute value, quadratic, and cubic function families from equations.',
 'beta/function-family-graphs':'Recognize constant, linear, absolute value, quadratic, and cubic function families from their graphs.',
 'precalculus-quiz-review':'Evaluate step and piecewise functions, identify parent graphs, and describe, graph, and write function transformations.',
 'unit-1b-day-2-review':'Write linear equations from slopes, intercepts, graphs, and points, and use linear cost models.',
 'unit-1b-day-1-review':'Evaluate functions, calculate slope and rates of change, find intercepts, and graph and recognize linear equations.',
 'unit-1b-lesson-4-practice':'Write equations of lines from slopes, points, and graphs, including horizontal, vertical, and parallel lines.',
 'graph-parent-functions':'Plot points and recognize the graphs of linear, constant, quadratic, cubic, square-root, and absolute-value parent functions.',
 'ap-precalculus-1-7-1-11b':'Analyze rational functions and limits, use equivalent representations and the binomial theorem, and divide polynomials to find slant asymptotes.',
 'ap-rational-practice':'Analyze rational-function domains, zeros, holes, end behavior, and vertical asymptotes.',
 'parallel-drawing':'Draw a second line that stays the same perpendicular distance from the first line.',
 'beta/parallel-lines':'Write the equation of a parallel line through a given point.',
 'beta/parallel-drawing':'Draw a second line that stays the same perpendicular distance from the first line.',
 'beta/parallel-perpendicular-lesson':'Write the equation of a parallel line through a given point.',
 'slope-two-points':'Calculate the slope between two points using consistent coordinate subtraction.',
 'horizontal-vertical':'Recognize horizontal and vertical lines, their equations, and their zero or undefined slopes.',
 'transformation-scales':'Read a, b, h, and k and describe the transformations in order.',
 'parent-transformations':'Identify stretches, shrinks, reflections, and shifts in equations written with parent functions.',
 slope:'Determine slope from a line graph using signed rise and run.',
 'line-equations':'Write a slope-intercept equation from a slope and y-intercept.',
 'write-linear-equation':'Write a linear equation from a slope and intercept, a graph, or a point and slope.',
 'write-linear-equation-level-1':'Write y = mx + b from a given slope and y-intercept.',
 'write-linear-equation-level-2':'Determine slope and y-intercept from a graph and write y = mx + b.',
 'write-linear-equation-level-3':'Use a point and slope to write a slope-intercept equation.',
 'write-linear-equation-level-4':'Find slope from two points and write their line’s equation.',
 'write-linear-equation-level-5':'Choose a method and write a slope-intercept equation from a graph, slope and intercept, point and slope, or two points.',
 'beta/write-linear-parallel-perpendicular':'Write the equation of a line through a point parallel or perpendicular to a given line.',
 'parallel-perpendicular':'Write the equation of a line through a point parallel or perpendicular to a given line.',
 'intro-point-slope':'Substitute a point and slope, distribute, then isolate y.',
 'point-slope':'Use a point and slope to write the equation of a line.',
 'graph-linear':'Graph a line using its slope and y-intercept.',
 'graph-standard':'Find x- and y-intercepts and graph a standard-form equation.',
 'graph-standard-slope':'Convert standard form to slope-intercept form and graph.',
 'graph-mixed':'Choose a method and graph linear equations in different forms.',
 'function-evaluation':'Substitute an input and evaluate a function using order of operations.',
 'function-families':'Identify a parent-function family from its graph.',
 multiplication:'Multiply selected factors accurately and build fact fluency.',
 'transformation-notation':'Identify shifts and reflections from function notation.',
 transformations:'Connect function parameters to changes in inputs, outputs, and graphs.',
 'mathboard/session-1':'Connect a starting amount and rate of change to an equation and graph.'
}
export function reportInfo(slug:string){const n=Number(slug.match(/^rigid-transformations\/skill-([1-6])$/)?.[1]) as RigidSkill;if(n)return {title:`Rigid Transformations · Skill ${n}: ${skillTitles[n]}`,skill:skillGoals[n]};return {title:practiceApps.find(a=>a.slug===(slug==='beta/parallel-perpendicular-lesson'?'beta/parallel-lines':slug==='beta/parallel-drawing'?'parallel-drawing':slug))?.title??'Math practice',skill:skills[slug]??'Apply and explain the practiced mathematical skill.'}}
/** Local canvas only: no student details are uploaded. */
export function createReportImage(slug:string,name:string,details:string[],translate:(text:string)=>string=text=>text){
 const {title,skill}=reportInfo(slug),canvas=document.createElement('canvas');canvas.width=1400
 const rows=[{text:translate(title).toUpperCase(),color:reportColors.activity,size:34,bold:true},{text:`${translate('Skill practiced:')} ${translate(skill)}`,color:reportColors.activity,size:27,bold:false},{text:name,color:reportColors.student,size:44,bold:true},...details.map(text=>({text:translate(text),color:/^(FINAL SCORE|Final score|Score|Level 2 score|Mastery score|Final mastery score|TOTAL:|\d+ points\s*\/\s*\d+ possible)/i.test(text)?reportColors.score:reportColors.text,size:/^(FINAL SCORE|Final score|Score|Level 2 score|Mastery score|Final mastery score|TOTAL:|\d+ points\s*\/\s*\d+ possible)/i.test(text)?42:27,bold:/^(FINAL SCORE|Final score|Score|Level 2 score|Mastery score|Final mastery score|TOTAL:|\d+ points\s*\/\s*\d+ possible)/i.test(text)}))]
 const lines=rows.flatMap(row=>(row.text.match(/.{1,78}(?:\s|$)|\S+/g)??['']).map(text=>({...row,text})))
 canvas.height=80+lines.reduce((sum,row)=>sum+row.size*1.6+10,0)
 const ctx=canvas.getContext('2d');if(!ctx)return ''
 ctx.fillStyle=reportColors.paper;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle=reportColors.activity;ctx.fillRect(0,0,canvas.width,12)
 let y=65;for(const row of lines){ctx.fillStyle=row.color;ctx.font=`${row.bold?'bold ':''}${row.size}px Arial`;ctx.fillText(row.text,60,y,1280);y+=row.size*1.6+10}
 return canvas.toDataURL('image/png')
}
