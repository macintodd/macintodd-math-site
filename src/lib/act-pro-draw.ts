// Drawings for ACT Pro Geometry and Statistics: plain lines, dots and labels in SVG units (y goes down).
// act-pro-geometry/Figure.tsx draws them. words: translated label; turn: reads upward beside an axis.
export type Pt=readonly [number,number]
export type GeoItem={t:'path';d:string;fill?:boolean;dash?:boolean;thin?:boolean;strong?:boolean}|{t:'dot';at:Pt;r?:number}|{t:'text';at:Pt;s:string;letter?:boolean;words?:boolean;turn?:boolean}
export type GeoFigure={w:number;h:number;alt:string;items:GeoItem[]}

const f=(n:number)=>n.toFixed(1),at=(q:Pt)=>`${f(q[0])} ${f(q[1])}`
export const add=(a:Pt,b:Pt,k=1):Pt=>[a[0]+b[0]*k,a[1]+b[1]*k]
const sub=(a:Pt,b:Pt):Pt=>[a[0]-b[0],a[1]-b[1]],unit=(a:Pt):Pt=>{const n=Math.hypot(...a)||1;return [a[0]/n,a[1]/n]}
const mid=(a:Pt,b:Pt):Pt=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
export const line=(pts:Pt[],more:Partial<Extract<GeoItem,{t:'path'}>>={},close=false):GeoItem=>({t:'path',d:'M'+pts.map(at).join('L')+(close?'Z':''),...more})
export const text=(p:Pt,s:string,letter=false):GeoItem=>({t:'text',at:p,s,letter})
export const oval=(c:Pt,rx:number,ry:number,more:Partial<Extract<GeoItem,{t:'path'}>>={}):GeoItem=>({t:'path',d:`M${f(c[0]-rx)} ${f(c[1])}a${f(rx)} ${f(ry)} 0 1 0 ${f(2*rx)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-2*rx)} 0Z`,...more})
/** Point on a circle; degrees go counterclockwise from the right. */
export const onCircle=(c:Pt,r:number,deg:number):Pt=>[c[0]+r*Math.cos(deg*Math.PI/180),c[1]-r*Math.sin(deg*Math.PI/180)]
export const arc=(c:Pt,r:number,from:number,to:number,more:Partial<Extract<GeoItem,{t:'path'}>>={},wedge=false):GeoItem=>({t:'path',d:`${wedge?`M${at(c)}L`:'M'}${at(onCircle(c,r,from))}A${f(r)} ${f(r)} 0 ${to-from>180?1:0} 0 ${at(onCircle(c,r,to))}${wedge?'Z':''}`,...more})
export const square=(corner:Pt,a:Pt,b:Pt,s=13):GeoItem=>{const u=unit(sub(a,corner)),v=unit(sub(b,corner)),p=add(corner,u,s);return line([p,add(p,v,s),add(corner,v,s)],{thin:true})}
/** Label beside a segment, on the side away from `from`. */
export const beside=(a:Pt,b:Pt,from:Pt,s:string,letter=false):GeoItem=>{const m=mid(a,b),d=unit(sub(b,a));let n:Pt=[-d[1],d[0]];if(n[0]*(m[0]-from[0])+n[1]*(m[1]-from[1])<0)n=[-n[0],-n[1]];return text(add(m,n,13+Math.abs(n[0])*Math.max(0,s.length*5-5)),s,letter)}
/** Label inside an angle, far enough from the corner to clear both sides, with a small arc. */
export function corner(v:Pt,a:Pt,b:Pt,s:string,letter=false):GeoItem[]{
 const u=unit(sub(a,v)),w=unit(sub(b,v)),half=Math.acos(Math.max(-1,Math.min(1,u[0]*w[0]+u[1]*w[1])))/2,dir=unit([u[0]+w[0],u[1]+w[1]]),r=20
 const p=add(v,u,r),q=add(v,w,r),turn=u[0]*w[1]-u[1]*w[0]>0?1:0
 return [{t:'path',d:`M${at(p)}A${r} ${r} 0 0 ${turn} ${at(q)}`,thin:true},text(add(v,dir,Math.max(r+15,(9+s.length*2.6)/Math.sin(half)+6)),s,letter)]
}
/** Fit math points (y up) into a box. */
export function fit(pts:Pt[],box:readonly [x:number,y:number,w:number,h:number]):Pt[]{
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),y1=Math.max(...ys),w=Math.max(...xs)-x0,h=y1-Math.min(...ys),k=Math.min(box[2]/w,box[3]/h)
 return pts.map(p=>[box[0]+(box[2]-w*k)/2+(p[0]-x0)*k,box[1]+(box[3]-h*k)/2+(y1-p[1])*k])
}
export type TriLabels={names?:readonly string[];sides?:readonly (string|undefined)[];angles?:readonly (string|undefined)[];right?:number}
/** Triangle with vertex names, side labels (side i is across from vertex i), angle labels and a right-angle square. */
export function triangle(v:Pt[],o:TriLabels):GeoItem[]{
 const c:Pt=[(v[0][0]+v[1][0]+v[2][0])/3,(v[0][1]+v[1][1]+v[2][1])/3],out:GeoItem[]=[line(v,{fill:true},true)],isLetter=(s:string)=>/^[a-z?]$/i.test(s)
 v.forEach((p,i)=>{const a=v[(i+1)%3],b=v[(i+2)%3],n=o.names?.[i],s=o.sides?.[i],g=o.angles?.[i]
  if(n)out.push(text(add(p,unit(sub(p,c)),15),n,true))
  if(s)out.push(beside(a,b,p,s,isLetter(s)))
  if(o.right===i)out.push(square(p,a,b));else if(g)out.push(...corner(p,a,b,g,isLetter(g)))})
 return out
}
/** Triangle points (y up) with angle A at the origin, angle B at the right end of the base. */
export const fromAngles=(A:number,B:number):Pt[]=>{const r=Math.PI/180,C=180-A-B,b=Math.sin(B*r)/Math.sin(C*r);return [[0,0],[1,0],[b*Math.cos(A*r),b*Math.sin(A*r)]]}
/** Triangle points (y up) from side lengths AB (base), BC, AC. */
export const fromSides=(AB:number,BC:number,AC:number):Pt[]=>{const x=(AB*AB+AC*AC-BC*BC)/(2*AB);return [[0,0],[AB,0],[x,Math.sqrt(AC*AC-x*x)]]}
