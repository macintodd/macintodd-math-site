// ACT Pro Lab · Module 4: Geometry (teacher plan, December 29, 2026). Original questions, five skills that follow ACT's
// Geometry category: congruence and similarity, missing values in triangles and circles, trigonometric ratios, area,
// surface area and volume, and equations of conic sections. Same rules as Modules 1 to 3.
import {es,esRows} from './generated-spanish.ts'
import {finishTraps,distinct,ratio,p,plus,more,type ProQuestion,type Trap} from './act-pro-kit.ts'
import {gcd,isSquare,makeRandom,radical as simplify} from './preact-rounds.ts'
import {arc,beside,corner,fit,fromAngles,fromSides,line,onCircle,oval,square,text,triangle,type GeoFigure,type GeoItem,type Pt} from './act-pro-draw.ts'

type GQ=ProQuestion<GeoFigure>
export const proGeometryTitle='ACT Pro Lab · Geometry'
export const proGeometryEyebrow='ACT PRO · MODULE 4 OF 6'
export const proGeometrySkill='Find missing angles and sides, use trig ratios, and work with circles, area, volume and the coordinate plane.'
export const proGeometrySkills=['Triangles and similarity','Right triangles and trig','Circles','Area and volume','Coordinate geometry']
export const proGeometryChampion='Module 4 champion! All five gold stars.'
export const proGeometryInfo=[
 {label:'Skills',value:'ACT Geometry: triangle angles, similar triangles, sine, cosine and tangent, special right triangles, arcs and sectors, area, volume, distance, and equations of circles and ellipses.'},
 {label:'Scoring',value:'Gold stars out of 5. Three blue stars in a row on a skill become its gold star. A miss resets only that skill’s run. With a hint, a correct answer keeps the run but adds no star.'},
 {label:'Special Features',value:'Two hints, the formula to know, what went wrong on each wrong choice, scratch paper, real Desmos, Hoop Shot time and seven-day local resume.'},
] as const

const F={
 exterior:{name:es('Exterior angle of a triangle','Ángulo exterior de un triángulo'),tex:'\\text{exterior}=A+B'},
 isosceles:{name:es('Isosceles triangle','Triángulo isósceles'),tex:'AB=AC\\ \\Rightarrow\\ \\angle B=\\angle C'},
 similar:{name:es('Similar triangles','Triángulos semejantes'),tex:'\\frac{DE}{AB}=\\frac{EF}{BC}=\\frac{DF}{AC}'},
 areaRatio:{name:es('Areas of similar figures','Áreas de figuras semejantes'),tex:'\\text{sides}\\times k\\ \\Rightarrow\\ \\text{area}\\times k^2'},
 soh:{name:es('SOH-CAH-TOA','SOH-CAH-TOA (seno, coseno, tangente)'),tex:'\\sin=\\frac{\\text{opp}}{\\text{hyp}}\\quad\\cos=\\frac{\\text{adj}}{\\text{hyp}}\\quad\\tan=\\frac{\\text{opp}}{\\text{adj}}'},
 thirty:{name:es('30-60-90 triangle','Triángulo 30-60-90'),tex:'s,\\quad s\\sqrt{3},\\quad 2s'},
 fortyFive:{name:es('45-45-90 triangle','Triángulo 45-45-90'),tex:'s,\\quad s,\\quad s\\sqrt{2}'},
 pythagoras:{name:es('Pythagorean theorem','Teorema de Pitágoras'),tex:'a^2+b^2=c^2'},
 arc:{name:es('Arc length','Longitud de arco'),tex:'\\frac{\\theta}{360}\\cdot 2\\pi r'},
 sector:{name:es('Area of a sector','Área de un sector'),tex:'\\frac{\\theta}{360}\\cdot \\pi r^2'},
 inscribed:{name:es('Inscribed angle','Ángulo inscrito'),tex:'\\text{inscribed}=\\frac{1}{2}\\,\\text{central}'},
 chord:{name:es('Radius, chord and distance','Radio, cuerda y distancia'),tex:'d^2+\\left(\\tfrac{\\text{chord}}{2}\\right)^2=r^2'},
 pieces:{name:es('Area of a rectangle','Área de un rectángulo'),tex:'A=\\text{length}\\cdot\\text{width}'},
 cylinder:{name:es('Volume of a cylinder','Volumen de un cilindro'),tex:'V=\\pi r^2h'},
 cone:{name:es('Volume of a cone','Volumen de un cono'),tex:'V=\\frac{1}{3}\\pi r^2h'},
 surface:{name:es('Surface area of a box','Área de superficie de una caja'),tex:'S=2lw+2lh+2wh'},
 distance:{name:es('Distance between two points','Distancia entre dos puntos'),tex:'\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}'},
 circle:{name:es('Equation of a circle','Ecuación de un círculo'),tex:'(x-h)^2+(y-k)^2=r^2'},
 ellipse:{name:es('Equation of an ellipse','Ecuación de una elipse'),tex:'\\frac{(x-h)^2}{a^2}+\\frac{(y-k)^2}{b^2}=1'},
}
const radical=(n:number)=>simplify(n).tex
const deg=(n:number)=>`${n}^\\circ`,pi=(n:number)=>`${n===1?'':n}\\pi`,pt=(x:number,y:number)=>`(${x},\\ ${y})`,D=(n:number)=>`${n}°`
const triples=[[3,4,5],[5,12,13],[8,15,17],[7,24,25]] as const
const angles=[30,45,60,72,90,120,135,150,240,270] as const
type Pair=readonly [en:string,sp:string]
const cans:readonly Pair[]=[['A water tank','Un tanque de agua'],['A grain bin','Un silo de grano'],['A storage tank','Un tanque de almacenamiento']]
const cones:readonly Pair[]=[['A plastic model','Un modelo de plástico'],['A pile of sand','Un montón de arena'],['A party hat','Un gorro de fiesta']]
/** Circle on a grid from -8 to 8. */
function gridCircle(h:number,k:number,r:number):GeoFigure{
 const u=17,X=(x:number)=>160+x*u,Y=(y:number)=>160-y*u,items:GeoItem[]=[],all=Array.from({length:17},(_,i)=>i-8)
 for(const n of all)items.push(line([[X(n),Y(-8)],[X(n),Y(8)]],{thin:true}),line([[X(-8),Y(n)],[X(8),Y(n)]],{thin:true}))
 items.push(line([[X(-8),Y(0)],[X(8),Y(0)]]),line([[X(0),Y(-8)],[X(0),Y(8)]]),oval([X(h),Y(k)],r*u,r*u,{strong:true}),{t:'dot',at:[X(h),Y(k)]})
 for(const n of [-8,-6,-4,-2,2,4,6,8]){const s=n<0?`−${-n}`:String(n);items.push(text([X(n),Y(0)+11],s),text([X(0)-12,Y(n)],s))}
 return {w:320,h:320,alt:'A circle on a grid from negative 8 to 8',items}
}

