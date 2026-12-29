'use client'
import {useEffect,useRef,useState,type CSSProperties} from 'react'
import type {CompletionDisplayState} from '@/lib/mathboard/display-mirror'
import Link from 'next/link'
import {classTimeSvg,schoolStamp,type ReportTiming} from '@/lib/class-time-report'
import {reportInfo} from '@/lib/scorecard'
import {useWidgetLanguage} from './BilingualWidget'
import {confidenceLabels,difficultyLabels,usePracticeReflection} from './PracticeReflection'
import SkillGoal from './SkillGoal'
import ScoreImageActions from './ScoreImageActions'
import './completion.css'
export type CompletionStat={label:string;value:string|number}
/** Optional at-a-glance grid of every question (used by review widgets). */
export type CompletionResultCell={n:number;label:string;practiced:boolean;gold:boolean;blue:number;tries:number;flag:boolean}
export type CompletionResults={title:string;cells:CompletionResultCell[];legend:string}
/** Optional per-skill affirmations (PreACT labs, teacher Dec 28): "I can …" with three choices in shades of one blue.
    One hue, dark to light, shows the order without the right/wrong feeling of green/yellow/red (teacher, Dec 28). They replace
    the five-star skill question; the overall confidence is derived from them so the record gate still works. */
export type Affirmation=0|1|2|3
export const affirmationChoices:{value:1|2|3;label:string;color:string}[]=[{value:3,label:'I’m confident',color:'#1d4e89'},{value:2,label:'I’m OK',color:'#4a86c5'},{value:1,label:'I need more practice',color:'#a9cbea'}]
export type CompletionAffirmations={items:string[];value:Affirmation[];onChange:(index:number,value:1|2|3)=>void}
const confidenceFrom=(v:Affirmation[])=>Math.max(1,Math.min(5,Math.round(v.reduce<number>((n,a)=>n+(a===3?5:a===2?3:2),0)/v.length)))
type Props={timing?:ReportTiming;slug:string;name:string;hour:string;completedAt?:string|number;score:string;stats:CompletionStat[];details?:string[];onReturn:()=>void;onSave?:()=>void;onImageSaved?:()=>void;headline?:string[];submissionInstructions?:string[];autoCreate?:boolean;readOnly?:boolean;mirror?:CompletionDisplayState|null;onMirrorChange?:(state:CompletionDisplayState)=>void;beforeRecord?:(reflection:{confidence:number;difficulty:number;question:string})=>Promise<string[]|void>;results?:CompletionResults;reflectionsSideBySide?:boolean;affirmations?:CompletionAffirmations;jumpNav?:boolean}
/** All records are generated on this device. No student information is uploaded. */
export default function CompletionFlow({timing,slug,name,hour,completedAt,score,stats,details=[],onReturn,onSave,onImageSaved,headline=[],submissionInstructions=[],autoCreate=false,readOnly=false,mirror=null,onMirrorChange,beforeRecord,results,reflectionsSideBySide=false,affirmations,jumpNav=false}:Props){
 const {translate:t,displayText,language}=useWidgetLanguage(),show=displayText??t,info=reportInfo(slug)
 const [fallbackStamp]=useState(()=>new Date().toLocaleString()),stamp=completedAt?typeof completedAt==='number'?new Date(completedAt).toLocaleString():/^\d{4}-\d\d-\d\dT/.test(completedAt)?new Date(completedAt).toLocaleString():completedAt:fallbackStamp,identity=`${name}|${hour}|${stamp}`
 const [localRecord,setRecord]=useState<{image:string;language:string;identity:string;affirm?:string}|null>(mirror?.record??null),[localNotice,setNotice]=useState(mirror?.notice??false),[localError,setError]=useState(mirror?.error??''),[notes,setNotes]=useState<string[]>([]),[busy,setBusy]=useState(false)
 const localReflection=usePracticeReflection(slug,identity,()=>setRecord(null),mirror)
 const reflection=readOnly&&mirror?{...localReflection,confidence:mirror.confidence,difficulty:mirror.difficulty}:localReflection,record=readOnly?mirror?.record??null:localRecord,notice=readOnly?mirror?.notice??false:localNotice,error=readOnly?mirror?.error??'':localError
 useEffect(()=>{if(readOnly||!onMirrorChange)return;onMirrorChange({confidence:localReflection.confidence,difficulty:localReflection.difficulty,record:localRecord,notice:localNotice,error:localError})},[readOnly,onMirrorChange,localReflection.confidence,localReflection.difficulty,localRecord,localNotice,localError])
 const affirmed=affirmations?affirmations.value.length===affirmations.items.length&&affirmations.value.every(v=>v>0):true,derived=affirmations&&affirmed?confidenceFrom(affirmations.value):0,affirmKey=affirmations?.value.join('')??''
 // Keep the derived confidence in the shared reflection so the gate, image and MathBoard mirror stay unchanged.
 useEffect(()=>{if(readOnly||!affirmations)return;if(derived&&derived!==localReflection.confidence)localReflection.rate('confidence',derived)},[readOnly,affirmations,derived,localReflection])
 const recordGeneration=useRef({value:0})
 useEffect(()=>{const counter=recordGeneration.current;counter.value++;return()=>{counter.value++}},[reflection.confidence,reflection.difficulty,identity,language,timing?.startedAt,timing?.endedAt])
 const final=record?.language===language&&record.identity===identity&&(readOnly||(localRecord?.affirm??'')===affirmKey)?record:null
 async function createRecord(){
  if(readOnly)return
  if(!reflection.confidence||!reflection.difficulty||!affirmed){setNotice(true);return}
  const generation=recordGeneration.current.value
  // Optional step before the image (e.g. sending the result to MathBoard); its status lines are printed on the record.
  let extra:string[]=notes
  if(beforeRecord){if(busy)return;setBusy(true);try{extra=(await beforeRecord({confidence:reflection.confidence,difficulty:reflection.difficulty,question:reflection.question}))??[]}catch{extra=[]}finally{setBusy(false)}setNotes(extra)}
  if(generation!==recordGeneration.current.value)return
  try{
   const canvas=document.createElement('canvas');canvas.width=1500
   const context=canvas.getContext('2d');if(!context)throw Error('Canvas unavailable');const ctx:CanvasRenderingContext2D=context
   const rows:{text:string;x:number;y:number;size:number;color:string;bold:boolean;width:number}[]=[],shapes:((c:CanvasRenderingContext2D)=>void)[]=[]
   function block(text:string,x:number,y:number,width:number,size:number,color='#111111',bold=false){ctx.font=`${bold?'bold ':''}${size}px Arial`;let line='';for(const word of text.split(/\s+/)){const next=line?`${line} ${word}`:word;if(line&&ctx.measureText(next).width>width){rows.push({text:line,x,y,size,color,bold,width});y+=size*1.4;line=word}else line=next}rows.push({text:line,x,y,size,color,bold,width});return y+size*1.5}
   let left=block(t(info.title),60,75,870,40,'#174d8c',true)
   left=block(`${t('Skill practiced:')} ${t(info.skill)}`,60,left+18,870,30,'#174d8c')
   // Optional large headline lines (for example the lesson section and its access code), in the final-score color
   headline.forEach((line,i)=>{left=block(t(line),60,left+(i?6:40),870,i?30:36,'#087366',true)})
   if(headline.length)left+=24
   let right=block(name,1010,75,430,36,'#653d91',true)
   right=block(`${t('Class hour')} ${hour}`,1010,right,430,24)
   right=block(stamp,1010,right,430,23)
   right=block(`${t('Final score')}: ${score}`,1010,right+12,430,36,'#087366',true)
   for(const stat of stats)right=block(`${t(stat.label)}: ${stat.value}`,1010,right,430,23)
   let y=Math.max(left,right)+50
   if(results){
    y=block(t(results.title),60,y,1380,32,'#174d8c',true)
    const cols=6,gap=14,cw=(1380-gap*(cols-1))/cols,ch=158,top=y-8
    results.cells.forEach((cell,i)=>{
     const cx=60+(i%cols)*(cw+gap),cy=top+Math.floor(i/cols)*(ch+gap)
     shapes.push(c=>{c.fillStyle=cell.gold?'#fff4cc':cell.practiced?'#ffffff':'#f2f4f7';c.strokeStyle=cell.gold?'#b8860b':cell.practiced?'#7f9cc4':'#c4ccd6';c.lineWidth=cell.gold?4:2;c.beginPath();c.roundRect(cx,cy,cw,ch,14);c.fill();c.stroke()
      if(cell.gold)completionStar(c,cx+cw/2,cy+ch-38,26,'#f6c343','#8a5a00')
      else if(cell.practiced)for(let k=0;k<3;k++)completionStar(c,cx+cw/2+(k-1)*34,cy+ch-38,14,k<cell.blue?'#2f6fc0':'#ffffff','#2f4f80')
      if(cell.flag){c.fillStyle='#c62828';c.beginPath();c.arc(cx+cw-24,cy+24,16,0,Math.PI*2);c.fill();c.fillStyle='#ffffff';c.font='bold 24px Arial';c.textAlign='center';c.fillText('!',cx+cw-24,cy+32);c.textAlign='left'}})
     rows.push({text:`${cell.n}`,x:cx+14,y:cy+34,size:28,color:'#174d8c',bold:true,width:60})
     block(t(cell.label),cx+14,cy+62,cw-28,17,'#25384d')
     rows.push({text:cell.practiced?`${cell.tries} ${cell.tries===1?'try':'tries'}`:t('Not practiced'),x:cx+cw-14-(cell.practiced?70:110)-(cell.flag?40:0),y:cy+34,size:16,color:cell.flag?'#c62828':'#5a6b7c',bold:cell.flag,width:cell.practiced?70:110})
    })
    y=top+Math.ceil(results.cells.length/cols)*(ch+gap)+24
    y=block(t(results.legend),60,y,1380,21,'#425466')+20
   }
   let timelineImage:HTMLImageElement|null=null,timelineY=0
   if(timing){y=block(`${t('Started')}: ${schoolStamp(timing.startedAt)}`,60,y,1380,25);y=block(`${t('Ended')}: ${schoolStamp(timing.endedAt)}`,60,y,1380,25);const chart=classTimeSvg(timing,hour,t);timelineY=y;timelineImage=new Image();timelineImage.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(chart.svg);await timelineImage.decode();y+=chart.height+24}
   y=block(t('Completion Record'),60,y,1380,32,'#174d8c',true)
   if(submissionInstructions.length){y=block(t('Turn in two things:'),60,y+20,1380,28,'#111111',true);for(const instruction of submissionInstructions)y=block(t(instruction),60,y+12,1380,26)}
   if(affirmations){
    y=block(`1. ${t('Skills I practiced')}`,60,y+24,1380,30,'#111111',true)
    affirmations.items.forEach((item,i)=>{const c=affirmationChoices.find(a=>a.value===affirmations.value[i]);const top=y+4;shapes.push(g=>{g.fillStyle=c?.color??'#999';g.strokeStyle='#1d4e89';g.lineWidth=2;g.beginPath();g.arc(78,top-9,12,0,Math.PI*2);g.fill();g.stroke()});y=block(`${t(item)} — ${c?t(c.label):''}`,104,top,1336,26,'#111111',true)})
    y=block(`2. ${t('How was this widget’s practice for you?')}`,60,y+28,1380,30,'#111111',true)
    y=block(`${reflection.difficulty}/5 — ${t(difficultyLabels[reflection.difficulty-1])}`,60,y+4,1380,29)
   }else if(reflectionsSideBySide){
    let a=block(`1. ${t(reflection.question)}`,60,y+24,660,26,'#111111',true);a=block(`${'★'.repeat(reflection.confidence)}${'☆'.repeat(5-reflection.confidence)}  ${reflection.confidence}/5 — ${t(confidenceLabels[reflection.confidence-1])}`,60,a+4,660,26)
    let b=block(`2. ${t('How was this widget’s practice for you?')}`,780,y+24,660,26,'#111111',true);b=block(`${'★'.repeat(reflection.difficulty)}${'☆'.repeat(5-reflection.difficulty)}  ${reflection.difficulty}/5 — ${t(difficultyLabels[reflection.difficulty-1])}`,780,b+4,660,26)
    y=Math.max(a,b)
   }else{
   y=block(`1. ${t(reflection.question)}`,60,y+24,1380,30,'#111111',true)
   y=block(`${reflection.confidence}/5 — ${t(confidenceLabels[reflection.confidence-1])}`,60,y+4,1380,29)
   y=block(`2. ${t('How was this widget’s practice for you?')}`,60,y+32,1380,30,'#111111',true)
   y=block(`${reflection.difficulty}/5 — ${t(difficultyLabels[reflection.difficulty-1])}`,60,y+4,1380,29)
   }
   for(const detail of [...details,...extra])y=block(t(detail),60,y+20,1380,23)
   canvas.height=Math.ceil(y+65);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,1500,canvas.height);ctx.fillStyle='#174d8c';ctx.fillRect(0,0,1500,12)
   for(const draw of shapes)draw(ctx)
   for(const row of rows){ctx.fillStyle=row.color;ctx.font=`${row.bold?'bold ':''}${row.size}px Arial`;ctx.fillText(row.text,row.x,row.y,row.width)}
   if(timelineImage)ctx.drawImage(timelineImage,60,timelineY,1380,timelineImage.height)
   if(generation!==recordGeneration.current.value)return
   setRecord({image:canvas.toDataURL('image/png'),language,identity,affirm:affirmKey});setError('')
  }catch{setError(t('The completion image could not be created. Please try again.'))}
 }
 // Deliberately run after each render: only a restored, rated record with no local image is prepared.
 useEffect(()=>{let active=true;if(autoCreate&&!readOnly&&!localRecord&&reflection.confidence&&reflection.difficulty)void Promise.resolve().then(()=>{if(active)createRecord()});return()=>{active=false}})
 function rating(kind:'confidence'|'difficulty'){
  const value=reflection[kind],labels=kind==='confidence'?confidenceLabels:difficultyLabels
  if(readOnly)return <p className="completion-rating-label">{'★'.repeat(value)}{'☆'.repeat(5-value)} · {value}/5 {value?show(labels[value-1]):''}</p>
  return <><div className="completion-stars" role="group" aria-label={show(kind==='confidence'?'Confidence rating':'Difficulty rating')}>{[1,2,3,4,5].map(n=><button key={n} type="button" aria-label={`${n}: ${show(labels[n-1])}`} aria-pressed={value===n} onClick={()=>reflection.rate(kind,n)}><span aria-hidden="true">{n<=value?'★':'☆'}</span><small>{n}</small></button>)}</div><p className="completion-rating-label">{value?`${value}/5 — ${show(labels[value-1])}`:show(kind==='confidence'?'1 = I need help · 5 = I can explain it':'1 = Too easy · 3 = Just right · 5 = Too difficult')}</p></>
 }
 return <main className={`completion-flow ${readOnly?'lp-external-display':''}`} inert={readOnly?true:undefined}><Link href="/apps">{show('← Practice apps')}</Link>{onSave&&<button type="button" className="completion-save" onClick={()=>{if(!readOnly)onSave()}}>{show('Stop & save progress')}</button>}{final?<section className="completion-record" aria-label={show('Completion Record')}><h1>{show('Completion Record')}</h1><p className="completion-instruction">{show('Save this final record. Open Google Classroom, attach the saved image, and turn it in.')}</p>{submissionInstructions.length>0&&<section className="completion-submission"><h2>{show('Turn in two things:')}</h2><ol>{submissionInstructions.map(text=><li key={text}>{show(text)}</li>)}</ol></section>}<div className="completion-actions"><ScoreImageActions image={final.image} filename={`${slug.replace(/\//g,'-')}-completion.png`} buttonLabel={show('Press to save image')} onSaved={onImageSaved}/><button type="button" onClick={()=>{if(!readOnly)onReturn()}}>{show('Return to practice')}</button></div>
 {notes.map(note=><p key={note} className="completion-note">{show(note)}</p>)}
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img className="completion-image" src={final.image} alt={show('Final completion record including student name, date, time, score, and both reflection answers')}/></section>:<>{jumpNav&&<nav className="completion-jump" aria-label={show('Report actions')}><button type="button" className="completion-jump-reflect" onClick={()=>document.getElementById('completion-reflection')?.scrollIntoView({behavior:'smooth',block:'start'})}>{show('Complete Reflection')}</button><button type="button" onClick={()=>{if(!readOnly)onReturn()}}>{show('Return to Practice')}</button></nav>}<header className="completion-header"><div><h1>{show(info.title)}</h1><p className="completion-skill"><b>{show('Skill practiced:')}</b> {show(info.skill)}</p>{headline.map((line,i)=><p key={i} className={`completion-headline ${i?'completion-headline-small':''}`}>{show(line)}</p>)}</div><aside className="completion-summary"><strong data-no-translate>{name}</strong><span>{show('Class hour')} {hour}</span><span data-no-translate>{stamp}</span><b className="completion-score">{show('Final score')}: {score}</b>{stats.map((stat,i)=><span key={i}>{show(stat.label)}: {stat.value}</span>)}</aside></header>{results&&<ResultsGrid results={results} show={show}/>}{submissionInstructions.length>0&&<section className="completion-submission"><h2>{show('Turn in two things:')}</h2><ol>{submissionInstructions.map(text=><li key={text}>{show(text)}</li>)}</ol></section>}{timing&&<section className="completion-timing"><p><b>{show('Started')}:</b> <span data-no-translate>{schoolStamp(timing.startedAt)}</span></p><p><b>{show('Ended')}:</b> <span data-no-translate>{schoolStamp(timing.endedAt)}</span></p><div dangerouslySetInnerHTML={{__html:classTimeSvg(timing,hour,t).svg}}/></section>}<section className="completion-reflection" id="completion-reflection"><h2>{show('Last step · Your reflection')}</h2><p>{show(affirmations?'Tap one answer for every skill. Then rate the practice.':'Rate both questions. Then get the single completion record you will turn in.')}</p>{!jumpNav&&<button className="completion-continue" type="button" onClick={()=>{if(!readOnly)onReturn()}}>{show('Continue practice')}</button>}{affirmations?<><ol className="completion-affirmations">{affirmations.items.map((item,i)=><li key={i} className={affirmations.value[i]?`is-${affirmations.value[i]}`:''}><h3>{show(item)}</h3><div role="group" aria-label={show(item)}>{affirmationChoices.map(c=><button key={c.value} type="button" data-shade={c.value} style={{"--affirm":c.color} as CSSProperties} aria-pressed={affirmations.value[i]===c.value} onClick={()=>{if(!readOnly)affirmations.onChange(i,c.value)}}>{show(c.label)}</button>)}</div></li>)}</ol><div><h3>{show('How was this widget’s practice for you?')}</h3>{rating('difficulty')}</div></>:reflectionsSideBySide?<div className="completion-reflection-pair"><div><h3>1. {show(reflection.question)}</h3>{rating('confidence')}</div><div><h3>2. {show('How was this widget’s practice for you?')}</h3>{rating('difficulty')}</div></div>:<><div><h3>1. {show(reflection.question)}</h3>{rating('confidence')}</div><div><h3>2. {show('How was this widget’s practice for you?')}</h3>{rating('difficulty')}</div></>}<button className="completion-primary" type="button" disabled={busy} onClick={createRecord}>{show(busy?'Sending to MathBoard…':'Get Completion Record')}</button>{error&&<p role="alert">{error}</p>}</section></>}{notice&&<SkillGoal readOnly={readOnly} headingText={show(affirmations?'Tap an answer for every skill and rate the practice first.':'Rate your skill and the practice before you can submit.')} eyebrow={show('Last step · Your reflection')} buttonLabel={show('Return to reflection')} onContinue={()=>setNotice(false)}><p>{show('Rate both questions. Then get the single completion record you will turn in.')}</p></SkillGoal>}</main>
}

