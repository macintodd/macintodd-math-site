/** ACT Training Day 5 lesson ("The Playbook: Add or Multiply?"), Lesson 8 topic: linear, exponential and quadratic models.
 *  Anchor story: a dunk highlight video. Video A gains 500 views a day (add: linear); Video B doubles every day (multiply:
 *  exponential) and passes A on day 7. Percent change is a multiplier (×1.10, ×0.80). The shot itself is the quadratic:
 *  heights go up then down, and the differences change by the same amount. Original problems only. Every sentence is
 *  registered with its Spanish version. */
import {bilingual as b} from './act-training-spanish.ts'
import {makeDrill,num,rng,shuffle,same,type Pair,type SegPair} from './act-playbook.ts'

export const day5Steps=[
 {n:1,title:b('Linear: ADD the same amount each step.','Lineal: SUMA la misma cantidad en cada paso.'),aka:b('AKA: increases by, decreases by, per day, each month, constant rate. Model: y = start + (change)x.','También: aumenta en, disminuye en, por día, cada mes, razón constante. Modelo: y = inicio + (cambio)x.')},
 {n:2,title:b('Exponential: MULTIPLY by the same number each step.','Exponencial: MULTIPLICA por el mismo número en cada paso.'),aka:b('AKA: doubles, triples, halves, grows by r%, loses r%. Model: y = start · (factor)ˣ. Grow r%: factor 1 + r. Lose r%: factor 1 − r.','También: se duplica, se triplica, se reduce a la mitad, crece un r%, pierde un r%. Modelo: y = inicio · (factor)ˣ. Crecer r%: factor 1 + r. Perder r%: factor 1 − r.')},
 {n:3,title:b('Quadratic: up and down, like a shot.','Cuadrático: sube y baja, como un tiro.'),aka:b('AKA: parabola, x², maximum, minimum, vertex, height of a thrown ball. The differences change by the same amount each step.','También: parábola, x², máximo, mínimo, vértice, altura de una pelota lanzada. Las diferencias cambian en la misma cantidad en cada paso.')},
 {n:4,title:b('Read the model: start, change, answer.','Lee el modelo: inicio, cambio, respuesta.'),aka:b('AKA: what does the number mean, initial value, growth factor, rate, after t years. Plug in only after you know what each number means.','También: qué significa el número, valor inicial, factor de crecimiento, razón, después de t años. Sustituye solo cuando sepas qué significa cada número.')}
]
export const day5Copy={
 title:b('The Playbook: Add or Multiply?','El libro de jugadas: ¿sumar o multiplicar?'),
 defense:b('The Problem is the defense. It hides a multiply inside words like “doubles” and hopes you add.','El problema es la defensa. Esconde una multiplicación en palabras como “se duplica” y espera que sumes.'),
 scoutQ:b('How many views will the clip have after 6 days?','¿Cuántas vistas tendrá el video después de 6 días?'),
 wants:b('A number of VIEWS on day 6. Doubling means multiply by 2 every day.','Un número de VISTAS el día 6. Duplicar significa multiplicar por 2 cada día.'),
 trap:b('Adding 2 each day (50 + 12 = 62), or multiplying by 12 once (600). Doubling stacks up: ×2 six times.','Sumar 2 cada día (50 + 12 = 62), o multiplicar por 12 una vez (600). Duplicar se acumula: ×2 seis veces.'),
 spotTitle:b('Add or multiply: 3 in a row','Sumar o multiplicar: 3 seguidas'),
 spotHelp:b('Name the model, find the change and pick the equation. Three in a row earns your first basketball round.','Nombra el modelo, encuentra el cambio y elige la ecuación. Tres seguidas te ganan la primera ronda de básquetbol.')
}
export const scoutSegs:SegPair[]=[['Your dunk highlight clip has ','Tu video de la clavada tiene '],['50 views','50 vistas','start'],[' tonight. Its views ',' esta noche. Sus vistas '],['double every day','se duplican cada día','rate'],['. ','. ']]
export const scoutSetup=scoutSegs.map(([en,es,tag])=>({t:b(en,es),tag}))

// ---------- contexts ----------
const SUP:Record<string,string>={d:'ᵈ',h:'ʰ',t:'ᵗ',w:'ʷ'}
type Ctx={key:string;kind:'lin'|'exp';v:string;step:Pair;steps:Pair;as:number[];bs:number[];money?:boolean
 intro:(a:number,bb:number)=>SegPair[]}
