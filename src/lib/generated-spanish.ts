// Spanish for generated question text (PreACT rounds 3+). Generators call es(english, spanish) as they build a sentence;
// the whole line and each prose piece between $…$ math are remembered, because the bilingual page translates one text
// node at a time (math is skipped). Both versions must contain the same math pieces in the same order.
const key=(s:string)=>s.replace(/&amp;/g,'&').replace(/\s+/g,' ').trim().toLowerCase()
const clean=(s:string)=>s.replace(/\s+/g,' ').trim()
const table=new Map<string,string>()
export function es(english:string,spanish:string):string{
 const a=english.split('$'),b=spanish.split('$')
 if(a.length!==b.length)throw Error('Spanish needs the same math pieces: '+english)
 table.set(key(english),clean(spanish))
 a.forEach((piece,i)=>{if(i%2===0&&/[a-z]{2}/i.test(piece))table.set(key(piece),clean(b[i]))})
 // **bold** words are their own text nodes on the page, so the pieces around them are remembered too.
 a.forEach((piece,i)=>{const x=piece.split('**'),y=b[i].split('**');if(i%2===0&&x.length>1&&x.length===y.length)x.forEach((t,j)=>{if(/[a-z]{2}/i.test(t))table.set(key(t),clean(y[j]))})})
 return english
}
/** Static rows: English<TAB>Spanish, one per line. */
export function esRows(rows:string){for(const line of rows.trim().split('\n')){const [en,sp]=line.split('\t');if(en&&sp)es(en,sp)}}
export const generatedSpanish=(body:string):string|undefined=>table.get(key(body))
