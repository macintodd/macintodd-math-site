/* Static problem statements and answer checks. No student data or network calls. */
(function(root){
'use strict';
const titles=['Function families','Read a multiplier','Graph a translation','Graph a shrink and reflection','Write an equation from a graph','Reflect an existing function','Translate an existing graph horizontally','Translate an existing graph vertically','Shrink an entire output','Combine transformations','Function notation and a matching point','Correct a transformation description','Recognize a function family from a graph','Write a translated quadratic','Describe a mixed transformation'];
const families=['constant','linear','absolute value','quadratic','cubic'];
const plus=n=>n>0?'+'+n:n<0?String(n):'',input=h=>h>0?'x-'+h:h<0?'x+'+(-h):'x';
function generate(slot,version,seed){let r=(seed+slot*1013+version*7919)>>>0;const rand=()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296},int=(a,b)=>a+Math.floor(rand()*(b-a+1)),sign=()=>rand()<.5?-1:1;
 const h=sign()*int(1,4),k=sign()*int(1,4),stretch=int(2,3),shrink=[.25,.5,.75][int(0,2)],a=-stretch,u=sign()*int(1,4),v=sign()*int(1,5),m=sign()*int(2,5),c=sign()*int(1,6);
 const q={slot,version,title:titles[slot],f:'abs(x)',g:'abs(x)',given:[],prompt:'',fields:[],solution:[],explanation:'',graph:false,plot:false};
 const number=(id,label,expected)=>q.fields.push({id,label,type:'number',expected});
 const eq=(id,label,expected,notation=false)=>q.fields.push({id,label,type:'equation',expected,notation});
 const choice=(id,label,expected,options)=>q.fields.push({id,label,type:'choice',expected,options});
 const point=(id,label,expected)=>q.fields.push({id,label,type:'point',expected});
 const changes=(aa,hh,kk)=>{choice('hd','Horizontal direction',hh<0?'left':hh>0?'right':'none',['none','left','right']);number('h','Horizontal distance',Math.abs(hh));choice('vd','Vertical direction',kk<0?'down':kk>0?'up':'none',['none','up','down']);number('k','Vertical distance',Math.abs(kk));choice('sc','Vertical scaling',Math.abs(aa)>1?'stretch':Math.abs(aa)<1?'shrink':'none',['none','stretch','shrink']);number('factor','Vertical scale factor',Math.abs(aa));choice('reflect','Reflection',aa<0?'x-axis':'none',['none','x-axis'])};
 const desc=(aa,hh,kk)=>[aa<0?'Reflect over the x-axis':'',Math.abs(aa)!==1?'Vertical '+(Math.abs(aa)>1?'stretch':'shrink')+' by '+Math.abs(aa):'',hh?(hh<0?'Left ':'Right ')+Math.abs(hh):'',kk?(kk<0?'Down ':'Up ')+Math.abs(kk):''].filter(Boolean).join('; ')+'.';
 if(slot===0){const j=int(0,4),b=(j+int(1,4))%5,forms=[String(c),m+'*x'+plus(c),m+'*abs(x'+plus(u)+')'+plus(c),m+'*(x'+plus(u)+')^2'+plus(c),m+'*x^3'+plus(c)];q.given=['f(x)='+forms[j],'g(x)='+forms[b]];q.prompt='Name the function family of each equation.';choice('familyf','Family of f',families[j],families);choice('familyg','Family of g',families[b],families);q.solution=['f: '+families[j]+'; g: '+families[b]];q.explanation='A multiplier or translation does not change the parent family. Look for a constant, x, absolute value, a square, or a cube.';}
 else if(slot===1){const aa=[-stretch,-shrink][int(0,1)];q.f=int(0,1)?'x^2':'abs(x)';q.g=aa+'*f(x)';q.given=['f(x)='+q.f,'g(x)='+q.g];q.prompt='State a and describe the vertical scaling and reflection.';number('a','a',aa);choice('sc','Vertical scaling',Math.abs(aa)>1?'stretch':'shrink',['stretch','shrink']);number('factor','Vertical scale factor',Math.abs(aa));choice('reflect','Reflection','x-axis',['none','x-axis']);q.solution=['a = '+aa,desc(aa,0,0)];q.explanation='Use the magnitude of a for the vertical scale factor. A negative a also changes every output sign.';}
 else if(slot===2||slot===3){const aa=slot===2?1:-[.25,.5][int(0,1)];q.f=slot===2?'abs(x)':'x^2';q.g=slot===2?'abs('+input(h)+')'+plus(k):aa+'*x^2';q.given=['f(x)='+q.f,'g(x)='+q.g];q.plot=true;q.prompt='Graph f and g in Desmos. Enter three distinct exact points on EACH graph as (x,y), including each vertex. Your functions in Desmos and the points are checked.';for(const name of ['f','g'])for(let j=0;j<3;j++)q.fields.push({id:name+j,label:name+' point '+(j+1),type:'curvePoint',curve:name});q.solution=['f: (-2, '+(slot===2?2:4)+'), (0, 0), (2, '+(slot===2?2:4)+')',slot===2?'g: ('+(h-1)+', '+(k+1)+'), ('+h+', '+k+'), ('+(h+1)+', '+(k+1)+')':'g: (-2, '+(4*aa)+'), (0, 0), (2, '+(4*aa)+')'];q.vertex={f:[0,0],g:slot===2?[h,k]:[0,0]};q.explanation=slot===2?'Translate every parent point by the same horizontal and vertical amounts. The vertex moves from (0,0) to ('+h+','+k+').':'Keep the x-coordinate. Multiply each parent y-coordinate by '+aa+'. This shrinks the outputs and reverses their signs.';}
 else if(slot===4){q.f='abs(x)';q.g='abs('+input(h)+')'+plus(k);q.graph=true;q.prompt='The dashed graph is f and the solid graph is g. Write g(x).';eq('equation','g(x) =',q.g);q.solution=['g(x)='+q.g];q.explanation='The parent vertex (0,0) moves to ('+h+','+k+'). Put the horizontal change inside and the vertical change outside.';}
 else if(slot===5){q.f=m+'*x'+plus(c);q.g='-f(x)';q.given=['f(x)='+q.f];q.prompt='Reflect the entire graph of f over the x-axis. Write g(x), evaluate f(2), and give the matching point on g.';eq('equation','g(x) =',q.g);number('value','f(2)',2*m+c);point('point','Matching point on g',[2,-(2*m+c)]);q.solution=['g(x)='+(-m)+'*x'+plus(-c),'f(2) = '+(2*m+c),'Matching point: (2, '+(-(2*m+c))+')'];q.explanation='Multiply the ENTIRE old output by -1, including its constant term. A point (x,y) becomes (x,-y).';}
 else if(slot===6){q.f='.5*(x'+plus(u)+')^2';q.g='f('+input(h)+')';q.given=['f(x)='+q.f];q.prompt='Translate the GIVEN graph '+Math.abs(h)+' units '+(h<0?'left.':'right.')+' Write g in f-notation and also as an explicit equation.';eq('notation','g(x) in f-notation',q.g,true);eq('equation','Explicit g(x) =','.5*(x'+plus(u-h)+')^2');q.solution=['g(x)='+q.g,'g(x)=.5*(x'+plus(u-h)+')^2'];q.explanation='Replace every x in the given f by '+input(h)+', then combine the constants inside the square. Keep the existing shift and multiplier.';}
 else if(slot===7){q.f='(x'+plus(u)+')^2'+plus(v);q.g='f(x)'+plus(k);q.given=['f(x)='+q.f];q.prompt='Translate the GIVEN graph '+Math.abs(k)+' units '+(k<0?'down.':'up.')+' Write g(x).';eq('equation','g(x) =',q.g);q.solution=['g(x)=(x'+plus(u)+')^2'+plus(v+k)];q.explanation='Add '+k+' to the entire output. Combine it with the old outside constant '+v+'; keep the inside expression.';}
 else if(slot===8){const factor=[.25,.5][int(0,1)],b=int(2,5)*4,d=sign()*int(1,5)*4;q.f=b+'*x'+plus(d);q.g=factor+'*f(x)';q.given=['f(x)='+q.f];q.prompt='Apply a vertical shrink by '+factor+'. Write g(x).';eq('equation','g(x) =',q.g);q.solution=['g(x)='+factor+'*('+q.f+')','g(x)='+(factor*b)+'*x'+plus(factor*d)];q.explanation='Multiply BOTH terms of the old function by '+factor+'. The constant is part of the output too.';}
 else if(slot===9){q.g=a+'*abs('+input(h)+')'+plus(k);q.given=['f(x)=abs(x)'];q.prompt='Reflect over the x-axis and stretch vertically by '+stretch+'. Then translate '+Math.abs(h)+' units '+(h<0?'left':'right')+' and '+Math.abs(k)+' units '+(k<0?'down.':'up.')+' Write g, its vertex, and one other exact point.';eq('equation','g(x) =',q.g);point('vertex','Vertex',[h,k]);q.fields.push({id:'other',label:'Another exact point (x,y)',type:'curvePoint',curve:'g',exclude:[h,k]});q.solution=['g(x)='+q.g,'Vertex: ('+h+','+k+')','Another point: ('+(h+1)+','+(a+k)+')'];q.explanation='Put the signed multiplier before the absolute value. The vertex is ('+h+','+k+'). One unit from that vertex changes the output by '+a+'.';}
 else if(slot===10){q.g=a+'*f('+input(h)+')'+plus(k);q.given=['g(x)='+q.g];q.prompt='Describe all transformations from f to g. The point ('+u+','+v+') lies on f. Give its matching point on g.';changes(a,h,k);point('point','Matching point on g',[u+h,a*v+k]);q.solution=[desc(a,h,k),'Matching point: ('+(u+h)+','+(a*v+k)+')'];q.explanation='The new coordinates are x+h and a*y+k. Scale/reflect the output BEFORE adding the vertical shift.';}
 else if(slot===11){const aa=[.25,.5][int(0,1)];q.f='x^2';q.g=aa+'*('+input(h)+')^2'+plus(k);q.given=['f(x)=x^2','g(x)='+q.g];q.prompt='A student says the graph moves '+(h<0?'right ':'left ')+Math.abs(h)+' and has a vertical stretch by '+1/aa+'. Correct the description by giving ALL transformations from f to g.';changes(aa,h,k);q.solution=[desc(aa,h,k)];q.explanation='The student reversed the inside shift and the scale factor. Read x-h and use the coefficient itself as the vertical scale factor.';}
 else if(slot===12){const j=int(0,4);q.f=[String(c),'x','abs(x)','x^2','x^3'][j];q.g=q.f;q.graph=true;q.onlyFamily=true;q.prompt='Name the function family shown in the graph.';choice('family','Function family',families[j],families);q.solution=[families[j]];q.explanation='Recognize the parent shape: horizontal line, line, V, parabola, or cubic S-curve.';}
 else if(slot===13){q.f='x^2';q.g='('+input(h)+')^2'+plus(k);q.given=['f(x)=x^2'];q.prompt='Translate '+Math.abs(h)+' units '+(h<0?'left':'right')+' and '+Math.abs(k)+' units '+(k<0?'down.':'up.')+' Write g(x) and its vertex.';eq('equation','g(x) =',q.g);point('vertex','Vertex',[h,k]);q.solution=['g(x)='+q.g,'Vertex: ('+h+','+k+')'];q.explanation='The quadratic parent has vertex (0,0). Translating it gives vertex ('+h+','+k+') and the squared input '+input(h)+'.';}
 else {const aa=rand()<.5?-shrink:stretch;q.f='x^2';q.g=aa+'*('+input(h)+')^2'+plus(k);q.given=['f(x)=x^2','g(x)='+q.g];q.prompt='Describe ALL transformations from f to g.';changes(aa,h,k);q.solution=[desc(aa,h,k)];q.explanation='Use the signed outside coefficient for reflection and vertical scaling. Read the inside shift from x-h; the last constant is the vertical shift.';}
 q.promptEs=[
 'Nombra la familia de funciones de cada ecuación.',
 'Indica a y describe la escala vertical y la reflexión.',
 'Grafica f y g en Desmos. Escribe tres puntos exactos distintos en CADA gráfica como (x,y), incluyendo cada vértice. Se comprueban las funciones y los puntos.',
 'Grafica f y g en Desmos. Escribe tres puntos exactos distintos en CADA gráfica como (x,y), incluyendo cada vértice. Se comprueban las funciones y los puntos.',
 'La gráfica discontinua es f y la continua es g. Escribe g(x).',
 'Refleja toda la gráfica de f sobre el eje x. Escribe g(x), evalúa f(2) y da el punto correspondiente en g.',
 'Traslada la gráfica DADA '+Math.abs(h)+' unidades a la '+(h<0?'izquierda':'derecha')+'. Escribe g con notación f y también como ecuación explícita.',
 'Traslada la gráfica DADA '+Math.abs(k)+' unidades hacia '+(k<0?'abajo':'arriba')+'. Escribe g(x).',
 'Aplica una compresión vertical por '+q.g.split('*')[0]+' al resultado completo de f. Escribe g(x).',
 'Refleja sobre el eje x y estira verticalmente por '+stretch+'. Después traslada '+Math.abs(h)+' unidades a la '+(h<0?'izquierda':'derecha')+' y '+Math.abs(k)+' unidades hacia '+(k<0?'abajo':'arriba')+'. Escribe g, su vértice y otro punto exacto.',
 'Describe todas las transformaciones de f a g. El punto ('+u+','+v+') está en f. Da su punto correspondiente en g.',
 'Un estudiante invierte la dirección horizontal y dice que el factor es un estiramiento por '+(1/parseFloat(q.g))+'. Corrige la descripción indicando TODAS las transformaciones de f a g.',
 'Nombra la familia de funciones que muestra la gráfica.',
 'Traslada '+Math.abs(h)+' unidades a la '+(h<0?'izquierda':'derecha')+' y '+Math.abs(k)+' unidades hacia '+(k<0?'abajo':'arriba')+'. Escribe g(x) y su vértice.',
 'Describe TODAS las transformaciones de f a g.'
 ][slot];
 q.explanationEs=[
 'Los multiplicadores y las traslaciones no cambian la familia. Identifica la constante, x, el valor absoluto, el cuadrado o el cubo.',
 'La magnitud de a es el factor de escala vertical. Si a es negativo, cambia también el signo de cada resultado.',
 'Traslada todos los puntos de la función original la misma distancia horizontal y vertical. Compara los vértices.',
 'Conserva x. Multiplica cada coordenada y por el coeficiente de g. Los resultados se comprimen y cambian de signo.',
 'Compara el vértice original con el nuevo. La traslación horizontal va dentro y la vertical fuera.',
 'Multiplica TODO el resultado anterior por -1, incluyendo la constante. El punto (x,y) se convierte en (x,-y).',
 'Sustituye cada x en la función dada por la nueva entrada. Combina las constantes dentro del cuadrado y conserva el multiplicador.',
 'Suma la traslación vertical al resultado completo. Combínala con la constante anterior; conserva la expresión interior.',
 'Multiplica AMBOS términos por el factor indicado. La constante también es parte del resultado.',
 'El multiplicador con signo va antes del valor absoluto. Primero refleja y escala; después traslada.',
 'Las nuevas coordenadas son x+h y a*y+k. Escala y refleja ANTES de sumar la traslación vertical.',
 'El estudiante invirtió la dirección horizontal y confundió el factor de escala. Lee x-h y usa el coeficiente como factor vertical.',
 'Reconoce la forma original: recta horizontal, recta, V, parábola o curva cúbica.',
 'El vértice original es (0,0). La nueva expresión usa x-h dentro del cuadrado y k fuera.',
 'El coeficiente exterior determina la escala vertical y la reflexión. Lee el desplazamiento interior como x-h y la última constante como k.'
 ][slot];
 return q;
}
const order=[0,5,2,12,6,1,8,3,10,4,13,7,11,9,14];
root.TransformationReview={titles:order.map(i=>titles[i]),generate:(position,version,seed)=>({...generate(order[position],version,seed),position})};
})(typeof window==='undefined'?globalThis:window);