const pct=(bb:number)=>Math.round(Math.abs(bb-1)*100)
export const ctxs:Ctx[]=[
 {key:'views',kind:'exp',v:'d',step:['day','día'],steps:['days','días'],as:[20,25,30,40,50],bs:[2],
  intro:(a)=>[['A highlight clip has ','Un video de jugadas tiene '],[`${a} views`,`${a} vistas`,'start'],['. Its views ','. Sus vistas '],['double every day','se duplican cada día','rate'],['. ','. ']]},
 {key:'cells',kind:'exp',v:'h',step:['hour','hora'],steps:['hours','horas'],as:[10,20,40,100],bs:[3],
  intro:(a)=>[['A lab dish starts with ','Un plato de laboratorio empieza con '],[`${a} bacteria`,`${a} bacterias`,'start'],['. The number ','. El número '],['triples every hour','se triplica cada hora','rate'],['. ','. ']]},
 {key:'savings',kind:'exp',v:'t',step:['year','año'],steps:['years','años'],as:[500,1000,2000],bs:[1.05,1.1,1.2],money:true,
  intro:(a,bb)=>[['A savings account starts with ','Una cuenta de ahorros empieza con '],[`$${num(a)}`,`$${num(a)}`,'start'],[' and ',' y '],[`grows ${pct(bb)}% each year`,`crece un ${pct(bb)}% cada año`,'rate'],['. ','. ']]},
 {key:'car',kind:'exp',v:'t',step:['year','año'],steps:['years','años'],as:[10000,20000,30000],bs:[0.9,0.8,0.75],money:true,
  intro:(a,bb)=>[['A used car is worth ','Un carro usado vale '],[`$${num(a)}`,`$${num(a)}`,'start'],['. It ','. '],[`loses ${pct(bb)}% of its value each year`,`Pierde un ${pct(bb)}% de su valor cada año`,'rate'],['. ','. ']]},
 {key:'gain',kind:'lin',v:'d',step:['day','día'],steps:['days','días'],as:[200,300,500,800],bs:[40,50,75,150],
  intro:(a,bb)=>[['A highlight clip has ','Un video de jugadas tiene '],[`${a} views`,`${a} vistas`,'start'],['. It ','. '],[`gains ${bb} views every day`,`Gana ${bb} vistas cada día`,'rate'],['. ','. ']]},
 {key:'jar',kind:'lin',v:'w',step:['week','semana'],steps:['weeks','semanas'],as:[30,45,60,80],bs:[12,15,20,25],money:true,
  intro:(a,bb)=>[['A team fund has ','El fondo del equipo tiene '],[`$${a}`,`$${a}`,'start'],[' and the team ',' y el equipo '],[`adds $${bb} every week`,`agrega $${bb} cada semana`,'rate'],['. ','. ']]}
]
export type Model={c:Ctx;a:number;bb:number}
export function makeModel(seed:number,key?:string):Model{const r=rng(seed),c=key?ctxs.find(k=>k.key===key)!:ctxs[r(ctxs.length)];return {c,a:c.as[r(c.as.length)],bb:c.bs[r(c.bs.length)]}}
const sup=(v:string)=>SUP[v]
const fmt=(c:Ctx,x:number)=>{const r=Math.round(x*100)/100;return (c.money?'$':'')+(Number.isInteger(r)?num(r):r.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}))}
export const expr=(M:Model)=>M.c.kind==='exp'?`${num(M.a)}(${M.bb})${sup(M.c.v)}`:`${num(M.a)} + ${M.bb}${M.c.v}`
export const valueAt=(M:Model,n:number)=>M.c.kind==='exp'?M.a*M.bb**n:M.a+M.bb*n
const typeNames:Pair[]=[['Linear: add the same amount','Lineal: suma la misma cantidad'],['Exponential: multiply by the same number','Exponencial: multiplica por el mismo número'],['Quadratic: the differences change by the same amount','Cuadrático: las diferencias cambian en la misma cantidad'],['None of these','Ninguno de estos']]