function completionStar(c:CanvasRenderingContext2D,x:number,y:number,r:number,fill:string,stroke:string){
 c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*0.45:r;c.lineTo(x+rr*Math.cos(a),y+rr*Math.sin(a))}c.closePath();c.fillStyle=fill;c.fill();c.lineWidth=2;c.strokeStyle=stroke;c.stroke()
}
function ResultsGrid({results,show}:{results:CompletionResults;show:(text:string)=>string}){
 return <section className="completion-results" aria-label={show(results.title)}><h2>{show(results.title)}</h2>
  <ol className="completion-result-grid">{results.cells.map(cell=><li key={cell.n} className={cell.gold?'is-gold':cell.practiced?'is-practiced':'is-empty'}>
   <div className="completion-result-top"><b data-no-translate>{cell.n}</b><span className={cell.flag?'is-flag':''}>{cell.practiced?`${cell.tries} ${show(cell.tries===1?'try':'tries')}`:show('Not practiced')}</span>{cell.flag&&<i aria-label={show('Struggled')} title={show('Struggled')}>!</i>}</div>
   <p>{show(cell.label)}</p>
   <div className="completion-result-stars" aria-label={cell.gold?show('Gold star'):`${cell.blue} / 3`}>{cell.gold?<span className="gold" aria-hidden="true">★</span>:cell.practiced?[0,1,2].map(k=><span key={k} aria-hidden="true" className={k<cell.blue?'blue':'empty'}>{k<cell.blue?'★':'☆'}</span>):null}</div>
  </li>)}</ol>
  <p className="completion-result-legend">{show(results.legend)}</p>
 </section>
}
