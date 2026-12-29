// Shared by the ACT Pro tests: evaluates the printed TeX, so answers are recomputed from what students see.
import assert from 'node:assert/strict'
/** Small TeX calculator: + − × ÷, powers, fractions, roots, |…|, implied multiplication. -x^2 means -(x^2). */
function parse(tex){
 const t=tex.replace(/\\left|\\right|\\ /g,'').match(/\\[a-z]+|\\%|\d+(?:\.\d+)?|[a-zA-Z]|[-+*(){}^|]/g)??[];let i=0
 const eat=c=>{assert.equal(t[i],c,`${tex} at ${i}`);i++},inside=(open,close)=>{eat(open);const v=sum();eat(close);return v}
 const atom=()=>{const c=t[i]
  if(c==='(')return inside('(',')');if(c==='{')return inside('{','}');if(c==='|'){const v=inside('|','|');return o=>Math.abs(v(o))}
  i++;if(c==='\\frac'){const a=atom(),b=atom();return o=>a(o)/b(o)}if(c==='\\sqrt'){const a=atom();return o=>Math.sqrt(a(o))}
  if(/^\d/.test(c??'')){const n=Number(c);return ()=>n}assert(/^[a-zA-Z]$/.test(c??''),`${tex}: ${c}`);return o=>{assert(c in o,`${c} in ${tex}`);return o[c]}}
 const power=()=>{let a=atom();if(t[i]==='^'){i++;const b=atom(),a0=a;a=o=>a0(o)**b(o)}while(t[i]==='\\%'){i++;const a0=a;a=o=>a0(o)/100}return a}
 const signed=()=>{if(t[i]==='-'){i++;const a=signed();return o=>-a(o)}return power()}
 const product=()=>{let a=signed();for(;;){const c=t[i],a0=a;if(c==='\\cdot'||c==='*'){i++;const b=signed();a=o=>a0(o)*b(o)}else if(c==='\\div'){i++;const b=signed();a=o=>a0(o)/b(o)}else if(c&&/^(\(|\\frac|\\sqrt|\d|[a-zA-Z]$)/.test(c)){const b=power();a=o=>a0(o)*b(o)}else return a}}
 function sum(){let a=product();for(;;){const c=t[i],a0=a;if(c==='+'||c==='-'){i++;const b=product();a=c==='+'?o=>a0(o)+b(o):o=>a0(o)-b(o)}else return a}}
 const v=sum();assert.equal(i,t.length,`unread TeX in ${tex}`);return v
}
const cache=new Map()
/** calc('2x+1',{x:3}) → 7 */
export const calc=(tex,vars={})=>{let f=cache.get(tex);if(!f)cache.set(tex,f=parse(tex));return f(vars)}