export type D5Kind='story'|'table'|'start'|'change'|'expr'|'value'|'factor'
export function modelDrill(kind:D5Kind,M:Model,seed:number,n=3){
 const {c,a,bb}=M,id=`d5-${kind}-${c.key}-${seed}`,intro=c.intro(a,bb),exp=c.kind==='exp',v=c.v
 if(kind==='story')return makeDrill({id,seed,segs:intro,tag:'rate',ask:['Which kind of model fits this story?','¿Qué tipo de modelo describe esta historia?'],answer:typeNames[exp?1:0],wrong:[typeNames[exp?0:1],typeNames[2],typeNames[3]],
  why:exp?[`The amount is MULTIPLIED by ${bb} every ${c.step[0]}: exponential.`,`La cantidad se MULTIPLICA por ${bb} cada ${c.step[1]}: exponencial.`]:[`The same amount, ${bb}, is ADDED every ${c.step[0]}: linear.`,`Se SUMA la misma cantidad, ${bb}, cada ${c.step[1]}: lineal.`]})
 if(kind==='table'){const r=rng(seed),which=r(3),p=2+r(3),q=1+r(6),k0=2+r(4),d0=3+r(5)
  const ys=[0,1,2,3].map(x=>which===0?k0+d0*x:which===1?k0*(2+r(1))**x:q+p*x*x)
  return makeDrill({id,seed,segs:[['x: 0, 1, 2, 3  →  y: ','x: 0, 1, 2, 3  →  y: '],[ys.join(', '),ys.join(', '),'value'],['. ','. ']],tag:'value',ask:['Which kind of model fits the table?','¿Qué tipo de modelo describe la tabla?'],answer:typeNames[which],wrong:typeNames.filter((_,i)=>i!==which),
   why:which===0?[`y goes up by ${d0} every time: same amount added, linear.`,`y sube ${d0} cada vez: se suma la misma cantidad, lineal.`]:which===1?[`y is multiplied by 2 every time: exponential.`,`y se multiplica por 2 cada vez: exponencial.`]:[`Differences ${p}, ${3*p}, ${5*p} grow by ${2*p} each time: quadratic.`,`Las diferencias ${p}, ${3*p}, ${5*p} crecen ${2*p} cada vez: cuadrático.`]})}
 if(kind==='start')return makeDrill({id,seed,segs:intro,tag:'start',ask:[`What is the value at ${v} = 0?`,`¿Cuál es el valor en ${v} = 0?`],answer:same(fmt(c,a)),wrong:[same(fmt(c,exp?a*bb:a+bb)),same(fmt(c,bb)),same(fmt(c,0)),same(fmt(c,exp?a*bb*bb:a+2*bb))],
  why:[`The start is the value before any ${c.steps[0]} pass: ${fmt(c,a)}.`,`El inicio es el valor antes de que pase cualquier ${c.step[1]}: ${fmt(c,a)}.`]})
 if(kind==='change'||kind==='factor'){const ans=exp?`× ${bb}`:`+ ${c.money?'$':''}${bb}`
  return makeDrill({id,seed,segs:intro,tag:'rate',ask:[`What happens to the amount each ${c.step[0]}?`,`¿Qué le pasa a la cantidad cada ${c.step[1]}?`],answer:same(ans),
   wrong:exp?[same(`+ ${bb}`),same(`× ${pct(bb)||bb+1}`),same(`× ${bb<1?Math.round((1+pct(bb)/100)*100)/100:bb*2}`),same(`− ${bb}`)]:[same(`× ${bb}`),same(`+ ${c.money?'$':''}${a}`),same(`+ ${c.money?'$':''}${bb*2}`),same(`× 2`)],
   why:exp?(bb<1?[`Losing ${pct(bb)}% leaves ${100-pct(bb)}%, so multiply by ${bb}.`,`Perder un ${pct(bb)}% deja el ${100-pct(bb)}%, así que multiplica por ${bb}.`]:bb<2?[`Growing ${pct(bb)}% means 100% + ${pct(bb)}%, so multiply by ${bb}.`,`Crecer un ${pct(bb)}% es 100% + ${pct(bb)}%, así que multiplica por ${bb}.`]:[`It multiplies by ${bb} every ${c.step[0]}.`,`Se multiplica por ${bb} cada ${c.step[1]}.`]):[`The same ${c.money?'$':''}${bb} is added every ${c.step[0]}.`,`Se suman los mismos ${c.money?'$':''}${bb} cada ${c.step[1]}.`]})}
 if(kind==='expr'){const A=num(a),s=sup(v)
  return makeDrill({id,seed,segs:intro,tag:'rate',ask:[`Which expression gives the amount after ${v} ${c.steps[0]}?`,`¿Qué expresión da la cantidad después de ${v} ${c.steps[1]}?`],answer:same(expr(M)),
   wrong:exp?[same(`${A} + ${bb}${v}`),same(`${A}(${bb}${v})`),same(`${bb}(${A})${s}`),same(`${A}(${bb<1?Math.round((1+pct(bb)/100)*100)/100:bb+1})${s}`)]:[same(`${A}(${bb})${s}`),same(`${bb} + ${A}${v}`),same(`${A}${v} + ${bb}`),same(`${A + bb}${v}`)],
   why:exp?[`Start × factor for each ${c.step[0]}: ${expr(M)}.`,`Inicio × factor por cada ${c.step[1]}: ${expr(M)}.`]:[`Start + change for each ${c.step[0]}: ${expr(M)}.`,`Inicio + cambio por cada ${c.step[1]}: ${expr(M)}.`]})}
 const val=valueAt(M,n)
 return makeDrill({id,seed,segs:intro,tag:'rate',ask:[`What is the amount after ${n} ${n===1?c.step[0]:c.steps[0]}?`,`¿Cuál es la cantidad después de ${n} ${n===1?c.step[1]:c.steps[1]}?`],answer:same(fmt(c,val)),
  wrong:exp?[same(fmt(c,a+bb*n)),same(fmt(c,a*bb*n)),same(fmt(c,valueAt(M,n-1))),same(fmt(c,valueAt(M,n+1)))]:[same(fmt(c,a*bb**Math.min(n,3))),same(fmt(c,(a+bb)*n)),same(fmt(c,a+bb*(n-1))),same(fmt(c,a+bb*(n+1)))],
  why:exp?[`${expr(M).replace(sup(v),`^${n}`)} = ${fmt(c,val)}.`,`${expr(M).replace(sup(v),`^${n}`)} = ${fmt(c,val)}.`]:[`${num(a)} + ${bb} × ${n} = ${fmt(c,val)}.`,`${num(a)} + ${bb} × ${n} = ${fmt(c,val)}.`]})
}
const nFor=(M:Model,seed:number)=>M.c.kind==='lin'?4+seed%5:M.c.money?2:3+seed%2
export const spotKinds:D5Kind[]=['story','table','expr']
export function spotDrill(n:number,seed:number){const M=makeModel(seed+n*13);return modelDrill(spotKinds[n%3],M,seed)}
export const beatKinds:D5Kind[]=['story','start','change','expr','value']
export function beatDrill(game:number,part:number,seed:number){
 const M:Model=game===0?{c:ctxs[0],a:50,bb:2}:makeModel(seed*3+7,['cells','car','savings'][seed%3])
 return modelDrill(beatKinds[part],M,seed+part,game===0?6:nFor(M,seed))
}
export function day5SkillSet(seed:number){const r=rng(seed);const kinds=shuffle(r,['story','story','table','table','start','change','change','expr','expr','value'] as D5Kind[]);return kinds.map((k,i)=>{const sd=seed*31+i*977+1,M=makeModel(sd);return modelDrill(k,M,sd,nFor(M,sd))})}
export const day5CodeWidget=105
export {num}

for(const [en,es] of [['views','vistas'],['Video A','Video A'],['Video B','Video B'],['+500 a day','+500 por día'],['×2 a day','×2 por día'],['day','día'],['passes','pasa a'],['grow 10%','crece 10%'],['lose 20%','pierde 20%'],['year','año'],['savings','ahorros'],['car value','valor del carro'],
 ['height (ft)','altura (pies)'],['time','tiempo'],['differences','diferencias'],['second differences','segundas diferencias'],['same change every step: quadratic','el mismo cambio en cada paso: cuadrático'],['peak','punto más alto'],['start','inicio'],['factor','factor'],['days','días'],['DAY','DÍA'],['every day','cada día'],
 ['From a table','De una tabla'],['From a story','De una historia'],['From an equation','De una ecuación'],['multiply by 2: exponential','multiplica por 2: exponencial'],['multiply by 0.85: exponential','multiplica por 0.85: exponencial'],['x is squared: quadratic','x está al cuadrado: cuadrático'],['loses 15% per year','pierde 15% por año'],['add','sumar'],['multiply','multiplicar'],['passes A on day 7','pasa a A el día 7'],['views on day 6','vistas el día 6']] as Pair[])b(en,es)
