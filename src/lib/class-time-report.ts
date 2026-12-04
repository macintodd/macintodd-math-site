/** School bell times transcribed from the teacher's supplied 2026–27 regular and early-release photos. */
export type ReportTiming={startedAt:number|null;endedAt:number}
export type BellPeriod={label:string;hour:string;start:number;end:number;lane?:number}
export const regularPeriods:BellPeriod[]=[
 {label:'0',hour:'0',start:435,end:480},{label:'1',hour:'1',start:490,end:522},
 {label:'2',hour:'2',start:526,end:571},{label:'3',hour:'3',start:575,end:620},
 {label:'4',hour:'4',start:624,end:669},
 {label:'5A',hour:'5',start:673,end:718,lane:1},{label:'6A',hour:'6',start:722,end:767,lane:1},
 {label:'5B',hour:'5',start:703,end:748,lane:2},{label:'6B',hour:'6',start:752,end:797,lane:2},
 {label:'7',hour:'7',start:801,end:846},{label:'8',hour:'8',start:850,end:895},{label:'9',hour:'9',start:905,end:960}
]
export const wednesdayPeriods:BellPeriod[]=[
 {label:'0',hour:'0',start:435,end:480},{label:'2',hour:'2',start:490,end:535},
 {label:'3',hour:'3',start:539,end:580},{label:'4',hour:'4',start:584,end:625},
 {label:'5A',hour:'5',start:629,end:670,lane:1},{label:'6A',hour:'6',start:674,end:715,lane:1},
 {label:'5B',hour:'5',start:659,end:700,lane:2},{label:'6B',hour:'6',start:704,end:745,lane:2},
 {label:'7',hour:'7',start:749,end:790},{label:'8',hour:'8',start:794,end:835},{label:'9',hour:'9',start:905,end:960}
]
export const periodsFor=(at:number)=>schoolParts(at).weekday==='Wed'?wednesdayPeriods:regularPeriods
const zone='America/Chicago'
export function schoolParts(at:number){const parts=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(at);const get=(key:string)=>parts.find(p=>p.type===key)?.value??'';return {day:`${get('year')}-${get('month')}-${get('day')}`,weekday:get('weekday'),minute:Number(get('hour'))*60+Number(get('minute'))+Number(get('second'))/60}}
export const schoolStamp=(at:number|null)=>at?new Intl.DateTimeFormat('en-US',{timeZone:zone,dateStyle:'medium',timeStyle:'medium'}).format(at):'Not recorded in this older session'
export function timingStatus(at:number,hour:string){const p=schoolParts(at);if(p.weekday==='Sat'||p.weekday==='Sun')return 'Outside regular school days';const periods=periodsFor(at).filter(v=>v.hour===hour&&(hour!=='6'||v.label==='6B'));if(hour==='5')return 'Lunch-period schedule not confirmed';return periods.some(v=>p.minute>=v.start&&p.minute<v.end)?'Within entered class hour':'Outside entered class hour — may be work completed outside class'}
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!))
/** One shared SVG is used by the reflection screen and the exported image. Separate days never share an elapsed-time arrow. */
export function classTimeSvg(timing:ReportTiming,hour:string,t:(s:string)=>string=s=>s){
 const {startedAt,endedAt}=timing,start=startedAt?schoolParts(startedAt):null,end=schoolParts(endedAt),different=!!start&&start.day!==end.day
 const days=different?[{at:startedAt!,markers:[{at:startedAt!,label:'Start',color:'#176b55',down:true}]} ,{at:endedAt,markers:[{at:endedAt,label:'End',color:'#a24b29',down:false}]}]:[{at:endedAt,markers:[...(startedAt?[{at:startedAt,label:'Start',color:'#176b55',down:true}]:[]),{at:endedAt,label:'End',color:'#a24b29',down:false}]}]
 const width=1380,height=130+days.length*270,parts:string[]=[];const text=(x:number,y:number,value:string,size=23,color='#172b4a',anchor='start')=>parts.push(`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" fill="${color}" text-anchor="${anchor}">${escape(value)}</text>`)
 text(12,30,t('Class-period timeline'),29);text(12,60,`${t('Entered class hour')}: ${hour} · America/Chicago`,21)
 days.forEach((day,i)=>{const p=schoolParts(day.at),top=120+i*270,wednesday=p.weekday==='Wed',weekend=['Sat','Sun'].includes(p.weekday),minutes=day.markers.map(m=>schoolParts(m.at).minute),lo=Math.min(435,Math.floor(Math.min(...minutes)/60)*60),hi=Math.max(960,Math.ceil(Math.max(...minutes)/60)*60+1),x=(min:number)=>20+(min-lo)/(hi-lo)*1340
 text(12,top-20,`${p.day} · ${t(weekend?'Outside regular school days':wednesday?'Wednesday early release':'Regular day')}`,23)
 parts.push(`<line x1="20" y1="${top+78}" x2="1360" y2="${top+78}" stroke="#496177" stroke-width="2"/>`)
 for(const v of periodsFor(day.at)){const y=top+44+(v.lane??0)*25,highlight=v.hour===hour&&(hour!=='6'||v.label==='6B');parts.push(`<rect x="${x(v.start)}" y="${y}" width="${x(v.end)-x(v.start)}" height="24" fill="${highlight?'#f6d884':'#e8edf2'}" stroke="${highlight?'#8a5b12':'#8193a5'}" stroke-width="1"/>`);text((x(v.start)+x(v.end))/2,y+18,v.label,17,'#172b4a','middle')}
 for(let min=Math.ceil(lo/60)*60;min<=hi;min+=60){parts.push(`<line x1="${x(min)}" y1="${top+120}" x2="${x(min)}" y2="${top+127}" stroke="#496177"/>`);text(x(min),top+150,`${(Math.floor(min/60)%12)||12}:00`,18,'#172b4a','middle')}
 day.markers.forEach(m=>{const mx=x(schoolParts(m.at).minute),y=m.down?top+39:top+117;parts.push(`<path d="${m.down?`M${mx-10},${y-18}L${mx+10},${y-18}L${mx},${y}`:`M${mx-10},${y+18}L${mx+10},${y+18}L${mx},${y}`}Z" fill="${m.color}"/><line x1="${mx}" y1="${top+40}" x2="${mx}" y2="${top+116}" stroke="${m.color}" stroke-width="2" stroke-dasharray="4 3"/>`);text(Math.max(45,Math.min(1330,mx)),m.down?top+7:top+175,t(m.label),21,m.color,'middle')})
 text(12,top+211,`${t('Start')}: ${t(startedAt?timingStatus(startedAt,hour):'Not recorded in this older session')}`,21);text(12,top+239,`${t('End')}: ${t(timingStatus(endedAt,hour))}`,21)
 })
 return {svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escape(t('Class-period timeline'))}"><rect width="100%" height="100%" fill="white"/>${parts.join('')}</svg>`,height}
}