export function proGeometryQuestion(topic:number,version:number,seed:number):GQ{
 const {next,pick,between,mode}=makeRandom(topic,version,seed,53)
 const q:GQ={id:`pro4-${topic}-${version}-${seed}`,prompt:'',givens:[],choices:[],answer:0,solution:[],variant:'',data:{}}
 const rotate=next(4),nonzero=(m:number)=>between(1,m)*(next(2)?1:-1),m=mode(4),box=[30,26,240,168] as const

 if(topic===0){
  if(m===0)for(;;){
   const a=between(32,80),b=between(32,80),c=180-a-b,v=a+b
   const traps:Trap[]=[
    [deg(c),es(`This is the angle **inside** the triangle at $C$. The question asks for the angle outside, $\\angle ACD$.`,`Este es el ángulo **de adentro** del triángulo en $C$. La pregunta pide el ángulo de afuera, $\\angle ACD$.`)],
    [deg(180-a),es(`This uses only $\\angle A$. You need $\\angle B$ too: $${b}$ degrees.`,`Esto usa solo $\\angle A$. También necesitas $\\angle B$: $${b}$ grados.`)],
    [deg(180-b),es(`This uses only $\\angle B$. You need $\\angle A$ too: $${a}$ degrees.`,`Esto usa solo $\\angle B$. También necesitas $\\angle A$: $${a}$ grados.`)]]
   if(c<28||a===b||!distinct(deg(v),traps))continue
   q.variant='exterior-angle';q.data={a,b};q.formula=F.exterior
   const [B,C,A]=fit(fromAngles(b,c),[30,26,190,160]),d:Pt=[C[0]+72,C[1]]
   q.figure={w:320,h:220,alt:'A triangle with one side extended past a corner',items:[...triangle([A,B,C],{angles:[D(a),D(b)],names:['A','B','']}),line([C,d]),...corner(C,A,d,'?'),text([C[0],C[1]+17],'C',true),text([d[0]+4,d[1]+17],'D',true)]}
   q.prompt=es(`In triangle $ABC$, $\\angle A=${deg(a)}$ and $\\angle B=${deg(b)}$. Side $BC$ continues to point $D$. What is $\\angle ACD$?`,`En el triángulo $ABC$, $\\angle A=${deg(a)}$ y $\\angle B=${deg(b)}$. El lado $BC$ continúa hasta el punto $D$. ¿Cuánto mide $\\angle ACD$?`)
   q.hints=[es('First find the angle inside the triangle at $C$. The three angles add to $180^\\circ$.','Primero halla el ángulo dentro del triángulo en $C$. Los tres ángulos suman $180^\\circ$.'),es(`The inside angle at $C$ **measures** $${deg(c)}$. Together with $\\angle ACD$ it makes a **straight line**.`,`El ángulo interior en $C$ **mide** $${deg(c)}$. Junto con $\\angle ACD$ forma una **línea recta**.`)]
   q.solution=[es(`The **angles of a triangle** add to 180. Inside at $C$: $180-${a}-${b}=${c}$`,`Los **ángulos de un triángulo** suman 180. Adentro en $C$: $180-${a}-${b}=${c}$`),es(`**Straight line** = 180 degrees: $180-${c}=${v}$`,`**Línea recta** = 180 grados: $180-${c}=${v}$`),es(`Shortcut: the **exterior angle** equals the two far angles added: $${a}+${b}=${v}$`,`Atajo: el **ángulo exterior** es igual a la suma de los dos ángulos lejanos: $${a}+${b}=${v}$`)]
   return finishTraps(q,deg(v),traps,rotate)
  }
  if(m===1)for(;;){
   const a=2*between(12,50),v=(180-a)/2
   const traps:Trap[]=[
    [deg(180-a),es(`This is $\\angle B$ and $\\angle C$ **together**. Split it in half.`,`Esto es $\\angle B$ y $\\angle C$ **juntos**. Divídelo a la mitad.`)],
    [deg(a),es(`$\\angle B$ is not equal to $\\angle A$. The equal angles are across from the equal sides: $\\angle B$ and $\\angle C$.`,`$\\angle B$ no es igual a $\\angle A$. Los ángulos iguales están frente a los lados iguales: $\\angle B$ y $\\angle C$.`)],
    [deg(a/2),es(`This is half of $\\angle A$. First subtract $${a}$ from 180, then take half.`,`Esto es la mitad de $\\angle A$. Primero resta $${a}$ de 180, luego saca la mitad.`)]]
   if(!distinct(deg(v),traps))continue
   q.variant='isosceles';q.data={a};q.formula=F.isosceles
   const [B,C,A]=fit(fromAngles(v,v),box),tick=(P:Pt,Q:Pt):GeoItem=>{const x=(P[0]+Q[0])/2,y=(P[1]+Q[1])/2,n=Math.hypot(Q[0]-P[0],Q[1]-P[1]),u:Pt=[-(Q[1]-P[1])/n*8,(Q[0]-P[0])/n*8];return line([[x-u[0],y-u[1]],[x+u[0],y+u[1]]])}
   q.figure={w:300,h:225,alt:'A triangle with two equal sides marked',items:[...triangle([A,B,C],{names:['A','B','C'],angles:[D(a),'?']}),tick(A,B),tick(A,C)]}
   q.prompt=es(`In triangle $ABC$, $AB=AC$ and $\\angle A=${deg(a)}$. What is $\\angle B$?`,`En el triángulo $ABC$, $AB=AC$ y $\\angle A=${deg(a)}$. ¿Cuánto mide $\\angle B$?`)
   q.hints=[es('Two equal sides make two equal angles. Which two angles are equal here?','Dos lados iguales forman dos ángulos iguales. ¿Cuáles dos ángulos son iguales aquí?'),es(`$\\angle B$ and $\\angle C$ are equal. Together they are $180-${a}=${180-a}$.`,`$\\angle B$ y $\\angle C$ son iguales. Juntos miden $180-${a}=${180-a}$.`)]
   q.solution=[es('$AB=AC$, so the triangle is **isosceles** and $\\angle B=\\angle C$','$AB=AC$, así que el triángulo es **isósceles** y $\\angle B=\\angle C$'),es(`Take $\\angle A$ away from **180 degrees**: $180-${a}=${180-a}$`,`Quita $\\angle A$ de **180 grados**: $180-${a}=${180-a}$`),es(`Split it between the two **equal angles**: $${180-a}\\div 2=${v}$`,`Repártelo entre los dos **ángulos iguales**: $${180-a}\\div 2=${v}$`)]
   return finishTraps(q,deg(v),traps,rotate)
  }
  if(m===2)for(;;){
   const [kn,kd]=pick([[2,1],[3,1],[3,2],[5,2],[4,3]] as const),ab=kd*between(2,12/kd|0),bc=kd*between(2,14/kd|0),ac=kd*between(2,14/kd|0),de=ab*kn/kd,ef=bc*kn/kd,df=ac*kn/kd
   if(new Set([ab,bc,ac]).size<3||ab+bc<=ac*1.3||ab+ac<=bc*1.3||bc+ac<=ab*1.3||ab<4)continue
   const traps:Trap[]=[
    [String(bc+de-ab),es(`This **adds** $${de-ab}$ to $${bc}$. Similar triangles grow by multiplying, not adding.`,`Esto **suma** $${de-ab}$ a $${bc}$. Los triángulos semejantes crecen multiplicando, no sumando.`)],
    [ratio(bc*kd,kn),es(`The fraction is upside down. Triangle $DEF$ is bigger, so $EF$ must be longer than $${bc}$.`,`La fracción está al revés. El triángulo $DEF$ es más grande, así que $EF$ debe ser más largo que $${bc}$.`)],
    [String(df),es(`This is $DF$. It matches $AC$. The question asks for $EF$, which matches $BC$.`,`Esto es $DF$. Corresponde a $AC$. La pregunta pide $EF$, que corresponde a $BC$.`)]]
   if(!distinct(String(ef),traps))continue
   q.variant='similar-side';q.data={ab,bc,ac,de};q.formula=F.similar
   const base=fromSides(ab,bc,ac),big=Math.max(...base.map(x=>x[0]))-Math.min(...base.map(x=>x[0])),tall=base[2][1],k=Math.min(150/big,150/tall),small=Math.max(kd/kn,.58),place=(s:number,x:number):Pt[]=>{const left=Math.min(...base.map(z=>z[0]));return base.map(z=>[x+(z[0]-left)*k*s,190-z[1]*k*s])}
   const one=place(small,30),x2=30+big*k*small+70
   q.figure={w:Math.round(x2+big*k+34),h:222,alt:'Two similar triangles, a small one and a large one',items:[...triangle(one,{names:['A','B','C'],sides:[String(bc),String(ac),String(ab)]}),...triangle(place(1,x2),{names:['D','E','F'],sides:['?',undefined,String(de)]})]}
   q.prompt=es(`$ABC$ and $DEF$ are **similar triangles**. $AB=${ab}$, $BC=${bc}$, $AC=${ac}$ and $DE=${de}$. What is $EF$?`,`$ABC$ y $DEF$ son **triángulos semejantes**. $AB=${ab}$, $BC=${bc}$, $AC=${ac}$ y $DE=${de}$. ¿Cuánto mide $EF$?`)
   q.hints=[es('Match the letters in order. $AB$ goes with $DE$. What goes with $EF$?','Empareja las letras en orden. $AB$ va con $DE$. ¿Qué va con $EF$?'),es(`Find the multiplier: $${de}\\div ${ab}$. Then multiply $BC$ by it.`,`Halla el multiplicador: $${de}\\div ${ab}$. Luego multiplica $BC$ por él.`)]
   q.solution=[es(`**Matching sides**: $AB$ goes with $DE$, and $BC$ goes with $EF$`,`**Lados correspondientes**: $AB$ va con $DE$, y $BC$ va con $EF$`),es(`Find the **scale factor**: $\\frac{${de}}{${ab}}${kd===1?`=${kn}`:de/gcd(de,ab)===de?'':`=\\frac{${kn}}{${kd}}`}$`,`Halla el **factor de escala**: $\\frac{${de}}{${ab}}${kd===1?`=${kn}`:de/gcd(de,ab)===de?'':`=\\frac{${kn}}{${kd}}`}$`),es(`Multiply $BC$ by the scale factor: $${bc}\\cdot ${ratio(kn,kd)}=${ef}$`,`Multiplica $BC$ por el factor de escala: $${bc}\\cdot ${ratio(kn,kd)}=${ef}$`)]
   return finishTraps(q,String(ef),traps,rotate)
  }
  for(;;){
   const [s,l]=pick([[1,2],[1,3],[2,3],[2,5],[3,4],[3,5],[1,4]] as const),u=between(2,6),t=between(2,9),x=s*u,y=l*u,area=s*s*t,v=l*l*t
   const traps:Trap[]=[
    [ratio(area*l,s),es(`This multiplies the area by the side ratio **once**. Area grows in two directions, so square the ratio.`,`Esto multiplica el área por la razón de los lados **una vez**. El área crece en dos direcciones, así que eleva la razón al cuadrado.`)],
    [ratio(area*l**3,s**3),es('This uses the ratio **cubed**. Cubing is for volume. Area uses the square.','Esto usa la razón **al cubo**. El cubo es para volumen. El área usa el cuadrado.')],
    [String(area+y-x),es(`This **adds** the difference of the sides, $${y-x}$. Similar figures grow by multiplying.`,`Esto **suma** la diferencia de los lados, $${y-x}$. Las figuras semejantes crecen multiplicando.`)]]
   if(area<6||!distinct(String(v),traps))continue
   const r=ratio(l,s)
   q.variant='area-ratio';q.data={x,y,area};q.formula=F.areaRatio
   q.prompt=es(`Two triangles are **similar**. A side of the small one is $${x}$ inches. The matching side of the large one is $${y}$ inches. The small triangle has an area of $${area}$ square inches. What is the area of the large triangle, in square inches?`,`Dos triángulos son **semejantes**. Un lado del pequeño mide $${x}$ pulgadas. El lado correspondiente del grande mide $${y}$ pulgadas. El triángulo pequeño tiene un área de $${area}$ pulgadas cuadradas. ¿Cuál es el área del triángulo grande, en pulgadas cuadradas?`)
   q.hints=[es(`How many times longer is the large side? Find $${y}\\div ${x}$.`,`¿Cuántas veces más largo es el lado grande? Halla $${y}\\div ${x}$.`),es(`The sides are multiplied by $${r}$. The area is multiplied by that number **squared**.`,`Los lados se multiplican por $${r}$. El área se multiplica por ese número **al cuadrado**.`)]
   q.solution=[es(`**Scale factor** of the sides: $\\frac{${y}}{${x}}=${r}$`,`**Factor de escala** de los lados: $\\frac{${y}}{${x}}=${r}$`),es(`**Square it** for area: $\\left(${r}\\right)^2=${ratio(l*l,s*s)}$`,`**Elévalo al cuadrado** para el área: $\\left(${r}\\right)^2=${ratio(l*l,s*s)}$`),es(`Multiply the small area: $${area}\\cdot ${ratio(l*l,s*s)}=${v}$`,`Multiplica el área pequeña: $${area}\\cdot ${ratio(l*l,s*s)}=${v}$`)]
   return finishTraps(q,String(v),traps,rotate)
  }
 }

 if(topic===1){
  if(m===0)for(;;){
   const T=pick(triples),k=between(1,T[2]<14?3:1),flip=next(2)===1,opp=T[flip?1:0]*k,adj=T[flip?0:1]*k,hyp=T[2]*k,fn=pick(['sin','cos','tan'] as const)
   const val={sin:ratio(opp,hyp),cos:ratio(adj,hyp),tan:ratio(opp,adj)},name:Record<string,Pair>={sin:['sine','seno'],cos:['cosine','coseno'],tan:['tangent','tangente']}
   const why=(o:'sin'|'cos'|'tan')=>es(`This is the **${name[o][0]}** of $A$. The question asks for $\\${fn} A$.`,`Este es el **${name[o][1]}** de $A$. La pregunta pide $\\${fn} A$.`)
   const flipped={sin:ratio(hyp,opp),cos:ratio(hyp,adj),tan:ratio(adj,opp)}[fn],others=(['sin','cos','tan'] as const).filter(o=>o!==fn)
   const top={sin:opp,cos:adj,tan:opp}[fn],bottom={sin:hyp,cos:hyp,tan:adj}[fn]
   q.variant='trig-ratio';q.data={opp,adj,fn};q.formula=F.soh
   const [C,B,A]=fit([[0,0],[0,Math.max(opp,adj*.42)],[Math.max(adj,opp*.42),0]],box)
   q.figure={w:300,h:225,alt:'A right triangle with the two legs labeled',items:triangle([A,B,C],{names:['A','B','C'],sides:[String(opp),String(adj)],right:2})}
   q.prompt=es(`In the right triangle shown, $BC=${opp}$ and $AC=${adj}$. What is $\\${fn} A$?`,`En el triángulo rectángulo dado, $BC=${opp}$ y $AC=${adj}$. ¿Cuál es el valor de $\\${fn} A$?`)
   q.hints=[es(`Stand at $A$. **Opposite side**: $${opp}$. **Adjacent side**: $${adj}$.`,`Párate en $A$. **Lado opuesto**: $${opp}$. **Lado adyacente**: $${adj}$.`),fn==='tan'?es('**Tangent** is opposite over adjacent. You have both numbers.','**Tangente** es opuesto sobre adyacente. Tienes los dos números.'):es(`First find the **hypotenuse** $AB$: $\\sqrt{${opp}^2+${adj}^2}$`,`Primero halla la **hipotenusa** $AB$: $\\sqrt{${opp}^2+${adj}^2}$`)]
   q.solution=[...(fn==='tan'?[]:[es(`Find the **hypotenuse**: $\\sqrt{${opp}^2+${adj}^2}=\\sqrt{${hyp*hyp}}=${hyp}$`,`Halla la **hipotenusa**: $\\sqrt{${opp}^2+${adj}^2}=\\sqrt{${hyp*hyp}}=${hyp}$`)]),fn==='sin'?es('**Sine** is opposite over hypotenuse.','**Seno** es opuesto sobre hipotenusa.'):fn==='cos'?es('**Cosine** is adjacent over hypotenuse.','**Coseno** es adyacente sobre hipotenusa.'):es('**Tangent** is opposite over adjacent.','**Tangente** es opuesto sobre adyacente.'),k===1?es(`Put in the numbers: $\\frac{${top}}{${bottom}}$`,`Pon los números: $\\frac{${top}}{${bottom}}$`):es(`Put in the numbers and simplify: $\\frac{${top}}{${bottom}}=${val[fn]}$`,`Pon los números y simplifica: $\\frac{${top}}{${bottom}}=${val[fn]}$`)]
   return finishTraps(q,val[fn],[[val[others[0]],why(others[0])],[val[others[1]],why(others[1])],[flipped,es(`The fraction is **upside down**. Check SOH-CAH-TOA for the top number.`,`La fracción está **al revés**. Revisa en SOH-CAH-TOA qué número va arriba.`)]],rotate)
  }
  if(m===1){
   let t=between(22,68);if(Math.abs(t-45)<4)t=36
   const n=between(6,30),fn=pick(['sin','cos','tan'] as const),e=(g:string)=>`${n}\\${g} ${deg(t)}`,r=Math.PI/180
   const [C,B,A]=fit([[0,0],[0,Math.sin(t*r)],[Math.cos(t*r),0]],box)
   const has=fn==='tan'?'adj':'hyp',find=fn==='cos'?'adj':'opp',words:Record<string,Pair>={opp:['opposite','opuesto'],adj:['adjacent','adyacente'],hyp:['hypotenuse','hipotenusa']}
   q.variant='trig-side';q.data={t,n,fn};q.formula=F.soh
   q.figure={w:300,h:225,alt:'A right triangle with one angle and two sides labeled',items:triangle([A,B,C],{angles:[D(t)],sides:[find==='opp'?'x':undefined,find==='adj'?'x':has==='adj'?String(n):undefined,has==='hyp'?String(n):undefined],right:2})}
   q.prompt=es(`The right triangle shown has an angle of $${deg(t)}$ and a side of length $${n}$. Which expression gives $x$?`,`El triángulo rectángulo dado tiene un ángulo de $${deg(t)}$ y un lado de longitud $${n}$. ¿Qué expresión da $x$?`)
   q.hints=[es(`Stand at the $${deg(t)}$ angle. Which side is $x$: **opposite**, adjacent or hypotenuse?`,`Párate en el ángulo de $${deg(t)}$. ¿Qué lado es $x$: **opuesto**, adyacente o hipotenusa?`),es(`$x$ is the **${words[find][0]}** side. $${n}$ is the **${words[has][0]}** side. Which trig word uses both?`,`$x$ es el lado **${words[find][1]}**. $${n}$ es el lado **${words[has][1]}**. ¿Qué razón usa los dos?`)]
   q.solution=[es(`From the $${deg(t)}$ angle, $x$ is the **${words[find][0]}** side and $${n}$ is the **${words[has][0]}** side.`,`Desde el ángulo de $${deg(t)}$, $x$ es el lado **${words[find][1]}** y $${n}$ es el lado **${words[has][1]}**.`),es(`Set up the **trig ratio**: $\\${fn} ${deg(t)}=\\frac{x}{${n}}$`,`Escribe la **razón trigonométrica**: $\\${fn} ${deg(t)}=\\frac{x}{${n}}$`),es(`Multiply both sides by $${n}$: $x=${e(fn)}$`,`Multiplica ambos lados por $${n}$: $x=${e(fn)}$`)]
   const uses:Record<string,Pair>={sin:['Sine uses the opposite and the hypotenuse.','El seno usa el opuesto y la hipotenusa.'],cos:['Cosine uses the adjacent and the hypotenuse.','El coseno usa el adyacente y la hipotenusa.'],tan:['Tangent uses the opposite and the adjacent.','La tangente usa el opuesto y el adyacente.']}
   const wrong=(['sin','cos','tan'] as const).filter(g=>g!==fn).map(g=>[e(g),es(`${uses[g][0]} Look again at where $x$ and $${n}$ are.`,`${uses[g][1]} Mira otra vez dónde están $x$ y $${n}$.`)] as Trap)
   return finishTraps(q,e(fn),[...wrong,[`\\frac{${n}}{\\${fn} ${deg(t)}}`,es(`Right trig word, but this **divides**. $x$ is on top of the ratio, so multiply by $${n}$.`,`La razón es correcta, pero esto **divide**. $x$ está arriba en la razón, así que multiplica por $${n}$.`)]],rotate)
  }
  if(m===2){
   const s=between(3,12),kind=pick(['short','hyp','leg'] as const),rt=(n:number,k:number)=>`${n===1?'':n}\\sqrt{${k}}`
   q.data={s,kind};q.variant='special-'+kind
   if(kind==='leg'){
    const [C,B,A]=fit([[0,0],[0,1],[1,0]],box)
    q.formula=F.fortyFive;q.figure={w:300,h:225,alt:'A right triangle with one angle and two sides labeled',items:triangle([A,B,C],{angles:[D(45)],sides:[undefined,String(s),'x'],right:2})}
    q.prompt=es(`A right triangle has an angle of $45^\\circ$ and a leg of length $${s}$, as shown. What is the length of the **hypotenuse**, $x$?`,`Un triángulo rectángulo tiene un ángulo de $45^\\circ$ y un cateto de longitud $${s}$, como se muestra. ¿Cuál es la longitud de la **hipotenusa**, $x$?`)
    q.hints=[es('The other angle is $45^\\circ$ too, so both legs are the **same length**.','El otro ángulo también mide $45^\\circ$, así que los dos catetos tienen la **misma longitud**.'),es('In this triangle, the hypotenuse is a leg times $\\sqrt{2}$.','En este triángulo, la hipotenusa es un cateto por $\\sqrt{2}$.')]
    q.solution=[es(`This is a **45-45-90 triangle**. Both legs are $${s}$.`,`Este es un **triángulo 45-45-90**. Los dos catetos miden $${s}$.`),es(`**Hypotenuse** = leg times $\\sqrt{2}$: $x=${rt(s,2)}$`,`**Hipotenusa** = cateto por $\\sqrt{2}$: $x=${rt(s,2)}$`)]
    return finishTraps(q,rt(s,2),[[rt(s,3),es('$\\sqrt{3}$ belongs to the **30-60-90** triangle. This one is 45-45-90.','$\\sqrt{3}$ es del triángulo **30-60-90**. Este es 45-45-90.')],[String(2*s),es(`This doubles $${s}$. Doubling is for a **30-60-90** triangle.`,`Esto duplica $${s}$. Duplicar es para un triángulo **30-60-90**.`)],[String(s),es(`$${s}$ is a leg. The hypotenuse is always the **longest side**.`,`$${s}$ es un cateto. La hipotenusa siempre es el **lado más largo**.`)]],rotate)
   }
   const byHyp=kind==='hyp',given=byHyp?2*s:s,[C,B,A]=fit([[0,0],[0,Math.sqrt(3)],[1,0]],box)
   q.formula=F.thirty;q.figure={w:300,h:225,alt:'A right triangle with one angle and two sides labeled',items:triangle([A,B,C],{angles:[D(60)],sides:['x',byHyp?undefined:String(s),byHyp?String(2*s):undefined],right:2})}
   q.prompt=byHyp?es(`A right triangle has an angle of $60^\\circ$ and a **hypotenuse** of length $${given}$, as shown. What is $x$?`,`Un triángulo rectángulo tiene un ángulo de $60^\\circ$ y una **hipotenusa** de longitud $${given}$, como se muestra. ¿Cuánto mide $x$?`):es(`A right triangle has an angle of $60^\\circ$ and a **short leg** of length $${given}$, as shown. What is $x$?`,`Un triángulo rectángulo tiene un ángulo de $60^\\circ$ y un **cateto corto** de longitud $${given}$, como se muestra. ¿Cuánto mide $x$?`)
   q.hints=[es('The angles are 30, 60 and 90. $x$ is across from $60^\\circ$, so it is the **long leg**.','Los ángulos son 30, 60 y 90. $x$ está frente a $60^\\circ$, así que es el **cateto largo**.'),byHyp?es(`The short leg is half of $${given}$. The long leg is the short leg times $\\sqrt{3}$.`,`El cateto corto es la mitad de $${given}$. El cateto largo es el cateto corto por $\\sqrt{3}$.`):es('The long leg is the short leg times $\\sqrt{3}$.','El cateto largo es el cateto corto por $\\sqrt{3}$.')]
   q.solution=[es('This is a **30-60-90 triangle**. $x$ is the long leg.','Este es un **triángulo 30-60-90**. $x$ es el cateto largo.'),...(byHyp?[es(`The **short leg** is half the hypotenuse: $${given}\\div 2=${s}$`,`El **cateto corto** es la mitad de la hipotenusa: $${given}\\div 2=${s}$`)]:[]),es(`**Long leg** = short leg times $\\sqrt{3}$: $x=${rt(s,3)}$`,`**Cateto largo** = cateto corto por $\\sqrt{3}$: $x=${rt(s,3)}$`)]
   return finishTraps(q,rt(s,3),[
    [rt(s,2),es('$\\sqrt{2}$ belongs to the **45-45-90** triangle. This one is 30-60-90.','$\\sqrt{2}$ es del triángulo **45-45-90**. Este es 30-60-90.')],
    byHyp?[String(s),es(`This is the **short leg**. $x$ is the long leg, so multiply by $\\sqrt{3}$.`,`Este es el **cateto corto**. $x$ es el cateto largo, así que multiplica por $\\sqrt{3}$.`)]:[String(2*s),es(`This is the **hypotenuse**. $x$ is the long leg.`,`Esta es la **hipotenusa**. $x$ es el cateto largo.`)],
    byHyp?[rt(2*s,3),es(`This multiplies the hypotenuse by $\\sqrt{3}$. First cut $${given}$ in half to get the short leg.`,`Esto multiplica la hipotenusa por $\\sqrt{3}$. Primero divide $${given}$ a la mitad para obtener el cateto corto.`)]:[String(3*s),es(`This multiplies by 3. It should be the **square root** of 3.`,`Esto multiplica por 3. Debe ser la **raíz cuadrada** de 3.`)]],rotate)
  }
  for(;;){
   const T=pick(triples),k=between(1,T[2]===5?6:T[2]===13?3:2),flip=next(2),a=T[flip]*k,b=T[1-flip]*k,c=T[2]*k,leg=next(2)===1
   if(leg&&a>b*1.5)continue
   q.formula=F.pythagoras
   if(leg){
    const traps:Trap[]=[
     [String(c-a),es(`This subtracts the lengths. **Square** each one first.`,`Esto resta las longitudes. Primero **eleva al cuadrado** cada una.`)],
     [radical(c*c+a*a),es(`This adds the squares. $${c}$ is the **hypotenuse**, so subtract: $${c}^2-${a}^2$`,`Esto suma los cuadrados. $${c}$ es la **hipotenusa**, así que resta: $${c}^2-${a}^2$`)],
     [String(b*b),es(`One more step. Take the **square root** of $${b*b}$.`,`Falta un paso. Saca la **raíz cuadrada** de $${b*b}$.`)]]
    if(!distinct(String(b),traps))continue
    q.variant='pythagoras-leg';q.data={a,c}
    const [C,B,A]=fit([[0,0],[0,b],[Math.max(a,b*.4),0]],box)
    q.figure={w:300,h:225,alt:'A ladder leaning on a wall makes a right triangle',items:triangle([A,B,C],{sides:['?',String(a),String(c)],right:2})}
    q.prompt=es(`A ladder $${c}$ feet long leans on a wall. The bottom of the ladder is $${a}$ feet from the wall. How many feet up the wall does the ladder reach?`,`Una escalera de $${c}$ pies de largo se apoya en una pared. La base de la escalera está a $${a}$ pies de la pared. ¿A cuántos pies de altura llega la escalera en la pared?`)
    q.hints=[es('The wall and the ground make a **right angle**. Which side is the ladder?','La pared y el suelo forman un **ángulo recto**. ¿Qué lado es la escalera?'),es(`The ladder is the hypotenuse. Solve $${a}^2+x^2=${c}^2$.`,`La escalera es la hipotenusa. Resuelve $${a}^2+x^2=${c}^2$.`)]
    q.solution=[es(`The ladder is the **hypotenuse**: $${a}^2+x^2=${c}^2$`,`La escalera es la **hipotenusa**: $${a}^2+x^2=${c}^2$`),es(`Subtract the **squares**: $x^2=${c*c}-${a*a}=${b*b}$`,`Resta los **cuadrados**: $x^2=${c*c}-${a*a}=${b*b}$`),es(`Take the **square root**: $x=${b}$`,`Saca la **raíz cuadrada**: $x=${b}$`)]
    return finishTraps(q,String(b),traps,rotate)
   }
   const traps:Trap[]=[
    [String(a+b),es(`This walks along both sides. The **diagonal** is shorter than $${a}+${b}$.`,`Esto camina por los dos lados. La **diagonal** es más corta que $${a}+${b}$.`)],
    [String(c*c),es(`Now take the **square root** of $${c*c}$.`,`Ahora saca la **raíz cuadrada** de $${c*c}$.`)],
    [radical(Math.abs(a*a-b*b)),es(`This subtracts the squares. The diagonal is the **hypotenuse**, so add them.`,`Esto resta los cuadrados. La diagonal es la **hipotenusa**, así que súmalos.`)]]
   if(!distinct(String(c),traps))continue
   q.variant='pythagoras-diagonal';q.data={a,b}
   const [P,Q,R,S]=fit([[0,0],[Math.max(a,b*.5),0],[Math.max(a,b*.5),Math.max(b,a*.5)],[0,Math.max(b,a*.5)]],box),mid:Pt=[(P[0]+R[0])/2,(P[1]+R[1])/2]
   q.figure={w:300,h:225,alt:'A rectangle with its diagonal drawn',items:[line([P,Q,R,S],{fill:true},true),line([P,R],{strong:true}),square(Q,P,R),beside(P,Q,mid,String(a)),beside(Q,R,mid,String(b)),beside(P,R,Q,'?',true)]}
   q.prompt=es(`A rectangular garden is $${a}$ feet by $${b}$ feet. How many feet is it from one corner straight across to the **opposite corner**?`,`Un jardín rectangular mide $${a}$ pies por $${b}$ pies. ¿Cuántos pies hay en línea recta de una esquina a la **esquina opuesta**?`)
   q.hints=[es('The path cuts the rectangle into two **right triangles**.','El camino corta el rectángulo en dos **triángulos rectángulos**.'),es(`The diagonal is the hypotenuse. Add $${a}^2$ and $${b}^2$ first.`,`La diagonal es la hipotenusa. Primero suma $${a}^2$ y $${b}^2$.`)]
   q.solution=[es(`The diagonal is the **hypotenuse** of a right triangle: $${a}^2+${b}^2=x^2$`,`La diagonal es la **hipotenusa** de un triángulo rectángulo: $${a}^2+${b}^2=x^2$`),es(`Add the **squares**: $${a*a}+${b*b}=${c*c}$`,`Suma los **cuadrados**: $${a*a}+${b*b}=${c*c}$`),es(`Take the **square root**: $x=${c}$`,`Saca la **raíz cuadrada**: $x=${c}$`)]
   return finishTraps(q,String(c),traps,rotate)
  }
 }

 if(topic===2){
  const c:Pt=[140,118],R=88
  if(m===0||m===1)for(;;){
   const t=pick(angles),r=between(3,18),L=2*r*t/360,A=r*r*t/360,g=gcd(t,360),part=`\\frac{${t/g}}{${360/g}}`,isArc=m===0
   if(!Number.isInteger(L)||!Number.isInteger(A)||L===A)continue
   const v=isArc?L:A,traps:Trap[]=isArc?[
    [pi(A),es('This is the **area** of the slice. Arc length is a distance, so use $2\\pi r$.','Esto es el **área** de la rebanada. La longitud de arco es una distancia, así que usa $2\\pi r$.')],
    [pi(2*r),es(`This is the **whole circle**. You only want $${t}$ of the $360$ degrees.`,`Esto es el **círculo completo**. Solo quieres $${t}$ de los $360$ grados.`)],
    ...(Number.isInteger(L/2)?[[pi(L/2),es('This uses $\\pi r$. The distance around a circle is $2\\pi r$.','Esto usa $\\pi r$. La distancia alrededor de un círculo es $2\\pi r$.')] as Trap]:[[pi(2*L),es(`This uses $${2*r}$ as the radius. The radius is $${r}$.`,`Esto usa $${2*r}$ como radio. El radio es $${r}$.`)] as Trap])
   ]:[
    [pi(L),es('This is **arc length**, a distance. For area, use $\\pi r^2$.','Esto es **longitud de arco**, una distancia. Para el área, usa $\\pi r^2$.')],
    [pi(r*r),es(`This is the **whole circle**. You only want $${t}$ of the $360$ degrees.`,`Esto es el **círculo completo**. Solo quieres $${t}$ de los $360$ grados.`)],
    [pi(4*A),es(`This uses $${2*r}$ as the radius. The radius is $${r}$.`,`Esto usa $${2*r}$ como radio. El radio es $${r}$.`)]]
   if(!distinct(pi(v),traps))continue
   const from=t>180?90:90-t/2,P=onCircle(c,R,from),Q=onCircle(c,R,from+t)
   q.variant=isArc?'arc-length':'sector-area';q.data={r,t};q.formula=isArc?F.arc:F.sector
   q.figure={w:280,h:236,alt:'A circle with a central angle and its radius labeled',items:[oval(c,R,R),arc(c,R,from,from+t,isArc?{}:{fill:true},true),...(isArc?[arc(c,R,from,from+t,{strong:true})]:[]),{t:'dot',at:c},beside(c,P,t>180?onCircle(c,R,from-20):onCircle(c,R,from+t/2),String(r)),...(t>180?[text(onCircle(c,34,from+t/2),D(t))]:corner(c,P,Q,D(t)))]}
   q.prompt=isArc?es(`A circle has a radius of $${r}$ inches. What is the length, in inches, of the **arc** cut off by a central angle of $${deg(t)}$?`,`Un círculo tiene un radio de $${r}$ pulgadas. ¿Cuál es la longitud, en pulgadas, del **arco** que forma un ángulo central de $${deg(t)}$?`):es(`A circle has a radius of $${r}$ inches. What is the area, in square inches, of the shaded **sector** with a central angle of $${deg(t)}$?`,`Un círculo tiene un radio de $${r}$ pulgadas. ¿Cuál es el área, en pulgadas cuadradas, del **sector** sombreado con un ángulo central de $${deg(t)}$?`)
   q.hints=[es(`What part of the circle is it? Simplify $\\frac{${t}}{360}$.`,`¿Qué parte del círculo es? Simplifica $\\frac{${t}}{360}$.`),isArc?es(`It is $${part}$ of the distance around. The distance around is $2\\pi(${r})$.`,`Es $${part}$ de la distancia alrededor. La distancia alrededor es $2\\pi(${r})$.`):es(`It is $${part}$ of the area. The area of the whole circle is $\\pi(${r})^2$.`,`Es $${part}$ del área. El área del círculo completo es $\\pi(${r})^2$.`)]
   q.solution=[es(`Find the **part of the circle**: $\\frac{${t}}{360}=${part}$`,`Halla la **parte del círculo**: $\\frac{${t}}{360}=${part}$`),isArc?es(`**Whole circumference**: $2\\pi(${r})=${pi(2*r)}$`,`**Circunferencia completa**: $2\\pi(${r})=${pi(2*r)}$`):es(`**Whole area**: $\\pi(${r})^2=${pi(r*r)}$`,`**Área completa**: $\\pi(${r})^2=${pi(r*r)}$`),es(`Take that part: $${part}\\cdot ${pi(isArc?2*r:r*r)}=${pi(v)}$`,`Toma esa parte: $${part}\\cdot ${pi(isArc?2*r:r*r)}=${pi(v)}$`)]
   return finishTraps(q,pi(v),traps,rotate)
  }
  if(m===2)for(;;){
   const t=2*between(45,80),v=t/2
   const traps:Trap[]=[
    [deg(t),es('The two angles are not equal. The angle on the circle is **half** of the angle at the center.','Los dos ángulos no son iguales. El ángulo sobre el círculo es la **mitad** del ángulo en el centro.')],
    [deg(180-t),es(`This subtracts from 180. Here you take **half** of $${t}$.`,`Esto resta de 180. Aquí sacas la **mitad** de $${t}$.`)],
    [deg(90-t/2),es('This is an angle of triangle $AOB$, at $A$. The question asks for the angle at $C$.','Esto es un ángulo del triángulo $AOB$, en $A$. La pregunta pide el ángulo en $C$.')]]
   if(!distinct(deg(v),traps))continue
   const A=onCircle(c,R,270-t/2),B=onCircle(c,R,270+t/2),C=onCircle(c,R,between(80,105)),o=(P:Pt):Pt=>[c[0]+(P[0]-c[0])*1.17,c[1]+(P[1]-c[1])*1.17]
   q.variant='inscribed-angle';q.data={t};q.formula=F.inscribed
   q.figure={w:280,h:240,alt:'A circle with a central angle and an inscribed angle on the same arc',items:[oval(c,R,R),line([A,c,B]),line([A,C,B],{strong:true}),{t:'dot',at:c},...corner(c,A,B,D(t)),...corner(C,A,B,'?',true),text(o(A),'A',true),text(o(B),'B',true),text(o(C),'C',true),text([c[0]+(C[0]<c[0]?16:-16),c[1]-12],'O',true)]}
   q.prompt=es(`The points $A$, $B$ and $C$ are on the circle with center $O$. $\\angle AOB=${deg(t)}$. What is $\\angle ACB$?`,`Los puntos $A$, $B$ y $C$ están en el círculo con centro $O$. $\\angle AOB=${deg(t)}$. ¿Cuánto mide $\\angle ACB$?`)
   q.hints=[es('Both angles open to the **same arc**, from $A$ to $B$. Which angle is bigger?','Los dos ángulos se abren hacia el **mismo arco**, de $A$ a $B$. ¿Cuál ángulo es más grande?'),es('An angle **on the circle** is half of the central angle.','Un ángulo **sobre el círculo** es la mitad del ángulo central.')]
   q.solution=[es('$\\angle AOB$ is a **central angle**. $\\angle ACB$ is an **inscribed angle** on the same arc.','$\\angle AOB$ es un **ángulo central**. $\\angle ACB$ es un **ángulo inscrito** en el mismo arco.'),es(`The inscribed angle is **half** the central angle: $${t}\\div 2=${v}$`,`El ángulo inscrito es la **mitad** del ángulo central: $${t}\\div 2=${v}$`)]
   return finishTraps(q,deg(v),traps,rotate)
  }
  for(;;){
   const T=pick(triples),k=between(1,T[2]===5?5:T[2]===13?2:1),flip=next(2),d=T[flip]*k,half=T[1-flip]*k,r=T[2]*k
   const traps:Trap[]=[
    [String(half),es(`This is only **half** of the chord. Double it.`,`Esto es solo la **mitad** de la cuerda. Duplícalo.`)],
    [String(2*r),es(`This is the full **diameter**. This chord does not go through the center, so it is shorter.`,`Este es todo el **diámetro**. Esta cuerda no pasa por el centro, así que es más corta.`)],
    [String(2*(r-d)),es(`This subtracts $${r}-${d}$ first. **Square** each number before you subtract.`,`Esto resta primero $${r}-${d}$. **Eleva al cuadrado** cada número antes de restar.`)]]
   if(!distinct(String(2*half),traps))continue
   const dd=Math.min(.86,Math.max(.3,d/r))*R,hh=Math.sqrt(R*R-dd*dd),M:Pt=[c[0],c[1]+dd],P:Pt=[c[0]-hh,M[1]],Q:Pt=[c[0]+hh,M[1]]
   q.variant='chord';q.data={r,d};q.formula=F.chord
   q.figure={w:280,h:236,alt:'A circle with a chord, a radius and the distance from the center to the chord',items:[oval(c,R,R),line([P,Q],{strong:true}),line([c,M],{dash:true}),line([c,Q]),square(M,c,P,10),{t:'dot',at:c},beside(c,M,Q,String(d)),beside(c,Q,M,String(r))]}
   q.prompt=es(`A circle has a radius of $${r}$ centimeters. A **chord** sits $${d}$ centimeters from the center. How many centimeters long is the chord?`,`Un círculo tiene un radio de $${r}$ centímetros. Una **cuerda** queda a $${d}$ centímetros del centro. ¿Cuántos centímetros mide la cuerda?`)
   q.hints=[es('The radius, the distance and **half the chord** make a right triangle.','El radio, la distancia y la **mitad de la cuerda** forman un triángulo rectángulo.'),es(`The radius is the hypotenuse. Solve $${d}^2+x^2=${r}^2$. Then double $x$.`,`El radio es la hipotenusa. Resuelve $${d}^2+x^2=${r}^2$. Luego duplica $x$.`)]
   q.solution=[es(`The **radius** is the hypotenuse of a right triangle: $${d}^2+x^2=${r}^2$`,`El **radio** es la hipotenusa de un triángulo rectángulo: $${d}^2+x^2=${r}^2$`),es(`Subtract the **squares**: $x^2=${r*r}-${d*d}=${half*half}$, so $x=${half}$`,`Resta los **cuadrados**: $x^2=${r*r}-${d*d}=${half*half}$, así que $x=${half}$`),es(`So far, you have **half the chord**. Double it: $2\\cdot ${half}=${2*half}$`,`Hasta aquí tienes la **mitad de la cuerda**. Duplícala: $2\\cdot ${half}=${2*half}$`)]
   return finishTraps(q,String(2*half),traps,rotate)
  }
 }

 if(topic===3){
  if(m===0)for(;;){
   const W=between(8,20),H=between(7,16),w=between(3,W-4),h=between(3,H-3),t=W-w,s=H-h,v=W*H-w*h
   const traps:Trap[]=[
    [String(W*H),es(`This is the **whole rectangle**, $${W}$ by $${H}$. The missing corner is not part of the floor.`,`Este es el **rectángulo completo**, $${W}$ por $${H}$. La esquina que falta no es parte del piso.`)],
    [String(t*H+W*s),es('The two pieces **overlap**, so part of the floor was counted twice.','Las dos partes **se enciman**, así que una parte del piso se contó dos veces.')],
    [String(2*(W+H)),es('This is the **perimeter**, the distance around. The question asks for area.','Este es el **perímetro**, la distancia alrededor. La pregunta pide el área.')]]
   if(new Set([W,H,t,s]).size<4||!distinct(String(v),traps))continue
   const [a,b,c,d,e,g]=fit([[0,0],[W,0],[W,s],[t,s],[t,H],[0,H]],[36,26,230,165]),inside:Pt=[(a[0]+d[0])/2,(a[1]+d[1])/2]
   q.variant='floor-area';q.data={W,H,t,s};q.formula=F.pieces
   q.figure={w:300,h:225,alt:'A floor shaped like the letter L, with four side lengths labeled',items:[line([a,b,c,d,e,g],{fill:true},true),beside(a,b,inside,String(W)),beside(b,c,inside,String(s)),beside(e,g,inside,String(t)),beside(g,a,inside,String(H))]}
   q.prompt=es('The floor of a room is shown, with lengths in feet. All the corners are **right angles**. What is the area of the floor, in square feet?','Se muestra el piso de un cuarto, con longitudes en pies. Todas las esquinas son **ángulos rectos**. ¿Cuál es el área del piso, en pies cuadrados?')
   q.hints=[es('Cut the floor into **two rectangles**. Or fill in the missing corner.','Corta el piso en **dos rectángulos**. O completa la esquina que falta.'),es(`Cut straight across. The bottom rectangle is $${W}$ by $${s}$. The top one is $${t}$ by $${h}$.`,`Corta de lado a lado. El rectángulo de abajo mide $${W}$ por $${s}$. El de arriba mide $${t}$ por $${h}$.`)]
   q.solution=[es(`**Bottom rectangle**: $${W}\\cdot ${s}=${W*s}$`,`**Rectángulo de abajo**: $${W}\\cdot ${s}=${W*s}$`),es(`Height of the **top rectangle**: $${H}-${s}=${h}$`,`Altura del **rectángulo de arriba**: $${H}-${s}=${h}$`),es(`Area of the top: $${t}\\cdot ${h}=${t*h}$`,`Área de arriba: $${t}\\cdot ${h}=${t*h}$`),es(`Add the two pieces: $${W*s}+${t*h}=${v}$`,`Suma las dos partes: $${W*s}+${t*h}=${v}$`)]
   return finishTraps(q,String(v),traps,rotate)
  }
  if(m===1||m===2)for(;;){
   const cyl=m===1,r=between(2,9),h=between(3,cyl?15:18),d=2*r,full=r*r*h
   if(!cyl&&(full%3||r*h%3||full%2))continue
   const v=cyl?full:full/3
   const traps:Trap[]=cyl?[
    [pi(d*d*h),es(`This uses $${d}$ as the radius. $${d}$ is the **diameter**. The radius is half.`,`Esto usa $${d}$ como radio. $${d}$ es el **diámetro**. El radio es la mitad.`)],
    [pi(r*h),es(`The radius was not **squared**. Use $${r}^2=${r*r}$.`,`El radio no se elevó **al cuadrado**. Usa $${r}^2=${r*r}$.`)],
    [pi(2*r*h),es('This is $2\\pi rh$, the area of the **curved side**. Volume is $\\pi r^2h$.','Esto es $2\\pi rh$, el área del **lado curvo**. El volumen es $\\pi r^2h$.')]
   ]:[
    [pi(full),es('This is a **cylinder**. A cone is one third of it.','Esto es un **cilindro**. Un cono es un tercio de él.')],
    [pi(r*h/3),es(`The radius was not **squared**. Use $${r}^2=${r*r}$.`,`El radio no se elevó **al cuadrado**. Usa $${r}^2=${r*r}$.`)],
    [pi(full/2),es('This takes one half. A cone is **one third** of a cylinder.','Esto saca la mitad. Un cono es **un tercio** de un cilindro.')]]
   if(!distinct(pi(v),traps))continue
   const thing=pick(cyl?cans:cones),rx=Math.min(92,Math.max(58,r*13)),ry=rx*.26,H=Math.min(cyl?122:140,Math.max(62,h*10)),top:Pt=[150,(cyl?58:30)+((cyl?122:140)-H)/2],base:Pt=[150,top[1]+H]
   q.data=cyl?{d,h}:{r,h};q.variant=cyl?'cylinder':'cone';q.formula=cyl?F.cylinder:F.cone
   const bottom=(back:boolean):GeoItem=>({t:'path',d:`M${base[0]-rx} ${base[1]}A${rx} ${ry} 0 0 ${back?1:0} ${base[0]+rx} ${base[1]}`,...(back?{dash:true,thin:true}:{})})
   q.figure=cyl?{w:320,h:236,alt:'A cylinder with its diameter and height labeled',items:[bottom(true),bottom(false),line([[top[0]-rx,top[1]],[base[0]-rx,base[1]]]),line([[top[0]+rx,top[1]],[base[0]+rx,base[1]]]),oval(top,rx,ry,{fill:true}),line([[top[0]-rx,top[1]],[top[0]+rx,top[1]]],{dash:true}),text([top[0],top[1]-ry-12],String(d)),text([base[0]+rx+20,(top[1]+base[1])/2],String(h))]}
    :{w:320,h:236,alt:'A cone with its radius and height labeled',items:[bottom(true),bottom(false),line([[base[0]-rx,base[1]],top,[base[0]+rx,base[1]]]),line([top,base,[base[0]+rx,base[1]]],{dash:true}),square(base,top,[base[0]+rx,base[1]],10),text([base[0]-14,(top[1]*.4+base[1]*.6)],String(h)),text([base[0]+rx/2,base[1]+ry+16],String(r))]}
   q.prompt=cyl?es(`${thing[0]} is a **cylinder**. Its diameter is $${d}$ feet and its height is $${h}$ feet. What is its volume, in cubic feet?`,`${thing[1]} es un **cilindro**. Su diámetro es $${d}$ pies y su altura es $${h}$ pies. ¿Cuál es su volumen, en pies cúbicos?`):es(`${thing[0]} is a **cone**. Its radius is $${r}$ inches and its height is $${h}$ inches. What is its volume, in cubic inches?`,`${thing[1]} es un **cono**. Su radio es $${r}$ pulgadas y su altura es $${h}$ pulgadas. ¿Cuál es su volumen, en pulgadas cúbicas?`)
   q.hints=cyl?[es(`$${d}$ is the **diameter**, all the way across. What is the radius?`,`$${d}$ es el **diámetro**, de lado a lado. ¿Cuál es el radio?`),es(`The radius is $${r}$. Find the area of the circle, then multiply by the height.`,`El radio es $${r}$. Halla el área del círculo y luego multiplica por la altura.`)]
    :[es('Find the area of the **circle at the bottom** first.','Halla primero el área del **círculo de abajo**.'),es(`The circle is $\\pi(${r})^2=${pi(r*r)}$. Multiply by the height, then divide by $3$.`,`El círculo es $\\pi(${r})^2=${pi(r*r)}$. Multiplica por la altura y luego divide entre $3$.`)]
   q.solution=[...(cyl?[es(`The **radius** is half the diameter: $${d}\\div 2=${r}$`,`El **radio** es la mitad del diámetro: $${d}\\div 2=${r}$`)]:[]),es(`**Area of the circle**: $\\pi(${r})^2=${pi(r*r)}$`,`**Área del círculo**: $\\pi(${r})^2=${pi(r*r)}$`),es(`Multiply by the **height**: $${pi(r*r)}\\cdot ${h}=${pi(full)}$`,`Multiplica por la **altura**: $${pi(r*r)}\\cdot ${h}=${pi(full)}$`),...(cyl?[]:[es(`A cone is **one third** of that: $${pi(full)}\\div 3=${pi(v)}$`,`Un cono es **un tercio** de eso: $${pi(full)}\\div 3=${pi(v)}$`)])]
   return finishTraps(q,pi(v),traps,rotate)
  }
  for(;;){
   const l=between(5,14),w=between(3,l-1),h=between(2,10),v=2*(l*w+l*h+w*h)
   const traps:Trap[]=[
    [String(l*w*h),es('This is the **volume**, the space inside. The paper covers the outside.','Este es el **volumen**, el espacio de adentro. El papel cubre lo de afuera.')],
    [String(v/2),es('This counts only **three faces**. A box has six, in matching pairs.','Esto cuenta solo **tres caras**. Una caja tiene seis, en pares iguales.')],
    [String(2*(l*h+w*h)),es('This leaves out the **top and bottom**.','Esto deja fuera la **parte de arriba y la de abajo**.')]]
   if(h===w||h===l||!distinct(String(v),traps))continue
   const k=Math.min(170/l,110/h),L=Math.max(70,l*k),Hh=Math.max(34,h*k),o=Math.min(70,Math.max(26,w*k*.5)),x=36,y=200,A:Pt=[x,y],B:Pt=[x+L,y],C:Pt=[x+L,y-Hh],E:Pt=[x,y-Hh],b:Pt=[B[0]+o,B[1]-o*.7],c:Pt=[C[0]+o,C[1]-o*.7],e:Pt=[E[0]+o,E[1]-o*.7]
   q.variant='box-surface';q.data={l,w,h};q.formula=F.surface
   q.figure={w:320,h:230,alt:'A box with its length, width and height labeled',items:[line([A,B,C,E],{fill:true},true),line([E,e,c,C]),line([B,b,c]),beside(A,B,C,String(l)),beside(A,E,B,String(h)),text([(B[0]+b[0])/2+13,(B[1]+b[1])/2+11],String(w))]}
   q.prompt=es(`A gift box is $${l}$ inches long, $${w}$ inches wide and $${h}$ inches tall. How many square inches of paper cover the **whole outside**, with no overlap?`,`Una caja de regalo mide $${l}$ pulgadas de largo, $${w}$ pulgadas de ancho y $${h}$ pulgadas de alto. ¿Cuántas pulgadas cuadradas de papel cubren **todo lo de afuera**, sin encimar?`)
   q.hints=[es('A box has **six faces**. They come in three matching pairs.','Una caja tiene **seis caras**. Vienen en tres pares iguales.'),es(`One of each: $${l}\\cdot ${w}$, $${l}\\cdot ${h}$ and $${w}\\cdot ${h}$. Add them, then double.`,`Una de cada una: $${l}\\cdot ${w}$, $${l}\\cdot ${h}$ y $${w}\\cdot ${h}$. Súmalas y luego duplica.`)]
   q.solution=[es(`**Top or bottom**: $${l}\\cdot ${w}=${l*w}$`,`**Arriba o abajo**: $${l}\\cdot ${w}=${l*w}$`),es(`**Front or back**: $${l}\\cdot ${h}=${l*h}$`,`**Frente o atrás**: $${l}\\cdot ${h}=${l*h}$`),es(`**Left or right**: $${w}\\cdot ${h}=${w*h}$`,`**Izquierda o derecha**: $${w}\\cdot ${h}=${w*h}$`),es(`Add, then **double** for the matching faces: $2(${l*w}+${l*h}+${w*h})=${v}$`,`Suma y luego **duplica** por las caras iguales: $2(${l*w}+${l*h}+${w*h})=${v}$`)]
   return finishTraps(q,String(v),traps,rotate)
  }
 }

 if(m===0)for(;;){
  const a=nonzero(8),b=nonzero(8),c=nonzero(8),d=nonzero(8),dx=c-a,dy=d-b,n=dx*dx+dy*dy,sx=c+a
  if(!dx||!dy||a*c>0&&b*d>0)continue
  const v=radical(n);if(!isSquare(n)&&v!==`\\sqrt{${n}}`)continue
  const traps:Trap[]=[
   [String(Math.abs(dx)+Math.abs(dy)),es(`This adds the two moves, $${Math.abs(dx)}$ and $${Math.abs(dy)}$. The straight path is **shorter**.`,`Esto suma los dos movimientos, $${Math.abs(dx)}$ y $${Math.abs(dy)}$. El camino recto es **más corto**.`)],
   [String(n),es(`Last step: take the **square root** of $${n}$.`,`Último paso: saca la **raíz cuadrada** de $${n}$.`)],
   [radical(sx*sx+dy*dy),es(`Watch the signs. **Subtract the x values**: $${c}-${p(a)}=${dx}$`,`Cuida los signos. **Resta los valores de x**: $${c}-${p(a)}=${dx}$`)]]
  if(a>0&&c>0||!sx||!distinct(v,traps))continue
  q.variant='distance';q.data={a,b,c,d};q.formula=F.distance
  q.prompt=es('What is the **distance** between the two points shown in the coordinate plane?','¿Cuál es la **distancia** entre los dos puntos dados en el plano de coordenadas?')
  q.givens=[`${pt(a,b)}\\qquad  ${pt(c,d)}`]
  q.hints=[es('Draw a **right triangle**. How far across? How far up or down?','Dibuja un **triángulo rectángulo**. ¿Cuánto hacia el lado? ¿Cuánto hacia arriba o abajo?'),es(`Across is $${Math.abs(dx)}$. Up or down is $${Math.abs(dy)}$. The distance is the hypotenuse.`,`Hacia el lado es $${Math.abs(dx)}$. Hacia arriba o abajo es $${Math.abs(dy)}$. La distancia es la hipotenusa.`)]
  q.solution=[es(`**Subtract the x values**: $${c}-${p(a)}=${dx}$`,`**Resta los valores de x**: $${c}-${p(a)}=${dx}$`),es(`**Subtract the y values**: $${d}-${p(b)}=${dy}$`,`**Resta los valores de y**: $${d}-${p(b)}=${dy}$`),es(`Square each one and **add**: $${dx*dx}+${dy*dy}=${n}$`,`Eleva cada uno al cuadrado y **suma**: $${dx*dx}+${dy*dy}=${n}$`),es(`Take the **square root**: $${isSquare(n)?`\\sqrt{${n}}=${v}`:v}$`,`Saca la **raíz cuadrada**: $${isSquare(n)?`\\sqrt{${n}}=${v}`:v}$`)]
  return finishTraps(q,v,traps,rotate)
 }
 if(m===1)for(;;){
  const r=between(2,5),h=nonzero(8-r),k=nonzero(8-r),eq=(u:number,v:number,n:number)=>`(x${plus(-u)})^2+(y${plus(-v)})^2=${n}`
  if(Math.abs(h)===Math.abs(k))continue
  q.variant='circle-equation';q.data={h,k,r};q.formula=F.circle;q.figure=gridCircle(h,k,r)
  q.prompt=es('Which of the following is the equation of the **circle** shown?','¿Cuál de las siguientes es la ecuación del **círculo** dado?')
  q.hints=[es('Find the **center**. Then count from the center to the edge for the radius.','Halla el **centro**. Luego cuenta del centro al borde para hallar el radio.'),es(`The center is $${pt(h,k)}$ and the radius is $${r}$. Signs inside the parentheses are backwards.`,`El centro es $${pt(h,k)}$ y el radio es $${r}$. Los signos dentro de los paréntesis van al revés.`)]
  q.solution=[es(`**Center of the circle**: $${pt(h,k)}$`,`**Centro del círculo**: $${pt(h,k)}$`),es(`Count the **radius**: $r=${r}$, so $r^2=${r*r}$`,`Cuenta el **radio**: $r=${r}$, así que $r^2=${r*r}$`),es(`The signs switch **inside the parentheses**: $${eq(h,k,r*r)}$`,`Los signos cambian **dentro de los paréntesis**: $${eq(h,k,r*r)}$`)]
  return finishTraps(q,eq(h,k,r*r),[
   [eq(-h,-k,r*r),es(`Signs are backwards inside. This circle has its center at $${pt(-h,-k)}$.`,`Los signos van al revés adentro. Este círculo tiene su centro en $${pt(-h,-k)}$.`)],
   [eq(h,k,r),es(`The right side is the radius **squared**: $${r}^2=${r*r}$`,`El lado derecho es el radio **al cuadrado**: $${r}^2=${r*r}$`)],
   [eq(k,h,r*r),es(`The numbers **traded places**. The center is $${pt(h,k)}$.`,`Los números **cambiaron de lugar**. El centro es $${pt(h,k)}$.`)]],rotate)
 }
 if(m===2)for(;;){
  const a=between(3,10),b=between(2,a-1),h=nonzero(6),k=nonzero(6),wide=next(2)===1,[u,v]=wide?[a,b]:[b,a]
  const traps:Trap[]=[
   [String(a),es(`$${a}$ goes from the center to the edge. The **major axis** goes all the way across, so double it.`,`$${a}$ va del centro al borde. El **eje mayor** va de lado a lado, así que duplícalo.`)],
   [String(a*a),es(`$${a*a}$ is already squared. Take the **square root** first.`,`$${a*a}$ ya está al cuadrado. Primero saca la **raíz cuadrada**.`)],
   [String(2*b),es('This is the **minor axis**, the short one. Use the bigger number.','Este es el **eje menor**, el corto. Usa el número más grande.')]]
  if(!distinct(String(2*a),traps))continue
  q.variant='ellipse-axis';q.data={a,b};q.formula=F.ellipse
  q.prompt=es('The equation of an **ellipse** is shown. What is the length of its **major axis** (the longest distance across)?','Se muestra la ecuación de una **elipse**. ¿Cuál es la longitud de su **eje mayor** (la distancia más larga de lado a lado)?')
  q.givens=[`\\frac{(x${plus(-h)})^2}{${u*u}}+\\frac{(y${plus(-k)})^2}{${v*v}}=1`]
  q.hints=[es('Only the numbers on the bottom matter. Which one is **bigger**?','Solo importan los números de abajo. ¿Cuál es **más grande**?'),es(`$\\sqrt{${a*a}}=${a}$. That is from the center to the edge, only half of the way across.`,`$\\sqrt{${a*a}}=${a}$. Eso es del centro al borde, solo la mitad del camino.`)]
  q.solution=[es(`The **bigger number** on the bottom is $${a*a}$.`,`El **número más grande** de abajo es $${a*a}$.`),es(`Take the **square root**: $\\sqrt{${a*a}}=${a}$`,`Saca la **raíz cuadrada**: $\\sqrt{${a*a}}=${a}$`),es(`That is half of the **major axis**. Double it: $2\\cdot ${a}=${2*a}$`,`Eso es la mitad del **eje mayor**. Duplícalo: $2\\cdot ${a}=${2*a}$`)]
  return finishTraps(q,String(2*a),traps,rotate)
 }
 for(;;){
  const h=nonzero(7),k=nonzero(7),r=between(2,9),c=h*h+k*k-r*r
  if(!c||Math.abs(h)===Math.abs(k))continue
  const half=(n:number)=>`(${n}\\div 2)^2=${n*n/4}`
  q.variant='circle-center';q.data={h,k,r};q.formula=F.circle
  q.prompt=es('The equation of a **circle** is shown. What is the **center** of the circle?','Se muestra la ecuación de un **círculo**. ¿Cuál es el **centro** del círculo?')
  q.givens=[`x^2+y^2${more(-2*h)}${more(-2*k,'y')}${plus(c)}=0`]
  q.hints=[es('Group the $x$ terms and the $y$ terms. **Complete the square** for each group.','Agrupa los términos con $x$ y los términos con $y$. **Completa el cuadrado** en cada grupo.'),es(`Half of $${-2*h}$ is $${-h}$. Half of $${-2*k}$ is $${-k}$. Now switch both signs.`,`La mitad de $${-2*h}$ es $${-h}$. La mitad de $${-2*k}$ es $${-k}$. Ahora cambia los dos signos.`)]
  q.solution=[es(`**Group** the terms: $(x^2${more(-2*h)})+(y^2${more(-2*k,'y')})=${-c}$`,`**Agrupa** los términos: $(x^2${more(-2*h)})+(y^2${more(-2*k,'y')})=${-c}$`),es(`**Complete the square**. Add $${half(2*Math.abs(h))}$ and $${half(2*Math.abs(k))}$ to both sides.`,`**Completa el cuadrado**. Suma $${half(2*Math.abs(h))}$ y $${half(2*Math.abs(k))}$ a ambos lados.`),es(`Now it has the **circle form**: $(x${plus(-h)})^2+(y${plus(-k)})^2=${r*r}$`,`Ahora tiene la **forma de círculo**: $(x${plus(-h)})^2+(y${plus(-k)})^2=${r*r}$`),es(`Switch the signs to read the **center**: $${pt(h,k)}$`,`Cambia los signos para leer el **centro**: $${pt(h,k)}$`)]
  return finishTraps(q,pt(h,k),[
   [pt(-h,-k),es(`Switch the signs. $x${plus(-h)}$ is zero when $x=${h}$.`,`Cambia los signos. $x${plus(-h)}$ es cero cuando $x=${h}$.`)],
   [pt(2*h,2*k),es(`Take **half** of $${-2*h}$ and half of $${-2*k}$ before you switch the signs.`,`Saca la **mitad** de $${-2*h}$ y la mitad de $${-2*k}$ antes de cambiar los signos.`)],
   [pt(k,h),es('The two numbers **traded places**. The $x$ number goes first.','Los dos números **cambiaron de lugar**. El número de $x$ va primero.')]],rotate)
 }
}

