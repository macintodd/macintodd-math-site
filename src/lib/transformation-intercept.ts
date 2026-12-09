export const interceptTitle='Transformation Intercept'
export const interceptSkill='Write translations of quadratic and absolute-value functions to place their vertex at a specified point.'
export const interceptInfo=[{label:'Skills',value:'Aim quadratic and absolute-value functions using vertical, horizontal and combined translations.'},{label:'Scoring',value:'Ten targets, one point per interception. Unlimited equation corrections before the target reaches the marked point.'},{label:'Special Features',value:'Timed laser interception, three speeds, pause, custom keypad, seven-day local resume and a named completion record.'}] as const
export type Target={family:'square'|'abs';h:number;k:number}
export function targetFor(round:number,seed:number):Target{let n=Math.imul(seed+round*7919,16807)>>>0;n=Math.imul(n^(n>>>16),0x7feb352d)>>>0;return {family:n%2?'square':'abs',h:round<3?0:(n>>>4)%9-4||2,k:round>=3&&round<6?0:(n>>>12)%9-4||-2}}
export const valueAt=(q:Target,x:number)=>q.family==='square'?(x-q.h)**2+q.k:Math.abs(x-q.h)+q.k
export function targetFormula(q:Target){const x=q.h>0?`x-${q.h}`:q.h<0?`x+${-q.h}`:'x';return (q.family==='square'?q.h?`(${x})^2`:'x^2':`abs(${x})`)+(q.k>0?`+${q.k}`:q.k<0?`${q.k}`:'')}
export function targetLatex(q:Target){const x=q.h>0?`x-${q.h}`:q.h<0?`x+${-q.h}`:'x';return (q.family==='square'?q.h?`(${x})^2`:'x^2':`\\left|${x}\\right|`)+(q.k>0?`+${q.k}`:q.k<0?`${q.k}`:'')}
/** Restricted arithmetic parser: no executable user input. */
export function expressionValue(source:string,x:number,family:Target['family']):number{
 const s=source.replace(/^\s*g\s*\(\s*x\s*\)\s*=/i,'').replace(/−/g,'-').replace(/²/g,'^2').replace(/\s/g,'');if(!s||s.length>150)throw Error('Write an expression first.')
 const ts=s.match(/\d*\.\d+|\d+|abs|[xf()+\-*/^|]/g)||[];if(ts.join('')!==s)throw Error('Use numbers, x, f(x), powers, parentheses or absolute value.')
 let i=0
 function add():number{let a=mul();while(ts[i]==='+'||ts[i]==='-'){const op=ts[i++],b=mul();a=op==='+'?a+b:a-b}return a}
 function mul():number{let a=unary();while(ts[i]==='*'||ts[i]==='/'||/^(?:\d|\.|x|f|abs|\()/.test(ts[i]||'')){const op=ts[i]==='*'||ts[i]==='/'?ts[i++]:'*',b=unary();a=op==='*'?a*b:a/b}return a}
 function unary():number{if(ts[i]==='-'){i++;return -unary()}if(ts[i]==='+'){i++;return unary()}let a=atom();if(ts[i]==='^'){i++;a=a**unary()}return a}
 function atom():number{const t=ts[i++];if(t==='x')return x;if(/^\d|^\./.test(t||''))return Number(t);if(t==='('){const a=add();if(ts[i++]!==')')throw Error('Check the parentheses.');return a}if(t==='|'){const a=add();if(ts[i++]!=='|')throw Error('Close the absolute-value bars.');return Math.abs(a)}if(t==='f'||t==='abs'){if(ts[i++]!=='(')throw Error('Use parentheses after f or abs.');const a=add();if(ts[i++]!==')')throw Error('Check the parentheses.');return t==='abs'?Math.abs(a):family==='square'?a*a:Math.abs(a)}throw Error('Complete the expression.')}
 const a=add();if(i!==ts.length||!Number.isFinite(a))throw Error('Check the expression.');return a
}
export function equationMatches(source:string,q:Target){return [-7,-4.5,-2,0,.75,2,4.5,7].every(x=>Math.abs(expressionValue(source,x,q.family)-valueAt(q,x))<1e-7)}
