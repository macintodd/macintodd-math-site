/** Small original single-line pen alphabet. Paths are centerlines, not traced font outlines. */
export type PenStroke={d:string;x:number;y:number;sx:number;sy:number}
export type PenBox={width:number;above:number;below:number;strokes:PenStroke[]}
export type MathNode={tag:string;text:string;attrs:Record<string,string>;children:MathNode[]}
const font:Record<string,string[]>={
 '0':['M5 0C-1 0-1 14 5 14S11 0 5 0'],
 '1':['M2 3L5 0V14','M1 14H9'],
 '2':['M0 3C1-2 10-1 10 4C10 7 2 10 0 14H11'],
 '3':['M0 2C5-2 12 1 9 5L5 7C14 6 12 16 1 13'],
 '4':['M8 14V0L0 9H11'],
 '5':['M10 0H1L0 6C12 2 14 16 0 13'],
 '6':['M9 0C1-1-2 13 4 14C12 17 13 3 2 6'],
 '7':['M0 0H11L3 14'],
 '8':['M5 7C-4 3 2-3 8 1C15 7-4 6 0 12C4 18 16 12 5 7'],
 '9':['M9 8C-1 13-3-2 5 0C13-2 12 12 3 14'],
 a:['M9 6C1 0-3 14 4 14C9 14 10 7 9 5L9 14'],
 b:['M1 0V14','M1 8C6 0 14 6 9 12C5 17 1 13 1 10'],
 c:['M10 6C1 1-3 13 4 14L10 12'],
 d:['M9 6C1 0-3 14 4 14C9 14 10 7 9 5V0L9 14'],
 e:['M0 9H10C10 1-2 3 0 11C2 16 7 15 11 12'],
 f:['M3 18V4C3-1 8-1 10 1','M0 6H9'],
 g:['M9 6C1 0-3 14 4 14C9 14 10 7 9 5V16C9 21 1 21 0 17'],
 h:['M1 0V14','M1 10C3 2 10 2 10 10V14'],
 'ı':['M5 6V14'],
 i:['M5 6V14','M5 1L5.1 1.1'],
 j:['M7 6V17C7 21 0 20 0 16','M7 1L7.1 1.1'],
 k:['M1 0V14','M10 5L2 10L11 14'],
 l:['M4 0C0 8 1 15 8 14'],
 m:['M0 5V14V8C2 3 6 4 6 9V14V8C8 3 12 4 12 9V14'],
 n:['M1 5V14V9C3 3 11 3 11 9V14'],
 o:['M5 5C-2 4-2 15 5 14C13 15 13 4 5 5'],
 p:['M1 5V20','M1 9C5 2 12 4 10 10C8 16 1 15 1 10'],
 q:['M9 6C1 0-3 14 4 14C9 14 10 7 9 5V20L12 18'],
 r:['M1 5V14V9C3 4 7 3 11 6'],
 s:['M10 6C3 1-4 8 5 9C15 11 7 17 0 13'],
 t:['M4 1V11C4 15 8 15 10 12','M0 6H10'],
 u:['M1 5V10C0 17 9 15 10 9V5V14'],
 v:['M0 5L5 14L11 5'],
 w:['M0 5L3 14L6 7L9 14L12 5'],
 x:['M0 5L11 14','M10 5L0 14'],
 y:['M0 5L5 14','M11 5L3 20'],
 z:['M0 5H10L0 14H11'],
 A:['M0 14L5 0L11 14','M2 9H9'], B:['M1 14V0C14-2 13 8 2 7C15 5 16 17 1 14'],
 C:['M11 2C-3-6-4 20 11 12'], D:['M1 14V0C16-2 16 17 1 14'],
 E:['M11 0H1V14H11','M1 7H9'], F:['M11 0H1V14','M1 7H9'],
 G:['M11 2C-3-6-4 20 11 12V8H6'], H:['M1 0V14','M11 0V14','M1 7H11'],
 I:['M1 0H9','M5 0V14','M1 14H9'], J:['M1 0H10V10C11 17 0 16 0 10'],
 K:['M1 0V14','M11 0L1 8L12 14'], L:['M1 0V14H11'],
 M:['M0 14V0L6 9L12 0V14'], N:['M1 14V0L11 14V0'],
 O:['M5 0C-3-1-3 15 5 14C14 15 14-1 5 0'], P:['M1 14V0C15-3 15 9 1 8'],
 Q:['M5 0C-3-1-3 15 5 14C14 15 14-1 5 0','M7 11L12 16'],
 R:['M1 14V0C15-3 15 9 1 8','M6 8L12 14'], S:['M11 2C2-5-5 6 6 7C18 10 6 20 0 12'],
 T:['M0 0H12','M6 0V14'], U:['M0 0V9C-1 17 12 17 12 9V0'], V:['M0 0L6 14L12 0'],
 W:['M0 0L3 14L6 5L9 14L12 0'], X:['M0 0L12 14','M12 0L0 14'],
 Y:['M0 0L6 8L12 0','M6 8V14'], Z:['M0 0H12L0 14H12'],
 '+':['M0 7H12','M6 1V13'], '-':['M0 7H12'], '−':['M0 7H12'], '=':['M0 4H12','M0 10H12'],
 '<':['M11 1L0 7L11 13'], '>':['M0 1L11 7L0 13'],
 '≤':['M11 0L0 6L11 12','M0 15H12'], '≥':['M0 0L11 6L0 12','M0 15H12'],
 '≠':['M0 4H12','M0 10H12','M10 0L2 14'],
 '±':['M0 5H12','M6 0V10','M0 14H12'],
 '∞':['M6 7C-3-5-6 19 6 7C18-5 21 19 6 7'],
 '→':['M0 7H16L11 2','M16 7L11 12'], '⇒':['M0 5H15','M0 9H15','M10 0L18 7L10 14'],
 '⟹':['M0 5H15','M0 9H15','M10 0L18 7L10 14'],
 '⇔':['M6 0L0 7L6 14','M1 5H19','M1 9H19','M14 0L20 7L14 14'],
 '⟺':['M6 0L0 7L6 14','M1 5H19','M1 9H19','M14 0L20 7L14 14'],
 '∪':['M0 1V8C0 17 12 17 12 8V1'],
 '∈':['M12 1C-3-2-3 16 12 13','M0 7H11'], '∉':['M12 1C-3-2-3 16 12 13','M0 7H11','M11-1L2 16'],
 '≈':['M0 4C4-1 8 9 12 4','M0 10C4 5 8 15 12 10'],
 '∼':['M0 7C4 2 8 12 12 7'], '⋅':['M5 7L5.2 7.2'], '·':['M5 7L5.2 7.2'], '×':['M1 2L11 12','M11 2L1 12'],
 '(' :['M7-1C0 1 0 13 7 16'], ')':['M0-1C7 1 7 13 0 16'],
 '[':['M8-1H1V16H8'], ']':['M0-1H7V16H0'],
 '{':['M9-1C2-2 6 6 0 7C6 8 2 16 9 16'], '}':['M0-1C7-2 3 6 9 7C3 8 7 16 0 16'],
 ',':['M5 13L3 17'], '.':['M4 14L4.2 14.2'], ':':['M4 5L4.2 5.2','M4 12L4.2 12.2'],
 ';':['M4 5L4.2 5.2','M5 12L3 17'], '/':['M10-1L0 16'],
 '˜':['M0 4Q3 0 6 4T12 4'], 'ˊ':['M3 5L9 0'], 'ˋ':['M3 0L9 5'], '´':['M3 5L9 0'], '¨':['M3 3L3.1 3.1','M9 3L9.1 3.1'], '^':['M0 5L5 0L10 5'], '¯':['M0 0H11'], '‾':['M0 0H11'], '_':['M0 14H11'], 'Δ':['M0 14L6 0L12 14Z'],
 '…':['M0 13L.2 13.2','M5 13L5.2 13.2','M10 13L10.2 13.2'],
 '′':['M5 0L3 5'], '|':['M5-2V17'], '!':['M5 0V9','M5 14L5.2 14.2'],
}
const blank=(width=0):PenBox=>({width,above:15,below:5,strokes:[]})
function shift(b:PenBox,x:number,y:number,sx=1,sy=sx):PenStroke[]{return b.strokes.map(p=>({...p,x:p.x*sx+x,y:p.y*sy+y,sx:p.sx*sx,sy:p.sy*sy}))}
function glyph(char:string):PenBox|null{
 if(/[\s\u2061\u2062\u200b]/u.test(char))return blank(/[\u2061\u2062\u200b]/u.test(char)?0:5)
 const [base,...marks]=font[char]?[char]:[...char.normalize('NFD')],lines=font[base];if(!lines)return null
 const width=/[ilj.,:;!′]/.test(base)?8:/[→⇒⟹]/.test(base)?21:/[⇔⟺]/.test(base)?23:base==='∞'?20:14
 const strokes:PenStroke[]=lines.map(d=>({d,x:0,y:-14,sx:1,sy:1}))
 for(const mark of marks){const d=mark==='\u0301'?'M5-3L8-6':mark==='\u0300'?'M8-3L5-6':mark==='\u0303'?'M2-4Q4-7 6-4T10-4':mark==='\u0308'?'M3-4L3.1-4.1M8-4L8.1-4.1':null;if(!d)return null;strokes.push({d,x:0,y:-14,sx:1,sy:1})}
 return {width,above:marks.length?21:16,below:/[gjpqy]/.test(base)?7:4,strokes}
}
function textBox(value:string):PenBox|null{let x=0,above=0,below=0;const strokes:PenStroke[]=[];for(const char of value){const b=glyph(char);if(!b)return null;strokes.push(...shift(b,x,0));x+=b.width;above=Math.max(above,b.above);below=Math.max(below,b.below)}return {width:x,above,below,strokes}}
function row(boxes:PenBox[]):PenBox{let x=0;const strokes:PenStroke[]=[];for(const b of boxes){strokes.push(...shift(b,x,0));x+=b.width+1}return{width:Math.max(0,x-1),above:Math.max(0,...boxes.map(b=>b.above)),below:Math.max(0,...boxes.map(b=>b.below)),strokes}}
const numericSpace=(s='')=>{const n=parseFloat(s);return Number.isFinite(n)?Math.max(0,Math.min(80,n*(s.includes('em')?14:1))):4}
/** Layout a safe MathML tree generated by KaTeX. Unsupported structures use the normal LaTeX fallback. */
export function penLayout(n:MathNode):PenBox|null{
 const kids=n.children.filter(c=>c.tag!=='annotation'),boxes=()=>kids.map(penLayout)
 if(['mi','mn','mo','mtext'].includes(n.tag))return textBox(n.text)
 if(n.tag==='mspace')return blank(numericSpace(n.attrs.width))
 if(n.tag==='annotation')return blank()
 if(n.tag==='mphantom'){const b=kids[0]&&penLayout(kids[0]);return b?{...b,strokes:[]}:blank()}
 if(n.tag==='mfrac'){
  const [a,b]=boxes();if(!a||!b)return null;const scale=.82,w=Math.max(a.width,b.width)*scale+10,ay=-12-a.below*scale,by=-1+b.above*scale
  return{width:w,above:-ay+a.above*scale,below:by+b.below*scale,strokes:[...shift(a,(w-a.width*scale)/2,ay,scale),{d:`M1-7H${w-1}`,x:0,y:0,sx:1,sy:1},...shift(b,(w-b.width*scale)/2,by,scale)]}
 }
 if(['msup','msub','msubsup'].includes(n.tag)){
  const bs=boxes(),base=bs[0],sub=n.tag==='msub'||n.tag==='msubsup'?bs[1]:null,sup=n.tag==='msup'?bs[1]:n.tag==='msubsup'?bs[2]:null;if(!base||bs.some(b=>!b))return null
  const sc=.62,x=base.width+1,sy=-base.above+3,dy=base.below+7
  return{width:x+Math.max(sub?.width??0,sup?.width??0)*sc,above:Math.max(base.above,sup?-sy+sup.above*sc:0),below:Math.max(base.below,sub?dy+sub.below*sc:0),strokes:[...base.strokes,...(sup?shift(sup,x,sy,sc):[]),...(sub?shift(sub,x,dy,sc):[])]}
 }
 if(['munder','mover','munderover'].includes(n.tag)){
  const bs=boxes(),base=bs[0];if(!base||bs.some(b=>!b))return null
  const under=n.tag==='munder'||n.tag==='munderover'?bs[1]:null,over=n.tag==='mover'?bs[1]:n.tag==='munderover'?bs[2]:null,sc=.62
  const w=Math.max(base.width,(under?.width??0)*sc,(over?.width??0)*sc),uy=base.below+5+(under?.above??0)*sc,oy=-base.above-5-(over?.below??0)*sc
  const lineUnder=n.tag==='munder'&&['¯','_','‾'].includes(kids[1]?.text),lineOver=n.tag==='mover'&&['¯','_','‾'].includes(kids[1]?.text)
  return{width:w,above:over?-oy+over.above*sc:base.above,below:under?uy+under.below*sc:base.below,strokes:[...shift(base,(w-base.width)/2,0),...(under?lineUnder?[{d:`M0 ${base.below+3}H${w}`,x:0,y:0,sx:1,sy:1}]:shift(under,(w-under.width*sc)/2,uy,sc):[]),...(over?lineOver?[{d:`M0 ${-base.above-3}H${w}`,x:0,y:0,sx:1,sy:1}]:shift(over,(w-over.width*sc)/2,oy,sc):[])]}
 }
 if(n.tag==='mtable'){
  const rows=kids.map(r=>r.children.map(penLayout));if(rows.some(r=>r.some(b=>!b)))return null
  const widths=Array.from({length:Math.max(0,...rows.map(r=>r.length))},(_,i)=>Math.max(0,...rows.map(r=>r[i]?.width??0))),align=(n.attrs.columnalign??'center').split(' ')
  let y=0;const strokes:PenStroke[]=[]
  for(const r of rows){const above=Math.max(0,...r.map(b=>b!.above)),below=Math.max(0,...r.map(b=>b!.below));y+=above;let x=0;for(let i=0;i<r.length;i++){const b=r[i]!,a=align[i]??align[0];strokes.push(...shift(b,x+(a==='right'?widths[i]-b.width:a==='left'?0:(widths[i]-b.width)/2),y));x+=widths[i]+8}y+=below+7}
  const height=Math.max(0,y-7),baseline=height/2+5;return{width:widths.reduce((a,b)=>a+b,0)+Math.max(0,widths.length-1)*8,above:baseline,below:height-baseline,strokes:strokes.map(p=>({...p,y:p.y-baseline}))}
 }
 if(['math','semantics','mrow','mstyle','mpadded','mtd','mtr'].includes(n.tag)){
  const bs=boxes();if(bs.some(b=>!b))return null
  // Stretch braces/parentheses beside a tall fraction, array or piecewise expression.
  const height=Math.max(20,...bs.map(b=>b!.above+b!.below));return row(bs.map((b,i)=>{if(kids[i]?.tag==='mo'&&kids[i].attrs.stretchy==='true'&&/[()[\]{}|]/.test(kids[i].text)&&height>25){const sy=height/20;return{...b!,above:b!.above*sy,below:b!.below*sy,strokes:shift(b!,0,0,1,sy)}}return b!}))
 }
 return null
}