/** Desmos lines built from the question's own numbers (null when Desmos is not the quick way). */
export function proGeometryDesmos(q:GQ):{before:string;type:string[];after:string}|null{
 const d=q.data as Record<string,number>,decimal=es('Desmos shows a decimal. Type each choice too. The one with the same decimal is the answer.','Desmos muestra un decimal. Escribe también cada opción. La que tiene el mismo decimal es la respuesta.'),done=es('Desmos shows the answer next to the line.','Desmos muestra la respuesta junto a la línea.')
 switch(q.variant){
  case 'similar-side':return {before:es('Type the side times the scale factor.','Escribe el lado por el factor de escala.'),type:[`${d.bc}\\cdot\\frac{${d.de}}{${d.ab}}`],after:done}
  case 'area-ratio':return {before:es('Type the small area times the ratio squared.','Escribe el área pequeña por la razón al cuadrado.'),type:[`${d.area}\\cdot\\left(\\frac{${d.y}}{${d.x}}\\right)^2`],after:done}
  case 'pythagoras-leg':return {before:es('Type the squares under one square root.','Escribe los cuadrados bajo una sola raíz cuadrada.'),type:[`\\sqrt{${d.c}^2-${d.a}^2}`],after:done}
  case 'pythagoras-diagonal':return {before:es('Type the squares under one square root.','Escribe los cuadrados bajo una sola raíz cuadrada.'),type:[`\\sqrt{${d.a}^2+${d.b}^2}`],after:done}
  case 'arc-length':return {before:es('Type the part of the circle times the distance around.','Escribe la parte del círculo por la distancia alrededor.'),type:[`\\frac{${d.t}}{360}\\cdot 2\\pi\\cdot ${d.r}`],after:decimal}
  case 'sector-area':return {before:es('Type the part of the circle times the whole area.','Escribe la parte del círculo por el área completa.'),type:[`\\frac{${d.t}}{360}\\cdot\\pi\\cdot ${d.r}^2`],after:decimal}
  case 'chord':return {before:es('Type 2 times the square root.','Escribe 2 por la raíz cuadrada.'),type:[`2\\sqrt{${d.r}^2-${d.d}^2}`],after:done}
  case 'cylinder':return {before:es('Type the volume formula with your radius and height.','Escribe la fórmula del volumen con tu radio y tu altura.'),type:[`\\pi\\cdot ${d.d/2}^2\\cdot ${d.h}`],after:decimal}
  case 'cone':return {before:es('Type the volume formula with your radius and height.','Escribe la fórmula del volumen con tu radio y tu altura.'),type:[`\\frac{1}{3}\\pi\\cdot ${d.r}^2\\cdot ${d.h}`],after:decimal}
  case 'distance':return {before:es('Type the distance formula with your points.','Escribe la fórmula de la distancia con tus puntos.'),type:[`\\sqrt{(${d.c}-${p(d.a)})^2+(${d.d}-${p(d.b)})^2}`],after:decimal}
  case 'circle-equation':return {before:es('Type each choice, one at a time.','Escribe cada opción, una a la vez.'),type:[q.choices[0]],after:es('The answer has the same center and the same size as the circle in the question.','La respuesta tiene el mismo centro y el mismo tamaño que el círculo de la pregunta.')}
  case 'ellipse-axis':return {before:es('Type the equation from your problem.','Escribe la ecuación de tu problema.'),type:[q.givens[0]],after:es('Tap the two ends of the longest way across. Count the distance between them.','Toca los dos extremos de la parte más larga. Cuenta la distancia entre ellos.')}
  case 'circle-center':return {before:es('Type the equation from your problem.','Escribe la ecuación de tu problema.'),type:[q.givens[0]],after:es('Desmos draws the circle. Type each choice as a point. The one in the middle is the center.','Desmos dibuja el círculo. Escribe cada opción como un punto. La que queda en el medio es el centro.')}
  default:return null
 }
}

