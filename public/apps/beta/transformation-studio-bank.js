/* Pure lesson bank. No student data, network requests, or executable answer evaluation. */
(function(root){
const horizontalHint='Opposite rule: subtract the distance from x to go right; add it to x to go left.';
const titles=['Vertical translations','Horizontal translations','Reflections over the x-axis','Vertical stretches & shrinks','Final challenge: transform a transformed function'];
const statements=['I know how to translate a function vertically by adding or subtracting a number!','I know how to translate a function horizontally by changing its input!','I know how to reflect a function over the x-axis by changing every output’s sign!','I know how to stretch or shrink a function vertically by multiplying every output!','I can transform a function that has already been transformed!'];
const input=h=>h>0?'x-'+h:h<0?'x+'+(-h):'x',plus=k=>k>0?'+'+k:k<0?String(k):'',coef=a=>a===1?'':a===-1?'-':Number.isInteger(a)?String(a):a===.5?'1/2':String(a);
function formula(family,a,h,k,symbolic=false){const core=symbolic?'f('+input(h)+')':family==='abs'?'abs('+input(h)+')':h?'('+input(h)+')^2':'x^2';return (coef(a)?coef(a)+(Math.abs(a)===1?'':'*'):'')+core+plus(k)}
function finalHint(q){const h=q.h??-3,a=q.a??-2,k=q.k??4;return 'First replace x with '+input(h)+' in the GIVEN f. Then multiply the entire result by '+a+' and '+(k>=0?'add '+k:'subtract '+(-k))+'.'}
function make(section,round,seed=1,written=false,position=0){
 let r=(Math.imul(seed+17,16807)+round*7919+section*104729)>>>0;r=Math.imul(r^(r>>>16),0x7feb352d);r=Math.imul(r^(r>>>15),0x846ca68b);r=(r^(r>>>16))>>>0;const sign=(n)=>((r>>>n)&1)?1:-1;
 let family=(r&2)?'abs':'square',a0=1,h0=0,k0=0,a=1,h=0,k=0;
 const n=2+(r%3),m=1+((r>>>4)%4);
 if(section===0)k=sign(3)*n;
 if(section===1){h=sign(5)*n;if(round>=2||written)k=sign(8)*m;}
 if(section===2){a=-1;if(round>=1||written){h0=sign(9)*m;k0=n;}if(round>=2||written)k=sign(11)*m;}
 if(section===3){a=(round%3===1?.5:2+(r%2))*((round>=2&&sign(7)<0)?-1:1);if(round>=1||written){h0=sign(8)*m;k0=2;}if(written){a0=2;k0=-2;h=sign(12)*2;k=3;}}
 if(section===4){family='abs';h0=2;k0=1;a=-2;h=-3;k=4;}
 if(written){
  if(section===0){family=position===2?'abs':position===0?'square':'abs';h0=position===2?3:0;k=position===0?n:position===1?-n:sign(3)*n;}
  if(section===1){k=position===2?sign(8)*m:0;h=position===0?n:position===1?-n:sign(5)*n;}
  if(section===2&&position===0){h0=0;k0=0;k=0;}
  if(section===2&&position===1)k=0;
  if(section===3&&position===0){a=2+(r%2);a0=1;h0=0;k0=0;h=0;k=0;}
  if(section===3&&position===1){a=.5;a0=1;h=0;k=0;}
 }
  if(section===4&&round!==99){h0=1+(r%4);k0=1+((r>>>4)%3);a=-(2+((r>>>7)%2));h=sign(9)*(2+((r>>>10)%3));k=sign(12)*(1+((r>>>13)%4));}
 const f=formula(family,a0,h0,k0),symbolic=formula(family,a,h,k,true),explicit=formula(family,a*a0,h0+h,a*k0+k);
 const pieces=[];if(a<0)pieces.push('reflect over the x-axis');if(Math.abs(a)!==1)pieces.push((Math.abs(a)>1?'stretch':'shrink')+' vertically by '+Math.abs(a));if(h)pieces.push('translate '+Math.abs(h)+' units '+(h<0?'left':'right'));if(k)pieces.push('translate '+Math.abs(k)+' units '+(k<0?'down':'up'));
 const direction=pieces.join(', then '),mode=round%2===0?'symbolic':'explicit';
 const changes=[[a,h,k],[-a,h,k],[a,-h,k],[a,h,-k],[1,h,k],[a,h+1,k],[a,h,k+1],[a,h+2,k-2]];
 const seen=new Set(),options=[];for(const [aa,hh,kk]of changes){const key=[aa*a0,h0+hh,aa*k0+kk].join(',');if(seen.has(key))continue;seen.add(key);options.push({value:mode==='symbolic'?formula(family,aa,hh,kk,true):formula(family,aa*a0,h0+hh,aa*k0+kk),correct:aa===a&&hh===h&&kk===k});if(options.length===4)break}
 const rotation=(r>>>15)%4;options.push(...options.splice(0,rotation));
 return {section,round,family,a0,h0,k0,a,h,k,f,symbolic,explicit,mode,options,direction,prompt:mode==='symbolic'?'Which expression gives g(x) in terms of f(x)?':'Which expression gives g(x) explicitly?',hint:section===0?'Add or subtract AFTER the whole function: this changes every output.':section===1?horizontalHint:section===2?'The minus sign changes the ENTIRE old output, including any constant already in f.':section===3?'Multiply the ENTIRE old output. Distribute to the outside constant too, then make the requested translations.':finalHint({a,h,k})};
}
const explore=[
 [
 {title:'Give Desmos a function',text:'In DESMOS, define f(x)=x² on line 1. The name f lets Desmos use the function again.',math:'f(x)=x^2',test:'parent'},
 {title:'A function is an input → output rule',text:'On line 2, type f(2). Desmos should show 4. That means the graph contains the point (2, 4).',math:'f(2)=4',test:'evaluate'},
 {title:'Make that ordered pair visible',text:'On line 3, type (2,4). Check the box next to Label.',math:'(2,4)',test:'point'},
 {title:'Make room for a new move',text:'Delete lines 2 and 3. Keep the definition f(x)=x² on line 1.',math:'f(x)=x^2',test:'clear'},
 {title:'Change every output',text:'On line 2, type f(x)+2. Then press Check answer.',math:'f(x)+2',test:'vertical-graph'},
 {title:'Same instruction. Different function.',text:'Change line 1 to f(x)=|x|. Keep f(x)+2 on line 2. The graph still moves up 2. Using f gives the same instruction for any given function.',math:'g(x)=f(x)+2',test:'swap'},
 {title:'Write the explicit formula',text:'On line 3, enter |x|+2. Then press Check answer.',math:'|x|+2',test:'explicit'},
 {title:'Three lines. Two ways to write the new function.',text:'Read the three lines. Then start the quick checks.',math:'g(x)=f(x)+2=|x|+2',test:'read',summary:true}
 ],
 [
 {title:'Change the input',text:'In DESMOS, define f(x)=x². On another line type f(x−3). Compare the vertices. How did the new graph move?',math:'f(x-3)',test:'horizontal',fields:true},
 {title:'Inside changes inputs. Outside changes outputs.',text:'Opposite rule: subtract the distance from x to go right; add it to x to go left. Keep vertical changes outside f.',math:'g(x)=f(x-h)+k',test:'read'}
 ],
 [
 {title:'Reflect an entire function',text:'In DESMOS, define f(x)=|x−1|+2. Graph −f(x). The old output f(0)=3 becomes −3. Choose the axis that the graph reflected over.',math:'g(x)=-f(x)',test:'reflection',fields:true},
 {title:'The constant is part of the old output',text:'The negative sign applies to everything in f: −(|x−1|+2)=−|x−1|−2. The +2 changes sign too.',math:String.raw`g(x)=-\left(|x-1|+2\right)=-|x-1|-2`,mathLines:[String.raw`g(x)=-\left(|x-1|+2\right)`,'g(x)=-|x-1|-2'],test:'read'}
 ],
 [
 {title:'Multiply the output',text:'In DESMOS, define f(x)=|x|. Graph 2f(x). At x=1, the old output is 1 and the new output is 2. Enter the new output.',math:'g(1)=2f(1)',test:'stretch',fields:true},
 {title:'A fraction makes a vertical shrink',text:'Replace line 2 with (1/2)f(x). At x=2 the old output is 2. What is the new output?',math:String.raw`g(2)=\frac{1}{2}f(2)`,test:'shrink',fields:true},
 {title:'Keep the whole old output together',text:'If f already has a constant, that constant gets multiplied too. A vertical shrink is a multiplier between 0 and 1. A negative multiplier also reflects over the x-axis.',math:'g(x)=af(x)',test:'read'}
 ]
];
root.TransformationStudio={horizontalHint,finalHint,titles,statements,make,explore,formula,written:(section,serial,seed,position)=>make(section,99+serial,seed, true,Math.min(2,position))};
})(typeof window==='undefined'?globalThis:window);