esRows(`ACT Pro Lab · Geometry	Laboratorio ACT Pro · Geometría
ACT PRO · MODULE 4 OF 6	ACT PRO · MÓDULO 4 DE 6
GEOMETRY	GEOMETRÍA
Module 4 champion! All five gold stars.	¡Campeón del módulo 4! Las cinco estrellas doradas.
Find missing angles and sides, use trig ratios, and work with circles, area, volume and the coordinate plane.	Halla ángulos y lados que faltan, usa razones trigonométricas y trabaja con círculos, área, volumen y el plano de coordenadas.
Triangles and similarity	Triángulos y semejanza
Right triangles and trig	Triángulos rectángulos y trigonometría
Circles	Círculos
Area and volume	Área y volumen
Coordinate geometry	Geometría de coordenadas
ACT Geometry: triangle angles, similar triangles, sine, cosine and tangent, special right triangles, arcs and sectors, area, volume, distance, and equations of circles and ellipses.	Geometría del ACT: ángulos de triángulos, triángulos semejantes, seno, coseno y tangente, triángulos rectángulos especiales, arcos y sectores, área, volumen, distancia, y ecuaciones de círculos y elipses.
A circle on a grid from negative 8 to 8	Un círculo en una cuadrícula de menos 8 a 8
A triangle with one side extended past a corner	Un triángulo con un lado extendido más allá de una esquina
A triangle with two equal sides marked	Un triángulo con dos lados iguales marcados
Two similar triangles, a small one and a large one	Dos triángulos semejantes, uno pequeño y uno grande
A right triangle with the two legs labeled	Un triángulo rectángulo con los dos catetos rotulados
A right triangle with one angle and two sides labeled	Un triángulo rectángulo con un ángulo y dos lados rotulados
A ladder leaning on a wall makes a right triangle	Una escalera apoyada en una pared forma un triángulo rectángulo
A rectangle with its diagonal drawn	Un rectángulo con su diagonal dibujada
A circle with a central angle and its radius labeled	Un círculo con un ángulo central y su radio rotulado
A circle with a central angle and an inscribed angle on the same arc	Un círculo con un ángulo central y un ángulo inscrito en el mismo arco
A circle with a chord, a radius and the distance from the center to the chord	Un círculo con una cuerda, un radio y la distancia del centro a la cuerda
A floor shaped like the letter L, with four side lengths labeled	Un piso en forma de letra L, con cuatro longitudes rotuladas
A cylinder with its diameter and height labeled	Un cilindro con su diámetro y su altura rotulados
A cone with its radius and height labeled	Un cono con su radio y su altura rotulados
A box with its length, width and height labeled	Una caja con su largo, ancho y alto rotulados`)
